const minute=60000
export const frames=[1,2,3,5]
export const rules=[
 ['RSI','14','Wilder relative strength above 55 is bullish, below 45 is bearish. Extreme readings can precede reversals.'],
 ['MACD','12, 26, 9','A positive difference between MACD and its signal line is bullish. A negative histogram is bearish.'],
 ['EMA cross','9, 21','The gap between the fast and slow exponential averages. A positive gap is bullish and a negative gap is bearish.'],
 ['Bollinger %B','20, 2','Position within two standard deviations of the 20-candle mean. Above 0.60 is bullish, below 0.40 is bearish.'],
 ['SMA','50','A close above the 50-candle average is bullish, below is bearish.'],
 ['Stochastic %K','14','Position in the last 14 candles’ range. Above 60 is bullish, below 40 is bearish.'],
 ['Momentum','10','Change in price over ten candles. A gain is bullish, a loss is bearish.'],
 ['CCI','20','Typical price relative to its mean absolute deviation. Above 50 is bullish, below −50 is bearish.']
]
export function clean(rows){
 let a=[]
 for(let row of rows){
   if(row.length<5||row.slice(0,5).some(x=>typeof x!=='number'&&(typeof x!=='string'||!x.trim())))throw Error('Missing prices')
   let [t,o,h,l,c]=row.slice(0,5).map(Number)
   if(![t,o,h,l,c].every(Number.isFinite)||t<=0||t%minute||l<=0||h<Math.max(c,o)||l>Math.min(c,o))throw Error('Invalid candle')
   if(a.length&&t<=a.at(-1).t)throw Error('Invalid candle order')
   if(a.length&&t!==a.at(-1).t+minute)a=[]
   a.push({t,o,h,l,c})
 }
 return a
}
export function group(data,m){
 if(m===1)return data
 const a=[]
 for(let i=0;i+m<=data.length;i++){
   if(data[i].t%(m*minute))continue
   const b=data.slice(i,i+m)
   if(b.some((x,j)=>x.t!==b[0].t+j*minute))continue
   a.push({t:b[0].t,o:b[0].o,c:b.at(-1).c,h:Math.max(...b.map(x=>x.h)),l:Math.min(...b.map(x=>x.l))})
 }
 return a
}
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
export function ema(a,n){
 let seed=[],v=null
 return a.map(x=>{if(x==null)return null
 if(v===null){seed.push(x);if(seed.length===n)v=avg(seed)}
 else v+=2*(x-v)/(1+n)
 return v})
}
function side(v,hi=0,lo=hi){return v>hi?1:v<lo?-1:0}
export function analyze(data,threshold=6){
 const p=data.map(r=>r.c),f=ema(p,9),s=ema(p,21),a=ema(p,12),b=ema(p,26),macd=b.map((v,i)=>v==null?null:a[i]-v),sig=ema(macd,9)
 let g=0,l=0
 return data.map((bar,i)=>{
   const change=i?p[i]-p[i-1]:0
   g=(i<=14?g:g*13/14)+Math.max(0,change)/14
   l=(i<=14?l:l*13/14)+Math.max(0,-change)/14
   const r={...bar,fast:f[i],slow:s[i],rs:i<14?null:g+l?100*g/(g+l):50}
   if(i<19)return r
   const vals=p.slice(i-19,i+1),mid=avg(vals),sd=Math.sqrt(avg(vals.map(x=>(x-mid)**2)))
   Object.assign(r,{upper:mid+2*sd,lower:mid-2*sd,mid})
   if(i<49)return r
   const range=data.slice(i-13,i+1),high=Math.max(...range.map(x=>x.h)),low=Math.min(...range.map(x=>x.l))
   const typ=data.slice(i-19,i+1).map(x=>(x.h+x.l+x.c)/3),mean=avg(typ),dev=avg(typ.map(x=>Math.abs(x-mean)))
   const v=[r.rs,macd[i]-sig[i],f[i]-s[i],sd?.5+(r.c-mid)/(4*sd):.5,avg(p.slice(i-49,i+1)),high>low?(r.c-low)/(high-low)*100:50,r.c-p[i-10],dev?(typ.at(-1)-mean)/(.015*dev):0]
   const votes=[side(v[0],55,45),side(v[1]),side(v[2]),side(v[3],.6,.4),side(r.c,v[4]),side(v[5],60,40),side(v[6]),side(v[7],50,-50)]
   const up=votes.filter(x=>x===1).length,down=votes.filter(x=>x===-1).length
   const quiet=high===low||range.filter(x=>x.h>x.l).length<8
   return {...r,v,votes,up,down,quiet,dir:quiet?0:up>=threshold?1:down>=threshold?-1:0}
 })
}
export function history(a,m){
 return a.flatMap((r,i)=>{
  if(!r.v)return []
  const next=a[i+1]?.c
  const result=!r.dir?'Skipped':next==null?'Pending':next===r.c?'Flat':Math.sign(next-r.c)===r.dir?'Matched':'Missed'
  return [{...r,next,result,end:r.t+m*minute}]
 }).reverse()
}
export function readPack(pack,sym){
 if(pack.market?.symbol!==sym||!sym.startsWith('bm.')||!Number.isFinite(pack.now))throw Error('Unverified market')
 if(pack.unavailable)return {rows:[],error:'Market closed or delayed. Signals are paused.'}
 let start=pack.now-pack.now%minute,rows=[],prev=0
 for(const row of pack.candles){
   if(row[0]<=prev||row[0]>start)throw Error('Invalid time sequence')
   prev=row[0]
   if(row[0]===start)continue
   if(row[5]!==true)rows=[]
   else rows.push(row.slice(0,5))
 }
 rows=clean(rows)
 const age=pack.now-pack.market.updated*1000
 let error=''
 if(pack.preview)error='Limited preview only. Connect an OTCFeed key for signals.'
 else if(pack.delayed||pack.market.status!=='LIVE'||!Number.isFinite(age)||age>90000||age< -5000||rows.at(-1)?.t!==start-minute)error='Delayed or incomplete data. Signals paused.'
 else if(rows.length<50)error='Waiting for 50 consecutive closed candles.'
 return {rows,error}
}
export function csv(text){
 let lines=text.trim().split(/\r?\n/).map(line=>line.split(',').map(x=>x.trim().replace(/^"|"$/g,'')))
 if(/^(timestamp|time|date|open_time)$/i.test(lines[0][0]))lines.shift()
 if(lines.length<50||lines.length>10000)throw Error('Use 50 to 10,000 full one-minute candles.')
 const rows=clean(lines.map(([t,o,h,l,c])=>{
   const ms=/^\d{10}$/.test(t)?t*1000:/^\d{13}$/.test(t)?+t:/(Z|[+-]\d\d:\d\d)$/i.test(t)?Date.parse(t):NaN
   if(!Number.isFinite(ms)||ms+minute>Date.now())throw Error('Check timestamps. Use only completed minutes.')
   return [ms,o,h,l,c]
 }))
 if(rows.length!==lines.length)throw Error('Missing minutes. Use consecutive rows.')
 return rows
}
export const samples=[['Bitcoin (OTC)','BTC',64872.3],['Crypto IDX','IDX',642.3],['Ethereum (OTC)','ETH',2351],['Solana (OTC)','SOL',122.32],['Bitcoin Cash (OTC)','BCH',452.65],['Uniswap (OTC)','UNI',7.431],['CHF/JPY (OTC)','CHFJPY',185.023],['GBP/CHF (OTC)','GBPCHF',1.1064],['EUR/USD (OTC)','EURUSD',1.09535],['GBP/USD (OTC)','GBPUSD',1.23411],['USD/JPY (OTC)','USDJPY',157.17]].map(([name,code,price],i)=>({name,code,price,symbol:'demo.'+code,kind:i<6?'Crypto':'Currencies'}))
export function demo(asset){
 if(!asset.symbol.startsWith('demo.'))throw Error('Use practice assets only')
 let seed=1122+samples.findIndex(s=>s.code===asset.code)*11
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let p=asset.price,base
 const scale=p*(asset.kind==='Crypto'?.00068:.00019)
 const points=[0,-3,2,6,5,11,8,5,9,6,1,4,2,8,11,10,14,12,19,22,21,24]
 const snap=x=>+x.toFixed(p>500?2:p>10?4:6)
 return Array.from({length:600},(_,i)=>{
   const o=p
   if(i===391)base=p
   const u=(i-391)/5,j=Math.floor(u)%21
   if(i>=391&&i<496&&asset.code==='BTC'){
    const aim=base+(points[j]+(points[j+1]-points[j])*(u%1))*scale
    p+=(aim-p)*.78+scale*(rand()-.5)*2.35
   }else p+=(rand()-.5+Math.sin(i/9)*.18+Math.cos(i/21)*.14)*scale*3.6
   const hi=Math.max(o,p)+rand()**1.7*scale*1.7,lo=Math.min(o,p)-rand()**1.7*scale*1.6
   return {t:Date.UTC(2026,0,1,0,30)+i*minute,o:snap(o),h:snap(hi),l:snap(lo),c:snap(p)}
 })
}
export function describe(s){
 const code=s.symbol.slice(3).replace(/_otc$/i,'')
 const pair=samples.find(d=>[d.code,d.code+'USD'].includes(code.toUpperCase())||d.name.toLowerCase()===s.name.toLowerCase())
 const crypto=/(btc|bitcoin|litecoin|ethereum|ethusd|crypto|solana|bnb|ripple|xrp|cardano|doge|dash|polkadot|chainlink|avax|trx|toncoin|ltc|uniswap|adausd|shib|tron|solusd|pepe|bch)/i.test(s.name+' '+code)
 return {...s,code:pair?.code||code,kind:pair?.kind||(crypto?'Crypto':/[A-Z]{3}\/[A-Z]{3}/.test(s.name)?'Currencies':'Other')}
}
export const time=(t,tz,sec=false)=>t?new Date(t+(tz==='IST'?19800000:0)).toISOString().slice(11,sec?19:16):'—'
export const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—'
export const word=d=>d==null?'Paused':d>0?'Up':d<0?'Down':'Wait'
export const tone=d=>d>0?'up':d<0?'down':'neutral'
export const dpFor=rows=>Math.min(12,Math.max(2,...rows.slice(-80).flatMap(r=>[r.c,r.h,r.l].map(n=>{const [b,e]=String(n).split('e');return (b.split('.')[1]?.length||0)-Number(e||0)}))))

import {getChatGPTUser} from '../../chatgpt-auth'
export const dynamic='force-dynamic'
const keyRE=/^otcf_[a-zA-Z0-9_.-]{8,240}$/,symbolRE=/^bm\.[a-zA-Z0-9_.-]{1,80}$/
const preview=['bm.EURUSD_otc','bm.GBPUSD_otc','bm.USDJPY_otc']
function send(data,status=200,cookie){
 const headers=new Headers({'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'})
 if(cookie!==undefined)headers.set('Set-Cookie','__Secure-pulse_session='+cookie+'; Path=/api/feed; Secure; HttpOnly; SameSite=Strict'+(cookie?'':'; Max-Age=0'))
 return Response.json(data,{status,headers})
}
const fail=(error,status=400)=>send({error},status)
async function allowed(req){
 const site=req.headers.get('sec-fetch-site')
 return (!site||site==='same-origin')&&req.headers.get('x-pulse')==='1'&&!!await getChatGPTUser()
}
const denied=()=>fail('Open your signed-in private site to access the data connection.',401)
async function load(path,key){
 const r=await fetch('https://otcfeed.com/v1/'+path,{headers:key?{Authorization:'Bearer '+key}:{},redirect:'error',signal:AbortSignal.timeout(12500),cache:'no-store'})
 const data=await r.json().catch(()=>null)
 if(!r.ok){
  const messages={400:'Asset unavailable. Refresh the market list.',401:'Key rejected. Check your OTCFeed key.',403:'This pair requires different OTCFeed access. Check your daily pair allowance.',429:data?.code==='daily_quota_exceeded'?'Daily quota used. Resets at 00:00 UTC.':'Rate limit reached. Wait before reconnecting.'}
  throw fail(messages[r.status]||'Data provider unavailable. Try again later.',r.status>=400?r.status:502)
 }
 if(!data||data.sandbox||data.ok===false)throw fail('Unverified feed. Signals paused.',502)
 return {data,left:r.headers.get('X-RateLimit-Remaining-Day')}
}
export async function POST(req){
 if(!await allowed(req))return denied()
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>512)return fail('Invalid input.')
 const body=await req.json().catch(()=>null)
 if(body?.disconnect===true)return send({connected:false},200,'')
 if(typeof body?.key!=='string'||!keyRE.test(body.key))return fail('Only an OTCFeed data key beginning with otcf_ is accepted.')
 return send({connected:true},200,body.key)
}
export async function GET(req){
 if(!await allowed(req))return denied()
 const raw=req.headers.get('cookie')?.match(/(?:^|;\s*)__Secure-pulse_session=([^;]+)/)?.[1]||''
 const key=keyRE.test(raw)?raw:''
 const p=new URL(req.url).searchParams,sym=p.get('symbol')
 if(p.has('session'))return send({connected:!!key})
 if(sym&&!symbolRE.test(sym))return fail('Select a Binomo asset.')
 if(sym&&!key&&!preview.includes(sym))return fail('This asset requires an OTCFeed key.',403)
 try{
  const {data:list}=await load('symbols?broker=binomo')
  const symbols=list.symbols.filter(s=>symbolRE.test(s.symbol)&&(!s.broker||s.broker==='binomo')).map(s=>({
   symbol:s.symbol,name:String(s.name||s.symbol).slice(0,70),updated:Number(s.updated)||0,status:['LIVE','DELAYED','CLOSED','STALE','UNKNOWN','UNAVAILABLE'].includes(s.status)?s.status:'UNKNOWN',
   payout:s.payout?.active===true&&Number.isFinite(s.payout.value)&&Math.abs(Date.now()-s.payout.at*1000)<90000?s.payout.value:null
  }))
  if(!symbols.length)return fail('No Binomo markets returned.',503)
  if(!sym)return send({symbols,now:Date.now()})
  const market=symbols.find(s=>s.symbol===sym)
  if(!market)return fail('Pair not listed by OTCFeed. Refresh the market list.',404)
  if(market.status!=='LIVE'||Math.abs(Date.now()-market.updated*1000)>90000)return send({market,now:Date.now(),unavailable:true})
  const {data:d,left}=await load('candles?'+new URLSearchParams({symbol:sym,tf:'1m',limit:key?'650':'50'}),key)
  if(d.symbol!==sym||d.tf!=='1m'||!Array.isArray(d.candles))return fail('Unable to verify this symbol and interval.',502)
  const candles=d.candles.slice(-650).map(b=>[b.time*1000,b.open,b.high,b.low,b.close,b.complete===true])
  return send({market,candles,now:Date.now(),preview:!key,delayed:!!(d.delayed||Number(d.delay_seconds)>0),left})
 }catch(e){return e instanceof Response?e:fail('Could not reach OTCFeed. Please retry.',503)}
}

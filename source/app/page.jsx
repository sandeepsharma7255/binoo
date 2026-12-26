'use client'
import {useState,useRef,useEffect,useMemo} from 'react'
import {Activity,ChartCandlestick,LayoutGrid,History,Settings2,LockKeyhole,Plug,Star,ChevronDown,ChevronRight,X,Search,RefreshCw,Upload,Clock3,CircleHelp,Radio,AlertTriangle,FlaskConical,Check,ShieldCheck,ArrowUpRight,ArrowDownRight,RotateCcw,Bell} from 'lucide-react'
import {samples,describe,frames,time,fmt,tone,word,dpFor,analyze,group,readPack,csv,demo} from '../lib/engine'
import Chart from './chart'
import {Signal,Analysis,Ledger} from './analysis'
const previews=['bm.EURUSD_otc','bm.GBPUSD_otc','bm.USDJPY_otc']
async function request(query='',body){
 let r
 try{r=await fetch('/api/feed'+query,{headers:{'x-pulse':'1','Content-Type':'application/json'},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(27500)})}
 catch{throw Error('Connection interrupted. Retry when online.')}
 const payload=await r.json().catch(()=>null)
 if(!r.ok||!payload)throw Error(payload?.error||'Open the private site while signed in to access OTCFeed.')
 return payload
}
function Coin({code}){
 const col={BTC:'#ff9825',ETH:'#647dea',SOL:'#26213d',BCH:'#1bb28a',UNI:'#ee538c',IDX:'#9379ef'}
 return <span className={'coin '+code} style={{background:col[code]||'#364862'}}>{code==='BTC'||code==='BCH'?<b>₿</b>:code==='ETH'?'♦':code==='SOL'?'≋':code==='IDX'?<LayoutGrid/>:code.slice(0,2)}</span>
}
function Dialog({title,exit,children,wide}){
 const ref=useRef()
 useEffect(()=>{const el=ref.current;el.showModal();return()=>el.close()},[])
 return <dialog ref={ref} aria-label={title} onCancel={exit} className={wide?'wide':''} onClick={e=>{if(e.target===e.currentTarget)exit()}}><div className="inside"><div className="head"><h2>{title}</h2><div className="grow"/><button aria-label="Close" className="icon" onClick={exit}><X/></button></div>{children}</div></dialog>
}
function Markets({connected,choose,star,favs,connect,mode}){
 const [tab,change]=useState(mode),[query,search]=useState(''),[cat,filter]=useState('All'),[symbolList,put]=useState([]),[error,fail]=useState(''),[load,reload]=useState(0)
 useEffect(()=>{
   if(tab!=='Binomo')return
   let stale=false
   put([]);fail('')
   request().then(r=>{if(!stale)put(r.symbols.map(describe))}).catch(e=>{if(!stale)fail(e.message)})
   return()=>{stale=true}
 },[tab,load])
 const filtered=(tab==='Practice'?samples:symbolList).filter(s=>(cat==='All'||(cat==='Saved'?favs.includes(s.symbol):s.kind===cat))&&(s.name+' '+s.symbol+' '+s.code).toLowerCase().includes(query.toLowerCase().trim())).sort((a,b)=>Number(favs.includes(b.symbol))-Number(favs.includes(a.symbol)))
 return <div className="marketbody"><div className="tabs">{['Binomo','Practice'].map(x=><button key={x} aria-pressed={x===tab} onClick={()=>{change(x);filter('All');search('')}}>{x==='Binomo'?'Binomo markets':'Practice assets'}</button>)}</div>
 <p>{tab==='Practice'?'Simulated data only. Switch to Binomo markets to select a provider feed.':connected?'OTCFeed · Selecting a pair starts minute updates and uses your plan quota.':'OTCFeed · Connect a key to analyse crypto or try a limited currency preview.'}</p>
 <div className="search"><Search/><input aria-label="Search markets" placeholder="Search by name or symbol" value={query} onChange={e=>search(e.target.value)}/>{tab==='Binomo'&&<button className="icon" aria-label="Refresh markets" onClick={()=>reload(i=>i+1)}><RefreshCw/></button>}</div>
 <div className="filters">{['All','Crypto','Currencies','Other','Saved'].map(c=><button key={c} aria-pressed={c===cat} onClick={()=>filter(c)}>{c}</button>)}</div>
 <div className="marketlist">{filtered.map(s=>{
 const locked=tab==='Binomo'&&!connected&&!previews.includes(s.symbol)
 return <div className="marketrow" key={s.symbol}><button className={'icon '+(favs.includes(s.symbol)?'saved':'')} aria-label={'Favorite '+s.name} onClick={()=>star(s.symbol)}><Star size={17}/></button>
 <button className="pick" onClick={()=>locked?connect(s):choose(s)}><Coin code={s.code}/><span>{s.name}<small>{tab==='Practice'?'Simulated':s.symbol}</small></span><div className="grow"/>{s.payout!=null&&<span className="up">{s.payout}%</span>}<small>{tab==='Practice'?'Practice':!connected&&!locked?'Preview':s.status}</small>{locked?<LockKeyhole size={15}/>:<ChevronRight size={16}/>}</button></div>})}
 {!filtered.length&&<div className="empty">{error||(tab==='Binomo'&&!symbolList.length?'Fetching Binomo markets…':'No matching assets')}</div>}</div>
 {tab==='Binomo'&&!connected&&<button className="primary widebtn" onClick={()=>connect()}><Plug/>Connect OTCFeed</button>}</div>
}
function Connection({connected,done,markets,importData,pending}){
 const [error,fail]=useState(''),[loading,setLoad]=useState(false)
 async function submit(e){
  e.preventDefault();fail('');setLoad(true)
  try{
   const key=e.currentTarget.elements.dataKey.value.trim()
   e.currentTarget.reset()
   await request('',{key})
   if(!(await request('?session=1')).connected)throw Error('Allow first-party cookies on the private site and try again.')
   done(true)
  }catch(e){fail(e.message)}finally{setLoad(false)}
 }
 async function remove(){
  try{await request('',{disconnect:true});done(false)}catch(e){fail(e.message)}
 }
 return <div className="modaltext"><h3><Radio/> OTCFeed · Binomo</h3><p>Independent market data for Binomo OTC and Crypto IDX. Quotes may differ from Binomo. No orders are placed.</p>
 <form onSubmit={submit}><label>{connected?'Replace data key':'OTCFeed API key'}<input className="input" name="dataKey" type="password" autoComplete="off" required maxLength={245} placeholder="otcf_…" /></label>
 <p>Only use an OTCFeed key. Never enter a Binance secret, broker login or session token. A secure, HTTP-only session cookie holds the key until you disconnect or your browser session ends.</p>
 <button className="primary widebtn" disabled={loading}><Plug/>{loading?'Connecting…':pending?'Load '+pending.name:'Save key and select asset'}</button></form>
 {error&&<p className="down" role="alert">{error}</p>}
 {connected&&<button className="secondary widebtn" onClick={remove}>Disconnect and clear key</button>}
 <p>One candle request per open minute while active. Plan limits and delays may apply. The provider verifies your key when you load a pair.</p>
 <div className="links"><a target="_blank" rel="noreferrer" href="https://otcfeed.com/binomo-api">Provider details</a><a target="_blank" rel="noreferrer" href="https://otcfeed.com/signup">Get an OTCFeed key</a></div>
 <hr/><button className="choice" onClick={markets}><LayoutGrid/>Browse Binomo markets<ChevronRight/></button>
 <button className="choice" onClick={importData}><Upload/>Import candles for replay<ChevronRight/></button></div>
}
function Importer({done}){
 const [error,fail]=useState('')
 async function submit(e){
   e.preventDefault()
   const fields=e.currentTarget.elements,file=fields.file.files[0],asset=fields.asset.value
   try{if(file.size>2000000)throw Error('Maximum 2 MB.');const rows=csv(await file.text());done({name:asset,code:'CSV',symbol:'csv.import',kind:'Imported'},rows)}catch(e){fail(e.message)}
 }
 return <form className="modaltext" onSubmit={submit}><p>Replay your own Binomo history locally. Use 50–10,000 consecutive one-minute candles in ascending order, with columns in this order.</p><code>time,open,high,low,close</code><p>Use Unix seconds, milliseconds or ISO time with a time zone. The timestamp is the start of the candle.</p>
 <label>Asset name<input className="input" name="asset" required placeholder="Bitcoin (OTC)" maxLength={40}/></label><label>CSV file<input className="input" required type="file" name="file" accept=".csv,text/csv"/></label>
 {error&&<p className="down">{error}</p>}<button className="primary widebtn"><Upload/>Open replay</button></form>
}
export default function Page(){
 const [market,pick]=useState(samples[0]),[source,mode]=useState('Practice'),[m,frame]=useState(1),[stored,save]=useState(()=>demo(samples[0])),[pos,position]=useState(497),[playing,start]=useState(false),[speed,setSpeed]=useState(1)
 const [dialog,modal]=useState(''),[screen,view]=useState('Terminal'),[tz,zone]=useState('IST'),[threshold,minimum]=useState(6),[favs,favorite]=useState([]),[notify,alarm]=useState(false),[toast,say]=useState('')
 const [connected,session]=useState(false),[pending,savePending]=useState(null),[status,report]=useState({}),[nonce,refresh]=useState(0),[now,tick]=useState(0),[active,focus]=useState(true)
 const live=source==='OTCFeed', rows=useMemo(()=>live?stored:stored.slice(0,pos),[stored,pos,live])
 const all=useMemo(()=>Object.fromEntries(frames.map(v=>[v,analyze(group(rows,v),threshold)])),[rows,threshold])
 const last=rows.at(-1),close=last?last.t+60000:null,series=all[m],bar=series.at(-1),cutoff=bar?bar.t+m*60000:null,dp=dpFor(rows)
 const hour=rows.slice(-60),delta=hour.length===60?(last.c/hour[0].o-1)*100:null
 const paused=live&&(!active||!!status.error||status.loading||!close||!now||now<close||now>=close+60000||now-status.last>90000)
 const r=!paused&&bar?.v?bar:null
 const modeText=live?(status.loading?'Connecting':status.preview?'Preview':paused?'Paused':'Live'):source
 const resultError=live&&(status.error||(!active?'Tab inactive. Updates paused.':status.loading?'Loading candles…':paused?'Waiting for a fresh closed candle.':''))
 const prev=useRef(''),offset=useRef(0)
 useEffect(()=>{
   request('?session=1').then(x=>session(x.connected)).catch(()=>{})
   try{const a=JSON.parse(localStorage.getItem('pulse-stars')||'[]');if(Array.isArray(a))favorite(a)}catch{}
   const visibility=()=>{if(document.hidden)tick(0);focus(!document.hidden)}
   document.addEventListener('visibilitychange',visibility)
   return()=>document.removeEventListener('visibilitychange',visibility)
 },[])
 useEffect(()=>{if(toast){const t=setTimeout(()=>say(''),4400);return()=>clearTimeout(t)}},[toast])
 useEffect(()=>{
   if(!playing||live)return
   if(pos>=stored.length){start(false);return}
   const id=setTimeout(()=>position(i=>Math.min(i+1,stored.length)),1000/speed)
   return()=>clearTimeout(id)
 },[playing,pos,speed,stored,live])
 useEffect(()=>{
  if(!live||!active)return
  let stale=false,id
  const clock=setInterval(()=>tick(Date.now()+offset.current),500)
  async function poll(){
    try{
      const pack=await request('?symbol='+encodeURIComponent(market.symbol))
      if(stale)return
      const parsed=readPack(pack,market.symbol)
      offset.current=pack.now-Date.now()
      tick(pack.now)
      save(parsed.rows)
      report({error:parsed.error,last:pack.market.updated*1000,payout:pack.market.payout,left:pack.left,preview:pack.preview})
      if(!pack.preview&&!pack.unavailable&&!pack.delayed&&pack.left!=='0'&&(!parsed.error||parsed.rows.at(-1)?.t===pack.now-pack.now%60000-60000||pack.now-parsed.rows.at(-1)?.t<125000))id=setTimeout(poll,65000-pack.now%60000)
    }catch(e){if(!stale)report({error:e.message})}
  }
  poll()
  return()=>{stale=true;clearTimeout(id);clearInterval(clock)}
 },[market,live,nonce,active])
 useEffect(()=>{
   let id=market.symbol+'-'+m+'-'+cutoff
   if(notify&&r?.dir&&prev.current!==id&&prev.current)say(source+' · '+market.name+' · '+m+'m · '+word(r.dir).toUpperCase()+' at '+time(cutoff,tz))
   if(r)prev.current=id
 },[r,notify,tz,cutoff,m,market,source])
 function star(s){let a=favs.includes(s)?favs.filter(x=>x!==s):[...favs,s];favorite(a);try{localStorage.setItem('pulse-stars',JSON.stringify(a))}catch{}}
 function open(page){start(false);modal(page)}
 function setM(v){alarm(false);frame(v)}
 function select(s,imported){
   const src=imported?'Replay':s.symbol.startsWith('bm.')?'OTCFeed':'Practice'
   const a=imported||(src==='Practice'?demo(s):[])
   start(false);alarm(false);report({loading:src==='OTCFeed'});save(a);position(src==='Practice'?497:a.length);pick(s);mode(src);view('Terminal');modal('');savePending(null);refresh(v=>v+1);say('')
 }
 function connect(s){savePending(s||null);open('Connect feed')}
 const markets=()=>open('Binomo markets')
 function done(on){
  session(on)
  if(!on){select(samples[0]);say('Feed disconnected. Session key cleared.');return}
  if(pending)select(pending)
  else {if(live)select(samples[0]);markets()}
 }
 function update(){report({loading:true});refresh(v=>v+1)}
 const help=()=>open('How signals work')
 const starOn=favs.includes(market.symbol)
 const remaining=cutoff&&now?Math.ceil((cutoff+m*60000-now)/1000):0
 return <>
 <header><div className="shell header">
 <button className="logo" onClick={()=>view('Terminal')}><svg width="37" height="38" viewBox="0 0 40 40" fill="none"><path d="M2 22h8L17 6l6 27 6-15h9" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"/></svg>Pulseframe</button>
 <nav>{[['Terminal',ChartCandlestick],['Markets',LayoutGrid],['History',History]].map(([n,I])=><button key={n} aria-pressed={n===screen} onClick={()=>{if(n==='Markets')markets();else{start(false);view(n)}}}><I/>{n}</button>)}</nav>
 <div className="grow"/><span className="private"><LockKeyhole size={15}/>Private</span><span className="vr"/><button className="icon gear" aria-label="Settings" onClick={()=>open('Settings')}><Settings2/></button>
 <button className="primary" onClick={()=>connect()}><Plug/>{connected?'Feed settings':'Connect feed'}</button></div></header>
 <main className="shell"><div className="quote">
 <div className="asset"><button onClick={()=>open('Select asset')} aria-label={'Select asset, '+market.name}><Coin code={market.code}/><div><h1>{market.name}<ChevronDown size={17}/></h1><small>Binomo <i/> {market.kind}</small></div></button><button className={'icon '+(starOn?'saved':'')} aria-label="Save asset" onClick={()=>star(market.symbol)}><Star size={18}/></button></div>
 <div className="quoteprice"><strong>{fmt(last?.c,dp)}</strong>{delta!=null&&<span className={'chip '+tone(delta)}>{delta>=0?<ArrowUpRight/>:<ArrowDownRight/>}{delta>0?'+':''}{fmt(delta)}% <small>1h</small></span>}</div>
 <div className="facts">{[['1h high',hour.length===60?Math.max(...hour.map(x=>x.h)):null],['1h low',hour.length===60?Math.min(...hour.map(x=>x.l)):null]].map(([k,n])=><div key={k}><small>{k}</small><b>{fmt(n,dp)}</b></div>)}{live&&!paused&&status.payout!=null&&<div><small>Payout</small><b>{status.payout}%</b></div>}</div>
 <button className={'state '+(live&&!paused?'on':'')} onClick={()=>open('Data source')}>{live?<Radio/>:source==='Practice'?<FlaskConical/>:<RotateCcw/>}<div><b>{modeText}{!live&&' mode'}</b><small>{live?'OTCFeed · 1m close':source==='Replay'?'Imported CSV':'Simulated prices'}</small></div><ChevronDown size={15}/></button>
 </div>
 {live&&(resultError||status.left!=null)&&<div className="notice">{resultError?<AlertTriangle/>:<Clock3/>}<span>{resultError||status.left+' requests left today · Updates once per minute'}</span><button className="textbtn" onClick={update} disabled={status.loading}>Refresh</button></div>}
 {screen==='History'?<Ledger series={paused?[]:series} m={m} tz={tz} source={source} dp={dp} market={market} setM={setM}/>:<div className="dashboard">
 <Chart data={series} m={m} setM={setM} tz={tz} dp={dp} playing={playing} play={()=>{if(pos===stored.length)position(Math.max(50,pos-100));start(!playing)}} seek={v=>{start(false);position(v)}} pos={pos} total={stored.length} speed={speed} cycle={()=>setSpeed(speed>=4?1:speed*2)} live={live} source={source} close={close} refresh={update} countdown={!paused&&remaining>0?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):''} empty={resultError}/>
 <Signal r={r} m={m} source={source} help={help} notify={notify} toggle={()=>{alarm(!notify);say(notify?'Alerts off':source+' · In-app alerts on for new '+m+'m UP or DOWN signals. Keep this tab open.')}} cutoff={cutoff} tz={tz} threshold={threshold}/>
 <Analysis r={r} m={m} all={all} setM={setM} dp={dp} paused={paused} help={help}/>
 </div>}
 {!paused&&!r&&<p className="notice">At least 50 complete {m}m candles are needed for this signal. Select a shorter interval or advance the replay.</p>}
 <footer><span><ShieldCheck/>Independent analysis · No trade execution</span><span>Indicators can be wrong. You can lose your full stake.</span></footer></main>
 {dialog&&<Dialog key={dialog} title={dialog} exit={()=>modal('')} wide={dialog.includes('asset')||dialog.includes('markets')}>
 {['Binomo markets','Select asset'].includes(dialog)&&<Markets mode={dialog==='Select asset'&&source==='Practice'?'Practice':'Binomo'} connected={connected} choose={s=>select(s)} favs={favs} star={star} connect={connect}/>}
 {dialog==='Connect feed'&&<Connection connected={connected} done={done} markets={markets} pending={pending} importData={()=>open('Import candles')}/>}
 {dialog==='Import candles'&&<Importer done={select}/>}
 {dialog==='Data source'&&<div className="modaltext"><p>{source==='Practice'?'This chart uses simulated prices to demonstrate the indicators. It contains no real Binomo quotes.':source==='Replay'?'This is your imported history. Signals are for replay only.':'OTCFeed supplies independent minute candles. Compare them with your broker before relying on them.'}</p>
 {[[Radio,'Binomo markets',markets],[FlaskConical,'Practice mode',()=>select(samples[0])],[Upload,'Import candles',()=>open('Import candles')],[Plug,'Feed settings',()=>connect()]].map(([I,n,fn])=><button key={n} className="choice" onClick={fn}><I/>{n}<ChevronRight/></button>)}</div>}
 {dialog==='Settings'&&<div className="modaltext">{[['Time zone',tz,['IST','UTC'],zone],['Votes needed',threshold,[6,7,8],minimum]].map(([label,val,arr,fn])=><div className="pref" key={label}>{label}<div className="seg">{arr.map(x=><button key={x} aria-pressed={val===x} onClick={()=>fn(x)}>{x}</button>)}</div></div>)}
 <p>Changing the threshold recalculates all signals, including history. Alerts appear in this tab for the selected asset and interval.</p>
 <button className="choice" onClick={()=>open('Data source')}><Radio/>Data source<ChevronRight/></button><button className="choice" onClick={help}><CircleHelp/>How signals work<ChevronRight/></button></div>}
 {dialog==='How signals work'&&<div className="modaltext"><h3>One signal per closed candle</h3><p>UP requires {threshold} of 8 bullish readings. DOWN requires {threshold} bearish readings. Insufficient agreement or price activity gives WAIT. Expand an indicator row to see its rule.</p><p>The gauge shows the balance of bullish and bearish votes. A 7 of 8 reading does not mean an 87.5% chance of profit.</p><p>We combine uninterrupted 1-minute candles into complete UTC intervals. The 2-minute signal updates on even minutes. The first 50 candles warm up each timeframe.</p><p>OTCFeed is independent of Binomo. No live direction is shown for stale quotes, previews or incomplete intervals. Never use a replay as a live signal.</p><button className="secondary widebtn" onClick={()=>open('Settings')}>Adjust threshold</button></div>}
 </Dialog>}
 {toast&&<div className="toast" role="status"><Bell/>{toast}<button className="icon" onClick={()=>say('')} aria-label="Dismiss"><X/></button></div>}
 </>
}

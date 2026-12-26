'use client'
import {useState} from 'react'
import {Info,Activity,Bell,BellRing,TrendingUp,TrendingDown,Minus,ChevronRight,ChevronDown,Layers,ChartSpline,ChartNoAxesCombined,Download,Clock3,Pause,Filter,History} from 'lucide-react'
import {frames,fmt,time,tone,word,rules,history} from '../lib/engine'
import {Seg} from './chart'
function arc(p,r=110){let t=Math.PI*(1-p);return [150+r*Math.cos(t),144-r*Math.sin(t)]}
function Meter({r}){
 const d=r?.dir,[mx,my]=arc(r?.votes?.length?0.5+(r.up-r.down)/17:0.5),shade=d>0?'#40ebb4':d<0?'#ff657b':'#b8c1cd'
 const Icon=d>0?TrendingUp:d<0?TrendingDown:d==null?Pause:Minus
 return <div className={'meter '+tone(d)}><svg viewBox="0 0 300 161" aria-hidden>
 <defs><linearGradient id="spectrum">{['#ff6077','#ff8867','#ffc065','#e6db7c','#7de7a5','#35e8b2'].map((c,i)=><stop key={i} offset={i/5} stopColor={c}/>)}</linearGradient>
 <radialGradient id="glow" cy="95%" r="91%"><stop stopColor={shade} stopOpacity=".13"/><stop offset="1" stopColor={shade} stopOpacity="0"/></radialGradient></defs>
 <path d="M42 144a108 108 0 0 1 216 0Z" fill="url(#glow)"/>
 {Array.from({length:49},(_,i)=><line key={i} x1={arc(i/48,122)[0]} y1={arc(i/48,122)[1]} x2={arc(i/48,i%6?127:132)[0]} y2={arc(i/48,i%6?127:132)[1]} stroke={i%6?'#424e56':'#77818a'} strokeWidth="1.5"/>)}
 <path d="M40 144a110 110 0 0 1 220 0" fill="none" stroke={d==null?'#4e555e':'url(#spectrum)'} strokeWidth="11" strokeLinecap="round"/>
 <path d="M56 144a94 94 0 0 1 188 0" fill="none" stroke={shade} opacity=".17"/>
 {d!=null&&<g style={{filter:'drop-shadow(0 0 6px '+shade+'80)'}}><circle cx={mx} cy={my} r="10.5" fill="#10151b" stroke="white" strokeWidth="3"/><circle cx={mx} cy={my} r="5" fill={shade}/></g>}</svg>
 <div className="dialtxt"><Icon strokeWidth={2.7}/><strong>{word(d).toUpperCase()}</strong></div></div>
}
export function Signal({r,m,source,help,notify,toggle,cutoff,tz,threshold}){
 const up=r?.up||0,down=r?.down||0,neut=r?8-up-down:0
 return <section className="panel signal">
 <div className="head"><Activity className="accent"/><h2>{source==='Practice'?'Practice signal':source==='Replay'?'Replay signal':'Signal overview'}</h2><button className="icon info" aria-label="How signals work" onClick={help}><Info size={16}/></button><div className="grow"/><span className="tag">{m}m</span></div>
 <Meter r={r}/>
 <div className="consensus">{!r?'No current signal':r.quiet?'Insufficient price movement':r.dir?<><strong>{Math.max(up,down)} of 8</strong> indicators {r.dir>0?'bullish':'bearish'}</>:<>Mixed signals · {threshold} votes needed</>}</div>
 <div className="splitbar">{[[up,'up'],[neut,'neutral'],[down,'down']].map(([n,c])=>n>0?<i key={c} style={{flex:n}} className={c}/>:null)}</div>
 <div className="votes">{[['Bullish',up,'up'],['Neutral',neut,'neutral'],['Bearish',down,'down']].map(([label,n,c])=><span key={label}><i className={c}/>{label} <b>{r?n:'—'}</b></span>)}</div>
 <div className="signalfoot"><div><span><Clock3 size={15}/>Candle close</span><strong>{cutoff?time(cutoff,tz)+' '+tz:'—'}</strong></div>
 <button className={'secondary alertbtn'+(notify?' armed':'')} onClick={toggle}>{notify?<BellRing/>:<Bell/>}{notify?'Alert on':'Set alert'}</button></div>
 </section>
}
function Spark({series,index,dir}){
 const v=series.slice(-32).map(x=>x.v?.[index]).filter(Number.isFinite)
 if(v.length<2)return '—'
 const lo=Math.min(...v),delta=Math.max(...v)-lo||1
 let points=v.map((x,i)=>[i/(v.length-1)*98+1,24-21*(x-lo)/delta].join(',')).join(' ')
 return <svg className={'spark '+tone(dir)} viewBox="0 0 100 27"><defs><linearGradient id={'s'+index} x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".24"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs><polygon points={'1,27 '+points+' 99,27'} fill={'url(#s'+index+')'}/><polyline points={points} stroke="currentColor" fill="none" strokeLinejoin="round" strokeWidth="1.7"/></svg>
}
function Mark({dir,words=false}){
 const Icon=dir>0?TrendingUp:dir<0?TrendingDown:Minus
 return <span className={'mark '+tone(dir)}><Icon size={15}/>{dir==null?'—':words?(dir>0?'Bullish':dir<0?'Bearish':'Neutral'):word(dir).toUpperCase()}</span>
}
export function Analysis({r,m,all,setM,dp,paused,help}){
 const [open,toggle]=useState(-1),[by,filter]=useState('All')
 const target=1-['Bullish','Neutral','Bearish'].indexOf(by)
 return <>
 <section className="panel indicators">
 <div className="head"><ChartSpline className="accent"/><h2>Technical indicators</h2><span className="count">8</span><div className="grow"/><label className="select"><Filter size={14}/><select aria-label="Filter indicators" value={by} onChange={e=>filter(e.target.value)}>{['All','Bullish','Neutral','Bearish'].map(x=><option key={x} value={x}>{x==='All'?'All signals':x}</option>)}</select><ChevronDown size={14}/></label></div>
 <div className="igrid thead"><span>Indicator</span><span>Value</span><span>Trend</span><span>Signal</span></div>
 {rules.map(([name,params,rule],i)=>{
   let v=r?.votes[i],value=r?.v[i]
   if(by!=='All'&&v!==target)return null
   return <div className="indwrap" key={name}><button className="igrid irow" aria-expanded={open===i} onClick={()=>toggle(open===i?-1:i)}><span>{name} <small>{params}</small></span><span>{fmt(value,[1,2,4,6].includes(i)?dp:2)}</span><span>{r?<Spark series={all[m]} index={i} dir={v}/>:'—'}</span><span><Mark dir={v} words/><ChevronDown size={15}/></span></button>{open===i&&<p className="explain">{rule}</p>}</div>
 })}
 {by!=='All'&&!r?.votes.includes(target)&&<p className="explain">No matching indicators.</p>}
 </section>
 <div className="stack">
 <section className="panel scan"><div className="head"><Layers className="accent"/><h2>Timeframe scan</h2></div>
 {frames.map(v=>{let row=!paused&&all[v].at(-1)?.v?all[v].at(-1):null
 return <button className={'scanrow'+(m===v?' focus':'')} key={v} onClick={()=>setM(v)}><b>{v} min</b><span className="blocks" aria-label={row?row.up+' bullish, '+row.down+' bearish':'Unavailable'}>{Array.from({length:8},(_,i)=><i key={i} className={row?i<row.up?'up':i>=8-row.down?'down':'neutral':''}/>)}</span><Mark dir={row?.dir}/><ChevronRight size={16}/></button>})}
 </section>
 <section className="panel notes"><div className="head"><ChartNoAxesCombined className="accent"/><h2>Signal rules</h2></div><p>Only closed candles count. Indicators can overlap. Agreement does not measure your chance of profit.</p><button className="textbtn" onClick={help}>View calculation</button></section>
 </div></>
}
export function Ledger({series,m,tz,dp,source,market,setM}){
 const [only,choose]=useState('All'),[n,more]=useState(35)
 const hist=history(series,m),results=hist.filter(h=>only==='All'||only===word(h.dir))
 function download(){
   const lines=results.map(h=>[source,market.symbol,new Date(h.end).toISOString(),m,word(h.dir),h.up,h.down,h.c,h.next,h.result].join(','))
   const blob=new Blob([['mode,symbol,utc_close,minutes,direction,bullish,bearish,close,next_close,comparison',...lines].join('\r\n')],{type:'text/csv'})
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pulseframe-'+source+'-'+m+'m.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 return <section className="panel history"><div className="head"><History className="accent"/><h2>Signal history</h2><div className="grow"/><button className="secondary" onClick={download} disabled={!results.length}><Download/>Export CSV</button></div>
 <p>{source==='Practice'?'Simulated replay':source==='Replay'?'Imported history':'OTCFeed history'} · {market.name}. Each reading uses candles available at that close and compares the direction with the next close. These are historical comparisons, not executed trades.</p>
 <div className="numbers">{['Matched','Missed','Flat','Skipped'].map(x=><div key={x}><span>{x}</span> <strong>{hist.filter(h=>h.result===x).length}</strong></div>)}</div>
 <div className="histbar"><Seg m={m} setM={setM}/><label className="select"><select value={only} onChange={e=>choose(e.target.value)} aria-label="Filter direction">{['All','Up','Down','Wait'].map(x=><option key={x}>{x}</option>)}</select><ChevronDown size={14}/></label></div>
 <div className="scroll"><table><thead><tr>{['Close · '+tz,'Signal','Bullish','Bearish','Price','Next close','Outcome'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>
 {results.slice(0,n).map(row=><tr key={row.t}><td>{source!=='Practice'&&new Date(row.end+(tz==='IST'?19800000:0)).toISOString().slice(0,10)+' '}{time(row.end,tz)}</td><td><Mark dir={row.dir}/></td><td>{row.up}/8</td><td>{row.down}/8</td><td>{fmt(row.c,dp)}</td><td>{fmt(row.next,dp)}</td><td className={row.result==='Matched'?'up':row.result==='Missed'?'down':'neutral'}>{row.result}</td></tr>)}
 </tbody></table></div>
 {!results.length&&<p>No readings for this selection.</p>}{n<results.length&&<button className="secondary more" onClick={()=>more(n+50)}>Show more</button>}</section>
}

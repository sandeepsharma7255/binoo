'use client'
import {useEffect,useRef,useState} from 'react'
import {ChartCandlestick,ChartSpline,SlidersHorizontal,Maximize,Minimize,ChevronDown,Play,Pause,SkipForward,SkipBack,Minus,Plus,RotateCcw,Clock3,RefreshCw,Check,Radio} from 'lucide-react'
import {frames,fmt,time} from '../lib/engine'
const overlays=[['fast','EMA 9','#ffb95b'],['slow','EMA 21','#ac8fff'],['mid','Bollinger bands','#63b2ff'],['rsi','RSI 14','#b994ff']]
const green='#38dfae',red='#ff647c'
function Plot({data,line,show,dp,tz,scale,empty}){
 const el=useRef(),[[W,H],size]=useState([780,356]),[hover,over]=useState(null)
 useEffect(()=>{let ob=new ResizeObserver(([e])=>size([e.contentRect.width,e.contentRect.height]));ob.observe(el.current);return()=>ob.disconnect()},[])
 const n=Math.max(16,Math.floor((W-75)/(scale*(W<580?7.5:8.6))))
 const rows=data.slice(-n),last=rows.at(-1),R=W-Math.min(W*.34,Math.max(83,fmt(last?.c,dp).length*7.3+18)),dx=(R-10)/(rows.length+2),bottom=H-27,top=42,low=bottom-(show.rsi?Math.min(89,H*.235):3),height=low-top-10
 const prices=rows.flatMap(b=>[b.h,b.l,show.fast?b.fast:null,show.slow?b.slow:null,...(show.mid?[b.upper,b.lower]:[])]).filter(Number.isFinite)
 const min=Math.min(...prices),max=Math.max(...prices),range=(max-min)||max*.0001||1
 const hi=max+range*.1,span=range*1.2,x=i=>10+(i+.65)*dx,y=p=>top+(hi-p)/span*height,ry=p=>low+6+(1-p/100)*(bottom-low-13)
 const points=(key,fy=y)=>rows.map((r,i)=>r[key]!=null?[x(i),fy(r[key])].join(','):'').join(' ')
 const ticks=Math.max(3,Math.floor(height/43)),step=Math.max(1,Math.ceil(rows.length/(R/82)))
 const idx=hover?Math.min(rows.length-1,Math.max(0,Math.round((hover[0]-10)/dx-.65))):rows.length-1,cur=rows[idx],color=last?.c>=last?.o?green:red
 return <div className="plot" ref={el}>
 {!last?<div className="empty"><Radio/>{empty||'Waiting for full candles'}</div>:<>
 <div className="legend">{overlays.slice(0,3).map(([k,name,c])=>show[k]&&<span key={k}><i style={{background:c}}/>{name} <b style={{color:c}}>{fmt(cur[k],dp)}</b></span>)}</div>
 <svg width="100%" height="100%" role="img" aria-label="Closed candle chart" onPointerLeave={()=>over(null)} onPointerMove={e=>{let b=e.currentTarget.getBoundingClientRect(),a=e.clientX-b.left,v=e.clientY-b.top;over(a<R&&v>35&&v<bottom?[a,v]:null)}}>
 <defs><linearGradient id="wash" x2="0" y2="1"><stop stopColor={green} stopOpacity=".26"/><stop offset="1" stopColor={green} stopOpacity="0"/></linearGradient></defs>
 {Array.from({length:ticks+1},(_,i)=>{let yy=top+height*i/ticks;return <g key={i}><path stroke="#20262f" d={`M0 ${yy}H${R}`}/>{Math.abs(yy-y(last.c))>17&&<text x={R+9} y={yy+4}>{fmt(hi-i*span/ticks,dp)}</text>}</g>})}
 {rows.map((b,i)=>i%step===Math.floor(step/2)&&x(i)<R-20&&<g key={i}><path stroke="#20262f" d={`M${x(i)} ${top}V${bottom}`}/><text x={x(i)} y={H-9} textAnchor="middle">{time(b.t,tz)}</text></g>)}
 {show.mid&&['upper','lower','mid'].map(k=><polyline key={k} points={points(k)} stroke="#64abed" fill="none" strokeWidth="1.2" strokeDasharray={k==='mid'?'4 4':''}/>)}
 {line?<><polygon points={x(0)+','+low+' '+points('c')+' '+x(rows.length-1)+','+low} fill="url(#wash)"/><polyline points={points('c')} stroke={green} strokeWidth="2" fill="none"/></>:
 rows.map((b,i)=>{let col=b.c>=b.o?green:red,bw=Math.max(1,dx*.7);return <g key={b.t}><path stroke={col} strokeWidth={Math.max(1,dx*.12)} d={`M${x(i)} ${y(b.h)}V${y(b.l)}`}/><rect x={x(i)-bw/2} y={y(Math.max(b.c,b.o))} width={bw} height={Math.max(1.3,Math.abs(y(b.c)-y(b.o)))} rx=".6" fill={col}/></g>})}
 {overlays.slice(0,2).map(([k,,c])=>show[k]&&<polyline key={k} points={points(k)} stroke={c} fill="none" strokeWidth="1.75" strokeLinejoin="round"/>)}
 <path stroke={color} strokeDasharray="4 4" opacity=".7" d={`M0 ${y(last.c)}H${R}`}/><rect x={R} y={y(last.c)-12} width={W-R-6} height="24" fill={color} rx="4"/><text style={{fill:'#071414',fontWeight:700}} textAnchor="middle" x={(W+R-6)/2} y={y(last.c)+4}>{fmt(last.c,dp)}</text>
 {show.rsi&&<g><path stroke="#29303a" d={`M0 ${low}H${W}`}/><rect y={ry(70)} width={R} height={ry(30)-ry(70)} fill="#a084ff" fillOpacity=".07"/>
 {[70,30].map(v=><g key={v}><path stroke="#967ac7" strokeOpacity=".46" strokeDasharray="4 5" d={`M0 ${ry(v)}H${R}`}/><text x={R+12} y={ry(v)+4}>{v}</text></g>)}
 <polyline points={points('rs',ry)} stroke="#b599ff" strokeWidth="1.8" fill="none" strokeLinejoin="round"/>
 <text x={17} y={low+18} style={{fill:'#c4cbd6'}}>RSI 14<tspan dx="9" fill="#bd9cff">{fmt(cur.rs)}</tspan></text></g>}
 <path stroke="#29303a" d={`M0 ${bottom}H${W}M${R} ${top}V${bottom}`}/><text x={R+12} y={H-9}>{tz}</text>
 {hover&&<g><path stroke="#a5acb7" strokeDasharray="4 4" opacity=".8" d={`M${x(idx)} ${top}V${bottom}M0 ${hover[1]}H${R}`}/><circle cx={x(idx)} cy={y(cur.c)} r="4" fill="#fff"/></g>}</svg>
 {hover&&<div className="tooltip" style={{left:hover[0]>R*.55?12:Math.max(12,R-170)}}><strong>{time(cur.t,tz)} {tz}</strong>{['Open','High','Low','Close'].map(k=><div key={k}>{k} <b>{fmt(cur[k[0].toLowerCase()],dp)}</b></div>)}</div>}</>}
 </div>
}
export function Seg({m,setM}){return <div className="seg">{frames.map(v=><button key={v} onClick={()=>setM(v)} aria-pressed={v===m}>{v}m</button>)}</div>}
export default function Chart({data,m,setM,tz,dp,playing,play,pos,total,seek,speed,cycle,live,source,close,refresh,countdown,empty}){
 const [scale,zoom]=useState(1),[line,style]=useState(false),[show,options]=useState({fast:true,slow:true,rsi:true,mid:false}),[pop,popup]=useState(''),[big,expand]=useState(false)
 const bar=useRef()
 useEffect(()=>{function hide(e){if(!bar.current?.contains(e.target))popup('')}function esc(e){if(e.key==='Escape'){expand(false);popup('')}}document.addEventListener('pointerdown',hide);document.addEventListener('keydown',esc);return()=>{document.removeEventListener('pointerdown',hide);document.removeEventListener('keydown',esc)}},[])
 return <section className={'panel chart'+(big?' full':'')}>
 <div className="tools" ref={bar}>
 <Seg m={m} setM={setM}/><span className="vr"/><div className="anchor"><button className="plain" aria-label="Chart type" onClick={()=>popup(pop==='type'?'':'type')}>{line?<ChartSpline/>:<ChartCandlestick/>}<ChevronDown size={13}/></button>
 {pop==='type'&&<div className="pop">{['Candlesticks','Line'].map((v,i)=><button key={v} onClick={()=>{style(!!i);popup('')}}>{v}{!!i===line&&<Check/>}</button>)}</div>}</div>
 <div className="anchor"><button className="plain" aria-label="Indicators" onClick={()=>popup(pop==='ind'?'':'ind')}><SlidersHorizontal/><span>Indicators</span></button>
 {pop==='ind'&&<div className="pop">{overlays.map(([k,name,c])=><button key={k} onClick={()=>options({...show,[k]:!show[k]})}><i style={{background:c}}/>{name}{show[k]&&<Check/>}</button>)}</div>}</div>
 <div className="grow"/><div className="zoom"><button aria-label="Zoom out" disabled={scale<=.6} onClick={()=>zoom(Math.max(.6,scale-.2))}><Minus/></button><button aria-label="Zoom in" disabled={scale>=2.8} onClick={()=>zoom(Math.min(2.8,scale+.2))}><Plus/></button></div>
 <button className="icon" aria-label={big?'Exit full screen':'Expand chart'} onClick={()=>expand(!big)}>{big?<Minimize/>:<Maximize/>}</button>
 </div>
 {big&&<div className="expandedlabel">{source==="Practice"?"Practice · Simulated prices":source==="Replay"?"Imported replay":empty||"OTCFeed · Closed candles"}</div>}<Plot data={data} line={line} show={show} dp={dp} tz={tz} scale={scale} empty={empty}/>
 {!live?<div className="transport"><button className="icon" disabled={pos<=50} aria-label="Previous candle" onClick={()=>seek(pos-1)}><SkipBack/></button>
 <button aria-label={playing?'Pause replay':'Play replay'} className="play" onClick={play}>{playing?<Pause/>:pos===total?<RotateCcw/>:<Play/>}</button>
 <button className="icon" aria-label="Next candle" disabled={pos===total} onClick={()=>seek(pos+1)}><SkipForward/></button>
 <button className="speed" onClick={cycle} title="Replay speed">{speed}×</button>
 <input aria-label="Replay position" type="range" min={50} max={total} value={pos} style={{'--fill':(pos-50)/Math.max(1,total-50)*100+'%'}} onChange={e=>seek(+e.target.value)}/>
 <span><Clock3 size={15}/>{time(close,tz)} {tz}</span></div>:
 <div className="transport"><Clock3/> {close?'Last 1m close '+time(close,tz)+' '+tz:'No recent close'}<div className="grow"/>{countdown&&<span>Next close {countdown}</span>}<button className="icon" aria-label="Refresh data" onClick={refresh}><RefreshCw/></button></div>}
 </section>
}

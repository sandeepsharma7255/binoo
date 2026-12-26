import test from 'node:test'
import assert from 'node:assert/strict'
import {clean,analyze,group,readPack,demo,samples,history,csv,describe,frames} from './lib/engine.js'
const raw=demo(samples[0])
const start=raw[0].t
const sym='bm.EURUSD_otc'
const pack={
 now:start+600*60000+1800,
 market:{symbol:sym,updated:(start+600*60000)/1000,status:'LIVE'},
 candles:raw.map(b=>[b.t,b.o,b.h,b.l,b.c,true])
}
test('forming candle excluded even if completion flag is wrong',()=>{
 let x=readPack({...pack,candles:[...pack.candles,[start+600*60000,1,99999,1,50000,true]]},sym)
 assert.equal(x.error,'')
 assert.equal(x.rows.length,600)
 assert.equal(x.rows.at(-1).c,raw.at(-1).c)
})
test('missing, delayed, stale, preview, closed and incorrect sources never produce a live result',()=>{
 for(let mod of [{candles:pack.candles.slice(0,-1)},{market:{...pack.market,updated:0}},{preview:true},{unavailable:true},{delayed:true},{market:{...pack.market,status:'CLOSED'}}])assert.ok(readPack({...pack,...mod},sym).error)
 assert.throws(()=>readPack(pack,'bm.GBPUSD_otc'))
 assert.throws(()=>readPack(pack,'BTCUSDT'))
 assert.throws(()=>demo(pack.market))
})
test('gaps and incomplete candles reset the warm-up',()=>{
 for(let missing of [true,false]){
 const c=structuredClone(pack)
 if(missing)c.candles.splice(589,1)
 else c.candles[589][5]=false
 const p=readPack(c,sym)
 assert.equal(p.rows.length,10)
 assert.ok(p.error)
 }
})
test('aligned intervals preserve highs, lows, first open and last close',()=>{
 for(const m of frames){
 let z=group(raw.slice(1,599),m)
 assert.ok(z.every(r=>r.t%(m*60000)===0))
 for(let r of z){
 let i=(r.t-start)/60000,items=raw.slice(i,i+m)
 assert.equal(r.c,items.at(-1).c)
 assert.equal(r.o,items[0].o)
 assert.equal(r.h,Math.max(...items.map(x=>x.h)))
 assert.equal(r.l,Math.min(...items.map(x=>x.l)))
 assert.ok(i+m<=599)
 }
 }
})
test('rising, falling and flat sequences, threshold, no future data',()=>{
 const fixture=k=>Array.from({length:100},(_,i)=>({t:start+i*60000,o:500,c:500+i*k,l:500+i*k-1,h:500+i*k+1})).map(r=>({...r,o:r.c}))
 for(let k of [-1,0,1]){
 let a=analyze(fixture(k))
 assert.equal(a.at(-1).rs,50+50*k)
 assert.equal(a.at(-1).dir,k)
 assert.equal(a.at(-1).v[4],500+74.5*k)
 assert.equal(a.at(-1).v[6],10*k)
 assert.equal(a.at(-1).v[1],0)
 assert.equal(a.at(-1).v[2],k*6)
 }
 assert.equal(analyze(raw.slice(0,497),7).at(-1).dir,0)
 assert.equal(analyze(raw.slice(0,497),6).at(-1).dir,1)
 for(let m of frames){
 const data=group(raw,m)
 assert.deepEqual(analyze(data.slice(0,95)),analyze(data).slice(0,95))
 const h=history(analyze(data),m)
 assert.ok(['Skipped','Pending'].includes(h[0].result))
 assert.equal(h[1].next,h[0].c)
 }
})
test('CSV import and invalid OHLC rejection',()=>{
 const t=pack.candles.map(r=>r.slice(0,5).join(','))
 assert.equal(csv('time,open,high,low,close\n'+t.join('\n')).length,600)
 assert.throws(()=>csv(t.reverse().join('\n')))
 assert.throws(()=>clean([[start,12,9,10,8]]))
 assert.throws(()=>clean([[start,12,19,null,12]]))
 assert.equal(describe({symbol:'bm.CryptoIDX',name:'Crypto IDX'}).kind,'Crypto')
})

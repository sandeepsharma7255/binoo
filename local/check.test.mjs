import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {start} from './server.mjs'
import {snapshot} from './market.mjs'
import {readPack,csv,analyze} from '../source/lib/engine.js'

test('offline page, client bundle and sample replay',async()=>{
 const html=await readFile(new URL('../Pulseframe.html',import.meta.url),'utf8')
 assert.ok(html.includes('Offline practice'))
 assert.ok(!/<script[^>]+src=/i.test(html))
 const script=html.match(/<script>([\s\S]+?)<\/script>/)[1]
 assert.doesNotThrow(()=>new Function(script))
 const rows=csv(await readFile(new URL('../Practice-Sample.csv',import.meta.url),'utf8'))
 assert.equal(rows.length,600)
 assert.equal(analyze(rows).at(-1).votes.length,8)
})
test('local app serves packaged HTML and starts disconnected',async()=>{
 const {server,url}=await start()
 try{
   assert.equal(server.address().address,'127.0.0.1')
   const text=await (await fetch(url)).text()
   assert.ok(text.includes('Pulseframe'))
   const session=await fetch(url+'api/feed?session=1',{headers:{'x-pulse':'1'}})
   assert.deepEqual(await session.json(),{connected:false})
 }finally{await new Promise(resolve=>server.close(resolve))}
})
test('provider fixture is restricted to Binomo and excludes open minute',async()=>{
 const now=Date.now(),t=Math.floor(now/60000)*60,symbol='bm.EURUSD_otc'
 const simulated=async link=>Response.json(link.includes('/symbols')?{
   symbols:[{symbol,broker:'binomo',updated:now/1000,status:'LIVE'}, {symbol:'other',broker:'other'}]
 }:{symbol,tf:'1m',candles:Array.from({length:71},(_,i)=>({time:t-60*(70-i),open:2,high:3,low:1,close:2.5,complete:i<70}))})
 const base='http://localhost/api/feed'
 const list=await (await snapshot(base,'',simulated)).json()
 assert.equal(list.symbols.length,1)
 const quote=await (await snapshot(base+'?symbol='+symbol,'',simulated)).json()
 assert.equal(quote.preview,true)
 assert.equal(readPack(quote,symbol).rows.length,70)
 assert.ok(readPack(quote,symbol).error)
})

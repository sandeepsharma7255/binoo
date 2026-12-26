// A personal loopback app. No dependencies and no writes to disk.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {snapshot} from './market.mjs'

export async function start(){
 const page=await readFile(new URL('../Pulseframe.html',import.meta.url))
 const keys=new Map()
 const cookie='pulse_'+randomUUID().replaceAll('-','')
 let host
 const server=createServer(async(req,res)=>{
   res.setHeader('Cache-Control','no-store')
   res.setHeader('X-Frame-Options','DENY')
   res.setHeader('X-Content-Type-Options','nosniff')
   res.setHeader('Referrer-Policy','no-referrer')
   res.setHeader('Cross-Origin-Resource-Policy','same-origin')
   const reply=(status,obj)=>{
     res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'})
     res.end(JSON.stringify(obj))
   }
   try{
     if(req.headers.host!==host)return reply(403,{error:'Open the printed local address.'})
     const origin='http://'+host
     const url=new URL(req.url,origin)
     if(url.origin!==origin)return reply(400,{error:'Invalid URL.'})
     if(req.method==='GET'&&url.pathname==='/'){
       res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
       res.end(page)
       return
     }
     if(url.pathname!=='/api/feed')return reply(404,{error:'Not found.'})
     if(req.headers['x-pulse']!=='1'||(req.headers.origin&&req.headers.origin!==origin)||
        (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')){
       return reply(403,{error:'Use the local Pulseframe window.'})
     }
     const id=(req.headers.cookie||'').split(';').map(t=>t.trim()).find(c=>c.startsWith(cookie+'='))?.slice(cookie.length+1)
     if(req.method==='POST'){
       if(req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/json'))return reply(403,{error:'Use the local form.'})
       let message=''
       req.setEncoding('utf8')
       for await(const piece of req){message+=piece;if(message.length>512)return reply(413,{error:'Input too long.'})}
       let body
       try{body=JSON.parse(message)}catch{return reply(400,{error:'Invalid input.'})}
       if(body?.disconnect===true){
         keys.delete(id)
         res.setHeader('Set-Cookie',cookie+'=; Max-Age=0; Path=/api/feed; HttpOnly; SameSite=Strict')
         return reply(200,{connected:false})
       }
       if(typeof body?.key!=='string'||!/^otcf_[a-zA-Z0-9_.-]{8,240}$/.test(body.key))return reply(400,{error:'Use only an OTCFeed data key.'})
       const newId=randomUUID()
       keys.delete(id)
       keys.set(newId,body.key)
       res.setHeader('Set-Cookie',cookie+'='+newId+'; Path=/api/feed; HttpOnly; SameSite=Strict')
       return reply(200,{connected:true})
     }
     if(req.method!=='GET')return reply(405,{error:'Unsupported method.'})
     const result=await snapshot(url.href,keys.get(id)||'')
     return reply(result.status,await result.json())
   }catch{return reply(500,{error:'Could not complete the request.'})}
 })
 server.on('close',()=>keys.clear())
 await new Promise((resolve,reject)=>{
   server.once('error',reject)
   server.listen(0,'127.0.0.1',()=>{host='127.0.0.1:'+server.address().port;resolve()})
 })
 return {server,url:'http://'+host+'/'}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {url}=await start()
 console.log('\nPulseframe is running on this computer.\nOpen '+url+'\nKeep this window open. Press Ctrl+C to stop.\n')
 if(process.argv.includes('--open')){
   const [file,args]=process.platform==='win32'?['rundll32.exe',['url.dll,FileProtocolHandler',url]]:process.platform==='darwin'?['open',[url]]:['xdg-open',[url]]
   const child=spawn(file,args,{stdio:'ignore',detached:true})
   child.on('error',()=>console.log('Open the address above in your browser.'))
   child.unref()
 }
}

// Run with Node from this source folder after npm ci. All app assets are inlined.
import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('.', import.meta.url))
const read=p=>readFile(new URL(p,import.meta.url),'utf8')
const result=await build({
  absWorkingDir:root,
  stdin:{loader:'jsx',resolveDir:root,contents:`import {createRoot} from 'react-dom/client';import Page from './app/page.jsx';createRoot(document.getElementById('root')).render(<Page/>);`},
  bundle:true,platform:'browser',format:'iife',jsx:'automatic',minify:true,write:false,target:'es2022',
  define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{name:'portable',setup(api){
    api.onLoad({filter:/[\\/]app[\\/]page\.jsx$/},async args=>{
      const js=(await readFile(args.path,'utf8'))
        .replace("const previews=","const offline=location.protocol==='file:';\nconst previews=")
        .replace("let r\n try{r=await fetch","if(offline) throw Error('Offline practice. For provider data, run Start-Windows.bat or node local/server.mjs and open the local URL.');\n let r\n try{r=await fetch")
        .replace("Open the private site while signed in to access OTCFeed.","Restart the local app and open its printed address.")
        .replace("A secure, HTTP-only session cookie holds the key until you disconnect or your browser session ends.","The local server holds this key in memory. Disconnect or stop it to clear the key.")
        .replace("Allow first-party cookies on the private site and try again.","Allow cookies for the local app and try again.")
        .replace("function Connection({connected,done,markets,importData,pending}){",`function Connection({connected,done,markets,importData,pending}){
          if(offline)return <div className="modaltext"><h3>Offline practice</h3><p>This file runs locally with simulated prices. Import a candle CSV to replay your own data.</p><p>For an OTCFeed connection, extract the full ZIP. On Windows, run Start-Windows.bat with Node.js installed. On macOS or Linux, run node local/server.mjs. Open the address it prints.</p><button className="secondary widebtn" onClick={importData}>Import candles</button></div>`)
        .replace("mode={dialog==='Select asset'&&source==='Practice'?", "mode={offline||dialog==='Select asset'&&source==='Practice'?")
        .replace("<LockKeyhole size={15}/>Private","<LockKeyhole size={15}/>{offline?'Offline':'Local'}")
      return {contents:js,loader:'jsx'}
    })
  }}]
})
const code=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
if(!code.includes('Offline practice'))throw Error('Portable UI not generated')
const icon=Buffer.from(await read('public/favicon.svg')).toString('base64')
const css=await read('app/globals.css')
const licenses=(await Promise.all(['react','react-dom','scheduler','lucide-react'].map(async name=>name+'\n'+await read('node_modules/'+name+'/LICENSE')))).join('\n\n')
const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>Pulseframe · Binomo OTC analysis</title><link rel="icon" href="data:image/svg+xml;base64,${icon}">
<style>${css}</style></head>
<body><div id="root"></div><noscript>Open this file in a browser with JavaScript enabled.</noscript>
<script>${code}</script>
<!-- ${licenses.replaceAll('--','- -')} -->
</body></html>`
await writeFile(new URL('../Pulseframe.html',import.meta.url),html)
await writeFile(new URL('../THIRD-PARTY-NOTICES.txt',import.meta.url),licenses)
console.log('Built Pulseframe.html')


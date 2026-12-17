import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const entry=fileURLToPath(new URL('../dist/index.html',import.meta.url))
const port=Number(process.env.PREVIEW_PORT||8796)
const server=createServer(async(req,res)=>{
  const path=req.url?.split('?')[0]
  if(req.method!=='GET'||!['127.0.0.1','localhost'].includes(req.headers.host?.split(':')[0])){
    res.writeHead(403);res.end();return
  }
  res.setHeader('Cache-Control','no-store')
  if(path==='/health'){
    res.writeHead(200,{'Content-Type':'application/json'})
    res.end('{"ok":false,"mode":"offline-preview"}');return
  }
  if(path==='/'||path==='/index.html'){
    try{
      const file=await readFile(entry)
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(file)
    }catch{res.writeHead(503);res.end('Run pnpm build first.')}
    return
  }
  res.writeHead(404);res.end()
})
server.listen(port,'127.0.0.1',()=>console.log('Offline preview http://127.0.0.1:'+port+'/'))

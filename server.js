import {fileURLToPath} from 'node:url'
import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {atomic,results,entries,save} from './db.js'
import {challenge,validate,games,rounds,teams,score} from './public/model.js'
const types={svg:'image/svg+xml',html:'text/html',js:'text/javascript',css:'text/css',ttf:'font/ttf',png:'image/png',txt:'text/plain'}
const files=new Map(readdirSync('public').map(file=>['/'+file,readFileSync('public/'+file)]))
const port=Number(process.env.PORT||3000)
export const server=createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 const json=(status,data)=>{
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
  res.end(JSON.stringify(data))
 }
 try{
  if(req.method==='GET' && path==='/api/bracket'){
   const known=results()
   const current=challenge(known)
   const board=entries().map(entry=>{
    const {name,type,start}=entry
    return current.open && start===current.start ? {name,type,start} : {...entry,...score(entry,known)}
   })
   return json(200,{teams,rounds,games,results:known,...current,entries:board})
  }
  if(req.method==='POST' && path==='/api/entries'){
   if(req.headers['content-type']?.split(';')[0]!=='application/json') return json(415,{error:'Expected application/json'})
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){
    body+=chunk
    if(body.length>4096)return json(413,{error:'Entry too large'})
   }
   const entry=atomic(()=>{
    const entry=validate(JSON.parse(body),results())
    save(entry)
    return entry
   })
   return json(201,entry)
  }
  const file=path==='/'?'/index.html':path
  if(req.method==='GET' && files.has(file)){
   res.writeHead(200,{'Content-Type':types[file.split('.').pop()]})
   return res.end(files.get(file))
  }
  json(404,{error:'Not found'})
 }catch(error){json(400,{error:error.message})}
})
if(process.argv[1]===fileURLToPath(import.meta.url)) server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Listening on port '+port))

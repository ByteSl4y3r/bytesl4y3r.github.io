import {syntaxRanges} from '../src/highlight.mjs';
import fs from 'node:fs';
import http from 'node:http';
import {build} from 'esbuild';
import sharp from 'sharp';
import {archive,create,digest,display,ensure,files,history,imagePath,init,list,load,read,save,templates,atomic} from './vault.mjs';
import {covers,prepare,preview,publish,site} from './release.mjs';

const port=Number(process.env.PORT||3000);
const hosts=['127.0.0.1','localhost'].map(h=>h+':'+port);
init();
const bundle=await build({entryPoints:['studio/ui/main.js'],bundle:true,write:false,minify:true,platform:'browser',target:'es2022'});
const types={css:'text/css',html:'text/html',js:'text/javascript',woff2:'font/woff2',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg'};
const staticFiles=new Map([
 ['/','studio/ui/index.html'],['/studio.css','studio/ui/studio.css'],['/design.css','docs/design.css'],['/tokens.css','src/tokens.css'],
 ...fs.readdirSync('docs/assets').filter(n=>n.endsWith('.woff2')||n==='luffy.jpg'||covers.includes(n.split('.')[0])).map(f=>['/assets/'+f,'docs/assets/'+f])
]);
async function body(req){
 const chunks=[];let size=0;
 for await(const chunk of req){
  size+=chunk.length;
  ensure(size<=20*1024*1024,'Files must be under 20 MB.');
  chunks.push(chunk);
 }
 return Buffer.concat(chunks);
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');
 res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'none'");
 const send=(data,type='application/json',status=200)=>{
  res.writeHead(status,{'Content-Type':type});
  res.end(type==='application/json'?JSON.stringify(data):data);
 };
 const file=f=>send(fs.readFileSync(f),types[f.split('.').pop().toLowerCase()]);
 try{
  const host=req.headers.host;
  ensure(hosts.includes(host)&&(!req.headers.origin||req.headers.origin==='http://'+host),'Untrusted request.');
  const url=new URL(req.url,'http://'+host),route=url.pathname;
  const id=url.searchParams.get('id');
  if(req.method==='GET'){
   if(staticFiles.has(route))return file(staticFiles.get(route));
   if(route==='/studio.js')return send(bundle.outputFiles[0].contents,'text/javascript');
   const match=route.match(/^\/media\/((?:writeups|blogs)\/[\w-]+)\/(.+)$/);
   if(match)return file(imagePath(match[1],decodeURIComponent(match[2])));
   if(route==='/api/list')return send({notes:list(),display,covers,site,templates:Object.keys(templates)});
   if(route==='/api/note')return send({...load(id),images:files(id)});
   if(route==='/api/history')return send(history(id));
  }
  if(req.method==='POST'){
   ensure(req.headers.origin==='http://'+host&&req.headers['x-studio']==='local','Open Studio directly on localhost.');
   const raw=await body(req);
   if(route==='/api/upload'){
    load(id);
    const img=sharp(raw,{limitInputPixels:40000000});
    const {format}=await img.metadata();
    ensure(['png','jpeg','webp'].includes(format),'Choose a PNG, JPEG or WebP.');
    const data=await img.rotate().webp({lossless:true}).toBuffer();
    const name='images/'+digest(data).slice(0,16)+'.webp';
    atomic(imagePath(id,name),data);
    return send({name});
   }
   const data=JSON.parse(raw);
   if(route==='/api/create')return send(create(data));
   if(route==='/api/save')return send(save(data));
   if(route==='/api/archive')return send(archive(data));
   if(route==='/api/syntax')return send(data.map(syntaxRanges));
   if(route==='/api/preview')return send({html:preview(data)});
   if(route==='/api/review'){
    ensure(load(data.id).version===data.version,'The note changed outside Studio. Close this window and review the latest text.');
    return send((await prepare(data.id,data.remove)).review);
   }
   if(route==='/api/publish')return send(await publish(data));
  }
  send({error:'Not found'},'application/json',404);
 }catch(e){
  const error=e.message.startsWith('Command failed')?'Git or the site build failed. Check the local Studio terminal.':e.message;
  if(error!==e.message)console.error(e.message);
  send({error},'application/json',error.startsWith('Conflict')?409:400);
 }
});
server.listen(port,'127.0.0.1',()=>{
 console.log('ByteSlayer Studio  http://localhost:'+port+'\nObsidian vault    '+display);
});

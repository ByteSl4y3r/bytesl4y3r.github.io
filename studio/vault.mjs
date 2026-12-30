import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {parse,stringify} from 'yaml';

export const repo=process.cwd();
const windows=process.env.WSL_DISTRO_NAME&&fs.existsSync('/mnt/d');
export const vault=path.resolve(process.env.BYTESLAYER_VAULT||(windows?'/mnt/d/ByteSlayer Vault':path.join(os.homedir(),'ByteSlayer Vault')));
export const display=windows?vault.replace(/^\/mnt\/([a-z])\//,(_,c)=>c.toUpperCase()+':/').replaceAll('/','\\'):vault;
export const digest=data=>createHash('sha256').update(data).digest('hex');
export const read=f=>fs.readFileSync(f,'utf8');
export const published=()=>JSON.parse(read('posts.json'));
export const templates={
 'CTF writeup':['Challenge','Approach','Solution','Flag','Lessons learned'],
 CyberDefenders:['Scenario','Tools','Evidence','Questions','Conclusion'],
 'HTB Sherlock':['Scenario','Investigation','Questions','Timeline'],
 'Malware analysis':['Overview','Static analysis','Dynamic analysis','Indicators of compromise','Conclusion'],
 'Technical blog':['Introduction','Discussion','Conclusion','References'],
 Blank:[]
};
export function ensure(test,msg){if(!test)throw Error(msg)}
const idFormat=/^(writeups|blogs)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;
export function slugOf(id){
 const slug=idFormat.exec(id)?.[2];
 ensure(slug&&slug.length<=90&&!/^(home|about|blog|writeups|ctf-results|con|aux|prn|nul|com\d|lpt\d)$/i.test(slug),'Use a unique short address with lowercase letters, numbers and hyphens.');
 return slug;
}
export function safe(...parts){
 const file=path.resolve(vault,...parts);
 ensure(file.startsWith(vault+path.sep),'Invalid vault path.');
 for(let p=file;p!==vault;p=path.dirname(p)){
  ensure(!fs.lstatSync(p,{throwIfNoEntry:false})?.isSymbolicLink(),'Links outside the vault are disabled.');
 }
 return file;
}
const fileOf=id=>safe(id,slugOf(id)+'.md');
const stamp=()=>new Date().toISOString().replace(/:/g,'-');
export function atomic(file,text){
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const tmp=file+'.'+randomUUID()+'.tmp';
 fs.writeFileSync(tmp,text,{flag:'wx',mode:0o600});
 fs.renameSync(tmp,file);
}
function pack(meta,body){
 return '---\n'+stringify(meta,{lineWidth:0})+'---\n\n'+body;
}
function unpack(raw,id){
 const text=raw.replace(/^\uFEFF/,'').replaceAll('\r\n','\n');
 const parts=text.match(/^---\n([\s\S]*?)\n---(?:\n\n?)([\s\S]*)$/);
 ensure(parts||!text.startsWith('---\n'),'Check the closing --- in Obsidian.');
 const meta=parts?parse(parts[1],{maxAliasCount:0}):{};
 ensure(meta&&typeof meta==='object'&&!Array.isArray(meta),'Invalid note properties.');
 const body=parts?parts[2]:text;
 meta.title??=body.match(/^# (.+)$/m)?.[1]||slugOf(id);
 return {id,meta,body,version:digest(raw)};
}
export function load(id){return unpack(read(fileOf(id)),id)}
const state=id=>safe('.byteslayer',id,'public.json');
export function remember(id,snapshot){
 atomic(state(id),JSON.stringify(snapshot));
}
export function files(id){
 slugOf(id);
 return ['','images'].flatMap(dir=>{
  const base=safe(id,dir);
  if(!fs.existsSync(base))return [];
  return fs.readdirSync(base,{withFileTypes:true}).filter(f=>f.isFile()&&/^[^/\\<>:"*?|]+?\.(png|jpe?g|webp)$/i.test(f.name)).map(f=>path.posix.join(dir,f.name));
 });
}
export function imagePath(id,name){
 slugOf(id);
 ensure(typeof name==='string'&&/^(?:images\/)?[^/\\<>:"*?|]+\.(png|jpe?g|webp)$/i.test(name),'Only local PNG, JPEG and WebP images are supported.');
 return safe(id,name);
}
export function resolveImage(id,name){
 const file=decodeURIComponent(name.replace(/^\.\//,''));
 if(fs.existsSync(imagePath(id,file)))return file;
 if(!file.includes('/')&&fs.existsSync(imagePath(id,'images/'+file)))return 'images/'+file;
 throw Error('Missing image — '+file);
}
export function signature(id){
 const note=load(id);
 const media=files(id).map(name=>{const s=fs.statSync(imagePath(id,name));return [name,s.size,s.mtimeMs]});
 return digest(JSON.stringify([note.version,media]));
}
export function init(){
 ensure(vault!==repo&&!vault.startsWith(repo+path.sep),'Keep the private vault outside the repository.');
 fs.mkdirSync(vault,{recursive:true,mode:0o700});
 ensure(fs.realpathSync(vault)===vault,'Use a vault directory without symlinks.');
 for(const dir of ['writeups','blogs','.byteslayer'])fs.mkdirSync(safe(dir),{recursive:true});
 const config=safe('.obsidian','app.json');
 if(!fs.existsSync(config))atomic(config,JSON.stringify({attachmentFolderPath:'./images',useMarkdownLinks:true,newLinkFormat:'relative'},null,2));
 // Import published articles once. Existing working copies always win.
 for(const post of published()){
  const {slug,title,date,source,topic,keys}=post;
  const id=(source==='Blog'?'blogs/':'writeups/')+slug;
  const file=fileOf(id);
  if(fs.existsSync(file)||fs.existsSync(state(id)))continue;
  const raw=read('posts/'+slug+'.md');
  const meta={title,date:new Date(date+' 12:00 UTC').toISOString().slice(0,10),platform:source,category:topic,
   tags:keys.split(',').map(k=>k.trim()),description:post.description||'',difficulty:post.difficulty||'',event:post.event||'',cover:'cover.webp',
   original:raw.split('\n')[2].match(/https:\/\/medium\.com\/[^)]+/)?.[0]||''};
  fs.mkdirSync(safe(id,'images'),{recursive:true});
  const body=raw.split('\n').slice(4).join('\n');
  for(const [,name] of body.matchAll(/!\[[^\]]*\]\((images\/[-.\w]+)\)/g)){
   fs.copyFileSync('docs/'+name,imagePath(id,name),fs.constants.COPYFILE_EXCL);
  }
  fs.copyFileSync('docs/assets/'+(post.cover||slug)+'.webp',imagePath(id,meta.cover),fs.constants.COPYFILE_EXCL);
  atomic(file,pack(meta,body));
  remember(id,{signature:signature(id)});
 }
}
export function list(){
 const posts=published();
 const notes=[];
 for(const group of ['writeups','blogs']){
  for(const entry of fs.readdirSync(safe(group),{withFileTypes:true})){
   if(!entry.isDirectory()||entry.name.startsWith('.'))continue;
   const id=group+'/'+entry.name;
   try{
    const file=fileOf(id);
    if(!fs.existsSync(file))throw Error('Expected '+entry.name+'.md inside this folder.');
    const {meta,version}=load(id);
    const current=posts.find(p=>p.slug===entry.name);
    const saved=fs.existsSync(state(id))?JSON.parse(read(state(id))):{};
    const status=!current?'Draft':saved.signature===signature(id)?'Published':'Edited';
    notes.push({id,meta,version,status,modified:fs.statSync(file).mtimeMs,images:files(id)});
   }catch(e){notes.push({id,error:e.message,status:'Check note',meta:{title:entry.name},images:[]})}
  }
 }
 return notes.sort((a,b)=>String(b.meta.date||'').localeCompare(String(a.meta.date||'')));
}
export function create({id,title,template}){
 const slug=slugOf(id);
 ensure(!published().some(p=>p.slug===slug)&&!['writeups','blogs'].some(dir=>fs.existsSync(safe(dir,slug))),'This address already exists.');
 ensure(typeof title==='string'&&title.trim()&&Object.hasOwn(templates,template),'Choose a title and template.');
 const blog=id.startsWith('blogs/');
 const meta={title:title.trim(),date:new Date().toLocaleDateString('sv-SE'),platform:blog?'Blog':({CyberDefenders:'CyberDefenders','HTB Sherlock':'Hack The Box'}[template]||'CTF'),
  category:blog?'Research':'DFIR',difficulty:'',event:'',tags:[],description:'',cover:'',original:''};
 fs.mkdirSync(safe(id,'images'),{recursive:true});
 atomic(fileOf(id),pack(meta,templates[template].map(h=>'## '+h+'\n\n').join('\n')));
 return load(id);
}
const historyDir=id=>safe('.byteslayer',id,'history');
export function history(id){
 slugOf(id);
 const dir=historyDir(id);
 return fs.existsSync(dir)?fs.readdirSync(dir).filter(n=>n.endsWith('.md')).sort().reverse():[];
}
export function save({id,meta,body,version,restore}){
 const file=fileOf(id),raw=read(file);
 if(digest(raw)!==version)throw Error('Conflict — the file changed in Obsidian. Reload the disk version before continuing.');
 if(restore){
  ensure(history(id).includes(restore),'Revision not found.');
 }else{
  ensure(meta&&typeof meta==='object'&&!Array.isArray(meta)&&typeof body==='string','Missing article fields.');
 }
 const updated=restore?read(safe(historyDir(id),restore)):pack(meta,body);
 unpack(updated,id);
 if(updated!==raw){
  atomic(safe(historyDir(id),stamp()+'.md'),raw);
  ensure(read(file)===raw,'Conflict — the file changed in Obsidian.');
  atomic(file,updated);
 }
 return load(id);
}
export function archive({id,version}){
 const slug=slugOf(id);
 ensure(!published().some(p=>p.slug===slug),'Unpublish this article first.');
 ensure(load(id).version===version,'The draft changed. Reopen it first.');
 const dest=safe('.byteslayer','archive',stamp()+'-'+slug);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.renameSync(safe(id),dest);
 return {archived:dest};
}

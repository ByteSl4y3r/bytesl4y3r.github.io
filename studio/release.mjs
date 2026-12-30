import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {marked} from 'marked';
import sharp from 'sharp';
import {render} from '../src/render.mjs';
import {digest,ensure,imagePath,load,published,read,remember,repo,resolveImage,signature,slugOf} from './vault.mjs';

const run=promisify(execFile);
export const covers=['blade','eclipse','reflection','ronin','victoris-osint','watchmans-residue','xlmrat'];
export const site='https://bytesl4y3r.github.io/';
const remote='https://github.com/ByteSl4y3r/bytesl4y3r.github.io.git';
const dateString=date=>new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});

function mapImages(id,body,resolve){
 // Leave examples in code spans and fenced blocks untouched.
 const converted=body.replace(/^([`~]{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$|`+[^`\n]+`+|!\[\[([^\]\n|]+)(?:\|[^\]\n]*)?\]\]/gm,(raw,fence,name)=>name?'![Screenshot]('+encodeURI(name).replaceAll('(','%28').replaceAll(')','%29')+')':raw);
 const changes=[];
 marked.walkTokens(marked.lexer(converted),token=>{
  if(token.type==='image'){
   const file=resolveImage(id,token.href);
   const alt=token.text.replace(/[\[\]\n]/g,'');
   changes.push([token.raw,'!['+alt+']('+resolve(file)+')']);
  }
 });
 // Replace only Markdown images, never a matching literal inside a script.
 return converted.replace(/^([`~]{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$|`+[^`\n]+`+|!\[[^\]\n]*\](?:\([^\n)]*\)|\[[^\]\n]*\])/gm,raw=>changes.find(([original])=>original===raw)?.[1]??raw);
}
export function preview({id,body}){
 slugOf(id);
 return render(mapImages(id,body,name=>'/media/'+id+'/'+name.split('/').map(encodeURIComponent).join('/')));
}
function validate({id,meta:m,body}){
 const slug=slugOf(id);
 ensure(typeof m.title==='string'&&m.title.trim()&&typeof m.category==='string'&&m.category.trim(),'Add a title and category.');
 ensure(id.startsWith('blogs/')||(m.platform&&m.platform!=='Blog'),'Add a platform for this writeup.');
 for(const key of ['title','platform','date','category','description','difficulty','event','original','cover']){
  ensure(!m[key]||(typeof m[key]==='string'&&!/[\r\n]/.test(m[key])),'Check the '+key+' field.');
 }
 ensure(/^\d{4}-\d\d-\d\d$/.test(m.date)&&Number.isFinite(Date.parse(m.date))&&new Date(m.date+'T12:00Z').toISOString().startsWith(m.date),'Use a valid publication date.');
 ensure(!m.original||/^https:\/\/medium\.com\/[^\s()<>"']+$/.test(m.original),'Only Medium article URLs are supported for attribution.');
 ensure(!m.tags||Array.isArray(m.tags)&&m.tags.every(tag=>typeof tag==='string'),'Tags must be a list.');
 ensure(body.trim(),'Write something before publishing.');
 ensure(!/^(?:<<<<<<<|>>>>>>>|=======$)/m.test(body),'Resolve merge conflicts before publishing.');
 ensure(!/-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_)[\w]{24,}|AKIA[A-Z0-9]{16}/.test(body+JSON.stringify(m)),'Possible private key or token. Redact it before publishing.');
 const warnings=[];
 if(/<!--|%%/.test(body))warnings.push('Markdown source is public too. Remove any private comments, even if the preview hides them.');
 if(/password|credential|token\s*[:=]|secret\s*[:=]/i.test(body))warnings.push('Review any credentials and redact private values.');
 if(/!\[\[|!\[/.test(body))warnings.push('Check screenshots for personal data, credentials and flags.');
 if(/^(?:```|~~~)\s*$/m.test(body.replace(/^([`~]{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm,'')))warnings.push('Check for an unclosed code block.');
 const current=published().find(p=>p.slug===slug);
 ensure(!current||id.startsWith('blogs/')===(current.source==='Blog'),'Another section already uses this address.');
 return warnings;
}
export async function prepare(id,remove=false){
 const note=load(id),slug=slugOf(id),initial=signature(id),m=note.meta;
 const current=published().find(p=>p.slug===slug);
 if(remove)ensure(current&&id.startsWith('blogs/')===(current.source==='Blog'),'This article is already private.');
 const warnings=remove?[]:validate(note);
 const source=id.startsWith('blogs/')?'Blog':m.platform;
 const info={slug,title:m.title,source,topic:m.category,date:remove?'':dateString(m.date),keys:(m.tags||[]).join(', ')};
 for(const field of ['difficulty','description','event'])if(m[field])info[field]=m[field];
 const outputs=new Map(),used=new Map();
 let body='',coverBytes;
 if(!remove){
  body=mapImages(id,note.body,name=>{
   if(used.has(name))return used.get(name);
   const bytes=fs.readFileSync(imagePath(id,name));
   const old=/^images\/[a-z0-9-]+\.(png|jpe?g|webp)$/i.test(name)&&fs.existsSync('docs/'+name)&&bytes.equals(fs.readFileSync('docs/'+name));
   const dest=old?name:'images/'+slug+'-'+digest(bytes).slice(0,16)+'.webp';
   used.set(name,dest);
   if(!old)outputs.set('docs/'+dest,bytes);
   return dest;
  });
  const html=render(body);
  ensure(!html.includes('src="/media/'),'Remove any private preview URLs.');
  for(const [,href] of html.matchAll(/<img [^>]*src="([^"]+)"/g)){
   ensure([...used.values()].includes(href),'Use Markdown for each image.');
  }
  for(const [dest,bytes] of outputs){
   outputs.set(dest,await sharp(bytes).rotate().resize({width:3000,withoutEnlargement:true}).webp({lossless:true}).toBuffer());
  }
  if(!m.cover||m.cover.startsWith('builtin:')){
   info.cover=m.cover?m.cover.slice(8):'blade';
   ensure(covers.includes(info.cover),'Unknown cover.');
  }else{
   coverBytes=fs.readFileSync(imagePath(id,resolveImage(id,m.cover)));
   info.cover='post-'+slug+'-'+digest(coverBytes).slice(0,12);
   const same=covers.find(key=>coverBytes.equals(fs.readFileSync('docs/assets/'+key+'.webp')));
   if(same)info.cover=same;
   else outputs.set('docs/assets/'+info.cover+'.webp',await sharp(coverBytes).rotate().resize({width:1800,withoutEnlargement:true}).webp({quality:90}).toBuffer());
  }
 }
 ensure(signature(id)===initial,'An attachment or note changed during review. Review it again.');
 const text='# '+m.title+'\n\n**'+source+'** · '+m.date+' · Amr Khaled (ByteSlayer)'+(m.original?' · [Original on Medium]('+m.original+')':'')+'\n\n'+body;
 const head=await git(repo,'rev-parse','HEAD');
 const setup=await git(repo,'config','--local','--get','byteslayer.studioSetup').catch(()=>'');
 const firstRelease=setup===head&&await git(repo,'rev-parse','origin/main').catch(()=>'')!==head;
 return {id,slug,remove,info,text,outputs,head,review:{action:remove?'Unpublish':current?'Update':'Publish',title:m.title,url:site+'#'+slug,images:used.size,warnings,signature:initial,firstRelease,
  token:digest(JSON.stringify([head,firstRelease,id,remove,initial,info,text,[...outputs.keys()]]))}};
}

export function stage(dir,plan){
 const {slug,info,remove,text,outputs}=plan;
 const metaFile=path.join(dir,'posts.json'),file=path.join(dir,'posts',slug+'.md');
 const all=JSON.parse(read(metaFile)),remaining=all.filter(p=>p.slug!==slug);
 if(!remove){
  remaining.push(info);
  remaining.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  fs.writeFileSync(file,text);
  for(const [dest,data] of outputs)fs.writeFileSync(path.join(dir,dest),data);
 }else fs.unlinkSync(file);
 fs.writeFileSync(metaFile,JSON.stringify(remaining,null,2)+'\n');
 // Retire unused screenshots of this post. Keep assets referenced by other articles.
 const keep=remaining.map(p=>read(path.join(dir,'posts',p.slug+'.md'))).join('\n');
 for(const fname of fs.readdirSync(path.join(dir,'docs/images'))){
  const suffix=fname.slice(slug.length+1);
  if(fname.startsWith(slug+'-')&&/^(?:[a-f0-9]{16}\.webp|\d{2}\.(png|jpe?g))$/.test(suffix)&&!keep.includes(fname))fs.unlinkSync(path.join(dir,'docs/images',fname));
 }
 const old=all.find(p=>p.slug===slug)?.cover;
 if(old?.startsWith('post-'+slug+'-')&&/^[a-f0-9]{12}$/.test(old.slice(slug.length+6))&&!remaining.some(p=>p.cover===old))fs.unlinkSync(path.join(dir,'docs/assets',old+'.webp'));
}

const git=async(cwd,...args)=>(await run('git',args,{cwd,timeout:90000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})).stdout.trim();
let busy=false;
export async function publish({id,remove,token,confirmed},target=remote){
 ensure(confirmed===true&&typeof token==='string','Review this release first.');
 ensure(!busy,'Another publication is running.');
 busy=true;
 let dir;
 try{
  const plan=await prepare(id,!!remove);
  ensure(plan.review.token===token,'This note changed. Review it again.');
  ensure(await git(repo,'branch','--show-current')==='main'&&!await git(repo,'status','--porcelain'),'Commit or set aside site changes first.');
  ensure(await git(repo,'remote','get-url','--push','origin')===target,'Check the GitHub remote.');
  const {head}=plan;
  await git(repo,'fetch','-q','origin','main');
  const upstream=await git(repo,'rev-parse','FETCH_HEAD');
  // Only the pinned initial setup commit may accompany the first approved post.
  ensure(head===upstream||(plan.review.firstRelease&&await git(repo,'show','-s','--format=%P',head)===upstream),'The site and GitHub differ. Synchronize main before publishing.');
  dir=fs.mkdtempSync(path.join(os.tmpdir(),'byteslayer-release-'));
  await git(repo,'worktree','add','-q','--detach',dir,head);
  fs.symlinkSync(path.join(repo,'node_modules'),path.join(dir,'node_modules'),'dir');
  stage(dir,plan);
  await run(process.execPath,['build.mjs'],{cwd:dir,timeout:60000});
  await git(dir,'add','--','posts/'+plan.slug+'.md','posts.json','docs');
  if(!await git(dir,'diff','--cached','--name-only')){
   remember(id,{signature:plan.review.signature});
   return {message:'The public copy is already up to date.'};
  }
  await git(dir,'-c','user.name=ByteSlayer','-c','user.email=115163788+ByteSl4y3r@users.noreply.github.com','commit','-qm',plan.review.action+' '+plan.slug);
  const commit=await git(dir,'rev-parse','HEAD');
  ensure(plan.review.signature===signature(id),'An edit arrived during the build. Review it again.');
  await git(dir,'push','-q','origin','HEAD:refs/heads/main');
  try{
   await git(repo,'merge','--ff-only',commit);
   remember(id,{signature:remove?'':plan.review.signature,commit});
  }catch{
   return {commit,message:'GitHub accepted this release. Sync your local main branch before continuing.'};
  }
  return {commit,message:'Sent to GitHub. Pages is deploying your changes.'};
 }finally{
  if(dir)await git(repo,'worktree','remove','--force',dir).catch(()=>{});
  busy=false;
 }
}

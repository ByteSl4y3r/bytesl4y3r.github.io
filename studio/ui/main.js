import {snippetControls} from '../../src/snippets.mjs';
import {syntaxExtension} from './syntax.js';
import {tableBoundaries} from '../../src/table-boundaries.mjs';
import {Editor} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {TableKit} from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';
import {Markdown} from '@tiptap/markdown';
import {Copy,Check,WrapText,Folder,Settings2,Globe,ArrowUpRight,Menu,Search,Plus,ArrowLeft,Gem,History,Eye,PanelRight,X,Images,Library,NotebookPen,FileText,FilePenLine,ChevronRight,Bold,Italic,Heading2,Heading3,List,Quote,Code,CodeXml,Link,ImagePlus,Monitor,Smartphone,Upload,ChevronDown,MessageSquare} from 'lucide';

const icons={Copy,Check,WrapText,Folder,Settings2,Globe,ArrowUpRight,Menu,Search,Plus,ArrowLeft,Gem,History,Eye,PanelRight,X,Images,Library,NotebookPen,FileText,FilePenLine,ChevronRight,Bold,Italic,Heading2,Heading3,List,Quote,Code,CodeXml,Link,ImagePlus,Monitor,Smartphone,Upload,ChevronDown,MessageSquare};
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name].map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const modal=$('#modal'),content=$('#content'),md=$('#markdown'),title=$('#title');
let db,section='All articles',current,editor,dirty=false,saving=null,timer,toastTimer,conflict=false,uploadCover=false,opening=false;
function toast(message){
 clearTimeout(toastTimer);
 $('#toast').textContent=message;$('#toast').hidden=false;
 toastTimer=setTimeout(()=>$('#toast').hidden=true,3800);
}
function error(e){
 const msg=e.message||String(e);
 if(!modal.open)return toast(msg);
 let el=content.querySelector('.error');
 if(!el){el=document.createElement('div');el.className='error';content.append(el)}
 el.textContent=msg;
}
window.addEventListener('unhandledrejection',e=>{e.preventDefault();error(e.reason)});
async function api(endpoint,data){
 const r=await fetch('/api/'+endpoint,data===undefined?{}:{method:'POST',headers:{'X-Studio':'local'},body:data instanceof Blob?data:JSON.stringify(data)});
 const json=await r.json();
 if(!r.ok)throw Error(json.error||'Studio is unavailable.');
 return json;
}
const imageURL=(id,name)=>'/media/'+id+'/'+name.split('/').map(encodeURIComponent).join('/');
function coverURL({id,meta}){
 const c=String(meta.cover||'builtin:blade');
 return c.startsWith('builtin:')?'/assets/'+encodeURIComponent(c.slice(8))+'.webp':imageURL(id,c);
}
function dialog(label,html,wide=false){
 modal.className=wide?'wide':'';
 $('.modalTop h2').textContent=label;
 all('.modalTop .device').forEach(b=>b.remove());
 content.innerHTML=html;
 if(!modal.open)modal.showModal();
}
$('#close').onclick=()=>modal.close();
const slug=id=>id.split('/')[1];
const prettyDate=d=>d&&!isNaN(Date.parse(d))?new Date(d+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Undated';
const sections={'All articles':['Library',()=>true],Writeups:['NotebookPen',n=>n.id.startsWith('writeups/')],Blog:['FileText',n=>n.id.startsWith('blogs/')],Drafts:['FilePenLine',n=>n.status==='Draft'],Media:['Images',()=>true]};
async function refresh(){
 const result=await api('list');
 if(current)return;
 db=result;
 $('#nav').innerHTML='<small class="label">LIBRARY</small>'+Object.entries(sections).map(([name,[symbol,match]])=>
  '<button data-section="'+name+'">'+icon(symbol)+name+'<span>'+(name==='Media'?db.notes.reduce((a,n)=>a+n.images.length,0):db.notes.filter(match).length)+'</span></button>').join('');
 all('[data-section]').forEach(b=>b.onclick=()=>{
  section=b.dataset.section;$('#search').value='';$('#filter').value='';$('.rail').classList.remove('open');draw();
 });
 draw();
}
function draw(){
 if(!db)return;
 const media=section==='Media';
 all('[data-section]').forEach(b=>b.classList.toggle('active',b.dataset.section===section));
 const notes=db.notes.filter(sections[section][1]);
 $('#section').textContent=section;
 $('#summary').innerHTML=['Published','Draft','Edited'].map(s=>{
  const count=notes.filter(n=>n.status===s).length;
  return '<span>'+count+' '+s.toLowerCase()+(s==='Draft'&&count!==1?'s':'')+'</span>';
 }).join('');
 const term=$('#search').value.toLowerCase();
 const filtered=notes.filter(n=>(!$('#filter').value||n.status===$('#filter').value)&&
  [n.id,...Object.values(n.meta),...(media?n.images:[])].join(' ').toLowerCase().includes(term));
 if($('#sort').value==='title')filtered.sort((a,b)=>String(a.meta.title).localeCompare(String(b.meta.title)));
 if($('#sort').value==='modified')filtered.sort((a,b)=>b.modified-a.modified);
 $('#subtitle').textContent=media?'Images':'Articles';
 const table='<div class="row head"><span>Article</span><span>Category</span><span>Date</span><span>Status</span></div>';
 $('#library').innerHTML=filtered.length?(media?'<div class="gallery">'+filtered.map(n=>n.images.map(f=>
  '<button data-id="'+esc(n.id)+'" title="Open '+esc(n.meta.title)+'"><img loading="lazy" alt="" src="'+esc(imageURL(n.id,f))+'"><span>'+esc(f.split('/').pop())+'</span></button>').join('')).join('')+'</div>':
  '<div class="table">'+table+filtered.map(n=>'<button class="row" data-id="'+esc(n.id)+'"><div class="info"><img alt="" src="'+esc(coverURL(n))+'"><div><strong>'+esc(n.meta.title)+'</strong><small>'+esc(n.error||n.meta.platform||n.id)+'</small></div></div><span class="topic">'+esc(n.meta.category)+'</span><span class="date">'+prettyDate(n.meta.date)+'</span><span class="status '+n.status+'">'+n.status+'</span>'+icon('ChevronRight')+'</button>').join('')+'</div>'):
  '<div class="empty">'+(term?'No matching articles.':'No articles here yet.')+'<br><button class="soft" id="emptyNew">New article</button></div>';
 if($('#emptyNew'))$('#emptyNew').onclick=newNote;
}
$('#library').onclick=e=>{
 const btn=e.target.closest('[data-id]');
 if(!btn)return;
 const item=db.notes.find(n=>n.id===btn.dataset.id);
 if(item.error)return toast(item.error);
 openNote(item.id);
};
$('#search').oninput=draw;$('#filter').onchange=draw;$('#sort').onchange=draw;
$('#toggle').onclick=()=>$('.rail').classList.toggle('open');
document.addEventListener('click',e=>{if(!e.target.closest('.rail,#toggle'))$('.rail').classList.remove('open')});
$('#settings').onclick=()=>dialog('Workspace','<p>Open this folder as a vault in Obsidian once. The gem icon then opens the current article.</p><p><code>'+esc(db.display)+'</code></p><p>Drafts and revision history stay on this computer. Edits become public when you approve a release.</p><p>Publishing uses Git on this machine and GitHub Pages.</p><a target="_blank" rel="noreferrer" class="soft" style="padding:9px 12px" href="'+db.site+'">'+icon('Globe')+' '+db.site+'</a>');
const options=arr=>arr.map(s=>'<option>'+esc(s)+'</option>').join('');
function newNote(){
 const isBlog=section==='Blog';
 dialog('New article','<form id="create"><label class="field">Section<select id="group"><option value="writeups">Writeup</option><option value="blogs">Blog</option></select></label>'+
  '<label class="field">Title<input autofocus id="newTitle" required maxlength="150" placeholder="Article title"></label>'+
  '<label class="field">URL slug<input id="slug" required maxlength="90" pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="article-title"></label>'+
  '<label class="field">Template<select id="template">'+options(db.templates)+'</select></label>'+
  '<small>Saved privately in the Obsidian vault.</small><div class="actions"><button class="primary">Create draft '+icon('ChevronRight')+'</button></div></form>');
 $('#group').value=isBlog?'blogs':'writeups';
 const change=()=>$('#template').value=$('#group').value==='blogs'?'Technical blog':'CTF writeup';
 change();$('#group').onchange=change;
 let custom=false;
 $('#slug').oninput=()=>custom=true;
 $('#newTitle').oninput=e=>{if(!custom)$('#slug').value=e.target.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,90).replace(/^-|-$/g,'')};
 $('#create').onsubmit=async e=>{
  e.preventDefault();
  const data={id:$('#group').value+'/'+$('#slug').value,title:$('#newTitle').value,template:$('#template').value};
  await api('create',data);modal.close();await openNote(data.id);
 };
}
$('#new').onclick=newNote;
const fields={platform:'Platform',category:'Category',date:'Publication date',tags:'Tags, comma separated',difficulty:'Difficulty',event:'Event',description:'Description',original:'Original Medium URL'};
function showFields(){
 $('#fields').innerHTML=Object.entries(fields).filter(([k])=>!current.id.startsWith('blogs/')||!['platform','difficulty','event'].includes(k)).map(([key,label])=>{
  const val=current.meta[key]??'';
  return '<label class="field">'+label+'<input data-field="'+key+'" type="'+(key==='date'?'date':'text')+'" value="'+esc(Array.isArray(val)?val.join(', '):val)+'"></label>';
 }).join('');
 $('#cover img').src=coverURL(current);
}
function resize(){
 const page=$('.pageBody'),offset=page.scrollTop;
 for(const el of [title,md]){
  if(el.hidden)continue;
  el.style.height='auto';el.style.height=el.scrollHeight+2+'px';
 }
 page.scrollTop=offset;
 const count=md.value.trim().split(/\s+/).filter(Boolean).length;
 $('#stats').textContent=count+' words  ·  '+Math.ceil(count/205)+' min read  ·  '+current.id+'/'+slug(current.id)+'.md';
}
function showNote(note){
 editor?.destroy();editor=null;md.hidden=false;$('#visual').hidden=true;
 current=note;conflict=false;dirty=false;
 $('#conflict').hidden=true;
 $('#workspace').hidden=true;$('#editing').hidden=false;
 document.title=note.meta.title+' · Studio';
 const isPublic=db.notes.some(n=>n.id===note.id&&['Published','Edited'].includes(n.status));
 $('#remove').textContent=isPublic?'Unpublish article':'Archive draft';
 $('#remove').onclick=isPublic?()=>review(true):archive;
 $('#saved').textContent='Saved locally';
 $('#kind').textContent=(note.id.startsWith('blogs/')?'Blog':'Writeup')+'   /   '+slug(note.id);
 title.value=note.meta.title;md.value=note.body;
 const p=db.display+(db.display.includes('\\')?'\\'+note.id.replace('/','\\')+'\\':'/'+note.id+'/')+slug(note.id)+'.md';
 $('#obsidian').href='obsidian://open?path='+encodeURIComponent(p);
 all('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode==='markdown'));
 showFields();resize();schedulePreview();
}
const getNote=id=>api('note?id='+encodeURIComponent(id));
async function openNote(id){
 const note=await getNote(id);
 toggleSplit(false);
 showNote(note);$('.pageBody').scrollTop=0;
 $('.editGrid').classList.toggle('hide',innerWidth<=980);
}
function collect(){
 const meta={...current.meta,title:title.value};
 all('[data-field]').forEach(input=>{
  const key=input.dataset.field;
  meta[key]=key==='tags'?input.value.split(',').map(s=>s.trim()).filter(Boolean):input.value;
 });
 return {id:current.id,meta,version:current.version,body:md.value};
}
function changed(){
 dirty=true;
 $('#saved').textContent=conflict?'Conflict':'Saving…';
 clearTimeout(timer);timer=setTimeout(save,700);resize();schedulePreview();
}
function showConflict(){
 conflict=true;$('#saved').textContent='Conflict';$('#conflict').hidden=false;
}
async function save(){
 clearTimeout(timer);
 if(saving)await saving;
 if(!current||!dirty)return;
 if(conflict)throw Error('Resolve the file conflict before continuing.');
 dirty=false;
 const data=collect();
 const pending=api('save',data).then(saved=>{
  current.version=saved.version;
  if(!dirty){current.meta=saved.meta;current.body=saved.body;$('#saved').textContent='Saved locally'}
 }).catch(e=>{
  dirty=true;$('#saved').textContent='Save failed';
  if(e.message.startsWith('Conflict'))showConflict();
  throw e;
 }).finally(()=>{saving=null});
 saving=pending;await pending;
 if(dirty)return save();
}
async function leave(){
 await save();
 clearTimeout(previewTimer);previewId++;
 $('#live iframe').removeAttribute('srcdoc');
 current=null;editor?.destroy();editor=null;
 $('#workspace').hidden=false;$('#editing').hidden=true;document.title='ByteSlayer Studio';
 await refresh();
}
$('#back').onclick=leave;
$('#obsidian').onclick=async e=>{
 e.preventDefault();const url=e.currentTarget.href;
 await save();location.href=url;
};
$('#reload').onclick=async()=>{clearTimeout(timer);showNote(await getNote(current.id))};
$('#backup').onclick=()=>{
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(collect(),null,2)]));link.download=slug(current.id)+'-recovery.json';link.click();URL.revokeObjectURL(link.href);
};
$('#fields').oninput=changed;
md.oninput=title.oninput=changed;
$('#panel').onclick=()=>{toggleSplit(false);$('.editGrid').classList.toggle('hide')};
$('#closePanel').onclick=()=>$('.editGrid').classList.add('hide');
addEventListener('resize',()=>{if(innerWidth<=980)toggleSplit(false);if(current)resize()});
window.addEventListener('beforeunload',e=>{if(dirty||saving){e.preventDefault();e.returnValue=''}});
async function sync(){
 if(document.hidden||modal.open||saving||conflict||opening)return;
 if(!current)return;
 const {id,version}=current;
 opening=true;
 try{
  const note=await getNote(id);
  if(!current||current.id!==id||current.version!==version||saving||modal.open)return;
  if(note.version!==version){
   if(dirty)return showConflict();
   showNote(note);toast('Updated from disk');
  }
  current.images=note.images;
 }finally{opening=false}
}
setInterval(()=>sync().catch(error),3000);
addEventListener('focus',()=>{if(!modal.open&&db)(current?sync():refresh()).catch(error)});
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open){$('.rail').classList.remove('open');if(innerWidth<=980)$('.editGrid').classList.add('hide')}
 if((e.ctrlKey||e.metaKey)&&!modal.open){
  if(e.key==='s'&&current){e.preventDefault();save().catch(error)}
  if(e.key==='k'&&!current){e.preventDefault();$('#search').focus()}
 }
});

function visualMode(visual){
 if(visual===!!editor)return;
 if(visual){
  const localImage=Image.extend({
   addNodeView(){return ({node})=>{
    const dom=document.createElement('img');
    const name=decodeURIComponent(node.attrs.src||'').replace(/^\.\//,'');
    dom.alt=node.attrs.alt||'Image';
    if(current.images.includes(name))dom.src=imageURL(current.id,name);
    return {dom};
   }}
  });
  editor=new Editor({
   element:$('#visual'),content:tableBoundaries(md.value),contentType:'markdown',
   extensions:[StarterKit.configure({link:{openOnClick:false},codeBlock:{defaultLanguage:'text'}}),localImage,syntaxExtension(api),TableKit.configure({table:{renderWrapper:true}}),Markdown],
   editorProps:{attributes:{'aria-label':'Visual article editor'},handlePaste:(_,event)=>{
    if(event.clipboardData.files.length){handleFiles(event.clipboardData.files);return true}
    return false;
   }},
   onUpdate:({editor})=>{md.value=editor.getMarkdown();changed()}
  });
  toast('Visual edits may reformat Markdown. Keep Obsidian embeds and custom syntax in Markdown mode.');
 }else{editor.destroy();editor=null}
 $('#visual').hidden=!visual;md.hidden=visual;
 all('[data-mode]').forEach(b=>b.classList.toggle('active',(b.dataset.mode==='visual')===visual));
 resize();
}
all('[data-mode]').forEach(b=>b.onclick=()=>visualMode(b.dataset.mode==='visual'));
const actions=[
 ['Heading2','Heading','\n## ','','Section','toggleHeading',{level:2}],
 ['Heading3','Subheading','\n### ','','Subheading','toggleHeading',{level:3}],
 ['Bold','Bold','**','**','text','toggleBold'],
 ['Italic','Italic','*','*','text','toggleItalic'],
 ['List','Bullet list','\n- ','','Item','toggleBulletList'],
 ['Quote','Blockquote','\n> ','','Quote','toggleBlockquote'],
 ['Code','Inline code','`','`','code','toggleCode'],
 ['Folder','File path','`','`','path'],
 ['CodeXml','Code block','\n```','\n```\n',''],
 ['Link','Link','[','](https://)','Link'],
 ['MessageSquare','Question and answer','\n### ','\n\n> **Answer** ','Question'],
 ['ChevronDown','Collapsible hint','\n> [!hint]- Hint\n> ','\n','Hint text'],
 ['ImagePlus','Insert image']
];
function insert(before,after='',placeholder=''){
 const start=md.selectionStart,end=md.selectionEnd;
 const selection=md.value.slice(start,end)||placeholder;
 md.setRangeText(before+selection+after,start,end,'end');
 md.focus();md.setSelectionRange(start+before.length,start+before.length+selection.length);
 changed();
}
function setFenceLanguage(language){
 const {selectionStart:start,selectionEnd:end,value}=md;
 let block;
 for(const match of value.matchAll(/^ {0,3}(`{3,}|~{3,})([^\n]*)$/gm)){
  const [,fence,info]=match;
  if(!block){
   if(match.index>start)break;
   block={fence,offset:match.index+match[0].length-info.length,info};
  }else if(fence[0]===block.fence[0]&&fence.length>=block.fence.length&&!info.trim()){
   if(end<=match.index)break;
   block=null;
  }
 }
 if(!block)return false;
 const label=block.info.match(/^\s*\S*/)[0];
 md.setRangeText(language,block.offset,block.offset+label.length,'preserve');
 changed();
 return true;
}
$('#tools').innerHTML=actions.map(([name,label])=>'<button class="icon" aria-label="'+label+'" title="'+label+'">'+icon(name)+'</button>').join('')+
 '<select aria-label="Code language" id="language">'+options(['python','bash','powershell','javascript','json','http','wireshark','regex','sql','yaml','path','registry','teamviewer','usn','files','extension','expression','flag','hash','message','questions','html','css','typescript','java','c','cpp','csharp','go','rust','php','ruby','xml','docker','text'])+'</select>';
all('#tools button').forEach((button,i)=>button.onclick=()=>{
 const [symbol,,open,close,text,command,arg]=actions[i];
 const lang=$('#language').value;
 if(symbol==='ImagePlus')return media(false);
 if(symbol==='Folder'){
  $('#language').value='path';
  if(editor){
   if(editor.isActive('codeBlock'))return editor.chain().focus().updateAttributes('codeBlock',{language:'path'}).run();
   if(editor.state.selection.empty)return editor.chain().focus().setCodeBlock({language:'path'}).run();
   return editor.chain().focus().setCode().run();
  }
  if(setFenceLanguage('path'))return;
  if(md.selectionStart===md.selectionEnd||md.value.slice(md.selectionStart,md.selectionEnd).includes('\n'))return insert('\n```path\n','\n```\n');
 }
 if(editor){
  if(command)return editor.chain().focus()[command](arg).run();
  if(symbol==='CodeXml')return editor.chain().focus().toggleCodeBlock({language:lang}).run();
  if(symbol==='Link'){
   const href=prompt('Link URL','https://');
   if(href&&/^https?:\/\//i.test(href))editor.chain().focus().setLink({href}).run();
   return;
  }
  visualMode(false);
 }
 insert(open+(symbol==='CodeXml'?lang+'\n':''),close,text);
});
$('#language').onchange=e=>{
 if(!editor)return setFenceLanguage(e.target.value);
 if(editor.isActive('codeBlock'))editor.chain().focus().updateAttributes('codeBlock',{language:e.target.value}).run();
};
function useImage(name,asCover){
 if(asCover){current.meta.cover=name;$('#cover img').src=coverURL(current);changed()}
 else if(editor)editor.chain().focus().setImage({src:encodeURI(name),alt:'Screenshot'}).run();
 else insert('\n![Screenshot]('+encodeURI(name).replaceAll('(','%28').replaceAll(')','%29')+')\n');
}
async function handleFiles(files,asCover=false){
 const note=current;
 for(const file of Array.from(files)){
  if(!file.type.startsWith('image/'))continue;
  const {name}=await api('upload?id='+encodeURIComponent(note.id),file);
  if(note!==current)return;
  if(!current.images.includes(name))current.images.push(name);
  useImage(name,asCover);
  if(asCover)return;
 }
}
function media(asCover){
 uploadCover=asCover;
 const paths=[...current.images,...(asCover?db.covers.map(k=>'builtin:'+k):[])];
 dialog(asCover?'Choose a cover':'Insert a screenshot','<div class="actions"><button class="soft" id="choose">'+icon('Upload')+' Upload image</button></div><div class="gallery">'+paths.map(name=>'<button><img alt="" src="'+esc(coverURL({id:current.id,meta:{cover:name}}))+'"><span>'+esc(name.split('/').pop().replace('builtin:',''))+'</span></button>').join('')+'</div>');
 all('#content .gallery button').forEach((b,i)=>b.onclick=()=>{modal.close();useImage(paths[i],asCover)});
 $('#choose').onclick=()=>$('#upload').click();
}
$('#upload').onchange=e=>{
 const files=Array.from(e.target.files);e.target.value='';modal.close();return handleFiles(files,uploadCover);
};
$('#medialink').onclick=()=>media(false);
$('#cover').onclick=()=>media(true);
md.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();handleFiles(e.clipboardData.files)}};
for(const event of ['dragover','drop'])document.addEventListener(event,e=>{
 if(!current||modal.open||!Array.from(e.dataTransfer.types).includes('Files'))return;
 e.preventDefault();e.stopPropagation();
 if(event==='drop')handleFiles(e.dataTransfer.files,!!e.target.closest('#cover'));
},true);

$('#versions').onclick=async()=>{
 await save();
 const history=await api('history?id='+encodeURIComponent(current.id));
 dialog('Version history',history.length?'<p>Restore a local revision. Your current text will also be saved to history.</p><label class="field">Revision<select id="revision">'+options(history)+'</select></label><div class="actions"><button id="restore" class="primary">Restore revision</button></div>':'<p>Previous versions will appear here after you edit this article in Studio.</p>');
 if(history.length)$('#restore').onclick=async()=>{
  const note=await api('save',{id:current.id,version:current.version,restore:$('#revision').value});
  modal.close();showNote({...note,images:current.images});toast('Restored locally');
 };
};
let previewTimer,previewId=0;
function toggleSplit(on){
 $('.editGrid').classList.toggle('split',on);
 $('#split').setAttribute('aria-pressed',on);
 $('#live').hidden=!on;
 if(current){resize();schedulePreview()}
}
$('#split').onclick=()=>toggleSplit($('#live').hidden);
function schedulePreview(){
 const revision=++previewId;
 clearTimeout(previewTimer);
 if($('#live').hidden||!current)return;
 previewTimer=setTimeout(async()=>{
  const note=collect(),frame=$('#live iframe');
  try{
   const {html}=await api('preview',note);
   if(previewId!==revision||!current)return;
   const offset=frame.contentWindow.scrollY;
   attachControls(frame,offset);
   frame.srcdoc=previewPage(note,html);
  }catch(e){if(previewId===revision)frame.srcdoc='<p style="color:#ff9090">'+esc(e.message)+'</p>'}
 },400);
}
$('#preview').onclick=async()=>{
 await save();
 const note=collect();
 const {html}=await api('preview',note);
 dialog('Preview','<iframe title="Site preview" sandbox="allow-same-origin"></iframe>',true);
 const frame=$('#content iframe');
 for(const [name,device] of [['Monitor','Desktop'],['Smartphone','Mobile']]){
  const button=document.createElement('button');button.className='icon device';button.title=device;button.setAttribute('aria-label',device);
  button.innerHTML=icon(name);button.onclick=()=>frame.classList.toggle('mobile',device==='Mobile');
  $('#close').before(button);
 }
 attachControls(frame);
 frame.srcdoc=previewPage(note,html);
};
function attachControls(frame,offset=0){
 frame.onload=()=>{
  const doc=frame.contentDocument;
  if(!doc?.querySelector('article'))return;
  const controls=snippetControls(doc,{CodeXml:icon('CodeXml'),Copy:icon('Copy'),Check:icon('Check'),WrapText:icon('WrapText')});
  controls.setupCode(doc.querySelector('article'));
  frame.contentWindow.addEventListener('pagehide',()=>controls.codeSize.disconnect(),{once:true});
  frame.contentWindow.scrollTo(0,offset);
 };
}
function previewPage(note,html){
 const m=note.meta;
 return '<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/design.css"><style>body{padding:30px 5%}main{max-width:1080px;margin:auto}h1{font-size:clamp(30px,5vw,52px);line-height:1.16;margin:10px 0}a{pointer-events:none}</style></head><body class="still"><div id="copy-status" role="status"></div><main><div class="origin">'+esc(m.platform)+'<i></i>'+esc(m.category)+'</div><h1>'+esc(m.title)+'</h1><div class="byline">'+esc(prettyDate(m.date))+'</div><div class="reading"><article>'+html+'</article><aside><img src="'+esc(coverURL(current))+'"><b>On this page</b>'+[...note.body.matchAll(/^##+ (.*)$/gm)].map(([,h])=>'<p>'+esc(h)+'</p>').join('')+'</aside></div></main></body></html>';
};
async function archive(){
 await save();
 dialog('Archive draft?','<p>This moves the draft and its images into the private .byteslayer/archive folder. You can move the folder back to restore it.</p><div class="actions"><button class="danger" id="confirmArchive">Archive draft</button></div>');
 $('#confirmArchive').onclick=async()=>{
  await api('archive',{id:current.id,version:current.version});modal.close();await leave();
 };
}
async function review(remove=false){
 await save();
 const id=current.id;
 dialog('Checking article','<p>Checking the note and its images…</p>');
 let result;
 try{result=await api('review',{id,remove,version:current.version})}catch(e){dialog('Check your article','');throw e}
 if(!modal.open||id!==current?.id)return;
 dialog(result.action+' article?','<h3>'+esc(result.title)+'</h3><p><code>'+esc(result.url)+'</code></p>'+
  (result.firstRelease?'<p>This first release also pushes the Studio source and site updates to the public repository. The editor runs only on your computer.</p>':'')+
  (remove?'<p>This removes the article from the live site. The local note is kept. Previously published files may remain in Git history.</p>':
  '<p>The article, cover and '+result.images+' referenced images will go to the public repository. Other notes stay local.</p><ul>'+result.warnings.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul>')+
  '<label class="check"><input type="checkbox" id="checked">'+(remove?'I want to unpublish this article.':'I reviewed the article and images for private data and have permission to publish now.')+'</label><div class="actions"><button id="release" class="primary" disabled>'+result.action+' on GitHub '+icon('ArrowUpRight')+'</button></div>');
 const button=$('#release');
 $('#checked').onchange=e=>button.disabled=!e.target.checked;
 button.onclick=async()=>{
  button.disabled=true;button.textContent='Building…';$('#close').disabled=true;modal.oncancel=e=>e.preventDefault();
  try{
   const r=await api('publish',{id,token:result.token,remove,confirmed:true});
   modal.close();await leave();toast(r.message);
  }catch(e){dialog('Release stopped','');throw e}
  finally{$('#close').disabled=false;modal.oncancel=null}
 };
}
$('#publish').onclick=()=>review(false);
refresh();

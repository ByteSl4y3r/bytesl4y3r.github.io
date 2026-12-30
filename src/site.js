const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let active,layout='grid';
const byline=p=>`<div class="byline">${p.date}<i></i>ICON_Clock ${p.minutes} min read</div>`;
const card=p=>`<a class="card" href="#${p.slug}"><span class="cover">${$('#img-'+p.slug).innerHTML}</span><div class="details"><span class="origin">${p.source}<i></i>${p.topic}</span><div class="caption"><h3>${p.title}</h3>ICON_ArrowUpRight</div>${byline(p)}</div></a>`;
function draw(){
 $('#cards').innerHTML=posts.filter(p=>p.source!=='Blog'&&(!$('#topic').value||p.topic===$('#topic').value)).map(card).join('');
}
draw();$('#topic').onchange=draw;const blog=posts.filter(p=>p.source==='Blog');
$('#blogrow').innerHTML=blog.map(card).join('');
if(!blog.length){
 $('#blog').remove();$('#navigation a[href="#blog"]').remove();
}
for(const k of ['grid','list'])$('#'+k).onclick=()=>{
 layout=k;$('#cards').classList.toggle('rows',k==='list');
 for(const b of all('.layout button'))b.setAttribute('aria-pressed',b.id===k);
};
function menu(show){$('#navigation').classList.toggle('open',show);$('#toggle').setAttribute('aria-expanded',show)}
$('#toggle').onclick=()=>menu(!$('#navigation').classList.contains('open'));
$('#up').onclick=()=>scrollTo(0,0);
const dialog=$('#search'),q=$('#q'),zoom=$('#zoom');
function search(){
 const words=q.value.trim().toLowerCase().split(/\s+/);
 const results=posts.filter(p=>words.every(w=>[p.title,p.keys,p.topic,p.source,p.date,$('#post-'+p.slug).content.textContent].join(' ').toLowerCase().includes(w)));
 $('#results').innerHTML=results.map(p=>`<a class="result" href="#${p.slug}"><b>${p.title}</b><small>${p.topic}</small>ICON_ArrowUpRight</a>`).join('')||'<div class="result">No matches. Try a topic or a tool name.</div>';
}
$('#find').onclick=()=>{menu(false);q.value='';search();dialog.showModal();q.focus()};q.oninput=search;
for(const d of [dialog,zoom]){d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d||e.target.closest('a'))d.close()})}
document.addEventListener('keydown',e=>{
 if(dialog.open){
 let r=all('.result'),i=r.indexOf(document.activeElement);
 if(e.key==='Enter'&&e.target===q){r[0]?.click();return}
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();(e.key==='ArrowDown'?(r[i+1]||q):(i<0?r.at(-1):r[i-1]||q))?.focus()}return
 }
 if(e.key==='Escape')menu(false);
 if(!zoom.open&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k'))){e.preventDefault();$('#find').click()}
});
const reader=$('#reader');
const copyStatus=$('#copy-status');
let statusTimer;
async function writeClipboard(text){
 try{
  await navigator.clipboard.writeText(text);
  return true;
 }catch{
  // Older browsers and local HTTP previews may lack the Clipboard API.
  const field=document.createElement('textarea'),focus=document.activeElement;
  field.readOnly=true;
  field.style.cssText='position:fixed;top:0;left:-9999px;opacity:0';
  field.value=text;
  document.body.append(field);
  field.select();
  try{return document.execCommand('copy')}catch{return false}
  finally{field.remove();focus?.focus({preventScroll:true})}
 }
}
function bindCopy(button,code){
 let timer;
 button.addEventListener('click',async event=>{
  const selection=getSelection();
  if(!code.closest('pre')&&event.detail&&!selection.isCollapsed&&selection.containsNode(code,true))return;
  const copied=await writeClipboard(code.textContent);
  if(!button.isConnected)return;
  clearTimeout(timer);
  clearTimeout(statusTimer);
  button.classList.toggle('copied',copied);
  if(!copied){
   selection.selectAllChildren(code);
   copyStatus.textContent='Copy unavailable. Copy the selected text manually.';
  }else{
   copyStatus.textContent='Copied to clipboard';
  }
  copyStatus.classList.toggle('quiet',copied&&button.classList.contains('copy-block'));
  timer=setTimeout(()=>button.classList.remove('copied'),1800);
  statusTimer=setTimeout(()=>copyStatus.textContent='',copied?1800:5000);
 });
}
// Keep columns aligned by default. Offer wrapping only for long lines.
const codeSize=new ResizeObserver(entries=>{
 for(const {target:pre} of entries){
  const wide=pre.scrollWidth>pre.clientWidth;
  const wrap=pre.previousElementSibling.querySelector('.wrap-code');
  wrap.hidden=!wide&&!pre.classList.contains('wrapped');
  pre.tabIndex=wide||pre.scrollHeight>pre.clientHeight?0:-1;
 }
});
function setupCode(article){
 for(const code of article.querySelectorAll('code')){
  if(code.closest('a,button'))continue;
  const pre=code.closest('pre');
  if(pre){
   const frame=document.createElement('div');
   frame.className='snippet';
   frame.innerHTML='<div class="snippet-bar">ICON_CodeXml<span></span>'+
    '<button type="button" class="wrap-code" title="Wrap lines" aria-label="Wrap lines" aria-pressed="false" hidden>ICON_WrapText</button>'+
    '<button type="button" class="copy-block"><span>ICON_Copy Copy</span><span>ICON_Check Copied</span></button></div>';
   const label=pre.dataset.language||'Plain text';
   frame.querySelector('span').textContent=label;
   pre.replaceWith(frame);
   frame.append(pre);
   const wrap=frame.querySelector('.wrap-code');
   wrap.onclick=()=>wrap.setAttribute('aria-pressed',pre.classList.toggle('wrapped'));
   codeSize.observe(pre);
   const button=frame.querySelector('.copy-block');
   button.setAttribute('aria-label','Copy '+label);
   bindCopy(button,code);
  }else{
   const button=document.createElement('button');
   button.type='button';
   button.className='copy-inline';
   button.title='Click to copy';
   button.setAttribute('aria-label','Copy '+code.textContent);
   code.replaceWith(button);
   button.append(code);
   bindCopy(button,code);
  }
 }
}
const defaultPage=$('#profile').hidden?'home':'about';
let outline=[],selected=-1,pinned=null;
const resizeOutline=new ResizeObserver(()=>trackSection(true));
function trackSection(force=false){
 if(!outline.length)return;
 const list=outline[0].link.parentElement;
 if(!list.clientHeight)return;
 if(pinned && Math.abs(pinned.y-scrollY)>1)pinned=null;
 const bottom=scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2;
 const line=Math.max(105,Math.min(170,innerHeight*.2));
 let index=0;
 for(let n=1;n<outline.length;n++){
  if(outline[n].heading.getBoundingClientRect().top>line)break;
  index=n;
 }
 if(bottom)index=outline.length-1;
 // Several headings near the end can share the same last scroll position.
 if(pinned)index=pinned.index;
 if(index===selected&&!force)return;
 outline[selected]?.link.removeAttribute('aria-current');
 selected=index;
 const item=outline[index].link;
 item.setAttribute('aria-current','location');
 // Scroll only the table of contents, never the document, while reading.
 const top=item.offsetTop-list.scrollTop;
 if(top<0||top+item.offsetHeight>list.clientHeight){
  list.scrollTop=item.offsetTop-(list.clientHeight-item.offsetHeight)/2;
 }
}
function buildOutline(article){
 const list=$('.toc-links');
 outline=Array.from(article.querySelectorAll('h2,h3'),(heading,index)=>{
  heading.id='part-'+index;
  const link=document.createElement('a');
  link.href='#'+heading.id;
  link.textContent=heading.textContent;
  if(heading.tagName==='H3')link.className='subtopic';
  link.addEventListener('click',event=>{
   event.preventDefault();
   heading.scrollIntoView({block:'start',behavior:'instant'});
   pinned={index,y:scrollY};
   trackSection(true);
  });
  list.append(link);
  return {heading,link};
 });
 resizeOutline.observe(article);
 resizeOutline.observe(list);
}
reader.addEventListener('click',e=>{
 if(e.target.matches('article img')){let img=$('#zoom img');img.src=e.target.src;img.alt=e.target.alt;zoom.showModal()}
});
function route(){
 codeSize.disconnect();
 copyStatus.textContent='';
 resizeOutline.disconnect();outline=[];selected=-1;pinned=null;
 const key=location.hash.slice(1)||defaultPage;
 active=posts.find(p=>p.slug===key);
 const about=key==='about'||key==='ctf-results',landing=!active&&!about;
 const current=active?(active.source==='Blog'?'blog':'writeups'):about?'about':key;
 for(const a of all('nav a')){
  a.classList.toggle('active',a.hash==='#'+current);
  if(a.classList.contains('active'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 }
 $('#landing').hidden=!landing;
 $('#profile').hidden=!about;
 reader.hidden=!active;reader.replaceChildren();menu(false);
 document.title=(active?.title||(about?'About':'Amr Khaled'))+' · ByteSlayer';
 if(active){
  const p=active,next=posts[(posts.indexOf(p)+1)%posts.length];
  reader.innerHTML=`<a class="back" href="#${current}">ICON_ArrowLeft All ${current==='blog'?'blog posts':'writeups'}</a><div class="origin">${p.source}<i></i>${p.topic}</div><h1>${p.title}</h1>${byline(p)}<div class="reading"><article></article><aside aria-label="On this page"><b>On this page</b><div class="toc-links"></div></aside></div>`;
  if(p.url)reader.querySelector('.byline').insertAdjacentHTML('beforeend',`<i></i><a href="${p.url}" rel="noreferrer" target="_blank">Original on Medium ↗</a>`);
  const article=$('article');article.append($('#post-'+p.slug).content.cloneNode(true));
  $('aside').prepend($('#img-'+p.slug).content.cloneNode(true));
  setupCode(article);
  if(p.slug==='webstrike')article.querySelector('a[href*="cyberdefenders.org"]').textContent='Open the CyberDefenders lab ↗';
  buildOutline(article);
  article.insertAdjacentHTML('beforeend',`<a class="next" href="#${next.slug}">Read next · ${next.title} ICON_ArrowRight</a>`);
 }
 document.body.classList.toggle('reading-mode',!!active);
 if(key==='ctf-results'){
  const results=$('#ctf-results');
  results.focus({preventScroll:true});
  results.scrollIntoView();
 }else if(landing&&['blog','writeups'].includes(key))document.getElementById(key)?.scrollIntoView();
 else scrollTo(0,0);
 progress();
}
function progress(){$('#progress').style.width=(active?100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight):0)+'%';trackSection()}
addEventListener('scroll',progress,{passive:true});addEventListener('hashchange',route);
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash&&!a.closest('aside')){e.preventDefault();route()}});
route();

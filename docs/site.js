const posts=[{"slug":"xlmrat","title":"XLMRat","source":"CyberDefenders","topic":"Network Forensics","date":"13 Jun 2026","keys":"PCAP, Wireshark, PowerShell, malware","url":"https://medium.com/@amrk5204/xlmrat-lab-writeup-cyberdefenders-3dbcfd60264b","minutes":3},{"slug":"watchmans-residue","title":"The Watchman’s Residue","source":"Holmes CTF","topic":"DFIR","date":"28 Sept 2025","keys":"Windows, logs, registry, digital forensics","url":"https://medium.com/@amrk5204/holmes-ctf-2025-the-watchmans-residue-b1f534616c15","minutes":8},{"slug":"victoris-osint","title":"Victoris 4.0 Finals","source":"IEEE Victoris","topic":"OSINT","date":"26 Sep 2025","keys":"Domains, attribution, public records","url":"https://medium.com/@amrk5204/ieee-victoris-4-0-ctf-2025-finals-osint-challenges-bb611d468602","minutes":5},{"slug":"silent-breach","title":"Silent Breach","source":"CyberDefenders","topic":"Endpoint Forensics","date":"20 Jul 2025","keys":"Windows, browser history, FTK Imager","url":"https://medium.com/@amrk5204/silent-breach-lab-writeup-2aecb6761464","minutes":6},{"slug":"webstrike","title":"WebStrike","source":"CyberDefenders","topic":"Network Forensics","date":"15 Jun 2025","keys":"HTTP, Snort, Wireshark, packet capture","url":"https://medium.com/@amrk5204/webstrike-blue-team-lab-cyberdefenders-baae354a0eac","minutes":3}];
function snippetControls(document,icons){
const copyStatus=document.querySelector('#copy-status');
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
  const selection=document.getSelection();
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
   frame.innerHTML='<div class="snippet-bar">'+icons.CodeXml+'<span></span>'+
    '<button type="button" class="wrap-code" title="Wrap lines" aria-label="Wrap lines" aria-pressed="false" hidden>'+icons.WrapText+'</button>'+
    '<button type="button" class="copy-block"><span>'+icons.Copy+' Copy</span><span>'+icons.Check+' Copied</span></button></div>';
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
return {setupCode,codeSize,copyStatus};
}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const escapeHTML=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const name of new Set(posts.filter(p=>p.source!=='Blog').map(p=>p.topic))){
 $('#topic').add(new Option(name,name));
}
let active,layout='grid';
const byline=p=>`<div class="byline">${escapeHTML(p.date)}<i></i><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> ${p.minutes} min read</div>`;
const card=p=>`<a class="card" href="#${p.slug}"><span class="cover">${$('#img-'+p.slug).innerHTML}</span><div class="details"><span class="origin">${escapeHTML(p.source)}<i></i>${escapeHTML(p.topic)}</span><div class="caption"><h3>${escapeHTML(p.title)}</h3><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></div>${byline(p)}</div></a>`;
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
 const results=posts.filter(p=>words.every(w=>[p.title,p.keys,p.topic,p.source,p.date,p.description,p.event,p.difficulty,$('#post-'+p.slug).content.textContent].join(' ').toLowerCase().includes(w)));
 $('#results').innerHTML=results.map(p=>`<a class="result" href="#${p.slug}"><b>${escapeHTML(p.title)}</b><small>${escapeHTML(p.topic)}</small><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></a>`).join('')||'<div class="result">No matches. Try a topic or a tool name.</div>';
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
const {setupCode,codeSize,copyStatus}=snippetControls(document,{CodeXml:'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>',WrapText:'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16-3 3 3 3"/><path d="M3 12h14.5a1 1 0 0 1 0 7H13"/><path d="M3 19h6"/><path d="M3 5h18"/></svg>',Copy:'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',Check:'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'});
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
  reader.innerHTML=`<a class="back" href="#${current}"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg> All ${current==='blog'?'blog posts':'writeups'}</a><div class="origin">${escapeHTML(p.source)}<i></i>${escapeHTML(p.topic)}</div><h1>${escapeHTML(p.title)}</h1>${byline(p)}<div class="reading"><article></article><aside aria-label="On this page"><b>On this page</b><div class="toc-links"></div></aside></div>`;
  if(p.url)reader.querySelector('.byline').insertAdjacentHTML('beforeend',`<i></i><a href="${escapeHTML(p.url)}" rel="noreferrer" target="_blank">Original on Medium ↗</a>`);
  const article=$('article');article.append($('#post-'+p.slug).content.cloneNode(true));
  $('aside').prepend($('#img-'+p.slug).content.cloneNode(true));
  setupCode(article);
  const lab=article.querySelector('a[href*="cyberdefenders.org"]');
  if(p.slug==='webstrike'&&lab)lab.textContent='Open the CyberDefenders lab ↗';
  buildOutline(article);
  article.insertAdjacentHTML('beforeend',`<a class="next" href="#${next.slug}">Read next · ${escapeHTML(next.title)} <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>`);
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

// Local portrait plate, cel-style face animation and hand-drawn vapor.
// The circular crop is in the supplied image's 442 × 350 coordinate system.
function makePortrait(){
 const base=$('.brand img');
 const surface=document.createElement('canvas');
 surface.width=surface.height=350;
 const g=surface.getContext('2d');
 const tau=2*Math.PI;
 const sat=x=>Math.max(0,Math.min(1,x));
 const ease=x=>sat(x)**2*(3-2*sat(x));
 const bell=(x,center,width)=>Math.exp(-(((x-center)/width)**2));
 const fill=(path,color)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 const stroke=(path,color,w)=>{g.lineWidth=w;g.strokeStyle=color;g.stroke(new Path2D(path))};
 let start=-4.6,last=0;
 function trigger(){
  if((last-start)%7.2>1.75 && !document.body.classList.contains('still'))start=last;
 }
 for(const event of ['pointerover','focusin','pointerdown']){
  document.addEventListener(event,e=>{
   const hit=e.target.closest('.brand,.profile-title .portrait');
   if(hit&&!hit.contains(e.relatedTarget))trigger();
  });
 }
 function eye(cx,cy,tilt,w,h,close,fire,glint){
  g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(w/26,h/26);
  // A shadow closes over each eye before the thin smiling crease appears.
  const shade=g.createRadialGradient(0,0,22,0,0,50);
  shade.addColorStop(0,'#31182e');shade.addColorStop(1,'#28182c00');
  g.globalAlpha=Math.min(1,close*1.5);g.fillStyle=shade;g.fillRect(-54,-54,108,108);
  g.globalAlpha=1;
  const top=-26+close*18,bottom=27-close*32;
  const l=close*5,r=close*6;
  const lid='M-26 '+l+' Q-19 '+(top*1.17)+' 0 '+top+' Q21 '+(top*.94)+' 26 '+r+' Q23 '+(bottom*1.1)+' 1 '+bottom+' Q-22 '+(bottom*.96)+' -26 '+l+'Z';
  g.globalAlpha=(1-.95*close)*(.56+.44*fire);
  g.shadowColor='#ff4817';g.shadowBlur=8+fire*16;
  const amber=g.createLinearGradient(0,-26,0,25);
  amber.addColorStop(0,'#ff5613');amber.addColorStop(.7,'#ff9a15');amber.addColorStop(1,'#ffe58e');
  fill(lid,amber);
  g.shadowBlur=0;
  if(close>.1){
   g.globalAlpha=close;
   stroke('M-30 8Q-1 -23 29 8','#150c22',6);
   g.shadowBlur=8;g.shadowColor='#ff5614';stroke('M-26 7Q-1 -19 26 7','#ffac5b',3.5);
  }
  if(glint>.001){
   g.globalAlpha=glint*(1-close);
   g.translate(-6,-4);g.rotate(-tilt-.24);
   g.shadowColor='#ff7d32';g.shadowBlur=11;
   fill('M-67 0L-8 -3L0 -16L4 -3L50 0L4 3L0 18L-6 3Z','#fff2ac');
  }
  g.restore();
 }
 function laugh(a){
  if(a<.01)return;
  g.save();
  g.globalAlpha=ease(a*4.5);
  // Jaw follows the arc of the head. Upper teeth remain anchored.
  const j=18*a;
  const mouth=new Path2D('M151 229 Q246 258 315 188 Q327 '+(264+j)+' 254 '+(292+j)+' Q182 '+(311+j)+' 151 229Z');
  g.strokeStyle='#110e1b';g.lineWidth=5;g.stroke(mouth);
  g.clip(mouth);
  g.fillStyle='#160b1e';g.fillRect(135,182,200,154);
  const teeth=g.createLinearGradient(150,202,312,270);
  teeth.addColorStop(0,'#ffcabb');teeth.addColorStop(.23,'#afa2c9');teeth.addColorStop(.74,'#88799e');teeth.addColorStop(1,'#574973');
  g.save();g.translate(0,8*(1-a));
  fill('M145 214L325 175L327 204 Q253 277 147 246Z',teeth);
  stroke('M168 230L173 254 M190 235L193 257 M226 235L228 259 M263 228L266 251 M294 202L298 237','#2e1c39',2.4);g.restore();
  g.save();g.translate(0,26*a-9);
  fill('M163 284Q244 308 321 231L326 319H165Z',teeth);
  stroke('M197 279L202 308 M242 270L247 305 M281 255L287 284','#2d2042',2.6);g.restore();
  g.globalAlpha=ease((a-.25)*1.6);
  fill('M188 289Q219 263 244 274Q278 250 300 262Q282 298 238 303Q208 308 188 289','#a14765');
  fill('M219 279Q239 267 246 278Q273 252 288 264Q275 285 216 290','#ed8893');
  g.restore();
 }
 function steam(t,power){
  for(const sign of [-1,1]){
   g.save();g.translate(221,0);g.scale(sign,1);
   for(let i=0;i<3;i++){
    const u=(t*(3/7.2)+i/3+(sign===1?.25:0))%1;
    const side=Math.sin(t*(tau/2.4)+i+sign);
    g.save();g.translate(137+13*side+13*Math.sin(tau*u),392-445*u);
    g.rotate(.44*side);g.scale(.55+.55*u,.69+power*.32);
    g.globalAlpha=Math.sin(Math.PI*u)*(.58+.36*power);
    fill('M-7 131C54 76 -76 46 -17 -11C-3 -25 18 -15 13 0C9 12 -7 11 -5 1C-3 6 8 3 5 -4C-7 -17 -20 16 3 35C32 62 33 96 -7 131Z','#f9eaff');
    stroke('M-18 88Q-61 72 -40 32Q-50 65 -18 88','#e0baff',4);
    g.restore();
   }
   g.restore();
  }
 }
 // Draw the second expression as its own animated cel. Keep a broad
 // silhouette and just five points in the grin at navigation size.
 function shade(age,clock){
  const {sin,cos}=Math;
  const power=ease(age/.47)*ease((clock.end-age)/.5);
  const pulse=sin(age*3.2),breath=sin(age*2.1);
  g.save();g.setTransform(1,0,0,1,0,0);
  // Sweep the hairline over the original face, then lift it back off.
  if(power<1){
   const line=power*495-80;
   g.beginPath();g.moveTo(0,-100);g.lineTo(350,-100);
   g.lineTo(350,line-50);g.bezierCurveTo(273,line-115,161,line+94,0,line+47);
   g.closePath();g.clip();
  }
  const aura=g.createRadialGradient(179,170,68,179,170,201);
  aura.addColorStop(0,'#18113b');aura.addColorStop(.68,'#5531a5');
  aura.addColorStop(.92,'#aec9ff');aura.addColorStop(1,'#32187e');
  g.fillStyle=aura;g.fillRect(0,0,350,350);
  const ink='#040410',blue='#7883e5',snow='#f9faff';
  function curl(x,y,r,angle,mirror=1){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(mirror*r,r);
   fill('M-71 23C-29 53 12 63 37 27C55 0 37 -41 6 -43C-22 -46 -44 -24 -37 1C-32 22 -7 30 6 15C21 -3 4 -22 -11 -13C1 -13 5 -2 -2 4C-14 13 -29 -6 -17 -19C3 -41 40 -17 27 11C16 35 -31 42 -71 23Z','#6b75ce');
   fill('M-73 19C-17 73 55 53 48 -4C45 -37 11 -56 -21 -42C-58 -27 -43 26 -14 24C9 25 22 4 12 -9C4 -20 -9 -17 -12 -10C1 -18 11 -1 2 8C-15 27 -43 1 -28 -23C-13 -48 37 -39 38 -4C39 37 -17 48 -73 19Z','#b8d0ff');
   stroke('M-51 35C17 68 63 31 43 -20C31 -47 -7 -55 -28 -31C-48 -9 -32 20 -12 20C13 19 17 -11 -6 -14','#242758',3.5);
   g.restore();
  }
  fill('M-4 359Q11 293 126 267L106 192L257 196L260 257Q321 274 366 351Z',ink);
  stroke('M227 310C277 349 313 304 284 287C261 274 253 312 277 301M255 329Q241 336 247 366','#5943a7',7);
  g.save();g.translate(179,182+4*breath);
  g.rotate(-.20+.05*pulse-.11*bell(age,clock.ignite,.32));
  g.translate(-179,-182);
  const jaw='M66 138Q43 108 37 157Q36 207 74 212C88 267 150 301 187 305C220 307 282 264 292 207Q327 196 320 146Q314 115 293 136L275 54L69 66Z';
  stroke(jaw,'#a2befe',6);fill(jaw,ink);
  stroke('M303 180Q319 130 301 152L297 178M63 151Q43 134 52 178','#343268',4);
  // Wide, scalloped crescent. The cheek lifts slightly with the laugh.
  g.save();g.translate(192,226);g.scale(.87+.13*ease(age/.86),.85+.18*ease(age/.68)+.075*pulse);g.translate(-192,-226);
  const grin=new Path2D('M99 205Q193 249 276 181C272 259 228 281 190 279Q132 276 99 205Z');
  g.shadowColor='#94caff';g.shadowBlur=9;g.fillStyle=snow;g.fill(grin);
  g.shadowBlur=0;g.clip(grin);g.lineJoin='round';
  stroke('M106 209L139 262L138 227L174 277L174 233L210 273L206 226L241 254L235 213L266 228L259 184',ink,5.7);
  g.restore();
  stroke('M162 183L183 185L198 170M183 185L193 203','#373262',3);
  // The forelock hangs over both eyes. Move it independently of the jaw.
  g.save();g.translate(0,4*pulse+3*cos(age*5));
  const mane='M-29 193C4 186 34 165 33 143Q-18 163 -17 101L-14 -84H390V113Q374 141 328 133Q359 150 392 135Q361 185 302 161L285 199Q287 159 276 136Q244 167 201 143Q209 161 235 168Q173 199 119 165Q125 185 148 192Q98 206 75 177Q67 201 43 208Q54 191 44 175Q21 198 -29 193Z';
  stroke(mane,'#302758',8);fill(mane,'#aebbf5');
  fill('M-22 180Q38 166 45 119Q-13 154 -21 106L-10 -86H392V102Q364 128 314 112Q333 152 374 147Q332 176 289 141L286 169L277 112Q234 169 189 123Q183 149 216 165Q145 167 123 127Q93 158 126 186Q82 178 75 152L57 189Q63 157 51 146Q33 175 -22 180Z',snow);
  fill('M108 116Q104 156 159 175Q112 153 136 107Q162 126 193 92Q162 114 138 92Z','#d5e4ff');
  fill('M177 88C171 154 237 162 267 118Q208 167 177 88Z','#8896d5');
  curl(96,81,.91,-.55+.14*pulse);
  curl(225,70,1.22,.28+.11*breath,-1);
  curl(158,19,.77,1.04-.2*breath);
  curl(307,69,.82,.81-.23*pulse);
  curl(9,87,.83,1.1+.2*pulse,-1);
  g.restore();g.restore();
  // The raised hand follows the cheek, settling into the pose after the swing.
  g.save();g.translate(2*sin(age*2),49*(1-ease(age/.95))+6*breath);
  g.rotate(-.036*pulse);
  const hand='M100 370L80 325Q46 302 36 266L36 195Q36 168 50 176L59 150Q77 135 78 173Q94 163 92 198Q106 194 108 224L113 239Q159 271 181 278Q218 291 215 362Z';
  stroke(hand,'#8288eb',6);fill(hand,'#08091b');
  stroke('M59 153L51 247L79 286M78 168L68 239Q72 258 107 269M92 194L88 233Q97 248 112 249M111 239C75 213 60 243 90 262Q112 285 163 299','#353467',4);
  fill('M90 256C67 238 80 227 104 239Q145 268 181 278Q147 269 107 250Q75 234 90 256Z','#838add');
  g.restore();
  for(const side of [-1,1]){
   g.save();g.translate(side<0?351:0,9*sin(3*age+side));g.scale(side,1);
   fill('M-21 100Q-6 221 32 228Q5 229 4 196C-18 254 95 254 72 307Q108 291 147 375L-20 359Z','#9a9cee');
   fill('M-21 137Q-6 234 26 226Q1 229 -2 217C-7 268 85 257 62 317Q105 301 123 375L-20 359Z',snow);
   curl(33,306,.62,.44+sin(age*3+side)*.4);
   g.restore();
  }
  g.restore();
 }
 function draw(t,age,clock){
  last=t;
  if(!base.naturalWidth)return;
  // A short anticipation, two beats of laughter, then the eyes light up.
  const u=(t-start)%7.2;
  const prep=bell(u,.29,.16);
  const first=bell(u,.64,.17), second=bell(u,1.09,.16),third=bell(u,1.41,.12);
  const beat=first+.89*second+.56*third;
  const smile=ease((u-.37)/.2)*ease((1.66-u)/.21);
  const open=smile*(.23+.76*beat);
  const flare=bell(u,1.79,.12);
  const blink=bell(u,4.6,.063);
  const close=Math.max(smile,blink);
  const idle=Math.sin(t*tau/3.6);
  const angle=.037*idle-.095*prep+smile*(.145+.105*beat)-.036*flare;
  g.setTransform(1,0,0,1,-46,0);
  g.fillStyle='#42264a';g.fillRect(46,0,350,350);
  g.save();
  g.translate(221+3*idle+6*smile,175+3*idle+12*prep-17*beat-4*smile);
  g.rotate(angle);const zoom=1.08+.015*idle+.063*prep+.045*beat+.04*flare;
  g.scale(zoom,zoom);g.translate(-221,-175);g.drawImage(base,0,0);
  eye(170,191,.45,25,23,close,.5+.45*idle,flare);
  eye(278,158,-.12,25,28,close,.5+.45*idle,flare);
  laugh(open);
  g.restore();
  steam(t,smile);
  if(age>=0)shade(age,clock);
  for(const el of all('.portrait canvas')){
   el.getContext('2d').drawImage(surface,0,0);
  }
 }
 return draw;
}

// A watchful dragon in the moonlit opening above the ronin.
function makeDragon(g,image,surface,random){
 const tau=2*Math.PI, {sin,cos,atan2,hypot}=Math;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const mix=(a,b,u)=>a+(b-a)*u;
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 // The print hides much of the moon. Build a full, fixed disc for the
 // orbit, with ridged noise at several scales for the lavender maria.
 function moon(){
  const disc=surface(560,504), c=disc.getContext('2d');
  const field=new Float32Array(256*256);
  for(let i=0;i<field.length;i++)field[i]=random()-.5;
  const fetch=(x,y)=>field[(x&255)+((y&255)<<8)];
  function noise(x,y){
   const i=Math.floor(x),j=Math.floor(y);
   let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);
   return mix(mix(fetch(i,j),fetch(i+1,j),a),mix(fetch(i,j+1),fetch(i+1,j+1),a),b);
  }
  const {width,height}=disc, scale=width/960;
  const map=c.createImageData(width,height), pixels=map.data;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const dx=(x/scale-480)/477,dy=(y/scale-432)/423,q=dx*dx+dy*dy;
   if(q>1)continue;
   const i=(y*width+x)*4;
   const k=1/(1+Math.sqrt(1-q)),u=dx*k*6+30,v=dy*k*6+45;
   let n=noise(u,v)*.73;
   for(let j=2;j<=128;j*=2)n+=noise(u*j,v*j)*.62/Math.sqrt(j);
   const rock=clamp((n+.02)*3.4);
   const dust=random()*10-5+12*noise(x/3,y/3);
   const shadow=(rock*(.69+random()*.25)+n*.37+.09)*(.99-.68*q**5);
   pixels[i]=239-shadow*106+dust;
   pixels[i+1]=201-shadow*130+dust;
   pixels[i+2]=255-shadow*76+dust;
   pixels[i+3]=255*clamp((1-q)*216);
  }
  c.putImageData(map,0,0);c.scale(scale,scale);
  c.strokeStyle='#fff4ff9c';c.lineWidth=3;
  c.beginPath();c.ellipse(480,432,475,421,0,0,tau);c.stroke();
  return disc;
 }
 // Trace the print's horns, snout, beard and mane. Whiskers have their
 // own flexible centerlines and lag the turn of the head.
 function crown(){
  const ink=surface(594,329), c=ink.getContext('2d');
  c.translate(-738,0);
  const outline=new Path2D(`M756 243L758 225Q771 208 791 221L841 211L834 199L849 183L841 194
   Q864 180 876 158L873 175L909 143L898 156L930 136L957 112L945 132L922 159
   L964 144L988 107L1056 76L1004 110L992 133L1051 98L1087 58L1136 23L1090 82
   C1166 75 1163 27 1252 20Q1212 24 1188 61L1160 77L1184 75L1093 105
   L1050 144L1084 129L1158 91L1131 121L1190 94L1169 101L1132 139L1198 126
   L1246 114L1218 139L1282 111L1211 155L1293 164L1226 166L1301 210
   L1220 191L1269 219L1186 196L1225 239L1160 203L1120 240L1106 253
   L1082 252L1113 279L1064 260L1027 266L1064 285L992 264L1024 299
   L969 276L985 302L950 279L958 296L920 279L888 264L842 274L857 283
   L822 275L838 293L804 281L819 303L791 284L788 265L780 275L770 260L757 257Z`);
  c.clip(outline);c.drawImage(image,0,0);
  return ink;
 }
 // A staggered pair of scale rows. Irregular crescent edges, ink hatching
 // and reflected light along the belly follow the same spine as the crest.
 function scales(){
  const tile=surface(112,164),c=tile.getContext('2d');
  c.translate(30,82);c.lineJoin='round';
  function ink(path,color,line,width){
   const p=new Path2D(path);
   c.fillStyle=color;c.fill(p);
   if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  }
  const violet=['#382347','#21132e','#10081d','#0d0716','#160d24','#221331','#472554'];
  for(let row=0;row<7;row++){
   c.save();c.translate((row%2)*14-4,-57+row*17);
   const end=30+random()*9,curve=4+random()*7;
   const edge=row<2?'#9c74be':row>4?'#b181cb':'#684478';
   ink('M-13 -8Q4 -15 '+end+' -2Q'+(end-curve)+' 14 6 11L-9 10Z',violet[row],edge,1.6);
   ink('M-10 -5Q10 -12 31 -2Q5 0 -4 8Z','#080510');
   ink('M3 10Q21 10 32 0Q20 13 8 12Z',random()>.5?'#b88eda':'#85609a');
   for(let n=0;n<5;n++){
    const x=random()*24-6;
    c.strokeStyle=random()<.25?'#bf8cd880':'#120e1e';
    c.lineWidth=.6+random()*.8;
    c.beginPath();c.moveTo(x,-8);c.quadraticCurveTo(x+5,-2,x+4,random()*11);c.stroke();
   }
   c.restore();
  }
  // Borrow fine brushwork from the curved section of the original neck.
  c.save();
  c.clip(new Path2D('M-8 -57C20 -82 49 -42 37 -27Q68 10 18 35L-5 34Z'));
  c.rotate(-1.48+.2*random());
  c.globalCompositeOperation='screen';c.globalAlpha=.52+.23*random();
  c.drawImage(image,1240+random()*12,272+random()*28,96,74,-59,-60,112,82);
  c.restore();
  return tile;
 }
 const disc=moon(),head=crown(),tiles=Array.from({length:17},scales);
 const rim=surface(620,560), sky=rim.getContext('2d');
 sky.translate(310,280);sky.scale(1,.89);
 const glow=sky.createRadialGradient(0,0,236,0,0,310);
 glow.addColorStop(0,'#c690ff46');glow.addColorStop(.3,'#7e3ccc25');glow.addColorStop(1,'#53189300');
 sky.fillStyle=glow;sky.fillRect(-310,-316,620,632);
 const feather=sky.createLinearGradient(0,-262,0,-230);
 feather.addColorStop(0,'#0000');feather.addColorStop(1,'#000');
 sky.globalCompositeOperation='destination-in';
 sky.fillStyle=feather;sky.fillRect(-310,-316,620,632);
 const fins=Array.from({length:94},(_,i)=>({
  length:2+random()*4, height:(i%3===0 ? .85 : .36)+random()*.63,
  light:random(), drift:random()*tau
 }));
 // Every point on the skin is measured along a normal to the moving
 // spine. The underside, scales and mane stay connected on sharp turns.
 function body(joints,t){
  const lo=0,hi=joints.length-1;
  function band(left,right,fill){
   g.beginPath();
   for(let i=lo;i<=hi;i++){
    const j=joints[i];g.lineTo(j.x+j.nx*left,j.y+j.ny*left);
   }
   for(let i=hi;i>=lo;i--){
    const j=joints[i];g.lineTo(j.x+j.nx*right,j.y+j.ny*right);
   }
   g.closePath();g.fillStyle=fill;g.fill();
  }
  band(-1,1,'#0a0712');
  band(.40,.98,'#502964');
  band(.72,.94,'#b282cc');
  band(.89,.92,'#eed3ff');
  band(-.99,-.89,'#a374c2');
  g.beginPath();
  for(let i=lo;i<hi;i++){
   const j=joints[i],k=joints[i+1];
   g.moveTo(j.x+j.nx*.26,j.y+j.ny*.26);
   g.quadraticCurveTo(k.x+k.nx*.68,k.y+k.ny*.68,j.x+j.nx,j.y+j.ny);
  }
  g.lineWidth=2.6;g.strokeStyle='#130c22';g.stroke();
  // Clip the overlaps on the inner bend, where the scales bunch up.
  g.save();
  g.beginPath();
  for(let i=lo;i<=hi;i++){
   const j=joints[i];g.lineTo(j.x-j.nx*.94,j.y-j.ny*.94);
  }
  for(let i=hi;i>=lo;i--){
   const j=joints[i];g.lineTo(j.x+j.nx*.74,j.y+j.ny*.74);
  }
  g.closePath();g.clip();
  for(let i=hi;i>=lo;i--){
   const j=joints[i],k=joints[Math.min(i+1,joints.length-1)];
   const along=Math.max(j.r/78,hypot(k.x-j.x,k.y-j.y)/25);
   g.save();g.translate(j.x,j.y);g.rotate(j.angle);g.scale(along,j.r/78);
   g.drawImage(tiles[i%tiles.length],-30,-89);g.restore();
  }
  g.restore();
  // Sweep ink plumes along the back. Each tip trails several joints
  // behind its root.
  for(let i=hi;i>=lo;i--){
   const j=joints[i],f=fins[i];
   const r=i/46,w=sin(2.6*t-14*r+f.drift);
   const height=f.height*(.49+.14*w+.37*cos(8*r-t*1.4)**2);
   const curl=.23*sin(2.16*t-9*r);
   const length=Math.max(2,Math.round(f.length));
   const k=joints[Math.min(i+Math.round(length*.46),joints.length-1)];
   const l=joints[Math.min(i+length,joints.length-1)];
   const mx=k.x-k.nx*(1.1+height),my=k.y-k.ny*(1.1+height);
   const extra=Math.max(0,length+i-joints.length+1)*2;
   const tx=l.x-l.nx*(1+height*.62)+cos(l.angle)*extra+j.nx*curl*w;
   const ty=l.y-l.ny*(1+height*.62)+sin(l.angle)*extra+j.ny*curl*w;
   const x=j.x-j.nx*.66,y=j.y-j.ny*.66;
   g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(mx,my,tx,ty);
   g.quadraticCurveTo(mx+k.nx*.53,my+k.ny*.53,x+j.nx*.2,y+j.ny*.2);
   g.fillStyle=f.light>.67?'#281335':'#0c0716';g.fill();
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,tx,ty);
   g.lineWidth=.6+1.6*f.light;g.strokeStyle=f.light>.67?'#e4b7ff':'#875698';g.stroke();
   if(f.light>.3){
    g.beginPath();g.moveTo(x-j.nx*.09,y-j.ny*.09);
    g.quadraticCurveTo(mx-k.nx*.16,my-k.ny*.16,tx+cos(l.angle)*9,ty+sin(l.angle)*9);
    g.strokeStyle='#bf83f484';g.lineWidth=1.2;g.stroke();
    g.beginPath();g.moveTo(x+j.nx*.18,y+j.ny*.18);
    g.quadraticCurveTo(mx+k.nx*.28,my+k.ny*.28,tx,ty);
    g.strokeStyle='#9c64d2bb';g.lineWidth=2.4;g.stroke();
   }
   if(i%2===0){
    g.beginPath();g.moveTo(x+j.nx*.15,y+j.ny*.15);
    g.quadraticCurveTo(mx+k.nx*.17,my+k.ny*.17,tx,ty);
    g.strokeStyle='#a169d588';g.lineWidth=1.1;g.stroke();
   }
  }
 }
 function face(t,p){
  g.save();g.translate(p.x,p.y);g.rotate(p.pitch);g.scale(p.size,p.size);
  g.translate(-883,-204);
  // The whiskers lag the jaw and unroll into the wind. Tapering the
  // tips keeps them legible against the bright side of the moon.
  const a=t*tau/13;
  function filament(path,width){
   const line=new Path2D(path);
   g.lineCap='round';g.strokeStyle='#b184db';g.lineWidth=width+1.3;g.stroke(line);
   g.strokeStyle='#130b19';g.lineWidth=width;g.stroke(line);
  }
  const sway=23*sin(4*a),tip=27*sin(4*a-1.4),lift=18*cos(3*a-1.2);
  filament(`M779 242C657 257 623 ${163+sway} 739 ${148+lift}S901 ${46+tip} 992 ${79+tip}`,4);
  filament(`M777 248C695 256 653 ${172+sway} 762 ${153+lift}S888 ${60+tip} 980 ${91+tip}`,2.2);
  filament(`M846 260C963 287 1133 ${329+sway} 993 ${331+lift}S823 ${368+tip} ${835+tip} 403`,3.6);
  g.drawImage(head,738,0);
  // A second layer of fine ink under the jaw follows the beard.
  for(let i=0;i<11;i++){
   const x=794+i*13,y=264+i*.7+3*sin(i*2.3);
   const drift=sin(5*a-i*.61),h=22+13*cos(i*1.93);
   g.beginPath();g.moveTo(x,y-8);
   g.bezierCurveTo(x+1,y+h*.52,x+26,y+h*.6,x+37+12*drift,y+h+9*drift);
   g.bezierCurveTo(x+24,y+h*.24,x+5,y+h*.62,x+7,y-6);
   g.fillStyle=i%3===1?'#412649':'#100919';g.fill();
   g.strokeStyle='#b797dbbb';g.lineWidth=.88;g.stroke();
  }
  // Tapered silver guard hairs link the cheek to the moving mane.
  for(let n=0;n<8;n++){
   const y=214+n*6, e=1110+n*13, h=sin(t*3-n*.7)*18;
   g.beginPath();g.moveTo(944,y);
   g.bezierCurveTo(1016,y-3,1060,y-70+h,e,y-32+h);
   g.bezierCurveTo(1060,y-64+h,1015,y+2,944,y);
   g.fillStyle=n%3===0?'#c58cea':'#623986';g.fill();
  }
  const blink=Math.exp(225*(cos(a-2.61)-1))+.76*Math.exp(367*(cos(a-5.81)-1));
  g.fillStyle='#0c0610';
  g.fill(new Path2D('M866 211Q874 191 908 190Q900 210 866 211Z'));
  g.translate(884,201);g.rotate(-.36);g.scale(1,1-.97*blink);
  g.rotate(.36);g.translate(-884,-201);
  const eye=g.createRadialGradient(884,201,1,884,201,31);
  eye.addColorStop(0,'#ffd484');eye.addColorStop(.24,'#ff5a14bd');eye.addColorStop(1,'#ff350000');
  g.globalAlpha=.68+.22*sin(t*2);g.fillStyle=eye;g.fillRect(853,170,62,62);
  g.globalAlpha=.76+.18*sin(t*2);
  g.fillStyle='#ff9635';g.fill(new Path2D('M871 207Q881 194 902 193Q889 209 871 207'));
  g.fillStyle='#fff2ba';g.fill(new Path2D('M872 205L885 200L909 193L887 204Z'));
  g.fillStyle='#45121a';g.fill(new Path2D('M883 198L886 197L885 206Z'));
  g.restore();
 }
 // Follow the crest as the dragon banks. The roots are attached to the
 // cheek, while the free ends trail the spine instead of the skull.
 function mane(joints,t){
  for(let i=0;i<15;i++){
   const root=joints[0],mid=joints[4],bend=joints[6],tip=joints[8+i%5];
   const side=i<8?-1:1,h=side*(.49+.06*(i%8));
   const lag=sin(t*2.6-.51*i);
   const x=root.x+root.nx*h,y=root.y+root.ny*h;
   const end=side*(1.1+.21*lag+.08*(i%6));
   const u=h*1.58,v=h*(1.7+.28*lag);
   const tx=tip.x+tip.nx*end,ty=tip.y+tip.ny*end;
   g.beginPath();g.moveTo(x,y);
   g.bezierCurveTo(mid.x+mid.nx*u,mid.y+mid.ny*u,bend.x+bend.nx*v,bend.y+bend.ny*v,tx,ty);
   g.bezierCurveTo(bend.x+bend.nx*(v+.015),bend.y+bend.ny*(v+.015),
    mid.x+mid.nx*(u+.12),mid.y+mid.ny*(u+.12),x,y);
   g.fillStyle=i%4===1?'#c99cea':'#452456';g.fill();
   g.strokeStyle=i%4===2?'#cd9ce9bb':'#9668bf88';g.lineWidth=.87;g.stroke();
  }
 }
 // A fixed coil around the moon supports the head. The dragon glides
 // closer to the ronin, watches, and rises back over its shoulder.
 function pose(t,scatter){
  const a=t*tau/13;
  const beat=(center,k)=>Math.exp(k*(cos(a-center)-1));
  const reach=beat(1.31,2.1),rise=beat(2.24,3.3),withdraw=beat(3.52,1.85);
  const watch=beat(4.37,4.7),breath=sin(3*a-.36);
  const size=1.01+.052*reach-.092*withdraw;
  return {
   x:963-98*reach-58*rise+80*withdraw+19*sin(2*a)+39*scatter,
   y:224-31*reach-53*rise+62*watch+9*breath+36*scatter,
   pitch:.017+.035*breath+.107*rise-.112*watch-.042*scatter,
   size,breath
  };
 }
 function spine(t,head,shoulder){
  // Two cubic arcs share the same tangent at the outside of the bend.
  // Sample by distance along the spine, so pulling the head back feeds
  // scales behind the moon without stretching the individual plates.
  const curve=[];
  function arc(a,b,c,d){
   for(let k=1;k<=60;k++){
    const u=k/60,v=1-u;
    const axis=key=>v*v*v*a[key]+3*v*v*u*b[key]+3*v*u*u*c[key]+u*u*u*d[key];
    curve.push({x:axis('x'),y:axis('y')});
   }
  }
  const sway=t*tau/13,carry=shoulder.x-963;
  const start={x:head.x+43*cos(head.pitch),y:head.y+43*sin(head.pitch)};
  const turn={x:1311+carry*.15+16*sin(2*sway-.8),y:356+.42*(shoulder.y-226)+14*sin(sway)};
  const reach=(turn.x-start.x)*.58;
  const under={x:927+carry*.16,y:538+46*cos(sway-.53)};
  curve.push(start);
  arc(start,{x:start.x+reach,y:start.y+reach*head.pitch-36},
   {x:turn.x-8,y:turn.y-158+24*shoulder.breath},turn);
  arc(turn,{x:turn.x+8,y:turn.y+158-24*shoulder.breath},
   {x:1064,y:under.y+36*sin(2*sway-1)},under);
  const joints=[];
  let offset=0;
  for(let i=1;i<curve.length;i++){
   const a=curve[i-1],b=curve[i],length=hypot(b.x-a.x,b.y-a.y);
   while(offset<length){
    const u=offset/length,dist=joints.length*20;
    const radius=(56+28*smooth(dist/211))*(1-.31*smooth((dist-462)/408));
    joints.push({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),
     r:radius*(1+.025*sin(3*sway-dist*.006))});
    offset+=20;
   }
   offset-=length;
  }
  for(let i=0;i<joints.length;i++){
   const j=joints[i],a=joints[Math.max(0,i-1)],b=joints[Math.min(joints.length-1,i+1)];
   j.angle=atan2(b.y-a.y,b.x-a.x);
   j.nx=-sin(j.angle)*j.r;j.ny=cos(j.angle)*j.r;
  }
  return {joints,split:turn.y+10};
 }
 return (t,elapsed)=>{
  // Follow the loose bytes for a moment when the scarf is released.
  const glance=age=>smooth(age/.86)*(1-smooth((age-1.04)/1.72));
  const head=pose(t,glance(elapsed));
  const {joints,split}=spine(t,head,pose(t-.58,glance(elapsed-.43)));
  g.save();g.translate(45,31);g.scale(.935,.935);
  g.drawImage(rim,73,-121,1240,1120);
  g.drawImage(disc,213,7,960,864);
  // Render the coil as one continuous skin. Only the lower arc
  // passes behind the moon, where the bend has cleared its rim.
  g.save();g.beginPath();g.rect(0,-100,1536,1200);
  const arc=Math.asin((split-439)/423);
  g.ellipse(693,439,477,423,0,arc,Math.PI-arc);g.closePath();g.clip('evenodd');
  body(joints,t);g.restore();
  mane(joints,t);
  face(t,head);
  g.restore();
 };
}

// The portrait, roof and mountains stay in print coordinates. The dragon
// has a rigid skull, a flexible neck and long trailing strands of hair.
function makeRooftop(g,image,sky,surface,silk){
 const {width:W,height:H}=sky, base=sky.getContext('2d');
 const {sin,cos}=Math;
 base.drawImage(image,0,0);
 // Continue the clouds under the cloth, including the holes between
 // torn ends. Keep the source at the knot and below the shoulder.
 const cloud=surface(W,H), c=cloud.getContext('2d');
 c.drawImage(image,1010,365,390,206,1560,142,641,314);
 const haze=c.createLinearGradient(0,203,0,413);
 haze.addColorStop(0,'#362e4e85');haze.addColorStop(.43,'#9481b072');haze.addColorStop(1,'#c7b5e66b');
 c.fillStyle=haze;c.fillRect(1560,142,641,314);
 const coil=c.createLinearGradient(1904,0,2110,0);
 coil.addColorStop(0,'#21182f00');coil.addColorStop(1,'#150e26ba');
 c.fillStyle=coil;c.fillRect(1890,150,282,290);
 function matte(layer,path,blur,padding){
  const mask=surface(W,H),m=mask.getContext('2d');
  m.lineJoin='round';m.lineWidth=padding*2;
  m.fill(path);if(padding)m.stroke(path);
  layer.save();layer.globalCompositeOperation='destination-in';
  layer.filter='blur('+blur+'px)';layer.drawImage(mask,0,0);layer.restore();
 }
 // The dragon doubles back behind the loose silk. Use the exposed
 // upper arch as a matching strip of armor around the hidden bend.
 const bend=surface(W,H),scales=bend.getContext('2d');
 scales.save();
 scales.translate(1962,244);scales.rotate(Math.PI*.59);scales.scale(1.06,1.21);
 scales.translate(-1796,-149);
 scales.drawImage(image,1720,0,302,192,1720,0,302,192);
 const fade=scales.createLinearGradient(0,154,0,191);
 fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
 scales.globalCompositeOperation='destination-in';scales.fillStyle=fade;
 scales.fillRect(1720,0,302,193);
 scales.restore();
 // Carry the ragged outer crest past the top of the source print.
 const fringe=surface(W,H),hairline=fringe.getContext('2d');
 hairline.save();hairline.translate(2104,253);hairline.rotate(.5);
 hairline.drawImage(image,2016,78,104,102,-103,-58,190,172);
 hairline.restore();
 matte(hairline,new Path2D('M2077 221L2146 200L2194 310L2148 374L2053 312Z'),9,0);
 scales.drawImage(fringe,0,0);
 const mist=scales.createLinearGradient(0,212,0,402);
 mist.addColorStop(0,'#20102f00');mist.addColorStop(.35,'#73608922');mist.addColorStop(1,'#9084ad8c');
 scales.globalCompositeOperation='source-atop';
 scales.fillStyle=mist;scales.fillRect(1810,210,362,226);
 matte(scales,new Path2D('M1948 226Q1987 206 2023 199L2132 178L2210 230V371L2040 409L1907 443L1811 402Q1910 359 1948 226Z'),8,0);
 c.drawImage(bend,0,0);
 matte(c,new Path2D(silk),4,11);
 const anchor=c.createLinearGradient(1598,0,1623,0);
 anchor.addColorStop(0,'#0000');anchor.addColorStop(1,'#000');
 c.globalCompositeOperation='destination-in';c.fillStyle=anchor;c.fillRect(0,0,W,H);
 base.drawImage(cloud,0,0);
 const p=surface(W,H),d=p.getContext('2d');
 d.drawImage(sky,0,0);
 // Leave the rim of the eclipse, its diagonal stroke and the entire
 // foreground figure outside the moving layer.
 matte(d,new Path2D(`M882 244L975 190L1030 192L1145 88L1267 -42H2210V440
  L2058 431L1946 391L1816 279L1668 218L1722 89L1622 99L1468 115L1361 238L1384 294
  L1437 312L1401 351L1442 408L1292 449L1146 458L1058 374L942 399L889 316Z`),9,0);
 // Pin the thin ray above the muzzle to the eclipse.
 const ray=d.createLinearGradient(1001,167,1011,182);
 ray.addColorStop(0,'#0000');ray.addColorStop(1,'#000');
 d.globalCompositeOperation='destination-in';d.fillStyle=ray;d.fillRect(0,0,W,H);
 // Extend the print past the frame so a dipping horn never reveals a seam.
 const pad=40, crest=surface(W+pad,H+pad),k=crest.getContext('2d');
 k.drawImage(p,0,pad);
 for(let i=0;i<pad;i++){
  // Continue the horn tips along their tangents into the overscan.
  for(const [x,w,lean] of [[850,485,.59],[1335,200,1.8],[1535,280,2.7],[1815,357,-1]])
   k.drawImage(p,x-lean*i,i,w,1,x,pad-1-i,w,1);
 }
 k.drawImage(crest,W-1,0,1,H+pad,W,0,pad,H+pad);
 const eye=g.createRadialGradient(1102,211,0,1102,211,29);
 eye.addColorStop(0,'#ffbc69');eye.addColorStop(.25,'#ff731c96');eye.addColorStop(1,'#ff441100');
 function hair(t,pull){
  g.lineCap='round';
  // Streamers underneath the jaw and at the temples sweep on the
  // downstroke. Vary length and lag to break up the bright outer edge.
  for(let i=0;i<8;i++){
   const temple=i<4,j=i%4,x=temple?1110+j*8:998+j*11,y=temple?227-j*4:303-j*4;
   const reach=temple?249-19*j:133-14*j;
   const a=t*3.34-j*.48, b=t*2.18-j*.32;
   const h=(13+6*pull)*sin(a-2.3)+11*cos(b);
   const tip=y+(temple?-75:58)+h;
   const mid=y+(temple?-6:46)+sin(a)*8;
   g.beginPath();g.moveTo(x,y);
   g.bezierCurveTo(x+44,mid,x+reach*.64,tip-24*sin(b),x+reach,tip);
   g.bezierCurveTo(x+reach*.64,tip-24*sin(b)+3,x+44,mid+5,x,y);
   g.fillStyle=j%3===0?'#ead3ff64':'#b899dd41';g.fill();
  }
 }
 return (t,pull)=>{
  g.drawImage(sky,0,0);
  g.save();g.clip(new Path2D('M850 282L1262 -5H2172V465H850Z'));
  const breath=sin(t*1.23), tilt=.038*sin(t*1.23-.83)+.012*sin(t*2.35);
  const dx=9*cos(t*1.23-.23)+2*sin(t*2.1),dy=10*breath+2.4*sin(t*2.12+.3);
  g.save();
  g.translate(1102+dx,211+dy);g.rotate(tilt);g.translate(-1102,-211);
  g.drawImage(crest,842,0,320,504,842,-pad,320,504);
  g.globalAlpha=.34+.26*cos(t*1.6);g.fillStyle=eye;g.fillRect(1074,182,58,58);
  g.globalAlpha=1;g.restore();
  // Attach the first vertebra to the skull's tangent. A slower wave
  // travels over the arch of scales, with a smaller gust through the mane.
  function joint(x){
   const u=(x-1160)/1012,w=Math.min(1,u*2.2),free=w*w*(3-2*w);
   const wave=sin(8*u-2.12*t)+.39*sin(15*u-3.34*t);
   const bob=wave*(9+3*pull);
   const px=1102+dx+(x-1102)*cos(tilt)+211*sin(tilt);
   const py=211+dy+(x-1102)*sin(tilt)-211*cos(tilt);
   return {x:px*(1-free)+x*free,y:py*(1-free)+bob*free,tilt:tilt*(1-free)};
  }
  const step=8;
  let a=joint(1160);
  for(let x=1160;x<W;x+=step){
   const b=joint(x+step);
   g.save();g.transform((b.x-a.x)/step,(b.y-a.y)/step,-sin(a.tilt),cos(a.tilt),a.x,a.y);
   g.drawImage(crest,x,0,step+1,504,0,-pad,step+1,504);g.restore();a=b;
  }
  // The edge of the hat must always occlude the moving mane.
  g.save();
  g.clip(new Path2D('M1401 270L1500 151L1550 149L1664 131L1630 175L1530 211L1493 254L1471 342L1511 364L1474 421L1429 461L1406 409L1439 385L1429 351L1480 361L1430 288Z'));
  g.drawImage(sky,0,0);g.restore();
  g.save();g.translate(1102+dx,211+dy);g.rotate(tilt);g.translate(-1102,-211);
  hair(t,pull);g.restore();
  g.restore();
 };
}

// Composite the figure and fabric in the coordinates of the two prints.
function makeRonin(image, rooftop){
 const W=rooftop?2172:1536, H=rooftop?724:1024;
 const screen=document.createElement('canvas');
 screen.className=rooftop?'rooftop':'moving-ronin';
 const g=screen.getContext('2d');
 const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
 const clamp=x=>Math.max(0,Math.min(1,x));
 let sinkX;
 const mobile=matchMedia('(max-width:740px)');
 let seed=3457;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 function surface(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
 }
 // Cache the ink for articulated pieces once, in print coordinates.
 function piece(x,y,w,h,path){
  const ink=surface(w,h), c=ink.getContext('2d');
  c.translate(-x,-y);
  const shape=new Path2D(path);c.clip(shape);
  c.drawImage(image,0,0);
  return {ink,x,y,w,h,shape};
 }
 function paint(p,px=0,py=0,angle=0,dx=0,dy=0){
  g.save();g.translate(px+dx,py+dy);g.rotate(angle);
  g.drawImage(p.ink,p.x-px,p.y-py);g.restore();
 }
 function backdrop(){
  const bg=surface(W,H), b=bg.getContext('2d');
  if(rooftop)return makeRooftop(g,image,bg,surface,silk);
  b.fillStyle='black';b.fillRect(0,0,W,H);
  // Brushwork below the shoulder remains in front of the sky.
  b.clip(new Path2D('M0 330H60L60 340L10 478L202 506L191 610L133 700L110 918L57 1024H0Z M257 1024L636 810L775 786L896 914L967 876L1060 846L1148 931L1249 874L1290 952L1320 852L1384 839L1504 756L1536 771V1024Z'));
  b.drawImage(image,0,0);
  return ()=>g.drawImage(bg,0,0);
 }
 // The wind starts a little past the knot. Follow both sides of each
 // torn thread so the slits between them show the moving scene behind.
 const silk=`M1580 229Q1594 227 1598 240Q1615 246 1633 247
  C1666 242 1671 217 1703 204Q1741 185 1759 184L1772 187L1759 188L1787 199
  Q1763 196 1737 210L1753 207Q1777 217 1810 226
  C1856 222 1886 216 1916 251L1894 237Q1913 270 1944 274
  C1999 269 2045 216 2106 232L2147 243L2121 241L2141 253L2172 259
  V323L2153 306L2155 312Q2123 304 2092 314L2098 311L2083 326
  Q2053 314 2030 324L2012 341L2027 341L2018 346L2038 357L2020 356
  Q2023 375 2060 386L2010 389L2021 398L1998 394L2004 398L1974 381
  Q1948 382 1930 395L1956 392Q1918 403 1882 389L1858 389L1875 398
  L1846 396L1858 402Q1820 400 1788 365Q1760 349 1723 355
  L1748 355L1717 357L1701 361L1718 362Q1664 362 1615 320L1580 281Z`;
 const ribbon=`M504 463Q580 461 637 482L645 500L665 510L676 528
  Q708 547 749 570L789 579C895 555 1001 516 1071 555L1061 556
  Q1087 576 1105 572Q1167 560 1200 538Q1230 518 1265 512L1245 525
  Q1314 501 1355 495L1337 503C1423 477 1453 484 1502 522
  Q1441 462 1391 517L1399 514Q1339 521 1341 553Q1390 548 1454 582
  L1407 574Q1386 586 1444 603L1436 594Q1504 629 1515 707L1506 725L1510 699
  Q1486 653 1433 655L1442 660Q1379 595 1327 600L1345 594
  C1290 597 1306 647 1234 656L1268 652L1252 664L1299 642
  L1282 661Q1209 675 1275 723Q1199 698 1179 679L1146 668
  Q1089 655 1041 642L1023 631Q969 627 908 622L883 631L839 624L784 622
  Q700 636 657 593L584 550L504 515Z`;
 const streamer=`M649 581Q745 623 806 640C891 655 960 686 1023 715
  Q1128 726 1168 751L1208 779L1142 764Q1166 776 1210 791
  Q1260 803 1286 831L1257 823Q1301 880 1285 916L1284 886
  Q1249 847 1221 849L1199 823L1126 793L1107 803L1137 822
  L1100 830L1083 836Q1016 791 972 841L988 835L947 847L927 833L939 844
  L889 793L829 756L803 724L763 683L710 641Z`;
 // The same wind field positions the ink, the hit area and each released
 // fragment. The collar is pinned and the two loose tails lag one another.
 const hems=[],duration=3.85;
 const smooth=u=>{u=clamp(u);return u*u*(3-2*u)};
 let elapsed=Infinity;
 function cloth(p,amplitude,phase,root){
  const {x,y,w,h,ink,shape}=p;
  const sheet=surface(w,h),c=sheet.getContext('2d');
  const step=rooftop?4:5,cell=rooftop?7:9;
  const strips=Math.ceil(w/step);
  const lift=new Float32Array(strips+1),fold=new Float32Array(strips+1);
  const along=new Float32Array(strips+1);
  const pin=rooftop?48:Math.max(0,699-x);
  const pointTest=surface(1,1).getContext('2d');
  const mask=surface(w,h).getContext('2d',{willReadFrequently:true});
  mask.translate(-x,-y);mask.fill(shape);
  const pixels=mask.getImageData(0,0,w,h).data;
  // Precompute an irregular release order. No pixels are removed at rest.
  const pieces=[];
  for(let row=0;row<h;row+=cell){
   const start=root+.029*sin(row*.072)+.013*sin(row*.37);
   for(let col=Math.floor(w*start);col<w;col+=cell){
    const u=(col+cell/2)/w;
    // Include even those tiles that only touch a thread at the corner.
    let covered=false;
    for(let j=row;j<Math.min(row+cell,h)&&!covered;j++)
     for(let i=col;i<Math.min(col+cell,w);i++)
      if(pixels[(j*w+i)*4+3]){covered=true;break}
    if(!covered)continue;
    const noise=.28*rand()+.09*sin(row*.087+u*9)+.065*cos(row*.26);
    const order=clamp((u-start)/(1-start));
    pieces.push({col,row,i:Math.floor(col/step),
     start:Math.max(0,1.22*(1-order)+noise-.13),
     returnAt:2.13+order*.96+noise*.6,
     duration:.86+.35*rand(),twist:rand()*tau,spread:(rand()-.5)*170,
     light:rand(),size:.46+rand()*.66});
   }
  }
  hems.push((px,py,tolerance)=>{
   if(px<x||px>=x+along[strips])return false;
   let i=0;
   while(i<strips-1&&x+along[i+1]<px)i++;
   const local=i*step+(px-x-along[i]);
   const qy=y+h/2+(py-y-h/2-lift[i])/fold[i];
   pointTest.lineWidth=tolerance*2;
   return pointTest.isPointInPath(shape,x+local,qy)||pointTest.isPointInStroke(shape,x+local,qy);
  });
  function fray(){
   c.globalCompositeOperation='destination-out';c.fillStyle='#000';
   for(const f of pieces){
    if(elapsed<=f.start||elapsed>=f.returnAt+.44)continue;
    c.globalAlpha=smooth((elapsed-f.start)/.13)*(1-smooth((elapsed-f.returnAt)/.44));
    c.fillRect(f.col,f.row,cell,cell);
   }
   c.globalAlpha=1;
  }
  function scatter(time){
   const vy=(rooftop?260:540)+20*sin(time*.9);
   for(const f of pieces){
    const age=(elapsed-f.start)/f.duration;
    if(age<=0||age>=1)continue;
    const u=age*(.21+.79*age),k=1-u,arc=sin(u*Math.PI);
    const sx=x+along[f.i]+f.col%step,sy=y+lift[f.i]+h*.5+(f.row-h*.5)*fold[f.i];
    const vx=Math.max(sinkX,sx+130);
    const swirl=arc*(k*(f.spread+32*sin(f.twist+time*1.6+u*5))+45*sin(time*2-u*5+phase));
    const px=sx+(vx-sx)*u,py=vy+(sy-vy)*k*k+swirl;
    const shine=smooth(age/.26),opacity=smooth(age/.10)*(1-smooth((age-.44)/.56));
    const sz=cell*(1+shine*(f.size-1))*(1-.86*u);
    const stretch=sz*(1+.54*u);
    g.globalAlpha=opacity;
    g.drawImage(ink,f.col,f.row,cell,cell,px,py,stretch,sz);
    if(f.light<.45)continue;
    g.globalAlpha=opacity*shine;
    g.fillStyle=f.light>.88?'#edcfff':f.light>.68?'#ba69ff':'#7b35d1';
    g.fillRect(px,py,stretch,sz);
    if(f.light<.73)continue;
    const len=(vx-sx)*.16*u*arc;
    g.globalAlpha=opacity*shine*.72;
    const slope=((py-vy)*1.65+150*arc*cos(time*2-u*5+phase)*k)/Math.max(10,vx-px);
    g.beginPath();g.moveTo(px-len,py+len*slope);
    g.lineTo(px+sz*.5,py);g.lineTo(px,py+sz*.7);g.fill();
   }
   g.globalAlpha=1;
  }
  return (time,pull)=>{
   const active=elapsed<duration;
   c.globalCompositeOperation='copy';c.drawImage(ink,0,0);
   if(active)fray();
   const gust=.84+.14*sin(1.64*time)+.25*pull;
   const light=c.createLinearGradient(0,0,w,0);
   for(let i=0;i<=strips;i++){
    const col=Math.min(i*step,w);
    const u=clamp((col-pin)/(w-pin)), soft=u*u*(2-u);
    // Wind travels from the tied end to the free edge. The heavier
    // folds trail the gust and fine ripples run along the tips.
    const a=7.4*u-time*3.34+phase+.32*sin(1.33*time-2*u);
    const b=13.6*u-time*4.71+phase;
    const wave=sin(a)+.29*sin(b)+.18*cos(3.5*u-1.83*time+phase);
    lift[i]=amplitude*soft*gust*wave;
    fold[i]=1+soft*(.078*cos(a)+.042*sin(b));
    // Shorten the projection of pitched fabric to conserve its length.
    const rise=i?lift[i]-lift[i-1]:0;
    const span=col-step*(i-1);
    along[i]=i?along[i-1]+Math.sqrt(Math.max(.56*span*span,span*span-rise*rise)):0;
    if(i%5===0||i===strips){
     const d=soft*(cos(a+.34)+.39*cos(b));
     light.addColorStop(col/w,d>0?'rgba(206,150,255,'+.075*d+')':'rgba(9,0,26,'+(-.14*d)+')');
    }
   }
   if(rooftop){
    const extent=(w-pin+2)/(along[strips]-pin);
    for(let i=1;i<=strips;i++)if(along[i]>pin)along[i]=pin+(along[i]-pin)*extent;
   }
   c.globalCompositeOperation='source-atop';c.fillStyle=light;c.fillRect(0,0,w,h);
   g.save();g.translate(x,y+h/2);
   for(let i=0;i<strips;i++){
    const col=i*step,width=Math.min(step,w-col);
    const dx=(along[i+1]-along[i])/width;
    g.save();g.transform(dx,(lift[i+1]-lift[i])/width,0,fold[i],along[i],lift[i]);
    // Overdraw one matching texel to close subpixel seams.
    g.drawImage(sheet,col,0,width+1,h,0,-h/2,width+1,h);g.restore();
   }
   g.restore();
   if(active)scatter(time);
  };
 }
 function closeup(){
  const head=piece(50,190,715,355,'M56 482Q70 430 191 347L398 211Q414 193 473 219L657 261L744 292L763 309Q706 346 590 373L681 416L621 414L683 451L582 431L608 508L374 526L341 441L316 452L317 480L310 453L81 482Z');
  const body=piece(100,429,747,595,'M133 1024L142 933L201 837L164 839L210 755L162 774L173 744L262 579Q243 545 315 525Q384 425 475 436Q641 428 679 526L721 588L824 802L814 809L838 887L688 867L582 946L457 986L446 1024Z');
  const arm=piece(113,492,410,532,'M123 1024L145 926L200 838L167 845L209 755L162 774L170 747L262 574Q271 517 410 500L493 533L521 692L459 775L393 886L271 1024Z');
  const sword=piece(661,332,140,246,'M663 553L689 512Q644 476 706 472L758 342Q774 330 795 355L747 487Q798 537 744 533L736 567Z');
  const upper=cloth(piece(500,441,1025,300,ribbon),44,0,.256);
  const lower=cloth(piece(644,570,666,366,streamer),45,.86,.117);
  return (t,pull)=>{
   const a=t*tau/5.6, tilt=sin(a), rise=4*cos(a+.38), roll=sin(a-.52);
   g.save();g.translate(4*tilt,rise);
   paint(sword,680,566,.017*roll);
   paint(head,403,462,.013*roll,-5*roll,3*cos(2*a-.4));
   paint(body,394,880,.012*tilt);
   paint(arm,397,565,-.019*roll,4*tilt,4*sin(a));
   lower(t,pull);upper(t,pull);g.restore();
  };
 }
 function banner(){
  return cloth(piece(1560,160,612,265,silk),31,0,.14);
 }
 let bg,actor,dragon,last=-1,wind=-5,flight=0;
 const host=image.parentElement;
 screen.tabIndex=0;screen.setAttribute('role','button');
 screen.setAttribute('aria-label','Scatter the samurai’s scarf into pixels');
 function overScarf(e){
  if(!bg||e.target.closest('a,button')||document.body.classList.contains('still'))return false;
  const box=screen.getBoundingClientRect();
  if(!box.width)return false;
  const zoom=Math.max(box.width/W,box.height/H);
  const ox=(box.width-W*zoom)*(rooftop&&mobile.matches ? .9 : .5);
  const oy=(box.height-H*zoom)*.5;
  const px=(e.clientX-box.left-ox)/zoom,py=(e.clientY-box.top-oy)/zoom;
  const radius=(e.pointerType==='touch'?13:6)/zoom;
  return hems.some(hit=>hit(px,py,radius));
 }
 function release(){
  if(elapsed<duration)return;
  elapsed=0;wind=flight;
 }
 host.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch')host.classList.toggle('over-scarf',overScarf(e));
 });
 host.addEventListener('pointerleave',()=>host.classList.remove('over-scarf'));
 host.addEventListener('click',e=>{if(overScarf(e)||(!e.detail&&e.target===screen))release()});
 screen.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault();
   if(!e.repeat)release();
  }
 });
 return t=>{
  if(!image.naturalWidth||!image.complete||t-last<1/65)return;
  const box=(bg?screen:image).getBoundingClientRect();
  if(!box.width||box.bottom<0||box.top>innerHeight)return;
  if(!bg){
   bg=backdrop();actor=rooftop?banner():closeup();
   if(!rooftop)dragon=makeDragon(g,image,surface,rand);
   const scale=rooftop?1:Math.min(1,Math.max(.6,box.width*2/W));
   screen.width=Math.round(W*scale);screen.height=Math.round(H*scale);
   g.scale(screen.width/W,screen.height/H);
   image.after(screen);image.classList.add('animated-source');
  }
  // Start with the face visible, even when arriving from a writeup.
  const dt=last>=0&&t-last<.5?t-last:0;
  flight+=dt;
  elapsed+=dt;
  last=t;
  const crop=Math.max(0,W-H*box.width/box.height);
  sinkX=rooftop?W-26-crop*(mobile.matches ? .1 : .5):1490;
  const pull=.32+.28*sin(flight*1.5)+Math.exp(-1.6*(flight-wind))*sin(3*(flight-wind));
  bg(flight,pull);
  if(dragon)dragon(flight,elapsed);
  actor(flight,pull);
 };
}

// The gesture owns its click only after a successful hold. Let short taps,
// scrolling, pointer cancellation and regular link navigation pass through.
function makeEmber(){
 const brand=$('.brand'), avatar=$('.profile-title .portrait');
 const body=document.body, hold=650;
 const sweep=1.02, ignite=sweep+.56, ashes=ignite+4, end=ashes+.60;
 let press=null, swallow=null, timer, reset, started=null;
 const enabled=()=>!body.classList.contains('still');
 function release(){
  clearTimeout(timer);
  if(press)press.el.classList.remove('charging');
  press=null;
 }
 function stop(){
  release();clearTimeout(reset);started=null;
  body.classList.remove('ignited');
 }
 function start(el,id,x,y){
  if(press||started!==null||!enabled())return;
  press={el,id,x,y};
  el.classList.add('charging');
  timer=setTimeout(()=>{
   el.classList.remove('charging');
   swallow=el;
   started=performance.now();
   body.classList.add('ignited');
   reset=setTimeout(stop,end*1000);
  },hold);
 }
 for(const el of [brand,avatar]){
  el.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   swallow=null;
   start(el,e.pointerId,e.clientX,e.clientY);
  });
  el.addEventListener('dragstart',e=>e.preventDefault());
  el.addEventListener('contextmenu',e=>{if(press||swallow===el)e.preventDefault()});
  el.addEventListener('keydown',e=>{
   if(e.key===' '){
    e.preventDefault();
    if(!e.repeat)start(el,'space',0,0);
   }
  });
  el.addEventListener('blur',()=>{if(press?.id==='space')release()});
  el.addEventListener('click',e=>{
   if(swallow===el&&e.detail>0){
    e.preventDefault();e.stopPropagation();swallow=null;
   }
  },true);
 }
 window.addEventListener('pointermove',e=>{
  if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>14)release();
 });
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{
  if(press?.id===e.pointerId)release();
 });
 window.addEventListener('keyup',e=>{if(e.key===' '&&press?.id==='space')release()});
 window.addEventListener('blur',release);
 window.addEventListener('hashchange',stop);
 document.addEventListener('visibilitychange',stop);
 return {stop,sweep,ignite,ashes,end,age:()=>started===null?-1:(performance.now()-started)/1000};
}

// Advect several scales of turbulence upward through the fire. Reuse
// the resulting plume at different phases, speeds and angles, so the
// cost of the fluid texture doesn't multiply with the number of leaves.
function makeBurn(ctx,sprites,clock){
 const {sin,cos,floor,abs}=Math;
 const clamp=u=>Math.min(1,Math.max(0,u));
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
 function pixels(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d');
 }
 const W=72,H=112,frames=72,stages=40,side=80;
 const plumes=pixels(W*9,H*8),chars=pixels(side*10,side*4);
 const field=new Float32Array(64*4);
 let state=6345;
 for(let j=0;j<field.length;j++)field[j]=(state=state*16807%2147483647)/1073741824-1;
 function noise(x,y){
  const i=floor(x),j=floor(y);
  const u=ease(x-i),v=ease(y-j);
  const a=(j&3)*64,b=((j+1)&3)*64,left=i&63,right=(i+1)&63;
  return (field[a+left]*(1-u)+field[a+right]*u)*(1-v)+
   (field[b+left]*(1-u)+field[b+right]*u)*v;
 }
 // A plume's velocity increases with height. The outer reaction front
 // catches the light, while the turbulent center stays nearly black.
 function plume(frame){
  const patch=plumes.createImageData(W,H),data=patch.data;
  const travel=frame*4/frames;
  for(let y=0;y<H;y++){
   const h=(H-1-y)/H,z=h*(3.2-1.2*h)-travel;
   const fade=ease((1-h)*6)*ease(h*15);
   const drift=noise(21,z)*h*.43;
   for(let x=0;x<W;x++){
    const u=x/W*2-1;
    const roll=noise(u*2.4+18,z*2);
    const bend=u+drift+roll*(.046+h*.30);
    const curl=noise(38+bend*5,z*2+roll*.26);
    const grain=noise(47+bend*12,z*4+curl);
    const turbulence=roll*.15+curl*.157+grain*.075+noise(bend*24,z*8)*.027;
    const heat=.73-.96*h-(1.62+1.6*h)*bend*bend-.54*ease((.19-h)*6)+turbulence;
    if(heat<-.32)continue;
    const edge=ease(1-abs(heat-.018)*8);
    const light=edge*(.75+.27*grain+.29*roll);
    const violet=ease(1-abs(heat)*3.5);
    const i=4*(y*W+x);
    data[i]=3+violet*53+light*117;
    data[i+1]=2+violet*23+light*97;
    data[i+2]=9+violet*109+light*174;
    data[i+3]=255*fade*ease((1-abs(u))*6)*
     (.77*ease((heat+.07)*10)+.23*ease((heat+.32)*3));
   }
  }
  plumes.putImageData(patch,frame%9*W,floor(frame/9)*H);
 }
 // The contact line moves from the outer lobes toward the stem.
 // Scorch the veins first and leave a broken, luminous edge behind.
 function scorch(){
  const c=pixels(side,side);c.drawImage(sprites[0],0,0,side,side);
  const data=c.getImageData(0,0,side,side).data;
  const sheet=chars.createImageData(side*10,side*4),out=sheet.data;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const i=4*(x+y*side);
   if(!data[i+3])continue;
   const vein=data[i]/255;
   const order=.14+.76*y/side-.12*abs(x/side-.5)+.04*vein+
    .072*noise(x/8,y/7)+.048*noise(x/2,y/2);
   for(let n=0;n<stages;n++){
    const d=order-n/(stages-1);
    if(d<-.04)break;
    const j=4*(x+n%10*side+(y+floor(n/10)*side)*side*10);
    const ink=ease((d-.05)/.15),edge=ease(1-abs(d)*16);
    out[j]=6+data[i]*ink+240*edge;
    out[j+1]=3+data[i+1]*ink+166*edge;
    out[j+2]=12+data[i+2]*ink+244*edge;
    out[j+3]=data[i+3]*ease((d+.04)*25);
   }
  }
  chars.putImageData(sheet,0,0);
 }
 let prepared=0;
 function leaf(sprite,size,age,seed){
  const time=age-clock.ignite,half=size*.5;
  if(time<0||age>=clock.ashes){
   if(age>=clock.ashes)ctx.globalAlpha*=ease((age-clock.ashes)/(clock.end-clock.ashes));
   ctx.drawImage(sprite,-half,-half,size,size);return;
  }
  const alpha=ctx.globalAlpha;
  const delay=.12*(1+sin(seed*151));
  const burn=clamp((time-delay)/(2.56+.52*cos(52*seed)));
  const heat=ease((time-delay)/.42),life=ease((clock.ashes-age)/(.72+.27*sin(seed*23)));
  if(burn<1){
   const n=floor((stages-1)*burn);
   if(heat<1){
    ctx.globalAlpha=alpha*(1-heat);ctx.drawImage(sprite,-half,-half,size,size);
   }
   ctx.globalAlpha=alpha*heat;
   ctx.drawImage(chars.canvas,n%10*side,floor(n/10)*side,side,side,-half,-half,size,size);
  }
  if(heat*life<.001)return;
  // Keep the frozen maple's pitch. Gravity gives all the flames and
  // fine embers a common up direction, even on leaves seen edge-on.
  const m=ctx.getTransform(),dpr=ctx.canvas.width/innerWidth;
  const scale=dpr*Math.max(18,size);
  const front=(burn-.38)*size*.61;
  ctx.setTransform(scale,0,0,scale,m.e+front*m.c,m.f+front*m.d);
  ctx.rotate(.18*sin(seed*71)+.10*sin(time*3+seed*2));
  const fuel=heat*life*(1-.28*ease((burn-.65)/.35));
  const height=fuel*(1.96+.45*cos(seed*32)+.26*sin(5*time+seed*19));
  const span=(.32+.57*heat)*(.58+.42*life);
  for(let i=0;i<3;i++){
   const j=floor(frames*(time*(.61+.067*i+.084*cos(seed*87))+seed*13+i*.35))%frames;
   const w=span*(i?1:1.85),h=height*(i?.52+.13*sin(seed+i*12+time*4):1);
   const dx=i?(i===1?-.21:.22)*span:0;
   ctx.globalAlpha=Math.min(1,alpha*1.24)*heat*life*(i?.53:1);
   ctx.drawImage(plumes.canvas,j%9*W,floor(j/9)*H,W,H,dx-w*.5,-h*.82,w,h);
  }
  for(let i=0;i<7;i++){
   const u=(time*(.66+.21*cos(seed*23+i))+seed*1.71+i*.376)%1;
   const x=.27*cos(4*seed+i*35)+.21*u*sin(15*u+seed*71+i*4);
   const y=-u*(1.62+.54*sin(seed+i));
   const w=.026+.037*(1-u);
   ctx.globalAlpha=Math.min(1,1.7*alpha)*heat*life*sin(Math.PI*u);
   ctx.fillStyle=i%3===0?'#ffba90':i%2?'#d4abff':'#080512';
   ctx.fillRect(x,y,w,w*(1.4+sin(u*25+i)));
  }
 }
 // Spread texture generation across the initial gust, without paying
 // for any of it on visits where the logo is never held.
 leaf.prepare=age=>{
  if(prepared>=frames)return;
  if(!prepared)scorch();
  const target=age>=clock.ignite?frames:Math.min(frames,prepared+4);
  while(prepared<target)plume(prepared++);
 };
 return leaf;
}

// A maple is drawn on a small surface once, then projected at different
// angles as it pitches, banks and slowly spins in the wind.
(() => {
 const canvas=$('#leaves'), ctx=canvas.getContext('2d'), button=$('#wind');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=Math.PI*2;
 let width=0,height=0,particles=[],extra=[],t=0,previous=0,raf=0,playing=false;
 let seed=731;
 const random=()=> (seed=seed*16807%2147483647)/2147483647;

 function maple(light,dark,edge){
  const leaf=document.createElement('canvas');
  leaf.width=leaf.height=128;
  const g=leaf.getContext('2d');
  g.translate(64,69);
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(1,18,12,42);
  g.lineWidth=2;g.strokeStyle=dark;g.stroke();
  // Serrated lobes with a central fold and narrow midrib.
  for(const i of [-3,3,-2,2,-1,1,0]){
   const size=[57,52,44,27][Math.abs(i)];
   g.save();g.rotate(i*.626);g.scale(size/56,size/56);
   for(const side of [-1,1]){
    g.save();g.scale(side,1);g.beginPath();
    g.moveTo(0,3);g.lineTo(11,-12);g.lineTo(9,-12);g.lineTo(13,-24);
    g.lineTo(9,-22);g.lineTo(10,-34);g.lineTo(7,-31);
    g.quadraticCurveTo(7,-38,0,-56);g.lineTo(-.55,0);g.closePath();
    const shade=g.createLinearGradient(0,0,0,-54);
    shade.addColorStop(0,dark);shade.addColorStop(.72,side===1?light:dark);shade.addColorStop(1,edge);
    g.fillStyle=shade;g.fill();g.restore();
   }
   g.beginPath();g.moveTo(0,0);g.lineTo(0,-46);
   g.lineWidth=1.25;g.strokeStyle=edge;g.globalAlpha=.54;g.stroke();g.restore();
  }
  return leaf;
 }
 const sprites=[
  maple('#bd7aff','#763ad0','#efd7ff'), maple('#a657ef','#4c259e','#d594ff'),
  maple('#cc7afa','#713da8','#ffd4ff'),maple('#9642e7','#6323a4','#c987ff')
 ];
 const portrait=makePortrait(), ember=makeEmber(), leaf=makeBurn(ctx,sprites,ember);
 let age=-1,sceneTime=0;
 const scene=$('.hero-art');
 const homeRonin=makeRonin(scene.querySelector('img'),false), profileRonin=makeRonin($('.profile-banner>img'),true);
 let gustAt=-9,travel=0;
 const gust=()=>{
  if(!playing||age>=0||t-gustAt<1.6)return;
  if(gustAt>=0)travel+=1-Math.exp(-(t-gustAt)*1.75);
  gustAt=t;
 };
 scene.addEventListener('pointerenter',gust);
 scene.addEventListener('pointerdown',gust);
 const sparks=Array.from({length:23},(_,i)=>({
  phase:i/23+.024*random(), radius:random(), bank:random()*tau,
  rate:.074+.044*random(), size:.039+.04*random(),index:i%4
 }));
 function aroundRonin(){
  const r=scene.getBoundingClientRect();
  if(!r.width || r.bottom<0 || r.top>height)return;
  const gustAge=t-gustAt, swell=Math.min(1,gustAge*4)*Math.exp(-gustAge*1.65);
  const gustTravel=travel+(gustAt<0?0:1-Math.exp(-gustAge*1.75));
  const clock=t+1.35*gustTravel;
  // The back of the spiral goes behind the silhouette. The near turn
  // follows the diagonal of the scarf and lifts away on the wind.
  // Pick up new leaves at the points where the scarf and ink trails separate.
  const anchors=[[.111,.304],[.145,.175],[.053,.607],[.705,.851],[.858,.69],[.934,.395]];
  for(const [i,[x,y]] of anchors.entries()){
   const v=(clock*(.22+.018*i)+i*.47)%1;
   const sign=x>.5?1:-1;
   const px=x+sign*(v*.21+.046*Math.sin(tau*v));
   const py=y-.33*v+.074*Math.sin(tau*v*1.4);
   const size=(i===3?.102:.058)*r.width*(1-.63*v);
   ctx.save();
   ctx.globalAlpha=.92*Math.sin(Math.PI*v)**.6;
   ctx.translate(r.left+r.width*px,r.top+r.height*py);
   ctx.rotate(i+v*tau*1.4);ctx.scale(Math.cos(i+v*8),1);
   leaf(sprites[i%4],size,age,i);
   ctx.restore();
  }
  for(const p of sparks){
   const u=(p.phase+clock*p.rate)%1;
   const a=tau*u + .12*Math.sin(t*1.5+p.bank);
   const z=Math.sin(a);
   const wave=Math.sin(2*a+p.bank+t*1.2);
   const orbit=.39+.13*p.radius+.04*swell+.031*wave;
   const x=.456+orbit*Math.cos(a);
   const y=.525+(.255+.145*p.radius)*z-.131*Math.cos(a)+.08*Math.sin(a*3+p.bank+t*.9);
   const far=z<0;
   const dist=Math.hypot((x-.31)/.275,(y-.52)/.39);
   const visibility=far?Math.max(0,Math.min(1,(dist-.85)*4)):1;
   const edge=Math.max(0,Math.min(1,(x+.077)*13,(1.045-x)*15,(1.022-y)*12,(y+.04)*15));
   const alpha=edge*visibility*(far?.50:.94);
   if(alpha<.02)continue;
   const flip=p.bank+clock*2.45+Math.sin(a*3);
   const scale=p.size*r.width*(.74+.32*z)*(1+.47*swell);
   ctx.save();ctx.translate(r.left+r.width*x,r.top+r.height*y);
   ctx.rotate(a+.85*Math.sin(t*1.7+p.bank)+p.bank+2.5*gustTravel);
   ctx.scale(.93*Math.cos(flip),.87+.13*wave);
   ctx.globalAlpha=alpha;
   leaf(sprites[p.index],scale,age,p.phase);
   ctx.restore();
  }
 }
 // The blade tips cross the screen slightly ahead of the two banks of
 // leaves. Finish the turn on a stationary frame before ignition.
 function squall(opacity){
  if(age<0||age>=ember.ashes)return;
  const u=Math.min(age/ember.sweep,1);
  const s=u*(2-u);
  const bow=x=>.79-.49*x-.20*Math.sin(Math.PI*x);
  if(u<.9){
   for(const side of [1,-1]){
    ctx.save();
    ctx.translate(side===1?0:width,0);ctx.scale(side,1);
    const tip=1.09*(1-(1-Math.min(1,u/.77))**2);
    const base=Math.max(0,tip-.78);
    for(let k=0;k<3;k++){
     const path=new Path2D();
     for(let i=0;i<=38;i++){
      const v=i/38,x=base+(tip-base)*v;
      const y=bow(x)+.035*(k-1)*(1-v);
      path.lineTo(x*width,y*height);
     }
     for(let i=38;i>=0;i--){
      const v=i/38,x=base+(tip-base)*v;
      const y=bow(x)+.035*(k-1)*(1-v);
      path.lineTo(x*width,y*height+Math.sin(v*Math.PI)*[2,6,1][k]);
     }
     ctx.globalAlpha=Math.sin(Math.PI*u/.9)*(.85-.3*k);
     ctx.fillStyle=k===1?'#b18aff':'#dddfff';
     ctx.shadowBlur=k===1?14:4;ctx.shadowColor='#9161ff';ctx.fill(path);
    }
    ctx.restore();
   }
  }
  for(const p of extra){
   const v=Math.max(0,(u-p.delay)/(1-p.delay));
   const progress=1-(1-v)**2;
   const reach=-.11+(p.target+.11)*progress;
   const x=(p.side>0?reach:1-reach)*width;
   const y=(bow(reach)+p.scatter*(.16+.84*progress)+.08*Math.sin(p.phase+v*5)*(1-v))*height;
   if(x < -50||x>width+50)continue;
   ctx.save();ctx.translate(x,y);
   ctx.rotate(p.phase+v*p.side*6);
   ctx.scale(.46+.54*Math.cos(p.phase+v*9)**2,1);
   ctx.globalAlpha=opacity(x,y)*(.7+.27*s);
   leaf(p.sprite,p.size,age,p.phase);
   ctx.restore();
  }
 }
 function resize(){
  const dpr=Math.min(devicePixelRatio||1,1.65);
  width=innerWidth;height=innerHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.max(19,Math.min(40,Math.round(width*height/33000)));
  seed=731;
  particles=Array.from({length:count},(_,i)=>{
   const depth=.16+.84*random(), phase=random()*tau;
   return {depth,phase,x:random(),y:(i+random())/count,
    speed:24+depth*32,roll:(.27+random()*.8)*(i%2?1:-1),
    size:(10+depth*32)*(width<600?.86:1)*(i%6===1?1.23:1),sprite:sprites[i%4]};
  });
  extra=Array.from({length:count+12},(_,i)=>({
   side:i%2?1:-1,target:.025+.94*random(),phase:random()*tau,delay:.26*random(),
   scatter:(random()-.41)*.84,size:(19+random()*30)*(width<600?.68:1),sprite:sprites[i%4]
  }));
  draw();
 }
 function draw(){
  ctx.clearRect(0,0,width,height);
  if(playing){
   if(age>=0)leaf.prepare(age);
   portrait(sceneTime,age,ember);
   homeRonin(sceneTime);profileRonin(sceneTime);
   aroundRonin();
  }
  const article=document.body.classList.contains('reading-mode');
  const hero=$('.intro').getBoundingClientRect();
  const bio=$('.bio-copy')?.getBoundingClientRect();
  const copy=[hero,bio,...all('.details,.profile-title,.connect,.heading').map(el=>el.getBoundingClientRect())];
  function opacity(x,y){
   // Fade rather than disappear when a leaf crosses copy.
   let alpha=1;
   for(const r of copy)if(r?.width){
    const d=Math.max(r.left-x,x-r.right,r.top-y,y-r.bottom,0);
    alpha*=.12+.88*Math.min(1,d/58);
   }
   if(article)alpha*=.045+.62*Math.max(0,1-Math.min(x,width-x)/Math.max(20,(width-1136)/2));
   return alpha;
  }
  squall(opacity);
  const wind=48*t+59*Math.sin(.52*t)+19*Math.sin(1.23*t);
  const range=width+130;
  for(const p of particles){
   const {depth,phase}=p,lift=t*(1.33+.42*depth)+phase;
   const drift=(.45+depth)*wind + 52*Math.sin(lift)+13*Math.sin(phase+t*.82);
   const x=((p.x*range+drift)%range+range)%range-65;
   const y=(p.y*(height+134)+t*p.speed)%(height+134)-67+15*Math.cos(lift)+6*Math.sin(2*lift);
   if(y< -40||x< -40||y>height+40||x>width+40)continue;
   const bank=t*p.roll+phase+Math.sin(lift)*.72;
   const pitch=.23+1.26*Math.sin(lift*.91)+.45*Math.sin(t*2.4+phase);
   const tilt=.75+.25*Math.sin(lift*.77+phase);
   const alpha=(.3+depth*.67)*opacity(x,y);
   ctx.save();
   ctx.globalAlpha=alpha;
   ctx.translate(x,y);ctx.rotate(bank);ctx.scale(Math.cos(pitch),tilt);
   leaf(p.sprite,p.size,age,p.phase);ctx.restore();
  }
 }
 function tick(now){
  if(!playing||document.hidden)return;
  const elapsed=now-previous;
  if(elapsed>=1000/60-1){
   age=ember.age();
   const dt=previous?Math.min(elapsed,70)/1000:0;
   // Let only the portrait and fire advance while time is stopped.
   if(age<0){sceneTime+=dt;t+=dt}
   else if(age<ember.sweep){
    const u=age/ember.sweep;
    sceneTime+=dt*(1-u);
    t+=dt*(1-u)*(1+13*u);
   }else if(age>=ember.ashes){
    const ease=Math.min(1,(age-ember.ashes)/(ember.end-ember.ashes));
    sceneTime+=dt*ease;t+=dt*ease;
   }
   previous=now;draw();
  }
  raf=requestAnimationFrame(tick);
 }
 function schedule(){
  cancelAnimationFrame(raf);previous=0;
  if(playing&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function enable(on){
  ember.stop();age=-1;
  playing=on;document.body.classList.toggle('still',!on);
  button.title=on?'Pause animations':'Play animations';
  button.setAttribute('aria-label',button.title);
  canvas.hidden=!on;
  schedule();
 }
 button.onclick=()=>enable(!playing);
 reduced.addEventListener('change',()=>enable(!reduced.matches));
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',schedule);
 resize();enable(!reduced.matches);
})();

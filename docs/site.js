const posts=[{"slug":"xlmrat","title":"XLMRat","source":"CyberDefenders","topic":"Network Forensics","date":"13 Jun 2026","keys":"PCAP, Wireshark, PowerShell, malware","url":"https://medium.com/@amrk5204/xlmrat-lab-writeup-cyberdefenders-3dbcfd60264b","minutes":4},{"slug":"watchmans-residue","title":"The Watchman’s Residue","source":"Holmes CTF","topic":"DFIR","date":"28 Sep 2025","keys":"Windows, logs, registry, digital forensics","url":"https://medium.com/@amrk5204/holmes-ctf-2025-the-watchmans-residue-b1f534616c15","minutes":8},{"slug":"victoris-osint","title":"Victoris 4.0 Finals","source":"IEEE Victoris","topic":"OSINT","date":"26 Sep 2025","keys":"Domains, attribution, public records","url":"https://medium.com/@amrk5204/ieee-victoris-4-0-ctf-2025-finals-osint-challenges-bb611d468602","minutes":5},{"slug":"silent-breach","title":"Silent Breach","source":"CyberDefenders","topic":"Endpoint Forensics","date":"20 Jul 2025","keys":"Windows, browser history, FTK Imager","url":"https://medium.com/@amrk5204/silent-breach-lab-writeup-2aecb6761464","minutes":6},{"slug":"webstrike","title":"WebStrike","source":"CyberDefenders","topic":"Network Forensics","date":"15 Jun 2025","keys":"HTTP, Snort, Wireshark, packet capture","url":"https://medium.com/@amrk5204/webstrike-blue-team-lab-cyberdefenders-baae354a0eac","minutes":3}];
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let active,layout='grid';
const byline=p=>`<div class="byline">${p.date}<i></i><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> ${p.minutes} min read</div>`;
const card=p=>`<a class="card" href="#${p.slug}"><span class="cover">${$('#img-'+p.slug).innerHTML}</span><div class="details"><span class="origin">${p.source}<i></i>${p.topic}</span><div class="caption"><h3>${p.title}</h3><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></div>${byline(p)}</div></a>`;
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
 $('#results').innerHTML=results.map(p=>`<a class="result" href="#${p.slug}"><b>${p.title}</b><small>${p.topic}</small><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></a>`).join('')||'<div class="result">No matches. Try a topic or a tool name.</div>';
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
 resizeOutline.disconnect();outline=[];selected=-1;pinned=null;
 const key=location.hash.slice(1)||'home';
 active=posts.find(p=>p.slug===key);
 const about=key==='about',landing=!active&&!about;
 const current=active?(active.source==='Blog'?'blog':'writeups'):key;
 for(const a of all('nav a')){
  a.classList.toggle('active',a.hash==='#'+current);
  if(a.classList.contains('active'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 }
 $('#landing').hidden=!landing;reader.hidden=landing;reader.replaceChildren();menu(false);
 document.title=(active?.title||(about?'About':'Amr Khaled'))+' · ByteSlayer';
 if(active){
  const p=active,next=posts[(posts.indexOf(p)+1)%posts.length];
  reader.innerHTML=`<a class="back" href="#${current}"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg> All ${current==='blog'?'blog posts':'writeups'}</a><div class="origin">${p.source}<i></i>${p.topic}</div><h1>${p.title}</h1>${byline(p)}<div class="reading"><article></article><aside aria-label="On this page"><b>On this page</b><div class="toc-links"></div></aside></div>`;
  if(p.url)reader.querySelector('.byline').insertAdjacentHTML('beforeend',`<i></i><a href="${p.url}" rel="noreferrer" target="_blank">Original on Medium ↗</a>`);
  const article=$('article');article.append($('#post-'+p.slug).content.cloneNode(true));
  $('aside').prepend($('#img-'+p.slug).content.cloneNode(true));
  const first=article.querySelector('p:first-child img:only-child');
  if(first){
   const box=document.createElement('details');box.innerHTML='<summary>Original challenge artwork</summary>';box.append(first.parentElement);article.append(box);
  }
  if(p.slug==='webstrike')article.querySelector('a[href*="cyberdefenders.org"]').textContent='Open the CyberDefenders lab ↗';
  buildOutline(article);
  article.insertAdjacentHTML('beforeend',`<a class="next" href="#${next.slug}">Read next · ${next.title} <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>`);
 }else if(about){
 reader.innerHTML=`<div class="bio">
 <div class="profile-banner">
   <div class="profile-title">${$('.brand .portrait').outerHTML}
   <div><span>About me</span><h1>Amr Khaled</h1></div></div>
 </div>
 <div class="story">
   <div class="bio-copy">
    <p>I’m <strong>ByteSlayer</strong>, a CTF player from Alexandria, Egypt. My favorite part of a challenge is the moment two clues finally line up.</p>
    <p>I like reconstructing incidents from the traces they leave behind. A timestamp in a Windows log might point me to a connection in a packet capture. Then I want to know what happened in between.</p>
    <p>I reached the CyShield finals with <strong>Blue0ps</strong> in 2025 and <strong>Red0ps</strong> in 2026. I’ve also represented Alexandria University in international CTFs. In my writeups, I share what I tried, what I missed, and how I got to the answer. If you took a different route, I’d love to compare notes.</p>
    <a class="browse" href="#writeups">Read my writeups <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>
   </div>
   <div class="connect">
    <h2>Find me online</h2>${$('.social').outerHTML}
    <h2>Areas of interest</h2>
    <ul class="interests">
     <li>Digital forensics &amp; incident response</li>
     <li>Network forensics</li>
     <li>Threat hunting</li>
     <li>Malware analysis</li>
     <li>Open-source intelligence (OSINT)</li>
    </ul>
   </div>
   <section class="competitions">
    <h2>CTF results</h2>
    <dl>
     <div><dt>CyShield CTF 2026 Finals <span>Red0ps</span></dt><dd>4th</dd></div>
     <div><dt>CyShield CTF 2025 Finals <span>Blue0ps</span></dt><dd>9th</dd></div>
     <div><dt>ICMTC 2025</dt><dd>5th overall <span>2nd in Blue Team</span></dd></div>
     <div><dt>HTB University CTF 2025 <span>Alexandria University · 34/34&nbsp;solved</span></dt><dd>54th worldwide <span>2nd in Egypt</span></dd></div>
     <div><dt>Holmes CTF 2025 <a href="#watchmans-residue">The Watchman’s Residue <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a></dt><dd>88th <span>of 7,085 teams</span></dd></div>
     <div><dt>IEEE Victoris 4.0 <span>Blue0ps · <a href="#victoris-osint">OSINT writeup <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a></span></dt><dd>5th</dd></div>
     <div><dt>CAT Reloaded CTF <span>Blue0ps</span></dt><dd>3rd <span>among university teams</span></dd></div>
     <div><dt>Null404 CTF</dt><dd>5th</dd></div>
    </dl>
   </section>
   <div class="milestones">
    <h2>CyberDefenders</h2>
    <p>My highest rankings</p>
    <dl><div><dt>Egypt</dt><dd>#1</dd></div><div><dt>Worldwide</dt><dd>#4</dd></div></dl>
    <h2>Certification</h2>
    <a class="credential" href="https://www.credly.com/badges/b02221c3-7e7b-4daf-9084-4c258e26c595/public_url" target="_blank" rel="noreferrer">
     <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76"/><path d="m16 9-5.5 5.5L8 12"/></svg>
     <span>Certified CyberDefender Level 1 (CCDL1)<small>Verify on Credly <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></small></span>
    </a>
   </div>
 </div>
 </div>`;
 const banner=new Image();banner.src='assets/eclipse.webp';banner.alt='';$('.profile-banner').prepend(banner);
 for (const a of all('.connect a')) a.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>');
 }
 document.body.classList.toggle('reading-mode',!!active);
 if(landing&&['blog','writeups'].includes(key))document.getElementById(key)?.scrollIntoView();else scrollTo(0,0);progress()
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
 function draw(t){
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
  for(const el of all('.portrait canvas')){
   el.getContext('2d').drawImage(surface,0,0);
  }
 }
 return draw;
}

// A maple is drawn on a small surface once, then projected at different
// angles as it pitches, banks and slowly spins in the wind.
(() => {
 const canvas=$('#leaves'), ctx=canvas.getContext('2d'), button=$('#wind');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=Math.PI*2;
 let width=0,height=0,particles=[],t=0,previous=0,raf=0,playing=false;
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
 const portrait=makePortrait();
 const scene=$('.hero-art');
 let gustAt=-9,travel=0;
 const gust=()=>{
  if(!playing||t-gustAt<1.6)return;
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
  const age=t-gustAt, swell=Math.min(1,age*4)*Math.exp(-age*1.65);
  const gustTravel=travel+(gustAt<0?0:1-Math.exp(-age*1.75));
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
   ctx.drawImage(sprites[i%4],-size/2,-size/2,size,size);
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
   ctx.drawImage(sprites[p.index],-scale/2,-scale/2,scale,scale);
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
  draw();
 }
 function draw(){
  ctx.clearRect(0,0,width,height);
  if(playing){portrait(t);aroundRonin()}
  const article=document.body.classList.contains('reading-mode');
  const hero=$('.intro').getBoundingClientRect();
  const bio=$('.bio-copy')?.getBoundingClientRect();
  const copy=[hero,bio,...all('.details,.profile-title,.connect,.heading').map(el=>el.getBoundingClientRect())];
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
   // Fade rather than disappear when a leaf crosses copy.
   let alpha=.3+depth*.67;
   for(const r of copy)if(r?.width){
    const d=Math.max(r.left-x,x-r.right,r.top-y,y-r.bottom,0);
    alpha*=.12+.88*Math.min(1,d/58);
   }
   if(article)alpha*=.045+.62*Math.max(0,1-Math.min(x,width-x)/Math.max(20,(width-1136)/2));
   ctx.save();
   ctx.globalAlpha=alpha;
   ctx.translate(x,y);ctx.rotate(bank);ctx.scale(Math.cos(pitch),tilt);
   ctx.drawImage(p.sprite,-p.size/2,-p.size/2,p.size,p.size);ctx.restore();
  }
 }
 function tick(now){
  if(!playing||document.hidden)return;
  const elapsed=now-previous;
  if(elapsed>=1000/60-1){
   if(previous)t+=Math.min(elapsed,70)/1000;
   previous=now;draw();
  }
  raf=requestAnimationFrame(tick);
 }
 function schedule(){
  cancelAnimationFrame(raf);previous=0;
  if(playing&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function enable(on){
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

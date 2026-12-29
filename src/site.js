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
  reader.innerHTML=`<a class="back" href="#${current}">ICON_ArrowLeft All ${current==='blog'?'blog posts':'writeups'}</a><div class="origin">${p.source}<i></i>${p.topic}</div><h1>${p.title}</h1>${byline(p)}<div class="reading"><article></article><aside aria-label="On this page"><b>On this page</b><div class="toc-links"></div></aside></div>`;
  if(p.url)reader.querySelector('.byline').insertAdjacentHTML('beforeend',`<i></i><a href="${p.url}" rel="noreferrer" target="_blank">Original on Medium ↗</a>`);
  const article=$('article');article.append($('#post-'+p.slug).content.cloneNode(true));
  $('aside').prepend($('#img-'+p.slug).content.cloneNode(true));
  const first=article.querySelector('p:first-child img:only-child');
  if(first){
   const box=document.createElement('details');box.innerHTML='<summary>Original challenge artwork</summary>';box.append(first.parentElement);article.append(box);
  }
  if(p.slug==='webstrike')article.querySelector('a[href*="cyberdefenders.org"]').textContent='Open the CyberDefenders lab ↗';
  buildOutline(article);
  article.insertAdjacentHTML('beforeend',`<a class="next" href="#${next.slug}">Read next · ${next.title} ICON_ArrowRight</a>`);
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
    <a class="browse" href="#writeups">Read my writeups ICON_ArrowRight</a>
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
     <div><dt>Holmes CTF 2025 <a href="#watchmans-residue">The Watchman’s Residue ICON_ArrowRight</a></dt><dd>88th <span>of 7,085 teams</span></dd></div>
     <div><dt>IEEE Victoris 4.0 <span>Blue0ps · <a href="#victoris-osint">OSINT writeup ICON_ArrowRight</a></span></dt><dd>5th</dd></div>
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
     ICON_BadgeCheck
     <span>Certified CyberDefender Level 1 (CCDL1)<small>Verify on Credly ICON_ArrowUpRight</small></span>
    </a>
   </div>
 </div>
 </div>`;
 const banner=new Image();banner.src='assets/eclipse.webp';banner.alt='';$('.profile-banner').prepend(banner);
 for (const a of all('.connect a')) a.insertAdjacentHTML('beforeend','ICON_ArrowUpRight');
 }
 document.body.classList.toggle('reading-mode',!!active);
 if(landing&&['blog','writeups'].includes(key))document.getElementById(key)?.scrollIntoView();else scrollTo(0,0);progress()
}
function progress(){$('#progress').style.width=(active?100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight):0)+'%';trackSection()}
addEventListener('scroll',progress,{passive:true});addEventListener('hashchange',route);
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash&&!a.closest('aside')){e.preventDefault();route()}});
route();

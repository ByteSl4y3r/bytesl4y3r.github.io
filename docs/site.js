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
 function draw(t,age){
  last=t;
  if(!base.naturalWidth)return;
  // A short anticipation, two beats of laughter, then the eyes light up.
  const u=(t-start)%7.2;
  const prep=bell(u,.29,.16);
  const first=bell(u,.64,.17), second=bell(u,1.09,.16),third=bell(u,1.41,.12);
  const beat=first+.89*second+.56*third;
  const fire=age<0?0:ease(age/.15)*ease((2-age)/.3);
  const smile=(1-fire)*ease((u-.37)/.2)*ease((1.66-u)/.21);
  const open=smile*(.23+.76*beat);
  const flare=bell(u,1.79,.12)+fire;
  const blink=bell(u,4.6,.063);
  const close=Math.max(smile,blink*(1-fire));
  const idle=Math.sin(t*tau/3.6);
  const angle=.037*idle-.095*prep+smile*(.145+.105*beat)-.036*flare;
  g.setTransform(1,0,0,1,-46,0);
  g.fillStyle='#42264a';g.fillRect(46,0,350,350);
  g.save();
  g.translate(221+3*idle+6*smile,175+3*idle+12*prep-17*beat-4*smile);
  g.rotate(angle+.16*fire);const zoom=1.08+.23*fire+.015*idle+.063*prep+.045*beat+.04*flare;
  g.scale(zoom,zoom);g.translate(-221,-175);g.drawImage(base,0,0);
  if(fire){
   g.globalAlpha=fire*.62;g.globalCompositeOperation='multiply';
   g.fillStyle='#d22d3d';g.fillRect(0,0,442,350);
   g.globalCompositeOperation='source-over';g.globalAlpha=1;
  }
  eye(170,191,.45,25,23,close,.5+.45*idle,flare);
  eye(278,158,-.12,25,28,close,.5+.45*idle,flare);
  laugh(open);
  g.restore();
  steam(t+fire*age,smile+fire);
  if(fire){
   g.save();g.globalAlpha=fire;
   const rim=g.createRadialGradient(221,175,91,221,175,177);
   rim.addColorStop(0,'#ff420000');rim.addColorStop(.83,'#ff410068');rim.addColorStop(1,'#fff3ac');
   g.fillStyle=rim;g.fillRect(46,0,350,350);g.restore();
  }
  for(const el of all('.portrait canvas')){
   el.getContext('2d').drawImage(surface,0,0);
  }
 }
 return draw;
}

// The two scarves carry the same ten bytes. Work in a local 600-unit
// frame so the cuts, typography and wind have the same proportions.
function makeSignature(g,surface,random){
 const {sin,cos,PI}=Math, tau=2*PI;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const name='ByteSlayer';
 const bytes=Array.from(new TextEncoder().encode(name),n=>n.toString(16).toUpperCase());
 // Angular small caps drawn as filled strokes. B and S extend above
 // the cap line. The terminal of R continues into the blade.
 const glyphs={
  B:'M0 0H42L54 11V29L46 37L54 44V64L42 76H0ZM16 14V31H34L38 27V17L35 14ZM16 44V62H34L38 58V48L34 44Z',
  Y:'M-2 0H16L27 29L40 0H57L35 46V76H18V46Z',
  T:'M0 0H56L51 16H35V76H18V16H0Z',
  E:'M1 0H54L49 15H18V30H47L43 44H18V61H54L49 76H1Z',
  S:'M1 12L14 0H58L52 15H21L18 18V27L53 42V63L40 76H-3L3 61H33L36 58V51L1 36Z',
  L:'M2 0H19V60H49L43 76H2Z',
  A:'M-6 76L15 0H39L59 76H41L38 61H15L12 76ZM19 47H35L27 15Z',
  R:'M0 0H42L54 12V39L43 50H37L64 84L39 76L20 49H17V76H0ZM17 15V35H34L38 31V19L34 15Z'
 };
 const mark=surface(600,128), m=mark.getContext('2d',{willReadFrequently:true});
 const metal=m.createLinearGradient(0,16,0,111);
 for(const [at,color] of [[0,'#c7a0ff'],[.29,'#fffaff'],[.58,'#f6e6ff'],[1,'#bd81ff']])metal.addColorStop(at,color);
 m.fillStyle=metal;
 for(const [i,letter] of [...name.toUpperCase()].entries()){
  const tall=i===0||i===4;
  m.save();m.translate(15+i*57.3+(i>4?3:0),tall?16:30);
  m.transform(.91,0,-.19,tall?1.23:.93,7,0);
  m.fill(new Path2D(glyphs[letter]),'evenodd');m.restore();
 }
 const ink=m.getImageData(0,0,600,128).data;
 // Split the ink on the same diagonal as the sword, before the burst.
 const halves=[-1,1].map(side=>{
  const part=surface(600,128),c=part.getContext('2d');
  c.beginPath();c.moveTo(0,131);c.lineTo(600,-9.4);
  c.lineTo(600,side*200);c.lineTo(0,side*200);c.closePath();c.clip();
  c.drawImage(mark,0,0);
  return {part,side};
 });
 const shards=[];
 for(let x=0;x<600;x+=6)for(let y=0;y<128;y+=5){
  if(ink[4*(600*y+x)+3]<120)continue;
  shards.push({x,y:y-64,delay:x/920+random()*.24,drift:random()*240+80,
   arc:(random()-.5)*235,light:random(),width:1+random()*3});
 }
 // Cache the penumbra and glints instead of blurring every spark.
 function halo(width,height,color){
  const c=surface(width,height),h=c.getContext('2d');
  h.translate(width/2,height/2);h.scale(width/2,height/2);
  const grad=h.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);grad.addColorStop(.45,color+'a0');grad.addColorStop(1,color+'00');
  h.fillStyle=grad;h.fillRect(-1,-1,2,2);
  return c;
 }
 const shadow=halo(820,340,'#120524'), aura=halo(236,169,'#9429ff'), hot=halo(150,150,'#efaaff');
 const hex=surface(400,36),font=hex.getContext('2d');
 font.font='bold 28px monospace';font.fillStyle='#f4ceff';
 bytes.forEach((pair,i)=>font.fillText(pair,40*i,28));
 const threads=Array.from({length:17},(_,i)=>({
  offset:(i-8)*6,phase:random()*tau,weight:random(),length:265+random()*420
 }));
 const cinders=Array.from({length:105},(_,i)=>({
  born:random(),speed:.31+random()*.35,depth:random(),seed:random()*tau,
  bank:(random()-.5)*260,byte:i<10?i:-1
 }));
 function tip(x,y,alpha){
  g.globalAlpha=alpha;g.drawImage(aura,x-118,y-84);
  g.drawImage(hot,x-56,y-56,112,112);
  g.fillStyle='#fffaff';
  g.beginPath();g.moveTo(x-94,y+2);g.lineTo(x-6,y-3);g.lineTo(x+3,y-41);
  g.lineTo(x+4,y-3);g.lineTo(x+89,y-3);g.lineTo(x+3,y+3);g.lineTo(x-5,y+46);
  g.lineTo(x-5,y+4);g.fill();
 }
 function current(t,charge){
  // The filaments share the gust, but fan apart towards their tips.
  g.save();g.globalCompositeOperation='lighter';
  for(const f of threads){
   const a=f.phase-t*3.4;
   const y=f.offset+12*sin(a*.72);
   const reach=f.length+43*sin(a*.65);
   const tail=y*1.92+44*sin(a+3)+Math.sign(y)*charge*46;
   g.globalAlpha=(.13+.39*f.weight)*(.7+.24*sin(a)+.18*charge);
   g.fillStyle=f.weight>.73?'#b470fa':'#7131c6';
   g.beginPath();g.moveTo(-155,y*.34-25);
   g.bezierCurveTo(80,y+sin(a)*43,202,y*.7+48*cos(a),reach,tail);
   g.bezierCurveTo(201,y*.7+48*cos(a)+2,85,y+sin(a)*43+13*f.weight,-155,y*.34-25);g.fill();
  }
  for(const v of cinders){
   const u=(t*v.speed+v.born)%1, k=sin(PI*u);
   const x=-48+715*u, y=v.bank*(.24+u)+24*sin(v.seed-5*u+t*2)+charge*(v.bank<0?-60:60)*k;
   const w=(1+v.depth*4)*k, stretch=2.5+8*v.depth+charge*4;
   g.globalAlpha=k*(.28+.65*v.depth);
   if(v.byte>=0){
    const size=21+8*v.depth;
    g.globalAlpha*=.65*(1-charge);
    g.drawImage(hex,v.byte*40,0,40,36,x,y-size/2,size*1.1,size);
   }else{
    g.fillStyle=v.depth>.84?'#f1baff':'#9e42f7';
    g.beginPath();g.moveTo(x-w*stretch,y+v.bank*-.017);g.lineTo(x,y-w/2);
    g.lineTo(x+w*2,y);g.lineTo(x-2*w,y+w/2);g.fill();
   }
  }
  g.restore();
 }
 function lettering(age){
  const incoming=smooth((age-.94)/.93);
  const leaving=smooth((age-3.06)/.81);
  const blade=clamp((age-2.84)/.39);
  g.save();
  g.globalAlpha=.94*(incoming-leaving);
  g.drawImage(shadow,-181,-164,950,328);
  g.drawImage(shadow,-121,-144,840,280);
  g.globalCompositeOperation='lighter';
  for(const p of shards){
   const arrive=smooth((age-.88-p.delay)/.62);
   const exit=smooth((age-2.97-p.delay*.48)/.77);
   if(arrive===0||exit===1)continue;
   const flow=arrive+exit-1;
   const x=p.x+p.drift*flow;
   const y=p.y+flow*(p.arc+34*sin(flow*5+p.x*.01))+exit*(p.y<67-.234*p.x?-68:68);
   const v=Math.abs(flow);
   if(v<.015||v>.985)continue;
   g.globalAlpha=(.27+p.light*.72)*sin(PI*v);
   g.fillStyle=p.light>.84?'#ffeaff':p.light>.43?'#b663ff':'#7223ef';
   g.fillRect(x,y,3+p.width*16*v,p.width);
  }
  g.restore();
  // A narrow travelling edge seals the loose strokes into solid lettering.
  const front=clamp((age-1.23)/.86)*670;
  const back=clamp((age-3.03)/.61)*670;
  const parting=smooth((age-2.84)/.39)*smooth((3.66-age)/.55);
  for(const {part,side} of halves){
   g.globalAlpha=1;
   const offset=side*parting*9;
   if(front===670&&back===0){
    g.drawImage(part,offset,-64+offset);
    continue;
   }
   for(let y=0;y<128;y+=4){
    const j=sin(y*40)*21+cos(y*13)*11;
    const left=Math.max(0,back-35+j),right=Math.min(600,front-35+j);
    if(right>left)g.drawImage(part,left,y,right-left,4,left+offset,y-64+offset,right-left,4);
   }
  }
  // The ordered hexadecimal signature is only visible while the name holds.
  const lock=smooth((age-1.92)/.3)*smooth((3.04-age)/.21);
  if(lock>0){
   g.globalAlpha=.91*lock;
   for(let i=0;i<bytes.length;i++)g.drawImage(hex,i*40,0,40,36,107+40*i,47,31,28);
   g.fillStyle='#d790ff';
   g.fillRect(37,60,55,2);g.fillRect(512,60,51,2);
  }
  if(front>0&&front<670)tip(front-28,-5,sin(front*PI/670)*.83);
  if(blade>0&&blade<1){
   const x=-65+720*blade,y=67-.234*x;
   g.save();g.globalCompositeOperation='lighter';
   g.globalAlpha=sin(PI*blade);g.fillStyle='#bd66ff';
   g.beginPath();g.moveTo(-105,95);g.quadraticCurveTo(60,50,x,y-7);
   g.lineTo(x+100,y-21);g.quadraticCurveTo(90,58,-105,95);g.fill();
   g.fillStyle='#fff4ff';
   g.beginPath();g.moveTo(-80,86);g.lineTo(x,y-2.8);g.lineTo(x+74,y-17);g.lineTo(x,y+2);g.fill();
   tip(x,y,sin(PI*blade));g.restore();
  }
  g.globalAlpha=1;
 }
 return (t,age)=>{
  // Let the complete signature linger for a beat before the cut.
  age-=clamp((age-2.32)/.48)*.48;
  const charge=smooth((age-.74)*1.8)*smooth((4.2-age)*1.6);
  current(t,charge);
  if(age>.85&&age<4.24)lettering(age);
 };
}

// Draw only the scarf over the original rooftop portrait. The close-up
// has separate ink layers for the hat, sword and shoulder.
function makeRonin(image, rooftop){
 const W=rooftop?2172:1536, H=rooftop?724:1024;
 const screen=document.createElement('canvas');
 screen.setAttribute('aria-hidden','true');
 screen.className=rooftop?'rooftop':'moving-ronin';
 const g=screen.getContext('2d');
 const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
 const clamp=x=>Math.max(0,Math.min(1,x));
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
  c.clip(new Path2D(path));
  c.drawImage(image,0,0);
  return {ink,x,y,w,h};
 }
 function paint(p,px=0,py=0,angle=0,dx=0,dy=0){
  g.save();g.translate(px+dx,py+dy);g.rotate(angle);
  g.drawImage(p.ink,p.x-px,p.y-py);g.restore();
 }
 // Feather scenery behind the moving joints. Leave the dragon, moon
 // and ridgeline anchored to the camera.
 function backdrop(){
  const bg=surface(W,H), b=bg.getContext('2d');
  b.drawImage(image,0,0);
  if(!rooftop){
   // Fill the area behind the hat with lunar texture from the open sky.
   b.save();
   b.clip(new Path2D('M36 389L245 292L370 197L491 188L711 264L770 297L773 330L686 382L703 421L754 326L808 327L809 402L755 508L766 567L936 535L1018 532L1106 565L1211 505L1536 466V757L1453 699L1402 655L1295 740L1258 775L1322 831L1300 926L1060 847L912 869L825 791L772 787L691 844L578 883L461 935L347 1014L110 1024L115 890L152 827L143 731L243 524L105 486L35 503Z'));
   b.fillStyle='black';b.fillRect(0,0,W,H);
   b.beginPath();b.ellipse(692,430,483,425,0,0,tau);b.clip();
   b.fillStyle='#ebc9ff';b.fillRect(0,0,W,H);
   for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    b.save();b.translate(148+i*174,143+j*119);
    b.scale(i%2?-1:1,j%2?-1:1);
    b.drawImage(image,477,63,159,128,-87.5,-60,175,120);
    b.restore();
   }
   b.restore();
   b.save();
   b.clip(new Path2D('M765 586L928 518L1034 537L1096 587L984 676L904 716L823 665Z'));
   b.drawImage(image,811,356,254,172,777,500,298,213);b.restore();
  }else{
   // Limit the underpainting to the silk. Keep every pixel of the
   // figure, the katana, and the entire roof locked to the original.
   b.save();
   b.clip(new Path2D(silk));
   const haze=b.createLinearGradient(0,155,0,415);
   haze.addColorStop(0,'#493459');haze.addColorStop(.52,'#452966');haze.addColorStop(1,'#60487d');
   b.fillStyle=haze;b.fillRect(1550,150,630,270);
   b.globalAlpha=.27;
   b.drawImage(image,1010,373,368,212,1550,150,630,270);
   b.restore();
  }
  return bg;
 }
 // The glow and flying strokes emerge from behind the shoulder.
 const behindShoulder=rooftop?new Path2D('M1610 0H2172V724H1570V335Q1589 310 1550 273L1550 216L1610 178Z'):null;
 const silk='M1582 231Q1638 271 1680 209Q1732 173 1786 186L1760 197L1812 223Q1897 213 1921 258L1890 243Q1932 288 1982 259Q2092 198 2172 240V330Q2131 296 2087 285L2110 312L2055 321L2022 343L2058 373L2073 387Q2014 396 1976 388Q1889 424 1825 395L1764 358L1681 367L1597 322L1582 290Z';
 // The fabric remains anchored at the collar. Wind passes down its
 // length, and the slash lifts the two tails in opposite directions.
 function cloth(p,amplitude,phase){
  const {x,y,w,h,ink}=p, step=rooftop?4:6;
  // A band of loose fibers travels with the hem. Sample strips of the
  // actual textile so the streams inherit its highlights and folds.
  const fibers=Array.from({length:88},()=>({
   u:.46+.47*rand(), v:.15+.7*rand(), offset:rand(), rate:.4+.56*rand(),
   spread:rand()-.5, length:15+85*rand(), thickness:1+rand()*4
  }));
  return (time,dy,cut)=>{
   const sway=u=>amplitude*u*(sin(7.2*u-3.3*time+phase)+.34*sin(14*u-4.7*time+phase))
    +dy*(1-u)+cut*u*u*(phase?53:-28);
   for(let i=0;i<w;i+=step){
    const width=Math.min(step,w-i), u=i/w;
    g.globalAlpha=1-(.43+.48*cut)*clamp((u-.62)/.38)**2;
    g.drawImage(ink,i,0,width,h,x+i,y+sway(u),width+.47,h);
   }
   for(const f of fibers){
    const life=(f.offset+time*f.rate)%1;
    const dx=f.u*w,sy=f.v*h;
    g.globalAlpha=sin(life*Math.PI)*(.54+.43*cut);
    g.drawImage(ink,dx,sy,13,f.thickness,x+dx+life*life*211,
     y+sy+sway(f.u)+life*f.spread*(118+99*cut),13+life*f.length,f.thickness*(1-.65*life));
   }
   g.globalAlpha=1;
  };
 }
 function closeup(){
  const head=piece(50,190,715,355,'M56 482Q70 430 191 347L398 211Q414 193 473 219L657 261L744 292L763 309Q706 346 590 373L681 416L621 414L683 451L582 431L608 508L374 526L341 441L316 452L317 480L310 453L81 482Z');
  const body=piece(100,429,747,595,'M133 1024L142 933L201 837L164 839L210 755L162 774L173 744L262 579Q243 545 315 525Q384 425 475 436Q641 428 679 526L721 588L824 802L814 809L838 887L688 867L582 946L457 986L446 1024Z');
  const arm=piece(113,492,410,532,'M123 1024L145 926L200 838L167 845L209 755L162 774L170 747L262 574Q271 517 410 500L493 533L521 692L459 775L393 886L271 1024Z');
  const sword=piece(661,332,140,246,'M663 553L689 512Q644 476 706 472L758 342Q774 330 795 355L747 487Q798 537 744 533L736 567Z');
  const upper=cloth(piece(502,455,1020,295,'M503 493Q587 454 663 506L754 569L798 580Q1001 509 1100 574C1205 579 1306 421 1503 521Q1425 457 1333 549L1453 580L1392 579Q1506 606 1515 719L1459 655L1409 634L1330 590L1234 640L1314 628L1240 681L1278 727L1129 663L1017 635L915 626L886 658L738 639L596 552Z'),25,0);
  const lower=cloth(piece(650,586,663,340,'M658 595Q793 638 904 665Q1093 742 1200 771L1144 776L1284 831L1251 825L1293 912L1220 850L1189 799L1131 796L1091 833L991 818L950 849L833 773L773 701Z'),30,1.2);
  return (t,cut)=>{
   const a=t*tau/5.6, tilt=sin(a), rise=4*cos(a+.38), roll=sin(a-.52);
   g.save();g.translate(4*tilt,rise);
   paint(sword,680,566,.017*roll);
   paint(head,403,462,.013*roll,-5*roll,3*cos(2*a-.4));
   paint(body,394,880,.012*tilt);
   paint(arm,397,565,-.019*roll,4*tilt,4*sin(a));
   lower(t,-rise,cut);upper(t,-rise*.55,cut);g.restore();
  };
 }
 function banner(){
  const scarf=cloth(piece(1560,160,612,265,silk),17,0);
  return (t,cut)=>scarf(t,0,cut);
 }
 let bg,actor,signature,last=-1,cycleStart=0;
 const replay=()=>{
  if(last-cycleStart>4.65)cycleStart=last-.9;
 };
 const host=image.parentElement;
 host.addEventListener('pointerenter',replay);
 host.addEventListener('pointerdown',e=>{
  if(!e.target.closest('a,button'))replay();
 });
 return t=>{
  if(!image.naturalWidth||!image.complete||t-last<1/35)return;
  const box=(bg?screen:image).getBoundingClientRect();
  if(!box.width||box.bottom<0||box.top>innerHeight)return;
  if(!bg){
   bg=backdrop();actor=rooftop?banner():closeup();
   signature=makeSignature(g,surface,rand);
   const scale=rooftop?1:Math.min(1,Math.max(.6,box.width*2/W));
   screen.width=Math.round(W*scale);screen.height=Math.round(H*scale);
   g.scale(screen.width/W,screen.height/H);
   image.after(screen);image.classList.add('animated-source');
  }
  if(last<0||t-last>1||t-cycleStart>8.6)cycleStart=t;
  last=t;
  const age=t-cycleStart;
  const cut=clamp((age-1.03)*3)*clamp((4.38-age)*2.5);
  g.drawImage(bg,0,0);
  actor(t,cut);
  // Keep the inscription inside the visible part of a cropped mobile banner.
  const crop=Math.max(0,W-H*box.width/box.height);
  const right=W-crop*(mobile.matches ? .10 : .50);
  g.save();
  if(behindShoulder)g.clip(behindShoulder);
  g.translate(rooftop?1643:903,rooftop?304:623);
  const scale=rooftop?Math.min(.81,(right-1662)/600):.995;
  g.rotate(rooftop?-.062:-.104);g.scale(scale,scale);
  signature(t,age);
  g.restore();
 };
}

// The gesture owns its click only after a successful hold. Let short taps,
// scrolling, pointer cancellation and regular link navigation pass through.
function makeEmber(){
 const brand=$('.brand'), avatar=$('.profile-title .portrait');
 const body=document.body, hold=650, duration=2000;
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
   reset=setTimeout(stop,duration);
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
 return {stop,age:()=>started===null?-1:(performance.now()-started)/1000};
}

// Progressively consume the leaf from its stem to the tips. Cache the
// incandescent ink once per color and reuse it even for edge-on leaves.
function makeBurn(ctx,sprites){
 const fire=new Map();
 for(const leaf of sprites){
  const hot=document.createElement('canvas');
  hot.width=hot.height=128;
  const g=hot.getContext('2d');
  g.drawImage(leaf,0,0);g.globalCompositeOperation='source-in';
  const ramp=g.createLinearGradient(0,0,0,110);
  ramp.addColorStop(0,'#ff3838');ramp.addColorStop(.5,'#ff7723');ramp.addColorStop(1,'#ffe692');
  g.fillStyle=ramp;g.fillRect(0,0,128,128);fire.set(leaf,hot);
 }
 const glow=document.createElement('canvas');
 glow.width=glow.height=144;
 const light=glow.getContext('2d'), halo=light.createRadialGradient(72,72,0,72,72,72);
 halo.addColorStop(0,'#ffbb54ca');halo.addColorStop(.32,'#ff490377');halo.addColorStop(1,'#ff280000');
 light.fillStyle=halo;light.fillRect(0,0,144,144);
 const clamp=x=>Math.max(0,Math.min(1,x));
 return (sprite,size,age,seed)=>{
  const u=(age-.28-.22*(.5+.5*Math.sin(seed*31)))/.87;
  const s=size*.5;
  if(u<=0||age>1.68){
   if(age>1.68)ctx.globalAlpha*=clamp((age-1.68)/.32);
   ctx.drawImage(sprite,-s,-s,size,size);return;
  }
  if(u>=1.42)return;
  const alpha=Math.min(1,ctx.globalAlpha*1.45+.13);
  ctx.scale(size/128,size/128);
  const y=68-139*u;
  ctx.globalAlpha=alpha*clamp(u*5)*clamp((1.24-u)*2.3);
  ctx.drawImage(glow,-126,y*.68-126,252,252);
  ctx.globalAlpha=alpha;
  if(u<1){
   ctx.save();
   ctx.beginPath();ctx.moveTo(-67,-68);ctx.lineTo(67,-68);
   for(let x=67;x>=-70;x-=4)ctx.lineTo(x,y+5*Math.sin(.22*x+u*19)+4*Math.cos(x+seed+u*8));
   ctx.closePath();ctx.clip();
   ctx.drawImage(sprite,-64,-64);
   ctx.globalAlpha=alpha*clamp(u*3);

   ctx.drawImage(fire.get(sprite),-64,-64);ctx.restore();
  }
  ctx.globalAlpha=alpha*clamp(6*u)*clamp((1.42-u)*2.2);
  for(let n=0;n<10;n++){
   const phase=(n*.319+seed*.811+u*1.24)%1;
   const x=41*Math.sin(n*7.8+seed)+phase*22;
   const h=(1-phase)*(37+25*Math.cos(n+seed+u*10));
   const bottom=Math.max(-54,y)+26*phase-14;
   ctx.fillStyle=n%2?'#ff5425':'#ffc64a';
   ctx.beginPath();ctx.moveTo(x-8,bottom);
   ctx.quadraticCurveTo(x+6,bottom-h*.42,x+7*Math.sin(16*u+n),bottom-h);
   ctx.quadraticCurveTo(x+5,bottom-h*.4,x+8,bottom);ctx.fill();
   ctx.fillStyle=n%3?'#ffae43':'#fff2c3';
   ctx.fillRect(x+15*phase,bottom-100*phase,8-5*phase,14-9*phase);
  }
 };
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
 const portrait=makePortrait(), ember=makeEmber(), leaf=makeBurn(ctx,sprites);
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
  if(playing){
   portrait(sceneTime,age);
   homeRonin(sceneTime);profileRonin(sceneTime);
   aroundRonin();
  }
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
   leaf(p.sprite,p.size,age,p.phase);ctx.restore();
  }
 }
 function tick(now){
  if(!playing||document.hidden)return;
  const elapsed=now-previous;
  if(elapsed>=1000/60-1){
   age=ember.age();
   const dt=previous?Math.min(elapsed,70)/1000:0;
   sceneTime+=dt;
   if(age<0||age>1.68)t+=dt;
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

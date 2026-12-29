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

// Project a winding flight path through the lunar plane. Coordinates are
// in the homepage print's 1536 x 1024 space. Positive z is nearer the viewer.
function makeDragon(g,image,surface,random){
 const tau=2*Math.PI, {sin,cos,atan2,hypot}=Math;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const mix=(a,b,u)=>a+(b-a)*u;
 const controls=[
  [900,215,1],[700,178,.94],[462,136,.72],[242,196,.45],
  [140,367,.08],[230,574,-.52],[552,616,-1],[920,644,-.9],
  [1128,566,-.53],[1270,403,0],[1260,251,.51],[1112,180,.86]
 ];
 // Resample by length so adjacent vertebrae stay together in tight bends.
 const spine=[];
 const point=i=>controls[(i+controls.length)%controls.length];
 for(let i=0;i<controls.length;i++){
  const a=point(i-1), b=point(i), c=point(i+1), d=point(i+2);
  for(let n=0;n<160;n++){
   const u=n/160;
   spine.push(b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k])))));
  }
 }
 const path=[];
 let length=0;
 for(let i=0;i<spine.length;i++){
  const a=spine[i],b=spine[(i+1)%spine.length];
  const span=hypot(b[0]-a[0],b[1]-a[1]);
  while(path.length<length+span){
   const u=(path.length-length)/span;
   path.push({x:mix(a[0],b[0],u),y:mix(a[1],b[1],u),z:mix(a[2],b[2],u)});
  }
  length+=span;
 }
 function at(s){
  const i=Math.floor(s),k=(i%path.length+path.length)%path.length;
  const a=path[k],b=path[(k+1)%path.length],f=s-i;
  return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f)};
 }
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
 // Overlapping lacquered scales, a plated underside and fine dorsal spines.
 // Several variants keep the highlights from forming a repeating grid.
 function scales(index){
  const tile=surface(168,288), c=tile.getContext('2d');
  c.translate(40,167);c.lineJoin='round';
  const shape=(d,color,line,width=1)=>{
   const p=new Path2D(d);c.fillStyle=color;c.fill(p);
   if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  };
  const h=90+56*random();
  shape('M-10 -40Q28 -112 123 -'+h+'Q64 -100 42 -40Z','#120d1e','#9064ad',2);
  shape('M-8 -40Q29 -92 90 -'+(h-20)+'L52 -77L101 -91L18 -32Z','#24152d','#6f458e');
  shape('M18 -71Q48 -103 104 -'+(h-7)+'Q48 -99 18 -71','#d39bf6');
  const dark=c.createLinearGradient(0,-74,0,78);
  for(const [u,v] of [[0,'#482460'],[.21,'#110b1c'],[.65,'#080611'],[.78,'#321e43'],[1,'#e3b9ff']])dark.addColorStop(u,v);
  shape('M-24 -59Q8 -88 63 -66L62 48Q44 89 -22 69Z',dark,'#1d1229',2);
  shape('M-15 34Q32 59 46 37Q50 70 15 76L-18 70Q3 59 -15 34Z','#a875bd','#190e24',3);
  shape('M-5 64Q23 70 41 53L20 69L1 71Z','#ebccff');
  for(let j=0;j<5;j++){
   c.save();c.translate((j%2)*13-7,-59+j*24);
   const edge=j===0?'#ad76ca':j===4?'#815093':'#4a2d60';
   shape('M-16 -10Q12 -19 36 0Q16 22 -16 12Q-7 1 -16 -10Z','#0c0813',edge,1.9);
   shape('M-11 -10Q12 -16 32 -1L15 -7L19 -4Z',j%2?'#20152d':'#352047');
   if((index+j)%3===0)shape('M6 12Q26 9 30 3L19 11Z','#c28ae6');
   c.restore();
  }
  // Glints from the original ink plate keep the articulated neck from
  // looking uniformly lit when it crosses the bright side of the moon.
  c.save();
  c.clip(new Path2D('M-21 -56Q8 -82 48 -70L45 37Q3 56 -16 46Z'));
  c.translate(11,-15);c.rotate(-1.38+.12*random());
  c.globalCompositeOperation='screen';c.globalAlpha=.45+.24*random();
  c.drawImage(image,1242+random()*13,268+random()*35,92,70,-67,-40,134,80);
  c.restore();
  for(let k=0;k<7;k++){
   const y=-68+random()*38;
   const l=46+random()*71;
   const high=y-18-random()*57;
   const tip=high+7+random()*20;
   c.lineWidth=.7+random()*1.5;c.strokeStyle=k===1?'#e0abff':'#8b60a4';
   c.beginPath();c.moveTo(-9,y);c.bezierCurveTo(l*.31,y-25,l*.38,high,l,tip);
   c.stroke();
  }
  for(let k=0;k<12;k++){
   const y=47+random()*22;
   c.strokeStyle=random()>.5?'#120a20':'#e1b4ff';c.lineWidth=random()*1.6;
   c.beginPath();c.moveTo(-6,y-9);c.quadraticCurveTo(9,y+7,22,y);c.stroke();
  }
  return tile;
 }
 const disc=moon(),head=crown(),tiles=Array.from({length:13},(_,i)=>scales(i));
 function face(t,p,a,size){
  g.save();g.translate(p.x,p.y);g.rotate(a);g.scale(size,size);
  g.translate(-883,-204);
  const wave=18*sin(2.8*t);
  function filament(path,width){
   const line=new Path2D(path);
   g.lineCap='round';g.strokeStyle='#a66cc2';g.lineWidth=width+1.3;g.stroke(line);
   g.strokeStyle='#130b19';g.lineWidth=width;g.stroke(line);
  }
  filament('M777 242C673 271 629 '+(178+wave)+' 725 158S841 20 999 '+(99+wave),4);
  filament('M772 246C680 237 707 '+(145+wave)+' 797 151S839 25 981 '+(92-wave),2.6);
  filament('M846 260C984 292 1167 '+(310+wave)+' 968 321S832 '+(408+wave)+' 835 399',3.6);
  for(let i=0;i<8;i++){
   const y=161+i*10,tip=1342-i*18;
   filament('M1063 '+y+'Q1183 '+(y-92+wave)+' '+tip+' '+(y-58+sin(i*.73+t*3)*56),2.2-i*.14);
  }
  g.drawImage(head,738,0);
  const glow=g.createRadialGradient(884,201,1,884,201,31);
  glow.addColorStop(0,'#ffd484');glow.addColorStop(.24,'#ff5a14bd');glow.addColorStop(1,'#ff350000');
  g.globalAlpha=.68+.22*sin(t*2);g.fillStyle=glow;g.fillRect(853,170,62,62);
  g.restore();
 }
 return t=>{
  const phase=t*tau/13;
  const travel=(phase-.50*sin(phase))*path.length/tau;
  const joints=[];
  for(let offset=100;offset<1750;){
   const s=travel-offset,p=at(s);
   const before=at(s-14),after=at(s+14);
   const a=atan2(before.y-after.y,before.x-after.x);
   const r=offset/1750,scale=(.81+.22*p.z)*(1-r**3)*(.94+.06*sin(12*r-4*phase));
   const bend=sin(14*r-4*phase)*Math.min(34,offset*.065);
   joints.push({x:p.x-sin(a)*bend,y:p.y+cos(a)*bend,z:p.z,a,scale});
   offset+=Math.max(6,30*scale);
  }
  const nose=at(travel),ahead=at(travel+85),neck=at(travel-129);
  const heading=atan2(neck.y-ahead.y,neck.x-ahead.x);
  for(const near of [false,true]){
   if(near)g.drawImage(disc,213,7,960,864);
   for(let i=joints.length-1;i>=0;i--){
    const j=joints[i];
    if((j.z>=0)!==near)continue;
    g.save();g.translate(j.x,j.y);g.rotate(i?atan2(j.y-joints[i-1].y,j.x-joints[i-1].x):j.a);g.scale(j.scale,j.scale);
    g.drawImage(tiles[i%tiles.length],-40,-167);g.restore();
   }
   if((nose.z>=0)===near)face(t,nose,heading+.05*sin(2*t),.56+.4*Math.max(0,nose.z));
  }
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
 // Recess the sky behind the loose end without touching the silhouette.
 function backdrop(){
  const bg=surface(W,H), b=bg.getContext('2d');
  b.drawImage(image,0,0);
  if(!rooftop){
   b.fillStyle='black';b.fillRect(0,0,W,H);
   // Keep the outer brushwork around the shoulder and the lower border.
   b.save();
   b.clip(new Path2D('M0 0H281L60 340L10 478L202 506L191 610L133 700L110 918L57 1024H0Z M257 1024L636 810L775 786L896 914L967 876L1060 846L1148 931L1384 839L1504 756L1536 771V1024Z'));
   b.drawImage(image,0,0);b.restore();
  }else{
   b.save();b.clip(new Path2D(silk));
   const haze=b.createLinearGradient(0,155,0,415);
   haze.addColorStop(0,'#57486e');haze.addColorStop(.5,'#605080');haze.addColorStop(1,'#9883b6');
   b.fillStyle=haze;b.fillRect(1550,150,630,270);
   b.globalAlpha=.32;b.drawImage(image,1010,373,368,212,1550,150,630,270);
   b.restore();
   const shade=b.createRadialGradient(2110,263,30,2110,263,343);
   shade.addColorStop(0,'#060412');shade.addColorStop(.38,'#09071aec');shade.addColorStop(.72,'#150e32a3');shade.addColorStop(1,'#0b071c00');
   b.fillStyle=shade;b.fillRect(1760,0,412,615);
  }
  return bg;
 }
 const silk='M1582 231Q1638 271 1680 209Q1732 173 1786 186L1760 197L1812 223Q1897 213 1921 258L1890 243Q1932 288 1982 259Q2092 198 2172 240V330Q2131 296 2087 285L2110 312L2055 321L2022 343L2058 373L2073 387Q2014 396 1976 388Q1889 424 1825 395L1764 358L1681 367L1597 322L1582 290Z';
 // Remove patches from the actual weave and carry their ink downwind.
 // Each fragment starts on the moving hem, not at a random screen point.
 function cloth(p,amplitude,phase,start,end){
  const {x,y,w,h,ink,shape}=p;
  const torn=surface(w,h),c=torn.getContext('2d');
  c.drawImage(ink,0,0);
  const pieces=[];
  const cell=rooftop?5:7;
  for(let row=0;row<h;row+=cell){
   const edge=end+.062*sin(row*.079)+.026*sin(row*.43)+.08*(rand()-.5);
   for(let col=Math.floor(w*start);col<w;col+=cell){
    const u=col/w;
    const tear=clamp((u-start)/(edge-start));
    if(rand()>tear**1.33)continue;
    c.clearRect(col,row,cell,cell);
    if(u>edge+.015||!c.isPointInPath(shape,x+col+cell/2,y+row+cell/2))continue;
    pieces.push({col,row,u,offset:rand(),light:rand(),spread:(rand()-.5)*117,
     speed:.32+.32*rand(),size:.45+rand()*.78,twist:rand()*tau});
   }
  }
  // Keep a few strands intact between the missing patches.
  c.globalCompositeOperation='destination-in';
  const fade=c.createLinearGradient(w*(end-.14),0,w*(end+.03),0);
  fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
  c.fillStyle=fade;c.fillRect(0,0,w,h);
  const step=rooftop?4:6;
  return (time,dy,pull)=>{
   const sway=u=>amplitude*u*(sin(7.2*u-3.3*time+phase)+.34*sin(14*u-4.7*time+phase))
    +dy*(1-u)+pull*u*u*(phase?34:-18);
   for(let i=0;i<w*(end+.04);i+=step){
    g.drawImage(torn,i,0,step,h,x+i,y+sway(i/w),step+.45,h);
   }
   // Project an accelerating spiral into the same vanishing point for
   // both tails. The last few flecks lose their color and then their light.
   const vx=sinkX,vy=(rooftop?262:561)+18*sin(.97*time);
   for(const f of pieces){
    const a=(f.offset+time*f.speed)%1;
    const d=a*(.47+.53*a), k=1-d;
    const sx=x+f.col,sy=y+f.row+sway(f.u);
    const arc=sin(d*Math.PI), turn=f.twist+time*1.7+5*d;
    const px=sx+(vx-sx)*d;
    const swell=arc*38*sin(time*1.9-d*5+phase);
    const py=vy+(sy-vy)*k*k+arc*k*(f.spread*(.9+pull*.36)+35*sin(turn))+swell;
    const size=cell*f.size*(1-.84*d);
    const shine=f.light>.83;
    const opacity=clamp(a*10)*k**.58;
    g.globalAlpha=opacity;
    if(f.light<.49){
     g.drawImage(ink,f.col,f.row,cell,cell,px,py,size*(1+d),size);
    }else{
     g.fillStyle=shine?'#ddaaff':f.light>.69?'#b467ff':'#7131d4';
     g.fillRect(px,py,size*(1+.42*d),size);
    }
    if(f.light<.70||d<.05)continue;
    const len=(vx-sx)*(.035+.14*d)*arc;
    g.globalAlpha=opacity*(shine ? .79 : .42);
    g.fillStyle=shine?'#ce92ff':'#984dff';
    const slope=((py-vy)*1.7+162*arc*cos(time*1.9-d*5+phase)*k)/Math.max(10,vx-px);
    g.beginPath();g.moveTo(px-len,py+len*slope);
    g.lineTo(px+size*.5,py);g.lineTo(px,py+size*.67);g.fill();
   }
   g.globalAlpha=1;
  };
 }
 function closeup(){
  const head=piece(50,190,715,355,'M56 482Q70 430 191 347L398 211Q414 193 473 219L657 261L744 292L763 309Q706 346 590 373L681 416L621 414L683 451L582 431L608 508L374 526L341 441L316 452L317 480L310 453L81 482Z');
  const body=piece(100,429,747,595,'M133 1024L142 933L201 837L164 839L210 755L162 774L173 744L262 579Q243 545 315 525Q384 425 475 436Q641 428 679 526L721 588L824 802L814 809L838 887L688 867L582 946L457 986L446 1024Z');
  const arm=piece(113,492,410,532,'M123 1024L145 926L200 838L167 845L209 755L162 774L170 747L262 574Q271 517 410 500L493 533L521 692L459 775L393 886L271 1024Z');
  const sword=piece(661,332,140,246,'M663 553L689 512Q644 476 706 472L758 342Q774 330 795 355L747 487Q798 537 744 533L736 567Z');
  const upper=cloth(piece(502,455,1020,295,'M503 493Q587 454 663 506L754 569L798 580Q1001 509 1100 574C1205 579 1306 421 1503 521Q1425 457 1333 549L1453 580L1392 579Q1506 606 1515 719L1459 655L1409 634L1330 590L1234 640L1314 628L1240 681L1278 727L1129 663L1017 635L915 626L886 658L738 639L596 552Z'),25,0,.405,.69);
  const lower=cloth(piece(650,586,663,340,'M658 595Q793 638 904 665Q1093 742 1200 771L1144 776L1284 831L1251 825L1293 912L1220 850L1189 799L1131 796L1091 833L991 818L950 849L833 773L773 701Z'),30,1.2,.36,.66);
  return (t,pull)=>{
   const a=t*tau/5.6, tilt=sin(a), rise=4*cos(a+.38), roll=sin(a-.52);
   g.save();g.translate(4*tilt,rise);
   paint(sword,680,566,.017*roll);
   paint(head,403,462,.013*roll,-5*roll,3*cos(2*a-.4));
   paint(body,394,880,.012*tilt);
   paint(arm,397,565,-.019*roll,4*tilt,4*sin(a));
   lower(t,-rise,pull);upper(t,-rise*.55,pull);g.restore();
  };
 }
 function banner(){
  const scarf=cloth(piece(1560,160,612,265,silk),17,0,.17,.53);
  return (t,pull)=>scarf(t,0,pull);
 }
 let bg,actor,dragon,last=-1,wind=-5,flight=0;
 const gust=()=>{if(last-wind>1.5)wind=last};
 image.parentElement.addEventListener('pointerenter',gust);
 image.parentElement.addEventListener('pointerdown',gust);
 return t=>{
  if(!image.naturalWidth||!image.complete||t-last<1/35)return;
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
  if(last>=0&&t-last<.5)flight+=t-last;
  last=t;
  const crop=Math.max(0,W-H*box.width/box.height);
  sinkX=rooftop?W-26-crop*(mobile.matches ? .1 : .5):1490;
  const pull=.32+.28*sin(t*1.5)+Math.exp(-1.6*(t-wind))*sin(3*(t-wind));
  g.drawImage(bg,0,0);
  if(dragon)dragon(flight);
  actor(t,pull);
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

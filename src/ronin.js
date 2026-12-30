// Draw only the scarf over the original rooftop portrait. The close-up
// has separate ink layers for the hat, sword and shoulder.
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
 // Recess the sky behind the loose end without touching the silhouette.
 function backdrop(){
  const bg=surface(W,H), b=bg.getContext('2d');
  b.drawImage(image,0,0);
  if(!rooftop){
   b.fillStyle='black';b.fillRect(0,0,W,H);
   // Keep the outer brushwork around the shoulder and the lower border.
   b.save();
   b.clip(new Path2D('M0 330H60L60 340L10 478L202 506L191 610L133 700L110 918L57 1024H0Z M257 1024L636 810L775 786L896 914L967 876L1060 846L1148 931L1384 839L1504 756L1536 771V1024Z'));
   b.drawImage(image,0,0);b.restore();
  }else{
   const clouds=surface(W,H), sky=clouds.getContext('2d');
   const haze=b.createLinearGradient(0,155,0,415);
   haze.addColorStop(0,'#57486e');haze.addColorStop(.5,'#605080');haze.addColorStop(1,'#9883b6');
   sky.fillStyle=haze;sky.fillRect(1500,95,695,380);
   sky.globalAlpha=.38;sky.drawImage(image,936,366,441,211,1500,95,695,380);
   sky.globalAlpha=1;sky.globalCompositeOperation='destination-in';
   sky.filter='blur(13px)';
   sky.fill(new Path2D('M1580 227L1650 208L1710 168L1810 166L1941 200L1985 228L2122 183L2229 192V422L1840 438L1655 382L1606 344Z'));
   b.drawImage(clouds,0,0);
   const shade=b.createRadialGradient(2110,263,30,2110,263,343);
   shade.addColorStop(0,'#060412');shade.addColorStop(.38,'#09071aec');shade.addColorStop(.72,'#150e32a3');shade.addColorStop(1,'#0b071c00');
   b.fillStyle=shade;b.fillRect(1760,0,412,615);
  }
  return bg;
 }
 const silk='M1582 231Q1638 271 1680 209Q1732 173 1786 186L1760 197L1812 223Q1897 213 1921 258L1890 243Q1932 288 1982 259Q2092 198 2172 240V330Q2131 296 2087 285L2110 312L2055 321L2022 343L2058 373L2073 387Q2014 396 1976 388Q1889 424 1825 395L1764 358L1681 367L1597 322L1582 290Z';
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
  const scale=rooftop ? 1 : .96;
  const pointTest=surface(1,1).getContext('2d');
  const mask=surface(w,h).getContext('2d',{willReadFrequently:true});
  mask.translate(-x,-y);mask.fill(shape);
  const pixels=mask.getImageData(0,0,w,h).data;
  // Precompute an irregular release order. No pixels are removed at rest.
  const pieces=[];
  for(let row=0;row<h;row+=cell){
   const start=root+.055*sin(row*.072)+.023*sin(row*.37);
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
   const local=(px-x)/scale,i=Math.floor(local/step);
   if(i<0||i>=strips)return false;
   const qy=y+h/2+(py-y-h/2-lift[i])/fold[i];
   pointTest.lineWidth=tolerance*2;
   return pointTest.isPointInPath(shape,x+local,qy)||pointTest.isPointInStroke(shape,x+local,qy);
  });
  function fray(){
   c.globalCompositeOperation='copy';
   c.drawImage(ink,0,0);
   c.globalCompositeOperation='destination-out';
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
    const sx=x+f.col*scale,sy=y+lift[f.i]+h*.5+(f.row-h*.5)*fold[f.i];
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
  return (time,dy,pull)=>{
   const active=elapsed<duration;
   if(active)fray();
   const gust=.85+.18*sin(1.7*time)+.28*pull;
   for(let i=0;i<=strips;i++){
    const u=i/strips, a=7.2*u-3.64*time+phase;
    const wave=sin(a)+.34*sin(13*u-5.2*time+phase)+.24*cos(4*u-1.9*time);
    lift[i]=dy*(1-u)+amplitude*u*gust*wave;
    fold[i]=1+u*(.095*cos(a)+.05*sin(11*u-4*time));
   }
   g.save();g.translate(x,y+h/2);g.scale(scale,1);
   const material=active?sheet:ink;
   // Match the tangent at the boundary of neighboring strips. This avoids
   // stair steps along the fabric edge on the steep side of each ripple.
   for(let i=0;i<strips;i++){
    const col=i*step,width=Math.min(step,w-col);
    g.save();g.transform(1,(lift[i+1]-lift[i])/width,0,fold[i],col,lift[i]);
    g.drawImage(material,col,0,width,h,0,-h/2,width+1.05,h);g.restore();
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
  const upper=cloth(piece(502,455,1020,295,'M503 493Q587 454 663 506L754 569L798 580Q1001 509 1100 574C1205 579 1306 421 1503 521Q1425 457 1333 549L1453 580L1392 579Q1506 606 1515 719L1459 655L1409 634L1330 590L1234 640L1314 628L1240 681L1278 727L1129 663L1017 635L915 626L886 658L738 639L596 552Z'),43,0,.205);
  const lower=cloth(piece(650,586,663,340,'M658 595Q793 638 904 665Q1093 742 1200 771L1144 776L1284 831L1251 825L1293 912L1220 850L1189 799L1131 796L1091 833L991 818L950 849L833 773L773 701Z'),46,1.2,.095);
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
  const scarf=cloth(piece(1560,160,612,265,silk),32,0,.055);
  return (t,pull)=>scarf(t,0,pull);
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
  const dt=last>=0&&t-last<.5?t-last:0;
  flight+=dt;
  elapsed+=dt;
  last=t;
  const crop=Math.max(0,W-H*box.width/box.height);
  sinkX=rooftop?W-26-crop*(mobile.matches ? .1 : .5):1490;
  const pull=.32+.28*sin(flight*1.5)+Math.exp(-1.6*(flight-wind))*sin(3*(flight-wind));
  g.drawImage(bg,0,0);
  if(dragon)dragon(flight);
  actor(flight,pull);
 };
}

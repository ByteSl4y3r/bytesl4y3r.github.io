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

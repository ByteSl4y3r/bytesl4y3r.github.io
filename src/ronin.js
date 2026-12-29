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

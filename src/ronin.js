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

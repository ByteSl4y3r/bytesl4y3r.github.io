// Both scenes use the original print as a texture atlas. The roof and
// landscape are camera layers, independent of the walker and his clothing.
function makeRonin(image, rooftop){
 const W=rooftop?2172:1536, H=rooftop?724:1024;
 const screen=document.createElement('canvas');
 screen.setAttribute('aria-hidden','true');
 screen.className=rooftop?'rooftop':'moving-ronin';
 const g=screen.getContext('2d');
 const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
 const clamp=x=>Math.max(0,Math.min(1,x));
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
  return {ink,x,y,w,h,shape:new Path2D(path)};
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
   const sky=surface(W,H), a=sky.getContext('2d');
   // Backlit cloud banks recede behind the figure in three planes.
   a.drawImage(image,0,0);
   a.save();a.translate(2806,-116);a.scale(-1,1);
   a.drawImage(image,505,208,950,509,450,236,990,510);a.restore();
   a.save();a.translate(2915,0);a.scale(-1,1);
   a.drawImage(image,910,390,459,201,750,330,955,314);a.restore();
   const tone=a.createLinearGradient(0,145,0,580);
   tone.addColorStop(0,'#38304f');tone.addColorStop(.47,'#9483bce0');tone.addColorStop(1,'#cab0ff33');
   a.fillStyle=tone;a.fillRect(1280,80,910,571);
   a.globalCompositeOperation='destination-in';
   a.filter='blur(16px)';a.fillStyle='#fff';
   a.fill(new Path2D('M1364 210L1482 122L1740 102L1774 148L1912 188L1990 237L2172 179L2220 160V367L2110 344L2100 433L1891 478L1856 572L1420 698L1306 641L1314 480Z'));
   b.save();
   b.clip(new Path2D('M0 0H2172V447Q1840 551 1380 596L0 700Z'));
   b.drawImage(sky,0,0);b.restore();
  }
  return bg;
 }
 // Each strand has a fixed collar, a travelling bending wave and a
 // frayed edge. Break the weave into individual squares at that edge.
 function cloth(p,split,amplitude,phase){
  const {x,y,w,h,ink}=p;
  const tile=rooftop?8:10, start=Math.floor(w*split/tile)*tile;
  const flecks=[];
  const c=ink.getContext('2d');
  for(let i=start;i<w;i+=tile)for(let j=0;j<h;j+=tile){
   if(!c.isPointInPath(p.shape,i+3,j+3))continue;
   const f=(i-start)/(w-start);
   if(rand()>.04+.96*f**1.4)continue;
   c.clearRect(i,j,tile,tile);
   flecks.push({i,j,f,life:rand(),speed:.35+.44*rand(),drift:rand()-.52,
    light:rand(),color:rand()>.6?"#7f42ad":"#542871"});
  }
  const step=rooftop?5:7;
  return (time,dy)=>{
   const wave=u=>dy*(1-u)+amplitude*u*(sin(7.2*u-4.1*time+phase)+.34*sin(14*u-5.2*time+phase));
   for(let i=0;i<w;i+=step){
    const width=Math.min(step,w-i);
    g.drawImage(ink,i,0,width,h,x+i,y+wave(i/w),width+.52,h);
   }
   for(const v of flecks){
    const a=(v.life+time*v.speed)%1, travel=a*a;
    const X=x+v.i+travel*(rooftop?182:282)*(.72+v.light);
    const Y=y+v.j+wave(v.i/w)+travel*(v.drift*210-53)+a*10*sin(9*a+v.i);
    const size=tile*(1.02-.68*travel);
    g.globalAlpha=1-travel;
    g.fillStyle=a<.27?v.color:v.light>.92?'#f7d5ff':v.light>.68?'#c085ff':v.light>.36?'#9b44ed':'#602894';
    g.fillRect(X,Y,size,size);
    if(a>.45&&v.light>.935)g.fillRect(X-2.1*size,Y,size*1.5,1.5);
   }
   g.globalAlpha=1;
  };
 }
 function closeup(){
  const head=piece(50,190,715,355,'M56 482Q70 430 191 347L398 211Q414 193 473 219L657 261L744 292L763 309Q706 346 590 373L681 416L621 414L683 451L582 431L608 508L374 526L341 441L316 452L317 480L310 453L81 482Z');
  const body=piece(100,429,747,595,'M133 1024L142 933L201 837L164 839L210 755L162 774L173 744L262 579Q243 545 315 525Q384 425 475 436Q641 428 679 526L721 588L824 802L814 809L838 887L688 867L582 946L457 986L446 1024Z');
  const arm=piece(113,492,410,532,'M123 1024L145 926L200 838L167 845L209 755L162 774L170 747L262 574Q271 517 410 500L493 533L521 692L459 775L393 886L271 1024Z');
  const sword=piece(661,332,140,246,'M663 553L689 512Q644 476 706 472L758 342Q774 330 795 355L747 487Q798 537 744 533L736 567Z');
  const upper=cloth(piece(502,455,1020,295,'M503 493Q587 454 663 506L754 569L798 580Q1001 509 1100 574C1205 579 1306 421 1503 521Q1425 457 1333 549L1453 580L1392 579Q1506 606 1515 719L1459 655L1409 634L1330 590L1234 640L1314 628L1240 681L1278 727L1129 663L1017 635L915 626L886 658L738 639L596 552Z'),.54,30,0);
  const lower=cloth(piece(650,586,663,340,'M658 595Q793 638 904 665Q1093 742 1200 771L1144 776L1284 831L1251 825L1293 912L1220 850L1189 799L1131 796L1091 833L991 818L950 849L833 773L773 701Z'),.40,39,1.2);
  return (t,a)=>{
   const tilt=sin(a), rise=9*cos(2*a+.38), roll=sin(a-.52);
   g.save();g.translate(10*tilt,rise);
   paint(sword,680,566,.05*roll);
   paint(head,403,462,.029*roll,-5*roll,3*cos(2*a-.4));
   paint(body,394,880,.012*tilt);
   paint(arm,397,565,-.041*roll,4*tilt,4*sin(a));
   lower(t,-rise);upper(t,-rise*.55);g.restore();
  };
 }
 // Stabilize the capstones against the planted foot. Project a repeating
 // strip along the curved ridge, fading into the distant part of the roof.
 function ridge(){
  const tile=surface(384,144), c=tile.getContext('2d');
  for(let i=0;i<384;i++){
   const x=1690+i;
   const y=555-.164*i-.000146*i*i;
   c.drawImage(image,x,y+1,1,144,i,0,1,144);
  }
  c.fillStyle='#ab97c6';c.fillRect(0,0,384,2);
  c.fillStyle='#342b48';c.fillRect(0,2,384,2);
  c.globalCompositeOperation='destination-in';
  const fade=c.createLinearGradient(0,24,0,65);
  fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
  c.fillStyle=fade;c.fillRect(0,0,384,144);
  const loop=surface(768,144),l=loop.getContext('2d');
  l.drawImage(tile,0,0);l.drawImage(tile,384,0);
  const curve=[[837,637],[1050,626],[1250,607],[1390,592],[1520,578],[1670,557],[1800,535],[1935,508],[2060,479],[2172,446]];
  return distance=>{
   for(let n=1;n<curve.length;n++){
    const [x,y]=curve[n-1], [right,end]=curve[n], length=right-x;
    g.save();g.transform(1,(end-y)/length,0,1,x,y);
    g.globalAlpha=clamp((x-810)/390);
    g.drawImage(loop,((x-distance)%384+384)%384,0,length,144,0,0,length+.4,144);
    g.restore();
   }
  };
 }
 function walk(){
  const floor=ridge();
  const hat=piece(1395,115,306,172,'M1400 268Q1416 229 1497 152L1593 150L1656 140L1687 125L1632 167L1668 163L1581 201L1618 216L1564 210L1568 262L1504 270L1485 232Z');
  const body=piece(1423,218,343,305,'M1485 262L1547 225L1589 227L1602 328L1626 368L1673 382L1653 384L1754 402L1721 414L1738 434L1661 431L1618 477L1520 497L1466 487L1482 396L1430 367L1434 352L1487 371L1492 305Z');
  const coat=piece(1500,388,351,151,'M1514 394L1628 416L1733 448L1799 460L1816 478L1848 515L1752 498L1766 526L1694 510L1678 522L1612 506L1588 518L1513 470Z');
  const skirt=piece(1425,381,113,119,'M1484 389L1532 390L1521 489L1429 484Z');
  const pants=piece(1410,395,193,165,'M1478 402L1558 428L1546 472L1515 527L1483 534L1444 531L1422 511L1432 493Z');
  const shin=piece(1413,517,80,73,'M1439 523L1485 532L1450 584L1416 577Z');
  const shoe=piece(1376,562,89,36,'M1381 582Q1393 586 1423 568L1454 571L1455 585L1387 595Z');
  const scarf=cloth(piece(1558,175,614,239,'M1560 236Q1623 268 1675 219L1730 187L1781 183L1764 202L1812 225L1882 227L1916 251L1903 241L1944 281L2037 241L2098 230L2172 242V326L2080 283L2030 334L2059 390L1993 388L1856 404L1774 359L1671 360L1609 333Z'),.28,24,0);
  // Footfall follows the slope of the ridge. During stance, the boot
  // travels with the tiles. In swing, lift the heel and bend the knee.
  function leg(phase,x,lift,near){
   const swing=clamp((phase-.55)/.45);
   const track=phase<.55?phase/.55:.5+.5*cos(Math.PI*swing);
   const ankleX=x-93+186*track;
   const sole=585-.129*(ankleX-1500)-31*sin(Math.PI*swing);
   const hipX=x+(near?-12:12), hipY=394+lift;
   const dx=ankleX-hipX,dy=sole-14-hipY;
   const d=Math.hypot(dx,dy), bend=Math.sqrt(Math.max(0,96**2-d*d*.25));
   const kneeX=hipX+dx*.5-bend*dy/d,kneeY=hipY+dy*.5+bend*dx/d;
   const thigh=Math.atan2(hipX-kneeX,kneeY-hipY);
   const calf=Math.atan2(kneeX-ankleX,sole-14-kneeY);
   g.save();g.strokeStyle=near?'#201c2a':'#100e17';g.lineCap='round';
   g.lineWidth=34;g.beginPath();g.moveTo(hipX,hipY);g.lineTo(kneeX,kneeY);g.lineTo(ankleX,sole-15);g.stroke();
   g.translate(ankleX,sole-14);g.rotate(calf-.48);
   g.scale(.97,Math.hypot(kneeX-ankleX,kneeY-sole+14)/53);
   paint(shin,0,0,0,-1435,-572);g.restore();
   paint(shoe,1435,575,-.36*sin(tau*swing)*sin(Math.PI*swing),ankleX-1435,sole-589);
   g.save();g.translate(hipX,hipY);g.rotate(thigh-.42);
   g.scale(.97,Math.hypot(kneeX-hipX,kneeY-hipY)/126);
   paint(pants,0,0,0,-1517,-402);g.restore();
   if(near)paint(skirt,1506,398,(thigh-.42)*.55,hipX-1506,lift);
  }
  return (t,a)=>{
   const x=1524+38*cos(.46*t), dx=x-1524;
   const lift=7.5*cos(a*2-.56)-.129*dx;
   const phase=(a/tau)%1;
   floor(186*a/(.55*tau)+dx);
   leg((phase+.5)%1,x,lift,false);
   paint(coat,1524,405,.054*sin(4*t),dx,lift);
   leg(phase,x,lift,true);
   paint(hat,1515,255,.026*sin(a+.7),dx+3*sin(a),lift+2*sin(2*a));
   g.save();g.translate(dx,0);scarf(t,lift);g.restore();
   paint(body,1526,397,.022*sin(a),dx,lift);
  };
 }
 let bg,actor,last=-1;
 return t=>{
  if(!image.naturalWidth||!image.complete||t-last<1/35)return;
  const box=(bg?screen:image).getBoundingClientRect();
  if(!box.width||box.bottom<0||box.top>innerHeight)return;
  if(!bg){
   bg=backdrop();actor=rooftop?walk():closeup();
   // Limit the frame buffer on small displays while retaining detail on HiDPI.
   const scale=rooftop?1:Math.min(1,Math.max(.5,box.width*2/W));
   screen.width=Math.round(W*scale);screen.height=Math.round(H*scale);
   g.scale(screen.width/W,screen.height/H);
   image.after(screen);image.classList.add('animated-source');
  }
  last=t;
  g.drawImage(bg,0,0);
  actor(t,t*tau/1.82);
 };
}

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

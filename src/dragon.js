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

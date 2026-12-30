// Project a winding flight path through the lunar plane. Coordinates are
// in the homepage print's 1536 x 1024 space. Positive z is nearer the viewer.
function makeDragon(g,image,surface,random){
 const tau=2*Math.PI, {sin,cos,atan2,hypot}=Math;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const mix=(a,b,u)=>a+(b-a)*u;
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 // A periodic cubic B-spline keeps velocity AND curvature continuous
 // through both banks. The depth coordinate controls the apparent size.
 const controls=[
  [915,190,1],[690,136,1.07],[461,90,.78],[210,138,.48],
  [99,375,.02],[177,597,-.57],[527,675,-1],[915,625,-1],
  [1158,562,-.57],[1318,418,-.06],[1264,174,.51],[1102,162,.90]
 ];
 const spine=[];
 const point=i=>controls[(i+controls.length)%controls.length];
 for(let i=0;i<controls.length;i++){
  const a=point(i-1), b=point(i), c=point(i+1), d=point(i+2);
  for(let n=0;n<120;n++){
   const u=n/120,v=1-u;
   spine.push(b.map((p,k)=>(a[k]*v**3+p*(4-6*u*u+3*u**3)+
    c[k]*(4-6*v*v+3*v**3)+d[k]*u**3)/6));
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
 // A staggered pair of scale rows. Irregular crescent edges, ink hatching
 // and reflected light along the belly follow the same spine as the crest.
 function scales(){
  const tile=surface(112,164),c=tile.getContext('2d');
  c.translate(30,82);c.lineJoin='round';
  function ink(path,color,line,width){
   const p=new Path2D(path);
   c.fillStyle=color;c.fill(p);
   if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  }
  const violet=['#382347','#21132e','#10081d','#0d0716','#160d24','#221331','#472554'];
  for(let row=0;row<7;row++){
   c.save();c.translate((row%2)*14-4,-57+row*17);
   const end=30+random()*9,curve=4+random()*7;
   const edge=row<2?'#9c74be':row>4?'#b181cb':'#684478';
   ink('M-13 -8Q4 -15 '+end+' -2Q'+(end-curve)+' 14 6 11L-9 10Z',violet[row],edge,1.6);
   ink('M-10 -5Q10 -12 31 -2Q5 0 -4 8Z','#080510');
   ink('M3 10Q21 10 32 0Q20 13 8 12Z',random()>.5?'#b88eda':'#85609a');
   for(let n=0;n<5;n++){
    const x=random()*24-6;
    c.strokeStyle=random()<.25?'#bf8cd880':'#120e1e';
    c.lineWidth=.6+random()*.8;
    c.beginPath();c.moveTo(x,-8);c.quadraticCurveTo(x+5,-2,x+4,random()*11);c.stroke();
   }
   c.restore();
  }
  // Borrow fine brushwork from the curved section of the original neck.
  c.save();
  c.clip(new Path2D('M-8 -57C20 -82 49 -42 37 -27Q68 10 18 35L-5 34Z'));
  c.rotate(-1.48+.2*random());
  c.globalCompositeOperation='screen';c.globalAlpha=.52+.23*random();
  c.drawImage(image,1240+random()*12,272+random()*28,96,74,-59,-60,112,82);
  c.restore();
  return tile;
 }
 const disc=moon(),head=crown(),tiles=Array.from({length:17},scales);
 const rim=surface(620,560), sky=rim.getContext('2d');
 sky.translate(310,280);sky.scale(1,.89);
 const glow=sky.createRadialGradient(0,0,236,0,0,310);
 glow.addColorStop(0,'#c690ff46');glow.addColorStop(.3,'#7e3ccc25');glow.addColorStop(1,'#53189300');
 sky.fillStyle=glow;sky.fillRect(-310,-316,620,632);
 const feather=sky.createLinearGradient(0,-262,0,-230);
 feather.addColorStop(0,'#0000');feather.addColorStop(1,'#000');
 sky.globalCompositeOperation='destination-in';
 sky.fillStyle=feather;sky.fillRect(-310,-316,620,632);
 const fins=Array.from({length:94},(_,i)=>({
  length:2+random()*4, height:(i%3===0 ? .85 : .36)+random()*.63,
  light:random(), drift:random()*tau
 }));
 // Every point on the skin is measured along a normal to the moving
 // spine. The underside, scales and mane stay connected on sharp turns.
 function body(joints,near,t){
  const end=joints.length-1;
  // The tail can cross the depth plane twice. Draw each run separately.
  for(let a=0;a<=end;){
   if(joints[a].near!==near){a++;continue}
   let b=a;
   while(b<end&&joints[b+1].near===near)b++;
   const lo=Math.max(0,a-1),hi=Math.min(joints.length-1,b+1);
   function band(left,right,fill){
    g.beginPath();
    for(let i=lo;i<=hi;i++){
     const j=joints[i];g.lineTo(j.x+j.nx*left,j.y+j.ny*left);
    }
    for(let i=hi;i>=lo;i--){
     const j=joints[i];g.lineTo(j.x+j.nx*right,j.y+j.ny*right);
    }
    g.closePath();g.fillStyle=fill;g.fill();
   }
   band(-1,1,'#0a0712');
   band(.40,.98,near?'#57316a':'#462859');
   band(.72,.94,near?'#be8bdb':'#81569d');
   band(.89,.92,'#eed3ff');
   band(-.99,-.89,'#a374c2');
   g.beginPath();
   for(let i=lo;i<hi;i++){
    const j=joints[i],k=joints[i+1];
    g.moveTo(j.x+j.nx*.26,j.y+j.ny*.26);
    g.quadraticCurveTo(k.x+k.nx*.68,k.y+k.ny*.68,j.x+j.nx,j.y+j.ny);
   }
   g.lineWidth=2.6;g.strokeStyle='#130c22';g.stroke();
   // Clip the overlaps on the inner bend, where the scales bunch up.
   g.save();
   g.beginPath();
   for(let i=lo;i<=hi;i++){
    const j=joints[i];g.lineTo(j.x-j.nx*.94,j.y-j.ny*.94);
   }
   for(let i=hi;i>=lo;i--){
    const j=joints[i];g.lineTo(j.x+j.nx*.74,j.y+j.ny*.74);
   }
   g.closePath();g.clip();
   for(let i=b;i>=a;i--){
    const j=joints[i],k=joints[Math.min(i+1,joints.length-1)];
    const along=Math.max(j.r/78,hypot(k.x-j.x,k.y-j.y)/25);
    g.save();g.translate(j.x,j.y);g.rotate(j.angle);g.scale(along,j.r/78);
    g.drawImage(tiles[i%tiles.length],-30,-89);g.restore();
   }
   g.restore();
   // Sweep ink plumes along the back. Each tip trails several joints
   // behind its root, and the longest strands curl around the tail.
   for(let i=b;i>=a;i--){
    const j=joints[i],f=fins[i];
    const r=i/(joints.length-1),w=sin(2.6*t-14*r+f.drift);
    const height=f.height*(.49+.14*w+.37*cos(8*r-t*1.4)**2);
    const curl=r>.77?(r-.77)*5:0;
    const length=Math.max(2,Math.round(f.length+curl*6));
    const k=joints[Math.min(i+Math.round(length*.46),joints.length-1)];
    const l=joints[Math.min(i+length,joints.length-1)];
    const mx=k.x-k.nx*(1.1+height),my=k.y-k.ny*(1.1+height);
    const extra=Math.max(0,length+i-joints.length+1)*2;
    const tx=l.x-l.nx*(1+height*.62)+cos(l.angle)*extra+j.nx*curl*w;
    const ty=l.y-l.ny*(1+height*.62)+sin(l.angle)*extra+j.ny*curl*w;
    const x=j.x-j.nx*.66,y=j.y-j.ny*.66;
    g.beginPath();g.moveTo(x,y);
    g.quadraticCurveTo(mx,my,tx,ty);
    g.quadraticCurveTo(mx+k.nx*.53,my+k.ny*.53,x+j.nx*.2,y+j.ny*.2);
    g.fillStyle=f.light>.67?'#281335':'#0c0716';g.fill();
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,tx,ty);
    g.lineWidth=.6+1.6*f.light;g.strokeStyle=f.light>.67?'#e4b7ff':'#875698';g.stroke();
    if(f.light>.3){
     g.beginPath();g.moveTo(x-j.nx*.09,y-j.ny*.09);
     g.quadraticCurveTo(mx-k.nx*.16,my-k.ny*.16,tx+cos(l.angle)*9,ty+sin(l.angle)*9);
     g.strokeStyle='#bf83f484';g.lineWidth=1.2;g.stroke();
     g.beginPath();g.moveTo(x+j.nx*.18,y+j.ny*.18);
     g.quadraticCurveTo(mx+k.nx*.28,my+k.ny*.28,tx,ty);
     g.strokeStyle='#9c64d2bb';g.lineWidth=2.4;g.stroke();
    }
    if(i%2===0){
     g.beginPath();g.moveTo(x+j.nx*.15,y+j.ny*.15);
     g.quadraticCurveTo(mx+k.nx*.17,my+k.ny*.17,tx,ty);
     g.strokeStyle='#a169d588';g.lineWidth=1.1;g.stroke();
    }
   }
   if(b===end)tail(joints,t);
   a=b+1;
  }
 }
 // A brush-like tuft follows the tail, with its own slower wake.
 function tail(joints,t){
  const tip=joints.at(-1),root=joints.at(-10);
  g.save();g.translate(root.x,root.y);
  g.rotate(atan2(tip.y-root.y,tip.x-root.x));
  const length=hypot(tip.y-root.y,tip.x-root.x);
  g.scale(length/109,.67);
  for(let k=-3;k<=3;k++){
   const bend=sin(2.7*t+k*.49);
   const x=169-12*Math.abs(k)+17*cos(k*3),y=k*9+26*bend;
   const bow=12*k-27*bend,mid=y*.4+19*sin(t*2.1+k);
   g.beginPath();g.moveTo(0,k*2);
   g.bezierCurveTo(58,bow,84,mid,x,y);
   g.bezierCurveTo(87,mid+6,52,bow+15,0,k*2+2);
   g.fillStyle='#1d0e2d';g.fill();
   g.strokeStyle=k%2===0?'#b47ee1':'#6a418c';g.lineWidth=1.1;g.stroke();
  }
  g.restore();
 }
 function face(t,p,a,sx,sy){
  g.save();g.translate(p.x,p.y);g.rotate(a);g.scale(sx,sy);
  g.translate(-883,-204);
  const wave=17*sin(2.3*t);
  function filament(path,width){
   const line=new Path2D(path);
   g.lineCap='round';g.strokeStyle='#a66cc2';g.lineWidth=width+1.3;g.stroke(line);
   g.strokeStyle='#130b19';g.lineWidth=width;g.stroke(line);
  }
  filament('M777 242C673 271 629 '+(178+wave)+' 725 158S841 20 999 '+(99+wave),4);
  filament('M772 246C680 237 707 '+(145+wave)+' 797 151S839 25 981 '+(92-wave),2.6);
  filament('M846 260C984 292 1167 '+(310+wave)+' 968 321S832 '+(408+wave)+' 835 399',3.6);
  g.drawImage(head,738,0);
  // Tapered silver guard hairs link the cheek to the moving mane.
  for(let n=0;n<8;n++){
   const y=214+n*6, e=1110+n*13, h=sin(t*3-n*.7)*18;
   g.beginPath();g.moveTo(944,y);
   g.bezierCurveTo(1016,y-3,1060,y-70+h,e,y-32+h);
   g.bezierCurveTo(1060,y-64+h,1015,y+2,944,y);
   g.fillStyle=n%3===0?'#c58cea':'#623986';g.fill();
  }
  const eye=g.createRadialGradient(884,201,1,884,201,31);
  eye.addColorStop(0,'#ffd484');eye.addColorStop(.24,'#ff5a14bd');eye.addColorStop(1,'#ff350000');
  g.globalAlpha=.68+.22*sin(t*2);g.fillStyle=eye;g.fillRect(853,170,62,62);
  g.globalAlpha=.76+.18*sin(t*2);
  g.fillStyle='#ff9635';g.fill(new Path2D('M871 207Q881 194 902 193Q889 209 871 207'));
  g.fillStyle='#fff2ba';g.fill(new Path2D('M872 205L885 200L909 193L887 204Z'));
  g.fillStyle='#45121a';g.fill(new Path2D('M883 198L886 197L885 206Z'));
  g.restore();
 }
 // Follow the crest as the dragon banks. The roots are attached to the
 // cheek, while the free ends trail the spine instead of the skull.
 function mane(joints,t){
  for(let i=0;i<15;i++){
   const root=joints[0],mid=joints[4],bend=joints[6],tip=joints[8+i%5];
   const side=i<8?-1:1,h=side*(.49+.06*(i%8));
   const lag=sin(t*2.6-.51*i);
   const x=root.x+root.nx*h,y=root.y+root.ny*h;
   const end=side*(1.1+.21*lag+.08*(i%6));
   const u=h*1.58,v=h*(1.7+.28*lag);
   const tx=tip.x+tip.nx*end,ty=tip.y+tip.ny*end;
   g.beginPath();g.moveTo(x,y);
   g.bezierCurveTo(mid.x+mid.nx*u,mid.y+mid.ny*u,bend.x+bend.nx*v,bend.y+bend.ny*v,tx,ty);
   g.bezierCurveTo(bend.x+bend.nx*(v+.015),bend.y+bend.ny*(v+.015),
    mid.x+mid.nx*(u+.12),mid.y+mid.ny*(u+.12),x,y);
   g.fillStyle=i%4===1?'#c99cea':'#452456';g.fill();
   g.strokeStyle=i%4===2?'#cd9ce9bb':'#9668bf88';g.lineWidth=.87;g.stroke();
  }
 }
 return t=>{
  const phase=t*tau/14;
  // Glide across the front and pick up speed on the hidden side.
  const travel=(phase-.32*sin(phase)+.025*sin(phase*2))*path.length/tau;
  const nose=at(travel),ahead=at(travel+145),behind=at(travel-100);
  // A small amount of lead lets the nose round the bend before the
  // shoulder. Shorten the horns smoothly as the head turns in depth.
  const facing=atan2(behind.y-ahead.y,behind.x-ahead.x);
  const turn=smooth((765-nose.x)/362)*smooth((405-nose.y)/196);
  const bank=smooth((nose.x-1015)/250);
  let heading=facing-(.19+.10*turn)*sin(facing)+.026*sin(1.79*t);
  const size=.63+.39*smooth((nose.z+.12)/1.12);
  const sx=size*(1-.27*turn-.19*bank),sy=size*(1-.23*turn-.10*bank);
  nose.y+=5.8*sin(1.42*t);
  // Keep the horn tips within the upper arc. Ease the pitch before
  // reaching the edge instead of clipping or abruptly scaling the head.
  if(nose.y<270){
   const length=hypot(369*sx,184*sy);
   const limit=atan2(184*sy,369*sx)-Math.asin(clamp((nose.y+18)/length));
   const correction=limit-heading;
   heading+=.5*smooth((270-nose.y)/85)*(correction+hypot(correction,.053));
  }
  heading+=.31*bank*smooth((466-nose.y)/191);
  const joints=[],count=fins.length;
  for(let i=0;i<count;i++){
   const u=i/(count-1),r=u*(1.36-.36*u);
   const dist=53+1640*r,s=travel-dist,p=at(s);
   const before=at(s-22),after=at(s+22);
   const a=atan2(before.y-after.y,before.x-after.x);
   const wave=sin(11.7*r-3*phase)+.19*sin(21*r-5*phase);
   const bend=wave*(9+25*sin(Math.PI*r))+r**4*40*cos(13*r-3*phase);
   const profile=(.66+.39*sin(Math.PI*Math.min(1,r*1.55+.08)))*(1-r**3);
   const radius=76*profile*(.78+.22*p.z)*(1+.027*sin(9*r-3*phase));
   // Blend the first few vertebrae from the skull's tangent onto the
   // flight path. The first joint stays tucked behind the cheek.
   const free=smooth((dist-48)/239),neck=dist*(.71+.19*sx);
   joints.push({
    x:mix(nose.x+cos(heading)*neck,p.x-sin(a)*bend,free),
    y:mix(nose.y+sin(heading)*neck,p.y+cos(a)*bend,free),
    near:p.z>=0,r:mix(54*sy,radius,free)
   });
  }
  for(let i=0;i<count;i++){
   const j=joints[i],a=joints[Math.max(0,i-1)],b=joints[Math.min(count-1,i+1)];
   j.angle=atan2(b.y-a.y,b.x-a.x);
   j.nx=-sin(j.angle)*j.r;j.ny=cos(j.angle)*j.r;
  }
  g.save();
  g.translate(45,31);g.scale(.935,.935);
  g.drawImage(rim,73,-121,1240,1120);
  for(const near of [false,true]){
   if(near)g.drawImage(disc,213,7,960,864);
   body(joints,near,t);
   if((nose.z>=0)===near){
    mane(joints,t);
    face(t,nose,heading,sx,sy);
   }
  }
  g.restore();
 };
}

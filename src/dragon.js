// A watchful dragon in the moonlit opening above the ronin.
function makeDragon(g,image,surface,random){
 const tau=2*Math.PI, {sin,cos,atan2,hypot}=Math;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const mix=(a,b,u)=>a+(b-a)*u;
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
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
 function body(joints,t){
  const lo=0,hi=joints.length-1;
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
  band(.40,.98,'#502964');
  band(.72,.94,'#b282cc');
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
  for(let i=hi;i>=lo;i--){
   const j=joints[i],k=joints[Math.min(i+1,joints.length-1)];
   const along=Math.max(j.r/78,hypot(k.x-j.x,k.y-j.y)/25);
   g.save();g.translate(j.x,j.y);g.rotate(j.angle);g.scale(along,j.r/78);
   g.drawImage(tiles[i%tiles.length],-30,-89);g.restore();
  }
  g.restore();
  // Sweep ink plumes along the back. Each tip trails several joints
  // behind its root.
  for(let i=hi;i>=lo;i--){
   const j=joints[i],f=fins[i];
   const r=i/46,w=sin(2.6*t-14*r+f.drift);
   const height=f.height*(.49+.14*w+.37*cos(8*r-t*1.4)**2);
   const curl=.23*sin(2.16*t-9*r);
   const length=Math.max(2,Math.round(f.length));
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
 }
 function face(t,p){
  g.save();g.translate(p.x,p.y);g.rotate(p.pitch);g.scale(p.size,p.size);
  g.translate(-883,-204);
  // The whiskers lag the jaw and unroll into the wind. Tapering the
  // tips keeps them legible against the bright side of the moon.
  const a=t*tau/13;
  function filament(path,width){
   const line=new Path2D(path);
   g.lineCap='round';g.strokeStyle='#b184db';g.lineWidth=width+1.3;g.stroke(line);
   g.strokeStyle='#130b19';g.lineWidth=width;g.stroke(line);
  }
  const sway=23*sin(4*a),tip=27*sin(4*a-1.4),lift=18*cos(3*a-1.2);
  filament(`M779 242C657 257 623 ${163+sway} 739 ${148+lift}S901 ${46+tip} 992 ${79+tip}`,4);
  filament(`M777 248C695 256 653 ${172+sway} 762 ${153+lift}S888 ${60+tip} 980 ${91+tip}`,2.2);
  filament(`M846 260C963 287 1133 ${329+sway} 993 ${331+lift}S823 ${368+tip} ${835+tip} 403`,3.6);
  g.drawImage(head,738,0);
  // A second layer of fine ink under the jaw follows the beard.
  for(let i=0;i<11;i++){
   const x=794+i*13,y=264+i*.7+3*sin(i*2.3);
   const drift=sin(5*a-i*.61),h=22+13*cos(i*1.93);
   g.beginPath();g.moveTo(x,y-8);
   g.bezierCurveTo(x+1,y+h*.52,x+26,y+h*.6,x+37+12*drift,y+h+9*drift);
   g.bezierCurveTo(x+24,y+h*.24,x+5,y+h*.62,x+7,y-6);
   g.fillStyle=i%3===1?'#412649':'#100919';g.fill();
   g.strokeStyle='#b797dbbb';g.lineWidth=.88;g.stroke();
  }
  // Tapered silver guard hairs link the cheek to the moving mane.
  for(let n=0;n<8;n++){
   const y=214+n*6, e=1110+n*13, h=sin(t*3-n*.7)*18;
   g.beginPath();g.moveTo(944,y);
   g.bezierCurveTo(1016,y-3,1060,y-70+h,e,y-32+h);
   g.bezierCurveTo(1060,y-64+h,1015,y+2,944,y);
   g.fillStyle=n%3===0?'#c58cea':'#623986';g.fill();
  }
  const blink=Math.exp(225*(cos(a-2.61)-1))+.76*Math.exp(367*(cos(a-5.81)-1));
  g.fillStyle='#0c0610';
  g.fill(new Path2D('M866 211Q874 191 908 190Q900 210 866 211Z'));
  g.translate(884,201);g.rotate(-.36);g.scale(1,1-.97*blink);
  g.rotate(.36);g.translate(-884,-201);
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
 // A fixed coil around the moon supports the head. The dragon glides
 // closer to the ronin, watches, and rises back over its shoulder.
 function pose(t,scatter){
  const a=t*tau/13;
  const beat=(center,k)=>Math.exp(k*(cos(a-center)-1));
  const reach=beat(1.31,2.1),rise=beat(2.24,3.3),withdraw=beat(3.52,1.85);
  const watch=beat(4.37,4.7),breath=sin(3*a-.36);
  const size=1.01+.052*reach-.092*withdraw;
  return {
   x:963-98*reach-58*rise+80*withdraw+19*sin(2*a)+39*scatter,
   y:224-31*reach-53*rise+62*watch+9*breath+36*scatter,
   pitch:.017+.035*breath+.107*rise-.112*watch-.042*scatter,
   size,breath
  };
 }
 function spine(t,head,shoulder){
  // Two cubic arcs share the same tangent at the outside of the bend.
  // Sample by distance along the spine, so pulling the head back feeds
  // scales behind the moon without stretching the individual plates.
  const curve=[];
  function arc(a,b,c,d){
   for(let k=1;k<=60;k++){
    const u=k/60,v=1-u;
    const axis=key=>v*v*v*a[key]+3*v*v*u*b[key]+3*v*u*u*c[key]+u*u*u*d[key];
    curve.push({x:axis('x'),y:axis('y')});
   }
  }
  const sway=t*tau/13,carry=shoulder.x-963;
  const start={x:head.x+43*cos(head.pitch),y:head.y+43*sin(head.pitch)};
  const turn={x:1311+carry*.15+16*sin(2*sway-.8),y:356+.42*(shoulder.y-226)+14*sin(sway)};
  const reach=(turn.x-start.x)*.58;
  const under={x:927+carry*.16,y:538+46*cos(sway-.53)};
  curve.push(start);
  arc(start,{x:start.x+reach,y:start.y+reach*head.pitch-36},
   {x:turn.x-8,y:turn.y-158+24*shoulder.breath},turn);
  arc(turn,{x:turn.x+8,y:turn.y+158-24*shoulder.breath},
   {x:1064,y:under.y+36*sin(2*sway-1)},under);
  const joints=[];
  let offset=0;
  for(let i=1;i<curve.length;i++){
   const a=curve[i-1],b=curve[i],length=hypot(b.x-a.x,b.y-a.y);
   while(offset<length){
    const u=offset/length,dist=joints.length*20;
    const radius=(56+28*smooth(dist/211))*(1-.31*smooth((dist-462)/408));
    joints.push({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),
     r:radius*(1+.025*sin(3*sway-dist*.006))});
    offset+=20;
   }
   offset-=length;
  }
  for(let i=0;i<joints.length;i++){
   const j=joints[i],a=joints[Math.max(0,i-1)],b=joints[Math.min(joints.length-1,i+1)];
   j.angle=atan2(b.y-a.y,b.x-a.x);
   j.nx=-sin(j.angle)*j.r;j.ny=cos(j.angle)*j.r;
  }
  return {joints,split:turn.y+10};
 }
 return (t,elapsed)=>{
  // Follow the loose bytes for a moment when the scarf is released.
  const glance=age=>smooth(age/.86)*(1-smooth((age-1.04)/1.72));
  const head=pose(t,glance(elapsed));
  const {joints,split}=spine(t,head,pose(t-.58,glance(elapsed-.43)));
  g.save();g.translate(45,31);g.scale(.935,.935);
  g.drawImage(rim,73,-121,1240,1120);
  g.drawImage(disc,213,7,960,864);
  // Render the coil as one continuous skin. Only the lower arc
  // passes behind the moon, where the bend has cleared its rim.
  g.save();g.beginPath();g.rect(0,-100,1536,1200);
  const arc=Math.asin((split-439)/423);
  g.ellipse(693,439,477,423,0,arc,Math.PI-arc);g.closePath();g.clip('evenodd');
  body(joints,t);g.restore();
  mane(joints,t);
  face(t,head);
  g.restore();
 };
}

// The two scarves carry the same ten bytes. Work in a local 600-unit
// frame so the cuts, typography and wind have the same proportions.
function makeSignature(g,surface,random){
 const {sin,cos,PI}=Math, tau=2*PI;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const name='ByteSlayer';
 const bytes=Array.from(new TextEncoder().encode(name),n=>n.toString(16).toUpperCase());
 // Angular small caps drawn as filled strokes. B and S extend above
 // the cap line. The terminal of R continues into the blade.
 const glyphs={
  B:'M0 0H42L54 11V29L46 37L54 44V64L42 76H0ZM16 14V31H34L38 27V17L35 14ZM16 44V62H34L38 58V48L34 44Z',
  Y:'M-2 0H16L27 29L40 0H57L35 46V76H18V46Z',
  T:'M0 0H56L51 16H35V76H18V16H0Z',
  E:'M1 0H54L49 15H18V30H47L43 44H18V61H54L49 76H1Z',
  S:'M1 12L14 0H58L52 15H21L18 18V27L53 42V63L40 76H-3L3 61H33L36 58V51L1 36Z',
  L:'M2 0H19V60H49L43 76H2Z',
  A:'M-6 76L15 0H39L59 76H41L38 61H15L12 76ZM19 47H35L27 15Z',
  R:'M0 0H42L54 12V39L43 50H37L64 84L39 76L20 49H17V76H0ZM17 15V35H34L38 31V19L34 15Z'
 };
 const mark=surface(600,128), m=mark.getContext('2d',{willReadFrequently:true});
 const metal=m.createLinearGradient(0,16,0,111);
 for(const [at,color] of [[0,'#c7a0ff'],[.29,'#fffaff'],[.58,'#f6e6ff'],[1,'#bd81ff']])metal.addColorStop(at,color);
 m.fillStyle=metal;
 for(const [i,letter] of [...name.toUpperCase()].entries()){
  const tall=i===0||i===4;
  m.save();m.translate(15+i*57.3+(i>4?3:0),tall?16:30);
  m.transform(.91,0,-.19,tall?1.23:.93,7,0);
  m.fill(new Path2D(glyphs[letter]),'evenodd');m.restore();
 }
 const ink=m.getImageData(0,0,600,128).data;
 // Split the ink on the same diagonal as the sword, before the burst.
 const halves=[-1,1].map(side=>{
  const part=surface(600,128),c=part.getContext('2d');
  c.beginPath();c.moveTo(0,131);c.lineTo(600,-9.4);
  c.lineTo(600,side*200);c.lineTo(0,side*200);c.closePath();c.clip();
  c.drawImage(mark,0,0);
  return {part,side};
 });
 const shards=[];
 for(let x=0;x<600;x+=6)for(let y=0;y<128;y+=5){
  if(ink[4*(600*y+x)+3]<120)continue;
  shards.push({x,y:y-64,delay:x/920+random()*.24,drift:random()*240+80,
   arc:(random()-.5)*235,light:random(),width:1+random()*3});
 }
 // Cache the penumbra and glints instead of blurring every spark.
 function halo(width,height,color){
  const c=surface(width,height),h=c.getContext('2d');
  h.translate(width/2,height/2);h.scale(width/2,height/2);
  const grad=h.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);grad.addColorStop(.45,color+'a0');grad.addColorStop(1,color+'00');
  h.fillStyle=grad;h.fillRect(-1,-1,2,2);
  return c;
 }
 const shadow=halo(820,340,'#120524'), aura=halo(236,169,'#9429ff'), hot=halo(150,150,'#efaaff');
 const hex=surface(400,36),font=hex.getContext('2d');
 font.font='bold 28px monospace';font.fillStyle='#f4ceff';
 bytes.forEach((pair,i)=>font.fillText(pair,40*i,28));
 const threads=Array.from({length:17},(_,i)=>({
  offset:(i-8)*6,phase:random()*tau,weight:random(),length:265+random()*420
 }));
 const cinders=Array.from({length:105},(_,i)=>({
  born:random(),speed:.31+random()*.35,depth:random(),seed:random()*tau,
  bank:(random()-.5)*260,byte:i<10?i:-1
 }));
 function tip(x,y,alpha){
  g.globalAlpha=alpha;g.drawImage(aura,x-118,y-84);
  g.drawImage(hot,x-56,y-56,112,112);
  g.fillStyle='#fffaff';
  g.beginPath();g.moveTo(x-94,y+2);g.lineTo(x-6,y-3);g.lineTo(x+3,y-41);
  g.lineTo(x+4,y-3);g.lineTo(x+89,y-3);g.lineTo(x+3,y+3);g.lineTo(x-5,y+46);
  g.lineTo(x-5,y+4);g.fill();
 }
 function current(t,charge){
  // The filaments share the gust, but fan apart towards their tips.
  g.save();g.globalCompositeOperation='lighter';
  for(const f of threads){
   const a=f.phase-t*3.4;
   const y=f.offset+12*sin(a*.72);
   const reach=f.length+43*sin(a*.65);
   const tail=y*1.92+44*sin(a+3)+Math.sign(y)*charge*46;
   g.globalAlpha=(.13+.39*f.weight)*(.7+.24*sin(a)+.18*charge);
   g.fillStyle=f.weight>.73?'#b470fa':'#7131c6';
   g.beginPath();g.moveTo(-155,y*.34-25);
   g.bezierCurveTo(80,y+sin(a)*43,202,y*.7+48*cos(a),reach,tail);
   g.bezierCurveTo(201,y*.7+48*cos(a)+2,85,y+sin(a)*43+13*f.weight,-155,y*.34-25);g.fill();
  }
  for(const v of cinders){
   const u=(t*v.speed+v.born)%1, k=sin(PI*u);
   const x=-48+715*u, y=v.bank*(.24+u)+24*sin(v.seed-5*u+t*2)+charge*(v.bank<0?-60:60)*k;
   const w=(1+v.depth*4)*k, stretch=2.5+8*v.depth+charge*4;
   g.globalAlpha=k*(.28+.65*v.depth);
   if(v.byte>=0){
    const size=21+8*v.depth;
    g.globalAlpha*=.65*(1-charge);
    g.drawImage(hex,v.byte*40,0,40,36,x,y-size/2,size*1.1,size);
   }else{
    g.fillStyle=v.depth>.84?'#f1baff':'#9e42f7';
    g.beginPath();g.moveTo(x-w*stretch,y+v.bank*-.017);g.lineTo(x,y-w/2);
    g.lineTo(x+w*2,y);g.lineTo(x-2*w,y+w/2);g.fill();
   }
  }
  g.restore();
 }
 function lettering(age){
  const incoming=smooth((age-.94)/.93);
  const leaving=smooth((age-3.06)/.81);
  const blade=clamp((age-2.84)/.39);
  g.save();
  g.globalAlpha=.94*(incoming-leaving);
  g.drawImage(shadow,-181,-164,950,328);
  g.drawImage(shadow,-121,-144,840,280);
  g.globalCompositeOperation='lighter';
  for(const p of shards){
   const arrive=smooth((age-.88-p.delay)/.62);
   const exit=smooth((age-2.97-p.delay*.48)/.77);
   if(arrive===0||exit===1)continue;
   const flow=arrive+exit-1;
   const x=p.x+p.drift*flow;
   const y=p.y+flow*(p.arc+34*sin(flow*5+p.x*.01))+exit*(p.y<67-.234*p.x?-68:68);
   const v=Math.abs(flow);
   if(v<.015||v>.985)continue;
   g.globalAlpha=(.27+p.light*.72)*sin(PI*v);
   g.fillStyle=p.light>.84?'#ffeaff':p.light>.43?'#b663ff':'#7223ef';
   g.fillRect(x,y,3+p.width*16*v,p.width);
  }
  g.restore();
  // A narrow travelling edge seals the loose strokes into solid lettering.
  const front=clamp((age-1.23)/.86)*670;
  const back=clamp((age-3.03)/.61)*670;
  const parting=smooth((age-2.84)/.39)*smooth((3.66-age)/.55);
  for(const {part,side} of halves){
   g.globalAlpha=1;
   const offset=side*parting*9;
   if(front===670&&back===0){
    g.drawImage(part,offset,-64+offset);
    continue;
   }
   for(let y=0;y<128;y+=4){
    const j=sin(y*40)*21+cos(y*13)*11;
    const left=Math.max(0,back-35+j),right=Math.min(600,front-35+j);
    if(right>left)g.drawImage(part,left,y,right-left,4,left+offset,y-64+offset,right-left,4);
   }
  }
  // The ordered hexadecimal signature is only visible while the name holds.
  const lock=smooth((age-1.92)/.3)*smooth((3.04-age)/.21);
  if(lock>0){
   g.globalAlpha=.91*lock;
   for(let i=0;i<bytes.length;i++)g.drawImage(hex,i*40,0,40,36,107+40*i,47,31,28);
   g.fillStyle='#d790ff';
   g.fillRect(37,60,55,2);g.fillRect(512,60,51,2);
  }
  if(front>0&&front<670)tip(front-28,-5,sin(front*PI/670)*.83);
  if(blade>0&&blade<1){
   const x=-65+720*blade,y=67-.234*x;
   g.save();g.globalCompositeOperation='lighter';
   g.globalAlpha=sin(PI*blade);g.fillStyle='#bd66ff';
   g.beginPath();g.moveTo(-105,95);g.quadraticCurveTo(60,50,x,y-7);
   g.lineTo(x+100,y-21);g.quadraticCurveTo(90,58,-105,95);g.fill();
   g.fillStyle='#fff4ff';
   g.beginPath();g.moveTo(-80,86);g.lineTo(x,y-2.8);g.lineTo(x+74,y-17);g.lineTo(x,y+2);g.fill();
   tip(x,y,sin(PI*blade));g.restore();
  }
  g.globalAlpha=1;
 }
 return (t,age)=>{
  // Let the complete signature linger for a beat before the cut.
  age-=clamp((age-2.32)/.48)*.48;
  const charge=smooth((age-.74)*1.8)*smooth((4.2-age)*1.6);
  current(t,charge);
  if(age>.85&&age<4.24)lettering(age);
 };
}

// The gesture owns its click only after a successful hold. Let short taps,
// scrolling, pointer cancellation and regular link navigation pass through.
function makeEmber(){
 const brand=$('.brand'), avatar=$('.profile-title .portrait');
 const body=document.body, hold=650;
 const sweep=1.02, ignite=sweep+.56, ashes=ignite+4, end=ashes+.60;
 let press=null, swallow=null, timer, reset, started=null;
 const enabled=()=>!body.classList.contains('still');
 function release(){
  clearTimeout(timer);
  if(press)press.el.classList.remove('charging');
  press=null;
 }
 function stop(){
  release();clearTimeout(reset);started=null;
  body.classList.remove('ignited');
 }
 function start(el,id,x,y){
  if(press||started!==null||!enabled())return;
  press={el,id,x,y};
  el.classList.add('charging');
  timer=setTimeout(()=>{
   el.classList.remove('charging');
   swallow=el;
   started=performance.now();
   body.classList.add('ignited');
   reset=setTimeout(stop,end*1000);
  },hold);
 }
 for(const el of [brand,avatar]){
  el.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   swallow=null;
   start(el,e.pointerId,e.clientX,e.clientY);
  });
  el.addEventListener('dragstart',e=>e.preventDefault());
  el.addEventListener('contextmenu',e=>{if(press||swallow===el)e.preventDefault()});
  el.addEventListener('keydown',e=>{
   if(e.key===' '){
    e.preventDefault();
    if(!e.repeat)start(el,'space',0,0);
   }
  });
  el.addEventListener('blur',()=>{if(press?.id==='space')release()});
  el.addEventListener('click',e=>{
   if(swallow===el&&e.detail>0){
    e.preventDefault();e.stopPropagation();swallow=null;
   }
  },true);
 }
 window.addEventListener('pointermove',e=>{
  if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>14)release();
 });
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{
  if(press?.id===e.pointerId)release();
 });
 window.addEventListener('keyup',e=>{if(e.key===' '&&press?.id==='space')release()});
 window.addEventListener('blur',release);
 window.addEventListener('hashchange',stop);
 document.addEventListener('visibilitychange',stop);
 return {stop,sweep,ignite,ashes,end,age:()=>started===null?-1:(performance.now()-started)/1000};
}

// Keep each frozen maple's pitch as the ink spreads through it. Draw
// flames in screen space so even an edge-on maple throws a rising flame.
function makeBurn(ctx,sprites,clock){
 const charred=new Map();
 for(const leaf of sprites){
  const hot=document.createElement('canvas');
  hot.width=hot.height=128;
  const c=hot.getContext('2d');
  c.drawImage(leaf,0,0);c.globalCompositeOperation='source-in';
  const ramp=c.createLinearGradient(0,0,0,100);
  ramp.addColorStop(0,'#dbe4ff');ramp.addColorStop(.25,'#1c0f38');ramp.addColorStop(.66,'#030108');
  c.fillStyle=ramp;c.fillRect(0,0,128,128);charred.set(leaf,hot);
 }
 const glow=document.createElement('canvas');
 glow.width=glow.height=100;
 const light=glow.getContext('2d'), halo=light.createRadialGradient(50,50,0,50,50,50);
 halo.addColorStop(0,'#c4b0ffda');halo.addColorStop(.34,'#8854ff87');halo.addColorStop(1,'#7030ff00');
 light.fillStyle=halo;light.fillRect(0,0,100,100);
 const {sin,cos}=Math;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function flame(t,seed){
  const a=t*(6.6+sin(seed*37))+seed*47, b=t*10+seed;
  const lean=sin(seed*173);
  ctx.rotate(.15*sin(a*.85)+lean*.38);
  ctx.scale(.92+.17*cos(b+seed),1+.21*sin(seed*44)+.11*sin(a*1.7));
  const bend=19*sin(a), tip=28*sin(a-1.6)+11*cos(b);
  const h=97+20*sin(b)+14*cos(a*.63);
  // Three uneven tongues with a single continuous, black core.
  ctx.beginPath();ctx.moveTo(7*sin(a),26);
  ctx.bezierCurveTo(-13,24,-31,17,-36,-6+7*sin(b));
  ctx.quadraticCurveTo(-29,1,-22,2);
  ctx.quadraticCurveTo(-32,-12,-27,-22);
  ctx.quadraticCurveTo(-18,-35,-26+16*cos(b),-52-25*sin(a));
  ctx.bezierCurveTo(-13,-47,-20,-27,-11,-24);
  ctx.bezierCurveTo(-16+bend,-44,-31+bend,-57,tip,-h);
  ctx.bezierCurveTo(tip-16,-h+27,23+bend,-44,12,-19);
  ctx.quadraticCurveTo(31,-33,23+14*sin(a),-54-32*cos(b));
  ctx.bezierCurveTo(38,-37,22,-31,30,-12);
  ctx.quadraticCurveTo(38,0,26,14);
  ctx.quadraticCurveTo(29,10,22,4);
  ctx.quadraticCurveTo(24,27,7*sin(a),26);
  ctx.lineJoin='round';
  ctx.strokeStyle='#8447ed';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle='#e3dfff';ctx.lineWidth=1.85;ctx.stroke();
  ctx.fillStyle='#020107';ctx.fill();
  ctx.beginPath();ctx.moveTo(-7,18);
  ctx.bezierCurveTo(-34,9,-14,-4,-21,-22);
  ctx.bezierCurveTo(-7,-11,-24,4,-7,18);
  ctx.moveTo(4,21);ctx.bezierCurveTo(29,4,-1,-21,bend-6,-50);
  ctx.bezierCurveTo(bend-10,-18,37,1,4,21);
  ctx.fillStyle='#382075';ctx.fill();
  ctx.beginPath();ctx.moveTo(3,7);
  ctx.quadraticCurveTo(-11,-8,bend-5,-34);
  ctx.quadraticCurveTo(-6,-9,3,7);
  ctx.fillStyle='#9671ff';ctx.fill();
  // Peel off separate, tapered flecks of ash above the flame.
  for(let i=0;i<3;i++){
   const u=(t*(.98+.11*i)+seed*.57+i/3)%1;
   const x=27*cos(seed*13+i*5)+13*sin(i+u*4),y=-28-135*u;
   const w=(1-u)*7;
   ctx.beginPath();ctx.moveTo(x,y);
   ctx.quadraticCurveTo(x-w*2,y-w,x+3*sin(a+i),y-4*w);
   ctx.quadraticCurveTo(x+w,y-w*2,x,y);
   ctx.fillStyle=i===1?'#ae91ff':'#06010c';ctx.fill();
   ctx.lineWidth=1;ctx.strokeStyle='#c1bcff';ctx.stroke();
  }
 }
 return (sprite,size,age,seed)=>{
  const time=age-clock.ignite;
  const half=size*.5;
  if(time<0||age>=clock.ashes){
   if(age>=clock.ashes)ctx.globalAlpha*=smooth((age-clock.ashes)/(clock.end-clock.ashes));
   ctx.drawImage(sprite,-half,-half,size,size);return;
  }
  const alpha=ctx.globalAlpha;
  const heat=smooth(time/.26);
  const life=smooth((clock.ashes-age)/.56);
  const growth=.26+.74*smooth(time/.48);
  if(time<1.3){
   ctx.globalAlpha=alpha*(1-heat);
   ctx.drawImage(sprite,-half,-half,size,size);
   ctx.globalAlpha=alpha*heat*(1-smooth((time-.54)/.76));
   ctx.drawImage(charred.get(sprite),-half,-half,size,size);
  }
  const m=ctx.getTransform(),dpr=ctx.canvas.width/innerWidth;
  const scale=dpr*Math.max(17,size)/100;
  ctx.setTransform(scale,0,0,scale,m.e,m.f);
  ctx.scale(growth*(.66+.34*life),growth*life);
  ctx.globalAlpha=Math.min(1,alpha*1.18)*heat*life;
  ctx.save();ctx.globalAlpha*=.73;
  ctx.drawImage(glow,-92,-146,184,228);
  ctx.restore();
  flame(time,seed);
 };
}

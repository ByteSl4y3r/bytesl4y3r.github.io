// The gesture owns its click only after a successful hold. Let short taps,
// scrolling, pointer cancellation and regular link navigation pass through.
function makeEmber(){
 const brand=$('.brand'), avatar=$('.profile-title .portrait');
 const body=document.body, hold=650, duration=2000;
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
   reset=setTimeout(stop,duration);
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
 return {stop,age:()=>started===null?-1:(performance.now()-started)/1000};
}

// Progressively consume the leaf from its stem to the tips. Cache the
// incandescent ink once per color and reuse it even for edge-on leaves.
function makeBurn(ctx,sprites){
 const fire=new Map();
 for(const leaf of sprites){
  const hot=document.createElement('canvas');
  hot.width=hot.height=128;
  const g=hot.getContext('2d');
  g.drawImage(leaf,0,0);g.globalCompositeOperation='source-in';
  const ramp=g.createLinearGradient(0,0,0,110);
  ramp.addColorStop(0,'#ff3838');ramp.addColorStop(.5,'#ff7723');ramp.addColorStop(1,'#ffe692');
  g.fillStyle=ramp;g.fillRect(0,0,128,128);fire.set(leaf,hot);
 }
 const glow=document.createElement('canvas');
 glow.width=glow.height=144;
 const light=glow.getContext('2d'), halo=light.createRadialGradient(72,72,0,72,72,72);
 halo.addColorStop(0,'#ffbb54ca');halo.addColorStop(.32,'#ff490377');halo.addColorStop(1,'#ff280000');
 light.fillStyle=halo;light.fillRect(0,0,144,144);
 const clamp=x=>Math.max(0,Math.min(1,x));
 return (sprite,size,age,seed)=>{
  const u=(age-.28-.22*(.5+.5*Math.sin(seed*31)))/.87;
  const s=size*.5;
  if(u<=0||age>1.68){
   if(age>1.68)ctx.globalAlpha*=clamp((age-1.68)/.32);
   ctx.drawImage(sprite,-s,-s,size,size);return;
  }
  if(u>=1.42)return;
  const alpha=Math.min(1,ctx.globalAlpha*1.45+.13);
  ctx.scale(size/128,size/128);
  const y=68-139*u;
  ctx.globalAlpha=alpha*clamp(u*5)*clamp((1.24-u)*2.3);
  ctx.drawImage(glow,-126,y*.68-126,252,252);
  ctx.globalAlpha=alpha;
  if(u<1){
   ctx.save();
   ctx.beginPath();ctx.moveTo(-67,-68);ctx.lineTo(67,-68);
   for(let x=67;x>=-70;x-=4)ctx.lineTo(x,y+5*Math.sin(.22*x+u*19)+4*Math.cos(x+seed+u*8));
   ctx.closePath();ctx.clip();
   ctx.drawImage(sprite,-64,-64);
   ctx.globalAlpha=alpha*clamp(u*3);

   ctx.drawImage(fire.get(sprite),-64,-64);ctx.restore();
  }
  ctx.globalAlpha=alpha*clamp(6*u)*clamp((1.42-u)*2.2);
  for(let n=0;n<10;n++){
   const phase=(n*.319+seed*.811+u*1.24)%1;
   const x=41*Math.sin(n*7.8+seed)+phase*22;
   const h=(1-phase)*(37+25*Math.cos(n+seed+u*10));
   const bottom=Math.max(-54,y)+26*phase-14;
   ctx.fillStyle=n%2?'#ff5425':'#ffc64a';
   ctx.beginPath();ctx.moveTo(x-8,bottom);
   ctx.quadraticCurveTo(x+6,bottom-h*.42,x+7*Math.sin(16*u+n),bottom-h);
   ctx.quadraticCurveTo(x+5,bottom-h*.4,x+8,bottom);ctx.fill();
   ctx.fillStyle=n%3?'#ffae43':'#fff2c3';
   ctx.fillRect(x+15*phase,bottom-100*phase,8-5*phase,14-9*phase);
  }
 };
}

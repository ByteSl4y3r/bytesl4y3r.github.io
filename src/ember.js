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

// Advect several scales of turbulence upward through the fire. Reuse
// the resulting plume at different phases, speeds and angles, so the
// cost of the fluid texture doesn't multiply with the number of leaves.
function makeBurn(ctx,sprites,clock){
 const {sin,cos,floor,abs}=Math;
 const clamp=u=>Math.min(1,Math.max(0,u));
 const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
 function pixels(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d');
 }
 const W=72,H=112,frames=72,stages=40,side=80;
 const plumes=pixels(W*9,H*8),chars=pixels(side*10,side*4);
 const field=new Float32Array(64*4);
 let state=6345;
 for(let j=0;j<field.length;j++)field[j]=(state=state*16807%2147483647)/1073741824-1;
 function noise(x,y){
  const i=floor(x),j=floor(y);
  const u=ease(x-i),v=ease(y-j);
  const a=(j&3)*64,b=((j+1)&3)*64,left=i&63,right=(i+1)&63;
  return (field[a+left]*(1-u)+field[a+right]*u)*(1-v)+
   (field[b+left]*(1-u)+field[b+right]*u)*v;
 }
 // A plume's velocity increases with height. The outer reaction front
 // catches the light, while the turbulent center stays nearly black.
 function plume(frame){
  const patch=plumes.createImageData(W,H),data=patch.data;
  const travel=frame*4/frames;
  for(let y=0;y<H;y++){
   const h=(H-1-y)/H,z=h*(3.2-1.2*h)-travel;
   const fade=ease((1-h)*6)*ease(h*15);
   const drift=noise(21,z)*h*.43;
   for(let x=0;x<W;x++){
    const u=x/W*2-1;
    const roll=noise(u*2.4+18,z*2);
    const bend=u+drift+roll*(.046+h*.30);
    const curl=noise(38+bend*5,z*2+roll*.26);
    const grain=noise(47+bend*12,z*4+curl);
    const turbulence=roll*.15+curl*.157+grain*.075+noise(bend*24,z*8)*.027;
    const heat=.73-.96*h-(1.62+1.6*h)*bend*bend-.54*ease((.19-h)*6)+turbulence;
    if(heat<-.32)continue;
    const edge=ease(1-abs(heat-.018)*8);
    const light=edge*(.75+.27*grain+.29*roll);
    const violet=ease(1-abs(heat)*3.5);
    const i=4*(y*W+x);
    data[i]=3+violet*53+light*117;
    data[i+1]=2+violet*23+light*97;
    data[i+2]=9+violet*109+light*174;
    data[i+3]=255*fade*ease((1-abs(u))*6)*
     (.77*ease((heat+.07)*10)+.23*ease((heat+.32)*3));
   }
  }
  plumes.putImageData(patch,frame%9*W,floor(frame/9)*H);
 }
 // The contact line moves from the outer lobes toward the stem.
 // Scorch the veins first and leave a broken, luminous edge behind.
 function scorch(){
  const c=pixels(side,side);c.drawImage(sprites[0],0,0,side,side);
  const data=c.getImageData(0,0,side,side).data;
  const sheet=chars.createImageData(side*10,side*4),out=sheet.data;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const i=4*(x+y*side);
   if(!data[i+3])continue;
   const vein=data[i]/255;
   const order=.14+.76*y/side-.12*abs(x/side-.5)+.04*vein+
    .072*noise(x/8,y/7)+.048*noise(x/2,y/2);
   for(let n=0;n<stages;n++){
    const d=order-n/(stages-1);
    if(d<-.04)break;
    const j=4*(x+n%10*side+(y+floor(n/10)*side)*side*10);
    const ink=ease((d-.05)/.15),edge=ease(1-abs(d)*16);
    out[j]=6+data[i]*ink+240*edge;
    out[j+1]=3+data[i+1]*ink+166*edge;
    out[j+2]=12+data[i+2]*ink+244*edge;
    out[j+3]=data[i+3]*ease((d+.04)*25);
   }
  }
  chars.putImageData(sheet,0,0);
 }
 let prepared=0;
 function leaf(sprite,size,age,seed){
  const time=age-clock.ignite,half=size*.5;
  if(time<0||age>=clock.ashes){
   if(age>=clock.ashes)ctx.globalAlpha*=ease((age-clock.ashes)/(clock.end-clock.ashes));
   ctx.drawImage(sprite,-half,-half,size,size);return;
  }
  const alpha=ctx.globalAlpha;
  const delay=.12*(1+sin(seed*151));
  const burn=clamp((time-delay)/(2.56+.52*cos(52*seed)));
  const heat=ease((time-delay)/.42),life=ease((clock.ashes-age)/(.72+.27*sin(seed*23)));
  if(burn<1){
   const n=floor((stages-1)*burn);
   if(heat<1){
    ctx.globalAlpha=alpha*(1-heat);ctx.drawImage(sprite,-half,-half,size,size);
   }
   ctx.globalAlpha=alpha*heat;
   ctx.drawImage(chars.canvas,n%10*side,floor(n/10)*side,side,side,-half,-half,size,size);
  }
  if(heat*life<.001)return;
  // Keep the frozen maple's pitch. Gravity gives all the flames and
  // fine embers a common up direction, even on leaves seen edge-on.
  const m=ctx.getTransform(),dpr=ctx.canvas.width/innerWidth;
  const scale=dpr*Math.max(18,size);
  const front=(burn-.38)*size*.61;
  ctx.setTransform(scale,0,0,scale,m.e+front*m.c,m.f+front*m.d);
  ctx.rotate(.18*sin(seed*71)+.10*sin(time*3+seed*2));
  const fuel=heat*life*(1-.28*ease((burn-.65)/.35));
  const height=fuel*(1.96+.45*cos(seed*32)+.26*sin(5*time+seed*19));
  const span=(.32+.57*heat)*(.58+.42*life);
  for(let i=0;i<3;i++){
   const j=floor(frames*(time*(.61+.067*i+.084*cos(seed*87))+seed*13+i*.35))%frames;
   const w=span*(i?1:1.85),h=height*(i?.52+.13*sin(seed+i*12+time*4):1);
   const dx=i?(i===1?-.21:.22)*span:0;
   ctx.globalAlpha=Math.min(1,alpha*1.24)*heat*life*(i?.53:1);
   ctx.drawImage(plumes.canvas,j%9*W,floor(j/9)*H,W,H,dx-w*.5,-h*.82,w,h);
  }
  for(let i=0;i<7;i++){
   const u=(time*(.66+.21*cos(seed*23+i))+seed*1.71+i*.376)%1;
   const x=.27*cos(4*seed+i*35)+.21*u*sin(15*u+seed*71+i*4);
   const y=-u*(1.62+.54*sin(seed+i));
   const w=.026+.037*(1-u);
   ctx.globalAlpha=Math.min(1,1.7*alpha)*heat*life*sin(Math.PI*u);
   ctx.fillStyle=i%3===0?'#ffba90':i%2?'#d4abff':'#080512';
   ctx.fillRect(x,y,w,w*(1.4+sin(u*25+i)));
  }
 }
 // Spread texture generation across the initial gust, without paying
 // for any of it on visits where the logo is never held.
 leaf.prepare=age=>{
  if(prepared>=frames)return;
  if(!prepared)scorch();
  const target=age>=clock.ignite?frames:Math.min(frames,prepared+4);
  while(prepared<target)plume(prepared++);
 };
 return leaf;
}

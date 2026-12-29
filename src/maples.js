// A maple is drawn on a small surface once, then projected at different
// angles as it pitches, banks and slowly spins in the wind.
(() => {
 const canvas=$('#leaves'), ctx=canvas.getContext('2d'), button=$('#wind');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=Math.PI*2;
 let width=0,height=0,particles=[],t=0,previous=0,raf=0,playing=false;
 let seed=731;
 const random=()=> (seed=seed*16807%2147483647)/2147483647;

 function maple(light,dark,edge){
  const leaf=document.createElement('canvas');
  leaf.width=leaf.height=128;
  const g=leaf.getContext('2d');
  g.translate(64,69);
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(1,18,12,42);
  g.lineWidth=2;g.strokeStyle=dark;g.stroke();
  // Serrated lobes with a central fold and narrow midrib.
  for(const i of [-3,3,-2,2,-1,1,0]){
   const size=[57,52,44,27][Math.abs(i)];
   g.save();g.rotate(i*.626);g.scale(size/56,size/56);
   for(const side of [-1,1]){
    g.save();g.scale(side,1);g.beginPath();
    g.moveTo(0,3);g.lineTo(11,-12);g.lineTo(9,-12);g.lineTo(13,-24);
    g.lineTo(9,-22);g.lineTo(10,-34);g.lineTo(7,-31);
    g.quadraticCurveTo(7,-38,0,-56);g.lineTo(-.55,0);g.closePath();
    const shade=g.createLinearGradient(0,0,0,-54);
    shade.addColorStop(0,dark);shade.addColorStop(.72,side===1?light:dark);shade.addColorStop(1,edge);
    g.fillStyle=shade;g.fill();g.restore();
   }
   g.beginPath();g.moveTo(0,0);g.lineTo(0,-46);
   g.lineWidth=1.25;g.strokeStyle=edge;g.globalAlpha=.54;g.stroke();g.restore();
  }
  return leaf;
 }
 const sprites=[
  maple('#bd7aff','#763ad0','#efd7ff'), maple('#a657ef','#4c259e','#d594ff'),
  maple('#cc7afa','#713da8','#ffd4ff'),maple('#9642e7','#6323a4','#c987ff')
 ];
 const portrait=makePortrait(), ember=makeEmber(), leaf=makeBurn(ctx,sprites);
 let age=-1,sceneTime=0;
 const scene=$('.hero-art');
 const homeRonin=makeRonin(scene.querySelector('img'),false), profileRonin=makeRonin($('.profile-banner>img'),true);
 let gustAt=-9,travel=0;
 const gust=()=>{
  if(!playing||age>=0||t-gustAt<1.6)return;
  if(gustAt>=0)travel+=1-Math.exp(-(t-gustAt)*1.75);
  gustAt=t;
 };
 scene.addEventListener('pointerenter',gust);
 scene.addEventListener('pointerdown',gust);
 const sparks=Array.from({length:23},(_,i)=>({
  phase:i/23+.024*random(), radius:random(), bank:random()*tau,
  rate:.074+.044*random(), size:.039+.04*random(),index:i%4
 }));
 function aroundRonin(){
  const r=scene.getBoundingClientRect();
  if(!r.width || r.bottom<0 || r.top>height)return;
  const age=t-gustAt, swell=Math.min(1,age*4)*Math.exp(-age*1.65);
  const gustTravel=travel+(gustAt<0?0:1-Math.exp(-age*1.75));
  const clock=t+1.35*gustTravel;
  // The back of the spiral goes behind the silhouette. The near turn
  // follows the diagonal of the scarf and lifts away on the wind.
  // Pick up new leaves at the points where the scarf and ink trails separate.
  const anchors=[[.111,.304],[.145,.175],[.053,.607],[.705,.851],[.858,.69],[.934,.395]];
  for(const [i,[x,y]] of anchors.entries()){
   const v=(clock*(.22+.018*i)+i*.47)%1;
   const sign=x>.5?1:-1;
   const px=x+sign*(v*.21+.046*Math.sin(tau*v));
   const py=y-.33*v+.074*Math.sin(tau*v*1.4);
   const size=(i===3?.102:.058)*r.width*(1-.63*v);
   ctx.save();
   ctx.globalAlpha=.92*Math.sin(Math.PI*v)**.6;
   ctx.translate(r.left+r.width*px,r.top+r.height*py);
   ctx.rotate(i+v*tau*1.4);ctx.scale(Math.cos(i+v*8),1);
   leaf(sprites[i%4],size,age,i);
   ctx.restore();
  }
  for(const p of sparks){
   const u=(p.phase+clock*p.rate)%1;
   const a=tau*u + .12*Math.sin(t*1.5+p.bank);
   const z=Math.sin(a);
   const wave=Math.sin(2*a+p.bank+t*1.2);
   const orbit=.39+.13*p.radius+.04*swell+.031*wave;
   const x=.456+orbit*Math.cos(a);
   const y=.525+(.255+.145*p.radius)*z-.131*Math.cos(a)+.08*Math.sin(a*3+p.bank+t*.9);
   const far=z<0;
   const dist=Math.hypot((x-.31)/.275,(y-.52)/.39);
   const visibility=far?Math.max(0,Math.min(1,(dist-.85)*4)):1;
   const edge=Math.max(0,Math.min(1,(x+.077)*13,(1.045-x)*15,(1.022-y)*12,(y+.04)*15));
   const alpha=edge*visibility*(far?.50:.94);
   if(alpha<.02)continue;
   const flip=p.bank+clock*2.45+Math.sin(a*3);
   const scale=p.size*r.width*(.74+.32*z)*(1+.47*swell);
   ctx.save();ctx.translate(r.left+r.width*x,r.top+r.height*y);
   ctx.rotate(a+.85*Math.sin(t*1.7+p.bank)+p.bank+2.5*gustTravel);
   ctx.scale(.93*Math.cos(flip),.87+.13*wave);
   ctx.globalAlpha=alpha;
   leaf(sprites[p.index],scale,age,p.phase);
   ctx.restore();
  }
 }
 function resize(){
  const dpr=Math.min(devicePixelRatio||1,1.65);
  width=innerWidth;height=innerHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.max(19,Math.min(40,Math.round(width*height/33000)));
  seed=731;
  particles=Array.from({length:count},(_,i)=>{
   const depth=.16+.84*random(), phase=random()*tau;
   return {depth,phase,x:random(),y:(i+random())/count,
    speed:24+depth*32,roll:(.27+random()*.8)*(i%2?1:-1),
    size:(10+depth*32)*(width<600?.86:1)*(i%6===1?1.23:1),sprite:sprites[i%4]};
  });
  draw();
 }
 function draw(){
  ctx.clearRect(0,0,width,height);
  if(playing){
   portrait(sceneTime,age);
   homeRonin(sceneTime);profileRonin(sceneTime);
   aroundRonin();
  }
  const article=document.body.classList.contains('reading-mode');
  const hero=$('.intro').getBoundingClientRect();
  const bio=$('.bio-copy')?.getBoundingClientRect();
  const copy=[hero,bio,...all('.details,.profile-title,.connect,.heading').map(el=>el.getBoundingClientRect())];
  const wind=48*t+59*Math.sin(.52*t)+19*Math.sin(1.23*t);
  const range=width+130;
  for(const p of particles){
   const {depth,phase}=p,lift=t*(1.33+.42*depth)+phase;
   const drift=(.45+depth)*wind + 52*Math.sin(lift)+13*Math.sin(phase+t*.82);
   const x=((p.x*range+drift)%range+range)%range-65;
   const y=(p.y*(height+134)+t*p.speed)%(height+134)-67+15*Math.cos(lift)+6*Math.sin(2*lift);
   if(y< -40||x< -40||y>height+40||x>width+40)continue;
   const bank=t*p.roll+phase+Math.sin(lift)*.72;
   const pitch=.23+1.26*Math.sin(lift*.91)+.45*Math.sin(t*2.4+phase);
   const tilt=.75+.25*Math.sin(lift*.77+phase);
   // Fade rather than disappear when a leaf crosses copy.
   let alpha=.3+depth*.67;
   for(const r of copy)if(r?.width){
    const d=Math.max(r.left-x,x-r.right,r.top-y,y-r.bottom,0);
    alpha*=.12+.88*Math.min(1,d/58);
   }
   if(article)alpha*=.045+.62*Math.max(0,1-Math.min(x,width-x)/Math.max(20,(width-1136)/2));
   ctx.save();
   ctx.globalAlpha=alpha;
   ctx.translate(x,y);ctx.rotate(bank);ctx.scale(Math.cos(pitch),tilt);
   leaf(p.sprite,p.size,age,p.phase);ctx.restore();
  }
 }
 function tick(now){
  if(!playing||document.hidden)return;
  const elapsed=now-previous;
  if(elapsed>=1000/60-1){
   age=ember.age();
   const dt=previous?Math.min(elapsed,70)/1000:0;
   sceneTime+=dt;
   if(age<0||age>1.68)t+=dt;
   previous=now;draw();
  }
  raf=requestAnimationFrame(tick);
 }
 function schedule(){
  cancelAnimationFrame(raf);previous=0;
  if(playing&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function enable(on){
  ember.stop();age=-1;
  playing=on;document.body.classList.toggle('still',!on);
  button.title=on?'Pause animations':'Play animations';
  button.setAttribute('aria-label',button.title);
  canvas.hidden=!on;
  schedule();
 }
 button.onclick=()=>enable(!playing);
 reduced.addEventListener('change',()=>enable(!reduced.matches));
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',schedule);
 resize();enable(!reduced.matches);
})();

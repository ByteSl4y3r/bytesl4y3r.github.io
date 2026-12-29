// Local portrait plate, cel-style face animation and hand-drawn vapor.
// The circular crop is in the supplied image's 442 × 350 coordinate system.
function makePortrait(){
 const base=$('.brand img');
 const surface=document.createElement('canvas');
 surface.width=surface.height=350;
 const g=surface.getContext('2d');
 const tau=2*Math.PI;
 const sat=x=>Math.max(0,Math.min(1,x));
 const ease=x=>sat(x)**2*(3-2*sat(x));
 const bell=(x,center,width)=>Math.exp(-(((x-center)/width)**2));
 const fill=(path,color)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 const stroke=(path,color,w)=>{g.lineWidth=w;g.strokeStyle=color;g.stroke(new Path2D(path))};
 let start=-4.6,last=0;
 function trigger(){
  if((last-start)%7.2>1.75 && !document.body.classList.contains('still'))start=last;
 }
 for(const event of ['pointerover','focusin','pointerdown']){
  document.addEventListener(event,e=>{
   const hit=e.target.closest('.brand,.profile-title .portrait');
   if(hit&&!hit.contains(e.relatedTarget))trigger();
  });
 }
 function eye(cx,cy,tilt,w,h,close,fire,glint){
  g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(w/26,h/26);
  // A shadow closes over each eye before the thin smiling crease appears.
  const shade=g.createRadialGradient(0,0,22,0,0,50);
  shade.addColorStop(0,'#31182e');shade.addColorStop(1,'#28182c00');
  g.globalAlpha=Math.min(1,close*1.5);g.fillStyle=shade;g.fillRect(-54,-54,108,108);
  g.globalAlpha=1;
  const top=-26+close*18,bottom=27-close*32;
  const l=close*5,r=close*6;
  const lid='M-26 '+l+' Q-19 '+(top*1.17)+' 0 '+top+' Q21 '+(top*.94)+' 26 '+r+' Q23 '+(bottom*1.1)+' 1 '+bottom+' Q-22 '+(bottom*.96)+' -26 '+l+'Z';
  g.globalAlpha=(1-.95*close)*(.56+.44*fire);
  g.shadowColor='#ff4817';g.shadowBlur=8+fire*16;
  const amber=g.createLinearGradient(0,-26,0,25);
  amber.addColorStop(0,'#ff5613');amber.addColorStop(.7,'#ff9a15');amber.addColorStop(1,'#ffe58e');
  fill(lid,amber);
  g.shadowBlur=0;
  if(close>.1){
   g.globalAlpha=close;
   stroke('M-30 8Q-1 -23 29 8','#150c22',6);
   g.shadowBlur=8;g.shadowColor='#ff5614';stroke('M-26 7Q-1 -19 26 7','#ffac5b',3.5);
  }
  if(glint>.001){
   g.globalAlpha=glint*(1-close);
   g.translate(-6,-4);g.rotate(-tilt-.24);
   g.shadowColor='#ff7d32';g.shadowBlur=11;
   fill('M-67 0L-8 -3L0 -16L4 -3L50 0L4 3L0 18L-6 3Z','#fff2ac');
  }
  g.restore();
 }
 function laugh(a){
  if(a<.01)return;
  g.save();
  g.globalAlpha=ease(a*4.5);
  // Jaw follows the arc of the head. Upper teeth remain anchored.
  const j=18*a;
  const mouth=new Path2D('M151 229 Q246 258 315 188 Q327 '+(264+j)+' 254 '+(292+j)+' Q182 '+(311+j)+' 151 229Z');
  g.strokeStyle='#110e1b';g.lineWidth=5;g.stroke(mouth);
  g.clip(mouth);
  g.fillStyle='#160b1e';g.fillRect(135,182,200,154);
  const teeth=g.createLinearGradient(150,202,312,270);
  teeth.addColorStop(0,'#ffcabb');teeth.addColorStop(.23,'#afa2c9');teeth.addColorStop(.74,'#88799e');teeth.addColorStop(1,'#574973');
  g.save();g.translate(0,8*(1-a));
  fill('M145 214L325 175L327 204 Q253 277 147 246Z',teeth);
  stroke('M168 230L173 254 M190 235L193 257 M226 235L228 259 M263 228L266 251 M294 202L298 237','#2e1c39',2.4);g.restore();
  g.save();g.translate(0,26*a-9);
  fill('M163 284Q244 308 321 231L326 319H165Z',teeth);
  stroke('M197 279L202 308 M242 270L247 305 M281 255L287 284','#2d2042',2.6);g.restore();
  g.globalAlpha=ease((a-.25)*1.6);
  fill('M188 289Q219 263 244 274Q278 250 300 262Q282 298 238 303Q208 308 188 289','#a14765');
  fill('M219 279Q239 267 246 278Q273 252 288 264Q275 285 216 290','#ed8893');
  g.restore();
 }
 function steam(t,power){
  for(const sign of [-1,1]){
   g.save();g.translate(221,0);g.scale(sign,1);
   for(let i=0;i<3;i++){
    const u=(t*(3/7.2)+i/3+(sign===1?.25:0))%1;
    const side=Math.sin(t*(tau/2.4)+i+sign);
    g.save();g.translate(137+13*side+13*Math.sin(tau*u),392-445*u);
    g.rotate(.44*side);g.scale(.55+.55*u,.69+power*.32);
    g.globalAlpha=Math.sin(Math.PI*u)*(.58+.36*power);
    fill('M-7 131C54 76 -76 46 -17 -11C-3 -25 18 -15 13 0C9 12 -7 11 -5 1C-3 6 8 3 5 -4C-7 -17 -20 16 3 35C32 62 33 96 -7 131Z','#f9eaff');
    stroke('M-18 88Q-61 72 -40 32Q-50 65 -18 88','#e0baff',4);
    g.restore();
   }
   g.restore();
  }
 }
 function draw(t,age){
  last=t;
  if(!base.naturalWidth)return;
  // A short anticipation, two beats of laughter, then the eyes light up.
  const u=(t-start)%7.2;
  const prep=bell(u,.29,.16);
  const first=bell(u,.64,.17), second=bell(u,1.09,.16),third=bell(u,1.41,.12);
  const beat=first+.89*second+.56*third;
  const fire=age<0?0:ease(age/.15)*ease((2-age)/.3);
  const smile=(1-fire)*ease((u-.37)/.2)*ease((1.66-u)/.21);
  const open=smile*(.23+.76*beat);
  const flare=bell(u,1.79,.12)+fire;
  const blink=bell(u,4.6,.063);
  const close=Math.max(smile,blink*(1-fire));
  const idle=Math.sin(t*tau/3.6);
  const angle=.037*idle-.095*prep+smile*(.145+.105*beat)-.036*flare;
  g.setTransform(1,0,0,1,-46,0);
  g.fillStyle='#42264a';g.fillRect(46,0,350,350);
  g.save();
  g.translate(221+3*idle+6*smile,175+3*idle+12*prep-17*beat-4*smile);
  g.rotate(angle+.16*fire);const zoom=1.08+.23*fire+.015*idle+.063*prep+.045*beat+.04*flare;
  g.scale(zoom,zoom);g.translate(-221,-175);g.drawImage(base,0,0);
  if(fire){
   g.globalAlpha=fire*.62;g.globalCompositeOperation='multiply';
   g.fillStyle='#d22d3d';g.fillRect(0,0,442,350);
   g.globalCompositeOperation='source-over';g.globalAlpha=1;
  }
  eye(170,191,.45,25,23,close,.5+.45*idle,flare);
  eye(278,158,-.12,25,28,close,.5+.45*idle,flare);
  laugh(open);
  g.restore();
  steam(t+fire*age,smile+fire);
  if(fire){
   g.save();g.globalAlpha=fire;
   const rim=g.createRadialGradient(221,175,91,221,175,177);
   rim.addColorStop(0,'#ff420000');rim.addColorStop(.83,'#ff410068');rim.addColorStop(1,'#fff3ac');
   g.fillStyle=rim;g.fillRect(46,0,350,350);g.restore();
  }
  for(const el of all('.portrait canvas')){
   el.getContext('2d').drawImage(surface,0,0);
  }
 }
 return draw;
}

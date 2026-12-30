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
 // Draw the second expression as its own animated cel. Keep a broad
 // silhouette and just five points in the grin at navigation size.
 function shade(age,clock){
  const {sin,cos}=Math;
  const power=ease(age/.47)*ease((clock.end-age)/.5);
  const pulse=sin(age*3.2),breath=sin(age*2.1);
  g.save();g.setTransform(1,0,0,1,0,0);
  // Sweep the hairline over the original face, then lift it back off.
  if(power<1){
   const line=power*495-80;
   g.beginPath();g.moveTo(0,-100);g.lineTo(350,-100);
   g.lineTo(350,line-50);g.bezierCurveTo(273,line-115,161,line+94,0,line+47);
   g.closePath();g.clip();
  }
  const aura=g.createRadialGradient(179,170,68,179,170,201);
  aura.addColorStop(0,'#18113b');aura.addColorStop(.68,'#5531a5');
  aura.addColorStop(.92,'#aec9ff');aura.addColorStop(1,'#32187e');
  g.fillStyle=aura;g.fillRect(0,0,350,350);
  const ink='#040410',blue='#7883e5',snow='#f9faff';
  function curl(x,y,r,angle,mirror=1){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(mirror*r,r);
   fill('M-71 23C-29 53 12 63 37 27C55 0 37 -41 6 -43C-22 -46 -44 -24 -37 1C-32 22 -7 30 6 15C21 -3 4 -22 -11 -13C1 -13 5 -2 -2 4C-14 13 -29 -6 -17 -19C3 -41 40 -17 27 11C16 35 -31 42 -71 23Z','#6b75ce');
   fill('M-73 19C-17 73 55 53 48 -4C45 -37 11 -56 -21 -42C-58 -27 -43 26 -14 24C9 25 22 4 12 -9C4 -20 -9 -17 -12 -10C1 -18 11 -1 2 8C-15 27 -43 1 -28 -23C-13 -48 37 -39 38 -4C39 37 -17 48 -73 19Z','#b8d0ff');
   stroke('M-51 35C17 68 63 31 43 -20C31 -47 -7 -55 -28 -31C-48 -9 -32 20 -12 20C13 19 17 -11 -6 -14','#242758',3.5);
   g.restore();
  }
  fill('M-4 359Q11 293 126 267L106 192L257 196L260 257Q321 274 366 351Z',ink);
  stroke('M227 310C277 349 313 304 284 287C261 274 253 312 277 301M255 329Q241 336 247 366','#5943a7',7);
  g.save();g.translate(179,182+4*breath);
  g.rotate(-.20+.05*pulse-.11*bell(age,clock.ignite,.32));
  g.translate(-179,-182);
  const jaw='M66 138Q43 108 37 157Q36 207 74 212C88 267 150 301 187 305C220 307 282 264 292 207Q327 196 320 146Q314 115 293 136L275 54L69 66Z';
  stroke(jaw,'#a2befe',6);fill(jaw,ink);
  stroke('M303 180Q319 130 301 152L297 178M63 151Q43 134 52 178','#343268',4);
  // Wide, scalloped crescent. The cheek lifts slightly with the laugh.
  g.save();g.translate(192,226);g.scale(.87+.13*ease(age/.86),.85+.18*ease(age/.68)+.075*pulse);g.translate(-192,-226);
  const grin=new Path2D('M99 205Q193 249 276 181C272 259 228 281 190 279Q132 276 99 205Z');
  g.shadowColor='#94caff';g.shadowBlur=9;g.fillStyle=snow;g.fill(grin);
  g.shadowBlur=0;g.clip(grin);g.lineJoin='round';
  stroke('M106 209L139 262L138 227L174 277L174 233L210 273L206 226L241 254L235 213L266 228L259 184',ink,5.7);
  g.restore();
  stroke('M162 183L183 185L198 170M183 185L193 203','#373262',3);
  // The forelock hangs over both eyes. Move it independently of the jaw.
  g.save();g.translate(0,4*pulse+3*cos(age*5));
  const mane='M-29 193C4 186 34 165 33 143Q-18 163 -17 101L-14 -84H390V113Q374 141 328 133Q359 150 392 135Q361 185 302 161L285 199Q287 159 276 136Q244 167 201 143Q209 161 235 168Q173 199 119 165Q125 185 148 192Q98 206 75 177Q67 201 43 208Q54 191 44 175Q21 198 -29 193Z';
  stroke(mane,'#302758',8);fill(mane,'#aebbf5');
  fill('M-22 180Q38 166 45 119Q-13 154 -21 106L-10 -86H392V102Q364 128 314 112Q333 152 374 147Q332 176 289 141L286 169L277 112Q234 169 189 123Q183 149 216 165Q145 167 123 127Q93 158 126 186Q82 178 75 152L57 189Q63 157 51 146Q33 175 -22 180Z',snow);
  fill('M108 116Q104 156 159 175Q112 153 136 107Q162 126 193 92Q162 114 138 92Z','#d5e4ff');
  fill('M177 88C171 154 237 162 267 118Q208 167 177 88Z','#8896d5');
  curl(96,81,.91,-.55+.14*pulse);
  curl(225,70,1.22,.28+.11*breath,-1);
  curl(158,19,.77,1.04-.2*breath);
  curl(307,69,.82,.81-.23*pulse);
  curl(9,87,.83,1.1+.2*pulse,-1);
  g.restore();g.restore();
  // The raised hand follows the cheek, settling into the pose after the swing.
  g.save();g.translate(2*sin(age*2),49*(1-ease(age/.95))+6*breath);
  g.rotate(-.036*pulse);
  const hand='M100 370L80 325Q46 302 36 266L36 195Q36 168 50 176L59 150Q77 135 78 173Q94 163 92 198Q106 194 108 224L113 239Q159 271 181 278Q218 291 215 362Z';
  stroke(hand,'#8288eb',6);fill(hand,'#08091b');
  stroke('M59 153L51 247L79 286M78 168L68 239Q72 258 107 269M92 194L88 233Q97 248 112 249M111 239C75 213 60 243 90 262Q112 285 163 299','#353467',4);
  fill('M90 256C67 238 80 227 104 239Q145 268 181 278Q147 269 107 250Q75 234 90 256Z','#838add');
  g.restore();
  for(const side of [-1,1]){
   g.save();g.translate(side<0?351:0,9*sin(3*age+side));g.scale(side,1);
   fill('M-21 100Q-6 221 32 228Q5 229 4 196C-18 254 95 254 72 307Q108 291 147 375L-20 359Z','#9a9cee');
   fill('M-21 137Q-6 234 26 226Q1 229 -2 217C-7 268 85 257 62 317Q105 301 123 375L-20 359Z',snow);
   curl(33,306,.62,.44+sin(age*3+side)*.4);
   g.restore();
  }
  g.restore();
 }
 function draw(t,age,clock){
  last=t;
  if(!base.naturalWidth)return;
  // A short anticipation, two beats of laughter, then the eyes light up.
  const u=(t-start)%7.2;
  const prep=bell(u,.29,.16);
  const first=bell(u,.64,.17), second=bell(u,1.09,.16),third=bell(u,1.41,.12);
  const beat=first+.89*second+.56*third;
  const smile=ease((u-.37)/.2)*ease((1.66-u)/.21);
  const open=smile*(.23+.76*beat);
  const flare=bell(u,1.79,.12);
  const blink=bell(u,4.6,.063);
  const close=Math.max(smile,blink);
  const idle=Math.sin(t*tau/3.6);
  const angle=.037*idle-.095*prep+smile*(.145+.105*beat)-.036*flare;
  g.setTransform(1,0,0,1,-46,0);
  g.fillStyle='#42264a';g.fillRect(46,0,350,350);
  g.save();
  g.translate(221+3*idle+6*smile,175+3*idle+12*prep-17*beat-4*smile);
  g.rotate(angle);const zoom=1.08+.015*idle+.063*prep+.045*beat+.04*flare;
  g.scale(zoom,zoom);g.translate(-221,-175);g.drawImage(base,0,0);
  eye(170,191,.45,25,23,close,.5+.45*idle,flare);
  eye(278,158,-.12,25,28,close,.5+.45*idle,flare);
  laugh(open);
  g.restore();
  steam(t,smile);
  if(age>=0)shade(age,clock);
  for(const el of all('.portrait canvas')){
   el.getContext('2d').drawImage(surface,0,0);
  }
 }
 return draw;
}

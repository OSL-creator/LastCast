const boat=new Image()
let gripX=405,gripY=378
function crew(){
 // Rough water swings the boat up to about four times harder; gusts shove it sideways.
 const swell=1+3*sky.rough
 const bob=(3.7*sin(time*1.65)+1.1*sin(time*3.3))*swell
 const roll=(.013*sin(time*1.26)+.004*sin(time*2.74))*swell+.035*sky.shove*cos(time*5)
 const light=(.55+.21*sin(time*9)+.16*sin(time*17)+.08*cos(time*32))*sky.lamp
 const glass=lamps[data.lamp]||lamps.amber
 c.save()
 c.translate(379,465+bob);c.rotate(roll);c.translate(-379,-465)
 // Hull and oar pivot together at the waterline.
 c.save()
 c.clip(new Path2D('M116 350H260L300 372H506V323H651V433L608 498L510 514L273 540L265 546H215V540H115Z'))
 c.drawImage(boat,0,0,W,H)
 c.restore()
 // Recolour the painted lantern itself, so the glass from the shop shows.
 tintLamp(glass,564,386,1,1.2,50)
 c.save()
 c.globalCompositeOperation='lighter'
 c.globalAlpha=light
 glow(564,391,123,glass[2]+'4f');glow(564,392,34,glass[3]+'88')
 c.restore()
 // Seated legs stay on the bench. The upper body pivots at the hip.
 function layer(path){
  c.save();c.clip(new Path2D(path));c.drawImage(lake,0,0,W,H);c.restore()
 }
 const who=anglerId()
 if(who){anglerTail(who);anglerPart(who,'legs')}
 else layer('M329 420L384 408L422 407L443 415L451 439L464 438L470 451L422 462L356 460L329 447Z')
 c.save()
 c.translate(358,439);c.rotate(-lean+.012*sin(time*2)+dozePose());c.translate(-358,-439+1.6*sin(time*2))
 if(who)anglerPart(who,'body')
 else layer('M309 349L324 318L355 310L395 324L394 338L383 341L389 357L376 375L378 399L373 420L352 449L332 448L307 432L305 405L323 374L308 363Z')
 // Isolate the spool from the painted wrist. Only the animated hand turns the crank.
 line(373,401,406,378,'#1b1616',9)
 line(373,399,406,377,'#ad7235',4)
 layer('M411 377L423 376L429 382L427 396L419 401L408 399L406 388Z')
 // Back to game pixels: a slow phone draws on a smaller canvas.
 let m=c.getTransform();const q=sceneCam?1:canvas.width/W
 if(sceneCam)m=sceneCam.inverse().multiply(m)
 gripX=(m.a*405+m.c*378+m.e)/q;gripY=(m.b*405+m.d*378+m.f)/q
 // Crank pin drives a two-link sleeve and wrist.
 const hx=413-11*cos(crank),hy=389+11*sin(crank)
 const dx=hx-344,dy=hy-395,len=Math.hypot(dx,dy)
 const bend=Math.sqrt(Math.max(0,38**2-len**2/4))
 const ex=344+dx/2-dy*bend/len,ey=395+dy/2+dx*bend/len
 c.lineCap='round'
 line(416,388,hx,hy,'#171c24',6);line(416,388,hx,hy,'#dfcb94',2)
 if(who){anglerArm(who,344,395,ex,ey,hx-5,hy+2);anglerHand(who,hx,hy)}
 else{
 sleeve(344,395,ex,ey,14,12,true)
 sleeve(ex,ey,hx-5,hy+2,12,8,false)
 // Retain the shoulder seam and light from the original jacket.
 layer('M328 387L349 380L357 387L345 391L340 399L338 412L325 410Z')
 line(hx-6,hy+1,hx,hy,'#442218',14)
 line(hx-5,hy+1,hx,hy-2,'#e68d52',11)
 box(hx-4,hy-5,7,5,'#ffc290')
 box(hx-2,hy-5,4,2,'#ffe3a6')
 box(hx+1,hy,3,1,'#964927')
 }
 c.restore()
 dozeDraw();mothDraw();breathDraw()
 c.restore()
 // The lantern's painted reflection on the water takes the same colour.
 tintLamp(glass,566,585,.55,1.5,84)
 c.save();c.globalAlpha=light*.4;c.translate(565,551);c.scale(.47,1)
 glow(0,0,91,glass[2]+'60');c.restore()
}
function arrow(up=dir>0){
 c.save();c.translate(836,(up?288:587)+sin(time*8)*7);if(!up)c.rotate(PI)
 const path=new Path2D('M0 -53L56 0H21V46H-21V0H-56Z')
 c.lineWidth=9;c.strokeStyle='#061828';c.stroke(path);c.fillStyle=gold;c.fill(path);c.restore()
}
function sleeve(ax,ay,bx,by,r1,r2,upper){
 c.save();c.translate(ax,ay);c.rotate(Math.atan2(by-ay,bx-ax))
 const length=Math.hypot(bx-ax,by-ay)
 // Tapered bands of coat fabric with creases at the elbow and cuff.
 for(let i=-4;i<=length+2;i++){
  let k=clamp(i/length),r=Math.round(r1+(r2-r1)*k+sin(i*.61)*.85)
  const fold=upper?Math.abs(i-length+6):Math.abs(i-6)
  box(i,-r,1,r*2,'#522f12')
  box(i,2-r,1,2*r-5,'#a25909')
  box(i,2-r,1,2*r-9,fold<2?'#ad610a':'#d18412')
  box(i,3-r,1,4,fold<2?'#d18b12':'#eea825')
  if(i%8<6)box(i,2-r,1,2,'#ffcb51')
  if(fold<4)box(i,3+fold,1,4,'#753a0a')
  if(!upper&&k>.84)box(i,-r,1,r*2,k>.94?'#573110':'#ac630b')
 }
 c.restore()
}
// The boat art paints the lantern amber. 'color' blending keeps its brightness
// and swaps the hue for the chosen glass, fading out from the centre.
function tintLamp(glass,u,v,sx,sy,r){
 if(glass===lamps.amber||sky.lamp<.02)return
 c.save();c.globalCompositeOperation='color';c.globalAlpha=sky.lamp*.85
 c.translate(u,v);c.scale(sx,sy)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,glass[2]);g.addColorStop(.35,glass[2]+'aa');g.addColorStop(1,glass[2]+'00')
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
 c.restore()
}
// Dozing: five minutes with no input while waiting or with the lure out, and
// the angler slumps forward, nods and snores. Any input wakes him with a start
// and a stretch; that first input does nothing else.
const DOZE_AFTER=300
let idle=0,asleep=false,doze=0,wake=0,snore=0
function dozeStep(dt){
 const calmState=state==='ready'||state==='wait'
 if(!calmState||panel.open){
  idle=0
  // A bite startles him awake.
  if(asleep&&!panel.open)rouse()
 }else idle+=dt
 if(!asleep&&idle>=DOZE_AFTER){asleep=true;egg('doze')}
 doze=clamp(doze+dt*(asleep?.25:-1.5))
 wake=Math.max(0,wake-dt)
 if(asleep&&doze>.6&&(snore-=dt)<=0){snore=3.2;tone(96,72,.8,.02);tone(140,180,.5,.008,.9)}
}
function rouse(){asleep=false;wake=1.8;idle=0;tone(520,880,.12,.05)}
function noteInput(){
 idle=0
 if(!asleep)return false
 rouse();return true
}
// Extra rotation for the upper body: forward slump with nods, then a stretch back.
function dozePose(){
 const nod=doze*.07*Math.pow(Math.max(0,sin(time*.9)),6)
 // A small shiver in a cold downpour.
 const shiver=asleep?0:.005*clamp((sky.rain-.8)*5)*sin(time*37)*(.5+.5*sin(time*1.3))
 const k=wake>0?1-wake/1.8:0
 const jolt=wake>1.55?-.08:0
 const stretch=wake>0?-.16*Math.sin(Math.PI*k)*(k>.15?1:k/.15):0
 return doze*.2+nod+jolt+stretch+shiver
}
function dozeDraw(){
 if(doze>.3){
  c.save();c.font='bold 22px monospace';c.fillStyle=cream
  for(let i=0;i<3;i++){
   const k=(time*.35+i/3)%1
   c.globalAlpha=(doze-.3)/.7*Math.sin(Math.PI*k)
   c.font='bold '+(14+k*14)+'px monospace'
   c.fillText(i%2?'z':'Z',378+k*40+sin(time*2+i)*6,300-k*70)
  }
  c.restore()
 }
 if(wake>1.1){
  c.save();c.globalAlpha=Math.min(1,(wake-1.1)/.3);c.font='bold 34px monospace';c.fillStyle=gold
  c.fillText('!',372,292-(1.8-wake)*20);c.restore()
 }
 if(wake>0&&wake<1.1){
  // A small yawn cloud.
  c.save();c.globalAlpha=Math.sin(Math.PI*wake/1.1)*.6;c.font='italic 16px monospace';c.fillStyle=cream
  c.fillText('yawn',386,300);c.restore()
 }
}

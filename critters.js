// Small animations and secrets: a heron fishing off the island rocks, an
// owl watching from the trees, moths at the lantern, the angler's breath on
// cold nights, a lantern you can put out, and the koi that rises at 4:44.
// Timers use the atmosphere generator fx() and stop when life.off is set.
const heron={state:'gone',t:0,next:90,strike:-1},owl={t:-1,next:70}
const HERON_X=760,HERON_Y=156,OWL_X=1330,OWL_Y=96,KOI_AT=284,KOI_LEN=2

function critterStep(dt){
 heron.t+=dt
 if(heron.state==='in'&&heron.t>4){heron.state='stand';heron.t=0;heron.stay=25+fx()*25}
 else if(heron.state==='stand'){
  if(heron.strike<0&&fx()<dt/7){heron.strike=0}
  if(heron.strike>=0&&(heron.strike+=dt)>1.1){heron.strike=-1;heron.fed=(heron.fed||0)+1}
  if(heron.t>heron.stay||sky.rain>.75)leaveHeron()
 }else if(heron.state==='out'&&heron.t>4)heron.state='gone'
 if(owl.t>=0&&(owl.t+=dt)>16)owl.t=-1
 if(life.off)return
 if(heron.state==='gone'&&sky.rain<.6&&(heron.next-=dt)<=0&&stageFree()){heron.state='in';heron.t=0;heron.next=120+fx()*150}
 if(owl.t<0&&sky.rain<.5&&(owl.next-=dt)<=0&&stageFree()){owl.t=0;owl.next=80+fx()*120;tone(392,370,.35,.02);tone(370,350,.5,.02,.5)}
}
function leaveHeron(){heron.state='out';heron.t=0;heron.strike=-1;tone(260,180,.25,.03)}
// Where the heron is drawn: flying in from the left, standing, or flying off.
function heronPos(){
 if(heron.state==='in'){const k=Math.min(1,heron.t/4);return [HERON_X-520*(1-k),HERON_Y-90*(1-k)*(1-k)]}
 if(heron.state==='out'){const k=Math.min(1,heron.t/4);return [HERON_X+600*k,HERON_Y-130*k*k]}
 return [HERON_X,HERON_Y]
}
function critterClick(u,v){
 if(heron.state==='stand'){
  const [hx,hy]=heronPos()
  if(Math.abs(u-hx)<30&&v>hy-55&&v<hy+8){leaveHeron();egg('heron');say('THE HERON LIFTS OFF, CROAKING',1.8);return true}
 }
 if(owl.t>1&&owl.t<15&&Math.abs(u-OWL_X)<26&&Math.abs(v-OWL_Y)<18){
  owl.t=-1;egg('owl');tone(420,330,.4,.03);say('HOO?',1.2);return true
 }
 if(u>515&&u<615&&v>330&&v<430&&sky.out<=0){snuff();return true}
 return false
}
// L, or clicking a lit lantern between casts, puts it out until you relight it.
function snuff(){
 sky.out=1e9;hiss(900,.08,.4);tone(300,200,.2,.02)
 if(calm())say('LANTERN OUT  /  PRESS L TO RELIGHT',1.6)
}
function lampKey(){
 if(sky.out>0)relight()
 // With the Lantern Eater on, the light only goes out when it takes it.
 else if(!(giant&&fish===EATER))snuff()
}
function koiTime(){const m=clockMin();return m>=KOI_AT&&m<KOI_AT+KOI_LEN&&sky.lamp<.2||storyWants(KOI)&&begun!==''&&sky.lamp<.2}

function heronDraw(){
 if(heron.state==='gone')return
 const [hx,hy]=heronPos(),flying=heron.state!=='stand'
 c.save();c.translate(hx,hy);c.scale(heron.state==='out'?-1.5:1.5,1.5)
 c.globalAlpha=.92
 const body='#9aabb3',dark='#3b464c'
 if(flying){
  const flap=sin(heron.t*7)*9
  c.strokeStyle=dark;c.lineWidth=1.4;c.beginPath();c.moveTo(4,-20);c.lineTo(14,-19);c.stroke()
  c.fillStyle=body;c.beginPath();c.ellipse(0,-20,9,3.5,0,0,PI*2);c.fill()
  c.beginPath();c.moveTo(-3,-21);c.lineTo(4,-21-flap*1.3);c.lineTo(8,-20);c.fill()
  c.strokeStyle=body;c.lineWidth=2.4;c.beginPath();c.moveTo(-8,-21);c.quadraticCurveTo(-11,-23,-13,-21);c.stroke()
  c.strokeStyle='#d8b25a';c.lineWidth=1.4;c.beginPath();c.moveTo(-13,-21);c.lineTo(-19,-20);c.stroke()
 }else{
  const k=heron.strike>=0?Math.sin(Math.PI*Math.min(1,heron.strike/1.1)):0
  c.strokeStyle=dark;c.lineWidth=1.3
  c.beginPath();c.moveTo(-1,0);c.lineTo(0,-13);c.moveTo(2,0);c.lineTo(1,-13);c.stroke()
  c.fillStyle=body;c.beginPath();c.ellipse(2,-18,8,5,-.35+k*.4,0,PI*2);c.fill()
  // The neck uncoils toward the water on a strike.
  const nx=-6-k*12,ny=-34+k*30
  c.strokeStyle=body;c.lineWidth=2.6;c.beginPath();c.moveTo(-3,-21);c.quadraticCurveTo(-9+k*2,-26+k*8,nx,ny);c.stroke()
  box(nx-2,ny-2,4,3,body);box(nx-1,ny-3,5,1,dark)
  c.strokeStyle='#d8b25a';c.lineWidth=1.3;c.beginPath();c.moveTo(nx-1,ny);c.lineTo(nx-8,ny+2+k*4);c.stroke()
  if(k>.85){c.globalAlpha=.7;ring(nx-8,ny+8,6,'#9fdcf0',1.2)}
 }
 c.restore()
}
function owlDraw(){
 if(owl.t<0)return
 const fade=Math.min(1,owl.t/1.2,(16-owl.t)/1.2),blink=Math.sin(owl.t*1.7)>.95?.1:1
 c.save();c.globalAlpha=fade*blink
 glow(OWL_X,OWL_Y,12,'#ffcf5a44')
 box(OWL_X-6,OWL_Y-1,3,3,'#ffd76a');box(OWL_X+3,OWL_Y-1,3,3,'#ffd76a')
 c.restore()
}
// Drawn inside the boat's sway, so they follow the lantern and the angler.
function mothDraw(){
 if(sky.lamp<.6||sky.rain>.5||sky.severe)return
 c.save()
 for(let i=0;i<3;i++){
  const a=time*(2.5+i*.7)+i*2,r=30+12*sin(time*3.1+i)
  const u=564+Math.cos(a)*r,v=384+Math.sin(a)*r*.7+sin(time*9+i)*3
  // Dark wings against the glow, with a lit edge.
  c.globalAlpha=sky.lamp
  const w=sin(time*40+i)>0?10:4
  box(u-w/2,v,w,5,'#2a1f14');box(u-1,v-1,2,7,'#1a130c');box(u-w/2,v,w,1,'#ffe7b0')
 }
 c.restore()
}
function breathDraw(){
 if(asleep||sky.rain<.4)return
 const k=(time%3.4)/1.6
 if(k>=1)return
 c.save();c.globalAlpha=.6*(1-k)*Math.min(1,k*5)
 glow(400+k*30,346-k*16,8+k*14,'#f2f8fb')
 glow(394+k*22,350-k*10,5+k*8,'#f2f8fb')
 c.restore()
}

// Life on the lake: rising fish to cast at, shooting stars, drifting bottles,
// bats, fireflies and the boat that crosses at 3:33. Timers use the atmosphere
// generator fx(), never the gameplay one, and stop when life.off is set.
const life={off:false,riseT:6,starT:40,bottleT:300,batT:30}
const rises=[]
let star=null,bottle=null,bats=null,wish=false
const ghost={gone:false,rang:false}
const GHOST_AT=213,GHOST_LEN=6
const bottleNotes=[
 ['A wet note, signed Ruth','If you are reading this, the lake took another one of my lures. Keep it. It never caught anything for me.'],
 ['A note in pencil','The shore lights went out again. Ours at half past two, the other cabin at a quarter past three, then both at four. It isn\u2019t the wiring. Something is eating them.'],
 ['A note on a torn map','The old pike they call Ironjaw broke my rod in the spring of \u201989. I let him go. I think he remembers.'],
 ['A note, pressed hard','There is a boat that crosses by the gate at 3:33. Somebody in it is looking for somebody. If you see it, wave, and keep your lantern lit.'],
 ['The last note, signed Ruth','To whoever finds the last of these: the fish were never the point. The quiet is. Stay till dawn.']]

function lifeStep(dt){
 chumStep(dt);critterStep(dt);schoolStep(dt);shadowStep(dt)
 for(const r of rises)r.t+=dt
 while(rises.length&&rises[0].t>6)rises.shift()
 if(star&&(star.t+=dt)>1.6)star=null
 if(bats&&(bats.t+=dt)>11)bats=null
 if(bottle){
  bottle.t+=dt;bottle.x-=dt*(11+sky.gust*10)
  if(bottle.x<690)bottle=null
 }
 stageStep(dt)
 if(life.off)return
 const clear=sky.rain<.3&&dawn()<1
 if(sky.rain<.7&&(life.riseT-=dt)<=0){
  life.riseT=5+fx()*9
  if(rises.length<4){rises.push({x:760+fx()*720,y:300+fx()*330,t:0,hit:false});tone(900+fx()*200,600,.05,.012)}
 }
 if(clear&&(life.starT-=dt)<=0&&stageFree()){life.starT=45+fx()*90;star={x0:150+fx()*1100,y0:8+fx()*45,t:0}}
 if(!bottle&&(life.bottleT-=dt)<=0&&stageFree()){life.bottleT=360+fx()*240;bottle={x:1580,y:340+fx()*240,t:0}}
 if(clear&&!bats&&(life.batT-=dt)<=0&&stageFree()){life.batT=60+fx()*80;bats={t:0,y:30+fx()*50,dir:fx()<.5?1:-1}}
}
// A fresh rise near the lure makes the fish there quicker to follow it.
function riseBoost(){
 if(state!=='wait')return 1
 const r=rises.find(r=>r.t<5&&Math.abs(r.x-x)<85&&Math.abs(r.y-y)<45)
 if(!r)return 1
 lure.onRise=true
 if(!r.hit){r.hit=true;if(calm())say('ON THE RISE',.9)}
 return 2.2
}
function wishWeight(w){
 if(!wish)return w
 wish=false;chord(988,1319)
 return +(w*1.3).toFixed(2)
}
function starHead(){
 const k=Math.min(1,star.t/1.1)
 return [star.x0+420*k,star.y0+110*k]
}
function ghostState(){
 const m=clockMin()
 if(ghost.gone||homeBoat>0||m<GHOST_AT||m>=GHOST_AT+GHOST_LEN)return null
 const k=(m-GHOST_AT)/GHOST_LEN
 return {x:1460-1180*k,y:182+sin(time*.8)*1.5,a:Math.min(1,k*8,(1-k)*8)}
}
// Clicks on the sky and water between casts.
function lifeClick(u,v){
 if(state!=='ready'&&state!=='wait')return false
 if(data.chum>0&&chumButton(u,v)){tossChum();return true}
 if(star&&star.t<1.6){
  const [sx,sy]=starHead()
  if(Math.hypot(u-sx,v-sy)<60){
   star=null;wish=true;egg('wish');chord(784,988,1319)
   say('MAKE A WISH  /  YOUR NEXT FISH WILL BE BIGGER',2.2)
   return true
  }
 }
 if(smeltClick(u,v))return true
 const g=ghostState()
 if(g&&g.a>.3&&Math.abs(u-g.x)<70&&Math.abs(v-g.y)<35){
  ghost.gone=true;egg('ghost');hiss(500,.05,1.2);tone(196,150,1.4,.03)
  say('\u2026THERE WAS NO ONE THERE',2.4)
  return true
 }
 if(critterClick(u,v))return true
 if(bottle&&Math.abs(u-bottle.x)<32&&Math.abs(v-bottle.y)<24){
  bottle=null;openBottle();return true
 }
 return false
}
function openBottle(){
 const notes=data.notes||(data.notes=[])
 const i=bottleNotes.findIndex((_,k)=>!notes.includes(k))
 tone(1250,1500,.05,.03);tone(1500,1250,.05,.02,.08);egg('bottle')
 if(i<0){modal('An empty bottle','<p>Only lake water and a little sand this time.</p>',[['Back',closePanel]]);return}
 notes.push(i);data.coins+=20;save()
 const [title,text]=bottleNotes[i]
 modal(title,'<p><i>'+text+'</i></p><small>MESSAGE '+notes.length+' OF '+bottleNotes.length+'  /  +20 coins  /  kept in the journal</small>',[['Back',closePanel]])
}
function notesJournal(){
 const notes=data.notes||[]
 if(!notes.length)return ''
 return '<h3>Messages in bottles \u00b7 '+notes.length+'/'+bottleNotes.length+'</h3>'+
  bottleNotes.filter((_,k)=>notes.includes(k)).map(([t,s])=>'<div class="row"><div>'+t+'<small>'+s+'</small></div></div>').join('')
}
// Things far away: bats, fireflies along the shore, the ghost boat, falling stars.
function hash(i,k){const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)}
function lifeFar(){
 c.save()
 if(star){
  const [hx,hy]=starHead(),k=Math.min(1,star.t/1.1),fade=star.t<1.1?1:1-(star.t-1.1)/.5
  const g=c.createLinearGradient(hx-140,hy-37,hx,hy)
  g.addColorStop(0,'#ffffff00');g.addColorStop(1,'#fff6dd')
  c.globalAlpha=fade*Math.min(1,k*6);c.strokeStyle=g;c.lineWidth=2.4
  c.beginPath();c.moveTo(hx-140,hy-37);c.lineTo(hx,hy);c.stroke()
  glow(hx,hy,10,'#fff6ddaa')
 }
 const flies=sky.rain<.3&&!sky.severe?clamp((.3-sky.rain)/.15)*(1-dawn()):0
 if(flies>0){
  for(let i=0;i<22;i++){
   const u=60+hash(i,1)*1560+sin(time*.4+i)*14,v=150+hash(i,2)*48+sin(time*.7+i*2)*6
   const blink=Math.pow(Math.max(0,sin(time*(.8+hash(i,3))+i*4)),12)
   if(blink<.05)continue
   c.globalAlpha=blink*flies;glow(u,v,7,'#d9ff8a');box(u-1,v-1,2,2,'#f4ffc8')
  }
 }
 const g=ghostState()
 if(g){
  const fog=.45+.4*fogDensity()
  c.globalAlpha=g.a*.5*fog
  c.fillStyle='#b9cfd8'
  c.beginPath();c.moveTo(g.x-46,g.y);c.lineTo(g.x+46,g.y);c.lineTo(g.x+36,g.y+9);c.lineTo(g.x-38,g.y+9);c.fill()
  box(g.x-6,g.y-22,9,22,'#b9cfd8');box(g.x-5,g.y-28,7,7,'#b9cfd8')
  c.globalAlpha=g.a*.7*fog;glow(g.x+30,g.y-10,22,'#8fd6ff66');box(g.x+28,g.y-13,4,5,'#e8fbff')
  c.globalAlpha=g.a*.18*fog;c.save();c.translate(g.x,g.y+22);c.scale(1,.35);glow(0,0,55,'#8fd6ff55');c.restore()
 }
 c.restore()
}
// Things on the water: rise rings and the drifting bottle.
function lifeNear(){
 heronDraw();owlDraw()
 c.save()
 if(bats){
  const k=bats.t/11
  for(let i=0;i<3;i++){
   const u=bats.dir>0?-60+k*1800-i*38:1740-k*1800+i*38,v=bats.y+i*14+sin(bats.t*3+i)*8
   const flap=sin(bats.t*18+i*2)*5
   c.globalAlpha=.95;c.strokeStyle='#04080c';c.lineWidth=2.6
   c.beginPath();c.moveTo(u-11,v-flap*1.3);c.lineTo(u-3,v);c.lineTo(u,v-2);c.lineTo(u+3,v);c.lineTo(u+11,v-flap*1.3);c.stroke()
  }
 }
 for(const r of rises){
  for(let j=0;j<3;j++){
   const k=r.t-j*.5
   if(k<0)continue
   c.globalAlpha=Math.max(0,.8-k*.15)
   ring(r.x,r.y,4+k*(14+r.y*.02),'#9fdcf0',1.6)
  }
  if(r.t<.4){
   // The fish's back and tail break the surface.
   const k=r.t/.4,arc=Math.sin(Math.PI*k)*7
   c.globalAlpha=1-k*.5
   c.strokeStyle='#14262c';c.lineWidth=5
   c.beginPath();c.moveTo(r.x-10,r.y);c.quadraticCurveTo(r.x,r.y-arc*1.6,r.x+10,r.y);c.stroke()
   box(r.x+8+k*4,r.y-arc-4,4,4,'#14262c')
   box(r.x-12,r.y-arc*2,2,2,ice);box(r.x+3,r.y-arc*2.4,2,2,ice)
  }
 }
 if(bottle){
  const b=bottle,bob=sin(b.t*2.2)*2.5,tilt=sin(b.t*1.3)*.25
  c.globalAlpha=.5;ring(b.x,b.y+5,16+sin(b.t*2.2)*2,'#9fdcf0',1.3)
  c.globalAlpha=1;c.translate(b.x,b.y+bob);c.rotate(tilt)
  box(-13,-4,22,9,'#3d6b55');box(-11,-3,18,6,'#5e9a7c');box(9,-2,5,5,'#3d6b55');box(13,-2,4,5,'#a8794a')
  box(-8,-2,12,3,'#efe2bc');box(-10,-3,6,1,'#c9f2dc')
 }
 c.restore()
}

'use strict'
// Lure speeds are independent of the reel upgrade used during fights.
const speeds=['SLOW','STEADY','FAST']
const methods=['Hold on slow','Hold on steady','Two short flicks with a pause','Leave the lure still','Two fast bursts and a sharp jerk',
 'Hold on slow with the rod low · pump the dives','Three short lifts on slow or steady · wait out the tap','On fast, hold and sweep the rod high and low · trace the eight','']
let speed=[0,1,2].includes(data.speed)?data.speed:1,lure
function castLure(){
 enter('wait')
 lure={speed:0,dx:0,dy:0,rest:0,wind:0,lastTap:-10,taps:0,jerk:-10,
       bursts:0,lastBurst:-10,turn:0,track:[],wake:[],nextWake:0,nextClick:0,
       target:-1,interest:0,following:false,lifts:0,lastLift:-10,
       sweeps:0,lastSweep:-10,sweepDir:0,pivot:aim,extreme:aim,castY:y}
 casts++;data.casts=(data.casts||0)+1
 castSecrets()
}
// Speed can be set any time between the title and a bite, and is remembered.
function changeSpeed(n){
 if(state==='title'||panel.open)return
 speed=clamp(n,0,2);data.speed=speed;save();showSpeed()
 if(lure&&state==='wait'){lure.wind=0;lure.bursts=0}
 tone(350+speed*170)
}
canvas.addEventListener('wheel',e=>{
 if(panel.open||!e.deltaY)return
 e.preventDefault()
 if(noteInput())return
 changeSpeed(speed-Math.sign(e.deltaY))
},{passive:false})
let speedShown=-9
function showSpeed(){speedShown=performance.now();const b=document.querySelector('#pace');if(b)b.lastElementChild.textContent=speeds[speed]}
showSpeed()
function stopWinding(){
 // Short lifts on slow or steady draw walleye. Longer holds stay with bluegill and trout.
 if(speed<2&&lure.wind>=.28&&lure.wind<=.8){
  lure.lifts=age-lure.lastLift<2.2?lure.lifts+1:1
  lure.lastLift=age
 }
 if(speed===2&&lure.wind>=.09&&lure.wind<=.86){
  lure.bursts=age-lure.lastBurst<1.6?lure.bursts+1:1
  lure.lastBurst=age
 }
 lure.wind=0
}
function twitch(e){
 if(state!=='wait'||panel.open)return
 const l=lure
 // Integrate motion over a short window so a flick works at different polling rates.
 const scale=941/canvas.getBoundingClientRect().height
 const now=e.timeStamp
 l.track=l.track.filter(p=>now-p.t<145)
 l.track.push({t:now,x:e.clientX,y:e.clientY})
 const dx=(l.track.length===1?e.movementX:e.clientX-l.track[0].x)*scale
 const dy=(l.track.length===1?e.movementY:e.clientY-l.track[0].y)*scale
 flick(dx,dy)
}
// A sharp twitch of the lure, from a mouse flick or the phone's FLICK button.
function flick(dx,dy){
 const l=lure,length=Math.hypot(dx,dy)
 if(length<42)return
 if(speed===2&&length>=100)l.jerk=age
 if(age-l.lastTap<.21)return
 l.taps=age-l.lastTap<1.5?l.taps+1:1
 l.lastTap=age;l.wind=0;l.rest=0
 l.dx=clamp(dx*3,-390,310);l.dy=clamp(dy*3,-390,390)
 l.turn=1;tone(410,235,.09,.045)
}
function workLure(dt){
 const l=lure
 l.speed+=((held?[46,91,183][speed]:0)-l.speed)*dt*12
 l.wind=held?l.wind+dt:0
 l.rest=held?0:l.rest+dt
 l.dx*=Math.exp(-dt*8);l.dy*=Math.exp(-dt*8);l.turn*=Math.exp(-dt*6)
 x=clamp(x+(l.dx-l.speed)*dt,660,1550)
 y=clamp(y+(l.dy+(435-y)*l.speed/Math.max(100,x-646))*dt,250,690)
 if(x<680){reset();say('LURE BACK  /  CAST AGAIN',1.3);return}
 if(held){
  crank+=dt*(5+speed*4)
  if(age>=l.nextClick){tone(530+speed*135,180,.04,.036);l.nextClick=age+.15-speed*.045}
 }
 if(age>l.nextWake){
  l.wake.push({x,y,t:age})
  l.nextWake=age+(l.speed>9||l.turn>.1?.08:.36)
 }
 l.wake=l.wake.filter(p=>age-p.t<.85)
 // Commit only after a fish has followed the moving bait. Changing rhythm
 // before that point draws a different species.
 trackSweeps(l)
 if(giantNear(dt))return
 if(!l.following){
  let target=-1
  if(lanternReady)target=LANTERN
  else if(unlocked(7)&&speed===2&&held&&l.sweeps>=3&&age-l.lastSweep<1.2)target=7
  else if(unlocked(6)&&speed<2&&!held&&l.lifts>=3&&age-l.lastLift<2.2)target=6
  else if(unlocked(5)&&held&&speed===0&&aim>600&&l.wind>.24)target=5
  else if(speed===2&&l.bursts>=2&&age-l.lastBurst<1.6&&age-l.jerk<2.6)target=4
  else if(speed!==2&&!held&&l.taps>=2&&age-l.lastTap<1.4)target=2
  else if(held&&speed<2&&l.wind>.24)target=speed
  else if(l.rest>.75)target=3
  if(target!==l.target){l.target=target;l.interest=0}
  if(target>=0)l.interest+=dt*(accurate?1.24:1)*riseBoost()*chumBoost()*schoolBoost()*moodGain('bite')*(charmOn('glass')&&sky.rain>.6?1.33:1)/[1.55,1.48,.78,3.4,.67,1.6,1.2,.9,1,1][target]
  if(l.interest>=.72){l.following=true;tone(280,430,.13)}
 }
 if(!l.following)return
 l.interest+=dt*.58
 if(l.interest<1)return
 fish=l.target
 // Rare junk instead of a fish, never in the first dozen casts of a session.
 if(casts>12&&fish!==LANTERN&&fx()<1/150){oddity();return}
 // In a severe storm, something huge sometimes takes the lure instead.
 if(sky.severe&&fish!==LANTERN&&fx()<.3)fish=STURGEON
 // While the cabin lights are out on schedule, about one bite in three is that blackout's fish.
 {const b=blackout();if(b&&fish!==LANTERN&&fish!==STURGEON&&fx()<1/3)fish=b.fish}
 // Tactics: a lure worked through a rise after 3:00 can draw a gar; a paused lure on a dry night, a bowfin.
 if(fish<REGULAR&&l.onRise&&clockMin()>=180&&fx()<.35)fish=GAR
 else if(fish===3&&sky.rain<.3&&fx()<.3)fish=BOWFIN
 // Smallmouth near the far rocks; perch on a steady retrieve on dry nights, and nearly always from a school.
 if(fish<REGULAR&&nearRocks()&&fx()<.35)fish=SMALLMOUTH
 else if(fish<REGULAR&&inSchool()&&fx()<.75)fish=PERCH
 else if(fish===1&&sky.rain<.3&&fx()<.2)fish=PERCH
 fish=waterFish(fish)
 // Any bite at 4:44 with the lantern dark is the ghost koi.
 if(koiTime()&&fish!==LANTERN)fish=KOI
 fish=storyFish(fish)
 noteBite()
 // Legends only appear once the angler has some experience.
 boss=pickLegend(fish)
 if(fish===LANTERN)lanternReady=false
 weight=heavier(+(species[fish][1]*(boss>=0?1.15+.3*rand():.32+.68*rand())).toFixed(2))
 buzz(70)
 if(fish===6){tapsLeft=boss===6?2:1;enter('tap');splash(5);tone(700,640,.06,.05);return}
 enter('bite');splash(18);chord(880,1175)
}
// Count wide rod sweeps (more than 150 px between turns) while winding on fast.
function trackSweeps(l){
 if(!held||speed!==2){l.pivot=l.extreme=aim;l.sweepDir=0;return}
 const d=aim-l.extreme
 if(!l.sweepDir){if(Math.abs(aim-l.pivot)>20){l.sweepDir=Math.sign(aim-l.pivot);l.extreme=aim}return}
 if(d*l.sweepDir>0){l.extreme=aim;return}
 if(Math.abs(d)>40){
  if(Math.abs(l.extreme-l.pivot)>150){l.sweeps=age-l.lastSweep<1.2?l.sweeps+1:1;l.lastSweep=age}
  l.pivot=l.extreme;l.extreme=aim;l.sweepDir*=-1
 }
}
function lureWater(){
 const l=lure
 for(const p of l.wake){
  let k=age-p.t
  c.globalAlpha=(1-k/.85)*.73
  ring(p.x,p.y,5+k*46,ice)
 }
 c.globalAlpha=1
 if(l.interest>.08){
  // A V-shaped disturbance approaches the bait from open water.
  const f=clamp(l.interest),side=x>1330?-1:1
  const u=x+side*(1-f)*212,v=y+(y>505?-1:1)*(1-f)*98+sin(age*9)*4
  c.globalAlpha=clamp(f*1.55)
  for(let i=0;i<3;i++){
   let a=u+side*i*10
   line(a,v,a+side*36,v-11,ice,2)
   line(a,v,a+side*42,v+10,ice,2)
  }
  ring(u,v,13+sin(age*8)*5,cream);c.globalAlpha=1
 }
}
function lureHud(){
 const l=lure
 const status=l.following?(held?'FOLLOWING  /  RELEASE NOW':'FOLLOWING  /  GET READY'):l.target>=0?species[l.target][0].toUpperCase()+'  /  INVESTIGATING':
  speed===2?'SHORT BURSTS + A SHARP JERK':l.taps&&age-l.lastTap<1.5?'PAUSE AND FLICK AGAIN':'HOLD TO REEL OR LET IT SINK'
 label(steadyText(status),phone?850:770,27,l.following?gold:ice)
 // On a phone the speed button shows this.
 if(phone||!speedTip())return
 speeds.forEach((name,i)=>label(name,833,23,i===speed?gold:'#87aeb6',836+(i-1)*175))
 label('WHEEL OR 1–3  /  SPEED     J  /  LURE GUIDE',891,22)
}

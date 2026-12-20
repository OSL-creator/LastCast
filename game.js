'use strict'
const canvas=document.querySelector('canvas'), panel=document.querySelector('dialog')
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), rand=Math.random
const species=[
 // name, maximum kg, run length, recovery, force, flank, stripe
 ['Bluegill',1.2,.85,2.6,.46,'#78978a','#ffbf54'],
 ['Rainbow trout',3.8,1,2,.62,'#85a8a8','#f39c97'],
 ['Largemouth bass',6,.75,1.45,.74,'#a1b266','#395348'],
 ['Mirror carp',12,1.8,2.35,.58,'#e0a449','#fff1bc'],
 ['Northern pike',17,1.1,1.45,.85,'#729474','#e6d891'],
 // Unlocked through play.
 ['Channel catfish',20,2.4,2.2,.66,'#6f7a72','#c9c2a4'],
 ['Walleye',5,.9,1.8,.55,'#b5a35c','#efe3a8'],
 ['Muskellunge',25,1.2,1.5,.86,'#8f9f78','#3e5440'],
 // Hidden. Only rises to a lure cast into moonlight.
 ['Lantern fish',3,1,2,.5,'#9fe8e0','#fff6c8'],
 // Hidden. Only comes up from the deep during a severe storm.
 ['Lake sturgeon',40,2.2,2,.7,'#6d7a7e','#b8c2c0'],
 // Hidden. Each bites only while the cabin lights are out on schedule.
 ['Black crappie',2,.8,2.2,.5,'#9aa58a','#2f3a33'],
 ['Burbot',8,1.4,2.4,.62,'#7d6e4c','#4a3d28'],
 ['American eel',4,1.6,2,.6,'#5e6a4a','#c9c39a'],
 // Hidden. Each answers a tactic: casting to rises late at night, or a paused lure on dry nights.
 ['Longnose gar',9,1.5,2.2,.6,'#8a8f6a','#3f4630'],
 ['Bowfin',7,1.4,2.3,.62,'#5d6b4a','#2c3522'],
 // Hidden. Rises at 4:44 for anglers who sit in the dark.
 ['Ghost koi',6,1.2,2,.55,'#eef3f4','#ff8a5c'],
 // Hidden. Found by tactics: cast to the far rocks, or follow a school.
 ['Smallmouth bass',4,1.2,2.4,.55,'#8a7442','#3e3420'],
 ['Yellow perch',1.5,.8,2.2,.5,'#c9b24a','#2f3a1e'],
 // Bosses. Each crosses the lake as a huge shadow (giants.js).
 ['The Tollkeeper',180,1.3,4.6,.72,'#5c6c74','#a9b7b4'],
 ['Grandmother Coil',60,1.4,4.2,.6,'#848c5e','#d8d3a2'],
 ['The Lantern Eater',95,1.2,3.8,.72,'#6a6f48','#c7a24a'],
 // Hidden. Each lives in one place you can row to (waters.js).
 ['Tench',4.5,1.1,3,.56,'#6f7f3e','#c9a94a'],
 ['Lake trout',22,1.5,3.4,.66,'#5f7482','#dfe8ea'],
 ['Snapping turtle',16,1.3,2.5,.62,'#5d6b3c','#c9b678']]
const REGULAR=8, LANTERN=8, STURGEON=9, CRAPPIE=10, BURBOT=11, EEL=12, GAR=13, BOWFIN=14, KOI=15, SMALLMOUTH=16, PERCH=17, TOLL=18, COIL=19, EATER=20, TENCH=21, LAKER=22, TURTLE=23
function isGiant(f){return f>=TOLL&&f<=EATER}
// Legendary individuals. Each one has a trick the ordinary fish never use.
const bosses=[
 {fish:1,name:'Ghostgill',trick:'VANISHES ON RUNS, LEAPS TWICE'},
 {fish:2,name:'Thunderback',trick:'THROWS SLACK HOOKS IN THE AIR'},
 {fish:3,name:'The Duchess',trick:'DIVES INTO THE WEEDS'},
 {fish:4,name:'Old Ironjaw',trick:'TURNS THREE TIMES'},
 {fish:5,name:'Rusthook',trick:'SULKS DEEP AND LONG'},
 {fish:0,name:'Sunny Jim',trick:'DARTS SO FAST COUNTERS ARE HALF AS LONG'},
 {fish:6,name:'Glasseye',trick:'TAPS TWICE BEFORE THE TAKE'},
 {fish:7,name:'The Widow',trick:'SIX PASSES, AND SHE CHANGES DIRECTION'},
 {fish:4,name:'Stormcaller',trick:'BITES IN STORMS, THUNDER JOLTS THE LINE',storm:true}]
// Ordinary legends turn up on about 8% of bites once the angler has landed 8 fish.
// Stormcaller only bites in a thunderstorm, and then on a quarter of pike bites.
function pickLegend(f){
 if(totalCatches()<8)return -1
 const pool=bosses.map((_,i)=>i).filter(i=>bosses[i].fish===f&&(!bosses[i].storm||storming()))
 const wild=pool.find(i=>bosses[i].storm)
 if(wild!==undefined&&fx()<.25)return wild
 const calm=pool.filter(i=>!bosses[i].storm)
 return calm.length&&fx()<.08*moodGain('legend')?calm[Math.floor(fx()*calm.length)]:-1
}
// Legends, muskellunge and the hidden fish give a shorter bite and a narrower net.
// Bosses do not: the fight is hard enough.
function rare(){return boss>=0||fish>=7&&fish<TOLL}
const unlockRules={
 5:{text:'Catch all five lake species',test:()=>[0,1,2,3,4].every(i=>caughtCount(i)),progress:()=>[0,1,2,3,4].filter(i=>caughtCount(i)).length+'/5 species'},
 6:{text:'Land 10 fish',test:()=>totalCatches()>=10,progress:()=>Math.min(10,totalCatches())+'/10 fish'},
 7:{text:'Earn 8 trophies',test:()=>trophyCount()>=8,progress:()=>Math.min(8,trophyCount())+'/8 trophies'}}
const unlockNews={
 5:'It hides on the bottom: hold on slow with the rod low (mouse near the bottom). When it dives, pump with short lifts. A long hold snaps the line.',
 6:'It nibbles before it bites: wind on slow or steady in three short lifts. Wait out the light tap and hook the second pull.',
 7:'On fast, hold and sweep the rod high and low. At the boat it circles: trace the figure eight before you can net it.'}
const trophyNames=['Caught','Trophy weight','A grade'], trophyCoins=[40,80,120]
const lures={red:['Red & cream',0,'#ff7354','#ffedc7'],chartreuse:['Chartreuse',200,'#c8f04a','#2d4a1c'],pearl:['Pearl',300,'#f2eee2','#7f9fb8'],firetiger:['Firetiger',400,'#ff9a2e','#3f7a2a']}
const lamps={amber:['Amber glass',0,'#ff8b23','#ffac45'],rose:['Rose glass',350,'#ff5f86','#ff9ab0'],moon:['Moon glass',450,'#7fc8ff','#bfe6ff'],ember:['Ember glass',500,'#ff4a1c','#ff8a4a'],ruth:['Ruth’s lantern',0,'#ffd27a','#fff2cf'],dawn:['First light',0,'#ff9f8a','#ffe3c8']}
const oddities=[
 ['Old boot','Size eleven. Still laced.'],
 ['Rusty tackle box','Inside: one dry match and a photo of a very large fish.'],
 ['Message in a bottle','"If you found this, the big one is still out there. Keep casting."'],
 ['Pocket watch','Stopped at 4:44. It is still warm.']]
const key='lastcast.v1'
let data={coins:0,streak:0,best:0,records:{},gear:[0,0,0],mute:false}, volatile=false
// The Windows version keeps the save in a file (desktop/saves.js).
const disk=()=>window.desktop||localStorage
try{Object.assign(data,JSON.parse(disk().getItem(key)))}catch{volatile=true}
const stored=()=>{try{return disk().getItem(key)}catch{return null}}
let wrote=stored()
function save(){try{const s=JSON.stringify(data);disk().setItem(key,s);wrote=s}catch{volatile=true}}
// The hour is saved on a timer and when the page is hidden. If another tab has saved
// since, its progress is newer than ours and stays.
function saveClock(){if(stored()!==wrote)return;data.clock=Math.floor(time-still);save()}
// Version 2 adds trophies, cosmetics, bosses and secrets. Old saves keep everything
// and their earlier catches count toward trophies and unlocks (without back pay).
function migrate(){
 if(data.v>=2)return
 data.v=2
 data.trophies={};data.owned=['red','amber'];data.lure='red';data.lamp='amber'
 data.odd=[];data.eggs=[];data.bosses={}
 species.slice(0,REGULAR).forEach(([name,max])=>{
  const r=data.records[name]
  if(r)data.trophies[name]=[r.n>0,r.kg>=max*.8,r.score>=75].map(Number)
 })
}
migrate()
function caughtCount(i){const r=data.records[species[i][0]];return r?r.n:0}
function totalCatches(){return species.slice(0,REGULAR).reduce((n,_,i)=>n+caughtCount(i),0)}
function trophyCount(){return Object.values(data.trophies).reduce((n,t)=>n+t.reduce((a,b)=>a+b,0),0)}
function unlocked(i){return i<5||i>=REGULAR||caughtCount(i)>0||storyWants(i)||(unlockRules[i]&&unlockRules[i].test())}
function master(){return trophyCount()>=REGULAR*3}
let ac,bus,noise,ambience=[]
let audioFailed=false
function audio(){
 if(audioFailed)return
 try{startAudio()}catch{
  audioFailed=true
  if(bus)bus.disconnect()
  ac=null
 }
}
function startAudio(){
 if(!ac && window.AudioContext){
  ac=new AudioContext();bus=ac.createGain();bus.connect(ac.destination)
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  let a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=rand()*2-1
  ambience=[hiss(900,.09,0),hiss(4600,.018,0),hiss(380,0,0)]
 }
 if(ac){ac.resume().catch(()=>{});bus.gain.value=loudness()}
}
function hiss(freq,vol,d){
 if(!ac)return
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 s.buffer=noise;s.loop=!d;f.frequency.value=freq;g.gain.value=vol
 s.connect(f).connect(g).connect(bus);s.start()
 if(d){g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);s.stop(ac.currentTime+d)}
 return g
}
function tone(hz,end=hz,d=.12,v=.08,delay=0){
 if(!ac)return
 let s=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 s.type='triangle';s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+d)
 s.connect(g).connect(bus);s.start(t);s.stop(t+d)
}
function chord(...notes){notes.forEach((n,i)=>tone(n,n,.44,.1,i*.095))}
let guided=!data.trained, crank=0, lean=0
// Set by touch.js on a touchscreen.
let phone=false
let state='title',age=0,time=0,held=false,aim=445,power=0,x=1200,y=445,
 spotX=1240,spotY=445,fish=1,weight,accurate=false,perfect=false,tension=.5,dist,energy,stress,
 phase,remaining,dir,counter,rod=0,fightTime,counters,mistakes,tick=0,
 shake=0,particles=[],trail=[],
 boss=-1,eight=null,casts=0,tapsLeft=1
// Atmosphere and secrets draw from their own sequence so they never shift gameplay randomness.
let fxSeed=(Date.now()%2147483647)||1
const fx=()=>(fxSeed=fxSeed*16807%2147483647)/2147483647
function enter(s){state=s;age=0;held=false}
function bossOf(){return boss>=0?bosses[boss]:null}
function fishName(){return boss>=0?bosses[boss].name:species[fish][0]}
function splash(n=22){
 hiss(1850,.32,.45);tone(270,68,.23)
 for(let i=0;i<n;i++)particles.push({x,y,vx:rand()*420-210,vy:-80-rand()*290})
}
function reset(){
 enter('ready');spotX=950+rand()*500;spotY=300+rand()*340;rod=0;power=0
}
function lose(reason,tip){
 if(isGiant(fish))giantLost()
 data.streak=0;data.tonight.lost++;save();talk('lose');enter('lost');chord(294,220,147);say(reason+'  /  '+tip,2.2)
}
function press(){
 if(scene){sceneNext();return}
 if(panel.open||cardDue)return
 audio()
 if(state==='dip'){smeltDip();return}
 if(state==='ready'){enter('charge');power=0;tone(260,560,.35)}
 else if(state==='wait'){if(tapReel()&&held){stopWinding();held=false}else held=true}
 else if(state==='tap')lose('SPOOKED','WAIT FOR THE SECOND PULL')
 else if(state==='bite'){
  if(fish===GAR&&!garStrike())return
  newFish();newGiant();perfect=age<.36;enter('fight');held=true;splash(40);shake=8
  if(giant){chord(110,131,165,220);shake=14}
  else if(boss>=0){say('LEGEND · '+bossOf().name.toUpperCase()+'  /  '+bossOf().trick,2.4);chord(220,330,440,660);shake=12}
  else say(perfect?'PERFECT HOOK':'HOOKED',.85)
  chord(440,660,880)
  tension=.38;stress=0;dist=Math.max(giant?260:95,x-670);energy=1;fightTime=counters=mistakes=0
  phase='rest';remaining=giant?4.2:1.55;counter=false;dir=1
 }else if(state==='fight')held=!(tapReel()&&held)
 else if(state==='net'){
  if(inGold(netPosition()))land()
  else lose('MISSED NET','FISH ESCAPED')
 }
}
function release(){
 if(tapReel())return
 if(state==='wait'&&held)stopWinding()
 held=false
 if(state!=='charge')return
 x=820+power*730;y=aim;accurate=Math.hypot(x-spotX,(y-spotY)*1.45)<76
 fish=-1
 enter('flight');hiss(2300,.19,.52);tone(270,850,.27)
}
function canCounter(){
 // Catfish are pumped, not countered.
 return state==='fight' && phase==='run' && !counter && swim.window>0 && fish!==5 && fish!==COIL
}
function steer(value){
 aim=clamp(value,255,705)
}
function netPosition(){return .5+.5*Math.cos(age*netSpeed())}
// The middle 18 of the 32 gauge segments are gold, or the middle 12 for rare fish.
function inGold(k){const wide=charmOn('cork')?1:0;return rare()&&!guided?k>=(10-wide)/32&&k<(22+wide)/32:k>=(7-wide)/32&&k<(25+wide)/32}
function netSpeed(){return guided?2:rare()?4.6:3.7}
function biteWindow(){return (guided?3:isGiant(fish)?1.8:rare()?.75+.08*data.gear[2]:1.12+.12*data.gear[2])+(charmOn('bell')?.25:0)}
function fight(dt){
 // Slow the lesson's counter window without ever stopping flight or line physics.
 if(guided && phase==='run' && !counter)dt*=.58
 const [,max,run,rest]=species[fish]
 fightTime+=dt;remaining-=dt
 if(remaining<=0){
  if(phase==='rest'){
   dir=y>550?-1:y<360?1:rand()<.5?1:-1
   phase='warn';remaining=.95;tone(355,610,.35);askMove()
  }else if(phase==='warn'){
   startRun();swingBase();phase='run';remaining=run*(boss===4?1.7:boss===3?1.45:1);counter=false;splash();shake=5
  }else{phase='rest';remaining=rest*(.84+rand()*.32);counter=false;tone(435,320)}
 }
 // A move made during the warning counts as the run begins.
 if(swing.done&&canCounter())counterHit()
 const running=phase==='run', opposed=rod*dir<-.45||counter&&swing.brace
 // A burbot playing dead hardly pulls at all.
 const pull=advanceFish(dt)*(swim.still>0?.1:1)*giantPull()
 let extra=0
 if(fish===5)extra=pumpCatfish(dt,running)
 if(boss===2)extra+=weedSnag(dt)
 if(fish===SMALLMOUTH&&bowToJump(dt))return lose('THREW THE HOOK','BOW TO THE JUMP  /  LET GO WHILE IT LEAPS')
 if(fish===BURBOT)burbotStill(dt)
 if(fish===BOWFIN)bowfinStep(dt)
 if(fish===TENCH)extra+=tenchDig(dt)
 if(fish===LAKER)extra+=lakerLead(dt)
 if(giant){extra+=giantStep(dt);if(state!=='fight')return}
 // Stormcaller: each thunderclap jolts the line. Holding through it overloads the rod.
 if(swim.jolt>0){swim.jolt-=dt;extra+=held?4:.35}
 // Reel torque and fish pull load the rod. Drag bleeds pressure as the spool slips.
 tension=clamp(tension+dt*((held?.53:-.18)+pull+extra-.61*tension-data.gear[0]*.035),0,1.1)
 if(guided){
  // Gentle drag near the limits keeps the line safe but responsive.
  tension+=dt*(Math.max(0,.26-tension)*6-Math.max(0,tension-.73)*6)
  tension=clamp(tension,.13,.96)
 }
 // A slack line is safe while a burbot plays dead, and for a moment after.
 const danger=tension>=1||tension<.105&&!(swim.still>0||swim.grace>0)
 stress=Math.max(0,stress+dt*(danger?1:-2))
 if(danger)mistakes+=dt
 if(stress>(tension>=1?.34+.08*data.gear[0]:.65+(perfect?.26:0)))return lose(tension>=1?'LINE SNAPPED':'LOOSE HOOK',tension>=1?(fish===5?'PUMP WITH SHORT LIFTS':'LET GO ON RUNS'):'REEL SOONER')
 // Black crappie: a paper mouth tears if the line stays in the red.
 if(fish===CRAPPIE){
  swim.tear=tension>.8?(swim.tear||0)+dt:Math.max(0,(swim.tear||0)-dt*2)
  if(swim.tear>.35)return lose('HOOK TORE OUT','PAPER MOUTH  /  STAY OUT OF THE RED')
 }
 // American eel: reeling twists the line. Let go to let it unwind.
 if(fish===EEL){
  swim.twist=clamp((swim.twist||0)+dt*(held?.3:-.5))
  if(swim.twist>=1)return lose('LINE KINKED','LET IT UNWIND')
 }
 // Thunderback shakes a slack hook loose while airborne.
 if(boss===1){
  swim.slackAir=swim.z>20&&tension<.3?(swim.slackAir||0)+dt:0
  if(swim.slackAir>.3)return lose('HOOK THROWN','KEEP IT TIGHT IN THE AIR')
 }
 if(tension>.2&&!giant)energy=clamp(energy-dt*tension*(.135+Number(opposed&&running)*.14)*(boss>=0?.72:1))
 let gain=(held&&tension>.12&&!swim.snag?1:0)*(84+data.gear[1]*9)*(1.38-energy*.69)*(perfect?1.09:1)*gulpGain()*giantGain()*waterGain()/(1+.055*Math.min(fish,5)+.12*weight/max)
 swimDistance(dt,pull,gain)
 // A boss will not come to the boat until it is beaten, and stays in view.
 if(giant)dist=clamp(dist,giant.hp>0?150:0,600)
 if((tick-=dt)<0){
  if(held||running){tone(held?580+tension*490:320,180,.05,.055);hiss(2500,.06,.045)}
  tick=held?.078-tension*.036:.12
  if(swim.z<22)trail.push({x:x+60,y,t:time})
 }
 if(dist<=0&&swim.final&&remaining>0&&phase==='rest'&&swim.z===0){
  phase='rest';chord(523,784)
  if(fish===7){enter('eight');eight={done:0,want:aim<400?1:-1,cx:x,cy:y,need:boss===7?6:4,a0:0,t0:-1};say('IT CIRCLES THE BOAT',1.2)}
  else enter('net')
 }
}
// Burbot: goes still now and then. Reeling while it lies still makes it bolt.
function burbotStill(dt){
 const s=swim
 if(s.still>0){
  s.still-=dt
  if(held)s.stillHeld=(s.stillHeld||0)+dt
  if(s.still<=0){
   s.grace=1
   if(s.stillHeld>.35){s.bolts=(s.bolts||0)+1;dist=Math.min(800,dist+90);tension=Math.min(1.05,tension+.3);say('IT BOLTS!',.9);splash(20);shake=8}
   else say('IT WAKES',.6)
   s.stillHeld=0
  }
  return
 }
 s.grace=Math.max(0,(s.grace||0)-dt)
 s.nap=(s.nap??4)-dt
 if(phase==='rest'&&s.nap<=0&&!s.final){s.still=1.6+rand()*.6;s.nap=5+rand()*3;tone(200,160,.3,.05)}
}
// Catfish dive: short lifts gain on the fish, a lift held too long overloads the line.
function pumpCatfish(dt,running){
 const s=swim
 let extra=0
 if(held){
  s.hold=(s.hold||0)+dt
  if(running&&s.hold>1)extra=1.5
 }else if(s.hold){
  if(running&&s.hold>.22&&s.hold<=1){
   s.pumps=(s.pumps||0)+1;counters++;energy=clamp(energy-.07);dist=Math.max(0,dist-18)
   say('PUMP',.45);tone(300,520,.12,.07)
  }
  s.hold=0
 }
 return extra
}
// The Duchess drags the line into weeds during rests. Reeling into a snag loads the line.
function weedSnag(dt){
 const s=swim
 if(s.snag){
  s.snag-=dt
  if(s.snag<=0){s.snag=0;say('FREE OF THE WEEDS',.8);tone(520,700)}
  // The weeds keep the line taut while you wait it out.
  return held?1.6:.3
 }
 s.weeds=(s.weeds||3)-dt
 if(phase==='rest'&&s.weeds<=0&&!s.final){s.snag=1.3;s.weeds=4+rand()*2;say('SNAGGED  /  LET GO',1.3);tone(140,90,.3,.1)}
 return 0
}
// Musky at the boat: trace the figure eight until it gives up, then net it.
function figureEight(){
 const e=eight,limit=(guided?10:7)*e.need/4
 // The Widow reverses halfway and circles back faster.
 const a=e.t0<0?age*2.6:e.a0-(age-e.t0)*3.6
 x=e.cx-20+95*Math.sin(a);y=455+70*Math.sin(2*a);swim.vy=140*Math.cos(2*a);swim.tail+=.3
 dir=e.want<0?1:-1
 if(e.want<0&&aim<330||e.want>0&&aim>610){
  e.done++;e.want*=-1;tone(520+e.done*90,700+e.done*90,.12);splash(8)
  if(boss===7&&e.done===3){e.a0=a;e.t0=age;say('SHE TURNS!',1);splash(16);shake=6}
  if(e.done>=e.need){enter('net');say('IT TIRES',.8);chord(523,784)}
 }else if(age>limit)lose('MUSKY SHOOK FREE','KEEP THE EIGHT GOING')
}
function step(dt){
 time+=dt;age+=dt
 const reeling=state==='fight'&&held
 if(reeling)crank+=dt*(8+4*tension)
 const strain=state==='fight'?tension*.08+swim.load*.11+swim.kick*.065+swim.impact*.03:0
 lean+=(strain-lean)*dt*7
 floatStep(dt);shake*=Math.exp(-dt*10)
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=820*dt}
 particles=particles.filter(p=>p.vy<350);trail=trail.filter(p=>time-p.t<.8)
 rod+=(clamp((aim-470)/175,-1,1)-rod)*dt*10
 rodSideStep(dt)
 switch(state){
 case 'charge':power=(1-Math.cos(age*2.45))/2;break
 case 'flight':
  if(age>.48){
   castLure();splash()
   if(accurate){say('PERFECT CAST',.88);chord(523,784)}
  }break
 case 'wait':workLure(dt);break
 case 'tap':
  if(age>1.05){
   // Glasseye taps twice before the take.
   if(--tapsLeft>0){enter('tap');splash(5);tone(700,640,.06,.05)}
   else{enter('bite');splash(18);chord(880,1175)}
  }break
 case 'bite':if(age>biteWindow())lose('MISSED BITE','CLICK ON HOOK');else if(garBounced())lose('HOOK BOUNCED OFF','BONY MOUTH  /  STRIKE TWICE, FAST');break
 case 'fight':fight(dt);break
 case 'eight':figureEight();break
 case 'lost':if(age>2.2)reset()
 }
 skyStep(dt)
 if(state!=='title')nightStep(dt)
 dozeStep(dt)
}

function modal(title,body,buttons){
 held=false
 if(state==='charge')enter('ready')
 panel.innerHTML='<h2>'+title+'</h2>'+tapText(body)+(volatile?'<small>Storage unavailable. Session only.</small>':'')+'<footer></footer>'
 for(let [text,action] of buttons){
  let b=document.createElement('button');b.textContent=text;b.onclick=action;panel.querySelector('footer').append(b)
 }
 // On a phone a new card waits for every finger to lift. Opened under a thumb, it can leave
 // that touch unfinished and the next ones dead.
 if(phone&&!panel.open&&fingersDown())cardDue=1
 else openCard()
}
// Seconds a waiting card may still wait. The lake stands still meanwhile.
let cardDue=0
function openCard(){
 cardDue=0;held=false
 // Older Safari refuses to open a card that is already open, as when the shop follows a catch.
 if(panel.open)return
 if(phone)dropFingers()
 panel.showModal()
 // The dialog scrolls to its first enabled button, which can be at the bottom of the shop.
 panel.scrollTop=0
}
// A phone's Back gesture can close a card without asking first.
panel.addEventListener('close',()=>{if(state==='caught'&&!panel.open&&!cardDue)closePanel()})
function closePanel(){panel.close();if(state==='caught'){floatCalm();reset()}}
function land(){
 if(guided){data.trained=true;guided=false}
 enter('caught');chord(523,659,784,1046)
 const name=species[fish][0],r=data.records[name]||{n:0,kg:0,score:0}
 const score=Math.round(50+15*accurate+15*perfect+Math.min(20,counters*10)-mistakes*15)
 const grade=s=>s>=99?'S+':s>=90?'S':s>=75?'A':s>=60?'B':s>=45?'C':'D'
 data.streak++;data.best=Math.max(data.best,data.streak)
 let coins=Math.round((24+(isGiant(fish)?40:weight)*6+score*.4)*(1+Math.min(10,data.streak-1)*.1))
 const before=species.map((_,i)=>unlocked(i)), extras=[]
 data.records[name]={n:r.n+1,kg:Math.max(weight,r.kg),score:Math.max(score,r.score),grade:grade(Math.max(score,r.score))}
 if(fish<REGULAR){
  // Each trophy pays once, the first time it is earned.
  const t=data.trophies[name]||[0,0,0]
  ;[1,weight>=species[fish][1]*.8,score>=75].forEach((ok,k)=>{
   if(ok&&!t[k]){t[k]=1;coins+=trophyCoins[k];extras.push('TROPHY · '+trophyNames[k]+' (+'+trophyCoins[k]+')')}
  })
  data.trophies[name]=t
 }
 if(boss>=0){
  const b=bossOf(),first=!data.bosses[b.name]
  data.bosses[b.name]=Math.max(weight,data.bosses[b.name]||0)
  coins+=first?300:100;extras.unshift('LEGEND LANDED · '+b.name+' (+'+(first?300:100)+')')
 }
 if(isGiant(fish))coins+=giantWon(extras)
 if(fish===LANTERN)egg('lantern')
 if(fish===STURGEON)egg('sturgeon')
 if(fish>=CRAPPIE&&fish<=EEL)egg('blackout')
 if(fish===KOI)egg('koi')
 coins+=perchSchool(extras)
 coins=nightCatch(coins,score,extras);storyCatch(extras)
 data.coins+=coins
 save()
 talk(!r.n?'new':data.streak%5===0?'streak':'')
 let news=''
 species.forEach((s,i)=>{if(!before[i]&&unlocked(i))news+='<p><b>New fish in the lake: '+s[0]+'.</b> '+unlockNews[i]+'</p>'})
 if(master()&&!data.master){data.master=true;save();news+='<p><b>★ MASTER ANGLER.</b> Every trophy in the lake is yours.</p>';titleStar()}
 const title=(boss>=0||isGiant(fish)?'★ ':'')+fishName()+' · '+weight+' kg'
 modal(title,picture(fish)+'<small>'+(weight>r.kg?'PERSONAL BEST  /  ':'')+'GRADE '+grade(score)+'  /  +'+coins+' coins</small>'+(extras.length?'<small>'+extras.join('<br>')+'</small>':'')+'<p>'+(accurate?'Perfect cast':'Standard cast')+' · '+(perfect?'Perfect hook':'Good hook')+'<br>'+counters+(fish===5?' pumps':' counters')+' · '+fightTime.toFixed(1)+' seconds</p>'+news+'Streak × '+data.streak+' &nbsp; Best × '+data.best,[['Cast again',closePanel],['Tackle shop',shop]])
}
function stars(name){
 const t=data.trophies[name]||[0,0,0]
 return t.map(k=>k?'★':'☆').join('')
}
function book(){
 const rows=species.slice(0,REGULAR).map(([name],i)=>{
  const r=data.records[name]
  if(!unlocked(i))return '<div class="row"><div class="item">'+picture(i,false)+'<div>???<small>Locked · '+unlockRules[i].text+'</small></div></div><small>'+unlockRules[i].progress()+'</small></div>'
  return '<div class="row"><div class="item">'+picture(i,!!r)+'<div>'+name+' <span title="'+trophyNames.join(', ')+'">'+stars(name)+'</span><small>'+methods[i]+'</small></div></div><small>'+(r?r.kg+' kg · '+r.grade+' · ×'+r.n:'Uncaught')+'</small></div>'
 })
 const lr=data.records[species[LANTERN][0]]
 if(lr)rows.push('<div class="row"><div class="item">'+picture(LANTERN)+'<div>Lantern fish ✦<small>It only rises to moonlight.</small></div></div><small>?? kg · ×'+lr.n+'</small></div>')
 // Hidden fish appear in the journal once caught.
 ;[[STURGEON,'⚡','Comes up from the deep in severe storms. Feels every thunderclap.'],
  [CRAPPIE,'☾','Bites while the left cabin is dark, around 2:30. Paper mouth: stay out of the red.'],
  [BURBOT,'☾','Bites while the right cabin is dark, around 3:15. Plays dead: stop reeling when it goes still.'],
  [EEL,'☾','Bites when both cabins go dark, around 4:00. Twists the line: let it unwind.'],
  [GAR,'◎','Takes a lure worked through a rise after 3:00. Bony mouth: strike twice, fast.'],
  [BOWFIN,'◎','Takes a paused lure on dry nights. Reel hard while it gulps air.'],
  [KOI,'✦','Rose at 4:44 while the lantern was dark. Nobody believes you.'],
  [SMALLMOUTH,'◎','Holds tight to the far rocks. Let go while it leaps: bow to the jump.'],
  [PERCH,'◎','Travels in schools. Cast back to the same water quickly for more. Best school: '+(data.school||1)+'.'],...waterJournal()].forEach(([i,mark,text])=>{
  const r=data.records[species[i][0]]
  if(r)rows.push('<div class="row"><div class="item">'+picture(i)+'<div>'+species[i][0]+' '+mark+'<small>'+text+'</small></div></div><small>'+r.kg+' kg · ×'+r.n+'</small></div>')
 })
 const legends=bosses.filter(b=>unlocked(b.fish)).map(b=>{
  const kg=data.bosses[b.name]
  return '<div class="row"><div>'+(kg?b.name:'Unknown legend')+'<small>'+(kg?b.trick.toLowerCase():b.storm?'A pike that only bites in thunderstorms':'A '+species[b.fish][0].toLowerCase()+' the locals talk about')+'</small></div><small>'+(kg?kg+' kg':'Unseen')+'</small></div>'
 }).join('')
 const odd=data.odd.length?'<h3>Oddities</h3>'+oddities.filter(o=>data.odd.includes(o[0])).map(o=>'<div class="row"><div>'+o[0]+'<small>'+o[1]+'</small></div></div>').join(''):''
 modal('Catch journal',rows.join('')+giantJournal()+'<h3>Legends</h3>'+(legends||'<p>Catch more of the lake to hear the stories.</p>')+odd+notesJournal()+nightLog()+storyJournal()+
  '<p>Trophies · '+trophyCount()+'/'+REGULAR*3+' &nbsp; Best streak · '+data.best+'<br>A gold cast attracts fish faster. Wheel up speeds up the reel. Cast to rising fish for a quicker bite.<br><i>The old-timers say something answers the moon on clear nights, and that the fish change when the cabin lights go out. Some swear something pale rises at 4:44 for anglers who sit in the dark.</i></p>',[['Deeds · '+(data.deeds||[]).length+'/'+Object.keys(deeds).length,deedBoard],['Back',closePanel]])
}
function shop(){
 const gear=['Braided line','Swift reel','Wide hook'].map((name,i)=>{
  let n=data.gear[i],cost=90*(n+1)
  return '<div class="row"><div class="item"><img alt="" src="'+icon(['spool','reel','hook'][i])+'"><div>'+name+' '+n+'/3<small>'+['More snap protection','Faster retrieve','Longer bite window'][i]+'</small></div></div><button '+(n===3||data.coins<cost||state==='fight'?'disabled':'')+'>'+(n===3?'MAX':cost+' coins')+'</button></div>'
 })
 const looks=[['lure',lures],['lamp',lamps]].flatMap(([slot,set])=>Object.entries(set).filter(([id])=>id!=='ruth'&&id!=='dawn'||data.owned.includes(id)).map(([id,[name,cost]])=>{
  const owned=data.owned.includes(id),using=data[slot]===id
  return '<div class="row"><div class="item"><img alt="" src="'+icon(slot,id)+'"><div>'+name+'<small>'+(slot==='lure'?'Lure paint':'Lantern glass')+' · looks only</small></div></div><button data-slot="'+slot+'" data-id="'+id+'" '+(using||!owned&&data.coins<cost?'disabled':'')+'>'+(using?'IN USE':owned?'USE':cost+' coins')+'</button></div>'
 }))
 const charmRows=Object.entries(charms).map(([id,[name,cost,text]])=>{
  const owned=data.owned.includes('charm-'+id),using=data.charm===id
  return '<div class="row"><div class="item"><img alt="" src="'+icon('charm',id)+'"><div>'+name+'<small>'+text+'</small></div></div><button data-slot="charm" data-id="'+id+'" '+(using||state==='fight'||!owned&&data.coins<cost?'disabled':'')+'>'+(using?'IN USE':owned?'USE':cost+' coins')+'</button></div>'
 })
 // Anglers are for looks only. The raincoat comes free.
 const crewRows=Object.entries(anglers).map(([id,[name,cost]])=>{
  const owned=!cost||data.owned.includes(id),using=(anglerId()||'raincoat')===id
  return '<div class="row"><div class="item"><img alt="" src="'+icon('angler',id)+'"><div>'+name+'<small>Angler · looks only</small></div></div><button data-slot="angler" data-id="'+id+'" '+(using||!owned&&data.coins<cost?'disabled':'')+'>'+(using?'IN USE':owned?'USE':cost+' coins')+'</button></div>'
 })
 const supplies='<div class="row"><div class="item"><img alt="" src="'+icon('chum')+'"><div>Chum bucket · '+(data.chum||0)+' left<small>'+CHUM_SCOOPS+' scoops. Press C to scatter one on the cast spot. Fish there bite faster for a minute.</small></div></div><button data-slot="chum" '+(data.coins<CHUM_COST?'disabled':'')+'>'+CHUM_COST+' coins</button></div>'
 modal('Tackle · '+data.coins+' coins',gear.join('')+'<h3>Supplies</h3>'+supplies+'<h3>Charms · one at a time</h3>'+charmRows.join('')+'<h3>Anglers</h3>'+crewRows.join('')+'<h3>Lures and lanterns</h3>'+looks.join(''),[['Back',closePanel]])
 panel.querySelectorAll('.row button').forEach((b,i)=>b.onclick=i<3?()=>{
  data.coins-=90*(1+data.gear[i]++);save();chord(523,659);shop()
 }:()=>{
  const {slot,id}=b.dataset,set={lure:lures,lamp:lamps,angler:anglers,charm:charms}[slot],own=slot==='charm'?'charm-'+id:id
  if(slot==='chum'){buyChum();shop();return}
  if(set[id][1]&&!data.owned.includes(own)){data.coins-=set[id][1];data.owned.push(own)}
  data[slot]=id;save();chord(523,659,784);shop()
 })
}
function oddity(){
 const o=oddities[Math.floor(fx()*oddities.length)]
 enter('caught');splash(14);chord(392,330,494)
 const first=!data.odd.includes(o[0])
 if(first){data.odd.push(o[0]);data.coins+=15;save()}
 modal('You reeled in… '+o[0].toLowerCase(),'<p>'+o[1]+'</p><small>'+(first?'NEW ODDITY  /  +15 coins  /  see the journal':'Another one for the pile.')+'</small>',[['Cast again',closePanel]])
}
function egg(id){if(!data.eggs.includes(id)){data.eggs.push(id);save()}}
function titleStar(){
 const p=document.querySelector('#title p')
 if(master()&&p&&!p.textContent.includes('★'))p.textContent='★ MASTER ANGLER ★'
}
titleStar()
const instructions=`<p><b>Cast.</b> Move up or down to aim. Hold left-click to build power and release as the marker crosses the gold ring. </p><p><b>Lure.</b> Use the mouse wheel or 1–3 to select speed. Hold left-click for a steady retrieve, flick the mouse or leave the lure still. Press J for species tips. When a fish follows, release and click again on HOOK.</p>
<p><b>Reel.</b> Hold left-click to bring the fish closer. Release when warned. Blue means reel in, cream is safe, red means let go.</p>
<p><b>Counter.</b> A dim arrow shows the move that is coming: up, down, left, right or shake. Let go, and when it turns gold move the mouse that way, or tap that arrow key. For a shake, wag the mouse from side to side. A counter weakens the run. Pike turn twice, so watch for a second arrow. Then hold again to reel.</p>
<p><b>Land.</b> Click once in gold. A miss lets the fish escape and ends your streak.</p>
<p><b>The night.</b> The weather worsens toward dawn. If the wind blows the lantern out, press L or click it to relight. New fish join the lake as you catch more, and a few legends are said to live here too. When a huge shadow crosses the water, cast at it.</p>`
function desktopButtons(){
 if(!window.desktop)return []
 return [['Full screen',()=>desktop.fullScreen()],['Quit game',()=>{saveClock();desktop.quit()}]]
}
function pause(){
 modal('Fishing guide',guideText(),[...phoneButtons(pause),...desktopButtons(),['Resume',closePanel]])
}
document.querySelector('#help').onclick=()=>modal('How to play',guideText(),[['Back',closePanel]])
document.querySelector('#settings').onclick=()=>settings()
document.querySelector('#fresh').onclick=()=>askNewGame()
document.querySelector('#play').onclick=()=>{
 audio();chord(294,440,587)
 document.querySelector('#title').hidden=true
 document.querySelector('nav').hidden=false
 enter('ready');resumeNight()
}
function mute(){data.mute=!data.mute;save();audio();soundIcon()}
function soundIcon(){document.querySelector('#sound').style.opacity=data.mute?.45:1}
soundIcon()
// The speed button cycles and never takes the keyboard, so Space still reels.
{const b=document.querySelector('#pace');b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{changeSpeed((speed+1)%3);b.blur()}}
for(const [id,fn] of Object.entries({sound:mute,tonight:()=>tonight(),book,shop,pause}))document.querySelector('#'+id).onclick=fn
panel.oncancel=e=>{e.preventDefault();closePanel()}
function move(e){const r=canvas.getBoundingClientRect();if(!panel.open){steer((e.clientY-r.top)*941/r.height);swingTo(e.clientX,e.clientY,Math.max(24,60*r.width/W),r)}}
canvas.onpointermove=e=>{if(phone)return;noteInput();move(e);twitch(e)}
canvas.onpointerdown=e=>{
 if(phone){lakeTap(e);return}
 if(e.button!==0||!e.isPrimary)return
 // The first input after the angler dozes off only wakes him.
 if(noteInput())return
 if(scene){sceneTap(e);return}
 move(e)
 // Clicks on the boat between casts go to the lantern and the angler, not the rod.
 const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)*W/r.width,v=(e.clientY-r.top)*H/r.height
 if(!panel.open&&boatClick(u,v))return
 press();try{canvas.setPointerCapture(e.pointerId)}catch{/* Window handles release outside the canvas. */}
}
window.onpointerup=e=>{if(!phone&&e.isPrimary&&e.button===0)release()}
canvas.onpointercancel=()=>{if(phone)return;held=false;if(state==='charge')reset()}
let typed=''
window.onkeydown=e=>{
 if(panel.open||e.repeat||state==='title')return
 if(scene){if(e.key==='Escape')sceneEnd();else if(e.key===' '||e.key==='Enter'){e.preventDefault();sceneNext()}return}
 if(noteInput())return
 typed=(typed+e.key.toLowerCase()).slice(-4)
 if(typed==='loon'){callLoon();typed=''}
 if(['1','2','3'].includes(e.key)){changeSpeed(Number(e.key)-1);return}
 let fn={Escape:pause,j:book,t:shop,n:()=>tonight(),m:mute,l:lampKey,c:tossChum,' ':press,ArrowUp:()=>{steer(270);counterKey('up')},ArrowDown:()=>{steer(690);counterKey('down')},ArrowLeft:()=>counterKey('left'),ArrowRight:()=>counterKey('right')}[e.key]
 if(fn){e.preventDefault();fn()}
}
window.onkeyup=e=>{if(e.key===' ')release()}
document.onvisibilitychange=()=>{if(document.hidden&&state!=='title')saveClock();if(document.hidden&&!panel.open&&!scene&&state!=='title')pause()}

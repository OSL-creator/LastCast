'use strict'
const canvas=document.querySelector('canvas'), panel=document.querySelector('dialog')
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), rand=Math.random
const species=[
 // name, maximum kg, run length, recovery, force, flank, stripe
 ['Bluegill',1.2,.85,2.6,.46,'#78978a','#ffbf54'],
 ['Rainbow trout',3.8,1,2,.62,'#85a8a8','#f39c97'],
 ['Largemouth bass',6,.75,1.45,.74,'#a1b266','#395348'],
 ['Mirror carp',12,1.8,2.35,.58,'#e0a449','#fff1bc'],
 ['Northern pike',17,1.1,1.45,.85,'#729474','#e6d891']]
const key='lastcast.v1'
let data={coins:0,streak:0,best:0,records:{},gear:[0,0,0],mute:false}, volatile=false
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{volatile=true}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{volatile=true}}
let ac,bus,noise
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
  hiss(900,.09,0);hiss(4600,.018,0)
 }
 if(ac){ac.resume().catch(()=>{});bus.gain.value=data.mute?0:.72}
}
function hiss(freq,vol,d){
 if(!ac)return
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 s.buffer=noise;s.loop=!d;f.frequency.value=freq;g.gain.value=vol
 s.connect(f).connect(g).connect(bus);s.start()
 if(d){g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);s.stop(ac.currentTime+d)}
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
let state='title',age=0,time=0,held=false,aim=445,power=0,x=1200,y=445,
 spotX=1240,spotY=445,fish=1,weight,accurate,perfect,tension=.5,dist,energy,stress,
 phase,remaining,dir,counter,rod=0,fightTime,counters,mistakes,tick=0,
 note='',ttl=0,shake=0,particles=[],trail=[]
function enter(s){state=s;age=0;held=false}
function say(s,d=1){note=s;ttl=d}
function splash(n=22){
 hiss(1850,.32,.45);tone(270,68,.23)
 for(let i=0;i<n;i++)particles.push({x,y,vx:rand()*420-210,vy:-80-rand()*290})
}
function reset(){
 enter('ready');spotX=950+rand()*500;spotY=300+rand()*340;ttl=0;rod=0;power=0
}
function lose(reason,tip){
 data.streak=0;save();enter('lost');chord(294,220,147);say(reason+'  /  '+tip,2.2)
}
function press(){
 if(panel.open)return
 audio()
 if(state==='ready'){enter('charge');power=0;tone(260,560,.35)}
 else if(state==='wait')held=true
 else if(state==='bite'){
  newFish();perfect=age<.36;enter('fight');held=true;splash(40);shake=8
  say(perfect?'PERFECT HOOK':'HOOKED',.85);chord(440,660,880)
  tension=.38;stress=0;dist=Math.max(95,x-670);energy=1;fightTime=counters=mistakes=0
  phase='rest';remaining=1.55;counter=false;dir=1
 }else if(state==='fight')held=true
 else if(state==='net'){
  if(inGold(netPosition()))land()
  else lose('MISSED NET','FISH ESCAPED')
 }
}
function release(){
 if(state==='wait'&&held)stopWinding()
 held=false
 if(state!=='charge')return
 x=820+power*730;y=aim;accurate=Math.hypot(x-spotX,(y-spotY)*1.45)<76
 fish=-1
 enter('flight');hiss(2300,.19,.52);tone(270,850,.27)
}
function canCounter(){
 return state==='fight' && phase==='run' && !counter && swim.window>0
}
function steer(value){
 aim=clamp(value,255,705)
 if(canCounter() && (value-470)*dir< -95){
  counter=true;counters++;tension=Math.max(.29,tension-.18);energy=clamp(energy-.11)
  say('PERFECT COUNTER',.65);chord(659,988);shake=4;splash(12)
 }
}
function netPosition(){return .5+.5*Math.cos(age*netSpeed())}
// The middle 18 of the 32 gauge segments are gold.
function inGold(k){return k>=7/32&&k<25/32}
function netSpeed(){return guided?2:3.7}
function biteWindow(){return guided?3:1.12+.12*data.gear[2]}
function fight(dt){
 // Slow the lesson's counter window without ever stopping flight or line physics.
 if(guided && phase==='run' && !counter)dt*=.58
 const [,max,run,rest]=species[fish]
 fightTime+=dt;remaining-=dt
 if(remaining<=0){
  if(phase==='rest'){
   dir=y>550?-1:y<360?1:rand()<.5?1:-1
   phase='warn';remaining=guided?.95:.72;tone(355,610,.35)
  }else if(phase==='warn'){
   startRun();phase='run';remaining=run;counter=false;splash();shake=5
  }else{phase='rest';remaining=rest*(.84+rand()*.32);counter=false;tone(435,320)}
 }
 const running=phase==='run', opposed=rod*dir<-.45
 const pull=advanceFish(dt)
 // Reel torque and fish pull load the rod. Drag bleeds pressure as the spool slips.
 tension=clamp(tension+dt*((held?.53:-.18)+pull-.61*tension-data.gear[0]*.035),0,1.1)
 if(guided){
  // Gentle drag near the limits keeps the line safe but responsive.
  tension+=dt*(Math.max(0,.26-tension)*6-Math.max(0,tension-.73)*6)
  tension=clamp(tension,.13,.96)
 }
 const danger=tension>=1||tension<.105
 stress=Math.max(0,stress+dt*(danger?1:-2))
 if(danger)mistakes+=dt
 if(stress>(tension>=1?.34+.08*data.gear[0]:.65+(perfect?.26:0)))return lose(tension>=1?'LINE SNAPPED':'LOOSE HOOK',tension>=1?'LET GO ON RUNS':'REEL SOONER')
 if(tension>.2)energy=clamp(energy-dt*tension*(.135+Number(opposed&&running)*.14))
 let gain=(held&&tension>.12?1:0)*(84+data.gear[1]*9)*(1.38-energy*.69)*(perfect?1.09:1)/(1+.055*fish+.12*weight/max)
 swimDistance(dt,pull,gain)
 if((tick-=dt)<0){
  if(held||running){tone(held?580+tension*490:320,180,.05,.055);hiss(2500,.06,.045)}
  tick=held?.078-tension*.036:.12
  if(swim.z<22)trail.push({x:x+60,y,t:time})
 }
 if(dist<=0&&swim.final&&remaining>0&&phase==='rest'&&swim.z===0){enter('net');phase='rest';ttl=0;chord(523,784)}
}
function step(dt){
 time+=dt;age+=dt
 const reeling=state==='fight'&&held
 if(reeling)crank+=dt*(8+4*tension)
 const strain=state==='fight'?tension*.08+swim.load*.11+swim.kick*.065+swim.impact*.03:0
 lean+=(strain-lean)*dt*7
 ttl-=dt;shake*=Math.exp(-dt*10)
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=820*dt}
 particles=particles.filter(p=>p.vy<350);trail=trail.filter(p=>time-p.t<.8)
 rod+=(clamp((aim-470)/175,-1,1)-rod)*dt*10
 switch(state){
 case 'charge':power=(1-Math.cos(age*2.45))/2;break
 case 'flight':
  if(age>.48){
   castLure();splash()
   if(accurate){say('PERFECT CAST',.88);chord(523,784)}
  }break
 case 'wait':workLure(dt);break
 case 'bite':if(age>biteWindow())lose('MISSED BITE','CLICK ON HOOK');break
 case 'fight':fight(dt);break
 case 'lost':if(age>2.2)reset()
 }
}

function modal(title,body,buttons){
 held=false
 if(state==='charge')enter('ready')
 panel.innerHTML='<h2>'+title+'</h2>'+body+(volatile?'<small>Storage unavailable. Session only.</small>':'')+'<footer></footer>'
 for(let [text,action] of buttons){
  let b=document.createElement('button');b.textContent=text;b.onclick=action;panel.querySelector('footer').append(b)
 }
 panel.showModal()
}
function closePanel(){panel.close();if(state==='caught')reset()}
function land(){
 if(guided){data.trained=true;guided=false}
 enter('caught');chord(523,659,784,1046)
 const name=species[fish][0],r=data.records[name]||{n:0,kg:0,score:0}
 const score=Math.round(50+15*accurate+15*perfect+Math.min(20,counters*10)-mistakes*15)
 const grade=s=>s>=99?'S+':s>=90?'S':s>=75?'A':s>=60?'B':s>=45?'C':'D'
 data.streak++;data.best=Math.max(data.best,data.streak)
 const coins=Math.round((24+weight*6+score*.4)*(1+Math.min(10,data.streak-1)*.1))
 data.coins+=coins
 data.records[name]={n:r.n+1,kg:Math.max(weight,r.kg),score:Math.max(score,r.score),grade:grade(Math.max(score,r.score))}
 save()
 modal(name+' · '+weight+' kg','<small>'+(weight>r.kg?'PERSONAL BEST  /  ':'')+'GRADE '+grade(score)+'  /  +'+coins+' coins</small><p>'+(accurate?'Perfect cast':'Standard cast')+' · '+(perfect?'Perfect hook':'Good hook')+'<br>'+counters+' counters · '+fightTime.toFixed(1)+' seconds</p>Streak × '+data.streak+' &nbsp; Best × '+data.best,[['Cast again',closePanel],['Tackle shop',shop]])
}
function book(){
 modal('Catch journal',species.map(([name],i)=>{
  const r=data.records[name]
  return '<div class="row"><div>'+name+'<small>'+methods[i]+'</small></div><small>'+(r?r.kg+' kg · '+r.grade+' · ×'+r.n:'Uncaught')+'</small></div>'
 }).join('')+'<p>Best streak · '+data.best+'<br>A gold cast attracts fish faster. Wheel up speeds up the reel.</p>',[['Back',closePanel]])
}
function shop(){
 modal('Tackle · '+data.coins+' coins',['Braided line','Swift reel','Wide hook'].map((name,i)=>{
  let n=data.gear[i],cost=90*(n+1)
  return '<div class="row"><div>'+name+' '+n+'/3<small>'+['More snap protection','Faster retrieve','Longer bite window'][i]+'</small></div><button '+(n===3||data.coins<cost||state==='fight'?'disabled':'')+'>'+(n===3?'MAX':cost+' coins')+'</button></div>'
 }).join(''),[['Back',closePanel]])
 panel.querySelectorAll('.row button').forEach((b,i)=>b.onclick=()=>{
  data.coins-=90*(1+data.gear[i]++);save();chord(523,659);shop()
 })
}
const instructions=`<p><b>Cast.</b> Move up or down to aim. Hold left-click to build power and release as the marker crosses the gold ring. </p><p><b>Lure.</b> Use the mouse wheel or 1–3 to select speed. Hold left-click for a steady retrieve, flick the mouse or leave the lure still. Press J for species tips. When a fish follows, release and click again on HOOK.</p>
<p><b>Reel.</b> Hold left-click to bring the fish closer. Release when warned. Blue means reel in, cream is safe, red means let go.</p>
<p><b>Counter.</b> When the arrow appears, move your mouse toward the top or bottom edge it points to, or tap ↑ or ↓. A counter weakens the run. Pike turn twice, so watch for a second arrow. Hold again to reel.</p>
<p><b>Land.</b> Click once in gold. A miss lets the fish escape and ends your streak.</p>`
function pause(){
 modal('Fishing guide',instructions,[['Resume',closePanel]])
}
function settings(){
 modal('Settings','<p>The guide slows your counter window and protects your line. The fish keeps moving even when you let go.</p>',[
  [data.mute?'Sound off':'Sound on',()=>{mute();settings()}],
  [guided?'Guide on':'Guide off',()=>{guided=!guided;data.trained=!guided;save();settings()}],
  ['Back',closePanel]])
}
document.querySelector('#help').onclick=()=>modal('How to play',instructions,[['Back',closePanel]])
document.querySelector('#settings').onclick=settings
document.querySelector('#play').onclick=()=>{
 audio();chord(294,440,587)
 document.querySelector('#title').hidden=true
 document.querySelector('nav').hidden=false
 enter('ready')
}
function mute(){data.mute=!data.mute;save();audio();soundIcon()}
function soundIcon(){document.querySelector('#sound').style.opacity=data.mute?.45:1}
soundIcon()
for(const [id,fn] of Object.entries({sound:mute,book,shop,pause}))document.querySelector('#'+id).onclick=fn
panel.oncancel=e=>{e.preventDefault();closePanel()}
function move(e){const r=canvas.getBoundingClientRect();if(!panel.open)steer((e.clientY-r.top)*941/r.height)}
canvas.onpointermove=e=>{move(e);twitch(e)}
canvas.onpointerdown=e=>{if(e.button===0&&e.isPrimary){move(e);press();try{canvas.setPointerCapture(e.pointerId)}catch{/* Window handles release outside the canvas. */}}}
window.onpointerup=e=>{if(e.isPrimary&&e.button===0)release()}
canvas.onpointercancel=()=>{held=false;if(state==='charge')reset()}
window.onkeydown=e=>{
 if(panel.open||e.repeat||state==='title')return
 if(['1','2','3'].includes(e.key)){changeSpeed(Number(e.key)-1);return}
 let fn={Escape:pause,j:book,t:shop,m:mute,' ':press,ArrowUp:()=>steer(270),ArrowDown:()=>steer(690)}[e.key]
 if(fn){e.preventDefault();fn()}
}
window.onkeyup=e=>{if(e.key===' ')release()}
document.onvisibilitychange=()=>{if(document.hidden&&!panel.open&&state!=='title')pause()}

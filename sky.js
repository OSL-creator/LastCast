'use strict'
// Weather, the lantern, wildlife on the shore and the lake's quieter secrets.
// Everything here uses fx() so it never changes the gameplay random sequence.
const sky={rain:.35,target:.35,next:35,gust:0,gustGoal:0,gustT:2,night:0,warned:false,
 flash:0,boltX:0,bolt:12,thunder:0,lamp:1,out:0,nextOut:170,frog:6,loon:45,mix:0}
let lanternReady=false,moonStreak=0,thermos=0,anglerClicks=[]
const MOON_X=1300
// The night worsens over about 25 minutes of play.
function nightProgress(){return clamp(sky.night/1500)}
function clearSky(){return sky.rain<.12}
function pickWeather(){
 const p=nightProgress(),r=fx(),clear=.4*(1-p),pour=.15+.6*p
 sky.target=r<clear?0:r<clear+pour?.8+.2*p:.3+.15*p
 sky.next=40+fx()*50
}
function calm(){return state==='ready'||state==='wait'}
function skyStep(dt){
 if(state==='title')return
 const p=nightProgress()
 sky.night+=dt
 if((sky.next-=dt)<=0)pickWeather()
 sky.rain+=(sky.target-sky.rain)*Math.min(1,dt*.12)
 if((sky.gustT-=dt)<=0){sky.gustGoal=fx()*(.25+.75*p)*(sky.rain>.5?1:.45);sky.gustT=3+fx()*6}
 sky.gust+=(sky.gustGoal-sky.gust)*Math.min(1,dt*.9)
 if(!sky.warned&&p>.75){sky.warned=true;if(calm())say('THE STORM IS ROLLING IN',2)}
 // Lightning in heavy rain, more often as dawn nears. Thunder follows the flash.
 if(sky.rain>.7){
  if((sky.bolt-=dt)<=0){
   sky.flash=1;sky.boltX=200+fx()*1300;sky.thunder=1+fx()*2.2
   sky.bolt=p>.85?5+fx()*8:14+fx()*16
  }
 }else sky.bolt=Math.max(sky.bolt,4)
 sky.flash*=Math.exp(-dt*5)
 if(sky.thunder>0&&(sky.thunder-=dt)<=0)rumble()
 // Strong gusts can blow the lantern out. It relights itself after a while.
 if(sky.out>0){
  if((sky.out-=dt)<=0)relight()
 }else if((sky.nextOut-=dt*(.4+sky.gust*1.6+p))<=0){
  sky.nextOut=150+fx()*150
  if(state!=='net'&&state!=='eight')blowOut()
 }
 sky.lamp+=((sky.out>0?0:1)-sky.lamp)*Math.min(1,dt*(sky.out>0?7:3))
 if(sky.rain<.3&&(sky.frog-=dt)<=0){frogs();sky.frog=3+fx()*7}
 if((sky.loon-=dt)<=0){loonCall(.025);sky.loon=70+fx()*90}
 thermos=Math.max(0,thermos-dt)
 if((sky.mix-=dt)<=0){sky.mix=.25;mixAmbience()}
}
function mixAmbience(){
 if(!ac||!ambience.length)return
 const t=ac.currentTime,[rainLow,rainHigh,wind]=ambience
 if(rainLow)rainLow.gain.setTargetAtTime(.015+.1*sky.rain,t,.6)
 if(rainHigh)rainHigh.gain.setTargetAtTime(.003+.022*sky.rain,t,.6)
 if(wind)wind.gain.setTargetAtTime(.006+.09*sky.gust,t,.8)
}
function rumble(){
 if(!ac)return
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime
 s.buffer=noise;s.playbackRate.value=.45;f.type='lowpass';f.frequency.value=150
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.42,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+3.4)
 s.connect(f).connect(g).connect(bus);s.start(t);s.stop(t+3.5)
}
// A tremolo sine that rises and falls like a loon across open water.
function loonCall(vol=.06,delay=0){
 if(!ac)return
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain()
 o.type='sine';o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(820,t+.45)
 o.frequency.setValueAtTime(820,t+.9);o.frequency.linearRampToValueAtTime(700,t+1.5)
 lfo.frequency.value=6;depth.gain.value=14;lfo.connect(depth).connect(o.frequency)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.2);g.gain.setValueAtTime(vol,t+1.2);g.gain.exponentialRampToValueAtTime(.001,t+1.7)
 o.connect(g).connect(bus);o.start(t);lfo.start(t);o.stop(t+1.75);lfo.stop(t+1.75)
}
function frogs(){for(let i=0;i<2+Math.floor(fx()*3);i++)tone(430-i*12,380,.05,.018,i*.13)}
function blowOut(){
 sky.out=12;hiss(650,.16,.7)
 if(calm())say('THE WIND TOOK THE LANTERN  /  PRESS L',2)
}
function relight(){
 if(sky.out<=0&&sky.lamp>.9)return
 sky.out=0;hiss(3200,.12,.22);tone(180,420,.25,.03,.12)
 if(calm())say('LANTERN LIT',.7)
}
function callLoon(){
 loonCall(.07);loonCall(.03,1.9)
 if(calm())say('…AND THE LAKE ANSWERS',1.8)
 egg('loon')
}
// Clicks on the boat: the lantern relights, five quick taps on the angler pour a cup.
function boatClick(u,v){
 if(sky.out>0&&u>515&&u<615&&v>330&&v<430){relight();return true}
 if(state==='ready'&&u>300&&u<470&&v>300&&v<470){
  anglerClicks=anglerClicks.filter(t=>time-t<4);anglerClicks.push(time)
  tone(330,300,.05,.02)
  if(anglerClicks.length>=5){
   anglerClicks=[];thermos=4.5;egg('thermos')
   hiss(1400,.06,.9);tone(240,180,.6,.02,.2)
   say('A HOT CUP FROM THE THERMOS. CHEERS.',2.2)
  }
  return true
 }
 return false
}
// Three casts in a row into the moon's path on a clear night call up the Lantern fish.
function moonCast(u){
 if(clearSky()&&Math.abs(u-MOON_X)<45){
  tone(1046+moonStreak*262,1046+moonStreak*262,.5,.025,.2)
  if(++moonStreak>=3&&!lanternReady){
   moonStreak=0;lanternReady=true;egg('moon')
   say('SOMETHING GLOWS UNDER THE MOONLIGHT',2.2);tone(880,1320,.6,.04);tone(1320,1760,.6,.03,.3)
  }
 }else moonStreak=0
}
function moonPath(){
 const m=clamp(1-sky.rain/.15)
 if(m<=0)return
 c.save();c.globalCompositeOperation='lighter'
 glow(MOON_X,-70,300,'#cfe6ff26')
 for(let j=176;j<780;j+=5){
  const w=6+(j-176)*.09,o=sin(j*.71+time*2.6)*w*.7+sin(j*.23-time*1.3)*w*.5
  c.globalAlpha=m*(.18+.17*Math.abs(sin(j*1.7+time*3.1)))*(1-(j-176)/700)
  box(MOON_X+o-w,j,w*2*(.5+.5*Math.abs(sin(j*.37+time))),2,'#e3f1ff')
 }
 c.restore()
}
function skyDraw(){
 const dark=.1*sky.rain+(1-sky.lamp)*.32
 if((1-sky.lamp)>.02){
  // Cover the painted lantern glow and its reflection while it is out.
  // Multiply the painted amber glow and its reflection down to night blue.
  c.save();c.globalCompositeOperation='multiply';c.globalAlpha=1-sky.lamp
  const shade=(u,v,sx,sy,r)=>{
   c.save();c.translate(u,v);c.scale(sx,sy)
   const g=c.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,'#1c2c3c');g.addColorStop(.65,'#2a3e50');g.addColorStop(1,'#ffffff')
   c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
  }
  shade(563,388,1,1.1,52);shade(470,592,1.75,.62,175)
  c.restore()
 }
 c.save();c.globalAlpha=dark;box(-30,-30,W+60,H+60,'#000a14');c.restore()
 if(sky.flash>.03){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=sky.flash*.32
  box(-30,-30,W+60,H+60,'#9cc4ff')
  if(sky.flash>.55){
   c.globalAlpha=sky.flash
   let u=sky.boltX,v=0
   while(v<120){const nu=u+(fx()-.5)*40,nv=v+14+fx()*10;line(u,v,nu,nv,'#eaf4ff',2);u=nu;v=nv}
  }
  c.restore()
 }
 if(thermos>0){
  // The angler raises a steaming cup.
  const lift=Math.min(1,(4.5-thermos)*2)*Math.min(1,thermos*2),u=gripX+4,v=gripY-10-lift*12
  box(u-1,v-1,13,15,'#0a1820');box(u,v,11,13,'#c9d6d8');box(u,v,11,3,'#f4fbfb');box(u+1,v+3,9,2,'#5b3a1e')
  box(u+11,v+3,4,6,'#0a1820');box(u+11,v+4,3,4,'#c9d6d8')
  for(let i=0;i<4;i++){
   const k=(time*.8+i*.25)%1
   c.globalAlpha=(1-k)*.5*lift;box(u+3+sin(time*3+i)*4,v-6-k*30,3,3,cream)
  }
  c.globalAlpha=1
 }
}

'use strict'
// Weather, the lantern, wildlife on the shore and the lake's quieter secrets.
// Everything here uses fx() so it never changes the gameplay random sequence.
const sky={severe:false,surge:0,surgeGoal:0,surgeClock:0,surges:0,shove:0,rough:0,rain:.35,target:.35,next:35,gust:0,gustGoal:0,gustT:2,night:0,warned:false,
 flash:0,boltX:0,bolt:12,sheet:3,far:0,restrike:0,path:[],branch:[],thunder:0,lamp:1,out:0,nextOut:170,frog:6,loon:45,mix:0}
let lanternReady=false,moonStreak=0,thermos=0,anglerClicks=[]
let toriiStreak=0,bell=0,netClicks=[],frogHop=-1,cabinsOff=[false,false],dawnSeen=false
const MOON_X=1300,TORII_X=1146
// The clock reads 5:00 after about 40 minutes. Dawn then fades in over three minutes.
const DAWN_TIME=(300-102)*12
function dawn(){return clamp((time-still-DAWN_TIME)/180)}
function storming(){return sky.rain>.75}
// Fog wisps rise off the water and drift with the wind. Calm, clear air holds the most fog.
const fog=[]
function fogDensity(){return clamp(.3+.7*(1-sky.rain))*(1-sky.gust*.6)*(1-dawn()*.5)}
function fogStep(dt){
 while(fog.length<34)fog.push({x:fx()*1900-120,y:180+fx()*140,r:30+fx()*40,age:fx()*14,life:10+fx()*8,rise:5+fx()*9})
 for(const f of fog){
  f.age+=dt;f.y-=f.rise*dt;f.r+=dt*3.2;f.x+=dt*(9+sky.gust*60)
  if(f.age>f.life||f.x>1800){Object.assign(f,{x:fx()*1700-160,y:200+fx()*130,r:28+fx()*36,age:0,life:10+fx()*8,rise:5+fx()*9})}
 }
}
// Mist over the hills and treeline: three drifting, breathing bands plus wisps
// that climb the slopes. Wind speeds the drift; a downpour tears it thin.
const hillBands=[{y:52,h:24,speed:1.2,base:.15,gap:95,r:95},{y:104,h:28,speed:2,base:.2,gap:85,r:82},{y:150,h:20,speed:3,base:.23,gap:72,r:70}]
const hillWisps=[]
function hillDensity(){return clamp(.5+.5*(1-sky.rain))*(1-sky.surge*.55)*(1-dawn()*.4)}
function hillStep(dt){
 while(hillWisps.length<14)hillWisps.push({x:fx()*1800-100,y:150+fx()*25,r:40,age:fx()*30,life:24+fx()*16,rise:1+fx()*1.2})
 for(const w of hillWisps){
  w.age+=dt;w.y-=w.rise*dt;w.r+=dt;w.x+=dt*(1.5+sky.gust*6)
  if(w.age>w.life||w.x>1800)Object.assign(w,{x:fx()*1700-150,y:150+fx()*25,r:36+fx()*10,age:0,life:24+fx()*16,rise:1+fx()*1.2})
 }
}
function hillFog(){
 const d=hillDensity(),wind=1+sky.gust*.8,span=W+400
 if(d<=.02)return
 c.save()
 hillBands.forEach((b,li)=>{
  for(let i=0;i*b.gap<span;i++){
   const u=(i*b.gap+time*b.speed*wind)%span-200
   const breathe=(.35+.65*(.5+.5*sin(u*.006+time*.05+li*2)))*(.8+.2*sin(time*.09+i*1.7))
   c.globalAlpha=b.base*d*breathe
   c.save();c.translate(u,b.y+sin(time*.07+i)*b.h*.12);c.scale(1,.32);glow(0,0,b.r,'#c6d8e2');c.restore()
  }
 })
 for(const w of hillWisps){
  c.globalAlpha=Math.sin(Math.PI*w.age/w.life)*.2*d
  c.save();c.translate(w.x,w.y);c.scale(1.4,.5);glow(0,0,w.r,'#cfe0e8');c.restore()
 }
 c.restore()
}
function fogDraw(){
 const d=fogDensity()
 if(d<=.02)return
 c.save()
 for(const f of fog){
  const k=f.age/f.life,a=Math.sin(Math.PI*k)*d*.34
  c.globalAlpha=a
  c.save();c.translate(f.x,f.y);c.scale(1.9,.55)
  glow(0,0,f.r,'#b5d6e4')
  c.restore()
 }
 c.restore()
}
// The night worsens over about 25 minutes of play.
function nightProgress(){return clamp(sky.night/1500)}
function clearSky(){return sky.rain<.12}
function pickWeather(){
 const p=nightProgress(),r=fx(),clear=.4*(1-p),pour=.15+.6*p
 // Now and then, more often late, a severe storm: rarer, longer and fiercer.
 if(fx()<(.08+.14*p)*moodGain('storm'))return severeStorm()
 sky.severe=false
 sky.target=r<clear?0:r<clear+pour?.8+.2*p:.3+.15*p
 sky.next=40+fx()*50
}
function severeStorm(){
 // Four to five minutes, with downpour surges that start 20 to 40 seconds in.
 sky.severe=true;sky.target=1;sky.next=240+fx()*60;sky.bolt=Math.min(sky.bolt,6)
 sky.surgeGoal=0;sky.surgeClock=20+fx()*20;sky.surges=0
 if(calm())say('A SEVERE STORM IS COMING',2.4)
 talk('storm')
 rumble()
}
// Downpour surges inside a severe storm: build for 30-50 s, ease for 25-45 s.
function surgeStep(dt){
 if(!sky.severe)sky.surgeGoal=0
 else if((sky.surgeClock-=dt)<=0){
  if(sky.surgeGoal){sky.surgeGoal=0;sky.surgeClock=25+fx()*20}
  else{sky.surgeGoal=1;sky.surges++;sky.surgeClock=30+fx()*20;if(calm())say('THE RAIN IS COMING DOWN HARD',1.8)}
 }
 sky.surge=(sky.surge||0)+(sky.surgeGoal-(sky.surge||0))*Math.min(1,dt*.18)
 sky.shove=(sky.shove||0)*Math.exp(-dt*1.4)
 // How rough the water is: 0 on a calm night, 1 at the peak of a surge.
 sky.rough=clamp(Math.max(0,sky.rain-.3)*.45+sky.gust*.45+sky.surge*.6)
}
// Sheets of rain sweep across the lake and the far shore greys out.
function downpour(){
 const s=sky.surge
 c.save()
 const g=c.createLinearGradient(0,0,0,300)
 g.addColorStop(0,'rgba(120,145,160,'+.7*s+')');g.addColorStop(1,'rgba(120,145,160,0)')
 c.fillStyle=g;c.fillRect(-30,-30,W+60,330)
 c.fillStyle='#a8c3d4'
 for(let k=0;k<7;k++){
  const u=(time*(240+k*30)+k*380)%2600-500
  c.globalAlpha=.1*s*(.6+.4*Math.sin(time*.7+k))
  c.beginPath();c.moveTo(u,0);c.lineTo(u+170,0);c.lineTo(u+170-260,H);c.lineTo(u-260,H);c.fill()
 }
 c.restore()
}
// Scheduled blackouts on the night clock (game minutes). Each one opens a
// catch window for its own fish. The windows flicker for a few seconds first.
const blackouts=[{at:150,cabins:[0],fish:CRAPPIE},{at:195,cabins:[1],fish:BURBOT},{at:240,cabins:[0,1],fish:EEL}],BLACKOUT_LEN=12
function clockMin(){return 102+(time-still)/12}
// A story goal that needs the dark keeps the lights out longer.
const darkFor=b=>storyWants(b.fish)?30:BLACKOUT_LEN
function blackout(){const m=clockMin();return blackouts.find(b=>m>=b.at&&m<b.at+darkFor(b))||null}
function cabinDark(i){
 const m=clockMin()
 for(const b of blackouts){
  if(!b.cabins.includes(i))continue
  if(m>=b.at&&m<b.at+darkFor(b))return true
  if(m>=b.at-.4&&m<b.at)return Math.sin(time*23+i)*Math.sin(time*7)>.1
 }
 return false
}
function boltPath(){
 let u=sky.boltX,v=0;const end=125+fx()*55,pts=[[u,v]]
 while(v<end){u+=(fx()-.5)*44;v+=12+fx()*10;pts.push([u,v])}
 const at=pts[Math.floor(pts.length/3)],side=fx()<.5?-1:1,branch=[[...at]]
 for(let i=0;i<4+fx()*3;i++){const [bu,bv]=branch[branch.length-1];branch.push([bu+side*(8+fx()*16),bv+8+fx()*9])}
 sky.path=pts;sky.branch=branch
}
function calm(){return state==='ready'||state==='wait'}
function skyStep(dt){
 fogStep(dt);hillStep(dt)
 if(state==='title')return
 const p=nightProgress()
 sky.night+=dt
 if((sky.next-=dt)<=0)pickWeather()
 // At dawn the storm breaks and the sky clears for good.
 if(dawn()>0){
  sky.target=0
  if(!dawnSeen){dawnSeen=true;egg('dawn');chord(392,523,659,784);if(calm())say('DAWN  /  ONE LAST CAST',3)}
 }
 bell=Math.max(0,bell-dt);if(frogHop>=0)frogHop+=dt;if(frogHop>1.4)frogHop=-1
 if(dawn()>0)sky.severe=false
 surgeStep(dt)
 lifeStep(dt)
 {const b=blackout(),id=b?b.at:0
  if(id!==sky.blackout){sky.blackout=id;if(b&&calm())say(b.cabins.length>1?'EVERY LIGHT ON THE SHORE GOES OUT':'A CABIN LIGHT GOES OUT',2.4);if(b)tone(300,150,.4,.04)}}
 sky.rain+=(sky.target-sky.rain)*Math.min(1,dt*.12)
 if((sky.gustT-=dt)<=0){const was=sky.gustGoal;sky.gustGoal=sky.surge>.5?.8+.2*fx():sky.severe?.6+.4*fx():fx()*(.25+.75*p)*(sky.rain>.5?1:.45);sky.gustT=3+fx()*6;if(sky.gustGoal-was>.25)sky.shove=fx()<.5?-1:1}
 sky.gust+=(sky.gustGoal-sky.gust)*Math.min(1,dt*.9)
 if(!sky.warned&&p>.75){sky.warned=true;if(calm())say('THE STORM IS ROLLING IN',2)}
 // Lightning in heavy rain, more often as dawn nears. Thunder follows the flash.
 // A hooked Stormcaller brings the lightning with it.
 // A hooked Stormcaller or sturgeon draws the lightning with it.
 const caller=(boss===8||fish===STURGEON)&&state==='fight'
 if(sky.rain>.6||caller){
  if((sky.bolt-=dt)<=0){
   sky.flash=1;sky.boltX=200+fx()*1300;sky.thunder=caller?1.2:.6+fx()*2;boltPath()
   // Most strikes flicker a second time.
   sky.restrike=fx()<.6?.1+fx()*.15:0
   sky.bolt=caller?5+fx()*3:sky.severe?(sky.surge>.5?1.2+fx()*2.3:2+fx()*3):p>.85?3+fx()*5:6+fx()*8
  }
  // Distant sheet lightning flickers between strikes, with a far, soft rumble.
  // Not while a Stormcaller or sturgeon is on: only real strikes warn of a jolt.
  if(!caller&&(sky.sheet-=dt)<=0){sky.sheet=(sky.severe?1.5:3)+fx()*4;sky.flash=Math.max(sky.flash,.3+fx()*.2);sky.far=1.5+fx()*2.5}
 }else{sky.bolt=Math.max(sky.bolt,4);sky.sheet=Math.max(sky.sheet,3)}
 if(sky.restrike>0&&(sky.restrike-=dt)<=0)sky.flash=Math.max(sky.flash,.85)
 if(sky.far>0&&(sky.far-=dt)<=0)rumble(.16,false)
 sky.flash*=Math.exp(-dt*5)
 if(sky.thunder>0&&(sky.thunder-=dt)<=0){
  rumble()
  if((boss===8||fish===STURGEON)&&state==='fight'){swim.jolt=.6;shake=10}
 }
 // Strong gusts can blow the lantern out. It relights itself after a while.
 if(sky.out>0){
  if((sky.out-=dt)<=0)relight()
 }else if((sky.nextOut-=dt*(.4+sky.gust*1.6+p)*(charmOn('moth')?.5:1))<=0){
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
 if(rainLow)rainLow.gain.setTargetAtTime(.015+.1*sky.rain+(sky.severe?.06:0)+.15*sky.surge,t,.6)
 if(rainHigh)rainHigh.gain.setTargetAtTime(.003+.025*sky.rain+.05*sky.surge,t,.6)
 if(wind)wind.gain.setTargetAtTime(.006+.09*sky.gust,t,.8)
}
// Thunder: a low roll plus a deeper second roll. Close strikes open with a crack.
function rumble(vol=.55,near=true){
 if(!ac)return
 const t=ac.currentTime
 const layer=(rate,type,hz,v,start,len,attack)=>{
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
  s.buffer=noise;s.loop=true;s.playbackRate.value=rate;f.type=type;f.frequency.value=hz
  g.gain.setValueAtTime(.001,t+start);g.gain.linearRampToValueAtTime(v,t+start+attack);g.gain.exponentialRampToValueAtTime(.001,t+start+len)
  s.connect(f).connect(g).connect(bus);s.start(t+start);s.stop(t+start+len+.05)
 }
 layer(.45,'lowpass',near?160:110,vol,0,near?3.8:3,.22)
 layer(.3,'lowpass',90,vol*.7,.5,near?4.6:3.4,.4)
 if(near)layer(1,'bandpass',900,vol*.45,0,.35,.01)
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
// Cabin windows on the far shore, and the stretch of water their light reflects on.
const cabins=[{u:465,v:62,w:110,h:62,ref:[518,165,44,95]},{u:1470,v:68,w:85,h:60,ref:[1482,165,36,125]}]
// Clicks on the scene: the lantern relights, five taps on the angler pour a cup,
// three taps on the net free a frog, and the cabin lights switch off for the night.
function boatClick(u,v){
 if(lifeClick(u,v))return true
 if(sky.out>0&&u>515&&u<615&&v>330&&v<430){relight();return true}
 if(state==='ready'||state==='wait'){
  const i=cabins.findIndex(b=>u>b.u&&u<b.u+b.w&&v>b.v&&v<b.v+b.h)
  if(i>=0){
   cabinsOff[i]=!cabinsOff[i];tone(cabinsOff[i]?260:420,cabinsOff[i]?200:520,.06,.03)
   if(cabinsOff.every(Boolean)){egg('cabins');say('GOODNIGHT, NEIGHBOURS',2)}
   return true
  }
 }
 if(state==='ready'&&u>155&&u<240&&v>355&&v<455){
  netClicks=netClicks.filter(t=>time-t<3);netClicks.push(time)
  tone(520,480,.04,.02)
  if(netClicks.length>=3&&frogHop<0){netClicks=[];frogHop=0;egg('frog');tone(380,300,.09,.05);tone(360,290,.09,.05,.14);say('RIBBIT',1.2)}
  return true
 }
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
// Called when the lure lands.
function castSecrets(){moonCast(x);toriiCast(x,y)}
// Three casts in a row into the torii gate's reflection ring a bell and raise an offering.
function toriiCast(u,v){
 if(Math.abs(u-TORII_X)<50&&v<330){
  tone(1568,1568,.2,.015)
  if(++toriiStreak>=3){
   toriiStreak=0;bell=3.2;ringBell()
   const first=!data.eggs.includes('bell');egg('bell')
   if(first){data.coins+=25;save()}
   say(first?'A BELL ACROSS THE WATER  /  +25 coins':'A BELL ACROSS THE WATER',2.4)
  }
 }else toriiStreak=0
}
function ringBell(){
 if(!ac)return
 const t=ac.currentTime
 ;[[523,.07],[1046*1.19,.035],[1568*1.04,.02],[262,.04]].forEach(([hz,v])=>{
  const o=ac.createOscillator(),g=ac.createGain()
  o.type='sine';o.frequency.value=hz
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+3.5)
  o.connect(g).connect(bus);o.start(t);o.stop(t+3.6)
 })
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
// A soft elliptical shade, used with multiply to put lights out.
// The night colour around a light, faded out toward the edge.
function shade(u,v,sx,sy,r,rgb){
 c.save();c.translate(u,v);c.scale(sx,sy)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.7,'rgba('+rgb+',.9)');g.addColorStop(1,'rgba('+rgb+',0)')
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
// A small frog hops out of the landing net and into the lake.
function drawFrog(){
 const k=Math.min(1,frogHop/.9),u=200-k*95,v=392+k*125-Math.sin(Math.PI*k)*80
 if(frogHop<.9){
  box(u-6,v-4,12,8,'#0d2414');box(u-5,v-3,10,6,'#5f9a3c');box(u-5,v-3,10,2,'#86c25a')
  box(u-4,v-5,3,3,'#86c25a');box(u+1,v-5,3,3,'#86c25a');box(u-3,v-4,1,1,'#051425');box(u+2,v-4,1,1,'#051425')
  box(u-8,v+2,4,2,'#5f9a3c');box(u+4,v+2,4,2,'#5f9a3c')
 }else{
  const r=(frogHop-.9)*60
  c.save();c.globalAlpha=1-(frogHop-.9)/.5;ring(105,517,6+r,ice,2);c.restore()
 }
}
function skyDraw(){
 const dark=(.1*sky.rain+(sky.severe?.08:0)+.07*sky.surge+(1-sky.lamp)*.32)*(1-dawn()*.6)
 if(sky.surge>.03)downpour()
 if((1-sky.lamp)>.02){
  // Cover the painted lantern glow and its reflection while it is out. Darken
  // only takes away light brighter than what is around it, so nothing goes black.
  c.save();c.globalCompositeOperation='darken';c.globalAlpha=1-sky.lamp
  shade(563,388,1,1.1,52,'60,56,46');shade(470,592,1.75,.62,175,'14,35,46')
  c.restore()
 }
 cabinsOff.forEach((clicked,i)=>{
  if(!clicked&&!cabinDark(i))return
  const b=cabins[i],[ru,rv,rw,rh]=b.ref
  c.save();c.globalCompositeOperation='darken'
  shade(b.u+b.w/2,b.v+b.h/2,1.3,.7,b.w*.45,i?'22,39,50':'26,39,44')
  shade(ru+rw/2,rv+rh/2,.5,1.3,rh*.5,i?'16,39,51':'24,41,47')
  c.restore()
 })
 if(frogHop>=0)drawFrog()
 if(bell>0){
  // The offering coin rises out of the torii reflection and fades.
  const k=1-bell/3.2,u=TORII_X,v=290-k*120
  c.save();c.globalAlpha=Math.sin(Math.PI*k);c.globalCompositeOperation='lighter'
  glow(u,v,40,'#ffcf6a66');c.globalCompositeOperation='source-over'
  ring(u,v,9,gold,3,.9+.1*sin(time*6));box(u-2,v-3,4,6,'#fff1c0');c.restore()
 }
 const d=dawn()
 if(d>0){
  // First light: warm sky over the ridge and a lift across the whole lake.
  c.save();c.globalCompositeOperation='lighter'
  const g=c.createLinearGradient(0,0,0,260)
  g.addColorStop(0,'rgba(255,170,110,'+.3*d+')');g.addColorStop(1,'rgba(255,170,110,0)')
  c.fillStyle=g;c.fillRect(-30,-30,W+60,290)
  c.globalAlpha=.07*d;box(-30,-30,W+60,H+60,'#ffd8a0')
  c.restore()
 }
 c.save();c.globalAlpha=dark;box(-30,-30,W+60,H+60,'#000a14');c.restore()
 if(sky.flash>.03){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=sky.flash*.4
  box(-30,-30,W+60,H+60,'#9cc4ff')
  if(sky.flash>.55){
   // The bolt keeps its shape for its whole flash, with a soft glow and a branch.
   const path=(pts,w,color)=>{c.beginPath();pts.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.strokeStyle=color;c.lineWidth=w;c.stroke()}
   c.globalAlpha=sky.flash*.35;path(sky.path,7,'#9cc4ff')
   c.globalAlpha=sky.flash;path(sky.path,2.2,'#eaf4ff');path(sky.branch,1.3,'#d6e8ff')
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

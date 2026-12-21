'use strict'
// Boss fish. Every ten minutes or so a huge shadow crosses the lake; a lure that
// lands near it is taken whatever the retrieve. Each boss has a health bar, a
// trick of its own and a harder second half. It can only be netted once beaten.
const giantInfo={
 [TOLL]:{trick:'WHEN THE BELL RINGS, LET GO',note:'A bell hangs from its jaw. It rings before every charge: let go.',len:104},
 [COIL]:{trick:'STEER AGAINST THE TWIST',note:'Winds the line both ways. Move the mouse against the twist.',len:150},
 [EATER]:{trick:'RELIGHT THE LANTERN TO BLIND IT',note:'Swallows your light. Press L or click the lantern to blind it.',len:118}}
const giantOrder=[TOLL,COIL,EATER],SHADOW_REACH=150
const shadow={fish:-1,x:0,y:0,y0:0,t:0,pull:0,next:240,turn:0,again:-1,last:-1}
let giant=null

// The shadow on the lake.
function shadowStep(dt){
 const s=shadow
 if(s.fish<0){
  if(!life.off&&!guided&&calm()&&(s.next-=dt*moodGain('shadow')*(charmOn('cord')?1.5:1))<=0)shadowRises()
  return
 }
 // It waits while the angler is busy with another fish.
 if(!['ready','charge','flight','wait'].includes(state))return
 s.t+=dt
 if(state==='wait'&&s.pull>0){s.x+=(x+30-s.x)*dt*1.4;s.y+=(y-s.y)*dt*1.4}
 else{s.pull=0;s.x-=dt*11;s.y+=(s.y0+sin(s.t*.25)*45-s.y)*dt}
 if(s.x<740){s.fish=-1;s.next=540+fx()*120;if(calm())say('THE SHADOW SINKS AWAY',2)}
}
function shadowRises(){
 const s=shadow,fresh=giantOrder.filter(f=>!data.records[species[f][0]]),pool=fresh.length?fresh:giantOrder
 s.fish=s.again>=0?s.again:pool[s.turn++%pool.length]
 s.again=-1;s.x=1570;s.y=s.y0=370+fx()*160;s.t=s.pull=0
 say('SOMETHING HUGE IS MOVING UNDER THE WATER',2.4);tone(58,40,1.4,.12);tone(87,62,1.2,.06,.3)
}
// Called while the lure is out. Small fish scatter once the shadow turns.
function giantNear(dt){
 const s=shadow
 if(s.fish<0||s.t<1)return false
 if(Math.hypot(x-s.x,(y-s.y)*1.5)>SHADOW_REACH){s.pull=0;return false}
 if(!s.pull){say('IT TURNS TOWARD YOUR LURE',2);tone(70,52,.8,.1)}
 s.pull+=dt;lure.target=-1;lure.interest=0;lure.following=false
 if(s.pull<1.7)return true
 fish=s.fish;boss=-1;s.fish=-1
 weight=wishWeight(+(species[fish][1]*(.7+.3*rand())).toFixed(1))
 enter('bite');splash(46);shake=9;chord(110,165,220)
 return true
}

// The fight.
function newGiant(){
 giant=!isGiant(fish)?null:{hp:1,shown:1,half:false,card:5,leapt:false,beat:1,ring:0,cd:4.4,lead:0,hit:0,held:0,left:1,
  twist:0,way:1,flip:3.4,kink:0,wound:false,dark:0,healed:0,stun:0,orb:9,flash:0}
}
function giantName(){return species[fish][0].toUpperCase()}
function hurt(n){
 const g=giant
 if(!g||g.hp<=0)return
 g.hp=Math.max(0,g.hp-n)
 if(!g.half&&g.hp<=.5){
  g.half=true;g.cd=2.4
  say(giantName()+' IS FURIOUS',2);giantLeap(860);chord(98,117,139)
 }
 if(g.hp<=0){
  giantLight();g.lead=g.hit=g.stun=0
  say(giantName()+' IS BEATEN  /  REEL IT IN',2);chord(392,523,659);shake=10
 }
}
function giantLeap(v){swim.vz=v;splash(50);shake=14}
// A clean counter during a run hurts it as well.
function giantCounter(){hurt(.04)}
function giantPull(){const g=giant;return !g?1:g.stun>0||g.hp<=0?.2:g.half?1.12:1}
function giantGain(){return giant&&giant.stun>0?1.8:1}
// Extra line load for this step. May end the fight.
function giantStep(dt){
 const g=giant
 if(!g)return 0
 g.card=Math.max(0,g.card-dt);g.shown+=(g.hp-g.shown)*Math.min(1,dt*5)
 g.ring+=dt;g.orb+=dt;g.flash=Math.max(0,g.flash-dt*2)
 if(!g.leapt&&g.card<4.5){g.leapt=true;giantLeap(780)}
 if((g.beat-=dt)<=0&&g.hp>0){g.beat=g.half?.8:1.25;tone(62,44,.16,.06);tone(57,40,.14,.045,.17)}
 // A blinded or beaten fish cannot shake a slack hook.
 swim.grace=g.stun>0||g.hp<=0?1:0
 if(g.hp<=0){energy=.15;return 0}
 energy=.35+.6*g.hp
 const steady=held&&tension>.25&&tension<.85&&phase!=='run'
 if(steady)hurt(dt*(fish===COIL?(Math.abs(g.twist)<.4?.026:.008):.013))
 if(g.hp<=0)return 0
 return fish===TOLL?tollStep(dt):fish===COIL?coilStep(dt):eaterStep(dt)
}
// The Tollkeeper: the bell, a beat, then a charge. Two charges in a row once angry.
function tollStep(dt){
 const g=giant
 if(g.lead>0||g.hit>0)remaining=Math.max(remaining,.6)
 if(g.hit>0){
  g.hit-=dt;swim.kick=Math.max(swim.kick,.5);dist+=dt*110
  if(held)g.held+=dt
  const load=held?3.4:.34
  if(g.hit<=0){
   if(g.held<.25){hurt(.09);counters++;say('IT CHARGED PAST',1);chord(659,988)}
   if(--g.left>0&&g.hp>0)tollBell()
  }
  return load
 }
 if(g.lead>0){
  g.lead-=dt
  if(g.lead<=0){g.hit=g.half?.75:.5;g.held=0;splash(30);shake=10;tone(120,50,.4,.16)}
  return held?0:.2
 }
 if(phase==='rest'&&(g.cd-=dt)<=0){g.left=g.half?2:1;g.cd=g.half?2.6:3.2;tollBell()}
 return 0
}
function tollBell(){giant.lead=giant.half?.72:.95;giant.ring=0;ringBell();tone(392,392,.5,.05)}
// Grandmother Coil: the line winds one way, then the other. Steering against it unwinds it.
function coilStep(dt){
 const g=giant
 // Time to read the name card first.
 if(g.card>1.6)return 0
 if((g.flip-=dt)<=0){g.way*=-1;g.flip=(g.half?2.3:3.1)+rand()*1.5;tone(g.way>0?330:240,g.way>0?240:330,.3,.05)}
 const against=rod*g.way<-.3,wind=g.half?.54:.42
 let m=g.twist*g.way
 const next=m+dt*(against?wind-1.2*Math.abs(rod):wind)
 // Steering only unwinds; it cannot wind the line the other way.
 m=against?Math.max(Math.min(m,0),next):next
 g.twist=clamp(m*g.way,-1.02,1.02)
 const size=Math.abs(g.twist)
 if(size>.4)g.wound=true
 if(g.wound&&size<.12){g.wound=false;hurt(.07);counters++;say('UNWOUND',1);chord(587,880)}
 g.kink=size>=1?g.kink+dt:0
 if(g.kink>.3)lose('LINE KINKED','STEER AGAINST THE TWIST')
 return 0
}
// The Lantern Eater: swallows the light, heals in the dark, and is blinded when it returns.
function eaterStep(dt){
 const g=giant
 if(g.stun>0){g.stun-=dt;return 0}
 if(g.dark>0){
  g.dark+=dt
  if(g.healed<.12){const h=dt*(g.half?.022:.015);g.healed+=h;g.hp=Math.min(1,g.hp+h)}
  if(sky.out<=0){
   g.dark=0;g.stun=g.half?1.9:2.4;g.flash=1;sky.lamp=1;g.cd=g.half?4.2:5.5
   say('BLINDED',1);counters++;shake=8;chord(784,1175,1568);hurt(.1)
  }
  // It is stronger in the dark: reeling blind strains the line. Letting go is safe.
  return held?.42:.28
 }
 if(sky.out>0||phase==='rest'&&(g.cd-=dt)<=0){
  g.dark=.001;g.healed=0;g.orb=0;sky.out=1e9
  hiss(500,.2,.6);tone(260,60,.5,.1);say('IT SWALLOWED YOUR LIGHT',1.2)
 }
 return 0
}
// Give the light back if the fight ends in the dark.
function giantLight(){if(giant&&giant.dark>0){giant.dark=0;sky.out=0}}
// After a loss the same boss returns once within a few minutes.
function giantLost(){
 giantLight();giant=null
 shadow.again=shadow.last===fish?-1:fish
 shadow.last=shadow.last===fish?-1:fish
 shadow.fish=-1;shadow.next=170+fx()*40
}
function giantWon(extras){
 const first=!(data.records[species[fish][0]].n>1),pay=first?500:150
 extras.unshift('BOSS BEATEN · '+species[fish][0]+' (+'+pay+')')
 giantLight();giant=null;shadow.last=-1;shadow.next=540+fx()*120
 return pay
}
function giantJournal(){
 return '<h3>Bosses</h3>'+giantOrder.map(f=>{
  const r=data.records[species[f][0]]
  return '<div class="row"><div class="item">'+picture(f,!!r)+'<div>'+(r?species[f][0]+' ★':'Unknown shadow')+'<small>'+(r?giantInfo[f].note:'Cast at the huge shadow when it crosses the lake.')+'</small></div></div><small>'+(r?r.kg+' kg · ×'+r.n:'Unbeaten')+'</small></div>'
 }).join('')
}

// Screen text and bars.
function giantHint(hint){
 const g=giant
 if(!g)return hint
 if(g.hit>0)return 'CHARGE!  /  LET GO'
 if(g.lead>0)return 'THE BELL RINGS  /  LET GO'
 if(hint==='RELEASE!'||hint==='REEL NOW!')return hint
 if(g.hp<=0)return phase==='rest'?'IT IS BEATEN  /  REEL IT IN':hint
 if(g.stun>0)return 'BLINDED  /  REEL NOW!'
 if(g.dark>0)return 'PRESS L OR CLICK THE LANTERN'
 if(fish===COIL){
  if(coilWarn())return 'LINE TWISTING  /  STEER '+(g.way>0?'UP':'DOWN')
  if(phase!=='rest')return 'SHE DIVES  /  LET GO'
 }
 return hint
}
function coilWarn(){const g=giant;return g&&fish===COIL&&g.hp>0&&g.twist*g.way>.3&&rod*g.way>-.3}
function giantHud(){
 const g=giant
 if(!g||!['fight','net'].includes(state))return
 const x0=556,w=560
 if(!quiet())label(giantName(),42,27,red)
 box(x0-4,54,w+8,24,'#00101c');box(x0-2,56,w+4,20,cream);box(x0,58,w,16,'#1d0f14')
 box(x0,58,Math.round(w*g.shown),16,'#ffd9a0');box(x0,58,Math.round(w*g.hp),16,g.half?'#e2452f':'#c8563a')
 box(x0,58,Math.round(w*g.hp),5,'#ffffff30');box(x0+w/2-1,56,3,20,cream)
 if(state==='fight'&&fish===COIL&&g.hp>0){
  // Twist gauge: the marker runs toward the way the line is winding.
  const u=724,v=460,r=118,k=Math.abs(g.twist)
  box(u-13,v-r-6,26,r*2+12,'#00101ccc');box(u-9,v-r,18,r*2,'#ed6550')
  box(u-9,v-r*.75,18,r*1.5,'#8a7a52');box(u-9,v-r*.4,18,r*.8,'#76bcc8')
  box(u-17,v+g.twist*r-4,34,8,k>.75?'#ffffff':cream);box(u-13,v+g.twist*r-2,26,4,'#06202c')
  if(!quiet())label('TWIST',v-r-18,18,cream,u)
  if(coilWarn())arrow(g.way>0)
 }
 if(g.card>0&&state==='fight'&&!quiet()){
  const a=Math.min(1,(5-g.card)/.3,g.card/.7)
  c.save();c.globalAlpha=a
  const band=c.createLinearGradient(300,0,1372,0)
  band.addColorStop(0,'#020d1600');band.addColorStop(.25,'#020d16d8');band.addColorStop(.75,'#020d16d8');band.addColorStop(1,'#020d1600')
  box(300,142,1072,128,band)
  c.font='900 62px Georgia,serif';c.textAlign='center';c.letterSpacing='5px';c.lineWidth=8;c.strokeStyle='#1a0708'
  c.strokeText(giantName(),836,208);c.fillStyle='#ffb27a';c.fillText(giantName(),836,208)
  label(giantInfo[fish].trick,250,26,cream);c.restore()
 }
}

// Shapes, in cells of three pixels. Half-height of the body at cell i.
function giantShape(kind,i){
 const len=giantInfo[kind].len,f=i/len
 if(kind===TOLL){
  if(f>.87)return 2+(f-.87)*34
  return f<.13?1.4+f*46:10.5*Math.pow(Math.sin(PI*Math.min(1,f*.9+.14)),.7)*(1.08-.5*f)+1.2
 }
 if(kind===COIL)return (f<.05?2.6+f*52:5.4)*(1-.72*f)
 if(f>.9)return 3+(f-.9)*62
 return f<.22?1.6:8.6*Math.pow(Math.sin(PI*clamp((f-.17)/.8)),.55)+1.4
}
function giantSpine(kind,i,tail,load){
 const f=i/giantInfo[kind].len
 return kind===COIL?sin(tail*.6-f*9)*Math.pow(f,.7)*(6+load*3):sin(tail*.6-f*3.6)*f*f*(3.4+load*2)
}
function drawGiant(u,v,angle,scale=1){
 const kind=fish,len=giantInfo[kind].len,g=giant||{},tail=swim.tail,load=swim.load
 const [,,,,,flank,stripe]=species[kind],ink='#020f18'
 const mid=i=>Math.round(giantSpine(kind,i,tail,load)),half=i=>giantShape(kind,i)
 c.save();c.translate(u,v);c.rotate(angle);c.scale(scale*3,scale*3)
 // Outline first, so fins and body share one edge.
 for(let i=0;i<len;i++){const m=mid(i),h=half(i);box(i-1,m-h-1,3,h*2+2,ink)}
 if(kind===COIL)for(let i=12;i<len-3;i++){const m=mid(i),h=half(i),fin=2+(i%5<3?1:0)+sin(time*5-i*.3);box(i,m-h-fin-1,1,fin+1,ink);box(i,m-h-fin,1,fin,i%3?'#8d8a58':'#b9b47c');box(i,m+h,1,fin*.6,'#8d8a58')}
 if(kind===TOLL)for(let i=0;i<15;i++){const at=len-15+i,m=mid(at);box(at,m-half(at)-i*.75-1,2,i*.75+2,ink);box(at,m-half(at)-i*.75,1,i*.75+1,'#42525b')}
 if(kind!==COIL){
  // Back and belly fins set close to the tail.
  const at=Math.round(len*.7)
  for(let i=0;i<12;i++){const m=mid(at+i),h=half(at+i),q=(12-i)*.62;box(at+i,m-h-q,1,q,ink);box(at+i,m-h-q+1,1,q,'#42505a');box(at+i,m+h,1,q*.8,'#42505a')}
 }
 for(let i=0;i<len;i++){
  const m=mid(i),h=half(i),f=i/len
  box(i,m-h,1,h*2,flank);box(i,m-h,1,Math.ceil(h*.75),kind===COIL?'#3f4732':kind===TOLL?'#34434c':'#363c26')
  box(i,m-h,1,1,kind===COIL?'#9ba474':'#8fa3a6');box(i,m+Math.floor(h*.5),1,Math.ceil(h*.5),kind===TOLL?'#c9cdbd':kind===COIL?'#cdc89a':'#c8b478')
  if(hash(i,31)>.6)box(i,m-h+hash(i,32)*h*1.4,1,1.4,kind===TOLL?'#56704f':'#22281a')
  if(kind===TOLL&&f<.86){if(i%7<3)box(i,m-h-1,1,3-Math.abs(i%7-1),'#b9c6c3');if(i%6<3&&i>14)box(i,m-1+(i%6===1?0:.5),1,2,stripe)}
  if(kind===COIL&&i%9<3)box(i,m-h+1,1,h*.9,'#2c3323')
  if(kind===EATER&&f>.24&&f<.9){if((i+Math.floor(h))%4===0)box(i,m-h*.5,1,h,'#7d8355');if(hash(i,33)>.78)box(i,m-h*.2+hash(i,34)*h*.6,2,2,'#20240f')}
 }
 if(kind===TOLL){
  const m=mid(12)
  box(13,m-4,4,4,gold);box(14,m-3,2,2,ink)
  for(let k=0;k<3;k++)line(5+k*2,m+3,3+k*2+sin(time*3+k)*1.2,m+9+k,'#c9b48a',.8)
  line(22,mid(22)-6,20,mid(22)+6,'#22303a',1.2);line(25,mid(25)-6,23,mid(25)+6,'#22303a',1.2)
  // An old bronze bell on a chain, and somebody's lure still in its lip.
  const ringing=g.lead>0||g.hit>0,swing=ringing?sin(time*26)*4:sin(time*2)*.8,bx=17+swing,by=mid(17)+half(17)+6
  line(17,mid(17)+half(17)-1,bx,by,'#8f8468',1)
  box(bx-4,by,8,7,ink);box(bx-3,by,6,5,ringing?'#ffd37a':'#b98a3c');box(bx-4,by+5,8,2,ringing?'#ffe9b0':'#8f6526');box(bx-1+swing*.3,by+7,2,2,'#4a3516')
  box(1,m+1,2,4,red);box(1,m+3,2,2,cream)
 }else if(kind===COIL){
  const m=mid(5)
  box(5,m-4,5,5,'#e9efe2');box(6,m-3,3,3,'#b8c6bd');box(0,m+1,9,1,ink)
  for(let k=0;k<4;k++)box(1+k*2,m+1,1,2,cream)
  for(let k=0;k<3;k++)line(1,m+2,-9-k*3,m+4+k*3+sin(time*2.4+k)*2,'#cdc89a',.7)
  for(let k=0;k<5;k++)line(12+k,m+3,18+k*2,m+8+sin(time*4+k)*1.5,'#8d8a58',1.2)
 }else{
  // Long jaws. They gape while it swallows the light.
  const gape=g.dark>0&&g.orb<.9?Math.sin(PI*g.orb/.9)*7:.8,m=mid(20)
  for(let i=0;i<27;i++){
   const k=1-i/27
   box(i,m+1+gape*k,1,3,ink);box(i,m+1+gape*k,1,2,'#8f8556');box(i,m-2-gape*k*.5,1,2,'#4a5033')
   if(i%3===0){box(i,m-gape*k*.5,1,2,'#fff3d8');box(i+1,m+gape*k,1,1.6,'#fff3d8')}
  }
  box(28,m-5,4,4,g.stun>0?'#ffffff':gold);box(29,m-4,2,2,g.stun>0?'#ffffff':ink)
 }
 c.restore()
}
// The shadow: the same outline, seen dimly from above.
function shadowDraw(){
 const s=shadow
 if(s.fish<0)return
 const len=giantInfo[s.fish].len,a=Math.min(1,s.t/3,Math.max(0,(s.x-740)/90)),beat=s.t*(s.pull?7:3.2)
 c.save();c.translate(s.x-40,s.y)
 // Pale, disturbed water around it, so the dark shape reads at a glance.
 c.save();c.globalAlpha=a*(.5+.12*sin(s.t*1.7));c.translate(len*1.4,0);c.scale(1,.3);glow(0,0,len*2.5,'#5fa3bd88');c.restore()
 for(let pass=0;pass<2;pass++){
  c.globalAlpha=a*(pass?.82:.4);c.fillStyle='#00060b'
  const grow=pass?0:4
  c.beginPath()
  for(let i=0;i<=len;i+=3)c.lineTo(i*3,(giantSpine(s.fish,i,beat,0)*1.4-giantShape(s.fish,i)-grow)*2.1)
  for(let i=len;i>=0;i-=3)c.lineTo(i*3,(giantSpine(s.fish,i,beat,0)*1.4+giantShape(s.fish,i)+grow)*2.1)
  c.closePath();c.fill()
 }
 // The water humps and slides off its back.
 for(let j=0;j<3;j++){
  const k=(s.t*.35+j/3)%1
  c.globalAlpha=a*(1-k)*.8
  // A bow wave spreading from the snout.
  line(-8+k*150,-10-k*34,40+k*190,-22-k*44,'#a9dcec',2.4);line(-8+k*150,14+k*34,40+k*190,26+k*44,'#a9dcec',2.4)
 }
 c.globalAlpha=a*.7
 for(let i=10;i<len-14;i+=7)box(i*3,(giantSpine(s.fish,i,beat,0)*1.4-giantShape(s.fish,i))*2.1-2+sin(s.t*4+i),13,2,'#8fc6dc')
 if(s.pull){c.globalAlpha=a;glow(22,-5,14,'#ffcf6a99');box(18,-7,7,5,'#ffe29a')}
 c.restore()
}
// Around the hooked boss: bell rings, the stolen light and the flash that blinds it.
function giantFx(a,d,size){
 const g=giant
 if(!g)return
 c.save()
 if(g.lead>0||g.hit>0&&fish===TOLL)for(let j=0;j<3;j++){const k=g.ring*1.1-j*.22;if(k>0&&k<1){c.globalAlpha=(1-k)*.9;ring(a+40,d+20,20+k*190,'#ffc46a',4,.5)}}
 c.globalCompositeOperation='lighter'
 if(g.dark>0&&g.orb<.6){const k=g.orb/.6,u=564+(a-564)*k,v=388+(d-388)*k-90*Math.sin(PI*k);glow(u,v,60*(1-k*.5),'#ffb04acc');glow(u,v,18,'#fff1c8')}
 if(g.dark>.5&&state==='fight'){
  // Your light, glowing through its ribs.
  const u=a+186*size,v=d+giantSpine(EATER,62,swim.tail,swim.load)*3*size,on=Math.min(1,(g.dark-.5)*2)
  c.globalAlpha=on*(.75+.25*sin(time*7));glow(u,v,120,'#ff8a1e99');glow(u,v,44,'#ffd98acc')
  c.globalCompositeOperation='source-over';c.globalAlpha=on*.6
  for(let k=-3;k<4;k++)line(u+k*15,v-20,u+k*15-6,v+22,'#1a1206',4)
  c.globalCompositeOperation='lighter'
 }
 if(g.flash>0){c.globalAlpha=g.flash;glow(564,388,620,'#ffe2a866');glow(564,388,160,'#fff6dc')}
 c.restore()
}

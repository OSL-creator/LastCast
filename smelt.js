'use strict'
// Smelt: on some nights a cloud of tiny silver fish gathers in the lantern light.
// Click it and dip with the hand net each time the shoal crosses the hoop.
const NET_X=800,NET_Y=560,DIP_TIME=13
const smelt={next:150,here:0,t:0,n:0,wait:0,hit:0,last:0,fish:[]}
for(let i=0;i<46;i++)smelt.fish.push({a:hash(i,111)*6.28,r:.25+hash(i,112)*.75,lag:hash(i,113)*.22,s:hash(i,114)})

function smeltStep(dt){
 const s=smelt
 s.t+=dt;s.hit=Math.max(0,s.hit-dt*2.2)
 if(state==='dip'){
  s.wait=Math.max(0,s.wait-dt)
  if(age>=DIP_TIME)smeltDone()
  return
 }
 if(s.here>0){
  // They come for the light and leave without it.
  s.here-=dt
  if(sky.out>0||sky.severe)s.here=Math.min(s.here,1)
  if(s.here<=0)s.next=330+fx()*150
  return
 }
 const b=beat()
 if(life.off||guided||sky.severe||sky.out>0||shadow.fish>=0||b&&(b.hold||b.boss))return
 if(state==='ready'&&(s.next-=dt)<=0){s.here=45;say('SMELT AT THE LANTERN  /  '+(phone?'TAP':'CLICK')+' THEM TO DIP',3);tone(1200,1600,.12,.04);tone(1500,1900,.1,.03,.12)}
}
// Where the middle of the shoal is. Between dips it idles by the boat; in a run it
// sweeps through the hoop, quicker and quicker.
function shoalAt(lag=0){
 if(state!=='dip')return [735+Math.sin(smelt.t*.5-lag)*38,520+Math.cos(smelt.t*.7-lag)*18]
 const a=age-lag,p=1.5*a+.055*a*a
 return [NET_X+235*Math.sin(p),NET_Y+62*Math.sin(p*2+.5)*Math.cos(p*.5)]
}
function smeltNear(){const [u,v]=shoalAt();return Math.hypot(u-NET_X,(v-NET_Y)*1.4)}
function smeltClick(u,v){
 if(smelt.here<=0||state!=='ready'&&state!=='wait')return false
 const [a,b]=shoalAt()
 if(Math.hypot(u-a,(v-b)*1.5)>115)return false
 smelt.n=smelt.last=0;smelt.wait=.3;enter('dip');chord(659,880,1175);say('THIRTEEN SECONDS  /  FILL THE NET',2)
 return true
}
function smeltDip(){
 const s=smelt
 if(s.wait>0)return
 const d=smeltNear(),n=d<42?7+Math.round(fx()*2):d<95?3+Math.round(fx()*2):0
 s.wait=n?.42:.75;s.hit=1;s.last=n;s.n+=n
 x=NET_X;y=NET_Y;splash(n?10+n*2:5)
 if(n){tone(500+n*40,900+n*50,.14,.08);say('+'+n+(n>6?'  /  FULL NET':''),.7);buzz(30)}
 else{tone(260,170,.18,.06);say('THEY SCATTER',.7)}
}
function smeltDone(){
 const s=smelt,n=s.n,coins=n*3,best=n>(data.smeltBest||0)
 s.here=0;s.next=330+fx()*150;reset()
 data.smelt=(data.smelt||0)+n;data.smeltBest=Math.max(n,data.smeltBest||0);data.coins+=coins;data.tonight.coins+=coins;save()
 modal(n?n+' smelt':'An empty net','<p>'+(n>=45?'The bucket is mostly fish.':n>=25?'Enough for supper, and for the heron.':n?'Small, silver and very surprised.':'They were faster. They are always faster.')+'</p><small>+'+coins+' coins'+(best&&n?'  /  BEST RUN YET':'  /  best '+data.smeltBest)+'  /  '+data.smelt+' in all</small>',[['Back to the rod',closePanel]])
}
function smeltDraw(){
 const s=smelt
 if(s.here<=0&&state!=='dip')return
 const fade=state==='dip'?1:Math.min(1,s.here/2,(45-s.here)/2)
 c.save()
 if(state==='dip'){
  const near=smeltNear()<95,drop=s.hit*16
  c.globalAlpha=.5;c.fillStyle='#02131d';c.beginPath();c.ellipse(NET_X,NET_Y+6,64,25,0,0,PI*2);c.fill();c.globalAlpha=1
  line(NET_X-58,NET_Y-6+drop,NET_X-250,NET_Y-120,'#2a1a10',11);line(NET_X-58,NET_Y-6+drop,NET_X-250,NET_Y-120,'#8a5a32',6)
  c.lineWidth=8;c.strokeStyle='#2a1a10';c.beginPath();c.ellipse(NET_X,NET_Y+drop,62,24,0,0,PI*2);c.stroke()
  c.lineWidth=4;c.strokeStyle=near?gold:'#d8b27a';c.stroke()
  c.save();c.clip();c.globalAlpha=.45;c.strokeStyle='#e8ddb8';c.lineWidth=1.3
  for(let i=-5;i<6;i++){c.beginPath();c.moveTo(NET_X+i*14-30,NET_Y-30+drop);c.lineTo(NET_X+i*14+30,NET_Y+30+drop);c.moveTo(NET_X+i*14+30,NET_Y-30+drop);c.lineTo(NET_X+i*14-30,NET_Y+30+drop);c.stroke()}
  c.restore()
 }
 const scared=state==='dip'&&s.last===0?s.hit*70:0
 for(const f of s.fish){
  const [u,v]=shoalAt(f.lag),[a,b]=shoalAt(f.lag+.03),turn=Math.atan2(v-b,u-a),spin=f.a+s.t*(1+f.s)
  const r=30+scared,px=u+Math.cos(spin)*f.r*r*1.5,py=v+Math.sin(spin)*f.r*r*.62,flash=Math.sin(s.t*6+f.a*9)>.55
  c.globalAlpha=fade*(flash?1:.6);c.save();c.translate(px,py);c.rotate(turn)
  box(-7,-2,14,4,'#0a2631');box(-6,-1,12,2,flash?'#f4fbff':'#8fb9c6');box(-10,-2,3,4,flash?'#cfe6ee':'#5f8794');c.restore()
 }
 if(state!=='dip'){const [u,v]=shoalAt();c.globalAlpha=fade*(.4+.3*Math.sin(s.t*4));ring(u,v,70,gold,2,.45)}
 c.restore()
}
function smeltHud(){
 label('DIP WHEN THEY CROSS THE NET',822,30,smeltNear()<95?gold:cream)
 label(smelt.n+' SMELT',904,24,cream,1265)
 gauge(1-age/DIP_TIME,k=>k<.2?'#ed6550':ice)
}

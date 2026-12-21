'use strict'
let c=canvas.getContext('2d')
const lake=new Image(), W=1672,H=941,cream='#ffedc7',gold='#ffbf55',ice='#91ede8',red='#ff7354'
const {sin,cos,PI}=Math
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function line(x,y,u,v,color,width=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function ring(x,y,r,color,width=2,ratio=.26){
 c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g)
}
function label(text,y,size=27,color=cream,x=836){
 if(phone)return phoneLabel(tapText(text),y,size,color,x)
 c.font='bold '+size+'px Consolas,monospace';c.textAlign='center';c.letterSpacing='2px'
 c.lineWidth=6;c.strokeStyle='#011521';c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)
}
const rain=Array.from({length:360},()=>({x:rand()*1800-60,y:185+rand()*760,offset:rand()*2,speed:800+rand()*550}))
function lakeView(){
 const art=boatArt()
 c.drawImage(art,0,0,W,H)
 // Refract strips of the reflected shore and hull.
 for(let j=170;j<940;j+=4){
  if(j>290&&j<540)continue
  let shift=Math.round((sin(j*1.2+time*3)+cos(j*.19-time*2))*(j<290?2:4))
  c.drawImage(art,0,j,W,4,shift,j,W,4)
 }
 moonPath()
 lifeFar()
 hillFog()
 fogDraw()
 lifeNear()
 waterBack();chumDraw();schoolDraw();shadowDraw()
 crew()
 c.save();c.scale(1,.19)
 for(let i=0;i<36;i++){
  let u=(i*359+time*(10+i%4*5))%2200-260
  glow(u,(152+27*sin(i*46+time*.29))/.19,140+80*sin(i*3),'#98cef132')
 }
 c.restore()
 // A severe storm doubles the rain and drives it sideways.
 // Rain thickens as a storm picks up: up to 2.5 times in a heavy storm, and
 // from 2.5 to 6 times in a severe one at the peak of a downpour.
 const heavy=sky.severe?2.5+3.5*sky.surge:1+1.5*clamp((sky.rain-.65)/.35)
 const drops=Math.round(rain.length*clamp(sky.rain*1.1)*heavy*rainShare()),slant=4+sky.gust*18+sky.surge*26,streak=1+sky.surge*1.6
 const falling=new Path2D(),near=new Path2D()
 let rings=0
 for(let i=0;i<drops;i++){
  const n=Math.floor(i/rain.length),q=rain[i%rain.length]
  const p=n?{x:(q.x+60+397*n)%1800-60,y:185+(q.y-185+173*n)%760,offset:q.offset+.61*n,speed:q.speed}:q
  let k=(time+p.offset)%1.76-.83
  if(k<0){
   let u=p.x-k*p.speed*(.15+sky.gust*.3),v=p.y+k*p.speed
   // In a downpour every fifth drop is a heavier streak close to the eye.
   const big=sky.surge>.2&&i%5===0,path=big?near:falling,len=big?1.6:1
   path.moveTo(u,v);path.lineTo(u-slant*len,v+p.speed*.025*streak*len)
  }else if(rings<900&&!(p.x<635&&p.x>125&&p.y>310&&p.y<530)){
   rings++
   c.globalAlpha=(1-k)*.48
   ring(p.x,p.y,2+k*(12+p.y*.019),'#65c3e4',1.6)
   if(k<.14)box(p.x,p.y-4,3,4,ice)
   c.globalAlpha=1
  }
 }
 c.strokeStyle='#86c2e676';c.lineWidth=1.7;c.stroke(falling)
 if(sky.surge>.2){c.save();c.globalAlpha=Math.min(1,sky.surge*1.2);c.strokeStyle='#a9d6f099';c.lineWidth=2.6;c.stroke(near);c.restore()}
}
function drawFish(u,v,angle,scale=1){
 if(fish===TURTLE)return drawTurtle(u,v,angle,scale)
 c.save();c.translate(u,v);c.rotate(angle);c.scale(scale*3*[.72,1,.94,1,1.1,1.05,.9,1.2,.95,1.3,.75,1.1,1.45,1.5,1.05,1,.95,.7,,,,1.02,1.3][fish],scale*3)
 let [,,,,,flank,stripe]=species[fish],height=[1.25,1,1.1,1.24,.74,.95,.85,.72,1,.8,1.3,.72,.34,.42,.9,1.05,1.1,1.15,,,,1.22,.92][fish]
 if(fish===LANTERN&&!portrait){c.save();c.globalCompositeOperation='lighter';glow(26,0,60,'#9ff5e855');c.restore()}
 for(let i=0;i<55;i++){
  const f=i/42,tail=i>42
  let center=Math.round(sin(swim.tail-f*4)*f*f*(2+swim.load*2))
  let h=Math.round(tail?2+(i-42)*.56:1.6+height*7*Math.sin(PI*f)**.8*(1.28-.64*f))
  if(i>50)h-=i-50
  if(i>(fish===4?28:15)&&i<(fish===4?37:27))box(i,center-h-1-((fish===4?37:27)-i)*.4,1,6,'#536779')
  box(i,center-h-1,1,h*2+3,'#021b28')
  box(i,center-h,1,h*2+1,tail?'#475969':flank)
  box(i,center-h,1,Math.ceil(h*.55),'#385669')
  box(i,center-h,1,1,'#bce1dc')
  if(!tail){
   box(i,center+Math.floor(h*.48),1,Math.ceil(h*.52)+1,'#ffefd3')
   if(i>7)box(i,center,1,2,stripe)
   if(fish===0&&i===10)box(i,center-4,3,5,'#142b38')
   if(fish===3&&i>9&&i%4===0)box(i,center-4,2,3,'#ffd273')
   if(fish===4&&i>11&&i%4===2)box(i,center-3,2,2,'#f9e5a6')
   if(fish===7&&i>9&&i%5===0)box(i,center-h+1,2,h,'#2f4632')
   // Sturgeon: a row of bony plates along the back.
   if(fish===STURGEON&&i>8&&i%4===0)box(i,center-h-1,2,3,'#d6dcd8')
   if(fish===LANTERN&&i%6===3)box(i,center-2,2,2,'#fffbd8')
   if(i>10&&i%3===1)box(i,center-Math.floor(1+Math.abs(sin(i*2))*(h-2)),1,1,'#243747')
  }
 }
 box(4,-3,3,3,gold);box(4,-3,2,2,'#051425');box(0,1,5,1,'#412939')
 // Catfish whiskers and the walleye's glassy eye.
 if(fish===5)for(let k=0;k<3;k++)line(1,1+k,-7+k,4+k*3,'#c9c2a4',.6)
 if(fish===6){box(3,-4,5,5,'#e8f6e6');box(5,-3,2,2,'#051425')}
 for(let i=0;i<8;i++)box(11+i,2+i*.6,1,4,'#ab744e')
 c.restore()
}
// Paint the fish on its own small canvas, then tint it under water in one go.
// A filter on each of the fish's thousand rectangles took gigabytes of graphics memory.
let c2=null
const canFilter='filter' in CanvasRenderingContext2D.prototype
function fishSprite(u,v,angle,size,sub){
 if(!c2){const k=document.createElement('canvas');k.width=960;k.height=900;c2=k.getContext('2d')}
 const main=c,ax=300,ay=450
 c2.clearRect(0,0,960,900)
 c=c2;try{(isGiant(fish)?drawGiant:drawFish)(ax+u-Math.floor(u),ay+v-Math.floor(v),angle,size)}finally{c=main}
 // Safari has no canvas filter: shade the fish on its own canvas instead.
 if(sub>.05&&!canFilter){
  c2.save();c2.globalCompositeOperation='source-atop';c2.globalAlpha=sub*.55;c2.fillStyle='#0a2c3c'
  c2.fillRect(0,0,960,900);c2.restore()
 }
 c.save()
 if(sub>.05&&canFilter)c.filter='brightness('+(1-sub*.5).toFixed(2)+') saturate('+(1-sub*.65).toFixed(2)+')'
 c.drawImage(c2.canvas,Math.floor(u)-ax,Math.floor(v)-ay);c.restore()
}
function tackle(){
 let fighting=state==='fight'||state==='net'||state==='eight',casting=['title','ready','charge','dip'].includes(state)
 let run=fighting&&phase==='run', load=fighting?tension:state==='charge'?-power*.8:.1
 let tx=617+load*46+rod*30+rodSide*64,ty=205+rod*78+load*85+sin(time*2)*4
 if(fighting){
  tx+=swim.load*32+sin(time*62)*swim.kick*10
  ty+=swim.vy*.065-swim.z*.23+swim.impact*20+sin(time*48)*swim.load*9
 }
 if(state==='wait')ty-=lure.turn*42
 // A counter hauls the fish, the line and the rod tip together.
 const [yx,yy]=fighting?yankAt():[0,0]
 tx+=yx*.3;ty+=yy*.3
 if(state==='flight')ty+=sin(age*6)*98
 for(let pass=0;pass<2;pass++)for(let i=0;i<=190;i++){
  let k=i/190,b=2*k*(1-k)
  let u=(1-k)**2*gripX+b*(492-load*41)+k*k*tx,v=(1-k)**2*gripY+b*(167+rod*53)+k*k*ty
  if(!pass)box(u-2,v-2,7,7,'#071522');else box(u,v,3,3,i%30<4?cream:'#e08836')
 }
 let a=casting?tx+6:x+yx,d=casting?ty+96:y
 if(state==='flight'){let k=age/.48;a=tx+(x-tx)*k;d=ty+(y-ty)*k-195*sin(k*PI)}
 if(state==='wait'){lureWater();d+=sin(age*6)*4-lure.turn*22}
 if(fighting){
  for(let p of trail){c.globalAlpha=.65-(time-p.t)*.78;ring(p.x,p.y,10+(time-p.t)*(p.impact?198:79),ice,p.impact?6:3)}
  c.globalAlpha=1
  for(let i=0;i<42;i++){
   let k=(time*1.8+i*.17)%1
   let u=a+32-swim.vx*k*.38+Math.sin(i*72)*k*93+48*k
   let v=y+yy-swim.vy*k*.38+sin(i*42)*k*28-4*k
   c.globalAlpha=(1-k)*clamp(1-swim.z/45)
   box(u,v,8+9*k,3,ice)
   box(u,v-55*k*(1-k)*(1+i%4),3,4,cream)
  }
  c.globalAlpha=1
  const shakeHead=run&&fish===2?sin(time*43)*.24:0
  // Below the surface the fish is a dim, wavering shape. Only a leap shows it in full.
  // A bowfin gulping air shows at the surface.
  const sub=state==='net'?.5:swim.gulp>0&&state==='fight'?.2:clamp(1-swim.z/18)*(giant?.55:1)
  d=y-21-swim.z+sin(swim.tail*.5)*5+sub*10+yy
  if(swim.z>15){
   c.globalAlpha=.36;ring(a+56,y+yy,55,'#001525',10);c.globalAlpha=1
  }
  // Diving catfish and Ghostgill on a run sink out of sight.
  const hidden=run&&(fish===5||boss===0)
  const size=(boss>=0?1.22:1)*(.75+Math.min(fish,4)*.055+weight/species[fish][1]*.06)
  c.globalAlpha=(hidden?(boss===0?.12:.45):1)*(1-sub*.42)
  fishSprite(a+sin(time*6)*2.5*sub,d,(swim.tilt+shakeHead)*(1-sub*.6),size,sub)
  c.globalAlpha=1
  if(sub>.05)underwater(a,d,size*(isGiant(fish)?giantInfo[fish].len/55:1),sub)
  giantFx(a,d,size)
  // The ghost koi glows pale through the water.
  if(fish===KOI){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.55+.2*sin(time*2.3);glow(a+30,d+6,80*size,'#cfefff88');glow(a+30,d+6,30*size,'#ffffffaa');c.restore()}
 }
 c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo((tx+a)/2,(ty+d)/2+(fighting?45*(1-clamp(tension*2))+sin(time*58)*swim.load*7:19),a,d)
 c.strokeStyle=fighting&&tension>.86?red:cream;c.lineWidth=2;c.stroke()
 if(!fighting&&state!=='lost'&&state!=='caught'){
  const paint=lures[data.lure]||lures.red
  box(a-4,d-15,8,17,paint[2]);box(a-7,d-6,14,9,paint[3])
  if(state==='bite')ring(a,y,18+age*12,ice)
  if(state==='tap')ring(a,y,8+age*6,ice,1)
 }
 for(let p of particles)box(p.x,p.y,4,6,cream)
 if(casting&&state!=='title'){
  glow(spotX,spotY,95,'#ffb94328')
  ring(spotX,spotY,76,gold,3,.39);ring(spotX,spotY,48+sin(time*4)*9,cream,2,.39)
  for(let i=0;i<5;i++)box(spotX+sin(i*53)*33,spotY+cos(i*12)*9-15*Math.abs(sin(time*3+i)),5,5,cream)
  if(state==='charge'){
   const u=820+power*730
   ring(u,aim,20,ice,4,.6);line(u,aim-31,u,aim+31,ice);line(u-32,aim,u+32,aim,ice)
  }
 }
}

function gauge(value,colors){
 box(509,878,654,33,'#00101c');box(512,881,648,27,cream);box(514,883,644,23,'#07212c')
 for(let i=0;i<32;i++){
  box(516+i*20,885,19,19,colors((i+.5)/32));box(516+i*20,885,19,7,'#ffffff39')
 }
 let u=516+clamp(value)*640
 for(let i=0;i<12;i++)box(u-12+i,862+i,24-i*2,2,cream)
 box(u-2,881,4,26,'#022435')
}
let fightHint=''
function hud(){
 if(!phone)chumHud()
 if(state==='title')return
 giantHud()
 const min=Math.floor(clockMin()),dim=hudDim()
 c.save();c.globalAlpha=1-.75*dim
 nightBar()
 c.globalAlpha=1-.45*dim
 for(let i=-16;i<=16;i++){
  let width=Math.sqrt(256-i*i),cut=Math.abs(i+5)<16?8-Math.sqrt(256-(i+5)**2):width
  box(47-width,49+i,Math.max(0,Math.min(width,cut)+width),1.5,cream)
 }
 // A fight on the quiet screen keeps only the moon and the bar up here.
 const words=!(quiet()&&state==='fight')
 if(words)label('0'+Math.floor(min/60)%10+':'+String(min%60).padStart(2,'0'),62,38,cream,142)
 if(!phone&&!guided&&(state==='ready'||state==='wait')&&!(quiet()&&storyOn()&&beat()))label('NIGHT '+data.night+'  ·  '+data.req.filter(isDone).length+'/3  ·  N',132,18,ice,142)
 if(data.streak&&words)label('STREAK '+data.streak,98,20,gold,115)
 c.restore()
 if(state==='ready'){
  if(guided)label('GUIDED CATCH',799,26,gold)
  else if(shadow.fish>=0)label('CAST AT THE SHADOW',822,28,red)
  if(!tipsKnown()||age>8)label('AIM UP OR DOWN   /   HOLD TO CAST',868,26,ice)
 }else if(state==='charge'){
  label('RELEASE AT THE GOLD RING',835)
  gauge(power,k=>Math.abs(820+730*k-spotX)<76?gold:'#72bdc6')
 }else if(state==='wait')lureHud()
 else if(state==='tap')label('A LIGHT TAP…  /  WAIT',y-74,30,ice,Math.min(x,1490))
 else if(state==='bite'){
  if(boss>=0)label('LEGEND · '+bossOf().name.toUpperCase(),y-118,26,red,Math.min(x,1490))
  if(isGiant(fish))label('SOMETHING HUGE HAS IT',y-118,26,red,Math.min(x,1420))
  if(fish===GAR&&garFirst>=0)label('STRIKE AGAIN!',y-118,30,red,Math.min(x,1490))
  label('CLICK TO HOOK!',y-74,36,gold,Math.min(x,1490))
  if(rare()&&!guided)label('RARE  /  TIGHT WINDOW',y-38,20,red,Math.min(x,1490))
  gauge(age/biteWindow(),k=>k<.3?gold:ice)
 }else if(state==='fight'){
  // One line covers both the warning and the run, so there is time to read it.
  const then=way=>way==='shake'?'SHAKE IT':'MOVE '+way.toUpperCase(),sign=signNow()
  let hint=phase==='run'?counter?'HOLD TO REEL':asks()?'MISSED  /  LET IT RUN':'LET IT RUN':'HOLD TO REEL'
  if(phase==='warn')hint=styles[fish].warning+'  /  LET GO'
  if(sign)hint=(fish===4&&phase==='run'&&(swim.reversed||!sign[1])?'IT TURNS':styles[fish].warning)+'  /  LET GO, THEN '+then(sign[0])
  if(sign&&sign[1]&&time-swing.wrong<.5)hint='WRONG WAY  /  '+then(sign[0])
  if(fish===5&&phase==='run')hint=swim.hold>.8?'DROP THE ROD':'PUMP  /  SHORT LIFTS'
  if(swim.snag)hint='SNAGGED  /  LET GO'
  if(fish===CRAPPIE&&tension>.8)hint='PAPER MOUTH  /  EASE OFF'
  if(swim.still>0)hint='IT WENT STILL  /  STOP REELING'
  if(swim.gulp>0)hint='IT GULPS AIR  /  REEL NOW!'
  if(fish===SMALLMOUTH&&swim.z>20)hint='IT JUMPS  /  BOW  /  LET GO'
  if(fish===EEL){
   hint=swim.twist>.7?'LINE TWISTING  /  LET IT UNWIND':hint
   c.fillStyle='#0008';c.fillRect(640,58,300,10)
   c.fillStyle=swim.twist>.7?red:'#9fc4b0';c.fillRect(640,58,300*swim.twist,10)
   if(!quiet())label('TWIST',66,16,cream,phone?575:604)
  }
  hint=waterHint()||hint
  if(boss===1&&swim.z>20)hint='KEEP IT TIGHT IN THE AIR'
  if((boss===8||fish===STURGEON)&&sky.thunder>0&&sky.thunder<.45)hint='THUNDER COMING  /  LET GO'
  if(swim.jolt>0)hint='THUNDER!  /  LET GO'
  if(tension>.91 && !canCounter())hint='RELEASE!'
  if(tension<.18 && phase==='rest')hint='REEL NOW!'
  fightHint=giantHint(hint)
  // Once a run is countered, the line says so at once and then stays put.
  hint=steadyText(fightHint,counter&&phase==='run')
  if(sign&&(sign[1]||yank.t>.4))moveSign(...sign)
  hitSign()
  if(boss>=0&&!quiet())label(bossOf().name.toUpperCase(),140,24,red)
  // The fixed controls already say this one on a computer.
  // On the quiet screen a fight has no words: the strip, the arrows and the tension bar.
  if(!quiet()&&(phone||hint!=='HOLD TO REEL'))label(hint,791,32,tension>.91?red:gold)
  if(!phone){cueStrip();if(!quiet())label('TENSION',934,18)}
  else if(!canCounter()&&!quiet())label('TENSION',847,24)
  if(guided&&!quiet()){label('REEL',905,21,ice,455);label('LET GO',905,21,red,phone?1255:1220)}
  if(!guided&&!quiet())label((dist/32).toFixed(1)+' M',904,24,cream,1265)
  leadDraw()
  gauge(tension,k=>k<.2?'#76bcc8':k>.8?'#ed6550':cream)
 }else if(state==='dip')smeltHud()
 else if(state==='eight'){
  arrow()
  if(!quiet())label('FIGURE EIGHT '+eight.done+'/'+eight.need+'  /  SWEEP '+(eight.want<0?'UP':'DOWN'),791,32,gold)
  gauge(1-age/((guided?10:7)*eight.need/4),k=>k<.25?'#ed6550':ice)
 }else if(state==='net'){
  if(!tipsKnown())label((rare()&&!guided?'RARE  /  ':'')+'ONE CHANCE  /  CLICK IN GOLD',830)
  gauge(netPosition(),k=>inGold(k)?gold:'#457a89')
 }
 floatDraw()
}
let last=0,acc=0
function frame(now){
 let elapsed=Math.min(.1,(now-last)/1000);last=now
 // Asked for first, so one bad frame can never stop the game.
 requestAnimationFrame(frame)
 try{
  if(scene){sceneStep(elapsed);if(scene)sceneDraw()}
  else if(!panel.open&&!cardDue){
   acc+=elapsed
   while(acc>=1/120){acc-=1/120;step(1/120)}
   c.save();const jolt=data.calm?0:shake;if(data.calm)sky.flash=Math.min(sky.flash,.18)
   c.translate(sin(time*91)*jolt,cos(time*72)*jolt)
   lakeView();homeDraw();lightsDraw();smeltDraw();tackle();waterFront();skyDraw();c.restore();hud();storyDraw()
  }
 }catch(error){for(let i=0;i<12;i++)c.restore();throw error}
 finally{if(phone)padStep(elapsed)}
}
// The small WebP first; the PNG is there for browsers that cannot read it.
async function loadArt(image,name){
 for(const url of [name+'.webp',name+'.png',name+'.png?retry=1']){
  image.src=url
  try{await image.decode();return}catch{}
 }
 throw Error('Missing artwork')
}
// Wait for every script, so the first frame never runs with one still loading.
addEventListener('DOMContentLoaded',()=>Promise.all([loadArt(lake,'lake'),loadArt(boat,'boat')]).then(()=>{
 if(loadFailed)return
 document.querySelector('#play').disabled=false
 titleButtons()
 requestAnimationFrame(frame)
}).catch(loadError))
// Water over a submerged fish: a cool depth tint and drifting surface glints.
function underwater(u,v,size,sub){
 const len=165*size
 c.save()
 c.globalCompositeOperation='multiply';c.globalAlpha=sub*.75
 c.translate(u+len*.42,v);c.scale(1,.3)
 const g=c.createRadialGradient(0,0,0,0,0,len*.62)
 g.addColorStop(0,'#3f6f94');g.addColorStop(1,'#ffffff')
 c.fillStyle=g;c.fillRect(-len,-len,len*2,len*2)
 c.restore()
 c.save();c.globalAlpha=sub*.32
 for(let i=0;i<7;i++){
  const k=(time*.35+i/7)%1
  box(u+k*len,v-14+(i%3)*9+sin(time*3+i)*2,16+(i%2)*10,2,ice)
 }
 c.restore()
}

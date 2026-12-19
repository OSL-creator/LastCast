'use strict'
// Places to row to, and the creatures that live only there: the tench that digs into
// the weed, the snapping turtle that wants its head shaken, and the lake trout that
// has to be led up from the deep with the rod.
const waters={
 open:['Open water','The middle of the lake. Everything starts here.',()=>true,''],
 reeds:['The reed bed','Shallow, warm and full of lily pads. Something old lives under them.',()=>totalCatches()>=12||data.story.ch>=8,'Land 12 fish to find the way in'],
 drop:['The drop-off','Past the buoy the bottom falls away. Big trout hang in the cold.',()=>totalCatches()>=30||data.story.ch>=10,'Land 30 fish to be trusted out there']}
// A cutscene picks its own water.
function water(){return scene?scene.shots[scene.i].water||'open':waters[data.water]?data.water:'open'}
function waterOpen(id){return waters[id][2]()}

// Rowing: the picture fades, the oars knock, and the boat is somewhere else.
function rowTo(id){
 if(!waters[id]||!waterOpen(id)||id===water()||state!=='ready'&&state!=='wait')return false
 closePanel();reset()
 fadeT=1.6;fadeDo=()=>{
  data.water=id;rises.length=0;school=null;chumCloud=null
  if(shadow.fish>=0){shadow.fish=-1;shadow.next=20}
  save();say(waters[id][0].toUpperCase(),2.2);talk('row-'+id)
 }
 for(let i=0;i<3;i++){tone(130,90,.16,.07,.1+i*.42);setTimeout(()=>hiss(1200,.07,.35),200+i*420)}
 return true
}
function waterRows(){
 const busy=state!=='ready'&&state!=='wait'
 return '<h3>Row somewhere</h3>'+Object.entries(waters).map(([id,[name,text,,lock]])=>{
  const here=water()===id,ok=waterOpen(id)
  return '<div class="row"><div>'+(ok?name:'???')+'<small>'+(ok?text:lock)+'</small></div><button data-water="'+id+'" '+(here||!ok||busy?'disabled':'')+'>'+(here?'HERE':ok?'ROW':'LOCKED')+'</button></div>'
 }).join('')
}
function waterButtons(){panel.querySelectorAll('[data-water]').forEach(b=>b.onclick=()=>rowTo(b.dataset.water))}

// Which bites turn into this water's own creatures.
function waterFish(f){
 if(f>=REGULAR)return f
 if(water()==='reeds'){
  if((f===0||f===3)&&fx()<.4)return TENCH
  if((f===2||f===3)&&fx()<.3)return TURTLE
 }
 if(water()==='drop'&&(f===1||f===4||f===5)&&fx()<(f===5?.6:.4))return LAKER
 return f
}

// Tench: now and then it digs for the weed. Keep reeling and it turns; stop and it is
// gone into the lilies, and the line with it.
function tenchDig(dt){
 const s=swim
 if(s.dig>0){
  s.dig-=dt
  if(held)s.digHeld=(s.digHeld||0)+dt
  if(s.dig<=0){
   if(s.digHeld>.55){energy=clamp(energy-.1);dist=Math.max(0,dist-26);s.turned=(s.turned||0)+1;say('YOU TURN IT',.8);tone(420,640,.14,.07)}
   else{dist=Math.min(800,dist+80);s.weed=.8;say('INTO THE LILIES',.9);splash(16);shake=5}
   s.digHeld=0;s.digT=3.4+rand()*2
  }
  // The weed takes the strain, so holding through a dig is always safe.
  return held?-.62:.1
 }
 if(s.weed>0){s.weed-=dt;return held?.5:.25}
 s.digT=(s.digT??2.6)-dt
 if(phase==='rest'&&s.digT<=0&&!s.final){s.dig=1.25;tone(170,120,.3,.06);hiss(700,.05,.5)}
 return 0
}
// Lake trout: a gold band drifts up and down beside the line. With the rod inside it
// the fish comes up easily; outside it, the line sings.
const LEAD=92
function leadAt(){const t=swim.leadT||0;return 480+165*Math.sin(t*.8)*Math.cos(t*.31)}
function leading(){return fish===LAKER&&state==='fight'&&Math.abs(aim-leadAt())<LEAD}
function lakerLead(dt){
 if(phase!=='rest')return 0
 swim.leadT=(swim.leadT||0)+dt
 if(leading()){swim.led=(swim.led||0)+dt;return held?-.1:0}
 return held?.3:0
}
function waterGain(){return fish===LAKER?phase==='rest'&&leading()?1.75:.8:1}
function leadDraw(){
 if(fish!==LAKER||state!=='fight')return
 const u=phone?690:1600,at=leadAt(),on=leading()
 c.save();c.globalAlpha=phase==='rest'?.95:.3
 box(u-9,228,18,504,'#021521cc');box(u-5,at-LEAD,10,LEAD*2,on?'#ffbf55':'#9a7a3c')
 c.fillStyle=on?'#fff2cf':'#ff7354'
 for(const k of [-1,1]){c.beginPath();c.moveTo(u+k*30,aim-15);c.lineTo(u+k*6,aim);c.lineTo(u+k*30,aim+15);c.fill()}
 c.restore()
}
// What the line says for these three, or nothing.
function waterHint(){
 if(fish===TENCH&&swim.dig>0)return 'IT DIGS FOR THE WEED  /  REEL NOW!'
 if(fish===TENCH&&swim.weed>0)return 'IN THE LILIES  /  IT WILL COME FREE'
 if(fish===LAKER&&phase==='rest'&&!leading())return 'KEEP THE ROD IN THE GOLD BAND'
 return ''
}

// The snapping turtle, seen from the side, with a low opinion of this.
function drawTurtle(u,v,angle,scale=1){
 const paddle=Math.sin(swim.tail)*.5
 c.save();c.translate(u,v);c.rotate(angle*.5);c.scale(scale*3,scale*3)
 const oval=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);c.fill()}
 const leg=(x,turn,col)=>{c.save();c.translate(x,9);c.rotate(turn);oval(0,4,4.5,10,'#10180f');oval(0,4,3.4,8.8,col);c.restore()}
 const shell=(a,b,top,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(a,4);c.quadraticCurveTo(a+4,top,30,top-1);c.quadraticCurveTo(b-3,top+1,b,4);c.closePath();c.fill()}
 leg(16,.5+paddle,'#5d6b3c');leg(41,-.3-paddle,'#4c5932')
 for(let i=0;i<7;i++)box(52+i*2.2,3-i*.3+Math.sin(swim.tail-i*.4)*i*.35,3,3-i*.3,'#4c5932')
 oval(29,3,24,11,'#10180f');oval(29,5,22,7,'#c9b678')
 shell(4,56,-16,'#10180f');shell(6,54,-14,'#4f4a2c')
 for(let i=0;i<5;i++){const x=12+i*9,h=[4,8,10,8,4][i];c.fillStyle='#6b6238';c.beginPath();c.moveTo(x-4,2-h*.4);c.lineTo(x,-4-h);c.lineTo(x+4,2-h*.4);c.closePath();c.fill();box(x-1,-4-h,2,2,'#a39a5e')}
 for(let i=0;i<14;i++)box(10+hash(i,61)*40,-8+hash(i,62)*10,2,2,i%3?'#3b3821':'#5f7a3a')
 // Neck, beak and one eye.
 oval(1,1,9,6,'#10180f');oval(1,1,7.8,4.9,'#66744a');oval(-9,0,9,7,'#10180f');oval(-9,0,7.8,5.9,'#748355')
 c.fillStyle='#d8c98c';c.beginPath();c.moveTo(-12,-3);c.lineTo(-20,1);c.lineTo(-16,2.5);c.lineTo(-19,5);c.lineTo(-11,4.5);c.fill()
 line(-19,2,-10,2.4,'#2a2a18',.9)
 oval(-10,-2.4,2.3,2.1,'#ffcf6a');oval(-10.4,-2.3,.9,1.1,'#051425');line(-13,-5.4,-7.6,-4,'#10180f',1.3)
 c.restore()
}

// The scenery of each place, over the same painted lake.
const padSpots=Array.from({length:34},(_,i)=>{
 const far=i<15
 return {u:far?700+hash(i,71)*880:690+hash(i,71)*900,v:far?224+hash(i,72)*52:610+hash(i,72)*250,r:(far?11:24)+hash(i,73)*(far?8:20),turn:hash(i,74)*6.28,bloom:hash(i,75)>.78}
})
function blade(u,v,h,lean,w,col){
 const tip=lean+Math.sin(time*1.1+u*.02)*h*.03*(1+sky.gust*3)
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+tip*.2,v-h*.6,u+tip,v-h);c.stroke()
 return [u+tip,v-h]
}
function lily(p){
 const v=p.v+Math.sin(time*.8+p.u)*1.5
 c.fillStyle='#031018';c.beginPath();c.ellipse(p.u+2,v+3,p.r,p.r*.36,0,0,PI*2);c.fill()
 c.save();c.translate(p.u,v);c.scale(1,.36);c.rotate(p.turn)
 c.fillStyle='#24513f';c.beginPath();c.moveTo(0,0);c.arc(0,0,p.r,.25,PI*2-.1);c.closePath();c.fill()
 c.strokeStyle='#3b7357';c.lineWidth=2;c.stroke();c.strokeStyle='#1a3d31';c.lineWidth=1.5
 for(let k=1;k<6;k++){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(k)*p.r*.85,Math.sin(k)*p.r*.85);c.stroke()}
 c.restore()
 if(!p.bloom)return
 for(let k=0;k<5;k++){c.fillStyle=k%2?'#f6d9e2':'#fff3ee';c.beginPath();c.ellipse(p.u+(k-2)*p.r*.13,v-p.r*.2,p.r*.11,p.r*.25,(k-2)*.4,0,PI*2);c.fill()}
 box(p.u-2,v-p.r*.2,4,3,'#ffd273')
}
function waterBack(){
 const at=water()
 if(at==='reeds'){
  c.save();c.lineCap='round'
  for(let i=0;i<70;i++){
   const u=660+hash(i,81)*340+(i%2)*(330+hash(i,82)*330),v=196+hash(i,83)*20
   const [a,b]=blade(u,v,34+hash(i,84)*44,(hash(i,85)-.5)*16,2.2,['#1c3430','#26443a','#15282a'][i%3])
   if(i%4===0){c.fillStyle='#4a3222';c.beginPath();c.ellipse(a,b+5,2.6,8,0,0,PI*2);c.fill()}
  }
  padSpots.forEach(lily)
  c.restore()
 }else if(at==='drop'){
  c.save()
  const g=c.createRadialGradient(1230,1160,80,1230,1160,780);g.addColorStop(0,'#00040ad9');g.addColorStop(.6,'#00070f8c');g.addColorStop(1,'#00070f00')
  c.save();c.scale(1,.6);c.fillStyle=g;c.fillRect(400,360,W,1300);c.restore()
  // Something long goes by underneath, in no hurry.
  const k=(time%38)/38,u=1750-k*1200,v=560+Math.sin(time*.2)*60
  c.globalAlpha=.55*Math.sin(Math.min(1,k*1.2)*PI);c.fillStyle='#000308'
  c.beginPath();c.ellipse(u,v,170,20,Math.sin(time*.3)*.05,0,PI*2);c.fill();c.beginPath();c.moveTo(u+150,v);c.lineTo(u+230,v-20);c.lineTo(u+215,v+22);c.fill()
  c.globalAlpha=1
  // The channel buoy.
  const b=Math.sin(time*1.2),lit=time%3<.35
  c.translate(1400,236+b*2);c.rotate(b*.06);c.fillStyle='#03101a';c.beginPath();c.ellipse(0,10,26,7,0,0,PI*2);c.fill()
  c.fillStyle='#7e2a24';c.beginPath();c.moveTo(-22,8);c.lineTo(-9,-36);c.lineTo(9,-36);c.lineTo(22,8);c.fill();box(-17,-10,34,9,'#d9cdb0');box(-3,-50,6,14,'#2a2f33')
  box(-5,-58,10,9,lit?'#fff0c8':'#5a2320')
  if(lit){glow(0,-54,90,'#ff5a3a99');for(let i=0;i<7;i++){c.globalAlpha=.5*(1-i/7);box(-9+Math.sin(time*3+i)*5,22+i*9,18,3,'#ff6a4a')}}
  c.restore()
 }
}
// Reeds close to the eye, in the corners where nothing happens.
function waterFront(){
 if(water()!=='reeds')return
 c.save();c.lineCap='round'
 for(let i=0;i<46;i++){
  const left=i%2,u=left?-30+hash(i,91)*250:1460+hash(i,91)*250,h=210+hash(i,92)*230*(left?1-u/330:(u-1400)/300)
  const [a,b]=blade(u,H+20,h,(hash(i,93)-.5)*70,5+hash(i,94)*4,['#0b1f22','#12302d','#0d2527'][i%3])
  if(i%5===0){c.fillStyle='#2e2018';c.beginPath();c.ellipse(a,b+16,6.5,24,.05,0,PI*2);c.fill();box(a-1,b-18,2,12,'#12302d')}
 }
 c.restore()
}
function waterJournal(){
 return [[TENCH,'≈','Lives at the reed bed. Takes a slow or a still lure. When it digs for the weed, keep reeling.'],
  [TURTLE,'≈','Lives at the reed bed. Not a fish, and will tell you so. Shake every time it pulls.'],
  [LAKER,'≈','Hangs in the deep at the drop-off. Keep the rod level with the gold band as it comes up.']]
}

// Fishing tactics and the fish that reward them: the longnose gar's bony
// mouth (strike twice), the bowfin's air gulps (reel while it gulps) and
// chum, a shop supply that draws fish to one spot.
let garFirst=-1,chumCloud=null
const CHUM_COST=30,CHUM_SCOOPS=3,CHUM_LIFE=60

// Longnose gar: the first strike only knocks the hook against bone.
// A second strike within 0.7 s sets it.
function garStrike(){
 if(garFirst<0||age<garFirst||age-garFirst>.7){
  garFirst=age;tone(980,760,.05,.05);shake=3
  say('BONY MOUTH  /  STRIKE AGAIN!',.8)
  return false
 }
 garFirst=-1
 return true
}
function garBounced(){return fish===GAR&&garFirst>=0&&age>=garFirst&&age-garFirst>.7}

// Bowfin: every few seconds it rises to gulp air. Reeling then gains fast.
function bowfinStep(dt){
 const s=swim
 if(s.gulp>0){s.gulp-=dt;return}
 s.gulpT-=dt
 if(s.gulpT<=0&&phase==='rest'&&!s.final){
  s.gulp=1.2;s.gulpT=4.5+rand()*2.5;s.gulps++
  tone(160,120,.18,.04);tone(240,320,.08,.03,.1)
 }
}
function gulpGain(){return fish===BOWFIN&&swim.gulp>0?2.6:1}

// Chum: press C (or click the bucket) to scatter a scoop on the cast spot,
// or at the lure once it is out. Fish near the cloud follow faster for a minute.
function tossChum(){
 if((state!=='ready'&&state!=='wait')||!(data.chum>0))return false
 data.chum--;save()
 const [u,v]=state==='wait'?[x,y]:[spotX,spotY]
 chumCloud={x:u,y:v,t:0}
 hiss(2400,.08,.35);tone(300,220,.08,.03)
 say('CHUM IN THE WATER',1.1)
 return true
}
function chumBoost(){
 if(!chumCloud||state!=='wait')return 1
 return Math.hypot(x-chumCloud.x,(y-chumCloud.y)*1.5)<130?1.6:1
}
function chumStep(dt){if(chumCloud&&(chumCloud.t+=dt)>CHUM_LIFE)chumCloud=null}
function buyChum(){
 if(data.coins<CHUM_COST)return
 data.coins-=CHUM_COST;data.chum=(data.chum||0)+CHUM_SCOOPS;save();chord(440,554)
}
function chumButton(u,v){return u>40&&u<300&&v>68&&v<106}
function chumDraw(){
 if(!chumCloud)return
 const k=chumCloud.t/CHUM_LIFE,fade=Math.min(1,chumCloud.t*3)*(1-k)
 c.save()
 c.globalAlpha=fade*.7
 c.save();c.translate(chumCloud.x,chumCloud.y);c.scale(1,.38);glow(0,0,70+k*80,'#a07a4599');c.restore()
 // Slow rings where fish nose at the cloud.
 for(let j=0;j<2;j++){const q=(chumCloud.t*.35+j*.5)%1;c.globalAlpha=fade*(1-q)*.6;ring(chumCloud.x+(j?40:-30),chumCloud.y+(j?8:-6),4+q*30,'#d8b27a',1.4)}
 for(let i=0;i<40;i++){
  const a=hash(i,7)*6.28,r=(10+hash(i,8)*100)*(.4+.6*Math.min(1,chumCloud.t/8))
  c.globalAlpha=fade*(.55+.4*sin(time*2+i))
  box(chumCloud.x+Math.cos(a)*r,chumCloud.y+Math.sin(a)*r*.38+sin(time+i)*2,3,3,'#e0b578')
 }
 c.restore()
}
function chumHud(){
 if(!(data.chum>0)||(state!=='ready'&&state!=='wait'))return
 c.save();c.font='bold 21px monospace';c.textAlign='left';c.fillStyle='#000a';c.fillRect(40,70,260,34)
 c.fillStyle='#a3b3b6';c.fillRect(50,76,18,22);c.fillStyle='#c79a5c';c.fillRect(50,74,18,5)
 c.fillStyle=cream;c.fillText('CHUM \u00d7'+data.chum+'  /  C',80,95);c.restore()
}

// Smallmouth bass hold tight to the far shore. Cast within reach of the rocks
// (the top band of the lake). They leap twice a run: let go while one is in
// the air ("bow to the jump") or it throws the hook.
const ROCK_BAND=300
function nearRocks(){return lure&&lure.castY<ROCK_BAND}
function bowToJump(dt){
 const s=swim
 s.airHeld=s.z>20&&held?(s.airHeld||0)+dt:0
 if(s.z>20&&!held)s.bowed=(s.bowed||0)+dt
 return s.airHeld>.3
}

// Yellow perch travel in schools. Land one and cast back to the same water
// within 40 seconds: the school follows fast and more perch bite.
let school=null,biteX=0,biteY=0
const SCHOOL_LIFE=40
function noteBite(){biteX=x;biteY=y}
function schoolStep(dt){if(school&&(school.t-=dt)<=0){school=null}}
function schoolBoost(){
 if(!school||state!=='wait')return 1
 return Math.hypot(x-school.x,(y-school.y)*1.5)<130?2.5:1
}
function inSchool(){return school&&Math.hypot(x-school.x,(y-school.y)*1.5)<130}
// Called from land(): returns bonus coins and adds a line to the catch card.
function perchSchool(extras){
 if(fish!==PERCH){school=null;return 0}
 const n=school?school.n+1:1
 school={x:biteX,y:biteY,t:SCHOOL_LIFE,n}
 data.school=Math.max(data.school||0,n)
 if(n<2)return 0
 if(n>=3)egg('school')
 extras.push('SCHOOL · '+n+' IN A ROW (+'+n*5+')')
 return n*5
}
function schoolDraw(){
 if(!school)return
 const fade=Math.min(1,school.t/4,(SCHOOL_LIFE-school.t)*2)
 c.save()
 for(let i=0;i<7;i++){
  const a=time*(.6+hash(i,4)*.5)+i*.9,r=30+hash(i,5)*55
  const u=school.x+Math.cos(a)*r,v=school.y+Math.sin(a)*r*.38
  c.globalAlpha=fade*.7;c.fillStyle='#020c12'
  c.beginPath();c.ellipse(u,v,13,4,Math.cos(a)>0?.2:-.2,0,PI*2);c.fill()
  // A perch turning flashes silver; others dimple the surface.
  if(sin(time*3+i*2.3)>.93){c.globalAlpha=fade*.9;box(u-3,v-1,6,2,'#d9e6c0')}
  const q=(time*.5+hash(i,6))%1;c.globalAlpha=fade*(1-q)*.45;ring(u+6,v-2,2+q*10,'#9fdcf0',1.2)
 }
 c.restore()
}

'use strict'
// Countering a run. Each run asks for one move: up, down, left, right or a shake.
// It is judged by how far the hand travels after the run is announced, never by
// where the mouse happens to be. The arrow shows dimly during the warning, and a
// move made early is kept until the run starts.
let ask='up',rodSide=0,askSeed=(Date.now()%2147483647)||1
// Screen position of the mouse or thumb, the travel a move needs, and the room around it.
let hand=null
const swing={x:0,y:0,done:false,wrong:-9,key:'',keys:0,ax:null,ay:null}
const askRoll=()=>(askSeed=askSeed*16807%2147483647)/2147483647
const plainAsk=()=>dir>0?'up':'down'
// Catfish are pumped and Grandmother Coil is steered, so neither asks for a move.
function asks(){return fish!==5&&fish!==COIL}
function asking(){return state==='fight'&&asks()&&(phase==='warn'||canCounter())}
function swingReset(){
 swing.done=false;swing.keys=0;swing.key='';swing.ax=swing.ay=null
 if(hand){swing.x=hand.x;swing.y=hand.y}
}
function roomFor(way){
 if(!hand||way==='shake')return true
 const n=hand.need*1.4
 return way==='up'?hand.y-hand.t>n:way==='down'?hand.b-hand.y>n:way==='left'?hand.x-hand.l>n:hand.r-hand.x>n
}
// Called at the warning. The guided catch only asks for up and down. Otherwise any
// move the hand has no room for is left out.
function askMove(){
 const r=askRoll(),shaker=fish===2||fish===7||fish===EATER
 ask=fish===TURTLE?'shake':guided||r<.42?plainAsk():r<(shaker?.6:.64)?'left':r<(shaker?.74:.86)?'right':'shake'
 if(!roomFor(ask))ask=['left','right',plainAsk()].find(roomFor)||'shake'
 swingReset()
}
// A pike's turn asks for the opposite move.
function turnedAsk(){return ask==='left'?'right':ask==='right'?'left':dir>0?'down':'up'}
function askTurn(){ask=ask==='left'?'right':ask==='right'?'left':plainAsk();swingReset()}

// Strokes of a shake along one axis: travel, then travel back.
function shakeAxis(a,v,reach){
 if(!a)return {e:v,w:0,n:0}
 const d=v-a.e
 if(a.w&&d*a.w>0)a.e=v
 else if(Math.abs(d)>=reach){a.w=Math.sign(d);a.n++;a.e=v}
 return a
}
// Every mouse or thumb movement comes through here, in screen pixels.
function swingTo(x,y,need,box){
 hand={x,y,need,l:box.left,r:box.right,t:box.top,b:box.bottom}
 const s=swing
 if(!asking()){s.x=x;s.y=y;return}
 if(s.done)return
 if(ask==='shake'){
  s.ax=shakeAxis(s.ax,x,need*.6);s.ay=shakeAxis(s.ay,y,need*.6)
  if(Math.max(s.ax.n,s.ay.n)>=3)swingDone()
  return
 }
 // Measured from where the hand was when the arrow lit, so coming back from a
 // wrong move never counts as the right one, however slowly it happens.
 const gone=travelled()
 if(gone>=need)swingDone()
 else if(gone<=-need&&canCounter())s.wrong=time
}
function travelled(){
 const flat=ask==='left'||ask==='right'
 return ((flat?hand.x:hand.y)-(flat?swing.x:swing.y))*(ask==='left'||ask==='up'?-1:1)
}
// As the run starts, forget any drift the wrong way made during the warning.
function swingBase(){
 if(hand&&ask!=='shake'&&!swing.done&&travelled()<0){swing.x=hand.x;swing.y=hand.y}
}
function counterKey(way){
 if(!asking()||swing.done)return
 if(ask==='shake'){
  if(way!==swing.key){swing.key=way;if(++swing.keys>=3)swingDone()}
 }else if(way===ask)swingDone()
 else if(canCounter())swing.wrong=time
}
function swingDone(){swing.done=true;if(canCounter())counterHit()}
function counterHit(){
 swing.done=false
 counter=true;counters++;tension=Math.max(.29,tension-.18);energy=clamp(energy-.11)
 // The rod braces against the fish even when the hand went sideways.
 swing.brace=(aim-470)*dir>-82
 // The fish is hauled the way the hand moved, and each move says so.
 yank.way=ask;yank.t=0
 say({up:'YOU HAUL IT UP',down:'YOU PULL IT DOWN',left:'YOU DRAG IT LEFT',right:'YOU SWING IT RIGHT',shake:'YOU RATTLE IT'}[ask],.65)
 giantCounter();chord(659,988);shake=4;splash(12)
}
// How far the last counter has moved the fish on screen: a quick haul, then it fights its way back.
const yank={way:'',t:9}
function yankAt(){
 const t=yank.t,k=t<.14?t/.14:Math.max(0,1-(t-.14)/.95),far=k*k*(3-2*k)
 switch(yank.way){
  case 'up':return [0,-105*far]
  case 'down':return [0,95*far]
  case 'left':return [-135*far,0]
  case 'right':return [125*far,0]
  case 'shake':return [sin(t*46)*46*far,0]
 }
 return [0,0]
}
function rodSideStep(dt){
 yank.t+=dt
 const goal=state==='fight'&&phase==='run'&&counter?ask==='left'?-1:ask==='right'?1:ask==='shake'&&swim.elapsed<.9?sin(time*34):0:0
 rodSide+=(goal-rodSide)*Math.min(1,dt*14)
}

// The move shown on the lake: dim while it is coming, gold when it counts.
const arrowShape='M0 -53L56 0H21V46H-21V0H-56Z',shakeShape='M-104 0L-50 -50V-20H50V-50L104 0L50 50V20H-50V50Z'
function moveSign(way,live){
 const bob=sin(time*8)*7,word=way.toUpperCase()
 const [u,v,turn,wx,wy]={up:[836,288+bob,0,836,382],down:[836,587+bob,PI,836,516],left:[736+bob,430,-PI/2,736,530],right:[936+bob,430,PI/2,936,530],shake:[836+sin(time*22)*(live?16:5),430,0,836,530]}[way]
 c.save();c.globalAlpha=live?1:.5
 c.save();c.translate(u,v);c.rotate(turn)
 const path=new Path2D(way==='shake'?shakeShape:arrowShape)
 c.lineWidth=9;c.strokeStyle='#061828';c.stroke(path);c.fillStyle=live?gold:cream;c.fill(path);c.restore()
 if(!quiet())label(word,wy,34,live?gold:cream,wx)
 c.restore()
}
// The answered arrow flies off the way the hand went.
function hitSign(){
 if(yank.t>.5||state!=='fight')return
 const k=yank.t/.5,[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0],shake:[0,0]}[yank.way]
 c.save();c.globalAlpha=1-k;c.translate(836+dx*(100+150*k),430+dy*(140+110*k));c.rotate({up:0,down:PI,left:-PI/2,right:PI/2,shake:0}[yank.way])
 const grow=1.1+k*.5;c.scale(grow,grow);c.fillStyle=ice;c.fill(new Path2D(yank.way==='shake'?shakeShape:arrowShape));c.restore()
}
// The move to show now, if any: [way, counts yet].
function signNow(){
 if(state!=='fight'||!asks())return null
 if(canCounter())return [ask,true]
 if(phase==='warn')return [ask,false]
 if(turnComing())return [turnedAsk(),false]
 return null
}
function turnComing(){return fish===4&&phase==='run'&&!swim.reversed&&counter}

// Control text stays up long enough to read. A new instruction that matters for
// the line appears at once; routine ones wait until the last has been read.
const READ_TIME=1.3,pressing=/LET GO|RELEASE|NOW|MOVE|SHAKE|STEER|PRESS L|STOP|DROP|JUMPS|TURN|SNAGGED|TIGHT|LET IT|EASE|WRONG|FLICK AGAIN|READY/
let steady={text:'',t:0,state:''}
function steadyText(text,now){
 if(text!==steady.text&&(now||pressing.test(text)||steady.state!==state||time<steady.t||time-steady.t>=READ_TIME))steady={text,t:time,state}
 return steady.text
}
// What the hands should do now: 'reel', 'ease' (let go) or 'move'.
const easeOff=/LET GO|RELEASE|LET IT|STOP REELING|EASE OFF|DROP THE ROD|PRESS L/
function fightCue(){
 if(canCounter()||coilWarn())return 'move'
 return phase==='warn'||easeOff.test(fightHint)?'ease':'reel'
}
// Three controls that never move or change. The one to use now lights up.
function cueStrip(){
 const cue=fightCue()
 for(const [id,text,u,w] of [['reel','HOLD TO REEL',586,232],['ease','LET GO',836,232],['move','MOVE',1086,232]]){
  const on=cue===id
  box(u-w/2,820,w,36,on?(id==='ease'?'#c8432c':gold):'#03182299')
  if(quiet()){cueIcon(id,u,838,on?(id==='ease'?'#fff3dc':'#15232a'):'#7d9ca3');continue}
  c.font='bold 23px Consolas,monospace';c.textAlign='center';c.letterSpacing='2px'
  c.fillStyle=on?(id==='ease'?'#fff3dc':'#15232a'):'#7d9ca3';c.fillText(text,u,846)
 }
}

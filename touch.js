'use strict'
// Phone mode: thumb controls, larger text, full screen and lower drawing detail
// on a slow phone. Nothing here runs until `phone` is true, which takes a
// touchscreen. Using a mouse turns it off again.
const pad=document.querySelector('#pad'),rodPad=document.querySelector('#pad-rod'),knob=rodPad.querySelector('i')
const act=document.querySelector('#pad-act'),flickPad=document.querySelector('#pad-flick'),pacePad=document.querySelector('#pad-pace')
const lightPad=document.querySelector('#pad-light'),chumPad=document.querySelector('#pad-chum'),turnPage=document.querySelector('#turn')
let upright=false,thumb=null,rodFinger=null,lakeFinger=null,flickWay=-1,padLook=''
// Canvas scale and the parts of the picture the controls cover, in game pixels.
const view={k:1,blocks:[]}

// Desktop wording and what a phone shows instead. Labels, messages and cards all pass through here.
const tapWords=[
 ['AIM UP OR DOWN   /   HOLD TO CAST','SLIDE TO AIM  /  HOLD CAST'],
 ['CLICK TO HOOK!','TAP HOOK!'],['CLICK IN GOLD','TAP NET IN GOLD'],['CLICK ON HOOK','TAP HOOK SOONER'],
 ['MOVE UP','SLIDE UP'],['MOVE DOWN','SLIDE DOWN'],['MOVE LEFT','SLIDE LEFT'],['MOVE RIGHT','SLIDE RIGHT'],
 ['PRESS L OR CLICK THE LANTERN','TAP LIGHT'],['PRESS L','TAP LIGHT'],
 ['Press L or click the lantern','Tap LIGHT'],['Move the mouse against','Slide the rod against'],
 ['mouse near the bottom','slider at the bottom'],['Wheel up speeds up the reel.','The speed button sets how fast the lure moves.'],
 ['Press C to scatter','Tap CHUM to scatter']]
function tapText(s){
 if(phone)for(const [from,to] of tapWords)if(s.includes(from))s=s.replaceAll(from,to)
 return s
}
const phoneGuide=`<p><b>Cast.</b> Slide your left thumb to aim. Hold CAST to build power and let go as the marker crosses the gold ring.</p>
<p><b>Lure.</b> Tap the speed button for slow, steady or fast. Hold REEL to bring the lure in, tap FLICK to twitch it, or leave it still. The journal has a tip for each fish. When one follows, let go, then tap HOOK.</p>
<p><b>Reel.</b> Hold REEL to bring the fish closer. Let go when the button turns red. On the bar, blue means reel in, cream is safe and red means let go.</p>
<p><b>Counter.</b> A dim arrow shows the move that is coming: up, down, left, right or shake. Let go, and when it turns gold swipe your left thumb that way. For a shake, wag your thumb from side to side. A counter weakens the run. Pike turn twice, so watch for a second arrow. Then hold REEL again.</p>
<p><b>Land.</b> Tap NET once, in gold. A miss lets the fish escape and ends your streak.</p>
<p><b>The night.</b> The weather worsens toward dawn. If the wind blows the lantern out, tap LIGHT. New fish join the lake as you catch more, and a few legends are said to live here too. When a huge shadow crosses the water, cast at it.</p>`
function guideText(){return phone?phoneGuide+homeTip():instructions}
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches
function homeTip(){
 return phone&&!standalone()?'<p><b>Full screen.</b> Add Last Cast to your Home Screen from the browser\u2019s menu or Share button to play without browser bars. It may start a separate save there.</p>':''
}

// Full screen, held sideways where the browser allows it (Android). iPhones use the Home Screen instead.
const canFill=()=>!!document.documentElement.requestFullscreen
async function fillScreen(){
 try{
  if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'})
  await screen.orientation?.lock?.('landscape')
 }catch{/* Not allowed here: the game plays the same in the page. */}
}
function phoneButtons(again){
 if(!phone)return []
 const list=[[data.mute?'Sound off':'Sound on',()=>{mute();again()}]]
 if(canFill()&&!standalone())list.push(['Full screen',()=>{fillScreen();closePanel()}])
 return list
}

function setPhone(on){
 if(phone===on)return
 phone=on;document.documentElement.classList.toggle('phone',on)
 thumb=rodFinger=lakeFinger=hand=null;held=false;padLook=''
 if(!on){pad.hidden=true;setDetail(0)}
 phoneLayout()
}
function phoneLayout(){
 const turned=phone&&innerHeight>innerWidth
 if(turned&&!upright){held=false;thumb=rodFinger=lakeFinger=null;if(state==='charge')reset()}
 upright=turned;turnPage.hidden=!turned
 document.querySelector('#turn-fill').hidden=!(canFill()&&screen.orientation?.lock)
 const r=canvas.getBoundingClientRect()
 view.k=r.width/W||1
 view.blocks=phone?[rodPad,act,flickPad,pacePad,lightPad,chumPad].filter(e=>e.offsetParent).map(e=>{
  const b=e.getBoundingClientRect()
  return {l:(b.left-r.left)/view.k,r:(b.right-r.left)/view.k,t:(b.top-r.top)/view.k,b:(b.bottom-r.top)/view.k}
 }):[]
}

// Text keeps a readable size on any screen, stays clear of the thumb controls,
// and breaks at its slash when one line cannot hold it.
const phoneFont=px=>'bold '+px+'px Consolas,Menlo,monospace'
function fitLabel(text,y,size){
 size=Math.max(size,Math.min(16,16-(38-size)*.22)/view.k)
 let lo=14,hi=W-14
 for(const b of view.blocks)if(b.b>y-size&&b.t<y+size*.3){
  if(b.l+b.r<W)lo=Math.max(lo,b.r+12);else hi=Math.min(hi,b.l-12)
 }
 c.letterSpacing='2px';c.font=phoneFont(size)
 const wide=s=>c.measureText(s).width+8,room=hi-lo,floor=12/view.k
 let lines=[text],w=wide(text)
 if(w>room&&size*room/w<floor&&text.includes('  /  ')){
  const cut=text.indexOf('  /  ');lines=[text.slice(0,cut),text.slice(cut+5)]
  w=Math.max(...lines.map(wide))
 }
 if(w>room){size*=room/w;w=room}
 return {size,lines,w,lo,hi}
}
function phoneLabel(text,y,size,color,x){
 const f=fitLabel(text,y,size)
 c.save();c.font=phoneFont(f.size);c.textAlign='center';c.lineWidth=7;c.strokeStyle='#011521';c.fillStyle=color
 const u=clamp(x,f.lo+f.w/2,f.hi-f.w/2)
 f.lines.forEach((s,i)=>{const v=y-(f.lines.length-1-i)*f.size*1.12;c.strokeText(s,u,v);c.fillText(s,u,v)})
 c.restore()
}
function phoneFloatHeight(f){const q=fitLabel(tapText(f.text),FLOAT_Y,30);return q.lines.length*q.size*1.16+4}

// What the big button does right now, and whether pressing it is right, wrong or neither.
function actState(){
 switch(state){
 case 'ready':return ['CAST','go']
 case 'charge':return ['LET GO',Math.abs(820+730*power-spotX)<76?'go':'']
 case 'wait':return lure.following?(held?['LET GO','stop']:['READY','off']):['REEL','']
 case 'tap':return ['WAIT','stop']
 case 'bite':return ['HOOK','now']
 case 'fight':return canCounter()||fightCue()==='ease'?['LET GO','stop']:['REEL',/REEL NOW/.test(fightHint)?'go':'']
 case 'net':return ['NET',inGold(netPosition())?'go':'']
 case 'eight':return ['REEL','off']
 default:return ['CAST','off']
 }
}
function rodWish(){
 const sign=signNow()
 if(sign)return sign[0]+(sign[1]?'':' soon')
 if(state==='eight')return eight.want<0?'up':'down'
 if(state==='fight'&&coilWarn())return giant.way>0?'up':'down'
 return ''
}
// Runs every frame, but only touches the page when something changed.
let knobAt=-1
function padStep(elapsed){
 detailStep(elapsed)
 const [word,look]=actState(),calmNow=state==='ready'||state==='wait'
 const show={flick:state==='wait',pace:calmNow,light:sky.out>0&&state!=='caught',chum:calmNow&&data.chum>0}
 const urgent=giant&&giant.dark>0,want=rodWish()
 const next=[state==='title',word,look,speed,data.chum,show.flick,show.pace,show.light,show.chum,urgent,want].join()
 if(next!==padLook){
  padLook=next
  pad.hidden=state==='title'
  act.textContent=word;act.dataset.look=look
  const way=want.split(' ')[0];rodPad.dataset.want=want;knob.textContent={up:'▲',down:'▼',left:'◀',right:'▶',shake:'◀▶'}[way]||''
  flickPad.hidden=!show.flick;pacePad.hidden=!show.pace;lightPad.hidden=!show.light;chumPad.hidden=!show.chum
  pacePad.lastElementChild.textContent=speeds[speed];chumPad.lastElementChild.textContent='\u00d7'+data.chum
  lightPad.dataset.look=urgent?'now':'go'
  phoneLayout()
 }
 const at=Math.round((aim-255)/4.5)
 if(at!==knobAt){knobAt=at;knob.style.top=10+at*.8+'%'}
}

// Each thumb is followed by its own pointer, so lifting one never releases the other.
function slideRod(e){
 const r=rodPad.getBoundingClientRect()
 steer(255+450*clamp((e.clientY-r.top)/r.height*1.25-.125))
}
rodPad.onpointerdown=e=>{
 e.preventDefault()
 if(rodFinger!==null||noteInput()||panel.open)return
 rodFinger=e.pointerId;slideRod(e);swipeFrom(e)
}
act.onpointerdown=e=>{
 e.preventDefault()
 if(thumb!==null)return
 thumb=e.pointerId
 // The first touch after the angler dozes off only wakes him.
 if(!noteInput())press()
}
function lakeTap(e){
 if(noteInput()||panel.open)return
 const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)*W/r.width,v=(e.clientY-r.top)*H/r.height
 if(boatClick(u,v))return
 // A bite can be hooked anywhere on the lake. Nothing else reels or nets by accident.
 if(state==='bite'&&thumb===null){thumb=e.pointerId;press()}
 // A swipe on the lake answers an arrow as well as one on the rod control.
 else if(rodFinger===null&&lakeFinger===null){lakeFinger=e.pointerId;swipeFrom(e)}
}
// A new touch starts a new move. 26 screen pixels is a short, comfortable swipe.
function swipeFrom(e){hand=null;swing.x=e.clientX;swing.y=e.clientY;swing.ax=swing.ay=null;swipe(e)}
function swipe(e){swingTo(e.clientX,e.clientY,26,{left:0,top:0,right:innerWidth,bottom:innerHeight})}
addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){if(phone)setPhone(false);return}
 if(panel.open)return
 if(e.pointerId===rodFinger){idle=0;slideRod(e);swipe(e)}
 else if(e.pointerId===lakeFinger){idle=0;swipe(e)}
})
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setPhone(true);else if(e.pointerType==='mouse')setPhone(false)},true)
const lift=e=>{
 if(e.pointerId===rodFinger){rodFinger=null;hand=null}
 if(e.pointerId===lakeFinger){lakeFinger=null;hand=null}
}
addEventListener('pointerup',e=>{
 lift(e)
 if(e.pointerId===thumb){thumb=null;release()}
})
addEventListener('pointercancel',e=>{
 lift(e)
 if(e.pointerId===thumb){thumb=null;held=false;if(state==='charge')reset()}
})
// Small buttons act on touch, not on lift, so they keep up with a fight.
for(const [button,action] of [
 [flickPad,()=>{if(state==='wait'){flickWay*=-1;flick(-60,110*flickWay)}}],
 [pacePad,()=>changeSpeed((speed+1)%3)],
 [lightPad,()=>{if(sky.out>0)lampKey()}],
 [chumPad,()=>tossChum()]])button.onpointerdown=e=>{e.preventDefault();if(!noteInput()&&!panel.open)action()}
// iPhones only start sound from a finished tap.
pad.onclick=audio
for(const e of [pad,canvas])e.addEventListener('contextmenu',e=>{if(phone)e.preventDefault()})
document.querySelector('#turn-fill').onclick=fillScreen
document.querySelector('#play').addEventListener('click',()=>{if(phone&&!standalone())fillScreen()})
addEventListener('resize',()=>{if(phone)phoneLayout()})
document.addEventListener('fullscreenchange',()=>{if(phone)phoneLayout()})

// Below about 42 frames a second, draw the lake smaller, then with half the rain.
// If neither helps (a battery saver holding the screen at 30), go back to full detail.
const sharpness=[1,.75,.55],detail={level:0,n:0,t:0,first:0,settled:0}
function setDetail(level){
 detail.level=level
 const width=Math.round(W*sharpness[level])
 if(canvas.width===width)return
 canvas.width=width;canvas.height=Math.round(H*sharpness[level])
 canvas.getContext('2d').setTransform(width/W,0,0,canvas.height/H,0,0)
}
function rainShare(){return detail.level>1?.5:1}
function detailStep(elapsed){
 if(panel.open||upright||state==='title'||elapsed<=0){detail.n=detail.t=0;return}
 detail.n++;detail.t+=elapsed
 if(detail.t<2)return
 const ms=1000*detail.t/detail.n;detail.n=detail.t=0
 if(ms<=24||detail.settled&&ms<detail.settled*1.4)return
 if(!detail.level)detail.first=ms
 if(detail.level<2){detail.settled=0;setDetail(detail.level+1)}
 else if(ms>detail.first*.87){detail.settled=ms;setDetail(0)}
 else detail.settled=ms
}

if(matchMedia('(hover: none) and (pointer: coarse)').matches)setPhone(true)

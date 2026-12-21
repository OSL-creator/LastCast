'use strict'
// A quieter screen. Words take turns, the buttons fade while you wait, and the
// lake's visitors come out one at a time. Settings can bring back the busy screen.
const QUIET_GAP=20,GOAL_SHOW=6,IDLE_FADE=3,TIP_CASTS=5
function quiet(){return !data.busy}

// Visitors: the heron, the owl, bats, a bottle or a falling star. The rain,
// fog, lightning, rises and the 3:33 boat are the night itself and never wait.
let stageGap=0
function visitorOut(){return heron.state!=='gone'||owl.t>=0||!!bats||!!bottle||!!star}
function stageStep(dt){stageGap=visitorOut()?QUIET_GAP:Math.max(0,stageGap-dt)}
// Something new comes out only onto an empty lake, between fights, with nobody talking.
function stageFree(){return !quiet()||!visitorOut()&&stageGap<=0&&calm()&&!radio}

// Floating messages wait while somebody is on the radio.
function floatsWait(){return quiet()&&(!!radio||calm()&&radioQueue.length>0)}
function floatRoom(){return quiet()?1:FLOAT_MAX}

// The buttons and the clock fade while you wait for a bite and during a fight.
let hudFade=0,hudLast=0,hudIdle=false
function hudDim(){
 const now=performance.now(),dt=Math.min(.1,(now-hudLast)/1000);hudLast=now
 const want=quiet()&&state!=='title'&&!panel.open&&!scene&&(!calm()||idle>IDLE_FADE)
 hudFade=clamp(hudFade+(want?dt/.8:-dt/.2))
 if(want!==hudIdle){hudIdle=want;document.documentElement.classList.toggle('idle',want)}
 return hudFade
}
// The how-to lines step aside once the hands know them.
function tipsKnown(){return quiet()&&(data.casts||0)>=TIP_CASTS}

function speedTip(){return !tipsKnown()||performance.now()-speedShown<3000}

// The story goal shows in full when it changes, after a pause or a fight, and
// when time is short. The rest of the time it is one line under the clock.
let goalKey='',goalUntil=0,goalLast=0
function goalShort(b){
 if(!quiet())return false
 const now=performance.now(),key=b.goal+'|'+hintOf(b)+'|'+data.story.n
 if(key!==goalKey||now-goalLast>700)goalUntil=now+GOAL_SHOW*1000
 goalKey=key;goalLast=now
 return now>goalUntil&&!(due()<400&&timeLeft()<120)
}
function goalLine(b){
 const size=phone?26:19,text=b.goal+(b.need>1?' · '+data.story.n+'/'+b.need:'')+(due()<400?'  ·  '+minSec(timeLeft()):'')
 c.save();c.globalAlpha=1-.4*hudFade;c.textAlign='left';c.textBaseline='alphabetic';c.letterSpacing='0px'
 c.font='bold '+size+'px Consolas,Menlo,monospace'
 const w=c.measureText(text).width,y=phone?126:122
 c.fillStyle='#03131dcc';c.fillRect(24,y-size-4,w+20,size+12)
 c.fillStyle=gold;c.fillRect(24,y-size-4,3,size+12)
 c.fillStyle='#ffe2a6';c.fillText(text,34,y)
 c.restore()
}

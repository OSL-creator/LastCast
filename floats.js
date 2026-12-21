'use strict'
// Messages float up the screen and fade. Every one stays at least three
// seconds, and boss, weather and secret messages stay five. Up to three show at
// once; a fourth waits for its turn instead of pushing one off early.
const FLOAT_MIN=3,FLOAT_LONG=5,FLOAT_MAX=3,FLOAT_Y=714
let floats=[],floatQueue=[],note=''
function say(text,d=1){
 note=text
 // The same message again counts up in place instead of filling the stack.
 const same=floats.find(f=>f.text===text&&f.t<f.life)
 if(same){same.n++;same.t=Math.min(same.t,.3);return}
 if(floatQueue.some(f=>f.text===text))return
 floatQueue.push({text,t:0,n:1,y:0,life:d>=1.8?FLOAT_LONG:FLOAT_MIN})
 floatNext()
}
function floatNext(){
 if(floatsWait())return
 // On the quiet screen one shows at a time, and a long wait drops the short ones first.
 while(quiet()&&floatQueue.length>3){const i=floatQueue.findIndex(f=>f.life<FLOAT_LONG);floatQueue.splice(i<0?0:i,1)}
 while(floatQueue.length){
  if(floats.length>=floatRoom()){
   // Only a long message that has had its three seconds gives up its place.
   const i=floats.findIndex(f=>f.t>=FLOAT_MIN)
   if(i<0)return
   floats.splice(i,1)
  }
  floats.push(floatQueue.shift())
 }
}
function floatStep(dt){
 for(const f of floats)f.t+=dt
 floats=floats.filter(f=>f.t<f.life)
 floatNext()
 // Newer messages push older ones up, and all of them drift slowly upward.
 floats.forEach((f,i)=>{
  const lift=phone?floats.slice(i+1).reduce((sum,q)=>sum+phoneFloatHeight(q),0):(floats.length-1-i)*42
  const goal=lift+f.t*7
  f.y+=(goal-f.y)*Math.min(1,dt*7)
 })
}
// Fight feedback is stale once the catch card closes; longer messages carry on.
function floatCalm(){
 floats=floats.filter(f=>f.life>=FLOAT_LONG);floatQueue=floatQueue.filter(f=>f.life>=FLOAT_LONG)
}
function floatDraw(){
 if(state==='title'||quiet()&&(state==='fight'||state==='eight'))return
 c.save()
 floats.forEach((f,i)=>{
  const age=floats.length-1-i
  c.globalAlpha=Math.min(1,f.t/.22,(f.life-f.t)/.7)*(1-age*.16)
  label(f.text+(f.n>1?'  ×'+f.n:''),FLOAT_Y-f.y+(1-Math.min(1,f.t/.22))*14,age?27:32,ice)
 })
 c.restore()
}

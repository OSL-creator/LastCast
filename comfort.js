'use strict'
// Comfort settings and moving a save between devices. Everything defaults to how
// the game has always played.
const volumes=[1,.75,.5,.25]
function loudness(){return data.mute?0:.72*(data.volume>0&&data.volume<=1?data.volume:1)}
// Tap once to start reeling and again to stop, for hands that tire of holding.
function tapReel(){return !!data.tapReel&&(state==='wait'||state==='fight')}
function buzz(ms){if(phone&&!data.noBuzz&&navigator.vibrate)try{navigator.vibrate(ms)}catch{/* Not allowed here. */}}
function settings(){
 const row=(id,name,text,value)=>'<div class="row"><div>'+name+'<small>'+text+'</small></div><button data-set="'+id+'">'+value+'</button></div>'
 modal('Settings',
  row('volume','Volume','How loud the lake is.',Math.round((data.volume||1)*100)+'%')+
  row('speed','Reel speed',phone?'How fast the lure comes in. The SPEED button by your thumb changes it too.':'How fast the lure comes in. Also the SPEED button, the wheel, or 1, 2 and 3.',speeds[speed])+
  row('tapReel','Reeling','Hold the button down, or tap once to start and again to stop.',data.tapReel?'Tap':'Hold')+
  row('hush','Radio company','Somebody says something now and then. The story always speaks.',data.hush?'Off':'On')+
  row('busy','Quiet screen','Words take turns, the buttons fade while you wait, and the lake’s visitors come out one at a time.',data.busy?'Off':'On')+
  row('calm','Calm picture','No screen shake and much softer lightning.',data.calm?'On':'Off')+
  (phone&&navigator.vibrate?row('noBuzz','Buzz','A short buzz when a fish bites.',data.noBuzz?'Off':'On'):'')+
  row('backup','Save code','Keep a copy of your save, or move it to another device.','Open')+
  (data.eggs.includes('story')?row('credits','Credits','Who was on the lake.','Roll'):'')+
  '<p>The guide slows your counter window and protects your line. The fish keeps moving even when you let go.</p>'+homeTip(),[
  [data.mute?'Sound off':'Sound on',()=>{mute();settings()}],
  [guided?'Guide on':'Guide off',()=>{guided=!guided;data.trained=!guided;save();settings()}],
  ['Back',closePanel]])
 panel.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.set
  if(id==='backup'){backup();return}
  if(id==='credits'){if(state!=='ready'){say('FINISH THIS CAST FIRST',2);closePanel();return}closePanel();playScene(scenes.credits(data.eggs.includes('story2')));return}
  if(id==='speed'){speed=(speed+1)%3;data.speed=speed;showSpeed();tone(350+speed*170)}
  else if(id==='volume'){data.volume=volumes[(volumes.indexOf(data.volume||1)+1)%volumes.length];audio();tone(440,440,.2)}
  else data[id]=!data[id]
  save();settings()
 })
}
// A save as one line of text.
const CODE='LC1.'
function saveCode(){return CODE+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))}
// The title: Continue the save on this device, or start a new game over it.
function hasProgress(){return totalCatches()>0||data.night>1||data.story.ch>0||data.story.b>0||!!(data.log&&data.log.fish>0)}
const fishCount=()=>data.log?data.log.fish:totalCatches()
function titleButtons(){
 const play=document.querySelector('#play'),fresh=document.querySelector('#fresh'),go=hasProgress()
 play.innerHTML=go?'Continue<small>Night '+data.night+' · '+data.coins+' coins · '+fishCount()+' fish</small>':'New game'
 fresh.hidden=!go
}
// Settings stay with the device; everything else starts again.
const keepers=['mute','volume','tapReel','calm','noBuzz','hush','speed','trained','busy']
function newGame(){
 const fresh={coins:0,streak:0,best:0,records:{},gear:[0,0,0],mute:false}
 for(const k of keepers)if(data[k]!==undefined)fresh[k]=data[k]
 data=fresh;save();location.reload()
}
function askNewGame(){
 modal('Start a new game?','<p>This replaces the save on this device: night '+data.night+', '+data.coins+' coins, '+fishCount()+' fish.</p><p>Your settings stay. To keep this save, copy its save code first. It can be loaded again from Settings.</p>',
  [['Save code first',()=>{backup();const back=panel.querySelector('footer button:last-child');back.onclick=askNewGame}],['Start new game',newGame],['Back',closePanel]])
}
function readCode(text){
 try{
  const s=text.replace(/\s/g,'')
  if(!s.startsWith(CODE))return null
  const json=new TextDecoder().decode(Uint8Array.from(atob(s.slice(CODE.length)),c=>c.charCodeAt(0))),d=JSON.parse(json)
  // Names and numbers from a save are shown in cards, so nothing in it may be markup.
  if(/[<>&]|__proto__/.test(json)||!d||typeof d!=='object'||!(d.v>=2)||!(d.coins>=0))return null
  if(!Array.isArray(d.gear)||d.gear.length!==3||d.gear.some(n=>!(n>=0&&n<=3)))return null
  for(const k of ['records','trophies','bosses'])if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))return null
  for(const k of ['owned','odd','eggs'])if(!Array.isArray(d[k]))return null
  return d
 }catch{return null}
}
function backup(){
 modal('Save code','<p>Copy this code and keep it, or paste it into Last Cast on another device.</p><textarea id="code" rows="3" spellcheck="false" autocapitalize="off" aria-label="Save code"></textarea><small id="code-note">Loading a code replaces the save on this device.</small>',[
  ['Copy',async()=>{
   const box=panel.querySelector('#code');box.value=saveCode();box.select()
   let ok=false
   try{await navigator.clipboard.writeText(box.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{/* The code is selected for the player to copy. */}}
   const n=panel.querySelector('#code-note');if(n)n.textContent=ok?'Copied. '+data.coins+' coins, night '+data.night+'.':'Select the code above and copy it.'
  }],
  ['Load',()=>{
   const n=panel.querySelector('#code-note'),d=readCode(panel.querySelector('#code').value)
   if(!d){n.textContent='That is not a Last Cast save code.';return}
   modal('Replace this save?','<p>This device: '+data.coins+' coins, night '+data.night+', '+totalCatches()+' fish.<br>The code: '+Number(d.coins)+' coins, night '+Number(d.night||1)+'.</p><small>Your present save will be gone from this device.</small>',[
    ['Keep mine',backup],
    ['Replace',()=>{data=d;save();location.reload()}]])
  }],
  ['Back',settings]])
 panel.querySelector('#code').value=saveCode()
}

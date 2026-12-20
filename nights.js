'use strict'
// Nights, the locals' requests, angler rank and charms. The clock and the weather
// cycle are in sky.js; this file only starts a night over and keeps its tally.

// What is different about each night. The storm cycle runs on every one of them.
const moods=[
 ['Quiet water','Nothing unusual. A good night to learn the lake.'],
 ['Hungry water','Fish follow a lure a quarter faster.',{bite:1.25}],
 ['Heavy water','The fish run heavier than usual.',{heavy:1.15}],
 ['Coin tide','The market pays a quarter more for every catch.',{coin:1.25}],
 ['Restless deep','The huge shadows cross more often.',{shadow:1.5}],
 ['Storm front','Severe storms are twice as likely.',{storm:2}],
 ['Old names','Legends answer more often.',{legend:1.8}]]
function mood(){return data.night>1?moods[1+(data.night*5+1)%(moods.length-1)]:moods[0]}
function moodGain(what){const m=mood()[2];return m&&m[what]||1}

// Charms hang from the rod. One at a time, and unlike paint they change how things play.
const charms={
 cork:['Cork float',250,'The gold part of the net gauge is wider.','#c98f52','#ffcf8a'],
 bell:['Brass bell',350,'You have longer to hook a bite.','#b98a2e','#ffe08a'],
 glass:['Storm glass',400,'Fish follow a third faster in heavy rain.','#4f86a8','#bfe6ff'],
 moth:['Moth jar',450,'The wind blows the lantern out half as often.','#8a9a6a','#fff3b8'],
 coin:['Lucky coin',500,'Every catch pays 15% more.','#c79a2e','#fff0a0'],
 cord:['Eel-skin cord',600,'The huge shadows come a third sooner.','#3f4a5a','#8fa8b8']}
function charmOn(id){return data.charm===id}

// Rank grows with every catch.
const ranks=['Dock rat','Bobber watcher','Night caster','Lantern keeper','Rain reader','Storm chaser','Deep listener','Old-timer','Friend of the lake','Lake legend']
function rankAt(xp){let n=0;while(xp>=rankNeed(n+1))n++;return n}
function rankNeed(n){return 75*n*(n+1)}
function rankName(n){return n<ranks.length?ranks[n]:ranks[ranks.length-1]+' '+(n-ranks.length+2)}

// Requests: three a night, pinned to the board at the dock.
const requestKinds={
 total:{need:[4,6],pay:70,text:r=>'Land '+r.need+' fish',hit:()=>1},
 species:{need:[2,2],pay:80,text:r=>'Land '+r.need+' × '+species[r.fish][0].toLowerCase(),hit:r=>fish===r.fish},
 big:{need:[1,1],pay:90,text:r=>'Land a '+species[r.fish][0].toLowerCase()+' over '+r.kg+' kg',hit:r=>fish===r.fish&&weight>r.kg},
 hook:{need:[2,3],pay:70,text:r=>'Land '+r.need+' fish on a perfect hook',hit:()=>perfect},
 cast:{need:[2,3],pay:70,text:r=>'Land '+r.need+' fish from a gold cast',hit:()=>accurate},
 grade:{need:[2,3],pay:90,text:r=>'Earn an A grade or better '+r.need+' times',hit:(r,score)=>score>=75},
 rain:{need:[2,2],pay:80,text:r=>'Land '+r.need+' fish in heavy rain',hit:()=>sky.rain>.6},
 dark:{need:[1,1],pay:90,text:()=>'Land a fish with the lantern out',hit:()=>sky.out>0},
 mix:{need:[3,4],pay:80,text:r=>'Land '+r.need+' different species',hit:r=>r.seen.includes(fish)?0:(r.seen.push(fish),1)},
 haul:{need:[15,25],pay:80,text:r=>'Land '+r.need+' kg of fish in all',hit:()=>weight}}
const ALL_DONE=120,DAWN_PAY=100
function newRequests(){
 const pool=Object.keys(requestKinds),out=[]
 while(out.length<3){
  const t=pool.splice(Math.floor(fx()*pool.length),1)[0],k=requestKinds[t],r={t,n:0,need:k.need[0]+Math.round(fx()*(k.need[1]-k.need[0]))}
  if(t==='species'||t==='big'){
   const known=species.slice(0,REGULAR).map((_,i)=>i).filter(unlocked)
   r.fish=known[Math.floor(fx()*known.length)]
   if(t==='big')r.kg=+(species[r.fish][1]*.6).toFixed(1)
  }
  if(t==='mix')r.seen=[]
  out.push(r)
 }
 return out
}
const isDone=r=>r.n>=r.need
function freshTally(){return {fish:0,kg:0,coins:0,lost:0,best:'',bestKg:0,names:0}}
// Saves from before nights existed start on night one, with rank for past catches.
function nightData(){
 if(!(data.night>=1))data.night=1
 if(!(data.xp>=0))data.xp=totalCatches()*25
 if(!data.tonight)data.tonight=freshTally()
 if(!Array.isArray(data.req)||data.req.length!==3||data.req.some(r=>!requestKinds[r.t]))data.req=newRequests()
 if(!data.log)data.log={fish:totalCatches(),kg:0,nights:0,bestNight:0}
}


// Called from land() with the catch's coins. Returns the final sum.
function nightCatch(coins,score,extras){
 coins=Math.round(coins*moodGain('coin')*(charmOn('coin')?1.15:1))
 const t=data.tonight,was=data.req.every(isDone)
 for(const r of data.req){
  if(isDone(r))continue
  r.n=Math.min(r.need,+(r.n+Number(requestKinds[r.t].hit(r,score))).toFixed(2))
  if(isDone(r)){const pay=requestKinds[r.t].pay;coins+=pay;extras.push('REQUEST DONE · '+requestKinds[r.t].text(r)+' (+'+pay+')')}
 }
 if(!was&&data.req.every(isDone)){coins+=ALL_DONE;extras.push('ALL THREE REQUESTS (+'+ALL_DONE+')');egg('board')}
 const before=rankAt(data.xp);data.xp+=Math.round(15+score*.25+(boss>=0?40:0)+(isGiant(fish)?80:0))
 const now=rankAt(data.xp)
 if(now>before){const pay=50*now;coins+=pay;extras.push('RANK UP · '+rankName(now)+' (+'+pay+')')}
 t.fish++;t.kg=+(t.kg+weight).toFixed(2);t.coins+=coins
 if(boss>=0||isGiant(fish))t.names++
 if(weight>t.bestKg){t.bestKg=weight;t.best=fishName()}
 data.log.fish++;data.log.kg=+(data.log.kg+weight).toFixed(1)
 return coins
}

function requestRows(){
 return data.req.map(r=>{
  const k=requestKinds[r.t],n=r.t==='haul'?Math.floor(r.n):r.n
  return '<div class="row"><div>'+(isDone(r)?'✓ ':'')+k.text(r)+'</div><small>'+(isDone(r)?'DONE':n+'/'+r.need+' · '+k.pay+' coins')+'</small></div>'
 }).join('')
}
function rankLine(){
 const n=rankAt(data.xp),low=rankNeed(n),high=rankNeed(n+1)
 return '<div class="row"><div>'+rankName(n)+'<small>Rank '+(n+1)+'</small></div><small>'+(data.xp-low)+'/'+(high-low)+' to the next</small></div>'
}
function tonight(){
 const t=data.tonight,busy=state!=='ready'&&state!=='wait'
 modal('Night '+data.night+' · '+mood()[0],'<p>'+mood()[1]+'</p>'+storyCard()+waterRows()+'<h3>Requests</h3>'+requestRows()+'<small>All three pay '+ALL_DONE+' coins more.</small><h3>So far tonight</h3><p>'+
  t.fish+' fish · '+t.kg.toFixed(1)+' kg · '+t.coins+' coins'+(t.best?'<br>Best: '+t.best+', '+t.bestKg+' kg':'')+'</p>'+rankLine(),
  [['Back',closePanel],...(busy?[]:[storyToggle(),...storyRestart(),['End the night',endNight]])])
 waterButtons()
}
// The dawn summary. It can be called early, but only staying up pays for the sunrise.
const dawnLines=[
 'The heron left first.','Somebody on the far shore put the kettle on.','The gate was the last thing the light reached.',
 'My line is dry. My sleeves are not.','A loon called once, and thought better of it.','The lake gave me back my reflection.',
 'The oar is where I left it. Almost.','The cabins went dark one by one, then bright.','Nobody asks what you caught. They ask what you saw.']
function endNight(){
 const lost=nightLost,t=data.tonight,up=time-still>=DAWN_TIME,done=data.req.filter(isDone).length
 modal((lost?'The night got away':up?'Dawn':'Turning in')+' · Night '+data.night,
  '<p><i>'+(lost?'I keep the fish, and whatever I got done. The rest is still waiting for me.':chapterClosed()?'That’s one night closer. Chapter '+chapterCount()+' is done.':up?dawnLines[data.night%dawnLines.length]:storyOn()?'I row in early. I’ll have to start this night again.':'I row home before the light.')+'</i></p>'+
  (lost?'<div class="row"><div>Still to do<small>'+beat().goal+'</small></div><small>'+data.story.b+'/'+chapters[data.story.ch].beats.length+' done</small></div>':'')+
  '<div class="row"><div>Fish landed</div><small>'+t.fish+(t.lost?' · '+t.lost+' got away':'')+'</small></div>'+
  '<div class="row"><div>Total weight</div><small>'+t.kg.toFixed(1)+' kg</small></div>'+
  (t.best?'<div class="row"><div>Best catch</div><small>'+t.best+' · '+t.bestKg+' kg</small></div>':'')+
  (t.names?'<div class="row"><div>Names for the journal</div><small>'+t.names+'</small></div>':'')+
  '<div class="row"><div>Requests</div><small>'+done+'/3</small></div>'+
  '<div class="row"><div>Coins earned</div><small>'+t.coins+(t.coins>data.log.bestNight&&data.log.nights?' · BEST NIGHT YET':'')+'</small></div>'+
  (up&&!lost?'<div class="row"><div>Stayed till dawn</div><small>+'+DAWN_PAY+' coins</small></div>':''),
  [[lost?'Try again tonight':'Next night',nextNight],...(up||lost?[]:[['Keep fishing',closePanel]])])
}
let dawnShown=false,nightLost=false,warned=0
// The night runs out: at sunrise, or sooner when the story needed something done by then.
function nightOver(){
 dawnShown=true;nightLost=storyOn()&&!!beat();radio=null;radioQueue=[]
 if(!nightLost){playScene(scenes.dawn(),endNight);return}
 const late=chapters[data.story.ch].late;data.streak=0;save()
 chord(294,247,196);playScene(scenes.lost(typeof late==='function'?late():late),endNight)
}
// A thought when the night is nearly gone.
const hurry=[[60,['One more. I’ve got time for one more.','A minute, maybe. Come on.']],[180,['It’s getting late. I should hurry.','Not long now. I can feel it getting light.']]]
function nightClock(){
 const left=timeLeft();if(left===Infinity&&!dawnShown)return
 const n=left<=60?2:left<=180?1:0
 if(n<warned)warned=n
 if(n>warned&&calm()&&!radio&&!radioQueue.length){warned=n;if(left>8)hear([M(hurry[2-n][1][data.night%2])])}
 // The card was waved away, but the night is still over.
 if(dawnShown&&state==='ready'&&age>1&&!panel.open){endNight();return}
 if(left<=0&&!dawnShown&&calm()&&fadeT<=0&&!panel.open&&!turnIn&&(beat()||!storyOn()||asked))nightOver()
}
// How much of the night is left, under the clock.
function nightBar(){
 const left=timeLeft();if(left===Infinity||guided)return
 const b=beat(),from=storyOn()?Math.max(102+storyStart()/12,b&&b.hold?b.hold[0]:0):102,full=(due()-from)*12+(b&&b.stop?STOP_MAX:0),k=clamp(left/Math.max(60,full))
 box(30,76,226,9,'#03131dcc');box(32,78,222,5,'#24404c');box(32,78,222*k,5,left<120?red:k<.3?gold:ice)
}
function nextNight(){
 if(time-still>=DAWN_TIME&&!nightLost)data.coins+=DAWN_PAY
 data.log.nights++;data.log.bestNight=Math.max(data.log.bestNight,data.tonight.coins)
 data.night++;data.tonight=freshTally();data.req=newRequests();data.clock=0
 storyTurn();startClock(storyStart());save();reset();chord(196,294,392)
 const ch=storyOn()&&data.story.b===0&&data.story.n===0?chapters[data.story.ch]:null
 if(ch&&!data.story.tries&&openScene()){closePanel();playScene(openScene()(),storyTitle);return}
 modal('Night '+data.night+' · '+mood()[0],'<p>'+mood()[1]+'</p><h3>Requests</h3>'+requestRows()+'<small>All three pay '+ALL_DONE+' coins more.</small>',[['Start fishing',closePanel]])
}
// Put the clock at a time of night, with the weather a night has by then.
function startClock(t){
 time=t;still=0;dawnShown=dawnSeen=nightLost=false;warned=0
 trail=[];swing.wrong=-9;netClicks=[];anglerClicks=[];school=null;chumCloud=null;floats=[];floatQueue=[]
 cabinsOff=[false,false];ghost.gone=ghost.rang=false;smelt.here=0;smelt.next=Math.max(smelt.next,150)
 Object.assign(sky,{night:Math.min(t,1500),warned:false,severe:false,surge:0,surgeGoal:0,target:.35,next:35,nextOut:170,out:0,lamp:1,blackout:0,thunder:0})
 if(shadow.fish<0&&time<=storyStart())shadow.next=Math.max(shadow.next,200)
}
let clockSave=0
function heavier(w){return +(wishWeight(w)*moodGain('heavy')).toFixed(2)}
function nightStep(dt){
 storyStep(dt);talkStep(dt);smeltStep(dt);deedStep(dt)
 if((clockSave+=dt)>10){clockSave=0;saveClock()}
 nightClock()
}
// Pick up tonight where it was left.
function resumeNight(){
 {
  const ok=data.clock>60&&data.clock<DAWN_TIME+170;if(ok||storyOn()||time>60)startClock(ok?data.clock:storyStart())
  if(storyOn()&&(clockMin()<102+storyStart()/12||timeLeft()<=0))startClock(storyStart())
 }
 storyTitle()
 if(!guided&&!storyOn())say('NIGHT '+data.night+'  /  '+mood()[0].toUpperCase(),2)
}
function nightLog(){
 const l=data.log
 return '<h3>Angler’s log</h3>'+rankLine()+'<p>'+l.fish+' fish landed · '+l.kg+' kg weighed<br>'+l.nights+' night'+(l.nights===1?'':'s')+' finished · best night '+Math.max(l.bestNight,data.tonight.coins)+' coins</p>'
}

'use strict'
// The story: eight nights, told over a radio while you fish. Each chapter is a list
// of beats. A beat has one goal, says a few lines as it starts, and quietly arranges
// the lake so the goal can be met: the hour, the weather, the shadow, the light.
const key1=(mouse,touch)=>()=>phone?touch:mouse
const chapters=[
 {title:'The Borrowed Lantern',
  open:'',
  past:'You took over R.’s old boat and lantern. Someone on the radio showed you the ropes.',
  close:'You tie up at the dock. The radio clicks off before you can ask whose boat this was.',
  beats:[
   {goal:'Land your first fish of the night',hint:key1('Let go as the marker crosses the gold ring','Let go of CAST as the marker crosses the ring'),need:1,
    say:['…there. Is this on? I can see your lantern from here.','That boat hasn’t been out since last autumn. Be kind to it.','Go on. Put a line in the water. I’ll talk you through it.']},
   {goal:'Land a bluegill',hint:key1('Press 1 for slow, then hold to reel','Set SPEED to slow, then hold REEL'),fish:0,need:1,
    say:['Good. You’ve done this before, or you’re lucky. Either will do.','Bluegill like a lure that takes its time. Slow it right down.']},
   {goal:'Land a rainbow trout',hint:key1('Press 2 for steady, then hold to reel','Set SPEED to steady, then hold REEL'),fish:1,need:1,
    say:['Now a little quicker. Trout chase anything that looks like it’s leaving.']},
   {goal:'Relight the lantern',hint:key1('Press L or click the lantern','Tap LIGHT'),start:()=>{snuff()},done:()=>sky.out<=0,
    say:['Careful. Wind’s turning.','Light it again. Please. Don’t sit out there in the dark.']}],
  end:['Thank you. I lose sight of you when it goes out.','That’s enough for one night. Row home.']},

 {title:'The Cabin That Goes Dark',
  open:'The radio is already on when you step aboard. You are fairly sure you turned it off.',
  past:'The left cabin went dark at half past two, as a note said it would. The voice went quiet with it.',
  close:'Walking back, you pass the left cabin. The door is nailed shut. The nails are old.',
  beats:[
   {goal:'Land a largemouth bass',hint:key1('Flick the mouse, pause, flick again','Tap FLICK, pause, tap it again'),fish:2,need:1,
    say:['You came back. People don’t, always.','Bass tonight. Make the lure look hurt. Flick, wait, flick.']},
   {goal:'Land a mirror carp',hint:'Cast, then leave the lure completely still',fish:3,need:1,
    say:['Carp are the opposite. Do nothing. It’s harder than it sounds.','R. could sit still for an hour. It’s in one of the notes, I think.']},
   {goal:'Land a black crappie while the cabin is dark',hint:'Any lure works. Keep the line out of the red',fish:CRAPPIE,need:1,hold:[150.2,161],odds:.8,
    say:['Half past two. Watch the cabin on the left.','See? Every night. Something different comes up when the lights are out.','Soft mouth, that one. Go gen—']}],
  end:['…sorry. I lost you for a while there.','No, I don’t know who lives in that cabin. Why would I know that?']},

 {title:'Toll',
  open:'There is an iron bracket on the end of the dock where a bell used to hang. The bolts were not unscrewed. They were bitten.',
  past:'The Tollkeeper was carrying the dock bell in its jaw. You took the bell back.',
  close:'You hang the bell on its bracket. It rings once by itself. Far out on the water, something answers.',
  beats:[
   {goal:'Land a northern pike',hint:key1('Press 3. Two short bursts, then a sharp flick','SPEED fast. Two short bursts, then FLICK'),fish:4,need:1,
    say:['There was a bell on the dock once. You rang it to call boats home.','You’ll want a stronger arm before I tell you the rest. Find a pike.','They turn twice. Watch for the second arrow.']},
   {goal:'Beat the Tollkeeper',hint:'Cast at the huge shadow. When the bell rings, let go',fish:TOLL,need:1,boss:TOLL,
    say:['Listen. Under the water. That’s our bell.','It took it the night the boat went out. Cast right at the shadow.','When it rings, let go of everything. Then take it back.']}],
  end:['You got it. Oh, you got it. Hang it up, would you?','I haven’t heard that bell in… I don’t know how long.']},

 {title:'Weather',
  open:'The wind has been trying the shutters since noon. The forecast on the other station says clear skies.',
  past:'You rode out the worst storm on the lake, and something old came up to look at you.',
  close:'The rain stops as your foot touches the dock. In the bottom of the boat is a glove that isn’t yours.',
  beats:[
   {goal:'Land a channel catfish',hint:key1('Press 1 and keep the mouse low. Pump with short lifts','SPEED slow, slider at the bottom. Pump with short lifts'),fish:5,need:1,
    say:['The bell carries. I heard it all day.','Catfish first. Slow, deep, rod low. Short lifts, not one long one.']},
   {goal:'Land the sturgeon in the storm',hint:'Any lure works. Let go when thunder is coming',fish:STURGEON,need:1,odds:.75,storm:true,
    say:['Here it comes. It was weather like this, the last time.','I remember the rain going sideways. I remember… no. Somebody told me that.','Keep the lantern lit. If it goes out, you light it again, you hear me?']}],
  end:['Still there? Good. Good.','I kept counting your light. One. Still one.']},

 {title:'Grandmother Coil',
  open:'Forty feet of mooring rope are missing from the dock. The end that is left has been tied, very neatly, in a bow.',
  past:'Grandmother Coil had the mooring rope. You unwound her, and brought it home.',
  close:'You coil the rope by the bell. It is dry. It has never been dry.',
  beats:[
   {goal:'Land a walleye',hint:key1('Press 1 or 2. Three short lifts, pausing between. Hook the second pull','SPEED slow. Three short lifts, pausing between. Hook the second pull'),fish:6,need:1,
    say:['Can I ask you something? What colour is the left cabin’s door?','Never mind. Walleye tonight. It taps before it bites. Wait for the second pull.']},
   {goal:'Land an eel while both cabins are dark',hint:'Any lure works. Let the line unwind when it twists',fish:EEL,need:1,hold:[240.2,251],odds:.8,
    say:['Four o’clock. They all go out.','Practise on an eel. It twists the line. Let it unwind.','Its grandmother does the same, only she means it.']},
   {goal:'Beat Grandmother Coil',hint:'Cast at the shadow. Steer against the twist',fish:COIL,need:1,boss:COIL,
    say:['There she is. A boat that isn’t tied to anything just goes on drifting.','She has the rope. Steer against her.']}],
  end:['Bell. Rope. There was a third thing.','It was blue. No. The door. The door is blue. How do I know that?']},

 {title:'The Other Boat',
  open:'The left cabin’s door is blue, under the dirt. You checked.',
  past:'At 3:33 the other boat crossed. The radio voice was coming from it. Her name is Ruth, and she is R.',
  close:'On the underside of your seat, cut with a knife: RUTH. The boat was always hers. So is the lantern.',
  beats:[
   {goal:'Land two fish while you wait',hint:'Anything will do',need:2,
    say:['You’re quiet tonight.','If you find any of those bottles, read them to me? I like the handwriting.']},
   {goal:'Keep the lantern lit at 3:33',hint:'Watch the far water',hold:[212.7,219.2],start:()=>{if(sky.out>0)relight()},
    done:()=>clockMin()>=216.5&&clockMin()<222&&sky.out<=0,after:'boat',
    say:['3:33. Don’t row toward it. Just… keep your light where I can see it.','There’s a boat out there. Someone’s in it. She’s holding a radio.','She’s saying everything I’m saying.']},
   {goal:'Land one more. She’s watching',hint:'Let her see your light',need:1,
    say:['That’s me. Isn’t it.','Ruth. I’m Ruth. I wrote those notes.','Fish a while longer. It’s nice, seeing it from out here.']}],
  end:['I’ve been trying to row home since autumn. I keep ending up at the gate.','I had a lantern. Something came up and it was just… dark.']},

 {title:'What Took the Light',
  open:'There is a pocket watch on the seat. It stopped at 4:44. It is still warm.',
  past:'At 4:44 you sat in the dark, as she had. Then you made the Lantern Eater give her light back.',
  close:'You set her flame in the window of the left cabin. From the water it must look very small. It must look like a star.',
  beats:[
   {goal:'Land a muskellunge',hint:key1('Press 3, hold, and sweep the mouse high and low. Then trace the eight','SPEED fast, hold REEL, sweep the slider up and down. Then trace the eight'),fish:7,need:1,
    say:['One more lesson, and it’s the last I have.','Musky follow you home and circle the boat. So do I, apparently.','Keep the figure eight going. Don’t stop because it’s close.']},
   {goal:'Put out the lantern at 4:44 and land what comes',hint:key1('Press L, then use any lure','Tap the lantern to put it out, then use any lure'),fish:KOI,need:1,hold:[284.05,284.95],
    say:['4:44. That’s when mine went out.','I need you to put yours out. Only for a minute. I’ll stay on the line.','It’s all right. There’s something kind down there too.']},
   {goal:'Beat the Lantern Eater',hint:key1('Cast at the shadow. Press L to blind it','Cast at the shadow. Tap LIGHT to blind it'),fish:EATER,need:1,boss:EATER,start:()=>{if(sky.out>0)relight()},
    say:['Light it. Now. It’s coming up under you.','It will swallow your light. Bring it back and it can’t see.','Don’t be scared of the dark part. I did the dark part already.']}],
  end:['It’s lit. I can see the cabin. I can see my cabin.','Come out one more time tomorrow. Please. Stay till dawn.']},

 {title:'Stay Till Dawn',
  open:'Bell, rope, light. You check each one twice. The radio hums on the seat beside you, and neither of you says much.',
  past:'You rang the bell, kept the light, and stayed till dawn. Ruth came home.',
  close:'',
  beats:[
   {goal:'Land one last fish with her. Any fish',hint:'It doesn’t matter which',need:1,
    say:['Hello, you.','No lesson tonight. Catch whatever you like. Tell me what it is.','The fish were never the point. I wrote that. I was right, too.']},
   {goal:'Keep the lantern lit. She’s rowing',hint:'Follow the light on the far water',hold:[212.7,226],start:()=>{if(sky.out>0)relight();sky.severe=false;sky.target=0;sky.next=600;homeBoat=.001},
    done:()=>homeBoat>=1&&sky.out<=0,
    say:['3:33. I’m turning her round.','There’s the bell. Keep it ringing. I can steer by that.','There’s the gate. I always went through it. Not this time.','I can feel the rope.']},
   {goal:'Stay till dawn',hint:'Nothing left to do. Watch the sky',hold:[298.5,400],start:()=>{sky.severe=false;sky.target=0;sky.next=600;homeBoat=1},done:()=>dawn()>.45,
    say:['Look at that. I’d forgotten it comes up over the right-hand cabin.','Don’t say anything for a minute.','…','Put the kettle on, would you? I’ll be right behind you.']}],
  end:[]}]
const endCard='<p>That was the story of Last Cast.</p><p>The lake stays open. Nights go on, with new requests, every fish and every shadow you have met.</p><p><b>+1000 coins and Ruth’s lantern glass.</b></p><p><i>Thank you for staying till dawn.</i></p>'

// Progress is saved as chapter, beat and count.
function storyData(){if(!data.story||!(data.story.ch>=0))data.story={ch:0,b:0,n:0,off:false}}
storyData();nightData()
let homeBoat=0,radio=null,radioQueue=[],begun='',fadeT=0,fadeTo=null,turnIn=false,asked=false,shownBoss=''
function storyOn(){return !data.story.off&&data.story.ch<chapters.length}
function beat(){return storyOn()?chapters[data.story.ch].beats[data.story.b]||null:null}
function storyWants(f){const b=beat();return !!b&&b.fish===f}
// The lake helps with fish that are otherwise a matter of luck.
function storyFish(f){
 const b=beat()
 if(!b||!b.odds||f===LANTERN||f===b.fish)return f
 if(b.hold&&!blackout()||b.storm&&!sky.severe)return f
 return fx()<b.odds?b.fish:f
}
function storyTitle(){
 if(storyOn()&&data.story.ch===0&&data.story.b===0&&data.story.n===0){playScene(scenes.prologue());return}
 if(storyOn()&&data.story.b===0&&data.story.n===0)say('NIGHT '+data.night+'  /  '+chapters[data.story.ch].title.toUpperCase(),2)}
function hear(lines){radioQueue.push(...lines)}
function storyCatch(extras){
 const b=beat()
 if(!b||!b.need||b.fish!==undefined&&b.fish!==fish)return
 data.story.n++
 if(data.story.n>=b.need){extras.unshift('STORY · '+b.goal.toUpperCase());beatDone()}
 save()
}
function beatDone(){
 const s=data.story,ch=chapters[s.ch]
 s.b++;s.n=0;radio=null;radioQueue=[];chord(392,494,587)
 if(s.b>=ch.beats.length){hear(ch.end);turnIn=true}
 save()
}
function clockTo(min){fadeT=1.6;fadeTo=min}
function storyStep(dt){
 if(fadeT>0){
  const was=fadeT;fadeT-=dt
  if(was>.8&&fadeT<=.8&&fadeTo!==null){time=(fadeTo-102)*12;sky.night=Math.max(sky.night,Math.min(1500,time));fadeTo=null;trail=[];ghost.gone=ghost.rang=false}
 }
 if(homeBoat>0&&homeBoat<1)homeBoat=Math.min(1,homeBoat+dt/32)
 radioStep(dt)
 if(!storyOn())return
 const s=data.story,b=beat(),quiet=state==='ready'&&!radio&&!radioQueue.length
 // The big shadows wait for their chapter.
 if(!b||!b.boss)shadow.next=Math.max(shadow.next,60)
 if(!b){
  if(!turnIn&&!asked)turnIn=true
  if(turnIn&&quiet&&age>1.2&&!panel.open){turnIn=false;dawnShown=true;if(s.ch===chapters.length-1)playScene(scenes.ending(),storyEnding);else{asked=true;playScene(scenes.close[s.ch](),endNight)}}
  return
 }
 const id=s.ch+'/'+s.b
 if(begun!==id){
  if(state!=='ready'||age<.5||fadeT>0)return
  // A shape in the deep is shown before its fight.
  if(b.boss&&shownBoss!==id){shownBoss=id;playScene(scenes[b.boss]());return}
  begun=id
  if(b.start)b.start()
  hear(b.say)
 }
 if(state==='ready'&&fadeT<=0){
  if(b.hold&&(clockMin()<b.hold[0]||clockMin()>=b.hold[1]))clockTo(b.hold[0])
  if(b.storm&&!sky.severe)severeStorm()
  if(b.boss&&shadow.fish<0&&!radio&&(shadow.next>6||shadow.again!==b.boss)){shadow.again=b.boss;shadow.next=Math.min(shadow.next,4)}
 }
 if(b.done&&!radioQueue.length&&fadeT<=0&&b.done()&&calm()){beatDone();if(b.after)playScene(scenes[b.after]())}
}
// The radio speaks while nothing on the line needs watching.
function radioStep(dt){
 if(!radio&&radioQueue.length&&(calm()||state==='charge')){radio={text:radioQueue.shift(),t:0};radio.life=2.2+radio.text.length*.058;hiss(3000,.03,.25);tone(640,600,.05,.025)}
 if(radio&&(calm()||state==='charge'||radio.t<.4)&&(radio.t+=dt)>radio.life){radio=null}
}
function storyEnding(){
 egg('story')
 if(!data.owned.includes('ruth')){data.coins+=1000;data.owned.push('ruth');data.lamp='ruth';save()}
 modal('The End',endCard,[['Begin another night',()=>{homeBoat=0;nextNight()}]])
}
// For nights.js: what the night's cards say while the story runs.
function chapterClosed(){return storyOn()&&!beat()}
function storyTurn(){
 // Called as a new night starts. A finished chapter gives way to the next.
 begun='';turnIn=asked=false;radio=null;radioQueue=[]
 if(storyOn()&&!beat()){data.story.ch++;data.story.b=data.story.n=0}
}
function storyCard(){
 if(!storyOn())return ''
 const s=data.story,ch=chapters[s.ch],b=beat()
 return '<h3>Story · '+(s.ch+1)+' of '+chapters.length+' · '+ch.title+'</h3><p>'+(b?'<b>'+b.goal+(b.need>1?' · '+s.n+'/'+b.need:'')+'.</b><br>'+hintOf(b)+'.':'Nothing more tonight. Row home when you are ready.')+'</p>'
}
function hintOf(b){return typeof b.hint==='function'?b.hint():b.hint}
function storyJournal(){
 const n=Math.min(data.story.ch,chapters.length)
 return n?'<h3>The story so far</h3>'+chapters.slice(0,n).map((ch,i)=>'<div class="row"><div>'+(i+1)+' · '+ch.title+'<small>'+ch.past+'</small></div></div>').join(''):''
}
function storyToggle(){
 if(data.story.ch>=chapters.length)return ['Replay story',()=>{data.story={ch:0,b:0,n:0,off:false};storyTurn();save();closePanel();storyTitle()}]
 return [data.story.off?'Follow the story':'Just fish',()=>{data.story.off=!data.story.off;begun='';radio=null;radioQueue=[];save();closePanel()}]
}

// Words on the lake: the radio line, or the goal when nobody is talking.
function storyLines(text,width){
 const out=[];let row=''
 for(const word of text.split(' ')){const next=row?row+' '+word:word;if(row&&c.measureText(next).width>width){out.push(row);row=word}else row=next}
 return out.concat(row)
}
function storyDraw(){
 if(fadeT>0){c.save();c.globalAlpha=clamp(1-Math.abs(fadeT-.8)/.6);c.fillStyle='#010a12';c.fillRect(-40,-40,W+80,H+80);c.restore()}
 if(state==='title'||!(calm()||state==='charge'))return
 const b=beat()
 if(!radio&&!b)return
 // Below the buttons on a phone, beside the clock on a computer.
 const top=phone?Math.max(112,56/view.k):22,size=phone?Math.max(25,Math.min(38,13.5/view.k)):24,width=phone?1080:610,mid=phone?836:950
 c.save();c.textAlign='center';c.textBaseline='alphabetic';c.letterSpacing='0px'
 c.font='bold '+size+'px Consolas,Menlo,monospace'
 const rows=radio?storyLines(radio.text,width).map(s=>[s,'#e9f3ea',size]):storyLines('◆ '+b.goal+(b.need>1?' · '+data.story.n+'/'+b.need:''),width).map(s=>[s,gold,size])
 if(!radio){const small=Math.round(size*.82);c.font='bold '+small+'px Consolas,Menlo,monospace';rows.push(...storyLines(hintOf(b),width).map(s=>[s,ice,small]))}
 let wide=0
 for(const [s,,z] of rows){c.font='bold '+z+'px Consolas,Menlo,monospace';wide=Math.max(wide,c.measureText(s).width)}
 const high=rows.length*size*1.3+20,x0=mid-wide/2-26
 c.globalAlpha=radio?clamp(Math.min(radio.t/.25,(radio.life-radio.t)/.4)):.92
 c.fillStyle='#03131dcc';c.fillRect(x0,top,wide+52,high)
 c.fillStyle=radio?'#8bdbd6':gold;c.fillRect(x0,top,4,high)
 rows.forEach(([s,col,z],i)=>{c.font='bold '+z+'px Consolas,Menlo,monospace';c.fillStyle=col;c.fillText(s,mid,top+size*1.3*(i+.82)+8)})
 c.restore()
}
// The other boat coming home: a lantern, a hull and its reflection.
function homeDraw(){
 if(!(homeBoat>0))return
 const k=homeBoat,u=1180-k*560,v=178+k*k*62,z=.5+k*.75
 c.save();c.translate(u,v+sin(time*1.3)*2*z);c.scale(z,z)
 c.globalAlpha=.9*Math.min(1,k*8)
 c.fillStyle='#0a141a';c.beginPath();c.moveTo(-34,-6);c.quadraticCurveTo(0,10,34,-8);c.lineTo(26,4);c.quadraticCurveTo(0,12,-26,4);c.fill()
 c.beginPath();c.ellipse(4,-14,6,10,-.1,0,PI*2);c.fill();c.beginPath();c.arc(3,-27,5,0,PI*2);c.fill()
 const s=Math.sin(time*1.6);c.strokeStyle='#0a141a';c.lineWidth=2;c.beginPath();c.moveTo(2,-12);c.lineTo(16+s*8,6);c.stroke()
 c.globalCompositeOperation='lighter';glow(-22,-14,30,'#ffac45aa');c.fillStyle='#ffe6b0';c.fillRect(-24,-17,4,6)
 for(let i=0;i<6;i++){c.globalAlpha=.4*(1-i/6);c.fillStyle='#ff9a3a';c.fillRect(-28+sin(time*2+i)*4,8+i*6,12,2)}
 c.restore()
}

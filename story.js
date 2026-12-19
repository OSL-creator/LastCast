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
  end:[],final:'ending'}]
const endCard='<p>That was Ruth’s story. Yours has more nights in it.</p><p>The lake stays open, with every fish and every shadow you have met. And tomorrow there is a new light on the water.</p><p><b>+1000 coins and Ruth’s lantern glass.</b></p><p><i>Thank you for staying till dawn.</i></p>'

// Part two. There is somebody new on the lake, and this time the lantern is yours.
const P=text=>({who:'PIP',text}),R=text=>({who:'RUTH',text})
const said=id=>data.story.said&&data.story.said[id]
const endCard2='<p>That was the story of Last Cast.</p><p>Nights go on. From now on there are always a few other lanterns out there with you.</p><p><b>+1500 coins and the First light lantern glass.</b></p><p><i>Thank you for keeping the light on.</i></p>'
chapters.push(
 {title:'Somebody New',open:' ',past:'A stranger called Pip was rowing in circles in the reeds. You showed them how to cast.',
  beats:[
   {goal:'Row to the reed bed',hint:key1('Press N, then ROW','Tap the list button, then ROW'),done:()=>water()==='reeds',
    say:[P('…hello? Is this thing on?'),P('I bought this boat yesterday. I think it only turns left.'),R('Oh, that takes me back. Go and fetch them, would you? I’ll do the toast.')]},
   {goal:'Land a tench',hint:'Slow or still lure. When it digs for the weed, keep reeling',fish:21,need:1,water:'reeds',odds:.8,
    say:[P('You came! Are you the lake? No. Sorry. I’m nervous.'),P('Show me one. I’ll watch your hands.')]},
   {goal:'Answer Pip',hint:'Pip wants to know something',say:[P('Can I ask you something?')],
    ask:{id:'scared',q:'How do you sit out here at night and not be scared?',a:[['Keep the lantern lit',[P('Lantern. Lit. I’m writing that down.')]],['You are. You stay anyway',[P('Oh. …That’s better than what I had.')]]]}},
   {goal:'Land a fish from a gold cast',hint:key1('Let go as the marker crosses the gold ring','Let go of CAST as the marker crosses the ring'),need:1,only:()=>accurate,
    say:[P('Do the throw again, but slowly.'),P('…Slower than that.')]}],
  end:[P('I got one! I GOT one! It’s a stick. It’s MY stick.'),R('Bring them in. The kettle’s on.')]},

 {title:'The Old Gentleman',open:' ',past:'Something in the reeds had eaten Pip’s oar. You got it back, after some discussion.',
  beats:[
   {goal:'Land fish at the reed bed',hint:'Anything will do. Make some noise',need:3,water:'reeds',
    say:[P('Something ate my oar. It looked me in the eye and ate my oar.'),R('That’ll be the old gentleman. He was in those reeds before I was.'),R('Catch a few by the lilies. He’ll come to see who’s making the noise.')]},
   {goal:'Land the snapping turtle',hint:key1('Any lure. Every time he pulls, shake the mouse','Any lure. Every time he pulls, shake your thumb'),fish:23,need:1,water:'reeds',odds:.85,
    say:[P('That’s him. THAT’S HIM. He’s got my oar!')]},
   {goal:'Answer Pip',hint:'Pip has a question about the turtle',say:[P('He’s so cross. I love him.')],
    ask:{id:'turtle',q:'Do we get to keep him?',a:[['He keeps us',[P('That’s so wise. I’m going to say it to everyone.')]],['Give him the oar',[P('Really? …Look at his face. Look how happy he is.')]]]}},
   {goal:'Land one more, for the old gentleman’s supper',hint:'Any fish, anywhere',need:1,
    say:[R('He’ll want paying. One fish. It doesn’t have to be a good one.')]}],
  end:[R('He bit me once. Now we send each other cards.')]},

 {title:'Past the Buoy',open:' ',past:'Pip rowed out too far, and the thing in the deep found their lantern. You were the light they steered by.',
  beats:[
   {goal:'Row to the drop-off',hint:key1('Press N, then ROW','Tap the list button, then ROW'),done:()=>water()==='drop',
    say:[R('Pip’s gone out past the buoy. I told them about the big trout.'),R('I should have told them about the rest.'),P('Hi! It’s really deep here. Can anyone else hear a bell?')]},
   {goal:'Land a lake trout',hint:'Steady or fast lure. Keep the rod in the gold band',fish:22,need:1,water:'drop',odds:.8,
    say:[P('Something’s been swimming under me for about a minute. It’s still going.'),R('Stay near them. Fish, if it keeps your hands busy. Fish calmly.')]},
   {goal:'Beat the Lantern Eater',hint:key1('Cast at the shadow. When it goes dark, press L, then reel','Cast at the shadow. When it goes dark, tap LIGHT, then reel'),fish:EATER,need:1,boss:EATER,scene:'eater2',
    say:[P('My lantern’s gone. My lantern’s gone. My lantern’s gone.'),R('It’s under them. Cast at it. Let it have a look at yours instead.')]},
   {goal:'Keep the lantern lit. Pip is rowing to you',hint:'Watch the far water',start:()=>{if(sky.out>0)relight();homeBoat=.001},done:()=>homeBoat>=1&&sky.out<=0,
    say:[R('Pip. Listen. Look for the light. There’s always one.'),P('I see it. I see you.'),P('I’m only turning left, but I’m coming.')]}],
  end:()=>[P(said('scared')===1?'I was scared. I stayed anyway. Like you said.':'I just kept looking for the lantern. Like you said.'),R('Home, the pair of you. Now, please.')]},

 {title:'Every Light on the Lake',open:' ',past:'Pip told three people, and they told everyone. The whole lake lit up.',final:'ending2',
  beats:[
   {goal:'Land a fish at the reed bed',hint:'Any fish',need:1,water:'reeds',
    say:[P('It’s tonight! I told three people. They told everyone.'),R('One fish from each water. That’s how we used to open the season. Reeds first.')]},
   {goal:'Land a fish at the drop-off',hint:'Any fish',need:1,water:'drop',
    say:[P('There’s six of them! Six boats! One of them’s a bathtub!'),R('That’ll be Harold.')]},
   {goal:'Land a fish in open water',hint:'Any fish',need:1,water:'open',
    say:[R('Look at them all. I haven’t seen it like this since…'),R('No. I’ve never seen it like this.')]},
   {goal:'Stay till dawn, with everyone',hint:'Nothing left to do. Look at the lights',hold:[297.5,400],start:()=>{sky.severe=false;sky.target=0;sky.next=600},done:()=>dawn()>.45,
    say:()=>[P('Does everybody have to go home when it gets light?'),R('Everybody does. That’s what makes it a visit.'),P(said('turtle')===0?'“He keeps us.” I told everyone you said it.':'I brought the old gentleman some toast. He ate the plate.')]}],
  end:[]})

// The other lanterns out on the water: Pip's, and in the end everyone's.
function pipOut(){
 if(scene)return !!scene.shots[scene.i].pip
 const s=data.story
 return storyOn()&&s.ch>=8&&!(s.ch===10&&s.b>=2)
}
function lightCount(){
 if(scene)return scene.shots[scene.i].lights||0
 const s=data.story
 return s.ch===11?s.off?0:[2,7,18,40,40][s.b]:s.ch>11?7+data.night%6:0
}
function lanternBoat(u,v,z,warm){
 c.save();c.translate(u,v+Math.sin(time*1.1+u)*1.2*z);c.scale(z,z)
 c.fillStyle='#08131a';c.beginPath();c.moveTo(-26,-4);c.quadraticCurveTo(0,9,26,-5);c.lineTo(19,4);c.quadraticCurveTo(0,10,-19,4);c.fill()
 c.beginPath();c.ellipse(4,-11,5,8,0,0,PI*2);c.fill();c.beginPath();c.arc(4,-21,4,0,PI*2);c.fill()
 c.globalCompositeOperation='lighter';glow(-16,-11,26,warm+'aa');c.fillStyle='#fff0cc';c.fillRect(-18,-14,4,6)
 for(let i=0;i<5;i++){c.globalAlpha=.4*(1-i/5);c.fillStyle=warm;c.fillRect(-21+Math.sin(time*2+i+u)*3,7+i*6,10,2)}
 c.restore()
}
function lightsDraw(){
 const n=lightCount(),warms=['#ffac45','#ffc46a','#ff8f5a','#ffd9a0','#a9e0ff']
 for(let i=0;i<n;i++)lanternBoat(690+hash(i,101)*940,168+hash(i,102)*66,.34+hash(i,102)*.5,warms[i%5])
 if(!pipOut())return
 // Pip only turns left.
 const turns=scene||data.story.ch===8&&data.story.b<2,a=-time*.5
 lanternBoat(1190+(turns?Math.cos(a)*46:0),250+(turns?Math.sin(a)*9:0),.95,'#f09a6a')
}

// Progress is saved as chapter, beat and count.
function storyData(){if(!data.story||!(data.story.ch>=0))data.story={ch:0,b:0,n:0,off:false}}
storyData();nightData()
let fadeDo=null,askWait=0,homeBoat=0,radio=null,radioQueue=[],begun='',fadeT=0,fadeTo=null,turnIn=false,asked=false,shownBoss=''
function storyOn(){return !data.story.off&&data.story.ch<chapters.length}
function beat(){return storyOn()?chapters[data.story.ch].beats[data.story.b]||null:null}
function storyWants(f){const b=beat();return !!b&&b.fish===f}
function chapterCount(){const n=data.story.ch;return n<8?(n+1)+' of 8':n-7+' of '+(chapters.length-8)+', part two'}
function openScene(){const n=data.story.ch;return n<8?scenes.open[n]:scenes.open2[n-8]}
function closeScene(){const n=data.story.ch;return n<8?scenes.close[n]:scenes.close2[n-8]}
// The lake helps with fish that are otherwise a matter of luck.
function storyFish(f){
 const b=beat()
 if(!b||!b.odds||f===LANTERN||f===b.fish)return f
 if(b.water&&water()!==b.water)return f
 if(b.hold&&!blackout()||b.storm&&!sky.severe)return f
 return fx()<b.odds?b.fish:f
}
function storyTitle(){
 if(storyOn()&&data.story.ch===0&&data.story.b===0&&data.story.n===0){playScene(scenes.prologue());return}
 if(storyOn()&&data.story.b===0&&data.story.n===0)say('NIGHT '+data.night+'  /  '+chapters[data.story.ch].title.toUpperCase(),2)}
function hear(lines){radioQueue.push(...lines)}
function storyCatch(extras){
 const b=beat()
 if(!b||!b.need||b.fish!==undefined&&b.fish!==fish||b.water&&b.water!==water()||b.only&&!b.only())return
 data.story.n++
 if(data.story.n>=b.need){extras.unshift('STORY · '+b.goal.toUpperCase());beatDone()}
 save()
}
function beatDone(){
 const s=data.story,ch=chapters[s.ch]
 s.b++;s.n=0;radio=null;radioQueue=[];chord(392,494,587)
 if(s.b>=ch.beats.length){hear(typeof ch.end==='function'?ch.end():ch.end);turnIn=true}
 save()
}
function clockTo(min){fadeT=1.6;fadeTo=min}
function storyStep(dt){
 if(fadeT>0){
  const was=fadeT;fadeT-=dt
  if(was>.8&&fadeT<=.8&&fadeDo){const go=fadeDo;fadeDo=null;go()}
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
  if(turnIn&&quiet&&age>1.2&&!panel.open){turnIn=false;dawnShown=true;if(chapters[s.ch].final)playScene(scenes[chapters[s.ch].final](),()=>storyEnding(s.ch));else{asked=true;playScene(closeScene()(),endNight)}}
  return
 }
 const id=s.ch+'/'+s.b
 if(begun!==id){
  if(state!=='ready'||age<.5||fadeT>0)return
  // A shape in the deep is shown before its fight.
  if(b.boss&&shownBoss!==id){shownBoss=id;playScene(scenes[b.scene||b.boss]());return}
  begun=id
  if(b.start)b.start()
  hear(typeof b.say==='function'?b.say():b.say)
 }
 if(state==='ready'&&fadeT<=0){
  if(b.hold&&(clockMin()<b.hold[0]||clockMin()>=b.hold[1]))clockTo(b.hold[0])
  if(b.storm&&!sky.severe)severeStorm()
  if(b.boss&&shadow.fish<0&&!radio&&(shadow.next>6||shadow.again!==b.boss)){shadow.again=b.boss;shadow.next=Math.min(shadow.next,4)}
 }
 if(b.ask&&quiet&&!panel.open&&fadeT<=0&&age>.4&&(askWait-=dt)<=0){askWait=6;answerCard(b)}
 if(b.done&&!radioQueue.length&&fadeT<=0&&b.done()&&calm()){beatDone();if(b.after)playScene(scenes[b.after]())}
}
// The radio speaks while nothing on the line needs watching.
function radioStep(dt){
 if(!radio&&radioQueue.length&&(calm()||state==='charge')){const l=radioQueue.shift();radio={...(l.text?l:{text:l}),t:0};radio.life=2.2+radio.text.length*.058;hiss(3000,.03,.25);tone(640,600,.05,.025)}
 if(radio&&(calm()||state==='charge'||radio.t<.4)&&(radio.t+=dt)>radio.life){radio=null}
}
function storyEnding(ch){
 const two=ch>8,glass=two?'dawn':'ruth'
 egg(two?'story2':'story')
 if(!data.owned.includes(glass)){data.coins+=two?1500:1000;data.owned.push(glass);data.lamp=glass;save()}
 modal('The End',two?endCard2:endCard,[['Begin another night',()=>{homeBoat=0;nextNight()}]])
}
// For nights.js: what the night's cards say while the story runs.
function chapterClosed(){return storyOn()&&!beat()}
function storyTurn(){
 // Called as a new night starts. A finished chapter gives way to the next.
 begun=shownBoss='';turnIn=asked=false;radio=null;radioQueue=[];homeBoat=0;askWait=0
 if(storyOn()&&!beat()){data.story.ch++;data.story.b=data.story.n=0}
}
function storyCard(){
 if(!storyOn())return ''
 const s=data.story,ch=chapters[s.ch],b=beat()
 return '<h3>Story · '+chapterCount()+' · '+ch.title+'</h3><p>'+(b?'<b>'+b.goal+(b.need>1?' · '+s.n+'/'+b.need:'')+'.</b><br>'+hintOf(b)+'.':'Nothing more tonight. Row home when you are ready.')+'</p>'
}
function hintOf(b){
 if(b.water&&water()!==b.water)return (phone?'Tap the list button':'Press N')+' and row to '+waters[b.water][0].toLowerCase()
 return typeof b.hint==='function'?b.hint():b.hint
}
// Somebody asks, and you say something back. What you say is remembered.
function answerCard(b){
 modal('Pip asks','<p><i>“'+b.ask.q+'”</i></p>',b.ask.a.map(([words,reply],i)=>[words,()=>{
  closePanel();data.story.said={...data.story.said,[b.ask.id]:i};beatDone();hear(reply)
 }]))
}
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
 const rows=radio?storyLines((radio.who?radio.who+' · ':'')+radio.text,width).map(s=>[s,'#e9f3ea',size]):storyLines('◆ '+b.goal+(b.need>1?' · '+data.story.n+'/'+b.need:''),width).map(s=>[s,gold,size])
 if(!radio){const small=Math.round(size*.82);c.font='bold '+small+'px Consolas,Menlo,monospace';rows.push(...storyLines(hintOf(b),width).map(s=>[s,ice,small]))}
 let wide=0
 for(const [s,,z] of rows){c.font='bold '+z+'px Consolas,Menlo,monospace';wide=Math.max(wide,c.measureText(s).width)}
 const high=rows.length*size*1.3+20,x0=mid-wide/2-26
 c.globalAlpha=radio?clamp(Math.min(radio.t/.25,(radio.life-radio.t)/.4)):.92
 c.fillStyle='#03131dcc';c.fillRect(x0,top,wide+52,high)
 c.fillStyle=radio?radio.who==='PIP'?'#f09a6a':'#8bdbd6':gold;c.fillRect(x0,top,4,high)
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

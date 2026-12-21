'use strict'
// The story. I row out every night because the radio only reaches Ruth from the water,
// after dark, and goes back to static at sunrise. Each chapter is one night: a list of
// beats with one goal each, and an hour it has to be done by.
// A plain line is Ruth on the radio. M() is the player thinking.
const key1=(mouse,touch)=>()=>phone?touch:mouse
const M=text=>({who:'ME',text})
const chapters=[
 {title:'Static',start:204,
  past:'Ruth went out in a storm last October to find me, and never came back. Tonight she answered the radio. She didn’t know who I was.',
  late:'It’s getting light. She stopped in the middle of a word, and now it’s only static.',
  beats:[
   {goal:'Catch something, so she can hear I’m all right',hint:key1('Let go as the marker crosses the gold ring','Let go of CAST as the marker crosses the ring'),need:1,
    say:['…hello? Is somebody out there? I can see a lantern.',M('That’s her. That’s Ruth.'),'Whoever you are, you’re holding that rod like a broom. Put a line in. I’ll talk you through it.',M('She doesn’t know it’s me.')]},
   {goal:'Catch a bluegill, the way she taught me',hint:key1('Press 1 for slow, then hold to reel','Set SPEED to slow, then hold REEL'),fish:0,need:1,
    say:['There. You’ve done this before.',M('You taught me. I was five.'),'Try for a bluegill. They like a lure that takes its time, so slow it right down.']},
   {goal:'Catch a rainbow trout and keep her talking',hint:key1('Press 2 for steady, then hold to reel','Set SPEED to steady, then hold REEL'),fish:1,need:1,
    say:['Now a trout. A bit quicker. They chase whatever looks like it’s leaving.',M('If I ask where she is, she goes quiet. So I fish, and she talks.')]},
   {goal:'Get the lantern lit again',hint:key1('Press L or click the lantern','Tap LIGHT'),start:()=>{snuff()},done:()=>sky.out<=0,
    say:['Your light’s gone. Where’s your light?',M('She sounds frightened. Ruth was never frightened.')]}],
  end:['There you are. Don’t do that to me.','It’s late. Go in, whoever you are. Come back tomorrow, if you like.',M('I’ll be back tomorrow.')]},

 {title:'Half Past Two',start:102,
  past:'Her window goes dark at half past two every night. Something in the lake is eating the lights. Ruth lost three things out there: a bell, a rope and a light.',
  late:()=>clockMin()<165?'Half past two. Her window is dark already, and I’m not ready for what comes up with it.':'Her window’s back on. Whatever was down there has fed and gone, and she’s gone quiet with it.',
  beats:[
   {goal:'Catch a largemouth bass before half past two',hint:key1('Flick the mouse, pause, flick again','Tap FLICK, pause, tap it again'),fish:2,need:1,
    say:['You came back. Good. I don’t get much company.',M('Her window’s lit. I leave it on for her. It never lasts past half past two.'),'Bass tonight. Make the lure look hurt. Flick, wait, flick.']},
   {goal:'Catch a mirror carp. Sit still for once',hint:'Cast, then leave the lure completely still',fish:3,need:1,
    say:['Now a carp, and for that you do nothing at all. It’s harder than it sounds.',M('She used to say I fished like I was late for something.')]},
   {goal:'Catch a black crappie while her window is dark',hint:'Any lure works. Keep the line out of the red',fish:CRAPPIE,need:1,hold:[150.2,180],odds:.8,
    say:[M('Half past two. There it goes. I’ve changed the bulb, the fuse and the wire.'),'It isn’t the wiring. Something swims in under the shore and eats the light. That cabin, then the other one, then both.','Small fish come up in the dark behind it. Crappie. Soft mouths, so go gently.']}],
  end:['It came for mine, too. I had a bell to steer by, and a rope, and a light. They went one after another.',M('Bell, rope, light. If I get them back, maybe she can find the way in.')]},

 {title:'The Bell',start:210,
  past:'The Tollkeeper took the dock bell the night Ruth went out. I got it back, and hung it where she can hear it.',
  late:'Sunrise. I could hear the bell under the water all night. Now I can’t hear her or the bell.',
  beats:[
   {goal:'Catch a northern pike, to be ready for the big one',hint:key1('Press 3. Two short bursts, then a sharp flick','SPEED fast. Two short bursts, then FLICK'),fish:4,need:1,
    say:['If I could hear the dock bell I’d know which way was home. It stopped halfway through the storm.',M('I was out here too. I remember it stopping.'),'You want a fight that’ll teach you something? Pike. They turn twice. Watch for the second arrow.']},
   {goal:'Get our bell back from the Tollkeeper',hint:'Cast at the huge shadow. When the bell rings, let go',fish:TOLL,need:1,boss:TOLL,
    say:['Listen. Under the boat. That’s a bell.',M('That’s our bell.'),'When it rings, let go of everything. When it stops, pull.']}],
  end:['Is that…? Hang it up. Hang it up and ring it, would you?',M('That’s one.')]},

 {title:'October',start:210,
  past:'I was the one out in that storm. Ruth took the skiff to find me. I got home. She’s still out there looking.',
  late:'The storm blew itself out, and the sky’s going grey. She’s always clearest in bad weather. I’ve got nothing now.',
  beats:[
   {goal:'Catch a channel catfish before the weather turns',hint:key1('Press 1 and keep the mouse low. Pump with short lifts','SPEED slow, slider at the bottom. Pump with short lifts'),fish:5,need:1,
    say:['I heard the bell all day. I think I’m nearer than I was.',M('Storm coming. She’s always clearest in a storm. That’s why I’m sitting out in one.'),'Catfish, then. Slow and deep, rod low. Short lifts.']},
   {goal:'Stay out in the storm and land the sturgeon',hint:'Any lure works. Let go when thunder is coming',fish:STURGEON,need:1,odds:.75,storm:true,
    say:['It was weather like this. I took the skiff. There was somebody out in it.',M('Me. It was me. I’d stayed out too long.'),'I can’t go in until I’ve found them. You see that, don’t you?']}],
  end:['Still there? Good. I keep counting your light. One. Still one.',M('She’s been looking for me since October. I’m right here.')]},

 {title:'The Rope',start:196,
  past:'Grandmother Coil had the mooring rope from Ruth’s skiff. I brought it home. Ruth is starting to remember.',
  late:()=>clockMin()<255?'Four o’clock already. Every light on the shore is out, and I’m not ready.':clockMin()<290?'The lights are back on. I was too slow, and the eels have gone down.':'Sunrise. The rope’s still down there somewhere, and so is she.',
  beats:[
   {goal:'Catch a walleye before the lights go at four',hint:key1('Press 1 or 2. Three short lifts, pausing between. Hook the second pull','SPEED slow. Three short lifts, pausing between. Hook the second pull'),fish:6,need:1,
    say:['Can I ask you something? Is the door still blue? The left-hand cabin.',M('We painted it together. I was six. I got more on me than on the door.'),'I don’t know why I’d know that. Walleye tonight. It taps first. Wait for the second pull.']},
   {goal:'Catch an eel while both cabins are dark',hint:'Any lure works. Let the line unwind when it twists',fish:EEL,need:1,hold:[240.2,270],odds:.8,
    say:['Four o’clock. It’s been right along the shore now. Both cabins.','The skiff had forty feet of rope on it. Something with a lot of neck untied me.','Practise on an eel. When it twists, let the line unwind.']},
   {goal:'Get the rope back from Grandmother Coil',hint:'Cast at the shadow. Steer against the twist',fish:COIL,need:1,boss:COIL,
    say:[M('There. That isn’t a wave.'),'That’s her. I’ve been drifting ever since. Steer against her.']}],
  end:['You’ve got it? The whole forty feet? …There used to be a child who did my knots for me. Badly.',M('That’s two. And she nearly had my name.')]},

 {title:'3:33',start:156,
  past:'At 3:33 I saw her skiff crossing by the gate. I told her I’d got home. She knows me now.',
  late:()=>clockMin()<214?'3:33. She’s crossing now, and I’m not where I need to be.':clockMin()<290?'My light was out when she went by. She rowed straight past me.':'Sunrise. She was close enough to wave to.',
  beats:[
   {goal:'Catch two fish before 3:33',hint:'Anything will do',need:2,
    say:['You’re quiet tonight.',M('Her old notes talk about a boat that crosses by the gate at 3:33. I think I know whose boat it is.')]},
   {goal:'Keep the lantern lit so she can see me',hint:'Watch the far water',hold:[212.7,222],start:()=>{if(sky.out>0)relight()},
    done:()=>clockMin()>=216.5&&clockMin()<222&&sky.out<=0,after:'boat',
    say:[M('3:33. There. By the gate.'),'There’s a light. Somebody’s there. Hold on! Hold on, I’m coming!']},
   {goal:'Tell her',hint:'She’s listening',say:['I’ve been looking for somebody. A child. They went out in the storm and I can’t… I can’t go in without them.'],
    ask:{id:'found',who:'Ruth',q:'Have you seen a child out here?',a:[['It was me. I got home',['…Minnow?','You got home. You got HOME.','Then what on earth am I still doing out here?']],['You found me, Ruth',['…Minnow? Is that you, under all that coat?','Look at you. You got tall.','Then what on earth am I still doing out here?']]]}},
   {goal:'Catch one more, while she’s watching',hint:'Let her see how good I got',need:1,
    say:[M('Nobody’s called me Minnow since October.'),'Go on, then. Show me what you’ve learned.']}],
  end:['Oh, that was lovely. I’d come in, Minnow, but every time I row for home I end up back at the gate.','It’s the dark. It took my light, and I can’t see the way.',M('Then I’ll get her light back.')]},

 {title:'What Eats the Light',start:222,
  past:'Ruth’s light went out at 4:44. I put mine out to bring the thing up, and made it give hers back.',
  late:()=>clockMin()<290&&!stopped?'4:44. I’m not ready, and it knows I’m not.':'The sun came up in the end. It went down deep, with her light still in it.',
  beats:[
   {goal:'Catch a muskellunge before 4:44',hint:key1('Press 3, hold, and sweep the mouse high and low. Then trace the eight','SPEED fast, hold REEL, sweep the slider up and down. Then trace the eight'),fish:7,need:1,
    say:['Minnow, listen. The thing that’s been eating the lights is the same thing that took mine.','You’ll need to be better than I was. Get a musky. They follow you home and circle the boat.',M('So did she. I just couldn’t see her.')]},
   {goal:'Put my lantern out and catch what comes',hint:key1('Press L, then use any lure','Tap the lantern to put it out, then use any lure'),fish:KOI,need:1,hold:[284.05,300],stop:true,
    say:[M('4:44. Her watch has stopped. So has everything else.'),'That’s when mine went. You’ll have to put yours out, or it won’t come up. I’ll stay on the radio.','It’s all right. Something kind lives down there too.']},
   {goal:'Make the Lantern Eater give her light back',hint:key1('Cast at the shadow. Press L to blind it','Cast at the shadow. Tap LIGHT to blind it'),fish:EATER,need:1,boss:EATER,hold:[284.05,300],stop:true,start:()=>{if(sky.out>0)relight()},
    say:['Now light it! It’s coming up under you!','It’ll swallow the light. Light it again and it can’t see.',M('Bell. Rope. This is the last one.')]}],
  end:['I can see. Minnow, I can see the cabin. You left my window on.',M('Every night.'),'Come out once more tomorrow. I’m going to try for home.']},

 {title:'Stay Till Dawn',start:160,
  past:'I rang the bell, kept the light, and stayed till dawn. Ruth came home.',final:'ending',
  late:()=>clockMin()<214?'3:33. She’s started rowing, and I’m still playing with fish.':'She was nearly in. Then my light went out, and she lost me.',
  beats:[
   {goal:'Catch one more with her. Anything',hint:'It doesn’t matter which',need:1,
    say:['Hello, Minnow.',M('The bell’s up. The rope’s on the dock. Her light’s in the window.'),'No lesson tonight. Just catch something and tell me what it is.']},
   {goal:'Keep my lantern lit. She’s rowing in',hint:'Follow the light on the far water',hold:[212.7,240],start:()=>{if(sky.out>0)relight();sky.severe=false;sky.target=0;sky.next=600;homeBoat=.001},
    done:()=>homeBoat>=1&&sky.out<=0,
    say:['3:33. I’m turning her round.','There’s the bell. Keep it ringing.','There’s the gate. I always ended up going through it. Not this time.','I’ve got the rope, Minnow. I can feel the rope.']},
   {goal:'Stay till dawn',hint:'Nothing left to do. Watch the sky',hold:[298.5,400],start:()=>{sky.severe=false;sky.target=0;sky.next=600;homeBoat=1},done:()=>dawn()>.45,
    say:['Look at that. I’d forgotten it comes up over the right-hand cabin.',M('Every morning since October, this is when I lost her.'),'…still here.','Go and put the kettle on. I’ll be right behind you.']}],
  end:[]}]
const endCard='<p>Ruth is home. She says my casting is a disgrace, and she’s making soup.</p><p>The lake stays open, with every fish and every shadow I’ve met. And tomorrow there’s a new light on the water.</p><p><b>+1000 coins and Ruth’s lantern glass.</b></p><p><i>Thank you for staying till dawn.</i></p>'

// Part two. Ruth is in the kitchen now, and there is somebody new on the lake.
const P=text=>({who:'PIP',text}),R=text=>({who:'RUTH',text})
const said=id=>data.story.said&&data.story.said[id]
const endCard2='<p>That was the story of Last Cast.</p><p>Nights go on. From now on there are always a few other lanterns out there with me.</p><p><b>+1500 coins and the First light lantern glass.</b></p><p><i>Thank you for keeping the light on.</i></p>'
chapters.push(
 {title:'Somebody New',start:200,past:'A stranger called Pip was rowing in circles in the reeds. I showed them how to cast.',
  late:'Daylight. Pip has run aground, very gently, and gone to sleep. We’ll try again tonight.',
  beats:[
   {goal:'Row over to the reed bed',hint:key1('Press N, then ROW','Tap the list button, then ROW'),done:()=>water()==='reeds',
    say:[M('Ruth’s asleep in her chair. I don’t have to be out here any more. I came anyway.'),P('…hello? Is this thing on? I bought this boat yesterday. I think it only turns left.'),R('I’m awake. Go and fetch them, Minnow. I’ll do the toast.')]},
   {goal:'Catch a tench, so Pip can see how it’s done',hint:'Slow or still lure. When it digs for the weed, keep reeling',fish:21,need:1,water:'reeds',odds:.8,
    say:[P('You came! Are you the lake? No. Sorry. I’m nervous.'),P('Show me one. I’ll watch your hands.')]},
   {goal:'Answer Pip',hint:'Pip wants to know something',say:[P('Can I ask you something?')],
    ask:{id:'scared',q:'How do you sit out here at night and not be scared?',a:[['Keep the lantern lit',[P('Lantern. Lit. I’m writing that down.')]],['I am. I stay anyway',[P('Oh. …That’s better than what I had.')]]]}},
   {goal:'Show Pip a perfect cast, and land it',hint:key1('Let go as the marker crosses the gold ring','Let go of CAST as the marker crosses the ring'),need:1,only:()=>accurate,
    say:[P('Do the throw again, but slowly.'),P('…Slower than that.'),M('Somebody sat through this with me once.')]}],
  end:[P('I got one! I GOT one! It’s a stick. It’s MY stick.'),R('Bring them in. The kettle’s on.')]},

 {title:'The Old Gentleman',start:190,past:'Something in the reeds had eaten Pip’s oar. I got it back, after some discussion.',
  late:'It’s light, and he’s still down there with the oar. I could swear he’s smiling.',
  beats:[
   {goal:'Catch a few at the reed bed and make some noise',hint:'Anything will do',need:3,water:'reeds',
    say:[P('Something ate my oar. It looked me in the eye and ate my oar.'),R('That’ll be the old gentleman. He was in those reeds before I was. Catch a few by the lilies and he’ll come to see who’s making the noise.')]},
   {goal:'Get the oar back from the snapping turtle',hint:key1('Any lure. Every time he pulls, shake the mouse','Any lure. Every time he pulls, shake your thumb'),fish:23,need:1,water:'reeds',odds:.85,
    say:[P('That’s him. THAT’S HIM. He’s got my oar!')]},
   {goal:'Answer Pip',hint:'Pip has a question about the turtle',say:[P('He’s so cross. I love him.')],
    ask:{id:'turtle',q:'Do we get to keep him?',a:[['He keeps us',[P('That’s so wise. I’m going to say it to everyone.')]],['Give him the oar',[P('Really? …Look at his face. Look how happy he is.')]]]}},
   {goal:'Catch the old gentleman his supper',hint:'Any fish, anywhere',need:1,
    say:[R('He’ll want paying. One fish. It doesn’t have to be a good one.')]}],
  end:[R('He bit me once. Now we send each other cards.')]},

 {title:'Past the Buoy',start:200,past:'Pip rowed out too far, and the Lantern Eater found their light. I was the one they steered by.',
  late:'Sunrise. A fishing boat brought Pip in, cold and cross and all right. It shouldn’t have been luck.',
  beats:[
   {goal:'Row out to the drop-off after Pip',hint:key1('Press N, then ROW','Tap the list button, then ROW'),done:()=>water()==='drop',
    say:[R('Pip’s gone out past the buoy. I told them about the big trout. I should have told them about the rest.'),M('Out too far, at night, with weather about. I know how this one goes.'),P('Hi! It’s really deep here. Can anyone else hear a bell?')]},
   {goal:'Catch a lake trout and keep Pip calm',hint:'Steady or fast lure. Keep the rod in the gold band',fish:22,need:1,water:'drop',odds:.8,
    say:[P('Something’s been swimming under me for about a minute. It’s still going.'),R('Stay near them, Minnow. Fish, if it keeps your hands busy. Fish calmly.')]},
   {goal:'Get the Lantern Eater off Pip',hint:key1('Cast at the shadow. When it goes dark, press L, then reel','Cast at the shadow. When it goes dark, tap LIGHT, then reel'),fish:EATER,need:1,boss:EATER,scene:'eater2',
    say:[P('My lantern’s gone. My lantern’s gone. My lantern’s gone.'),M('Not this time. Not anybody else.'),R('It’s under them. Let it have a look at your light instead.')]},
   {goal:'Keep my lantern lit. Pip is rowing to me',hint:'Watch the far water',start:()=>{if(sky.out>0)relight();homeBoat=.001},done:()=>homeBoat>=1&&sky.out<=0,
    say:[R('Pip. Listen. Look for the light. There’s always one.'),P('I see it. I see you.'),P('I’m only turning left, but I’m coming.')]}],
  end:()=>[P(said('scared')===1?'I was scared. I stayed anyway. Like you said.':'I just kept looking for the lantern. Like you said.'),R('Home, the pair of you. Now, please.')]},

 {title:'Every Light on the Lake',start:200,past:'Pip told three people, and they told everyone. The whole lake lit up.',final:'ending2',
  late:'Morning came before we’d finished. Everyone’s agreed to pretend it didn’t, and do it again tonight.',
  beats:[
   {goal:'Open the season: one fish from the reed bed',hint:'Any fish',need:1,water:'reeds',
    say:[P('It’s tonight! I told three people. They told everyone.'),R('One fish from each water. That’s how we used to open the season. Reeds first.')]},
   {goal:'One fish from the drop-off',hint:'Any fish',need:1,water:'drop',
    say:[P('There’s six of them! Six boats! One of them’s a bathtub!'),R('That’ll be Harold.')]},
   {goal:'And one from open water',hint:'Any fish',need:1,water:'open',
    say:[R('Look at them all. I haven’t seen it like this since…'),R('No. I’ve never seen it like this.')]},
   {goal:'Stay till dawn, with everyone',hint:'Nothing left to do. Look at the lights',hold:[297.5,400],start:()=>{sky.severe=false;sky.target=0;sky.next=600},done:()=>dawn()>.45,
    say:()=>[P('Does everybody have to go home when it gets light?'),R('Everybody does. That’s what makes it a visit.'),P(said('turtle')===0?'“He keeps us.” I told everyone you said it.':'I brought the old gentleman some toast. He ate the plate.'),M('One light was all I had, for a long time. It was enough, but this is better.')]}],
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
// An hour the player can trust: the clock stops while her watch does.
const STOP_MAX=600
let still=0,stopped=0
function storyStart(){
 const s=data.story,ch=chapters[s.ch];if(!storyOn()||!ch)return 0
 // Each lost night gives the next try ten minutes more, up to half an hour.
 return (Math.max(102,ch.start-10*Math.min(3,s.tries||0))-102)*12
}
// When this goal has to be done: its own hour, or the next thing the night waits for.
function due(){
 const s=data.story,b=beat();if(!b)return 315
 const next=chapters[s.ch].beats.slice(s.b).find(x=>x.hold)
 const by=!next?300:next===b?b.hold[1]:next.hold[0]
 return b.hold&&by>=400?Infinity:Math.min(300,by)
}
// Seconds left tonight, as the player will live them.
function timeLeft(){const b=beat();return (due()-clockMin())*12+(b&&b.stop?STOP_MAX-stopped:0)}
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
 if(storyOn()&&data.story.ch===0&&data.story.b===0&&data.story.n===0&&!data.story.tries){playScene(scenes.prologue());return}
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
  if(was>.8&&fadeT<=.8&&fadeTo!==null){still=0;time=(fadeTo-102)*12;sky.night=Math.max(sky.night,Math.min(1500,time));fadeTo=null;trail=[];ghost.gone=ghost.rang=false}
 }
 if(homeBoat>0&&homeBoat<1)homeBoat=Math.min(1,homeBoat+dt/32)
 radioStep(dt)
 if(!storyOn())return
 const s=data.story,b=beat(),quiet=state==='ready'&&!radio&&!radioQueue.length
 // The big shadows wait for their chapter.
 if(!b||!b.boss)shadow.next=Math.max(shadow.next,60)
 if(!b){
  if(!turnIn&&!asked)turnIn=true
  if(turnIn&&quiet&&age>1.2&&!panel.open){turnIn=false;if(chapters[s.ch].final)playScene([...scenes[chapters[s.ch].final](),...scenes.credits(s.ch>8)],()=>storyEnding(s.ch));else{asked=true;playScene(closeScene()(),endNight)}}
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
 // At 4:44 the watch stops, and the night waits. Not for ever.
 if(b.stop&&begun===id&&fadeT<=0&&clockMin()>=b.hold[0]&&stopped<STOP_MAX){still+=dt;stopped+=dt}
 if(state==='ready'&&fadeT<=0){
  if(b.hold&&clockMin()<b.hold[0])clockTo(b.hold[0])
  if(b.storm&&!sky.severe)severeStorm()
  if(b.boss&&shadow.fish<0&&!radio&&(shadow.next>6||shadow.again!==b.boss)){shadow.again=b.boss;shadow.next=Math.min(shadow.next,4)}
 }
 if(b.ask&&quiet&&!radio&&!radioQueue.length&&!panel.open&&fadeT<=0&&age>.4&&(askWait-=dt)<=0){askWait=6;answerCard(b)}
 if(b.done&&!radioQueue.length&&fadeT<=0&&b.done()&&calm()){beatDone();if(b.after)playScene(scenes[b.after]())}
}
// The radio speaks while nothing on the line needs watching.
function radioStep(dt){
 // Nobody talks over the dark while the clock jumps ahead.
 if(fadeT>0)return
 if(!radio&&radioQueue.length&&(calm()||state==='charge')&&!(quiet()&&floats.length)){const l=radioQueue.shift();radio={...(l.text?l:{text:l}),t:0};radio.life=2.2+radio.text.length*.058;hiss(3000,.03,.25);tone(640,600,.05,.025)}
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
 const s=data.story;stopped=0
 if(!storyOn())return
 if(!beat()){s.ch++;s.b=s.n=s.tries=0}else{s.tries=(s.tries||0)+1;s.n=0}
}
function storyCard(){
 if(!storyOn())return ''
 const s=data.story,ch=chapters[s.ch],b=beat()
 return '<h3>Story · '+chapterCount()+' · '+ch.title+'</h3><p>'+(b?'<b>'+b.goal+(b.need>1?' · '+s.n+'/'+b.need:'')+'.</b><br>'+hintOf(b)+'.'+(due()<400?'<br><small>'+dueText()+'</small>':''):'Nothing more tonight. Row home when you are ready.')+'</p>'
}
function hintOf(b){
 if(b.water&&water()!==b.water)return (phone?'Tap the list button':'Press N')+' and row to '+waters[b.water][0].toLowerCase()
 return typeof b.hint==='function'?b.hint():b.hint
}
// Somebody asks, and you say something back. What you say is remembered.
function answerCard(b){
 modal((b.ask.who||'Pip')+' asks','<p><i>“'+b.ask.q+'”</i></p>',b.ask.a.map(([words,reply],i)=>[words,()=>{
  closePanel();data.story.said={...data.story.said,[b.ask.id]:i};beatDone();hear(reply)
 }]))
}
function storyJournal(){
 const n=Math.min(data.story.ch,chapters.length)
 return n?'<h3>The story so far</h3>'+chapters.slice(0,n).map((ch,i)=>'<div class="row"><div>'+(i+1)+' · '+ch.title+'<small>'+ch.past+'</small></div></div>').join(''):''
}
function storyAgain(){
 data.story={ch:0,b:0,n:0,off:false};homeBoat=0;fadeT=0;fadeTo=null;storyTurn();data.story.tries=0;startClock(storyStart());save();closePanel();reset();storyTitle()
}
// Partway through, the story can be started over. Fish, coins and gear stay.
function storyRestart(){
 const s=data.story
 if(s.ch>=chapters.length||!s.ch&&!s.b&&!s.n)return []
 return [['Restart story',()=>modal('Start the story over?','<p>The story goes back to the first night. Fish, coins and gear all stay.</p>',[['Start over',storyAgain],['Back',tonight]])]]
}
function storyToggle(){
 if(data.story.ch>=chapters.length)return ['Replay story',storyAgain]
 return [data.story.off?'Follow the story':'Just fish',()=>{data.story.off=!data.story.off;begun='';radio=null;radioQueue=[]
  // Picking the story up again starts its night from the top.
  if(!data.story.off&&beat())startClock(storyStart())
  save();closePanel()}]
}

// Words on the lake: the radio line, or the goal when nobody is talking.
function storyLines(text,width){
 const out=[];let row=''
 for(const word of text.split(' ')){const next=row?row+' '+word:word;if(row&&c.measureText(next).width>width){out.push(row);row=word}else row=next}
 return out.concat(row)
}
const minSec=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
const hourText=m=>{m=Math.floor(m);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
function dueText(){
 const b=beat()
 if(b&&b.stop&&begun!==''&&stopped<STOP_MAX)return 'The watch has stopped · '+minSec(timeLeft())+' left'
 return (due()>=300?'Sunrise':'Until '+hourText(due()))+' · '+minSec(timeLeft())+' left'
}
function storyDraw(){
 if(fadeT>0){c.save();c.globalAlpha=clamp(1-Math.abs(fadeT-.8)/.6);c.fillStyle='#010a12';c.fillRect(-40,-40,W+80,H+80);c.restore()}
 if(state==='title'||!(calm()||state==='charge'))return
 const b=beat()
 if(!radio&&!b)return
 if(!radio&&goalShort(b)){goalLine(b);return}
 // Below the buttons on a phone, beside the clock on a computer.
 const top=phone?Math.max(112,56/view.k):22,size=phone?Math.max(25,Math.min(38,13.5/view.k)):24,width=phone?1080:610,mid=phone?836:800
 c.save();c.textAlign='center';c.textBaseline='alphabetic';c.letterSpacing='0px'
 c.font='bold '+size+'px Consolas,Menlo,monospace'
 const mine=!radio||radio.who==='ME',inner=z=>'italic '+Math.round(z*1.12)+'px Georgia,serif'
 if(mine)c.font=inner(size)
 const rows=radio?storyLines(mine?radio.text:(radio.who||'RUTH')+' · '+radio.text,width).map(s=>[s,mine?'#f3e6c8':'#bfeee8',size,mine]):storyLines(b.goal+(b.need>1?' · '+data.story.n+'/'+b.need:''),width).map(s=>[s,'#ffe2a6',size,1])
 if(!radio){const small=Math.round(size*.82);c.font='bold '+small+'px Consolas,Menlo,monospace';rows.push(...storyLines(hintOf(b),width).map(s=>[s,ice,small]));if(due()<400)rows.push([dueText(),timeLeft()<120?red:'#9fb4ba',small])}
 let wide=0
 for(const [s,,z,me] of rows){c.font=me?inner(z):'bold '+z+'px Consolas,Menlo,monospace';wide=Math.max(wide,c.measureText(s).width)}
 const high=rows.length*size*1.3+20,x0=mid-wide/2-26
 c.globalAlpha=radio?clamp(Math.min(radio.t/.25,(radio.life-radio.t)/.4)):.92
 c.fillStyle='#03131dcc';c.fillRect(x0,top,wide+52,high)
 c.fillStyle=radio?radio.who==='PIP'?'#f09a6a':mine?'#f3e6c8':'#8bdbd6':gold;c.fillRect(x0,top,4,high)
 rows.forEach(([s,col,z,me],i)=>{c.font=me?inner(z):'bold '+z+'px Consolas,Menlo,monospace';c.fillStyle=col;c.fillText(s,mid,top+size*1.3*(i+.82)+8)})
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

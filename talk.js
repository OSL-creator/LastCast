'use strict'
// Company on the radio. Now and then somebody has something to say about what just
// happened. Story lines always come first, and the settings can turn this off.
const chatter={
 // The voice, before anyone knows whose it is.
 voice:{
  lose:[M('Too much. I pulled too hard again.'),'That one will tell its friends.','It happens. It happened to me for a year.','Breathe. Cast again.','You held on too long. Everyone does.'],
  new:['Oh, I haven’t seen one of those in a while.','Write that one down.','Look at it. Look at it properly. Then let it go.'],
  storm:['Stay low. It passes. It always passes.','I don’t like the sound of that.'],
  idle:[M('The rain sounds different on her cabin than on the other one.'),M('I used to hate the quiet out here.'),M('She’d have told me to wear a hat.'),'Sit up straight. Rods don’t like slouching.'],
  streak:['You’re getting good at this. It worries me a little.','Don’t count them. They can hear you counting.'],
  'row-reeds':['Mind the lilies. They’re holding on to something.'],
  'row-drop':['It’s a long way down, there.']},
 // Afterwards: the kitchen, and the new one.
 home:{
  lose:[R('It got away? They’re allowed.'),P('I saw that! I mean, I didn’t see anything.'),R('I lost one like that in the spring. I still think about it. Toast?'),P('Mine get away before I’ve even started.')],
  new:[R('Now that’s a proper fish.'),P('Does it bite? Is it biting now?'),R('Put it in the journal before you start telling people it was bigger.')],
  storm:[R('Weather. I’ll leave the porch light on.'),P('I’m under the table. The table’s very good.')],
  streak:[P('How do you keep doing that?'),R('You’re showing off. Carry on.')],
  'row-reeds':[P('Say hello to the old gentleman.'),R('Bring back some mint, if it’s still growing there.')],
  'row-drop':[R('Wave at the buoy. It’s bad luck not to.'),P('I’m not going back out there. Wave for me.')],
  idle:[R('The kettle’s on. No hurry.'),P('What do fish think rain is?'),R('I can see your lantern from the sink. I like that.'),P('I named my stick.'),R('Listen. …No, it’s gone. It was an owl.'),P('If I tie eleven knots, is that worse than one good one?'),R('I used to know every light on that shore. Now I’m one of them.'),P('Is the heron paid?'),R('You don’t have to talk. It’s nice just hearing the water.')]}}
let talkWait=40,talkLast=null
function talk(kind){
 if(data.hush||guided||talkWait>0||radio||radioQueue.length||scene)return
 const home=data.eggs.includes('story2'),b=beat()
 // Pip is only on the air once part two is over. Some early nights are quiet on
 // purpose, and nobody talks over a goal with an hour on it.
 if(!home&&(!storyOn()||data.story.ch===3||data.story.ch>=8||!b)||b&&(b.hold||b.boss||b.ask))return
 const pool=(home?chatter.home:chatter.voice)[kind]
 if(!pool)return
 const fresh=pool.filter(l=>l!==talkLast)
 talkLast=fresh[Math.floor(fx()*fresh.length)]||pool[0];talkWait=75
 hear([talkLast])
}
function talkStep(dt){
 talkWait=Math.max(0,talkWait-dt)
 if(state==='ready'&&talkWait<=0&&age>9&&!panel.open&&fx()<dt/60)talk('idle')
}

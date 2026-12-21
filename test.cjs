const {chromium}=require('playwright'),assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
// Exercise the same relative URLs as a repository hosted under /LastCast/.
const server=http.createServer((req,res)=>{
 const match=/^\/LastCast\/([\w.-]*)$/.exec(req.url.split('?')[0])
 const file=match&&(match[1]||'index.html')
 const mime=file&&({'.js':'text/javascript','.png':'image/png','.html':'text/html'})[path.extname(file)]
 if(!mime || !fs.existsSync(path.join(__dirname,file))){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',mime)
 fs.createReadStream(path.join(__dirname,file)).pipe(res)
})
;(async()=>{
const browser=await chromium.launch({...(process.env.OPERA_EXE?{executablePath:process.env.OPERA_EXE}:{channel:'chrome'}),headless:true})
try{
const p=await browser.newPage({viewport:{width:1152,height:648}})
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
await p.addInitScript(()=>{let seed=53;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})
await p.goto('http://127.0.0.1:'+server.address().port+'/LastCast/')
await p.waitForFunction(()=>time>.15)
// Hold the weather and the lantern steady so scripted casts never meet the moon by chance.
const calmSky=()=>p.evaluate(()=>{data.req.forEach(r=>{r.n=r.need=1});data.xp=1e6;data.deeds=Object.keys(deeds);smelt.next=1e9;sky.next=sky.nextOut=1e9;sky.target=sky.rain=.35;life.off=true;rises.length=0;star=bottle=bats=null;shadow.fish=-1;shadow.next=1e9})
// The story moves the clock and the weather, so it has its own test (test-story.cjs).
await p.evaluate(()=>{data.story.off=true})
await calmSky()
// Scripted fights answer each arrow through the arrow keys, exactly as a player would.
const bots=()=>p.evaluate(()=>{window.answer=()=>{steer(dir>0?260:690);if(ask==='shake')['left','right','left'].forEach(counterKey);else counterKey(ask)}})
await bots()
const shot=name=>process.env.UPDATE_SCREENSHOTS&&p.screenshot({path:__dirname+'/'+name+'.png'})
await shot('splash')
await p.click('#help')
await p.getByText('Back').click()
await p.click('#settings')
await p.getByText('Back').click()
await p.click('#play')
await shot('preview')
const mouse=p.mouse
await mouse.move(820,307);await mouse.down()
await p.waitForFunction(()=>power>.53)
await mouse.up()
await p.waitForFunction(()=>state==='wait')
await mouse.down()
await p.waitForFunction(()=>lure.following)
await mouse.up()
await p.waitForFunction(()=>state==='bite')
assert.equal(await p.evaluate(()=>fish),1)
await mouse.click(820,310)
await p.waitForFunction(()=>state==='fight')
await p.waitForFunction(()=>fightTime>.18&&tension<.36)
await mouse.down()
await p.waitForFunction(()=>phase==='warn')
await mouse.up()
await p.waitForFunction(()=>phase==='run')
await p.waitForFunction(()=>swim.z>30)
await shot('counter')
await mouse.move(730,await p.evaluate(()=>dir>0?180:490))
await mouse.down()
await p.waitForTimeout(280)
await shot('fight')
assert.equal(await p.evaluate(()=>counters),1)
await mouse.up()
const airborne=await p.evaluate(()=>[swim.z,tension])
assert(airborne[0]>0)
await p.waitForFunction(()=>swim.landings>0&&phase==='rest')
assert(await p.evaluate(before=>swim.z===0&&Math.abs(tension-before)>.01,airborne[1]))
console.log('PASS unheld hook, airborne release, splash and changing tension')
await mouse.down()
for(let i=0;i<12;i++){
 await p.waitForFunction(()=>phase==='warn'||state!=='fight')
 await mouse.up()
 if(await p.evaluate(()=>state!=='fight'))break
 await p.waitForFunction(()=>phase==='run')
 await mouse.move(730+i,await p.evaluate(()=>dir>0?180:490))
 await mouse.down()
}
assert.equal(await p.evaluate(()=>state),'net')
await p.waitForFunction(()=>Math.abs(Math.cos(age*netSpeed()))<.25)
await mouse.click(600,400)
assert.equal(await p.evaluate(()=>state),'caught')
await p.getByText('Cast again').click()
await p.reload()
await p.waitForFunction(()=>time>.1)
await calmSky()
await bots()
assert.equal(await p.evaluate(()=>data.streak),1)
assert.equal(await p.evaluate(()=>guided),false)
await p.click('#play')
await p.click('#book')
assert.match(await p.locator('dialog').innerText(),/kg/)
await p.keyboard.press('Escape')
console.log('PASS mouse catch, counter, net, journal, persisted streak')
const result=await p.evaluate(()=>{
 function advance(n){for(let i=0;i<n*120;i++)step(1/120)}
 function check(ok,msg){if(!ok)throw Error(msg)}
 panel.close()
 check(!inGold(7/32-.001)&&inGold(7/32)&&inGold(25/32-.001)&&!inGold(25/32),'gold boundaries')
 for(const lesson of [true,false]){
  guided=lesson
  data.streak=2
  const expected=JSON.stringify({...data,streak:0,tonight:{...data.tonight,lost:data.tonight.lost+1}})
  enter('net');press()
  check(state==='lost'&&note.includes('MISSED NET'),'single net attempt')
  check(JSON.stringify(data)===expected&&localStorage.getItem(key)===expected,'no reward or record change')
  advance(2.3);check(state==='ready','recast after miss')
 }
 enter('bite');press();release();advance(2);check(state==='lost'&&note.includes('LOOSE'),'slack')
 aim=470;rod=0;enter('bite');press();advance(3.55);check(state==='lost'&&note.includes('SNAPPED'),'snap')
 enter('bite');advance(1.2);check(state==='lost','missed')
 x=1300;castLure();press();advance(.3);release();check(state==='wait','early retrieve')
 const outcomes=[]
 for(let i=0;i<5;i++){
  fish=i;weight=species[i][1];x=1500;y=460;enter('bite');press()
  let peak=0,speed=0
  for(let j=0;j<3600&&state==='fight';j++){
   held=phase!=='warn'
   if(phase==='run')answer()
   step(1/120)
   peak=Math.max(peak,swim.z);speed=Math.max(speed,Math.abs(swim.vy))
  }
  check(state==='net','fight '+i+' '+note)
  check(swim.landings>=2&&swim.final&&peak>8&&speed>60,'movement '+i)
  if(i===4)check(counters===swim.run*2,'pike reversals')
  outcomes.push([species[i][0],fightTime.toFixed(2),counters,Math.round(peak),Math.round(speed)])
  advance(.42);press();check(state==='caught','landing')
  closePanel()
 }
 shop();document.querySelector('.row button').click()
 check(data.gear[0]===1,'shop')
 return outcomes
})
for(const id of [0,1,2,3,4,-1]){
 await p.evaluate(()=>{panel.close();reset();spotX=1240;spotY=445})
 await p.locator('canvas').hover()
 await mouse.move(820,307)
 await p.keyboard.press('2')
 if(id===0)await mouse.wheel(0,100)
 if(id===4||id===-1)await mouse.wheel(0,-100)
 await p.waitForFunction(n=>speed===n,id===0?0:id===4||id===-1?2:1,{timeout:2500})
 await mouse.down()
 await p.waitForFunction(()=>power>.56)
 await mouse.up()
 await p.waitForFunction(()=>state==='wait')
 const before=await p.evaluate(()=>JSON.stringify(data))
 if(id===0||id===1||id===-1)await mouse.down()
 if(id===2||id===4){
  await mouse.move(822,307)
  for(const xpos of [id===4?997:883,822]){
   if(id===4)await mouse.down()
   await mouse.move(xpos,307,{steps:3})
   await p.waitForTimeout(210)
   if(id===4)await mouse.up()
   await p.waitForTimeout(155)
  }
 }
 await p.waitForFunction(()=>state==='bite'||state==='ready',null,{timeout:7500})
 await mouse.up()
 assert.deepEqual(await p.evaluate(()=>[state,fish]),[id===-1?'ready':'bite',id])
 assert.equal(await p.evaluate(()=>JSON.stringify(data)),before)
 console.log('PASS retrieve',id)
}
// Version 0.5: unlockable species, legends, trophies, cosmetics, weather and secrets.
const v5=await p.evaluate(()=>{
 function advance(n){for(let i=0;i<n*120;i++)step(1/120)}
 function check(ok,msg){if(!ok)throw Error(msg)}
 panel.close();fxSeed=12345;guided=false
 const saved=JSON.stringify(data),log=[]
 function cast(){reset();x=1500;y=460;accurate=false;castLure()}
 function until(cond,limit){for(let i=0;i<limit*120&&!cond();i++)step(1/120)}
 // Catfish: unlocked by catching all five, drawn by a slow hold with the rod low.
 data.trophies={}
 check(unlocked(5)&&!unlocked(6)&&!unlocked(7),"unlock state "+[unlocked(5),unlocked(6),unlocked(7),totalCatches(),trophyCount()])
 speed=0;aim=650;cast();press();until(()=>state!=='wait',5);release()
 check(state==='bite'&&fish===5,'catfish lure '+state+' '+fish)
 aim=470;rod=0
 // A normal slow hold with the rod level still draws bluegill.
 speed=0;cast();press();until(()=>state!=='wait',5);release()
 check(state==='bite'&&fish===0,'bluegill still on a level rod')
 // Walleye: three short lifts, then a light tap that must not be struck.
 data.records.Bluegill.n=10
 check(unlocked(6),'walleye unlock at 10 fish')
 function lifts(){
  speed=1;cast()
  for(let k=0;k<3;k++){press();advance(.5);release();advance(.4)}
  until(()=>state!=='wait',4)
 }
 // No legend (Glasseye taps twice) and no junk catch for these two checks.
 const pickLegend0=pickLegend;pickLegend=()=>-1;casts=0
 lifts();check(state==='tap'&&fish===6,'walleye tap '+state+' '+fish)
 press();check(state==='lost'&&note.includes('SPOOKED'),'striking the tap spooks')
 casts=0;lifts();until(()=>state!=='tap',2);check(state==='bite'&&fish===6,'walleye second pull '+state+' '+fish+' '+boss)
 pickLegend=pickLegend0
 // Muskellunge: wide rod sweeps while winding on fast.
 data.trophies={Bluegill:[1,1,1],'Rainbow trout':[1,1,1],'Largemouth bass':[1,1,0]}
 check(unlocked(7)&&trophyCount()===8,'musky unlock at 8 trophies')
 speed=2;cast();press()
 for(let i=0;i<4*120&&state==='wait';i++){aim=470+190*Math.sin(i/120*Math.PI*2/.8);step(1/120)}
 release();check(state==='bite'&&fish===7,'musky sweeps '+state+' '+fish)
 aim=470;rod=0
 // Fights for each new species and every legend.
 function fightTo(f,b,strategy,limit=6000){
  // A chance junk catch can leave its card open.
  if(panel.open)closePanel()
  fish=f;weight=species[f][1]*.9;x=1500;y=460;enter('bite');boss=b;press()
  for(let j=0;j<limit&&state==='fight';j++){strategy();step(1/120)}
  return state
 }
 function normal(){held=phase!=='warn'&&!swim.snag;if(phase==='run')answer()}
 // Lift in short strokes, and only while the gauge has room.
 function pump(){
  if(phase==='run')held=held?swim.hold<.5&&tension<.85:tension<.6
  else held=phase!=='warn'
 }
 check(fightTo(5,-1,pump)==='net'&&swim.pumps>0,'catfish pumping '+note)
 log.push(['catfish',fightTime.toFixed(1),swim.pumps])
 check(fightTo(5,-1,()=>{held=true})==='lost'&&note.includes('SNAPPED'),'catfish long lift snaps '+note)
 check(fightTo(6,-1,normal)==='net','walleye fight '+note);log.push(['walleye',fightTime.toFixed(1),counters])
 check(fightTo(7,-1,normal)==='eight','musky reaches the boat '+state+' '+note);log.push(['musky',fightTime.toFixed(1),counters])
 advance(8);check(state==='lost'&&note.includes('SHOOK'),'figure eight times out')
 fightTo(7,-1,normal)
 for(let i=0;i<8*120&&state==='eight';i++){aim=eight.want<0?280:650;step(1/120)}
 check(state==='net','figure eight complete')
 aim=470;rod=0
 const coins=data.coins
 for(let b=0;b<bosses.length;b++){
  // Stormcaller: let go just before the thunder lands until the jolt has passed.
  const storm=()=>{normal();if(sky.thunder>0&&sky.thunder<.4||swim.jolt>0)held=false}
  let end=fightTo(bosses[b].fish,b,bosses[b].fish===5?pump:b===8?storm:normal)
  if(end==='eight'){
   check(eight.need===(b===7?6:4),'eight passes '+bosses[b].name)
   for(let i=0;i<12*120&&state==='eight';i++){aim=eight.want<0?280:650;step(1/120)}
   end=state;aim=470;rod=0
  }
  check(end==='net',bosses[b].name+' '+end+' '+note)
  log.push([bosses[b].name,fightTime.toFixed(1),counters,swim.run])
  if(b===2)check(swim.weeds!==undefined,'duchess snags')
  until(()=>inGold(netPosition()),3);press();check(state==='caught','land '+bosses[b].name)
  closePanel()
 }
 check(Object.keys(data.bosses).length===bosses.length&&data.coins>coins+300*bosses.length,'legends recorded and paid '+(data.coins-coins))
 // Holding through the thunder snaps the line on Stormcaller.
 // The thunder is timed to land while the line is being reeled, which is what the rule is about.
 const deaf=()=>{normal();if(phase==='rest'&&held&&remaining>.9&&fightTime>3&&!(sky.thunder>0)&&!(swim.jolt>0))sky.thunder=.1}
 check(fightTo(4,8,deaf)==='lost'&&note.includes('SNAPPED'),'stormcaller punishes holding '+state+' '+note)
 // Stormcaller only bites in a storm; the others keep their usual odds.
 sky.rain=.35;let calmPicks=new Set()
 for(let i=0;i<3000;i++)calmPicks.add(pickLegend(4))
 sky.rain=1;let stormPicks=new Set()
 for(let i=0;i<400;i++)stormPicks.add(pickLegend(4))
 sky.rain=.35
 check(!calmPicks.has(8)&&calmPicks.has(3)&&stormPicks.has(8),'stormcaller only in storms')
 // Severe storms last longer, and only they bring up the lake sturgeon.
 severeStorm();check(sky.severe&&sky.target===1&&sky.next>=240&&sky.next<=300,'severe storm length '+sky.next)
 // Two or more downpour surges, reaching full strength and rough water.
 // Stop just before the storm ends, so a new storm cannot reset the count.
 {const len=sky.next-.5;let top=0,rough=0
  for(let i=0;i<len*30;i++){skyStep(1/30);top=Math.max(top,sky.surge);rough=Math.max(rough,sky.rough)}
  check(sky.severe&&sky.surges>=2&&top>.9&&rough>.8,'surges '+sky.surges+' '+top.toFixed(2)+' '+rough.toFixed(2))}
 severeStorm()
 let sturgeon=false
 for(let k=0;k<30&&!sturgeon;k++){
  if(panel.open)closePanel()
  speed=1;cast();press();until(()=>state!=='wait',5);release()
  sturgeon=state==='bite'&&fish===STURGEON
 }
 check(sturgeon,'sturgeon bites in a severe storm')
 const stormy=()=>{normal();if(sky.thunder>0&&sky.thunder<.4||swim.jolt>0)held=false}
 check(fightTo(STURGEON,-1,stormy)==='net','sturgeon fight '+state+' '+note)
 log.push(['Lake sturgeon',fightTime.toFixed(1),counters,swim.run])
 until(()=>inGold(netPosition()),3);press();check(state==='caught'&&data.records['Lake sturgeon']&&data.eggs.includes('sturgeon'),'land sturgeon');closePanel()
 sky.severe=false;sky.target=sky.rain=.35;sky.next=1e9
 let none=true
 for(let k=0;k<12;k++){speed=1;cast();press();until(()=>state!=='wait',5);release();if(fish===STURGEON)none=false;if(panel.open)closePanel()}
 check(none,'no sturgeon outside severe storms')
 // Cabin blackouts: each fish bites only in its own window on the clock.
 {const clock=m=>{time=(m-102)*12}
  clock(140);check(!blackout()&&!cabinDark(0)&&!cabinDark(1),'lights on at 2:20')
  clock(155);check(blackout().fish===CRAPPIE&&cabinDark(0)&&!cabinDark(1),'left cabin dark at 2:35')
  clock(245);check(blackout().fish===EEL&&cabinDark(0)&&cabinDark(1),'both dark at 4:05')
  const bites=m=>{const got=new Set()
   for(let k=0;k<36;k++){if(panel.open)closePanel();clock(m);speed=1;cast();press();until(()=>state!=='wait',5);release();if(state==='bite')got.add(fish)}
   return got}
  const a=bites(155),b=bites(200),e=bites(245),n=bites(140)
  check(a.has(CRAPPIE)&&!a.has(BURBOT)&&!a.has(EEL),'crappie window '+[...a])
  check(b.has(BURBOT)&&!b.has(CRAPPIE)&&!b.has(EEL),'burbot window '+[...b])
  check(e.has(EEL)&&!e.has(CRAPPIE)&&!e.has(BURBOT),'eel window '+[...e])
  check(![CRAPPIE,BURBOT,EEL].some(f=>n.has(f)),'no blackout fish with the lights on '+[...n])
  clock(130)}
 if(panel.open)closePanel()
 // Crappie: easing off passes, holding in the red tears the hook.
 check(fightTo(CRAPPIE,-1,()=>{normal();if(tension>.72)held=false})==='net','crappie fight '+state+' '+note)
 log.push(['Black crappie',fightTime.toFixed(1),counters])
 until(()=>inGold(netPosition()),3);press();check(state==='caught'&&data.records['Black crappie']&&data.eggs.includes('blackout'),'land crappie');closePanel()
 check(fightTo(CRAPPIE,-1,()=>{held=true})==='lost'&&note.includes('TORE'),'crappie tears '+note)
 // Burbot: stop reeling while it plays dead; reeling makes it bolt.
 check(fightTo(BURBOT,-1,()=>{normal();if(swim.still>0)held=false})==='net'&&swim.bolts===0,'burbot fight '+state+' '+note+' '+swim.bolts)
 log.push(['Burbot',fightTime.toFixed(1),counters])
 until(()=>inGold(netPosition()),3);press();check(state==='caught','land burbot');closePanel()
 {let bolted=0;fightTo(BURBOT,-1,()=>{normal();bolted=Math.max(bolted,swim.bolts)});check(bolted>0,'burbot bolts when reeled '+bolted)}
 if(panel.open)closePanel()
 // Eel: let the line unwind before it kinks.
 {let unwind=false
  check(fightTo(EEL,-1,()=>{normal();if(swim.twist>.85)unwind=true;if(swim.twist<.3)unwind=false;if(unwind)held=false})==='net','eel fight '+state+' '+note)}
 log.push(['American eel',fightTime.toFixed(1),counters])
 until(()=>inGold(netPosition()),3);press();check(state==='caught','land eel');closePanel()
 // Reeling on a nearly twisted line kinks it.
 check(fightTo(EEL,-1,()=>{normal();if(fightTime>2){swim.twist=Math.max(swim.twist,.98);held=true}})==='lost'&&note.includes('KINK'),'eel kinks '+note)
 if(panel.open)closePanel()
 // Dozing: five idle minutes asleep, and the first input only wakes him.
 reset();idle=0;asleep=false
 for(let i=0;i<2990;i++)dozeStep(.1)
 check(state==='ready'&&!asleep,'awake before five minutes')
 for(let i=0;i<20;i++)dozeStep(.1)
 check(asleep&&data.eggs.includes('doze'),'asleep after five minutes')
 for(let i=0;i<40;i++)dozeStep(.1)
 check(doze>.9&&dozePose()>.15,'slumped')
 window.onkeydown({key:' ',repeat:false,preventDefault(){}})
 check(!asleep&&wake>0&&state==='ready','key only wakes him '+state)
 window.onkeydown({key:' ',repeat:false,preventDefault(){}})
 check(state==='charge','next key casts '+state);held=false;reset()
 asleep=true;state='bite';dozeStep(.1);check(!asleep,'a bite wakes him');reset()
 // Life on the lake. Rises, stars, bottles and bats appear when it is on.
 {life.off=false;sky.rain=.1;let r=0,s=0,b=0,f=0
  for(let i=0;i<900*10;i++){lifeStep(.1);r=Math.max(r,rises.length);if(star)s++;if(bottle)b++;if(bats)f++}
  check(r>0&&s>0&&b>0&&f>0,'life appears '+[r,s,b,f])
  sky.rain=.35;life.off=true;rises.length=0;star=bottle=bats=null}
 // A fresh rise next to the lure more than doubles its pull; an old or distant one does nothing.
 cast();check(state==='wait'&&riseBoost()===1,'no rise, no boost')
 rises.push({x,y,t:0,hit:false});check(riseBoost()>2,'fresh rise boosts')
 rises[0].t=5.5;check(riseBoost()===1,'old rise fades');rises[0]={x:x-300,y,t:0};check(riseBoost()===1,'distant rise')
 rises.length=0;reset()
 // A shooting star clicked in flight grants a wish: the next fish is 30% heavier, once.
 star={x0:600,y0:30,t:.3};{const [u,v]=starHead();check(lifeClick(u,v)&&wish&&data.eggs.includes('wish')&&!star,'wish made')}
 check(wishWeight(10)===13&&!wish&&wishWeight(10)===10,'wish used once')
 // Bottles: five notes, 20 coins each, then empty ones.
 {data.notes=[];const coins0=data.coins
  for(let i=0;i<6;i++){bottle={x:1000,y:450,t:0};check(lifeClick(1000,450)&&panel.open,'bottle '+i);closePanel()}
  check(data.notes.length===5&&data.coins===coins0+100&&data.eggs.includes('bottle'),'five notes '+data.notes+' '+(data.coins-coins0))
  book();check(document.querySelector('dialog').textContent.includes('Messages in bottles'),'notes in journal');closePanel()}
 // The boat at 3:33 vanishes when clicked.
 {const t0=time;time=(214-102)*12;const g=ghostState();check(g&&g.a>.3,'ghost boat at 3:34')
  check(lifeClick(g.x,g.y)&&ghost.gone&&data.eggs.includes('ghost')&&!ghostState(),'ghost vanishes')
  time=(140-102)*12;ghost.gone=false;check(!ghostState(),'no ghost at 2:20');time=t0}
 // Gar: one strike bounces off; two quick strikes set the hook; a slow second one loses it.
 fish=GAR;weight=6;x=1300;y=460;enter('bite');press()
 check(state==='bite'&&garFirst>=0,'gar first strike '+state);advance(.3);press();check(state==='fight','gar second strike '+state)
 reset();fish=GAR;enter('bite');press();advance(.8);check(state==='lost'&&note.includes('BOUNCED'),'gar bounces '+note);reset()
 check(fightTo(GAR,-1,normal)==='net','gar fight '+state+' '+note);log.push(['Longnose gar',fightTime.toFixed(1),counters])
 until(()=>inGold(netPosition()),3);press();check(state==='caught'&&data.records['Longnose gar'],'land gar');closePanel()
 // Gar only after 3:00 and only through a rise.
 {const t0=time,got=new Set(),late=new Set()
  for(let k=0;k<40;k++){if(panel.open)closePanel();time=(185-102)*12;cast();rises.push({x,y,t:0,hit:false});press();until(()=>state!=='wait',5);release();if(state==='bite')got.add(fish);rises.length=0}
  for(let k=0;k<25;k++){if(panel.open)closePanel();time=(185-102)*12;cast();press();until(()=>state!=='wait',5);release();if(state==='bite')late.add(fish)}
  for(let k=0;k<25;k++){if(panel.open)closePanel();time=(130-102)*12;cast();rises.push({x,y,t:0,hit:false});press();until(()=>state!=='wait',5);release();if(state==='bite')late.add(fish);rises.length=0}
  check(got.has(GAR)&&!late.has(GAR),'gar through rises after 3:00 '+[...got]+' / '+[...late]);time=t0;reset()}
 // Bowfin: gulps for air, and reeling during a gulp gains much faster.
 {let gulpGained=0,plainGained=0,last=0
  check(fightTo(BOWFIN,-1,()=>{normal();const d=last-dist;if(held&&d>0){if(swim.gulp>0)gulpGained+=d;else plainGained+=d}last=dist})==='net'&&swim.gulps>0,'bowfin fight '+state+' '+note+' '+swim.gulps)
  log.push(['Bowfin',fightTime.toFixed(1),counters,swim.gulps])}
 until(()=>inGold(netPosition()),3);press();check(state==='caught'&&data.records.Bowfin,'land bowfin');closePanel()
 swim.gulp=1;fish=BOWFIN;check(gulpGain()>2,'gulp gain');swim.gulp=0;check(gulpGain()===1,'no gulp gain')
 // Bowfin takes a paused lure on dry nights only.
 {const dry=new Set(),wet=new Set()
  for(let k=0;k<30;k++){if(panel.open)closePanel();sky.rain=.1;cast();until(()=>state!=='wait',6);if(state==='bite')dry.add(fish)}
  for(let k=0;k<20;k++){if(panel.open)closePanel();sky.rain=.35;cast();until(()=>state!=='wait',6);if(state==='bite')wet.add(fish)}
  check(dry.has(BOWFIN)&&!wet.has(BOWFIN),'bowfin on dry nights '+[...dry]+' / '+[...wet]);reset()}
 // Chum: bought in the shop, scattered with C on the cast spot, and draws fish faster.
 {data.coins+=100;data.chum=0;const coins0=data.coins;shop()
  panel.querySelector('button[data-slot="chum"]').click()
  check(data.chum===3&&data.coins===coins0-30,'chum bought '+data.chum);closePanel()
  reset();window.onkeydown({key:'c',repeat:false,preventDefault(){}})
  check(chumCloud&&chumCloud.x===spotX&&data.chum===2,'chum on the cast spot')
  cast();chumCloud={x,y,t:0};check(chumBoost()===1.6,'chum boost');chumCloud.x+=400;check(chumBoost()===1,'far from chum')
  for(let i=0;i<61*10;i++)chumStep(.1);check(!chumCloud,'chum fades');reset()}
 // The heron flies in, fishes and leaves; clicked, it takes off. The owl's eyes can be clicked away.
 {life.off=false;sky.rain=.1;heron.state='gone';heron.next=0;owl.t=-1;owl.next=0;life.starT=life.batT=life.bottleT=1e9;star=bats=bottle=null;let strikes=0,stood=false
  for(let i=0;i<60*20*2;i++){lifeStep(.05);if(heron.state==='stand'){stood=true;if(heron.strike>=0)strikes++}}
  check(stood&&strikes>0&&owl.next>0,'heron fishes '+strikes)
  heron.state='stand';heron.t=0;heron.stay=99;const [hx,hy]=heronPos()
  check(lifeClick(hx,hy-20)&&heron.state==='out'&&data.eggs.includes('heron'),'heron takes off')
  owl.t=5;check(lifeClick(OWL_X,OWL_Y)&&owl.t<0&&data.eggs.includes('owl'),'owl clicked')
  life.off=true;sky.rain=.35;heron.state='gone';owl.t=-1}
 // L puts the lantern out until relit; clicking a lit lantern does the same.
 {sky.out=0;sky.lamp=1;window.onkeydown({key:'l',repeat:false,preventDefault(){}})
  check(sky.out>1000,'lantern snuffed');for(let i=0;i<60*10;i++)skyStep(.1);check(sky.out>0&&sky.lamp<.05,'stays out')
  window.onkeydown({key:'l',repeat:false,preventDefault(){}});check(sky.out===0,'relit by key')
  reset();check(lifeClick(560,380)&&sky.out>1000,'lantern clicked out');relight();sky.lamp=1}
 // The ghost koi takes any bite at 4:44 with the lantern dark, and only then.
 {const t0=time,dark=new Set(),lit=new Set()
  for(let k=0;k<6;k++){if(panel.open)closePanel();time=(284.5-102)*12;sky.out=1e9;sky.lamp=0;cast();press();until(()=>state!=='wait',5);release();if(state==='bite')dark.add(fish)}
  for(let k=0;k<6;k++){if(panel.open)closePanel();time=(284.5-102)*12;sky.out=0;sky.lamp=1;cast();press();until(()=>state!=='wait',5);release();if(state==='bite')lit.add(fish)}
  check(dark.has(KOI)&&dark.size===1&&!lit.has(KOI),'koi in the dark '+[...dark]+' / '+[...lit]);time=t0;reset()}
 check(fightTo(KOI,-1,normal)==='net','koi fight '+state+' '+note);log.push(['Ghost koi',fightTime.toFixed(1),counters])
 until(()=>inGold(netPosition()),3);press();check(state==='caught'&&data.eggs.includes('koi'),'land koi');closePanel()
 // Smallmouth: cast to the far rocks; let go while it leaps.
 {const rocks=new Set(),open=new Set()
  const castAt=(v)=>{reset();x=1400;y=v;accurate=false;castLure()}
  for(let k=0;k<30;k++){if(panel.open)closePanel();castAt(270);until(()=>state!=='wait',6);if(state==='bite')rocks.add(fish)}
  for(let k=0;k<20;k++){if(panel.open)closePanel();castAt(460);until(()=>state!=='wait',6);if(state==='bite')open.add(fish)}
  check(rocks.has(SMALLMOUTH)&&!open.has(SMALLMOUTH),'smallmouth by the rocks '+[...rocks]+' / '+[...open]);reset()}
 check(fightTo(SMALLMOUTH,-1,()=>{normal();if(swim.z>15)held=false})==='net'&&swim.bowed>0,'smallmouth bowed '+state+' '+note)
 log.push(['Smallmouth bass',fightTime.toFixed(1),counters])
 until(()=>inGold(netPosition()),3);press();check(state==='caught','land smallmouth');closePanel()
 check(fightTo(SMALLMOUTH,-1,()=>{held=phase!=='warn'})==='lost'&&note.includes('THREW'),'smallmouth throws a tight hook '+note)
 if(panel.open)closePanel()
 // Perch: land one, then cast back to the same water for the school.
 // Fixed hour and seed: identical casts step through the generator evenly, which can repeat one result.
 {const t0=time;time=(212-102)*12;fxSeed=2024;school=null;reset();x=1200;y=480;noteBite()
  check(fightTo(PERCH,-1,normal)==='net','perch fight '+state+' '+note);log.push(['Yellow perch',fightTime.toFixed(1),counters])
  until(()=>inGold(netPosition()),3);press();check(state==='caught'&&school&&school.n===1,'school found');closePanel()
  const got=[];for(let k=0;k<8&&got.filter(f=>f===PERCH).length<2;k++){reset();x=school.x+20;y=school.y;accurate=false;castLure();press();until(()=>state!=='wait',6);release();got.push(state==='bite'?fish:-1);if(state==='bite'&&fish===PERCH){fightTo(PERCH,-1,normal);until(()=>inGold(netPosition()),3);press();closePanel()}else reset();if(!school)break}
  check(got.filter(f=>f===PERCH).length>=2&&(data.school||0)>=2,'school bites '+got+' best '+data.school)
  check(fightTo(1,-1,normal)==='net',''+state);until(()=>inGold(netPosition()),3);press();closePanel();check(!school,'another fish ends the school')
  reset();time=t0}
 // Messages float for at least three seconds, long ones for five, and a bite leaves them up.
 {const clear=()=>{floats=[];floatQueue=[]},up=t=>floats.some(f=>f.text===t)
  data.busy=true;reset();clear();say('SHORT',.5);say('LONG',2.4);advance(2.9);check(up('SHORT')&&up('LONG'),'three seconds')
  advance(.3);check(!up('SHORT')&&up('LONG'),'short one gone');advance(1.6);check(up('LONG'),'almost five');advance(.4);check(!up('LONG'),'long one gone')
  say('READ ME',2);const y0=floats[0].y;advance(.5);enter('bite');step(1/120);check(up('READ ME')&&floats[0].y>y0,'a bite leaves it floating');reset()
  clear();const seen={};for(let i=0;i<7;i++)say('M'+i,i%2?.5:2)
  check(floats.length===3,'three at once '+floats.length)
  for(let i=0;i<120*20;i++){step(1/120);check(floats.length<=3,'stack');for(const f of floats)seen[f.text]=(seen[f.text]||0)+1/120}
  check(Object.keys(seen).length===7&&Object.values(seen).every(s=>s>2.95),'each message gets its time '+JSON.stringify(seen))
  say('PUMP',.45);say('PUMP',.45);check(floats.length===1&&floats[0].n===2,'repeats count up');clear();data.busy=false}
 // The quiet screen: one message at a time, none over the radio, one visitor at a time.
 {const clear=()=>{floats=[];floatQueue=[]},seen={}
  reset();clear();radio=null;radioQueue=[];say('Q1',.5);say('Q2',2);say('Q3',.5);check(floats.length===1,'one at a time '+floats.length)
  for(let i=0;i<120*12;i++){step(1/120);check(floats.length<=1,'quiet stack');for(const f of floats)seen[f.text]=1}
  check(Object.keys(seen).length===3,'all three shown '+Object.keys(seen))
  hear(['A LINE ON THE RADIO']);say('WAIT FOR IT',.5);let both=false,after=false
  for(let i=0;i<120*12;i++){step(1/120);if(radio&&floats.length)both=true;if(!radio&&floats.length)after=true}
  check(!both&&after,'messages wait for the radio '+[both,after]);clear();radio=null;radioQueue=[]
  life.off=false;sky.rain=.1;heron.state='gone';heron.next=0;owl.t=-1;owl.next=0;bats=null;life.batT=0;star=null;life.starT=0;bottle=null;life.bottleT=0;stageGap=0
  let most=0,kinds=new Set()
  for(let i=0;i<20*600;i++){lifeStep(.05);const out=[heron.state!=='gone',owl.t>=0,!!bats,!!bottle,!!star];most=Math.max(most,out.filter(Boolean).length);out.forEach((o,k)=>o&&kinds.add(k))}
  check(most===1&&kinds.size>=4,'one visitor at a time '+most+' '+[...kinds])
  sky.rain=.35;life.off=true;rises.length=0;star=bottle=bats=null;heron.state='gone';owl.t=-1
  // A fight on the quiet screen draws no words, even a storm boss in a blackout.
  const keepT=time,keepShadow={...shadow},keepStill=still
  {const said=[],ft=c.fillText,st=c.strokeText;c.fillText=c.strokeText=function(t,...r){if(state==='fight')said.push(fish+':'+t);return ft.call(this,t,...r)}
   try{sky.severe=true;sky.rain=.95;cabinsOff=[true,true];data.casts=30
    for(let f=0;f<species.length;f++)for(const b of f===4?[-1,8]:[-1]){if(panel.open)closePanel();reset();fish=f;weight=species[f][1]*.9;x=1500;y=460;enter('bite');boss=b;press()
     for(let j=0;j<120*8&&state==='fight';j++){held=j%240<150;if(j===300){sky.thunder=.3}if(j===400&&giant)giant.dark=1;step(1/120);if(j%6===0){hud();storyDraw()}}}
   }finally{c.fillText=ft;c.strokeText=st;sky.severe=false;sky.rain=.35;cabinsOff=[false,false];if(panel.open)closePanel();reset()}
   check(said.length===0,'no words in a fight '+[...new Set(said)].slice(0,8))}
  // A radio line cut off by a bite never hides why the fish got away.
  {floats=[];floatQueue=[];radio=null;radioQueue=[];hear(['A long line from the radio that is still going when the fish bites']);step(1/120);check(!!radio,'radio on')
   fish=5;weight=species[5][1]*.9;x=1500;y=460;enter('bite');boss=-1;press();for(let j=0;j<120*20&&state==='fight';j++){held=true;step(1/120)}
   let shown=false;for(let j=0;j<120*3;j++){step(1/120);if(floats.some(f=>/SNAPPED|LOOSE|TORE|KINKED/.test(f.text)))shown=true}
   check(state==='lost'||state==='ready','fish lost '+state);check(shown,'the reason shows '+note);radio=null;radioQueue=[];reset()}
  time=keepT;still=keepStill;Object.assign(shadow,keepShadow);floats=[];floatQueue=[]
  const c0=data.casts;data.casts=0;check(!tipsKnown(),'tips at first');data.casts=9;check(tipsKnown(),'tips step aside');data.busy=true;check(!tipsKnown(),'busy keeps tips');data.busy=false;data.casts=c0}
 // Boss fish. A shadow crosses, a cast near it is taken, and each has its own trick.
 {const t0=time,coins0=data.coins
  reset();life.off=false;shadow.fish=-1;shadow.next=240;guided=true;for(let i=0;i<300;i++)shadowStep(1);check(shadow.fish<0,'no boss during the guide');guided=false
  let wait=0;while(shadow.fish<0&&wait<400){shadowStep(1);wait++}
  check(wait>=239&&wait<=241&&shadow.fish===TOLL,'first shadow after four minutes '+wait)
  let cross=0;while(shadow.fish>=0&&cross<200){shadowStep(.5);cross+=.5}
  check(cross>60&&cross<90&&shadow.next>=540&&shadow.next<=660,'crossing '+cross+' '+shadow.next);life.off=true
  const take=f=>{shadow.fish=f;shadow.x=1250;shadow.y=shadow.y0=450;shadow.t=5;shadow.pull=0}
  take(COIL);reset();x=1500;y=650;castLure();advance(.5);check(state==='wait'&&shadow.pull===0,'a far cast is ignored')
  take(COIL);reset();x=1290;y=460;castLure();until(()=>state!=='wait',4);check(state==='bite'&&fish===COIL&&shadow.fish<0&&boss===-1,'shadow takes the lure '+state+' '+fish)
  advance(2);check(state==='lost'&&shadow.again===COIL&&shadow.next<=210,'a missed boss comes back '+shadow.again+' '+shadow.next)
  // One bot per trick, then the same fight with the trick ignored.
  const runs=()=>{held=phase!=='warn'&&!(phase==='run')&&tension<.8;if(phase==='run'&&swim.window>0)answer();else if(phase==='rest')aim=470}
  const toll=()=>{runs();if(giant.lead>0||giant.hit>0)held=false}
  const coil=()=>{held=phase==='rest'&&tension<.8;aim=giant.way>0?290:650}
  const eater=()=>{runs();if(sky.out>0)lampKey()}
  const bossFight=(f,bot)=>{let near=1e9,halves=0,top=0;const end=fightTo(f,-1,()=>{bot();if(giant.hp>0)near=Math.min(near,dist);if(giant.half)halves=1;top=Math.max(top,swim.z)},14400);return {end,near,halves,top}}
  for(const [f,bot] of [[TOLL,toll],[COIL,coil],[EATER,eater]]){
   const name=species[f][0],r=bossFight(f,bot)
   check(r.end==='net'&&giant.hp===0&&r.halves&&r.near>=149&&r.top>100,'beat '+name+' '+JSON.stringify(r)+' '+note)
   check(fightTime>25&&fightTime<100,'length '+name+' '+fightTime);log.push([name,fightTime.toFixed(1),counters])
   data.streak=0;const c0=data.coins;until(()=>inGold(netPosition()),3);press()
   check(state==='caught'&&data.records[name].n===1&&data.coins-c0>=750&&panel.textContent.includes('BOSS BEATEN')&&!giant&&sky.out<=0,'land '+name+' '+(data.coins-c0));closePanel()
  }
  bossFight(TOLL,toll);data.streak=0;const c1=data.coins;until(()=>inGold(netPosition()),3);press();check(data.coins-c1<500,'a rematch pays less '+(data.coins-c1));closePanel()
  check(bossFight(TOLL,()=>{runs();if(giant.lead>0||giant.hit>0)held=true}).end==='lost'&&note.includes('SNAPPED'),'ignoring the bell '+note)
  check(bossFight(COIL,()=>{coil();aim=470}).end==='lost'&&note.includes('KINKED'),'ignoring the twist '+note)
  {let top=0,r=bossFight(EATER,()=>{runs();top=Math.max(top,giant.dark);if(giant.dark>0)held=true})
   check(r.end==='lost'&&top>.5&&sky.out<=0&&!giant,'reeling in the dark '+r.end+' '+note+' '+top)}
  // Under water the fish is tinted in one pass. A filter on every rectangle used gigabytes of graphics memory.
  for(const f of [1,TOLL,COIL,EATER]){
   fish=f;weight=1;x=1200;y=460;enter('bite');press();if(f>=TOLL)giant.dark=f===EATER?2:0
   let filtered=0;const fill=c.fillRect,image=c.drawImage
   c.fillRect=function(...a){if(c.filter!=='none')filtered++;return fill.apply(c,a)};c.drawImage=function(...a){if(c.filter!=='none')filtered++;return image.apply(c,a)}
   tackle();hud();delete c.fillRect;delete c.drawImage;check(filtered===1&&c.filter==='none','one filtered draw '+species[f][0]+' '+filtered);lose('X','Y')}
  sky.out=0
  // The lantern cannot be put out to cheat a stun.
  fish=EATER;weight=80;x=1400;y=460;enter('bite');press();sky.out=0;lampKey();check(sky.out<=0,'no free stun');lose('X','Y')
  reset();book();check(/Bosses/.test(panel.innerText)&&panel.innerText.includes('The Tollkeeper'),'boss journal');closePanel()
  shadow.fish=-1;shadow.next=1e9;data.coins=coins0;data.streak=0;time=t0;aim=470;rod=0;reset()}
 // Rare fish: shorter bite, 12 gold segments instead of 18, faster net.
 boss=-1;fish=1
 const common=[inGold(7/32),biteWindow(),netSpeed()]
 fish=7
 check(common[0]&&!inGold(9.9/32)&&inGold(10/32)&&inGold(21.9/32)&&!inGold(22/32)&&biteWindow()<common[1]&&netSpeed()>common[2],'rare windows')
 fish=1;boss=5;check(!inGold(9/32),'legends are rare');boss=-1
 // Glasseye taps twice; striking the second tap still spooks it.
 fish=6;boss=6;tapsLeft=2;enter('tap');advance(1.1);check(state==='tap','second tap')
 press();check(state==='lost'&&note.includes('SPOOKED'),'glasseye spooks')
 fish=6;boss=6;tapsLeft=2;enter('tap');advance(2.2);check(state==='bite','glasseye takes after two taps')
 boss=-1
 // Trophies pay only once.
 data.trophies={}
 fish=0;boss=-1;weight=1.15;accurate=perfect=true;counters=2;mistakes=0;fightTime=5
 data.streak=0;let c0=data.coins;land();closePanel();const first=data.coins-c0
 data.streak=0;c0=data.coins;fish=0;land();closePanel();const second=data.coins-c0
 check(first-second===240&&data.trophies.Bluegill.join()==='1,1,1','trophy bonus once '+first+' '+second)
 // Oddities, the lantern, the moon and the Lantern fish.
 // Earlier casts may already have turned one up; a new find adds at most one.
 const odd0=data.odd.length;oddity();check(panel.open&&data.odd.length>=1&&data.odd.length-odd0<=1,'oddity');closePanel()
 // Three casts into the torii reflection ring the bell and pay once.
 let c1=data.coins
 for(let k=0;k<3;k++){reset();x=TORII_X;y=300;castLure()}
 check(data.eggs.includes('bell')&&data.coins===c1+25&&bell>0,'torii bell')
 for(let k=0;k<3;k++){reset();x=TORII_X;y=300;castLure()}
 check(data.coins===c1+25,'bell pays once')
 // Dawn clears the sky.
 reset();const t0=time;time=DAWN_TIME+200;sky.target=1;skyStep(1/30)
 check(data.eggs.includes('dawn')&&sky.target===0,'dawn');time=t0;dawnSeen=false
 reset();blowOut();check(sky.out>0,'lantern out');relight();check(sky.out===0,'relight')
 sky.target=sky.rain=0;sky.next=999;moonStreak=0
 for(let k=0;k<3;k++){reset();x=1300;y=460;castLure()}
 check(lanternReady,'moon path')
 speed=1;press();until(()=>state!=='wait',6);release()
 check(state==='bite'&&fish===LANTERN,'lantern fish rises '+state+' '+fish)
 sky.next=1e9;sky.target=sky.rain=.35
 // The night worsens: heavy rain and lightning arrive late.
 reset();sky.night=1400;sky.next=0;let wet=0,flashes=0
 for(let i=0;i<300*30;i++){skyStep(1/30);wet=Math.max(wet,sky.rain);if(sky.flash>.8)flashes++}
 check(wet>.7&&flashes>0,'storm '+wet+' '+flashes)
 // Shop pictures and cosmetics.
 data.coins=1000;shop()
 const imgs=[...panel.querySelectorAll('img')]
 check(imgs.length===25&&imgs.every(i=>i.src.startsWith('data:image/png')),'shop pictures')
 panel.querySelector('[data-id="chartreuse"]').click()
 check(data.lure==='chartreuse'&&data.coins===800&&data.owned.includes('chartreuse'),'buy lure')
 // Anglers: the raincoat is free and in use; the others cost coins once and change looks only.
 {const row=id=>panel.querySelector('[data-slot="angler"][data-id="'+id+'"]')
  check(Object.keys(anglers).length===7&&row('raincoat').disabled&&anglerId()===''&&boatArt()===boat,'raincoat by default')
  row('ginger').click();check(data.angler==='ginger'&&data.coins===550&&anglerId()==='ginger','buy cat '+data.coins)
  row('capy').click();check(data.angler==='capy'&&data.coins===50&&row('gym').disabled,'cannot afford the next '+data.coins)
  row('raincoat').click();row('ginger').click();check(data.angler==='ginger'&&data.coins===50,'switching is free')
  const full=(cv,n)=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.filter((v,i)=>i%4===3&&v>200).length>n
  for(const id of Object.keys(anglers).slice(1)){
   data.angler=id
   check(full(anglerSprite(id,'body'),7000)&&full(anglerSprite(id,'body','shut'),7000)&&full(anglerSprite(id,'legs'),900),'drawn '+id)
   check(boatArt()!==boat&&boatArt()===boatArt(),'reflection '+id);crew()
  }
  data.angler='nobody';check(anglerId()==='','unknown angler falls back');data.angler='raincoat'}
 closePanel();book();check(/Legends/.test(panel.innerText)&&/Oddities/.test(panel.innerText),'journal sections');closePanel()
 data=JSON.parse(saved);save();reset()
 return log
})
console.log('PASS unlocks, new lures and fights, legends, trophies, oddity, lantern, moon, storm, shop',v5)
await p.keyboard.type('loon')
assert(await p.evaluate(()=>data.eggs.includes('loon')))
await p.evaluate(()=>{panel.close();reset()})
for(let i=0;i<5;i++)await mouse.click(380*1152/1672,400*648/941)
assert.deepEqual(await p.evaluate(()=>[data.eggs.includes('thermos'),state]),[true,'ready'])
console.log('PASS loon and thermos')
// Cabin lights and the frog in the net respond to real clicks.
const toPage=(u,v)=>[u*1152/1672,v*648/941]
await mouse.click(...toPage(520,93))
await mouse.click(...toPage(1512,98))
await mouse.click(...toPage(196,405));await mouse.click(...toPage(196,405));await mouse.click(...toPage(196,405))
assert.deepEqual(await p.evaluate(()=>[data.eggs.includes('cabins'),data.eggs.includes('frog'),frogHop>=0,state]),[true,true,true,'ready'])
console.log('PASS cabin lights and frog')
// An old version 1 save keeps its progress and earns trophies from its records.
await p.evaluate(()=>localStorage.setItem(key,JSON.stringify({coins:50,streak:0,best:3,records:{Bluegill:{n:2,kg:1.1,score:80,grade:'A'}},gear:[1,0,0],mute:false,trained:true})))
await p.reload()
await p.waitForFunction(()=>time>.1)
assert.deepEqual(await p.evaluate(()=>[data.v,data.coins,data.gear[0],data.trophies.Bluegill.join(),data.lure,unlocked(5)]),[2,50,1,'1,1,1','red',false])
console.log('PASS version 1 save migration')
await p.addInitScript(()=>{
 window.AudioContext=class {constructor(){throw Error('No audio')}}
 HTMLCanvasElement.prototype.setPointerCapture=()=>{throw Error('No capture')}
})
await p.reload()
await p.evaluate(()=>{data.story.off=true})
await p.click('#play')
await mouse.move(820,307);await mouse.down()
await p.waitForFunction(()=>state==='charge')
await mouse.up()
await p.waitForFunction(()=>state==='flight'||state==='wait')
console.log('PASS audio and pointer capture fallback')
console.log('PASS guided and standard first net misses, slack, snap, late, early retrieve, shop, five max-weight fights',result)
}finally{server.close();await browser.close()}
})()

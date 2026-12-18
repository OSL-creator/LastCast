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
const calmSky=()=>p.evaluate(()=>{sky.next=sky.nextOut=1e9;sky.target=sky.rain=.35})
await calmSky()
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
  const expected=JSON.stringify({...data,streak:0})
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
   if(phase==='run')steer(dir>0?260:690)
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
 lifts();check(state==='tap'&&fish===6,'walleye tap '+state+' '+fish)
 press();check(state==='lost'&&note.includes('SPOOKED'),'striking the tap spooks')
 lifts();until(()=>state!=='tap',2);check(state==='bite'&&fish===6,'walleye second pull')
 // Muskellunge: wide rod sweeps while winding on fast.
 data.trophies={Bluegill:[1,1,1],'Rainbow trout':[1,1,1],'Largemouth bass':[1,1,0]}
 check(unlocked(7)&&trophyCount()===8,'musky unlock at 8 trophies')
 speed=2;cast();press()
 for(let i=0;i<4*120&&state==='wait';i++){aim=470+190*Math.sin(i/120*Math.PI*2/.8);step(1/120)}
 release();check(state==='bite'&&fish===7,'musky sweeps '+state+' '+fish)
 aim=470;rod=0
 // Fights for each new species and every legend.
 function fightTo(f,b,strategy){
  fish=f;weight=species[f][1]*.9;x=1500;y=460;enter('bite');boss=b;press()
  for(let j=0;j<6000&&state==='fight';j++){strategy();step(1/120)}
  return state
 }
 function normal(){held=phase!=='warn'&&!swim.snag;if(phase==='run')steer(dir>0?260:690)}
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
  const end=fightTo(bosses[b].fish,b,bosses[b].fish===5?pump:normal)
  check(end==='net',bosses[b].name+' '+end+' '+note)
  log.push([bosses[b].name,fightTime.toFixed(1),counters,swim.run])
  if(b===2)check(swim.weeds!==undefined,'duchess snags')
  until(()=>inGold(netPosition()),3);press();check(state==='caught','land '+bosses[b].name)
  closePanel()
 }
 check(Object.keys(data.bosses).length===5&&data.coins>coins+1500,'legends recorded and paid '+(data.coins-coins))
 // Trophies pay only once.
 data.trophies={}
 fish=0;boss=-1;weight=1.15;accurate=perfect=true;counters=2;mistakes=0;fightTime=5
 data.streak=0;let c0=data.coins;land();closePanel();const first=data.coins-c0
 data.streak=0;c0=data.coins;fish=0;land();closePanel();const second=data.coins-c0
 check(first-second===240&&data.trophies.Bluegill.join()==='1,1,1','trophy bonus once '+first+' '+second)
 // Oddities, the lantern, the moon and the Lantern fish.
 oddity();check(data.odd.length===1&&panel.open,'oddity');closePanel()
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
 check(imgs.length===11&&imgs.every(i=>i.src.startsWith('data:image/png')),'shop pictures')
 panel.querySelector('[data-id="chartreuse"]').click()
 check(data.lure==='chartreuse'&&data.coins===800&&data.owned.includes('chartreuse'),'buy lure')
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
await p.click('#play')
await mouse.move(820,307);await mouse.down()
await p.waitForFunction(()=>state==='charge')
await mouse.up()
await p.waitForFunction(()=>state==='flight'||state==='wait')
console.log('PASS audio and pointer capture fallback')
console.log('PASS guided and standard first net misses, slack, snap, late, early retrieve, shop, five max-weight fights',result)
}finally{server.close();await browser.close()}
})()

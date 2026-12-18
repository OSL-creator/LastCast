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

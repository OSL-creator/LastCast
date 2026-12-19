// Counters by real mouse movement, and the whole game by touch alone on an emulated phone.
// node test-touch.cjs [part ...]   Parts: cards cards2 mouse phone fish1 fish2 fish3 bosses1 bosses2 bosses3 upright
// SHOTS=folder saves screenshots.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={'.js':'text/javascript','.png':'image/png','.html':'text/html','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{
 const file=path.join(__dirname,path.basename(req.url.split('?')[0])||'index.html'),mime=types[path.extname(file)]
 if(!mime||!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',mime);fs.createReadStream(file).pipe(res)
})
const PHONE={viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true}
// The same phone with its page stuck upright: the game draws itself sideways.
const UPRIGHT={...PHONE,viewport:{width:390,height:844}}
let browser,home
async function open(options,init){
 const ctx=await browser.newContext(options),p=await ctx.newPage()
 p.errors=[];p.on('pageerror',e=>p.errors.push(String(e)))
 if(init)await p.addInitScript(init)
 await p.goto(process.env.URL||home);await p.waitForFunction(()=>time>.15)
 // Steady weather, no chance visitors, everything unlocked, no legends.
 await p.evaluate(()=>{
  data.story.off=true;sky.next=sky.nextOut=1e9;sky.target=sky.rain=.35;life.off=true;shadow.fish=-1;shadow.next=1e9;pickLegend=()=>-1
  for(const s of species.slice(0,5))data.records[s[0]]={n:3,kg:1,score:50,grade:'C'}
  data.trophies={Bluegill:[1,1,1],'Rainbow trout':[1,1,1],'Largemouth bass':[1,1,1]};data.trained=true;guided=false})
 return p
}
const shot=(p,name)=>process.env.SHOTS&&p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})

// Every finger that is down, sent together the way a touchscreen reports them.
// Positions are in the game's own directions, whichever way it is drawn.
async function fingers(p){
 const cdp=await p.context().newCDPSession(p),on=new Map()
 const tall=()=>{const v=p.viewportSize();return v.height>v.width?v.width:0}
 const pt=(id,[x,y])=>tall()?{id,x:tall()-y,y:x}:{id,x,y}
 const send=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...on].map(([id,at])=>pt(id,at))})
 const f={
  async down(id,x,y){on.set(id,[x,y]);await send('touchStart')},
  async move(id,x,y){on.set(id,[x,y]);await send('touchMove')},
  // A lift names only the finger that left.
  async up(id){const q=on.get(id);if(on.delete(id))await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[pt(id,q)]})},
  has:id=>on.has(id),at:id=>on.get(id),
  async box(sel){const b=await p.locator(sel).boundingBox(),t=tall();return t?{x:b.y,y:t-b.x-b.width,width:b.height,height:b.width}:b},
  async center(sel){const b=await f.box(sel);return [b.x+b.width/2,b.y+b.height/2]},
  async tap(sel,id=5){const [x,y]=await f.center(sel);await f.down(id,x,y);await f.up(id)}}
 return f
}

// Put a fight at the start of a run that asks for one move, and hold it there.
const pose=(p,way,phaseNow='run')=>p.evaluate(([way,phaseNow])=>{
 if(panel.open)closePanel()
 fish=1;boss=-1;weight=2;x=1200;y=460;enter('bite');press();release();boss=-1
 dir=way==='down'?-1:1;startRun();phase=phaseNow;remaining=1e3;counter=false;counters=0
 swim.window=phaseNow==='run'?1e3:0;swim.launch=false;tension=.5;ask=way;swingReset();swing.wrong=-9
 particles=[]
},[way,phaseNow])
const result=p=>p.evaluate(()=>counters)
const moves={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}

async function mouse(){
 const p=await open({viewport:{width:1254,height:706}}),m=p.mouse
 assert.equal(await p.evaluate(()=>phone),false)
 await p.click('#play')
 // Wherever the mouse starts, only movement the way the arrow points counts.
 const starts=[[400,120],[627,353],[900,600]]
 for(const [way,[dx,dy]] of Object.entries(moves))for(const [sx,sy] of starts){
  await m.move(sx,sy);await pose(p,way)
  for(const [other,[ox,oy]] of Object.entries(moves))if(other!==way&&!(ox===dx&&oy===dy)){
   // Out the wrong way and back again, quickly and then slowly.
   for(const wait of [0,450]){
    await m.move(sx+ox*70,sy+oy*70,{steps:5});await p.waitForTimeout(wait);await m.move(sx,sy,{steps:5})
    assert.equal(await result(p),0,other+' counted as '+way+' from '+[sx,sy]+' after '+wait)
   }
  }
  // A wrong start can still be put right by carrying on past where it began.
  await m.move(sx-dx*70,sy-dy*70,{steps:5});assert.equal(await p.evaluate(()=>time-swing.wrong<.5),true,'wrong way shown')
  await m.move(sx+dx*70,sy+dy*70,{steps:8});assert.equal(await result(p),1,'corrected '+way)
  await m.move(sx,sy)
  await pose(p,way);await m.move(sx+dx*70,sy+dy*70,{steps:5})
  assert.equal(await result(p),1,way+' did not count from '+[sx,sy])
 }
 console.log('PASS mouse: up, down, left and right count only when the mouse really moves that way')
 // A shake needs three strokes; one sweep is not enough.
 await m.move(600,350);await pose(p,'shake');await m.move(700,350,{steps:4});assert.equal(await result(p),0)
 for(const x of [640,700,640])await m.move(x,350,{steps:3})
 assert.equal(await result(p),1,'shake')
 // Arrow keys do the same.
 for(const [way,key] of [['up','ArrowUp'],['down','ArrowDown'],['left','ArrowLeft'],['right','ArrowRight']]){
  await pose(p,way);await p.keyboard.press(way==='left'?'ArrowRight':'ArrowLeft');if(way!=='left')assert.equal(await result(p),0)
  await p.keyboard.press(key);assert.equal(await result(p),1,key)
 }
 await pose(p,'shake');for(const k of ['ArrowLeft','ArrowRight','ArrowLeft'])await p.keyboard.press(k)
 assert.equal(await result(p),1,'shake keys')
 // A move made during the warning is kept for the run.
 await m.move(600,350);await pose(p,'left','warn');await m.move(500,350,{steps:4});assert.equal(await result(p),0)
 await p.evaluate(()=>{remaining=0});await p.waitForFunction(()=>counters===1,null,{timeout:6000})
 console.log('PASS mouse: shake, arrow keys, early moves')
 const rules=await p.evaluate(()=>{
  const seen={},check=(ok,m)=>{if(!ok)throw Error(m)}
  hand=null;guided=false;fish=1;dir=1
  for(let i=0;i<4000;i++){askMove();seen[ask]=(seen[ask]||0)+1}
  check(['up','left','right','shake'].every(k=>seen[k]>300)&&!seen.down,'mix '+JSON.stringify(seen))
  guided=true;for(let i=0;i<200;i++){askMove();check(ask==='up','the first catch stays simple')}guided=false
  // A mouse at the top edge is never asked to go up.
  hand={x:600,y:4,need:45,l:0,r:1254,t:0,b:706};for(let i=0;i<500;i++){askMove();check(ask!=='up','no room above')}
  hand=null
  // Routine text waits for the last line to be read; text that matters does not.
  state='fight';time=500;steadyText('LET GO');time+=.3
  check(steadyText('HOLD TO REEL')==='LET GO','kept for reading');check(steadyText('REEL NOW!')==='REEL NOW!','urgent at once')
  time+=READ_TIME;check(steadyText('HOLD TO REEL')==='HOLD TO REEL','then moves on')
  return seen})
 // Measure how long each control line really stays up through live fights.
 const stays=await p.evaluate(()=>{
  const out=[];let last='',t=0
  fxSeed=7;askSeed=99
  for(const f of [0,1,2,4]){
   fish=f;weight=species[f][1]*.8;x=1500;y=460;enter('bite');press();boss=-1;last=''
   for(let j=0;j<6000&&state==='fight';j++){
    held=phase!=='warn'&&!canCounter();
    // Answer a quarter of a second after each arrow lights, as a quick player would.
    if(canCounter()&&swim.window<(swim.reversed?.5:.7)){steer(dir>0?260:690);counterHit()}
    step(1/120);if(state!=='fight')break
    if(j%2===0)hud()
    if(steady.text!==last){if(last)out.push([last,+(time-t).toFixed(2)]);last=steady.text;t=time}
   }
  }
  return out})
 const times=stays.map(s=>s[1]).sort((a,b)=>a-b)
 assert(times[0]>=.5,'control text flashed by: '+JSON.stringify(stays.filter(s=>s[1]<.5)))
 console.log('PASS mouse: move mix '+JSON.stringify(rules)+', control lines stay '+times[0]+' s at least, '+times[times.length>>1]+' s typically')
 // With nothing affordable the shop still opens at the top.
 await p.evaluate(()=>{reset();data.coins=0;shop()})
 assert.equal(await p.evaluate(()=>panel.scrollTop),0);assert.equal(await p.evaluate(()=>panel.scrollHeight>panel.clientHeight),true)
 await p.evaluate(()=>closePanel())
 for(const way of ['left','shake','up']){await pose(p,way);await p.waitForTimeout(120);await shot(p,'mouse-'+way)}
 await pose(p,'right','warn');await p.waitForTimeout(120);await shot(p,'mouse-warn')
 assert.deepEqual(p.errors,[]);console.log('PASS mouse: shop opens at the top, no page errors')
}

async function phoneScreens(){
 const p=await open(PHONE),f=await fingers(p)
 assert.equal(await p.evaluate(()=>phone),true);await shot(p,'phone-title')
 await p.tap('#play');await p.waitForTimeout(200)
 const sizes=[['se',568,320],['small',667,375],['safari',844,331],['wide',932,430],['tablet',1024,768],['upright-se',320,568],['upright-safari',390,664],['upright',390,844],['upright-wide',430,932]]
 const notes=[]
 for(const [name,width,height] of sizes){
  await p.setViewportSize({width,height});await p.waitForTimeout(120)
  const bad=await p.evaluate(()=>{
   // Draw every screen and record where its text lands.
   const problems=[],small=[],raw=c.fillText,again=()=>{padLook='';padStep(0);hud()}
   let drawn=[]
   c.fillText=function(s,u,v){const m=c.measureText(s),px=parseFloat(c.font.match(/([\d.]+)px/)[1]);drawn.push({s,l:u-m.width/2,r:u+m.width/2,t:v-px*.74,b:v+px*.1,css:px*view.k});return raw.apply(c,arguments)}
   const look=(where,n=1)=>{
    for(let i=0;i<n;i++){floats=[];floatQueue=[];steady={text:'',t:0,state:''};again()}
    drawn=[];hud();audit(where)}
   const audit=where=>{
    for(const d of drawn){
     if(d.l<0||d.r>W||d.t<-4||d.b>H+4)problems.push(where+': cut off "'+d.s+'"')
     if(d.css<10.5)small.push(where+': '+d.css.toFixed(1)+'px "'+d.s+'"')
     for(const b of view.blocks)if(d.l<b.r&&d.r>b.l&&d.t<b.b&&d.b>b.t)problems.push(where+': under a control "'+d.s+'"')
     if(/click|mouse|wheel|\bkey\b|press [a-z]\b/i.test(d.s))problems.push(where+': desktop wording "'+d.s+'"')}
    drawn.forEach((a,i)=>drawn.slice(i+1).forEach(b=>{if(a.s!==b.s&&Math.min(a.r,b.r)-Math.max(a.l,b.l)>6&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>5)problems.push(where+': "'+a.s+'" over "'+b.s+'"')}))}
   panel.open&&closePanel();data.chum=3;data.streak=12;sky.out=5
   reset();look('ready');shadow.fish=18;look('shadow');shadow.fish=-1;guided=true;look('guided');guided=false
   press();power=.5;look('charge')
   x=1300;y=450;castLure();look('wait');lure.target=2;look('investigating');lure.following=true;look('following')
   for(const f of [1,7,18,13]){fish=f;boss=-1;garFirst=f===13?.1:-1;x=1500;y=f===1?300:600;enter('bite');look('bite '+f)}
   garFirst=-1
   for(const f of species.keys())for(const [ph,way] of [['rest','up'],['warn','left'],['run','up'],['run','down'],['run','shake'],['run','right']]){
    fish=f;boss=-1;weight=2;x=1200;y=460;enter('bite');press();boss=-1;if(state!=='fight'){press()}
    if(state!=='fight')continue
    phase=ph;counter=false;swim.window=ph==='run'?1:0;ask=way;swingReset();dist=300
    for(const t of [.5,.1,.95]){tension=t;look(species[f][0]+' '+ph+' '+way+' '+t)}
    tension=.5;counter=true;look(species[f][0]+' countered')}
   fish=COIL;enter('bite');press();giant.card=0;giant.twist=.8;giant.way=1;rod=0;phase='rest';look('coil twist')
   fish=EATER;enter('bite');press();giant.card=3;giant.dark=2;look('eater dark')
   fish=7;eight={done:1,want:1,cx:1200,cy:450,need:4,a0:0,t0:-1};enter('eight');look('eight')
   enter('net');look('net');fish=1;look('net trout')
   // Messages, on their own and stacked three deep.
   const said=['THE WIND TOOK THE LANTERN  /  PRESS L','LANTERN OUT  /  PRESS L TO RELIGHT','MAKE A WISH  /  YOUR NEXT FISH WILL BE BIGGER','A HOT CUP FROM THE THERMOS. CHEERS.','SOMETHING HUGE IS MOVING UNDER THE WATER','THREW THE HOOK  /  BOW TO THE JUMP  /  LET GO WHILE IT LEAPS','MISSED BITE  /  CLICK ON HOOK','LEGEND · THE DUCHESS  /  DIVES INTO THE WEEDS','LEGEND · SUNNY JIM  /  DARTS SO FAST COUNTERS ARE HALF AS LONG']
   for(const st of ['ready','wait'])for(let i=0;i<said.length;i++){
    if(st==='ready')reset();else{x=1300;y=450;castLure()}
    floats=[];floatQueue=[];again();for(let k=0;k<3;k++)say(said[(i+k)%said.length],2.4)
    for(let k=0;k<200;k++)floatStep(1/120)
    drawn=[];floatDraw();audit('messages '+st+' '+i)}
   floats=[];delete c.fillText;sky.out=0
   // Cards: no desktop wording, nothing wider than the card, the last button always in reach.
   const cards={tonight,endNight,backup,pause,settings,book,shop,help:()=>document.querySelector('#help').onclick(),caught:()=>{fish=5;boss=-1;enter('net');land()}}
   for(const [name,show] of Object.entries(cards)){
    show()
    if(/click|mouse|wheel|\bpress\b/i.test(panel.innerText))problems.push('card '+name+': '+panel.innerText.match(/.{0,30}(click|mouse|wheel|\bpress\b).{0,20}/i)[0])
    const r=area(panel),q=area(panel.querySelector('footer')),wide=Math.max(innerWidth,innerHeight),high=Math.min(innerWidth,innerHeight)
    if(panel.scrollWidth>panel.clientWidth+1||r.left<0||r.right>wide||r.top<0||r.bottom>high+1)problems.push('card '+name+' does not fit')
    if(q.bottom>r.bottom+2||q.top<r.top)problems.push('card '+name+' buttons out of reach')
    if(panel.scrollTop)problems.push('card '+name+' opens scrolled down')
    for(const b of panel.querySelectorAll('button'))if(b.offsetHeight<43)problems.push('card '+name+' small button '+b.textContent)
    closePanel()}
   // Thumb controls: big enough, on screen and apart.
   data.chum=3;sky.out=5;x=1300;y=450;castLure();padLook='';padStep(0)
   const all=['#pad-rod','#pad-act','#pad-flick','#pad-pace','#pad-light','#pad-chum','#tonight','#book','#shop','#pause'].map(q=>[q,area(document.querySelector(q))]),wide=Math.max(innerWidth,innerHeight),high=Math.min(innerWidth,innerHeight)
   all.forEach(([q,r],i)=>{
    if(r.width<44||r.height<44||r.left<0||r.top<0||r.right>wide+.5||r.bottom>high+.5)problems.push(q+' '+[r.left,r.top,r.width,r.height].map(Math.round))
    all.slice(i+1).forEach(([o,s])=>{if(r.left<s.right&&s.left<r.right&&r.top<s.bottom&&s.top<r.bottom)problems.push(q+' overlaps '+o)})})
   if(view.blocks.length!==6)problems.push('controls the text must avoid: '+view.blocks.length)
   return {problems:[...new Set(problems)],small:[...new Set(small)]}
  })
  if(bad.problems.length)notes.push(name+' '+width+'x'+height+'\n   '+bad.problems.slice(0,14).join('\n   ')+(bad.problems.length>14?'\n   … '+bad.problems.length:''))
  if(bad.small.length)notes.push(name+' small text\n   '+bad.small.slice(0,6).join('\n   '))
  await shot(p,'phone-'+name+'-wait')
  await p.evaluate(()=>{sky.out=0});await pose(p,'left');await p.waitForTimeout(150);await shot(p,'phone-'+name+'-fight')
  await p.evaluate(()=>{reset();sky.out=0;shop()});await shot(p,'phone-'+name+'-shop');await p.evaluate(()=>closePanel())
 }
 assert.deepEqual(notes,[],'\n'+notes.join('\n'))
 console.log('PASS phone: text, cards and controls fit at '+sizes.map(s=>s[1]+'x'+s[2]).join(', '))
 // Swipes: each way on the rod control and on the lake, wrong ways refused.
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(150)
 const [rx,ry]=await f.center('#pad-rod')
 for(const [sx,sy,where] of [[rx,ry,'rod'],[430,150,'lake']])for(const [way,[dx,dy]] of Object.entries(moves)){
  await pose(p,way)
  await f.down(1,sx,sy);for(let i=1;i<=4;i++)await f.move(1,sx-dx*i*10,sy-dy*i*10);await f.up(1)
  assert.equal(await result(p),0,where+' swipe the wrong way for '+way)
  await pose(p,way);await f.down(1,sx,sy);for(let i=1;i<=4;i++)await f.move(1,sx+dx*i*10,sy+dy*i*10);await f.up(1)
  assert.equal(await result(p),1,where+' swipe '+way)
 }
 await pose(p,'shake');await f.down(1,rx,ry);for(const d of [25,-5,25,-5])await f.move(1,rx+d,ry);await f.up(1)
 assert.equal(await result(p),1,'thumb shake')
 // Two thumbs: lifting or losing one never releases the other.
 await pose(p,'up','rest');const [ax,ay]=await f.center('#pad-act')
 await f.down(1,rx,ry);await f.down(2,ax,ay);assert.equal(await p.evaluate(()=>held),true)
 await f.up(1);assert.equal(await p.evaluate(()=>held),true,'reel stays on when the rod thumb lifts')
 await f.down(1,rx,ry);await f.up(2);assert.equal(await p.evaluate(()=>held),false,'reel stops when its own thumb lifts');await f.up(1)
 // A touch on the lake never reels, casts or nets.
 for(const st of ['ready','net']){await p.evaluate(st=>{st==='ready'?reset():enter(st)},st);await f.down(3,500,200);await f.up(3);assert.equal(await p.evaluate(()=>state),st)}
 // The lantern and chum buttons, and dozing.
 await p.evaluate(()=>{reset();sky.out=1e9;data.chum=2});await p.waitForTimeout(80)
 await f.tap('#pad-light');assert.equal(await p.evaluate(()=>sky.out<=0),true);await f.tap('#pad-chum');assert.equal(await p.evaluate(()=>data.chum),1)
 await p.evaluate(()=>{asleep=true});await f.down(2,ax,ay);assert.deepEqual(await p.evaluate(()=>[asleep,state]),[false,'ready']);await f.up(2)
 console.log('PASS phone: swipes, shake, two thumbs, lake touches, LIGHT, CHUM, waking')
 // A turn the browser never announces is still noticed, both ways, and lets go of a cast.
 await p.evaluate(()=>addEventListener('resize',e=>e.stopImmediatePropagation(),true))
 await f.down(2,ax,ay);assert.equal(await p.evaluate(()=>state),'charge')
 await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>tilted&&state==='ready',null,{timeout:2000});await f.up(2)
 const t0=await p.evaluate(()=>time);await p.waitForFunction(t=>time>t+.2,t0,{timeout:3000});await shot(p,'phone-upright')
 // Upright: both thumbs and swipes follow the sideways picture, and cards scroll with the finger.
 {const [ux,uy]=await f.center('#pad-rod')
  for(const [way,[dx,dy]] of Object.entries(moves)){
   await pose(p,way);await f.down(1,ux,uy);for(let i=1;i<=4;i++)await f.move(1,ux-dx*i*10,uy-dy*i*10);await f.up(1);assert.equal(await result(p),0,'upright wrong way for '+way)
   await pose(p,way);await f.down(1,ux,uy);for(let i=1;i<=4;i++)await f.move(1,ux+dx*i*10,uy+dy*i*10);await f.up(1);assert.equal(await result(p),1,'upright swipe '+way)}
  await p.evaluate(()=>{reset();shop()});await f.down(4,400,300);for(let i=1;i<=6;i++)await f.move(4,400,300-i*25);await f.up(4)
  assert.equal(await p.evaluate(()=>Math.round(panel.scrollTop)),150,'card scrolls');await f.tap('dialog footer button');await p.waitForFunction(()=>!panel.open,null,{timeout:2000})
  // A swipe that starts on a price scrolls; it never buys.
  await p.evaluate(()=>{data.coins=500;shop()});const bill=()=>p.evaluate(()=>JSON.stringify([data.coins,data.chum,data.odd.length,panel.querySelectorAll('.row').length])),before=await bill(),price=await f.center('dialog .row button >> nth=0')
  for(const step of [4,5,12]){await p.evaluate(()=>{panel.scrollTop=0});await f.down(4,...price);for(let i=1;i<=3;i++)await f.move(4,price[0],price[1]-i*step);await f.up(4);await p.waitForTimeout(120)}
  assert.equal(await bill(),before,'swipe on a price bought something');
  // A tap with a slight wobble still buys.
  await p.evaluate(()=>{panel.scrollTop=0});await f.down(4,...price);await f.move(4,price[0]+2,price[1]-3);await f.up(4);await p.waitForTimeout(150);assert.notEqual(await bill(),before,'tap on a price');await shot(p,'phone-upright-shop');await f.tap('dialog footer button');await p.waitForFunction(()=>!panel.open,null,{timeout:2000})
  // The lantern sits where it is drawn.
  const lamp=await p.evaluate(()=>{sky.out=0;const r=area(canvas);return [r.left+565*r.width/W,r.top+380*r.height/H]});await f.down(3,...lamp);await f.up(3);assert.equal(await p.evaluate(()=>sky.out>0),true,'lantern tap')}
 await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>!tilted,null,{timeout:2000});await p.evaluate(()=>{sky.out=0;reset()})
 // A mouse brings the desktop game back, and a touch brings the controls back.
 await p.mouse.move(400,200);assert.deepEqual(await p.evaluate(()=>[phone,pad.hidden]),[false,true])
 await f.down(3,500,200);await f.up(3);assert.equal(await p.evaluate(()=>phone),true)
 // A slow phone drops to less detail and keeps playing; a screen held at 30 does not.
 const slow=async cost=>p.evaluate(async cost=>{
  reset();setDetail(0);Object.assign(detail,{n:0,t:0,first:0,settled:0})
  const real=lakeView;lakeView=()=>{const end=performance.now()+eval(cost);while(performance.now()<end);real()}
  const seen=[];for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,100));if(seen.at(-1)!==detail.level)seen.push(detail.level)}
  lakeView=real;return {seen,width:canvas.width,settled:detail.settled>0,grip:[Math.round(gripX),Math.round(gripY)]}},cost)
 // The boat sways the hand about 7 each way around this point, at any detail.
 const grip=[405,378]
 const heavy=await slow('[45,30,8][detail.level]');await shot(p,'phone-lowdetail')
 assert.deepEqual(heavy.seen,[0,1,2]);assert.equal(heavy.width,Math.round(1672*.55))
 assert(Math.hypot(heavy.grip[0]-grip[0],heavy.grip[1]-grip[1])<12,'rod still in hand '+heavy.grip+' '+grip)
 const capped=await slow('30');assert.deepEqual(capped.seen,[0,1,2,0]);assert.equal(capped.width,1672);assert.equal(capped.settled,true)
 console.log('PASS phone: unannounced turns, playing upright, mouse takeover, slow phone lowers detail, battery saver keeps it')
 const m=await (await p.request.get(home+'manifest.webmanifest')).json()
 for(const icon of m.icons)assert.equal((await p.request.get(home+icon.src)).status(),200)
 assert.equal((await p.request.get(home+'icon-180.png')).status(),200)
 assert.deepEqual(p.errors,[]);console.log('PASS phone: home screen files, no page errors')
}

// Play whole catches with thumbs alone, reading only what the screen shows.
async function catches(list,tag,device=PHONE){
 const p=await open(device),f=await fingers(p),done=[]
 await p.tap('#play');await p.waitForSelector('#pad-rod',{state:'visible'});await p.waitForTimeout(250)
 const [ax,ay]=await f.center('#pad-act'),rod=await f.box('#pad-rod')
 const rodAt=k=>[rod.x+rod.width/2,rod.y+rod.height*k]
 const reel=async on=>{if(on&&!f.has(2))await f.down(2,ax,ay);else if(!on&&f.has(2))await f.up(2)}
 const slide=async k=>{const [x,y]=rodAt(k);if(f.has(1))await f.move(1,x,y);else await f.down(1,x,y)}
 const see=()=>p.evaluate(()=>({state,button:act.textContent,look:act.dataset.look,sign:signNow(),want:rodPad.dataset.want,tension,hint:fightHint,following:!!lure&&lure.following,rest:lure?lure.rest:0,light:!lightPad.hidden,urgent:lightPad.dataset.look==='now',note,counters,hold:swim?swim.hold||0:0,phase,gold:state==='net'&&inGold(netPosition()),open:panel.open}))
 for(const id of list){
  const big=id>=18;let tries=0,ok=false,last=''
  while(!ok&&tries++<2){
   await p.evaluate(([id,big])=>{if(panel.open)closePanel();reset();spotX=1240;spotY=445;casts=0;sky.out=0;speed=1
    life.off=!big
    if(big){life.riseT=life.starT=life.bottleT=life.batT=1e9;shadow.turn=0;shadow.again=id;shadow.next=.1}else{shadow.fish=-1;shadow.next=1e9}},[id,big])
   if(big){await p.waitForFunction(()=>shadow.fish>=0);await p.waitForTimeout(1200)}
   // Speed, aim, cast.
   const want=big?1:id===0||id===5?0:id===4||id===7?2:1
   await p.waitForSelector('#pad-pace',{state:'visible'})
   while(await p.evaluate(()=>speed)!==want)await f.tap('#pad-pace')
   await slide(big?await p.evaluate(()=>clamp((shadow.y-255)/450)*.8+.1):.45);await f.up(1)
   await reel(true);await p.waitForFunction(big=>big?820+730*power>shadow.x-60||power>.97:power>.56,big);await reel(false)
   await p.waitForFunction(()=>state==='wait')
   const t0=Date.now();let step=0,at=0
   while(Date.now()-t0<14000){
    const s=await see(),t=Date.now()-t0
    if(s.state!=='wait')break
    if(s.following){await reel(false)}
    else if(id===0||id===1)await reel(true)
    else if(id===2){if(t>at){await f.tap('#pad-flick');at=t+420}}
    else if(id===4){
     // Two short bursts, then a flick.
     if(step<4&&t>at){await reel(step%2===0);step++;at=t+(step%2?260:200)}
     else if(step===4&&t>at){await f.tap('#pad-flick');step=0;at=t+900}
    }else if(id===5){await slide(.95);await reel(true)}
    else if(id===6){if(step<6&&t>at){await reel(step%2===0);step++;at=t+(step%2?480:360)}else if(step===6&&t>at+2600){step=0;at=t}}
    else if(id===7){await reel(true);await slide(.5-.42*Math.cos(t/1000*Math.PI*2/.9))}
    await p.waitForTimeout(15)
   }
   await reel(false);if(f.has(1))await f.up(1)
   await p.waitForFunction(()=>state==='bite'||state==='lost'||state==='ready',null,{timeout:9000}).catch(()=>{})
   const bit=await p.evaluate(()=>[state,fish]);if(bit[0]!=='bite'){last='no bite '+bit;continue}
   if(tries===1&&(id===1||big))await shot(p,tag+'-'+id+'-bite')
   await f.down(2,ax,ay);await f.up(2);await p.waitForFunction(()=>state==='fight',null,{timeout:2000})
   const started=Date.now();let swiped='',pic=0
   while(Date.now()-started<100000){
    const s=await see()
    if(s.state==='fight'){
     if(s.light&&s.urgent){await reel(false);await f.tap('#pad-light');continue}
     const sign=s.sign&&s.sign[1]?s.sign[0]:''
     if(sign&&swiped!==sign+s.counters){
      swiped=sign+s.counters;await reel(false)
      if(pic<3&&big===false){pic++;await shot(p,tag+'-'+id+'-'+sign)}
      const [cx,cy]=rodAt(.5);if(f.has(1))await f.up(1);await f.down(1,cx,cy)
      if(sign==='shake')for(const d of [22,-6,22,-6])await f.move(1,cx+d,cy)
      else for(let i=1;i<=4;i++)await f.move(1,cx+moves[sign][0]*i*10,cy+moves[sign][1]*i*10)
      await f.up(1);continue
     }
     if(!sign)swiped=''
     if(id===19)await slide(s.want==='up'?.1:s.want==='down'?.9:.5)
     // Catfish: short lifts while it dives.
     if(id===5&&s.phase==='run')await reel(f.has(2)?s.hold<.5&&s.tension<.82:s.tension<.6)
     else await reel(s.look!=='stop'&&s.tension<.82)
    }else if(s.state==='eight'){await reel(false);await slide(s.want==='up'?.04:.96)}
    else if(s.state==='net'){await reel(false);if(s.gold){await f.down(2,ax,ay);await f.up(2)}}
    else break
    await p.waitForTimeout(12)
   }
   await reel(false);if(f.has(1))await f.up(1)
   const end=await p.evaluate(()=>[state,fishName(),fightTime.toFixed(0),counters,note])
   ok=end[0]==='caught';last=end.join(' ')
   if(ok){done.push(end[1]+' '+end[2]+' s, '+end[3]+' counters'+(tries>1?', second try':''));if(id===1||big)await shot(p,tag+'-'+id+'-caught');await p.tap('dialog footer button');await p.waitForFunction(()=>!panel.open&&state==='ready',null,{timeout:2000})}
   else await p.waitForTimeout(300)
  }
  assert(ok,'species '+id+' by touch: '+last)
 }
 assert.deepEqual(p.errors,[]);console.log('PASS touch only: '+done.join('; '))
}

// After a catch the card must open, every button on it must work and the next cast must
// follow, however the phone misbehaves. Everything is tapped; nothing is closed by the test.
const quirks={
 'nothing odd':'',
 'old Safari':`const real=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.open)throw new DOMException('already open','InvalidStateError');real.call(this)}`,
 'lost lift':`for(const t of ['pointerup','touchend'])addEventListener(t,e=>{if(e.target.id==='pad-act'&&state==='caught')e.stopImmediatePropagation()},true)`,
 'lost click':`addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('footer button'))e.stopImmediatePropagation()},true)`}
async function cards(device,tag){
 await Promise.all(Object.entries(quirks).map(async([quirk,init])=>{
  const p=await open(device,init),f=await fingers(p),why=s=>tag+', '+quirk+': '+s
  await p.evaluate(()=>{guided=true;data.trained=false;data.coins=500})
  await p.tap('#play');await p.waitForSelector('#pad-rod',{state:'visible'});await p.waitForTimeout(250)
  const [ax,ay]=await f.center('#pad-act')
  const tap=async sel=>{const at=await f.center(sel);await f.down(4,...at);await p.waitForTimeout(40);await f.up(4)}
  const until=(fn,what)=>p.waitForFunction(fn,null,{timeout:4000}).catch(async()=>assert.fail(why(what)+' '+await p.evaluate(()=>[state,panel.open,thumb,cardDue])))
  const land=async()=>{
   await f.down(2,ax,ay);await until(()=>power>.5,'cast does not start');await f.up(2);await until(()=>state==='wait','no lure')
   await p.evaluate(()=>{shadow.fish=-1;fish=0;boss=-1;weight=1.2;enter('bite')});await p.waitForTimeout(60);await f.down(2,ax,ay);await f.up(2);await until(()=>state==='fight','no hook')
   await p.waitForTimeout(150);await p.evaluate(()=>enter('net'));await until(()=>inGold(netPosition()),'no gold');await f.down(2,ax,ay);await until(()=>state==='caught','not landed')
   await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>panel.open),false,why('card opened under the thumb'));await f.up(2);await until(()=>panel.open,'card never opens')}
  const closed=()=>until(()=>!panel.open&&state==='ready'&&thumb===null,'card stuck')
  await land();await tap('dialog footer button >> nth=0');await closed()
  await land();await tap('dialog footer button >> nth=1');await until(()=>/^Tackle/.test(panel.querySelector('h2').textContent),'shop does not open')
  const coins=await p.evaluate(()=>data.coins);await tap('dialog .row button >> nth=0');await p.waitForFunction(c=>data.coins<c,coins,{timeout:2000}).catch(()=>assert.fail(why('shop buttons dead')))
  await tap('dialog footer button >> nth=0');await closed()
  // The phone closes the card by itself.
  await land();await p.evaluate(()=>panel.close());await closed()
  // A finger that never lifts holds the card back for a second at most.
  await p.evaluate(()=>{fish=0;weight=1;enter('net')});await f.down(1,ax,ay-200);await p.evaluate(()=>{rodFinger=99;land()});await until(()=>panel.open,'card waits forever');await f.up(1);await tap('dialog footer button >> nth=0');await closed()
  // Three frames that fail to draw do not stop the game.
  await p.evaluate(()=>{const real=lakeView;let n=3;lakeView=()=>{if(n-->0){c.save();c.scale(.5,.5);throw Error('bad frame')}lakeView=real;real()}});await p.waitForTimeout(200)
  assert.equal(await p.evaluate(()=>Math.round(c.getTransform().a*1672/canvas.width*100)),100,why('picture scale after a bad frame'))
  const t=await p.evaluate(()=>time);await f.down(2,ax,ay);await until(()=>state==='charge','cast after it all');await f.up(2);assert(await p.evaluate(()=>time)>t,why('clock stopped'))
  assert.deepEqual(p.errors.filter(e=>!/bad frame/.test(e)),[],why('errors'));await p.context().close()
 }))
 console.log('PASS cards '+tag+': catch card, shop and next cast work with '+Object.keys(quirks).join(', '))
}

const parts={cards:()=>cards(PHONE,'sideways'),cards2:()=>cards(UPRIGHT,'upright'),mouse,phone:phoneScreens,fish1:()=>catches([0,1,5],'fish'),fish2:()=>catches([2,3,6],'fish'),fish3:()=>catches([4,7],'fish'),bosses1:()=>catches([18],'boss'),bosses2:()=>catches([19],'boss'),bosses3:()=>catches([20],'boss'),upright:()=>catches([1,2,18],'upright',UPRIGHT)}
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));home='http://127.0.0.1:'+server.address().port+'/'
 browser=await chromium.launch({channel:'chrome',headless:true})
 const pick=process.argv.slice(2),run=pick.length?pick:Object.keys(parts)
 await Promise.all(run.map(async name=>{try{await parts[name]()}catch(e){process.exitCode=1;console.log('FAIL '+name+': '+String(e.message||e).slice(0,2600)+'\n  '+(String(e.stack).match(/test-touch\.cjs:\d+/g)||[]).join(' '))}}))
 await browser.close();server.close()
})()

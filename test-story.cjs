// Plays the whole story from a new save to the ending, through the game's own steps.
// Parts: story nights comfort. SHOTS=folder saves pictures.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={'.js':'text/javascript','.png':'image/png','.html':'text/html','.webmanifest':'application/manifest+json'}
const server=http.createServer((q,r)=>{const f=path.join(__dirname,path.basename(q.url.split('?')[0])||'index.html');if(!fs.existsSync(f)){r.writeHead(404);r.end();return}r.setHeader('Content-Type',types[path.extname(f)]||'text/plain');fs.createReadStream(f).pipe(r)})
let browser,home
async function open(opt={viewport:{width:1280,height:720}}){
 const x=await browser.newContext(opt),p=await x.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(e.stack));await p.goto(process.env.URL||home);await p.waitForFunction(()=>time>.1)
 await p.evaluate(()=>{window.skip=()=>{if(typeof scene!=='undefined'&&scene)sceneEnd()}
  window.run=(ok,limit=200)=>{for(let i=0;i<limit*120;i++){skip();if(ok())return true;step(1/120)}return ok()}})
 return p}
const shot=async(p,n)=>process.env.SHOTS&&p.screenshot({path:path.join(process.env.SHOTS,n+'.png')})
async function story(device,tag){
 const p=await open(device);device?await p.tap('#play'):await p.click('#play');await p.waitForTimeout(400)
 let chapter=-1,guard=0
 while(guard++<110){
  const at=await p.evaluate(()=>{if(panel.open)closePanel();skip();run(()=>panel.open||!radio&&!radioQueue.length&&fadeT<=0&&(begun===data.story.ch+'/'+data.story.b||!beat()),90);const b=beat();return {ch:data.story.ch,b:data.story.b,goal:b&&b.goal,open:panel.open,title:panel.open?panel.querySelector('h2').textContent:'',min:+clockMin().toFixed(1)}})
  if(at.ch!==chapter){chapter=at.ch}
  if(at.goal){
   await p.waitForTimeout(60);await shot(p,tag+'-'+at.ch+'-'+at.b)
   // Reach the goal the way the lake sets it up.
   const r=await p.evaluate(()=>{
    const b=beat(),id=data.story.ch+'/'+data.story.b,moved=()=>data.story.ch+'/'+data.story.b!==id
    guided=false;accurate=true
    if(b.ask){if(!run(()=>panel.open,30))return 'no question';panel.querySelectorAll('footer button')[1].click();return moved()?'':'answer ignored'}
    if(b.water&&water()!==b.water){const home=data.water;fish=b.fish??1;boss=-1;weight=1;enter('net');land();if(moved()||data.story.n&&b.need===1)return 'counted in the wrong water';closePanel();tonight();const go=panel.querySelector('[data-water='+b.water+']');if(!go||go.disabled)return 'cannot row to '+b.water;go.click();if(!run(()=>water()===b.water&&fadeT<=0,10))return 'did not arrive'}
    if(b.boss){if(!run(()=>shadow.fish===b.boss,40))return 'no shadow';fish=b.boss;boss=-1;weight=50;shadow.fish=-1}
    else if(b.need){
     if(b.hold&&!(clockMin()>=b.hold[0]&&clockMin()<b.hold[1]+.5))return 'hour '+clockMin()
     if(b.storm&&!sky.severe)return 'no storm'
     if(b.fish===KOI){snuff();run(()=>sky.lamp<.15,20);if(!koiTime())return 'koi would not rise'}
     if(b.fish!==undefined&&!unlocked(b.fish))return 'locked'
     if(b.odds){let n=0;for(let i=0;i<200;i++)n+=storyFish(1)===b.fish;if(n<120)return 'rare '+n}
     fish=b.fish??1;boss=-1;weight=+(species[fish][1]*.5).toFixed(2)}
    else{if(sky.out>0)relight();const want=/reed bed/.test(b.goal)?'reeds':/drop-off/.test(b.goal)?'drop':'';if(want&&!rowTo(want))return 'cannot row';if(!run(moved,200))return 'goal never met '+clockMin()+' '+sky.out+' '+homeBoat;return ''}
    for(let i=0;i<b.need&&!moved();i++){fightTime=9;counters=2;mistakes=0;enter('net');land();if(!panel.open)return 'no card';closePanel()}
    return moved()?'':'goal not counted'})
   assert.equal(r,'',tag+' '+at.ch+'/'+at.b+' '+at.goal+': '+r);continue}
  // Chapter over: the night closes itself.
  const done=await p.evaluate(()=>{run(()=>panel.open,40);return panel.open?panel.querySelector('h2').textContent:'nothing opens'})
  await p.waitForTimeout(60);await shot(p,tag+'-'+at.ch+'-close')
  if(at.ch===7||at.ch===11){assert.equal(done,'The End')
   assert.deepEqual(await p.evaluate(()=>[data.lamp,data.eggs.includes('story'),data.eggs.includes('story2')]),at.ch===7?['ruth',true,false]:['dawn',true,true])
   await p.evaluate(()=>{panel.querySelector('footer button').click();skip()});await p.waitForTimeout(60);await shot(p,tag+'-'+(at.ch+1)+'-open')
   if(at.ch===11)break
   continue}
  assert.match(done,/Turning in|Dawn/,tag+' '+at.ch)
  // Staying on the water is allowed and does not nag.
  if(at.ch===0){await p.evaluate(()=>[...panel.querySelectorAll('footer button')].find(b=>/Keep/.test(b.textContent)).click());assert.equal(await p.evaluate(()=>{run(()=>panel.open,15);return panel.open}),false,'asks again');await p.evaluate(()=>endNight())}
  await p.evaluate(()=>panel.querySelector('footer button').click());await p.evaluate(()=>{skip()});await p.waitForTimeout(60);await shot(p,tag+'-'+(at.ch+1)+'-open')
 }
 assert.deepEqual(await p.evaluate(()=>[data.story.ch,storyOn(),data.night,JSON.stringify(data.story.said)]),[12,false,13,'{"found":1,"scared":1,"turtle":1}'],tag+' ending')
 assert.equal(await p.evaluate(()=>{closePanel();book();const ok=panel.textContent.includes('Ruth came home');closePanel();return ok}),true)
 assert.deepEqual(p.errors,[]);console.log('PASS story '+tag+': both parts, twelve nights, from a new save to the ending')
}
// Losing, waiting and being late never leave the story stuck, at every step of it.
async function stuck(){
 const p=await open();await p.click('#play')
 const bad=await p.evaluate(()=>{
  const out=[]
  chapters.forEach((ch,i)=>ch.beats.forEach((_,j)=>{
   const at=i+'/'+j
   try{
    guided=false;if(panel.open)closePanel();skip();data.story={ch:i,b:j,n:0,off:false};data.night=i+1;startClock(0);reset();life.off=false;sky.severe=false
    begun=shownBoss='';turnIn=asked=false;radio=null;radioQueue=[];fadeT=0;fadeTo=null;homeBoat=0;const b=beat(),ready=()=>begun===at&&calm()&&fadeT<=0&&!radio&&!radioQueue.length
    if(!run(ready,90)){out.push(at+' never starts');return}
    if(!b.need)return
    // The fish gets away.
    if(b.boss){for(let k=0;k<2;k++){if(!run(()=>shadow.fish===b.boss,60)){out.push(at+' boss does not come '+k);return}fish=b.boss;boss=-1;weight=50;shadow.fish=-1;newFish();newGiant();enter('fight');run(()=>age>.1);lose('a','b');if(!run(()=>state==='ready',20)){out.push(at+' no recast');return}}}
    else{fish=b.fish??1;boss=-1;weight=1;newFish();newGiant();enter('fight');lose('a','b');if(!run(()=>state==='ready',20))out.push(at+' no recast')}
    // A little later, the goal can still be met.
    if(b.water&&hintOf(b).indexOf('row to')<0&&water()!==b.water)out.push(at+' no way there')
    if(b.storm){run(()=>false,400);if(!run(()=>sky.severe,60))out.push(at+' storm lost')}
   }catch(e){out.push(at+' '+e.stack.slice(0,300))}
  }));return out})
 assert.deepEqual(bad,[]);assert.deepEqual(p.errors,[]);console.log('PASS stuck: every step survives losing, waiting and being late')
}
// Rowing, each place's own creatures and their tricks, and the company on the radio.
async function places(){
 const p=await open();await p.evaluate(()=>{data.story.off=true});await p.click('#play')
 const bad=await p.evaluate(()=>{
  const out=[],ok=(v,s)=>v||out.push(s);guided=false;sky.next=sky.nextOut=1e9;life.off=true;data.gear=[1,1,1]
  ok(!rowTo('reeds')&&water()==='open','locked at first');tonight();ok(panel.textContent.includes('LOCKED'),'card says locked');closePanel()
  data.records.Bluegill={n:30,kg:1,score:60,grade:'B'}
  const go=id=>{if(panel.open)closePanel();reset();ok(rowTo(id),'row '+id);run(()=>water()===id&&fadeT<=0,10);ok(water()===id,'there '+id)}
  const share=(f,k)=>{let n=0;for(let i=0;i<600;i++)n+=waterFish(f)===k;return n/600}
  ok(share(3,TENCH)===0,'no tench in open water')
  go('reeds');ok(share(0,TENCH)>.3&&share(2,TURTLE)>.2&&share(1,LAKER)===0&&share(STURGEON,TENCH)===0,'reeds fish')
  const fightTo=(f,play,limit=9000)=>{if(panel.open)closePanel();fish=f;boss=-1;weight=species[f][1]*.9;x=1500;y=460;enter('bite');press();for(let i=0;i<limit&&state==='fight';i++){play();step(1/120)}return state+' '+note+' '+fightTime.toFixed(1)}
  const answer=()=>{if(ask==='shake')['left','right','left'].forEach(counterKey);else counterKey(ask)}
  const normal=()=>{held=phase!=='warn'&&!(swim.weed>0);if(phase==='run')answer()}
  const times=[]
  for(const f of [TENCH,TURTLE]){for(let k=0;k<4;k++){const r=fightTo(f,normal);ok(r.startsWith('net'),species[f][0]+' '+r);if(f===TENCH)ok(swim.turned>0,'never dug');times.push(species[f][0]+' '+fightTime.toFixed(0));enter('net');land();ok(panel.open,'card');closePanel()}}
  // Letting go while it digs loses ground.
  {let lost=0;fightTo(TENCH,()=>{held=phase!=='warn'&&!(swim.dig>0);if(phase==='run')answer();if(swim.weed>.79)lost++},3600);ok(lost>0,'weed')}
  {const asks=[];fightTo(TURTLE,()=>{normal();if(phase==='warn')asks.push(ask)},2400);ok(asks.length&&asks.every(a=>a==='shake'),'turtle asks '+asks[0])}
  go('drop');ok(share(4,LAKER)>.3&&share(0,TENCH)===0,'drop fish')
  let led=0,loose=0
  for(let k=0;k<3;k++){ok(fightTo(LAKER,()=>{normal();if(phase==='rest')aim=leadAt()}).startsWith('net'),'laker led '+note);led+=fightTime}
  for(let k=0;k<3;k++){fightTo(LAKER,()=>{normal();held=held&&tension<.85;aim=leadAt()>480?290:690});loose+=fightTime}
  ok(led<loose,'leading helps '+led.toFixed(0)+' '+loose.toFixed(0));times.push('led '+(led/3).toFixed(0)+' loose '+(loose/3).toFixed(0))
  if(panel.open)closePanel();reset();book();ok(panel.textContent.includes('Snapping turtle')&&panel.textContent.includes('Tench'),'journal');closePanel()
  // Company: a line after something happens, none while turned off, never two in a row.
  reset();data.story.off=false;data.story.ch=12;data.eggs.push('story2');radio=null;radioQueue=[];talkWait=0;talk('new');ok(radioQueue.length===1&&radioQueue[0].text,'says something');talk('new');ok(radioQueue.length===1,'one at a time')
  radioQueue=[];talkWait=0;data.hush=true;talk('new');ok(!radioQueue.length,'hush');data.hush=false
  ok(lightCount()>0,'lanterns after the end');go('open');window.times=times;return out})
 assert.deepEqual(bad,[]);console.log('  '+(await p.evaluate(()=>times)).join(', '))
 for(const id of ['reeds','drop'])for(const f of id==='reeds'?['TENCH','TURTLE']:['LAKER']){await p.evaluate(([id,f])=>{data.water=id;reset();fish=eval(f);boss=-1;weight=species[fish][1]*.8;x=1380;y=470;enter('bite');press();held=true;run(()=>phase==='rest'&&fightTime>1.2,4);x=1180;dist=510},[id,f]);await p.waitForTimeout(50);await shot(p,'place-'+f)}
 await p.evaluate(()=>{reset();tonight()});await shot(p,'place-card')
 assert.deepEqual(p.errors,[]);console.log('PASS places: rowing, tench, turtle, lake trout, radio company')
}
// The smelt run, the deeds board, fish pictures and the skip corner.
async function extras(device,tag){
 const p=await open(device),tap=(u,v)=>p.evaluate(([u,v])=>{const r=canvas.getBoundingClientRect();return [r.left+u*r.width/W,r.top+v*r.height/H]},[u,v]).then(([a,b])=>device?p.touchscreen.tap(a,b):p.mouse.click(a,b))
 device?await p.tap('#play'):await p.click('#play')
 await p.waitForFunction(()=>!!scene);await p.waitForTimeout(150);await tap(1560,50);assert.equal(await p.evaluate(()=>!!scene),false,'skip corner')
 const r=await p.evaluate(()=>{
  const out=[],ok=(v,s)=>v||out.push(s);data.story.off=true;guided=false;sky.next=sky.nextOut=1e9;shadow.next=1e9;data.deeds=Object.keys(deeds)
  ok(run(()=>smelt.here>0,200),'smelt never come');run(()=>smelt.here<42,10);floats=[];floatQueue=[];return out})
 assert.deepEqual(r,[]);await p.waitForTimeout(60);await shot(p,tag+'-smelt-here')
 const at=await p.evaluate(()=>shoalAt());await tap(...at);assert.equal(await p.evaluate(()=>state),'dip','click starts the run')
 await p.waitForTimeout(700);await shot(p,tag+'-smelt-dip')
 const n=await p.evaluate(()=>{const good=()=>{while(state==='dip'){if(smelt.wait<=0&&smeltNear()<38)press();step(1/120)}return smelt.n},c0=data.coins,a=good(),paid=data.coins-c0===a*3&&data.smeltBest===a;closePanel()
  // Hammering the button is worse than watching.
  smelt.here=40;const q=shoalAt();smeltClick(...q);while(state==='dip'){press();step(1/120)}const b=smelt.n;closePanel();return [a,b,paid,state]})
 assert(n[0]>=25&&n[0]<=110&&n[1]<n[0]*.75&&n[2]&&n[3]==='ready','smelt '+n)
 const d=await p.evaluate(()=>{
  const out=[],ok=(v,s)=>v||out.push(s)
  // A save from before the board is paid once, then deeds arrive one by one.
  delete data.deeds;data.log.fish=60;data.records.Bluegill={n:60,kg:1,score:60,grade:'B'};data.smeltBest=0;data.smelt=0;data.eggs=[];floats=[];floatQueue=[];deedWait=0
  let c0=data.coins;reset();run(()=>data.deeds,5);ok(data.deeds&&data.deeds.join()==='first,fifty'&&data.coins===c0+120,'old save '+data.deeds+' '+(data.coins-c0))
  data.best=30;c0=data.coins;floats=[];floatQueue=[];run(()=>data.deeds.length===4,40);ok(data.deeds.includes('streak25')&&data.coins===c0+400,'one by one '+data.deeds)
  c0=data.coins;run(()=>false,20);ok(data.coins===c0,'paid twice')
  for(const id of Object.keys(deeds))ok(typeof deeds[id][3]()!=='undefined'&&deeds[id][2]>0,'deed '+id)
  for(let i=0;i<species.length;i++){const a=fishPicture(i),b=fishPicture(i,false);ok(a.length>1500&&a!==b,'picture '+i)}
  ok(new Set(species.map((_,i)=>fishPicture(i))).size===species.length,'pictures differ')
  for(let i=0;i<species.length;i++)data.records[species[i][0]]={n:1,kg:1,score:60,grade:'B'}
  delete data.records.Muskellunge;delete data.records['Grandmother Coil'];floats=[];book();ok(panel.querySelectorAll('img.fish').length===species.length,'journal pictures '+panel.querySelectorAll('img.fish').length);return out})
 assert.deepEqual(d,[]);await shot(p,tag+'-journal');await p.evaluate(()=>{closePanel();deedBoard()});await shot(p,tag+'-deeds')
 await p.evaluate(()=>{closePanel();fish=LAKER;boss=-1;weight=12;newFish();fightTime=9;counters=2;mistakes=0;enter('net');land()});await p.waitForTimeout(60);await shot(p,tag+'-catch')
 assert.deepEqual(p.errors,[]);console.log('PASS extras '+tag+': smelt run '+n.slice(0,2)+', deeds, pictures, skip corner')
}
async function nights(){
 const p=await open();await p.click('#play')
 const r=await p.evaluate(()=>{
  const bad=[],ok=(v,s)=>v||bad.push(s);data.story.off=true;data.deeds=Object.keys(deeds);smelt.next=1e9;guided=false;sky.next=1e9;life.off=true
  // Every kind of request can be drawn, read and finished.
  for(const t of Object.keys(requestKinds)){
   const k=requestKinds[t];data.req=[{t,n:0,need:k.need[1],fish:1,kg:1,seen:[]},{t:'total',n:0,need:99},{t:'total',n:0,need:99}]
   const coins=data.coins
   for(let i=0;i<30&&!isDone(data.req[0]);i++){fish=t==='mix'?i%5:1;boss=-1;weight=3;perfect=accurate=true;sky.rain=.8;sky.out=5;nightCatch(0,90,[])}
   ok(isDone(data.req[0]),'request '+t);ok(!/undefined|NaN/.test(requestRows()),'text '+t)}
  for(let i=0;i<200;i++){const q=newRequests();ok(new Set(q.map(r=>r.t)).size===3&&q.every(r=>r.need>0&&!/undefined|NaN/.test(requestKinds[r.t].text(r))),'draw '+JSON.stringify(q))}
  // A night ends, pays for dawn and starts the next one clean.
  time=DAWN_TIME+185;reset();floats=[];floatQueue=[];run(()=>panel.open,10);ok(![...panel.querySelectorAll('footer button')].some(b=>/Keep/.test(b.textContent)),'fishing after dawn');ok(/^Dawn/.test(panel.querySelector('h2').textContent),'dawn card');const n=data.night,c0=data.coins;nextNight();ok(data.night===n+1&&data.coins===c0+100&&time<1&&data.tonight.fish===0&&state==='ready','next night');closePanel()
  ok(dawn()===0&&!sky.severe,'sky reset');step(1/120);ok(!panel.open,'card again')
  for(let i=2;i<30;i++){data.night=i;ok(mood()&&mood()!==moods[0],'mood '+i)}
  // Rank only climbs.
  let was=-1;for(let x=0;x<9000;x+=50){const k=rankAt(x);ok(k>=was,'rank');was=k;ok(rankName(k),'rank name')}
  // Charms: buy, wear, and feel each one.
  data.coins=9999;data.charm=undefined;fish=1;boss=-1;const g0=inGold(6.5/32),b0=biteWindow();for(const id of Object.keys(charms)){shop();panel.querySelector('[data-slot=charm][data-id='+id+']').click();ok(data.charm===id,'charm '+id);if(id==='cork')ok(!g0&&inGold(6.5/32),'cork');if(id==='bell')ok(biteWindow()>b0,'bell');closePanel()}
  ok(data.coins===9999-2550,'charm price '+data.coins);return bad})
 assert.deepEqual(r,[])
 await p.evaluate(()=>{data.night=2;reset();tonight()});await shot(p,'tonight');await p.evaluate(()=>{closePanel();shop();panel.scrollTop=420});await shot(p,'charms');await p.evaluate(()=>{closePanel();endNight()});await shot(p,'summary')
 // A tab left open does not write over what another tab saved.
 assert.equal(await p.evaluate(()=>{const mine=localStorage.getItem(key),theirs=JSON.stringify({...data,coins:7777});localStorage.setItem(key,theirs);saveClock();const ok=localStorage.getItem(key)===theirs;localStorage.setItem(key,mine);return ok}),true)
 // The hour survives closing the page.
 await p.evaluate(()=>{closePanel();time=700;data.clock=700;save()});await p.reload();await p.waitForFunction(()=>time>.1);await p.click('#play');const t=await p.evaluate(()=>time);assert(t>=700&&t<705,'clock '+t)
 assert.deepEqual(p.errors,[]);console.log('PASS nights: requests, dawn card, next night, ranks, charms, saved hour')
}
// A night that runs out: the scene, the card, and what carries over to the next try.
async function lost(){
 const p=await open();await p.click('#play')
 const bad=await p.evaluate(()=>{
  const out=[],ok=(v,s)=>v||out.push(s);guided=false;life.off=true;data.deeds=Object.keys(deeds);smelt.next=1e9
  chapters.forEach((ch,i)=>ch.beats.forEach((b,j)=>{const at=i+'/'+j
   try{
    if(panel.open)closePanel();skip();fadeT=0;fadeTo=null;data.story={ch:i,b:j,n:0,off:false,tries:0};storyTurn();data.story.tries=0;startClock(storyStart());reset();sky.nextOut=1e9
    ok(timeLeft()>=0,at+' late at once')
    run(()=>begun===at,90);ok(begun===at,at+' never starts')
    if(due()===Infinity)return
    const given=Math.round(timeLeft());ok(given>=(b.done?20:300),at+' only '+given+'s')
    // Nothing gets done. The night has to end by itself.
    const keep=b.done;b.done=undefined;const ask=b.ask;b.ask=undefined
    if(b.stop)stopped=STOP_MAX;time+=Math.max(0,timeLeft()-70);const night=data.night,coins=data.coins,ended=run(()=>panel.open,400);b.done=keep;b.ask=ask
    ok(ended&&/got away/.test(panel.querySelector('h2').textContent),at+' does not end '+hourText(clockMin()))
    ok(!/Keep fishing/.test(panel.textContent)&&!/undefined|NaN/.test(panel.textContent),at+' card')
    panel.querySelector('footer button').click();skip();if(panel.open)closePanel()
    ok(data.story.ch===i&&data.story.b===j&&data.night===night+1&&data.story.tries===1&&data.coins===coins,at+' next try')
    ok(timeLeft()>30&&!nightLost,at+' next try time')
   }catch(e){out.push(at+' '+e.stack.slice(0,300))}
  }));return out})
 assert.deepEqual(bad,[])
 // The watch holds the hour at 4:44 but not for ever, and closing the page does not lose a night.
 const r=await p.evaluate(()=>{if(panel.open)closePanel();fadeT=0;fadeTo=null;data.story={ch:6,b:1,n:0,off:false};storyTurn();startClock(storyStart());reset();run(()=>begun==='6/1'&&stopped>1,90);const a=hourText(clockMin()),l0=timeLeft();run(()=>false,60);const b=hourText(clockMin()),l1=timeLeft();data.story={ch:2,b:0,n:0,off:false};data.clock=2300;save();return [a,b,Math.round(l0-l1)]})
 assert.deepEqual(await p.evaluate(()=>{data.coins=77;data.story={ch:4,b:1,n:0,off:false};reset();tonight();const b=t=>[...panel.querySelectorAll('footer button')].find(b=>b.textContent===t);b('Restart story').click();b('Start over').click();const first=!!scene;sceneEnd();return [first,data.story.ch,data.story.b,data.coins,hourText(clockMin()),panel.open]}),[true,0,0,77,'3:24',false])
 await p.evaluate(()=>{data.story.ch=4;tonight()});await shot(p,'restart')
 assert.deepEqual(r.slice(0,2),['4:44','4:44']);assert(Math.abs(r[2]-60)<2,'left '+r[2])
 assert.deepEqual(p.errors,[]);console.log('PASS lost: every goal can run out, retry keeps progress, the watch holds 4:44')
}
// The title: New game on a fresh device, Continue afterwards, and a new game over a save.
async function saves(device,tag){
 const p=await open(device),title=()=>p.evaluate(()=>[document.querySelector('#play').textContent,document.querySelector('#fresh').hidden]),go=s=>device?p.tap(s):p.click(s)
 assert.deepEqual(await title(),['New game',true],tag+' fresh title')
 await go('#play');await p.evaluate(()=>{skip();guided=false;data.story.off=true;data.volume=.75;data.speed=2;fish=1;boss=-1;weight=2;fightTime=9;counters=2;mistakes=0;enter('net');land();closePanel();saveClock()})
 await p.reload();await p.waitForFunction(()=>typeof time!=='undefined'&&time>.1)
 const [text,hidden]=await title();assert.match(text,/^ContinueNight 1 · \d+ coins · 1 fish$/,tag);assert.equal(hidden,false)
 await shot(p,tag+'-title')
 await go('#fresh');assert.match(await p.evaluate(()=>panel.querySelector('h2').textContent),/new game/)
 await p.evaluate(()=>[...panel.querySelectorAll('footer button')].find(b=>b.textContent==='Back').click());assert.equal(await p.evaluate(()=>panel.open),false,'back')
 assert.equal(await p.evaluate(()=>totalCatches()),1,'nothing lost by backing out')
 await go('#fresh');await p.evaluate(()=>[...panel.querySelectorAll('footer button')].find(b=>b.textContent==='Save code first').click())
 assert.equal(await p.evaluate(()=>panel.querySelector('#code').value.length>40),true,'code shown')
 await p.evaluate(()=>[...panel.querySelectorAll('footer button')].pop().click());assert.match(await p.evaluate(()=>panel.querySelector('h2').textContent),/new game/,'back to the question')
 await shot(p,tag+'-ask')
 await Promise.all([p.waitForNavigation(),p.evaluate(()=>[...panel.querySelectorAll('footer button')].find(b=>b.textContent==='Start new game').click())])
 await p.waitForFunction(()=>typeof time!=='undefined'&&time>.1)
 assert.deepEqual(await title(),['New game',true],tag+' after new game')
 assert.deepEqual(await p.evaluate(()=>[totalCatches(),data.coins,data.night,data.story.ch,data.volume,data.speed,speed]),[0,0,1,0,.75,2,2],tag+' fresh save, settings kept')
 await go('#play');assert.equal(await p.evaluate(()=>!!scene),true,'the story opens again')
 assert.deepEqual(p.errors,[]);console.log('PASS saves '+tag+': new game, continue, new game over a save keeps settings')
}
async function comfort(){
 const p=await open();await p.evaluate(()=>{data.story.off=true});await p.click('#play')
 await p.evaluate(()=>{sky.next=sky.nextOut=1e9;life.off=true;settings()});await shot(p,'settings')
 for(const id of ['volume','tapReel','hush','calm'])await p.click('[data-set='+id+']')
 assert.deepEqual(await p.evaluate(()=>[data.volume,data.tapReel,data.calm]),[.75,true,true])
 assert.deepEqual(await p.evaluate(()=>{closePanel();guided=false;reset();x=1200;y=450;castLure();const out=[];press();release();out.push(held);press();release();out.push(held);fish=1;enter('bite');press();release();out.push(state,held);press();release();out.push(held);reset();press();out.push(state);release();out.push(state);reset();return out}),[true,false,'fight',true,false,'charge','flight'])
 // A save code goes out and comes back; anything else is refused.
 const r=await p.evaluate(()=>{const code=saveCode(),good=readCode(code),enc=o=>CODE+btoa(JSON.stringify(o)),b=JSON.parse(JSON.stringify(data));return [JSON.stringify(good)===JSON.stringify(data),readCode('hello'),readCode(enc({})),readCode(enc({...b,angler:'<img>'})),readCode(enc({...b,gear:[9,0,0]}))]})
 assert.deepEqual(r,[true,null,null,null,null])
 const code=await p.evaluate(()=>{data.coins=4321;data.night=6;save();const s=saveCode();data.coins=1;save();backup();return s});await shot(p,'backup')
 await p.fill('#code',code);await p.click('footer button:nth-child(2)');await p.click('footer button:nth-child(2)');await p.waitForFunction(()=>typeof data!=='undefined'&&data.coins===4321&&data.night===6);
 assert.deepEqual(p.errors,[]);console.log('PASS comfort: volume, press to reel, calm picture, save codes')
}
const PHONE={viewport:{width:667,height:375},deviceScaleFactor:2,isMobile:true,hasTouch:true}
const parts={story:()=>story(undefined,'desk'),phone:()=>story(PHONE,'phone'),stuck,lost,saves:()=>saves(undefined,'desk'),savesPhone:()=>saves(PHONE,'phone'),places,extras:()=>extras(undefined,'desk'),extrasPhone:()=>extras(PHONE,'phone'),nights,comfort}
;(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));home='http://127.0.0.1:'+server.address().port+'/';browser=await chromium.launch({channel:'chrome',headless:true})
 const pick=process.argv.slice(2);await Promise.all((pick.length?pick:Object.keys(parts)).map(async n=>{try{await parts[n]()}catch(e){process.exitCode=1;console.log('FAIL '+n+': '+String(e.message).slice(0,900)+' '+(String(e.stack).match(/test-story\.cjs:\d+/g)||[]).join(' '))}}))
 await browser.close();server.close()})()

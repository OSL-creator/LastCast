'use strict'
// Tests the save file, then the built app. Run build.ps1 first.
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert')
const exe=path.join(__dirname,'dist','Last Cast','Last Cast.exe'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lastcast-'))
function files(){
 const dir=path.join(tmp,'unit'),make=()=>require('./saves')(dir),file=path.join(dir,'save.json')
 assert.equal(make().read(),null);assert(make().write('{"coins":1}'));assert.equal(make().read(),'{"coins":1}')
 const s=make();s.read();assert(s.write('{"coins":2}'));assert.equal(fs.readFileSync(path.join(dir,'save.bak.json'),'utf8'),'{"coins":1}')
 assert.equal(s.write('{"coins":'),false);assert.equal(make().read(),'{"coins":2}')
 // A damaged save falls back to the spare and is kept aside.
 fs.writeFileSync(file,'{"coi');assert.equal(make().read(),'{"coins":1}');assert(fs.readdirSync(dir).some(f=>f.startsWith('save-damaged-')))
 console.log('PASS files: write, spare copy, damaged save')
}
let open=null
async function app(){
 const {_electron}=require('playwright'),dir=path.join(tmp,'app'),errors=[]
 const start=async()=>{const a=open=await _electron.launch({executablePath:exe,env:{...process.env,LASTCAST_SAVES:dir}}),p=await a.firstWindow();p.on('pageerror',e=>errors.push(e.message));await p.waitForFunction(()=>typeof time!=='undefined'&&time>.1,null,{timeout:15000});return [a,p]}
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'window.json'),'{"full":false}')
 let [a,p]=await start()
 assert.equal(await p.evaluate(()=>document.querySelector('#play').textContent),'New game','fresh title')
 assert.deepEqual(await p.evaluate(()=>[typeof require,typeof process,!!window.desktop,volatile]),['undefined','undefined',true,false])
 await p.click('#play');await p.waitForTimeout(300)
 await p.evaluate(()=>{if(scene)sceneEnd();guided=false;data.coins=4321;data.night=7;save();fish=1;boss=-1;weight=2;fightTime=9;counters=2;mistakes=0;enter('net');land()})
 assert(await p.evaluate(()=>panel.querySelector('img.fish').naturalWidth>0||panel.querySelector('img.fish').src.startsWith('data:')),'catch picture')
 if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'desktop.png')})
 const coins=await p.evaluate(()=>{closePanel();return data.coins}),disk=()=>JSON.parse(fs.readFileSync(path.join(dir,'save.json'),'utf8'))
 assert(coins>=4321,'coins '+coins);assert.equal(disk().coins,coins);assert.equal(disk().night,7)
 const was=await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isFullScreen())
 await p.evaluate(()=>{pause();[...panel.querySelectorAll('footer button')].find(b=>b.textContent==='Full screen').click()});await p.waitForTimeout(700)
 assert.equal(await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isFullScreen()),!was,'full screen')
 // Quit from the menu, start again: everything is where it was.
 const gone=a.waitForEvent('close');await p.evaluate(()=>{time=900;pause();setTimeout(()=>[...panel.querySelectorAll('footer button')].find(b=>b.textContent==='Quit game').click(),50)});await gone
 assert(disk().clock>=899,'hour saved '+disk().clock)
 ;[a,p]=await start();assert.deepEqual(await p.evaluate(()=>[data.coins,data.night]),[coins,7])
 assert.match(await p.evaluate(()=>document.querySelector('#play').textContent),/^ContinueNight 7/,'continue')
 // A new game replaces the file, and the old save is still in the spare copy.
 await Promise.all([p.waitForNavigation(),p.evaluate(()=>newGame())]);await p.waitForFunction(()=>typeof time!=='undefined'&&time>.1)
 assert.deepEqual([disk().coins,disk().night],[0,undefined]);assert.equal(await p.evaluate(()=>document.querySelector('#play').textContent),'New game')
 assert.equal(await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isFullScreen()),true,'full screen remembered')
 await p.evaluate(()=>{location.href='https://example.com/'});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>location.protocol),'game:')
 await a.close();assert.deepEqual(errors,[]);console.log('PASS app: plays, saves to a file, full screen, quit, starts where it left off')
}
(async()=>{files();await app()})().catch(e=>{process.exitCode=1;console.log('FAIL',e.stack.slice(0,1200))}).finally(async()=>{try{await open.close()}catch{};fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:300})})

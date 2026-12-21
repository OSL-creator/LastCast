'use strict'
// Last Cast in its own window. The game is the same web page, served from this folder.
const {app,BrowserWindow,protocol,ipcMain,Menu,session}=require('electron')
const fs=require('fs'),path=require('path')
const home=process.env.LASTCAST_SAVES||path.join(app.getPath('home'),'Saved Games','Last Cast')
const saves=require('./saves')(home),game=path.join(__dirname,'game')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'}
if(process.env.LASTCAST_SAVES)app.setPath('userData',path.join(home,'browser'))
protocol.registerSchemesAsPrivileged([{scheme:'game',privileges:{standard:true,secure:true}}])
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required')
const prefs=path.join(home,'window.json')
let win=null
const full=()=>{try{return JSON.parse(fs.readFileSync(prefs,'utf8')).full!==false}catch{return true}}
function fill(){
 const on=!win.isFullScreen();win.setFullScreen(on)
 try{fs.mkdirSync(home,{recursive:true});fs.writeFileSync(prefs,JSON.stringify({full:on}))}catch{}
}
function open(){
 win=new BrowserWindow({width:1440,height:810,minWidth:800,minHeight:450,useContentSize:true,fullscreen:full(),backgroundColor:'#020f19',title:'Last Cast',icon:path.join(game,'icon-512.png'),show:false,
  webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false}})
 win.once('ready-to-show',()=>win.show())
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('game://app/'))e.preventDefault()})
 win.webContents.on('before-input-event',(e,k)=>{
  if(k.type==='keyDown'&&!k.isAutoRepeat&&(k.key==='F11'||k.key==='Enter'&&k.alt)){e.preventDefault();fill()}
 })
 win.on('closed',()=>{win=null})
 win.loadURL('game://app/index.html')
}
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}})
 ipcMain.on('save:read',e=>{e.returnValue=saves.read()})
 ipcMain.on('save:write',(e,text)=>{e.returnValue=saves.write(text)})
 ipcMain.on('window:full',fill)
 ipcMain.on('window:quit',()=>app.quit())
 app.on('window-all-closed',()=>app.quit())
 app.whenReady().then(()=>{
  Menu.setApplicationMenu(null)
  session.defaultSession.setPermissionRequestHandler((_,what,answer)=>answer(what==='fullscreen'))
  protocol.handle('game',async q=>{
   const f=path.normalize(path.join(game,decodeURIComponent(new URL(q.url).pathname)))
   if(!f.startsWith(game+path.sep))return new Response('',{status:403})
   try{return new Response(await fs.promises.readFile(f),{headers:{'content-type':types[path.extname(f)]||'application/octet-stream'}})}
   catch{return new Response('',{status:404})}
  })
  open()
 })
}

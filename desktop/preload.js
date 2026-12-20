'use strict'
// What the page may ask of Windows: read and write the save, fill the screen, quit.
const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('desktop',{
 getItem:()=>ipcRenderer.sendSync('save:read'),
 setItem:(_,text)=>{if(!ipcRenderer.sendSync('save:write',String(text)))throw Error('save failed')},
 fullScreen:()=>ipcRenderer.send('window:full'),
 quit:()=>ipcRenderer.send('window:quit')})

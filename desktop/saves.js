'use strict'
// The save file. A new save is written beside the old one and then swapped in, so a
// crash or a power cut leaves either the old save or the new one, never half of one.
const fs=require('fs'),path=require('path')
module.exports=dir=>{
 const file=path.join(dir,'save.json'),spare=path.join(dir,'save.bak.json')
 let held=null,saved=0
 const good=f=>{try{const t=fs.readFileSync(f,'utf8'),d=JSON.parse(t);return d&&typeof d==='object'&&!Array.isArray(d)?t:null}catch{return null}}
 return {
  file,
  read(){
   if(held!==null)return held
   held=good(file)
   if(held===null&&fs.existsSync(file)){
    // Damaged: keep it for a closer look, and use the last good one.
    try{fs.renameSync(file,path.join(dir,'save-damaged-'+Date.now()+'.json'))}catch{}
   }
   return held??(held=good(spare))
  },
  write(text){
   try{
    JSON.parse(text);fs.mkdirSync(dir,{recursive:true})
    const next=file+'.new',h=fs.openSync(next,'w')
    try{fs.writeSync(h,text);fs.fsyncSync(h)}finally{fs.closeSync(h)}
    // The spare is a few minutes older than the save, on purpose.
    if(Date.now()-saved>3e5&&good(file)!==null){fs.copyFileSync(file,spare);saved=Date.now()}
    fs.renameSync(next,file);held=text;return true
   }catch{return false}
  }}
}

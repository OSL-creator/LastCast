'use strict'
// Pixel-art pictures for the tackle shop, painted once into 32×32 canvases.
const iconCache={}
function icon(kind,id=''){
 const k=kind+':'+id
 if(iconCache[k])return iconCache[k]
 const cv=document.createElement('canvas');cv.width=cv.height=32
 const g=cv.getContext('2d'),px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 px(0,0,32,32,'#0b2a38');px(1,1,30,30,'#123a4a')
 if(kind==='spool'){
  px(8,6,16,3,'#6b3d17');px(8,23,16,3,'#6b3d17')
  for(let y=9;y<23;y++)px(10,y,12,1,y%2?'#e8ddb8':'#c9b98a')
  px(15,4,2,24,'#3a210c');px(22,12,6,1,'#e8ddb8')
 }else if(kind==='reel'){
  for(let a=0;a<64;a++){const t=a/64*Math.PI*2;px(14+Math.round(Math.cos(t)*8),15+Math.round(Math.sin(t)*8),2,2,'#9aa9ad')}
  px(11,12,7,7,'#3b4a50');px(13,14,3,3,'#d6e0e0')
  px(15,15,9,2,'#c0c9cb');px(23,13,3,6,'#ffbf55')
  px(8,25,14,3,'#5b6a70')
 }else if(kind==='hook'){
  px(18,4,2,16,'#d8e2e4');px(17,3,4,3,'#d8e2e4')
  for(let i=0;i<9;i++){const t=i/8*Math.PI;px(13+Math.round(Math.cos(t)*5),19+Math.round(Math.sin(t)*5),2,2,'#d8e2e4')}
  px(7,15,2,4,'#d8e2e4');px(8,14,2,2,'#ffffff')
 }else if(kind==='lure'){
  const [,,top,belly]=lures[id]||lures.red
  px(6,11,20,10,'#061520');px(7,12,18,4,top);px(7,16,18,4,belly)
  px(22,13,2,2,'#061520');px(25,14,3,3,top);px(3,14,4,4,'#9aa9ad')
  if(id==='firetiger')for(let x=9;x<21;x+=4)px(x,12,2,4,'#1f3a14')
  px(11,21,1,5,'#c0c9cb');px(10,25,3,1,'#c0c9cb');px(19,21,1,5,'#c0c9cb');px(18,25,3,1,'#c0c9cb')
 }else if(kind==='lamp'){
  const [,,glass,bright]=lamps[id]||lamps.amber
  g.fillStyle=glass+'40';g.beginPath();g.arc(16,17,14,0,Math.PI*2);g.fill()
  px(12,4,8,2,'#2a1d12');px(15,2,2,3,'#2a1d12')
  px(10,7,12,3,'#3a2a18');px(11,10,10,12,glass);px(13,12,6,7,bright);px(15,13,2,4,'#fff6d8')
  px(10,10,1,12,'#2a1d12');px(21,10,1,12,'#2a1d12');px(9,22,14,3,'#3a2a18')
 }else if(kind==='charm'){
  const [,,,dark,light]=charms[id]
  px(15,3,2,8,'#d8e2e4');px(12,10,8,2,'#6b3d17')
  g.fillStyle='#061520';g.beginPath();g.arc(16,19,9,0,Math.PI*2);g.fill()
  g.fillStyle=dark;g.beginPath();g.arc(16,19,7.5,0,Math.PI*2);g.fill()
  px(12,14,4,3,light);px(11,17,2,3,light)
  if(id==='bell'){px(9,23,14,2,light);px(15,25,3,3,'#061520')}
  if(id==='coin')px(15,16,3,7,light)
  if(id==='cork')px(9,19,14,2,'#e8483a')
  if(id==='moth'){px(13,19,3,3,light);px(17,18,3,3,light)}
  if(id==='glass')px(10,20,12,5,light+'88')
  if(id==='cord')for(let k=0;k<4;k++)px(10+k*3,17+k%2*3,3,2,light)
 }else if(kind==='chum'){
  px(8,10,16,16,'#7a8a8e');px(9,11,14,14,'#a3b3b6');px(8,10,16,3,'#5b6a70')
  px(10,7,12,3,'#c79a5c');px(12,5,3,2,'#c79a5c');px(18,6,2,2,'#8a6a3e')
  for(let i=0;i<5;i++)px(11+i*2,8-(i%2),2,2,'#8a6a3e')
  g.strokeStyle='#5b6a70';g.lineWidth=1.5;g.beginPath();g.arc(16,12,9,Math.PI,0);g.stroke()
 }else if(kind==='angler'){
  cv.width=cv.height=64;g.fillStyle='#0b2a38';g.fillRect(0,0,64,64);g.fillStyle='#123a4a';g.fillRect(2,2,60,60);anglerIcon(g,id)
 }
 return iconCache[k]=cv.toDataURL()
}

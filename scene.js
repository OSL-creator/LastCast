'use strict'
// Cutscenes. A scene is a list of shots, each a picture, a camera move and a line of
// text. Shots move on by themselves; a click, a tap or Space goes to the next one and
// Escape ends the scene. The lake is the game's own painting seen through a camera.
let scene=null,sceneCam=null
function playScene(shots,then){
 if(panel.open)panel.close()
 held=false;reset()
 scene={shots,i:0,t:0,then,fade:1}
 document.documentElement.classList.add('scene');sceneSound()
}
function sceneSound(){const s=scene.shots[scene.i];if(s.sound)s.sound()}
function sceneNext(){
 if(!scene)return
 const s=scene.shots[scene.i]
 // The credits hurry along instead; the corner leaves them.
 if(s.roll&&scene.t<shotTime(s)){scene.rush=1.2;return}
 // The first press finishes the line; the next one moves on.
 if(scene.t<typing(s)){scene.t=typing(s);return}
 if(scene.t<.35)return
 if(++scene.i>=scene.shots.length){sceneEnd();return}
 scene.t=0;sceneSound()
}
// The corner of the picture skips the whole scene; anywhere else goes on.
function sceneTap(e){
 const r=canvas.getBoundingClientRect(),q=phone?spot(e):{x:e.clientX,y:e.clientY},a=phone?area(canvas):r
 const u=(q.x-a.left)*W/a.width,v=(q.y-a.top)*H/a.height
 if(u>W-330&&v<130)sceneEnd();else sceneNext()
}
function sceneEnd(){
 const then=scene&&scene.then;scene=null
 // The menu stays away for a moment, or the tap that ended the scene would press it.
 setTimeout(()=>{if(!scene)document.documentElement.classList.remove('scene')},450)
 reset();if(then)then()
}
const typing=s=>.5+s.text.length*.03
function shotTime(s){return s.len||Math.max(3.4,typing(s)+1.5+s.text.length*.028)}
function sceneStep(dt){
 const s=scene.shots[scene.i],bar=Math.floor(scene.t/8)
 scene.rush=Math.max(0,(scene.rush||0)-dt);scene.t+=dt*(s.roll&&scene.rush>0?7:1)
 if(s.roll&&Math.floor(scene.t/8)>bar&&scene.t<s.len-4)chord(...rollChords[bar%rollChords.length])
 if(scene.t>=shotTime(scene.shots[scene.i])){scene.t=99;sceneNext()}
}
function sceneDraw(){
 const s=scene.shots[scene.i],full=shotTime(s),k=clamp(scene.t/full),keep=time
 time=keep+scene.t
 c.save();c.fillStyle='#020b13';c.fillRect(-40,-40,W+80,H+80)
 try{places[s.at](k,scene.t,s)}finally{time=keep;c.restore()}
 // Letterbox, words and a soft cut.
 const cut=clamp(Math.min(scene.t/.5,(full-scene.t)/.4))
 c.save();c.fillStyle='#010a12';c.globalAlpha=1-cut;c.fillRect(0,0,W,H);c.globalAlpha=1
 const bar=phone?Math.max(170,92/view.k):150;c.fillRect(0,0,W,74);c.fillRect(0,H-bar,W,bar)
 const size=phone?Math.max(30,Math.min(44,15/view.k)):29
 c.font=(s.who?'bold ':'italic ')+size+'px '+(s.who?'Consolas,Menlo,monospace':'Georgia,serif');c.textAlign='left';c.letterSpacing='0px'
 const rows=storyLines(s.text,phone?1420:1180);let left=Math.floor(Math.max(0,scene.t-.4)/.03)
 const wide=Math.max(...rows.map(r=>c.measureText(r).width)),x0=W/2-wide/2,y0=H-bar/2-(rows.length-1)*size*.66+size*.3
 rows.forEach((r,i)=>{c.fillStyle=s.who?'#9fe0d8':'#f3e6c8';c.fillText(r.slice(0,Math.max(0,left)),x0,y0+i*size*1.32);left-=r.length})
 c.textAlign='right';c.font='bold '+(phone?Math.max(24,11/view.k):21)+'px Consolas,Menlo,monospace';c.fillStyle='#6f9097'
 c.fillText('SKIP ▸▸',W-40,50)
 if(scene.t>typing(s)){c.textAlign='left';c.fillText(s.roll?phone?'TAP TO HURRY ▸':'CLICK TO HURRY ▸':phone?'TAP ▸':'CLICK ▸',40,50)}
 c.restore()
}
// Camera: centre and zoom move from one framing to another.
const ease=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k
function shootLake(k,from,to,extra){
 const e=ease(k),u=mix(from[0],to[0],e),v=mix(from[1],to[1],e),z=mix(from[2],to[2],e),hw=W/2/z,hh=H/2/z
 c.translate(W/2,H/2);c.scale(z,z);c.translate(-clamp(u,hw,W-hw),-clamp(v,hh,H-hh))
 // The rod finds the angler's hand through this camera.
 const was=state;state='title';sceneCam=c.getTransform()
 try{lakeView();homeDraw();lightsDraw();tackle();waterFront();skyDraw();if(extra)extra()}finally{state=was;sceneCam=null}
}
function night(top='#0a1a28',low='#123245'){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,low);c.fillStyle=g;c.fillRect(0,0,W,H)
}
// Drizzle in front of the drawn places.
function drizzle(n=60,col='#86c2e655'){for(let i=0;i<n;i++){const q=(scene.t*(.9+hash(i,3)*.5)+hash(i,4))%1,u=hash(i,5)*W-q*60;line(u,q*H,u-7,q*H+26,col,2)}}
function planks(x0,y0,w,h,each,tones){
 for(let i=0;i*each<w;i++){
  const u=x0+i*each,t=tones[Math.floor(hash(i,11)*tones.length)];box(u,y0,each-3,h,t);box(u,y0,3,h,'#ffffff12');box(u+each-6,y0,3,h,'#0006')
  for(let j=0;j<5;j++)box(u+8+hash(i,j+20)*(each-24),y0+hash(i,j+30)*h,2,30+hash(i,j+40)*70,'#0000002b')
 }
}
function daylight(a){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffc48a');g.addColorStop(.35,'#d98a7a');g.addColorStop(1,'#3a4a66')
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=a*.62;c.fillStyle=g;c.fillRect(-40,-40,W+80,H+80);c.restore()
}
// Credits: lines drift up over the lake at first light. '#' is a heading, '=' a title.
const rollChords=[[196,294,392],[220,330,440],[175,262,349],[196,247,392]]
function creditLines(two){
 const l=data.log
 return ['=LAST CAST','One more before dawn','','',
  '#A game by','OSL Creator','',
  '#Written and programmed with','Claude','',
  '#Additional programming','Codex','','',
  '#The people','Ruth','Minnow, who went out again',...(two?['Pip, who only turns left','Harold, in the bathtub','Forty lanterns']:['Somebody in the reeds, not yet introduced']),'',
  '#The residents','The Tollkeeper','Grandmother Coil','The Lantern Eater',...(two?['The old gentleman, as himself']:[]),'A ghost koi, at 4:44','The heron, who left first','',
  '#Your time on the lake',l.fish+' fish landed',...(l.kg?[l.kg+' kg in all']:[]),data.night+(data.night===1?' night':' nights')+' on the water',data.coins+' coins in the tin','','',
  ...(two?['No fish were harmed.','One oar was.','']:['No fish were harmed.','All of them have been told about you.','']),'',
  'Thank you for staying till dawn.']
}
const rollGap=()=>phone?62:50
const rollLength=two=>(creditLines(two).length*rollGap()+H+60)/(phone?74:60)
const places={
 credits:(k,t,s)=>{
  const was=homeBoat;homeBoat=0
  try{places.dawn(k,t,{from:[560,400,1.5],to:[836,470,1],lights:s.lights})}finally{homeBoat=was}
  c.fillStyle='#020d17b0';c.fillRect(0,0,W,H);c.textAlign='center';c.letterSpacing='0px'
  let y0=H-30-t*(phone?74:60)
  for(const row of creditLines(s.two)){
   y0+=rollGap();if(y0<60||y0>H)continue
   const kind=row[0],text='#='.includes(kind||' ')?row.slice(1):row
   c.globalAlpha=clamp(Math.min((y0-80)/90,(H-110-y0)/90))
   c.font=kind==='='?'bold 84px Georgia,serif':kind==='#'?'bold '+(phone?25:20)+'px Consolas,Menlo,monospace':'italic '+(phone?40:32)+'px Georgia,serif'
   c.fillStyle=kind==='='?gold:kind==='#'?'#8bdbd6':'#f3e6c8';c.fillText(text,W/2,y0)
  }
  c.globalAlpha=1
 },
 lake:(k,t,s)=>{const h=homeBoat;if(s.home)homeBoat=s.home;try{shootLake(k,s.from||[836,470,1],s.to||[836,470,1.06],s.extra)}finally{homeBoat=h}},
 dawn:(k,t,s)=>{const keep=time,r=sky.rain,w=sky.flash;time=DAWN_TIME+still+60+110*k;sky.rain=0;sky.flash=0;try{shootLake(k,s.from||[836,470,1.05],s.to||[836,430,1.2],s.extra)}finally{time=keep;sky.rain=r;sky.flash=w}
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);daylight(.5+.4*k)},
 // The dock, with whatever has been brought back to it.
 dock:(k,t,s)=>{
  const has=s.has||[]
  c.save();c.translate(W/2,H/2);c.scale(1.5+k*.08,1.5+k*.08);c.translate(-1000,-250);lakeView();c.restore()
  if(s.day)daylight(.8);else{c.fillStyle='#02101a99';c.fillRect(0,0,W,H)}
  const u=560+k*26
  // Boards running out over the water.
  c.save();c.translate(u,0)
  for(let i=0;i<9;i++){const y0=560+i*i*5.2+i*14,gap=5.2*(2*i+1)+15;box(-640+i*-30,y0,1700+i*60,gap,['#3a2b20','#453325','#33261c'][i%3]);box(-640+i*-30,y0,1700+i*60,3,'#7a5f44');box(-640+i*-30,y0+gap-5,1700+i*60,4,'#0b0806')}
  if(s.day){c.fillStyle='#14100c';c.beginPath();c.moveTo(640,470);c.quadraticCurveTo(860,590,1090,455);c.lineTo(1040,556);c.quadraticCurveTo(860,610,700,556);c.fill();c.fillStyle='#6b4a32';c.beginPath();c.moveTo(652,478);c.quadraticCurveTo(860,592,1078,464);c.lineTo(1034,548);c.quadraticCurveTo(860,598,706,548);c.fill();for(let j=1;j<4;j++){c.strokeStyle='#3a2719';c.lineWidth=3;c.beginPath();c.moveTo(658+j*12,480+j*17);c.quadraticCurveTo(860,586+j*5,1070-j*10,468+j*18);c.stroke()}c.strokeStyle='#c9ab74';c.lineWidth=6;c.beginPath();c.moveTo(205,560);c.quadraticCurveTo(430,640,662,492);c.stroke()}
  // The post.
  box(140,150,74,560,'#0b0806');box(146,150,62,556,'#4a3626');box(146,150,14,556,'#6d523a');box(196,150,12,556,'#2c1f15')
  for(let j=0;j<12;j++)box(156+hash(j,2)*36,170+j*44,3,24,'#2c1f15')
  box(130,136,94,18,'#5b4430');box(130,136,94,5,'#8a6c4d')
  // Iron bracket, and the bell on it.
  box(208,212,190,12,'#12181c');box(208,212,190,4,'#46565e');line(214,290,330,222,'#12181c',10);line(214,288,328,221,'#39474e',3)
  if(has.includes('bell')){
   const a=Math.sin(t*3.2)*.2*(s.ring?1:.12);c.save();c.translate(366,224);c.rotate(a)
   box(-4,0,8,20,'#12181c');c.fillStyle='#1c1206';c.beginPath();c.moveTo(-30,24);c.quadraticCurveTo(-34,82,-62,112);c.lineTo(62,112);c.quadraticCurveTo(34,82,30,24);c.closePath();c.fill()
   c.fillStyle='#b98a2e';c.beginPath();c.moveTo(-25,28);c.quadraticCurveTo(-29,82,-54,107);c.lineTo(54,107);c.quadraticCurveTo(29,82,25,28);c.closePath();c.fill()
   c.fillStyle='#ffe08a';c.beginPath();c.moveTo(-17,32);c.quadraticCurveTo(-20,80,-38,103);c.lineTo(-24,103);c.quadraticCurveTo(-9,78,-8,32);c.fill();box(-54,96,108,6,'#8a641c');box(-8,112,16,16,'#3a2a0c')
   if(s.ring)for(let j=0;j<3;j++){const q=(t*.5+j/3)%1;c.globalAlpha=(1-q)*.5;ring(0,80,60+q*340,'#ffe08a',3)}
   c.restore()
  }else{box(352,224,28,8,'#12181c');for(let j=0;j<4;j++)box(354+j*7,232,4,5+hash(j,9)*8,'#5d6d74')}
  if(has.includes('rope'))for(let j=0;j<5;j++){c.strokeStyle='#1a120a';c.lineWidth=20;c.beginPath();c.ellipse(560,664-j*17,120-j*5,28,0,0,PI*2);c.stroke();c.strokeStyle=j%2?'#c9ab74':'#b09259';c.lineWidth=13;c.stroke();c.strokeStyle='#e8cf9a';c.lineWidth=2;c.setLineDash([7,11]);c.stroke();c.setLineDash([])}
  else if(s.bow){line(160,560,250,640,'#b09259',11);c.strokeStyle='#c9ab74';c.lineWidth=10;c.beginPath();c.ellipse(238,650,32,15,-.4,0,PI*2);c.stroke();c.beginPath();c.ellipse(296,646,32,15,.4,0,PI*2);c.stroke()}
  if(has.includes('light')){glow(176,120,260,'#ffac4566');box(160,84,32,44,'#1a120a');box(165,90,22,32,'#ffcf7a');box(171,98,10,20,'#fff6d8')}
  if(s.glove){c.fillStyle='#1a120a';c.beginPath();c.ellipse(620,676,58,20,.1,0,PI*2);c.fill();c.fillStyle='#8a3b34';c.beginPath();c.ellipse(618,670,50,17,.1,0,PI*2);c.fill();for(let j=0;j<4;j++){c.beginPath();c.ellipse(664+j*3,654+j*10,22,6,.15,0,PI*2);c.fill()}box(566,660,14,22,'#e2d2b8')}
  c.restore();drizzle(s.dry?0:70)
 },
 // The left cabin's door: nailed or open, dirty or blue, dark or lit.
 door:(k,t,s)=>{
  const day=s.day;night(day?'#8a6f6a':'#081420',day?'#caa27a':'#0e2230')
  c.save();c.translate(W/2,H/2);c.scale(1.02+k*.07,1.02+k*.07);c.translate(-W/2,-H/2)
  planks(0,-60,W,H+160,118,day?['#6f5642','#7b604a','#654d3a']:['#231c19','#2a211c','#1e1815'])
  const x0=610,w=360,blue=s.blue?(day?['#4f86a8','#5b93b5','#467a9a']:['#234a63','#28536e','#1f4259']):['#2f2a27','#383230','#2a2522']
  box(x0-34,120,w+68,H,'#0d0a09');box(x0-26,128,w+52,H,day?'#8f7258':'#3a2c22')
  if(s.open){const g=c.createLinearGradient(x0,0,x0+w,0);g.addColorStop(0,'#ffb861');g.addColorStop(1,'#7a3f1c');c.fillStyle=g;c.fillRect(x0,150,w,H);box(x0+60,470,240,16,'#4a2c18');box(x0+80,486,14,200,'#3a2212');box(x0+266,486,14,200,'#3a2212');box(x0+150,420,50,50,'#2c3a40');box(x0+196,432,22,8,'#2c3a40');for(let j=0;j<3;j++){const q=(t*.35+j/3)%1;c.globalAlpha=(1-q)*.5;c.fillStyle='#fff';c.beginPath();c.arc(x0+175+Math.sin(q*6+j)*12,412-q*120,9+q*20,0,PI*2);c.fill()}c.globalAlpha=1
   for(let j=0;j<3;j++)box(x0-150+j*48,150,46,H,blue[j]);box(x0-20,480,12,12,'#d8b25a')}
  else{for(let j=0;j<6;j++){box(x0+j*60,150,58,H,blue[j%3]);box(x0+j*60,150,3,H,'#ffffff18')}
   box(x0+w-52,490,20,20,'#12100c');box(x0+w-50,492,14,14,'#b08a3e')
   if(!s.blue)for(let j=0;j<40;j++)box(x0+hash(j,1)*w,160+hash(j,2)*620,20+hash(j,3)*50,3,'#0000003a')}
  if(s.nails){for(const y0 of [300,560]){box(x0-60,y0,w+120,52,'#100c0a');box(x0-56,y0+4,w+112,44,'#54402f');box(x0-56,y0+4,w+112,8,'#7a6048');for(const u of [x0-36,x0-12,x0+w+4,x0+w+30]){box(u,y0+20,9,9,'#0b0908');box(u+1,y0+20,4,4,'#9a5a3a');box(u+3,y0+29,3,18,'#6b3a2266')}}}
  // The window.
  const lit=s.lit?1:0;box(1130,250,300,260,'#0b0807');box(1142,262,276,236,lit?'#ffb85c':'#0c151b');if(lit){glow(1280,380,420,'#ffac4588');c.fillStyle='#fff1c4';c.fillRect(1262,400,14,40)}else{c.globalAlpha=.2;line(1160,480,1250,270,'#b5d6e4',12);c.globalAlpha=1}
  box(1274,262,12,236,'#2a1e16');box(1142,374,276,12,'#2a1e16')
  if(s.cups){c.translate(0,-110);box(360,800,900,200,day?'#8f7a62':'#2a2420');box(360,800,900,10,'#d2b48c');for(const [u,f] of [[560,1],[690,0]]){box(u-4,736,68,68,'#2a1a12');box(u,740,60,60,'#e9dcc2');box(u,740,60,9,f?'#5a3118':'#b9a98c');box(u+60,752,16,28,'#e9dcc2');box(u+60,758,8,16,'#8f7a62');if(f)for(let j=0;j<3;j++){const q=(t*.4+j/3)%1;c.globalAlpha=(1-q)*.5;c.fillStyle='#fff';c.beginPath();c.arc(u+30+Math.sin(q*5+j)*10,730-q*90,6+q*15,0,PI*2);c.fill()}c.globalAlpha=1}
   if(s.cups===3){box(816,736,68,68,'#2a1a12');box(820,740,60,60,'#c9d6c4');box(820,740,60,9,'#5a3118');box(880,752,16,28,'#c9d6c4');box(880,758,8,16,'#2a2420')}}
  c.restore();if(!day)drizzle(50)
 },
 // The radio on the seat.
 radio:(k,t,s)=>{
  night('#0a1218','#1b140f');planks(-40,560,W+80,460,210,['#3f2e21','#4a3727','#372819'])
  box(-40,556,W+80,8,'#8a6c4d');glow(1330,480,620,'#ff9a3a44')
  c.save();c.translate(W/2+Math.sin(k*2)*8,430+(s.hum?Math.sin(t*40)*.6:0));const z=1.15+k*.1;c.scale(z,z)
  c.fillStyle='#0006';c.beginPath();c.ellipse(0,176,290,24,0,0,PI*2);c.fill()
  line(170,-110,290,-330,'#12181c',8);line(170,-110,290,-330,'#8fa0a6',3)
  box(-256,-126,512,296,'#0c0a08');box(-246,-116,492,276,'#4f5a3f');box(-246,-116,492,14,'#7f8c66');box(-246,140,492,20,'#333b29')
  box(-220,-84,230,210,'#1a1d15');for(let i=0;i<9;i++)for(let j=0;j<8;j++)box(-208+i*24,-72+j*25,12,12,'#39402f')
  box(36,-84,184,74,'#1a120a');box(42,-78,172,62,s.off?'#3a3020':'#ffb44a');if(!s.off)glow(128,-46,150,'#ffac4577')
  for(let i=0;i<11;i++)box(50+i*15,-70,2,i%5?10:22,'#3a1c08');const n=128+Math.sin(t*.9)*40*(s.off?0:1);box(n,-76,3,58,'#b3261e')
  for(const u of [78,178]){c.fillStyle='#12100c';c.beginPath();c.arc(u,60,34,0,PI*2);c.fill();c.fillStyle='#8f8468';c.beginPath();c.arc(u,60,28,0,PI*2);c.fill();line(u,60,u+Math.cos(t*.2+u)*22,60+Math.sin(t*.2+u)*22,'#2a2418',5)}
  if(s.watch){c.fillStyle='#0c0a08';c.beginPath();c.arc(360,120,62,0,PI*2);c.fill();c.fillStyle='#b98a2e';c.beginPath();c.arc(360,120,56,0,PI*2);c.fill();c.fillStyle='#f3ead2';c.beginPath();c.arc(360,120,45,0,PI*2);c.fill();for(let i=0;i<12;i++)box(358+Math.sin(i*PI/6)*38,118-Math.cos(i*PI/6)*38,4,4,'#2a1a12');const h=4.733*PI/6,m=44*PI/30;line(360,120,360+Math.sin(h)*22,120-Math.cos(h)*22,'#2a1a12',6);line(360,120,360+Math.sin(m)*35,120-Math.cos(m)*35,'#2a1a12',4)}
  if(!s.off)for(let j=0;j<3;j++){const q=(t*.6+j/3)%1;c.globalAlpha=(1-q)*.35;ring(-104,20,40+q*300,'#9fe0d8',3)}
  c.restore()
 },
 // Under the boat, with a shape in it.
 deep:(k,t,s)=>{
  night('#0f4256','#01070d')
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const u=300+i*230+Math.sin(t*.4+i)*40;c.globalAlpha=.05+.03*Math.sin(t+i*2);c.fillStyle='#7fd0e0';c.beginPath();c.moveTo(u,0);c.lineTo(u+70,0);c.lineTo(u-120,H);c.lineTo(u-330,H);c.fill()}c.restore()
  // The hull and the lantern, far above.
  c.fillStyle='#02101a';c.beginPath();c.ellipse(W/2+60,60,230,34,0,0,PI);c.fill()
  if(!s.dark)glow(W/2+230,40,170,'#ffac4577')
  for(let i=0;i<50;i++){c.globalAlpha=.25+.3*hash(i,6);const q=(hash(i,7)+t*.02*(1+hash(i,8)))%1;box(hash(i,9)*W+Math.sin(t+i)*8,H*(1-q),3,3,'#b5e2e6')}
  c.globalAlpha=1
  const keep=[fish,giant,swim,boss];fish=s.fish;boss=-1
  try{newFish();newGiant();swim.tail=t*2.2;c.save();c.globalAlpha=clamp(k*3)*.95
   const u=mix(W+420,W*.42,ease(clamp(k*1.15))),v=560+Math.sin(t*.8)*24,z=2.1+k*.5
   c.translate(u,v);c.scale(z,z);drawGiant(0,0,Math.sin(t*.7)*.05,1);c.restore()
  }finally{[fish,giant,swim,boss]=keep}
  const g=c.createRadialGradient(W/2,H/2,260,W/2,H/2,980);g.addColorStop(0,'#01070d00');g.addColorStop(1,'#01070df0');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H)
 },
 // Letters cut under the seat.
 carve:(k,t)=>{
  night('#140d08','#0a0604');planks(-40,160,W+80,620,330,['#5a4230','#644a36','#523b2a'].slice(0,3))
  glow(500+k*600,420,620,'#ff9a3a66');c.font='900 190px Georgia,serif';c.textAlign='center';c.letterSpacing='26px'
  c.fillStyle='#8f6d4c';c.fillText('RUTH',W/2+16,548);c.fillStyle='#1d120a';c.fillText('RUTH',W/2+12,543);c.letterSpacing='0px'
 },
 dark:()=>{}}

// What plays when.
const L=(from,to,text,more)=>({at:'lake',from,to,text,...more}),V=s=>({...s,who:1})
const knock=()=>tone(140,60,.5,.1),bellRing=()=>ringBell(),static_=()=>hiss(3000,.05,.6),low=()=>{tone(58,40,1.6,.14);tone(87,62,1.3,.07,.3)}
const scenes={
 credits:two=>[{at:'credits',roll:1,two,lights:two?12:0,text:'',len:rollLength(two)}],
 prologue:()=>[
  L([836,300,1.05],[836,330,1.25],'I grew up on this lake. My grandmother Ruth raised me, in the cabin on the left.'),
  {at:'dock',bow:1,text:'Last October I stayed out too long and got caught in a storm. She took the old skiff and came looking for me.'},
  L([430,390,2.2],[425,370,2.7],'I got home. She didn’t.'),
  {at:'radio',text:'There’s a radio in each of our boats. She put them there so she could nag me. Since that night, mine has only had static on it.',sound:static_},
  V({at:'radio',hum:1,text:'“…hello? I can see a lantern.”',sound:static_}),
  L([520,150,3.2],[430,360,1.6],'That was last night. It only reaches her out here, after dark, and by sunrise it’s static again. So I leave her window lit, and I row out.')],
 open:[null,
  ()=>[{at:'door',blue:1,lit:1,text:'I fixed the lamp in Ruth’s window again. New bulb, new wire.'},{at:'door',blue:1,text:'It’ll go out at half past two. It does every night.',sound:knock}],
  ()=>[{at:'dock',text:'The dock bell used to call the boats in. She rang it for me that night, and I rowed toward it.'},{at:'dock',text:'Then it stopped. The bolts weren’t undone. Something bit through them.',sound:knock}],
  ()=>[{at:'dock',has:['bell'],text:'The forecast says stay in. Everyone with any sense has pulled their boat up.'},{at:'radio',hum:1,text:'But she comes through clearest in bad weather, so I’ve got my coat on.',sound:static_}],
  ()=>[{at:'dock',has:['bell'],bow:1,text:'There’s still an end of rope tied to the dock, with Ruth’s bow in it.'},{at:'dock',has:['bell'],bow:1,text:'The other forty feet went out with the skiff.'}],
  ()=>[{at:'door',blue:1,lit:1,text:'She asked me what colour the door was.'},{at:'door',blue:1,lit:1,text:'Blue, Ruth. You let me choose it.',sound:()=>chord(294,349,440)}],
  ()=>[{at:'radio',watch:1,text:'Her watch was in the pocket of the coat she gave me. It stopped at 4:44, the night she went out.'},{at:'radio',watch:1,text:'It’s warm tonight.',sound:knock}],
  ()=>[{at:'dock',has:['bell','rope','light'],text:'The bell, the rope, the light. I’ve checked each one twice.'},{at:'radio',hum:1,text:'I’ve made up her bed. I haven’t told her that, in case it’s bad luck.'}]],
 close:[
  ()=>[L([430,390,1.6],[430,360,1.2],'She talked to me for half the night and never once asked my name.'),{at:'radio',text:'I’m not going to tell her yet. I don’t want to frighten her off the air.',sound:static_}],
  ()=>[{at:'door',blue:1,text:'I stood outside her door for a while with the lamp in my hand.'},{at:'dock',bow:1,text:'A bell, a rope and a light. They’re all down there somewhere. I can fish.'}],
  ()=>[{at:'dock',has:['bell'],ring:1,text:'I hung it back on the bracket and rang it until my arm hurt.',sound:bellRing},V(L([1146,140,2.6],[1146,130,3.2],'“I hear it,” she said. “I hear it, I hear it.”',{sound:()=>setTimeout(bellRing,900)}))],
  ()=>[{at:'dock',has:['bell'],dry:1,text:'The rain stopped the moment I stepped onto the dock.'},{at:'dock',has:['bell'],dry:1,glove:1,text:'There’s a glove in the bottom of the boat. It’s one of hers. It wasn’t there when I set out.'}],
  ()=>[{at:'dock',has:['bell','rope'],text:'Forty feet of rope, and it isn’t even wet. I tied it on with a proper knot this time.'}],
  ()=>[{at:'carve',text:'She cut her name under this seat when she was nine. It’s always been her boat.',sound:knock},L([430,380,2.4],[430,370,1.5],'She went out in the leaky skiff because I had the good one.')],
  ()=>[{at:'door',blue:1,lit:1,text:'I put her light in the window. Half past two came and went, and it stayed lit.',sound:()=>chord(392,494,587)},V(L([520,140,3.4],[700,300,1.2],'“There,” she said. “That’s what home looks like.”'))],
  null],
 // Before a fight, and at the turn of the story.
 [TOLL]:()=>[{at:'deep',fish:TOLL,text:'Something is ringing, a long way down.',sound:()=>{low();bellRing()}},V({at:'deep',fish:TOLL,text:'“That’s it. That’s the one that took the bell.”'})],
 [COIL]:()=>[{at:'deep',fish:COIL,text:'She’s longer than the boat. She’s longer than the dock.',sound:low},V({at:'deep',fish:COIL,text:'“Don’t let her get a loop on you. She got one on me.”'})],
 [EATER]:()=>[{at:'deep',fish:EATER,text:'So that’s what has been putting her window out.',sound:low},V({at:'deep',fish:EATER,dark:1,text:'“I saw its teeth. And then I didn’t see anything.”'})],
 boat:()=>[L([1000,230,1.8],[930,190,3.4],'There’s someone in that boat. I’d know the way she rows anywhere.',{sound:static_,home:.45}),V({at:'radio',hum:1,text:'“Hello? Is that you? Are you the one I’m looking for?”'}),L([900,200,2.6],[520,330,1.5],'She’s been going round out here since October, looking for me.',{home:.45})],
 // The night is over and the job isn't done. The first line says what went wrong.
 lost:why=>{
  const sun=clockMin()>=299,home=data.story.ch>=8,again=['There’s always tonight.','She waited for me all those years after school. I can wait one more day.','I’ll sleep, and eat something, and row out again.'][(data.story.tries||1)%3]
  return [sun?{at:'dawn',text:why,sound:home?null:static_}:L([700,300,1.2],[520,150,2.6],why,{sound:low}),
   home?{at:'door',blue:1,day:sun,lit:!sun,cups:1,text:'Ruth has left a cup on the step for me. We’ll go again tonight.'}:{at:'radio',off:1,text:sun?'I sit there with the radio in my lap until my hands get cold.':'I call her for an hour. Nothing. I may as well row in.',sound:knock},
   ...(home?[]:[{at:'dock',has:gotBack(),day:sun,dry:sun,text:again}])]},
 // An ordinary night, when the sun comes up on it.
 dawn:()=>{
  const n=data.req.filter(isDone).length,t=data.tonight,home=data.eggs.includes('story')
  return [{at:'dawn',from:[430,380,1.9],to:[836,430,1.1],text:n===3?'Sunrise. Every request on the board, done. I could get used to this.':t.fish===0?'Sunrise, and not one fish. Even the heron looked sorry for me.':n===0?'Sunrise. I caught my supper, but nothing anyone had asked me for.':dawnLines[data.night%dawnLines.length],sound:n?()=>chord(392,523,659):low},
   home?{at:'door',blue:1,day:1,lit:1,cups:1,text:n?'Ruth has the kettle on. I can smell the toast from the dock.':'Ruth takes one look at me and puts the kettle on.'}:{at:'dock',day:1,dry:1,has:gotBack(),text:n?'I tie up, stiff all over, and go to find my bed.':'I tie up. Nobody asks how it went. I think they can tell.'}]},
 // Part two.
 open2:[
  ()=>[L([1000,300,1.3],[1180,250,2.2],'There’s a light in the reeds that wasn’t there yesterday.',{water:'reeds',pip:1}),L([1180,250,2.2],[1200,250,2.8],'It’s going round in small, worried circles.',{water:'reeds',pip:1})],
  ()=>[{at:'dock',has:['bell','rope','light'],text:'Pip’s oar is missing. There are bite marks on the boat.',sound:knock},L([1100,520,1.5],[1150,560,2],'Pip has drawn me a picture of the suspect. It’s mostly mouth.',{water:'reeds'})],
  ()=>[{at:'radio',text:'Pip isn’t answering. In the kitchen, Ruth has stopped buttering toast.'},L([1180,250,2.2],[1000,300,1.2],'There’s no light in the reeds tonight.',{water:'reeds',sound:low})],
  ()=>[{at:'door',blue:1,lit:1,text:'There’s a notice on our blue door, in eleven kinds of handwriting, all of them Pip’s.'},{at:'door',blue:1,lit:1,text:'“TONIGHT. BRING A LANTERN. BRING TOAST.”',sound:()=>chord(330,392,494)}]],
 close2:[
  ()=>[{at:'dock',has:['bell','rope','light'],text:'Two boats at the dock tonight. Pip has tied theirs up with eleven knots.'},V({at:'door',blue:1,lit:1,cups:1,text:'“They’ll be back,” says Ruth. “The ones who talk to themselves always come back.”'})],
  ()=>[{at:'dock',has:['bell','rope','light'],dry:1,text:'The oar is on the dock. Beside it, very neatly, is one small fish.'}],
  ()=>[{at:'door',blue:1,lit:1,cups:3,text:'Three cups on the step tonight.'},V({at:'door',blue:1,lit:1,cups:3,text:'“Somebody came out for me, once,” says Ruth, and doesn’t look at me. “It’s only fair.”'})],
  null],
 eater2:()=>[{at:'deep',fish:EATER,dark:1,text:'It’s found a smaller light than mine.',sound:low},{at:'deep',fish:EATER,text:'Over here. Look over here. Leave them alone and look at me.'}],
 ending2:()=>[
  L([836,300,1.1],[836,230,1.5],'I count forty lanterns, lose my place, and start again.',{lights:40,sound:()=>chord(262,330,392,523)}),
  V(L([520,180,2.2],[700,200,1.8],'“You kept one light going for me,” says Ruth. “I used to count it.”',{lights:40})),
  V(L([1100,200,2.2],[836,300,1.1],'“I’d never get to the end of these.”',{lights:40})),
  {at:'dock',has:['bell','light'],day:1,dry:1,ring:1,text:'In the morning there are nine boats at the dock, and wet footprints, and no toast left anywhere.',sound:bellRing},
  {at:'radio',hum:1,text:'On the seat, the radio clicks. “Hello?” says somebody I’ve never met. “Is this thing on?”',sound:static_},
  {at:'dawn',from:[430,380,2.2],to:[836,470,1],lights:12,text:'I pick it up.',sound:()=>chord(392,523,659,784),len:7}],
 ending:()=>[
  {at:'dawn',text:'The sun’s up. The radio clicks off, and I don’t mind, because I can hear her oars.',sound:static_},
  {at:'dock',has:['bell','light'],day:1,dry:1,ring:1,text:'The old skiff is tied up at our dock, on forty feet of dry rope. She’s finished it with a bow.',sound:bellRing},
  {at:'door',blue:1,day:1,open:1,text:'The blue door is open. Somebody has put the kettle on.',sound:()=>chord(262,330,392,523)},
  V({at:'door',blue:1,day:1,cups:1,lit:1,text:'“All winter out there,” says Ruth, “and you still hold that rod like a broom.”'}),
  {at:'door',blue:1,day:1,cups:1,lit:1,text:'Two cups on the step. One of them is mine.'},
  {at:'dawn',from:[430,380,2.2],to:[836,470,1],text:'She stayed out until she’d found me. So I stayed till dawn.',sound:()=>chord(392,523,659,784),len:8}]}
// What hangs on the dock by this point in the story.
function gotBack(){const n=data.story.ch;return ['bell','rope','light'].slice(0,n>6?3:n>4?2:n>2?1:0)}

'use strict'
// Who sits in the boat. The raincoat angler is part of the painting; the others
// are drawn here in the same pose, then cached. Looks only. Coordinates are lake
// pixels, so every part lines up with the rod, the reel and the bench.
const anglers={
 raincoat:['Yellow raincoat',0],
 ginger:['Orange cat',250,'#c8702a'],
 dad:['Dad in socks and sandals',300,'#7f9fc0'],
 blackcat:['Black cat',400,'#3d4658'],
 dog:['Cool dog',400,'#2f9a94'],
 gym:['Gym bro, no raincoat',450,'#b8593f'],
 capy:['Unbothered capybara',500,'#8a6038']}
const INK='#140f16',SPRITE={x:270,y:280,w:220,h:200}
// Arm colours: outline, shade, middle, light, then the hand and its highlight.
const arms={
 ginger:{r:[12,10,8],up:['#5a2a0e','#a65318','#d87a2c','#f3a352'],low:['#5a2a0e','#a65318','#d87a2c','#f3a352'],hand:['#6b4a30','#f2dcb8','#fff4da'],stripe:'#9c4a14'},
 blackcat:{r:[12,10,8],up:['#0a0c14','#1d2230','#323a4e','#5a6784'],low:['#0a0c14','#1d2230','#323a4e','#5a6784'],hand:['#0a0c14','#3a4359','#7482a3']},
 capy:{r:[14,12,9],up:['#3a2312','#6d4524','#8f6036','#b98650'],low:['#3a2312','#6d4524','#8f6036','#b98650'],hand:['#2c1a0e','#5d3c22','#8a6038']},
 dog:{r:[14,12,8],up:['#0c3d40','#1b6e70','#2f9a94','#62c9ba'],low:['#5b3a1e','#b98a58','#e0b27c','#f6d6a6'],hand:['#6b4a30','#f4e6cc','#ffffff'],flower:1},
 dad:{r:[13,12,7.5],up:['#2c3c55','#587799','#86a6c6','#b9d2e6'],low:['#6d3a22','#c07f58','#e5a87e','#ffd0a6'],hand:['#6d3a22','#e5a87e','#ffd0a6']},
 gym:{r:[17,15,10],up:['#5a2a16','#a35c36','#cc8251','#f0ad78'],low:['#5a2a16','#a35c36','#cc8251','#f0ad78'],hand:['#5a2a16','#cc8251','#f0ad78']}}
function anglerId(){return data.angler&&data.angler!=='raincoat'&&anglers[data.angler]?data.angler:''}

// Drawing helpers for one sprite canvas.
function pen(g){
 const el=(x,y,rx,ry,fill,rot=0,edge=2)=>{
  g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2)
  if(edge){g.strokeStyle=INK;g.lineWidth=edge*2;g.stroke()}
  g.fillStyle=fill;g.fill()
 }
 const sh=(d,fill,edge=2)=>{
  const p=new Path2D(d)
  if(edge){g.strokeStyle=INK;g.lineWidth=edge*2;g.lineJoin='round';g.stroke(p)}
  if(fill){g.fillStyle=fill;g.fill(p)}
 }
 const ln=(d,col,w=1.5)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))}
 // A limb: outline, body and a lit upper edge.
 const tube=(d,w,col,lit)=>{ln(d,INK,w+4);ln(d,col,w);g.save();g.translate(-.5,-w*.22);ln(d,lit,w*.34);g.restore()}
 return {el,sh,ln,tube}
}
const anglerArt={
 cat(g,part,eyes,black){
  const {el,sh,ln}=pen(g)
  const fur=black?'#2b3244':'#d87a2c',dark=black?'#171b27':'#a65318',lit=black?'#5d6a89':'#f6ab5c',pale=black?'#3d475e':'#f7dfb8'
  const pad=black?'#57627c':'#f3b7a0'
  if(part==='legs'){
   el(388,439,27,12,dark,-.1);el(424,437,9,14,fur,.25);el(426,437,5,8,pad,.25,0)
   el(374,446,30,12,fur);el(366,441,18,5,lit,-.1,0)
   if(!black)ln('M362 436l3 8M372 435l2 8M382 437l1 8',dark,2.5)
   el(410,447,9,13,fur,.2);el(412,449,5,7,pad,.2,0)
   for(const [x,y] of [[409,437],[414,438],[417,442]])el(x,y,1.8,2,pad,0,0)
   return
  }
  // Pear-shaped body with a pale front.
  sh('M336 384C318 400 310 440 326 455C342 462 374 461 386 455C396 438 388 402 372 386Z',fur)
  g.save();g.clip(new Path2D('M336 384C318 400 310 440 326 455C342 462 374 461 386 455C396 438 388 402 372 386Z'));el(376,430,19,31,pale,.08,0);g.restore()
  ln('M325 446C318 432 322 412 332 400',lit,3)
  el(357,378,23,12,dark)
  if(!black)ln('M320 420l11 4M318 432l12 3M321 444l11 1',dark,3)
  // Ears, head and cheeks.
  sh('M323 338L321 303C332 306 342 313 347 322Z',fur);sh('M327 329L326 311C333 314 338 318 341 323Z',black?'#5b5069':'#f0a58e',0)
  sh('M361 319C365 309 373 302 382 300L386 334Z',fur);sh('M368 319C371 312 375 308 379 306L381 326Z',black?'#5b5069':'#f0a58e',0)
  el(354,348,37,30,fur)
  sh('M319 352C322 372 338 378 354 378C372 378 388 372 390 356C378 372 334 372 319 352Z',dark,0)
  g.globalAlpha=.75;el(343,330,17,7,lit,-.25,0);g.globalAlpha=1
  el(370,362,11,8,pale,0,0);el(384,361,10,8,pale,0,0)
  if(!black){ln('M348 319l2 10M357 318l0 11M366 320l-2 9',dark,3);ln('M319 346l11 2M320 355l11 0',dark,2.6)}
  if(eyes==='shut')ln('M356 347q7 5 13 0M379 346q5 5 10 0',INK,2.4)
  else{
   const iris=black?'#ffd84a':'#9fd65a'
   el(363,345,7.5,7,iris,0,1.4);el(384,344,5.6,6.6,iris,0,1.4)
   el(365.5,345,2.4,5.6,INK,0,0);el(386,344,2,5.2,INK,0,0)
   // Half-lowered lids: patient, or judging you.
   sh('M354 344C357 335 369 335 372 343Z',fur,0);ln('M354 343.5C358 340 368 340 372 343',INK,1.8)
   sh('M378 343C380 335 388 335 391 342Z',fur,0);ln('M378 342.5C381 339 388 339 391 341.5',INK,1.8)
   el(363.5,344.6,1.3,1.3,'#fff',0,0);el(384.4,344,1.1,1.1,'#fff',0,0)
  }
  sh('M374 354h8l-4 5Z',black?'#8d6f86':'#e0705e',.6);ln('M378 359v3M378 362q-5 5-9 1M378 362q4 5 8 1',INK,1.4)
  ln('M360 361l-22-3M360 365l-21 4M392 360l13-4M392 364l13 2','#fff4dabb',1)
  if(black){
   sh('M331 376C345 386 370 386 385 375L384 383C369 393 345 393 333 384Z','#b0303a')
   el(366,390,5.5,5.5,'#f4c04a');ln('M363 391h6',INK,1.4);el(364,387.6,1.4,1.4,'#fff2c0',0,0)
  }else{
   sh('M330 375C345 385 372 385 387 374L386 384C380 389 374 391 370 392L362 408L350 393C342 392 336 389 331 385Z','#2f6fa8')
   ln('M336 383C350 391 370 390 382 382','#79b3dc',2)
   for(const [x,y] of [[360,397],[345,388],[374,387]])el(x,y,1.6,1.6,'#e6f1fa',0,0)
  }
 },
 ginger(g,part,eyes){anglerArt.cat(g,part,eyes,false)},
 blackcat(g,part,eyes){anglerArt.cat(g,part,eyes,true)},
 capy(g,part,eyes){
  const {el,sh,ln}=pen(g),fur='#8f6036',dark='#6d4524',lit='#bd8b55'
  if(part==='legs'){
   el(392,441,25,12,dark,-.08);sh('M408 436C420 430 434 434 437 442C438 449 430 452 418 451C410 450 406 444 408 436Z','#5d3c22')
   el(374,446,33,13,fur);el(364,440,20,5,lit,-.1,0)
   sh('M398 445C408 438 424 441 427 449C428 456 418 459 406 458C398 456 395 450 398 445Z','#5d3c22');ln('M418 447l3 8M411 446l2 10','#2c1a0e',1.6)
   return
  }
  // A barrel of a body, then one long unhurried head.
  sh('M328 378C306 396 302 440 318 456C340 464 380 463 392 455C400 436 396 400 378 382Z',fur)
  sh('M364 392C384 404 392 436 384 455C372 459 362 458 354 454C370 436 370 412 358 398Z','#a87a4a',0)
  ln('M318 448C308 428 314 408 326 394',lit,3.5)
  for(let i=0;i<9;i++)ln('M'+(318+i*5)+' '+(404+(i*17)%44)+'l-3 6',i%2?dark:lit,1.6)
  el(325,328,7,8,dark,-.4);el(326,329,3.6,4.6,'#3a2312',-.4,0)
  sh('M318 350C314 326 334 314 352 317C366 318 378 326 392 331C404 335 408 344 407 358C406 372 396 379 382 379L346 382C328 382 319 368 318 350Z',fur)
  sh('M374 330C392 330 406 338 407 356C406 372 396 379 382 379C372 372 368 344 374 330Z',dark,0)
  sh('M324 362C334 374 352 377 378 375L370 381L346 382C332 381 326 372 324 362Z',dark,0)
  g.globalAlpha=.7;el(346,325,19,6,lit,.12,0);g.globalAlpha=1
  el(343,322,7,7.5,fur,-.3);el(344,323,3.6,4.4,'#3a2312',-.3,0)
  for(let i=0;i<10;i++)ln('M'+(326+i*5)+' '+(336+(i*13)%34)+'l5 2',i%2?dark:lit,1.4)
  el(399,345,3,2.2,INK,.3,0);ln('M404 360C396 366 386 366 379 363',INK,1.8)
  if(eyes==='shut')ln('M358 342q7 5 13 1',INK,2.6)
  else{el(365,342,6,5,INK,0,0);sh('M356 342C358 334 371 334 374 341Z',fur,0);ln('M357 341.5C361 338 370 338 374 341.5',INK,2.2);el(367,343,1.5,1.5,'#fff',0,0)}
  // The orange stays on. It always stays on.
  el(352,309,11,9.5,'#f0932b');el(349,305.5,5,3,'#ffc56b',-.3,0);sh('M352 300c2-5 8-7 12-5c-2 5-7 7-12 5Z','#5f9a3c',1.4);ln('M352 301v-3','#3a2a12',2)
 },
 dog(g,part,eyes){
  const {el,sh,ln}=pen(g),tan='#d9a468',white='#f4ead6',brown='#7a4522'
  if(part==='legs'){
   el(390,440,27,11,'#b98a58',-.08);el(426,438,9,12,white,.25);el(374,446,31,12,tan);el(364,441,18,4.5,'#f3cc96',-.1,0)
   el(412,448,10,11,white,.2);ln('M410 440l1 6M415 440l1 6','#a8906c',1.6)
   return
  }
  // Holiday shirt, open collar.
  sh('M332 382C316 400 312 440 324 456C344 463 378 462 388 455C396 436 388 400 374 384Z','#2f9a94')
  sh('M372 390C384 408 390 436 386 455L374 459C380 436 374 408 362 394Z','#1b6e70',0);ln('M326 446C320 430 322 412 332 398','#62c9ba',3)
  for(const [x,y] of [[334,412],[328,436],[348,448],[366,442],[371,414]]){for(let k=0;k<5;k++){const a=k*1.257;el(x+Math.cos(a)*3.4,y+Math.sin(a)*3.4,2.2,2.2,'#ffd9c8',0,0)}el(x,y,1.8,1.8,'#f0643c',0,0)}
  el(353,376,19,13,'#b98a58')
  sh('M336 380C350 392 364 392 376 381L380 392L364 402L356 392L342 400L333 388Z','#62c9ba',1.5)
  el(352,346,33,29,tan);sh('M356 318C366 316 376 322 380 332C372 338 366 348 364 360C356 352 352 334 356 318Z',white,0)
  g.globalAlpha=.6;el(340,327,14,5,'#f6d6a6',-.35,0);g.globalAlpha=1
  sh('M364 350C372 342 392 342 401 348C406 354 403 366 392 370C378 374 364 372 360 364Z',white)
  el(400,348,6,5,INK,.1,0);el(398.5,346,1.8,1.2,'#8b95a5',0,0)
  ln('M398 354C397 361 388 365 378 363',INK,1.8);sh('M386 364c0 8 7 10 9 5c1-3 0-6-1-8Z','#e0705e',1.2)
  sh('M333 322C318 326 312 350 318 374C324 382 334 380 337 370C340 354 342 336 341 325Z',brown);ln('M326 334C321 346 321 358 324 368','#a5683c',3)
  if(eyes==='shut'){
   // Asleep, the shades slide down the snout.
   ln('M364 340q6 4 11 0',INK,2.4);ln('M340 342L372 350',INK,3)
   sh('M368 345L392 346L390 355C384 359 374 358 370 353Z','#11151f',1);ln('M374 348l5 5','#7fb7e6',2)
  }else{
   ln('M336 338L360 336',INK,3.4)
   sh('M356 331L394 332L392 343C386 349 380 347 378 341L375 340C372 350 360 350 358 343Z','#11151f',1);ln('M362 334l5 8M382 334l4 7','#7fb7e6',2.2)
  }
 },
 dad(g,part,eyes){
  const {el,sh,ln,tube}=pen(g),skin='#e5a87e',lit='#ffd0a6',shade='#c07f58'
  if(part==='legs'){
   tube('M372 430L420 416',19,'#b9a37a','#dccaa2');tube('M419 419L436 438',12,skin,lit);tube('M428 429L438 440',13,'#e9e6da','#ffffff')
   ln('M426 434l10-7','#c0392b',2);sh('M430 442C440 438 456 441 463 447L462 452L430 452Z','#7a4a26');ln('M438 441l4 9M447 442l3 8','#4b2c14',2.4)
   tube('M356 444L402 432',21,'#c9b48a','#e9d9b2');ln('M374 437l14 8M372 447l12-3','#9c8660',1.6)
   tube('M402 434L412 448',12,skin,lit);tube('M406 440L414 450',13,'#e9e6da','#ffffff');ln('M403 446l11-7M405 449l11-7','#c0392b',1.8)
   sh('M404 452C414 448 430 451 438 457L436 462L404 462Z','#7a4a26');ln('M412 451l4 9M422 452l3 8','#4b2c14',2.4)
   return
  }
  // Polo shirt, tucked in, phone on the belt.
  sh('M336 382C320 396 314 432 322 452L386 452C394 430 390 398 374 384Z','#86a6c6')
  g.save();g.clip(new Path2D('M336 382C320 396 314 432 322 452L386 452C394 430 390 398 374 384Z'))
  for(let i=0;i<5;i++)ln('M312 '+(404+i*10)+'C340 '+(410+i*10)+' 368 '+(410+i*10)+' 396 '+(403+i*10),'#4f7396',3)
  g.restore();ln('M325 440C320 424 324 408 334 396','#b9d2e6',3)
  sh('M321 447L387 446L387 455C366 460 342 460 323 456Z','#5b3a1e');el(380,451,4,3.4,'#e7c86a');sh('M330 445h10v12h-10Z','#1c222c',1.4);ln('M333 449h4','#7fb7e6',2)
  el(357,378,15,11,shade)
  sh('M338 379C350 390 366 390 378 379L382 390L364 398L357 389L344 397L334 388Z','#b9d2e6',1.5)
  el(355,351,28,27,skin);sh('M330 360C336 374 348 379 360 378C372 377 380 370 382 362C374 374 344 376 330 360Z',shade,0)
  el(336,353,6,8,shade);el(336,353,3,5,'#a8623f',0,0)
  el(386,354,6,5,lit,0,1.6)
  // Grey moustache and reading glasses.
  sh('M366 364C372 358 386 358 391 363C392 369 386 370 380 367C376 371 366 371 366 364Z','#c9cdcf',1.4);ln('M371 365l3 1M380 363l5 2','#8f979b',1.4)
  if(eyes==='shut')ln('M362 350q5 4 10 0M380 349q3 3 6 0',INK,2.2)
  else{el(368,349,2.4,3.2,INK,0,0);el(383,348,2,3,INK,0,0)}
  g.globalAlpha=.3;g.fillStyle='#bfe6ff';g.fillRect(361,344,12,9);g.fillRect(379,344,8,8);g.globalAlpha=1
  g.strokeStyle='#20242c';g.lineWidth=2.2;g.strokeRect(360,343,14,11);g.strokeRect(378,343,10,10);ln('M374 347h4M360 347L340 345','#20242c',2)
  // Bucket hat with a lure hooked in the band.
  sh('M332 331C331 312 344 303 358 303C372 303 382 312 382 330Z','#a9986c');ln('M339 318C343 310 350 307 358 307','#d2c393',3);ln('M333 328C350 333 368 332 382 327','#6e6242',4)
  sh('M318 341C326 328 342 326 358 326C376 326 390 330 397 339C386 342 376 336 358 336C340 336 330 344 318 341Z','#bcab7c');ln('M324 338C336 329 376 328 390 336','#dccfa2',2)
  el(345,324,4,2.6,'#e0553c',-.2,1);ln('M341 325l-3 4','#e8eef0',1.4)
 },
 gym(g,part,eyes){
  const {el,sh,ln,tube}=pen(g),skin='#cc8251',lit='#f0ad78',shade='#a35c36'
  if(part==='legs'){
   tube('M372 430L420 415',22,'#23262f','#474d5c');tube('M421 419L438 438',14,skin,lit);sh('M430 440C436 434 446 438 462 444C468 448 466 453 460 453L430 453Z','#e9ecef');ln('M432 450h32','#d6ff3d',3)
   tube('M356 443L402 430',24,'#2c303b','#59617a');ln('M346 452L396 440','#e9ecef',2.4);tube('M403 434L414 448',15,skin,lit)
   sh('M404 450C410 443 422 447 438 454C443 458 441 463 436 463L404 463Z','#f7f9fa');ln('M406 460h34','#d6ff3d',3);ln('M414 449l5 4M419 448l5 4','#8f97a3',1.6)
   return
  }
  // All shoulders. Tank top, no raincoat, no regrets.
  sh('M332 383C316 387 310 402 313 418C316 436 322 448 327 456L385 456C393 436 397 412 388 396C384 388 376 384 368 383Z',skin)
  sh('M331 390C318 402 318 438 327 456L385 456C391 438 389 410 381 396C373 406 351 408 341 390Z','#c8322e',1.4)
  ln('M337 384C335 390 333 394 331 398M374 385C377 390 380 394 381 399','#c8322e',6);ln('M327 446C321 430 322 412 329 402','#ee6a58',3)
  ln('M316 406C317 396 322 390 330 388',lit,4)
  sh('M338 372L376 372L380 388C368 394 350 394 334 388Z',skin);ln('M341 380C350 388 364 388 374 381',shade,3)
  // Square jaw, stubble, headband.
  sh('M332 342C330 320 344 311 358 312C374 312 384 322 384 340L386 352L383 366C378 376 366 379 356 378C344 376 334 364 332 342Z',skin)
  sh('M338 358C342 370 350 377 358 378C370 378 380 374 383 364C376 368 366 364 360 366C350 366 342 364 338 358Z','#8a5638',0)
  el(337,349,5.5,7.5,shade);el(385,351,5,4.6,lit,0,1.6)
  sh('M331 340C328 320 338 309 350 307L354 303L360 307L367 303L371 307C381 309 386 315 387 324C376 320 362 322 352 324C346 328 342 334 340 344Z','#2a1a14');ln('M339 320C344 313 352 311 360 312','#5f4030',3)
  sh('M333 335l-10 8l8 2l-5 9l10-8Z','#e8eef0',1.5)
  sh('M331 334C346 322 372 320 387 326L387 334C372 329 348 331 332 343Z','#e8eef0');ln('M334 337C348 327 372 325 385 329','#c8322e',2.2)
  if(eyes==='shut')ln('M361 347q5 4 10 0M378 346q3 3 6 0',INK,2.4)
  else{el(367,347,2.6,3.2,INK,0,0);el(381,346,2.1,3,INK,0,0);el(366,346,.9,.9,'#fff',0,0)}
  ln('M360 341l12-1M376 338l9-3','#2a1a14',3.4);ln('M366 366C372 370 380 368 383 362',INK,2);ln('M372 365h8','#fff',2)
 }}
// Two lights as in the painting: night blue from the left, lantern amber from the right.
const spriteCache={}
function anglerSprite(id,part,eyes='open'){
 const key=id+part+eyes
 if(spriteCache[key])return spriteCache[key]
 const cv=document.createElement('canvas');cv.width=SPRITE.w;cv.height=SPRITE.h
 const g=cv.getContext('2d');g.translate(-SPRITE.x,-SPRITE.y)
 anglerArt[id](g,part,eyes)
 g.globalCompositeOperation='source-atop'
 const side=g.createLinearGradient(305,0,445,0)
 side.addColorStop(0,'rgba(6,18,46,.42)');side.addColorStop(.45,'rgba(6,18,46,.12)');side.addColorStop(1,'rgba(255,150,50,.2)')
 g.fillStyle=side;g.fillRect(SPRITE.x,SPRITE.y,SPRITE.w,SPRITE.h)
 const low=g.createLinearGradient(0,400,0,465);low.addColorStop(0,'rgba(4,10,24,0)');low.addColorStop(1,'rgba(4,10,24,.34)')
 g.fillStyle=low;g.fillRect(SPRITE.x,SPRITE.y,SPRITE.w,SPRITE.h)
 // Grain, so flat fills sit with the painted hull.
 for(let i=0;i<2600;i++){g.fillStyle=hash(i,21)>.5?'rgba(255,235,200,.07)':'rgba(0,0,20,.09)';g.fillRect(SPRITE.x+Math.floor(hash(i,22)*SPRITE.w),SPRITE.y+Math.floor(hash(i,23)*SPRITE.h),2,1)}
 return spriteCache[key]=cv
}
function anglerPart(id,part){
 // A blink every few seconds; eyes stay shut while dozing.
 const shut=part==='body'&&(doze>.25||wake<=0&&time%4.7<.13)
 c.drawImage(anglerSprite(id,part,shut?'shut':'open'),SPRITE.x,SPRITE.y)
}
// The cats and the dog have tails. They swish faster with a fish on and lie still asleep.
function anglerTail(id){
 const cat=id==='ginger'||id==='blackcat'
 if(!cat&&id!=='dog')return
 const busy=state==='fight'||state==='eight'?2.4:1,sway=(1-doze*.9)*sin(time*(cat?1.5:7)*busy)*(cat?9:7)
 const col=id==='ginger'?'#d87a2c':id==='blackcat'?'#2b3244':'#d9a468'
 const draw=(w,color)=>{
  c.beginPath();c.moveTo(326,448)
  if(cat){c.bezierCurveTo(296,452,288,430,300-sway*.4,414);c.quadraticCurveTo(308-sway*.5,402,298+sway,392)}
  else c.quadraticCurveTo(306,440,300+sway,420)
  c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()
 }
 c.save();draw(15,INK);draw(11,col)
 c.globalAlpha=.35;draw(4,id==='blackcat'?'#7482a3':'#ffd79a');c.globalAlpha=1
 if(cat){c.beginPath();c.arc(298+sway,392,5.5,0,PI*2);c.fillStyle=id==='ginger'?'#f7dfb8':'#3d475e';c.fill()}
 c.restore()
}
// A tapered limb segment grown by d pixels.
function capsule(ax,ay,bx,by,r1,r2,d,color){
 const a=Math.atan2(by-ay,bx-ax)
 c.beginPath();c.arc(ax,ay,r1+d,a+PI/2,a-PI/2);c.arc(bx,by,r2+d,a-PI/2,a+PI/2);c.closePath();c.fillStyle=color;c.fill()
}
// The crank arm: two segments that follow the raincoat arm's joints.
function anglerArm(id,ax,ay,ex,ey,bx,by){
 const k=arms[id],[r0,r1,r2]=k.r,two=k.up[2]!==k.low[2]
 const seg=(x0,y0,x1,y1,q0,q1,pal)=>{
  capsule(x0,y0,x1,y1,q0,q1,0,pal[1])
  capsule(x0,y0-q0*.22,x1,y1-q1*.22,q0*.76,q1*.76,0,pal[2])
  c.save();c.globalAlpha=.8;capsule(x0+(x1-x0)*.12,y0+(y1-y0)*.12-q0*.5,x1,y1-q1*.5,q0*.26,q1*.26,0,pal[3]);c.restore()
 }
 const ink=k.up[0]
 c.save()
 if(two){
  // Bare forearm first, so the sleeve sits over the elbow.
  capsule(ex,ey,bx,by,r1-2,r2,2,k.low[0]);seg(ex,ey,bx,by,r1-2,r2,k.low)
  capsule(ax,ay,ex,ey,r0,r1,2,ink);seg(ax,ay,ex,ey,r0,r1,k.up)
 }else{
  capsule(ax,ay,ex,ey,r0,r1,2,ink);capsule(ex,ey,bx,by,r1,r2,2,ink)
  seg(ax,ay,ex,ey,r0,r1,k.up);seg(ex,ey,bx,by,r1,r2,k.low)
 }
 if(k.stripe)for(const [x0,y0,x1,y1,r] of [[ax,ay,ex,ey,r0],[ex,ey,bx,by,r1]])for(const t of [.3,.62]){
  const u=x0+(x1-x0)*t,v=y0+(y1-y0)*t,n=Math.atan2(y1-y0,x1-x0)+PI/2
  line(u-Math.cos(n)*r*.85,v-Math.sin(n)*r*.85,u+Math.cos(n)*r*.2,v+Math.sin(n)*r*.2,k.stripe,3.4)
 }
 if(k.flower)for(const t of [.2,.8]){
  const u=ax+(ex-ax)*t,v=ay+(ey-ay)*t+(t<.5?-2:2)
  for(let i=0;i<5;i++)box(u+Math.cos(i*1.257)*3-1,v+Math.sin(i*1.257)*3-1,3,3,'#ffd9c8')
  box(u-1,v-1,3,3,'#f0643c')
 }
 c.restore()
}
function anglerHand(id,hx,hy){
 const [edge,skin,lit]=arms[id].hand,big=id==='gym'?2:0
 line(hx-6,hy+1,hx,hy,edge,15+big);line(hx-5,hy+1,hx,hy-1,skin,11+big)
 box(hx-5,hy-5,7,4,lit);box(hx+1,hy-1,3,1,edge);box(hx+1,hy+3,3,1,edge)
}
// The painting holds a yellow reflection of the raincoat. Repaint it for the others.
let reflectedFor='',reflected=null
function boatArt(){
 const id=anglerId()
 if(!id)return boat
 if(reflectedFor===id)return reflected||boat
 reflectedFor=id;reflected=null
 try{
  const cv=document.createElement('canvas');cv.width=W;cv.height=H
  const g=cv.getContext('2d');g.drawImage(boat,0,0,W,H)
  const x0=296,y0=526,img=g.getImageData(x0,y0,126,170),d=img.data,n=parseInt(anglers[id][2].slice(1),16)
  const to=[n>>16,n>>8&255,n&255]
  for(let i=0;i<d.length;i+=4){
   // Only the warm coat pixels; the blue water keeps its colour.
   const warm=clamp((d[i]-d[i+2]*1.15-12)/40)
   if(warm<=0)continue
   const light=(d[i]*.5+d[i+1]*.5)/150
   for(let k=0;k<3;k++)d[i+k]+=(Math.min(255,to[k]*light*.95)-d[i+k])*warm
  }
  g.putImageData(img,x0,y0);reflected=cv
 }catch{/* Opened straight from disk, the browser refuses to read pixels. Keep the painted reflection. */}
 return reflected||boat
}
// A 64-pixel portrait for the shop.
function anglerIcon(g,id){
 if(id==='raincoat'){
  const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x*2,y*2,w*2,h*2)}
  px(7,5,17,3,'#e09a1e');px(5,8,20,12,'#d18412');px(6,8,12,3,'#ffcb51');px(4,11,3,8,'#a25909');px(16,12,10,9,'#3a1f1a');px(17,15,9,7,'#f0b08c');px(22,15,2,3,'#140f16')
  px(7,20,18,3,'#a25909');px(5,23,20,8,'#d18412');px(8,24,9,4,'#eea825');px(14,23,2,8,'#a25909')
  return
 }
 g.drawImage(anglerSprite(id,'body'),302-SPRITE.x,294-SPRITE.y,108,108,2,2,60,60)
}

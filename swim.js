'use strict'
// Distances are in lake pixels, speeds in pixels per active second.
const styles=[
 // lateral speed, turn response, leap speed, resistance after a counter
 {speed:490,turn:22,leap:360,resist:.25,warning:'QUICK DART'},
 {speed:430,turn:10,leap:825,resist:.26,warning:'LEAP'},
 {speed:585,turn:15,leap:585,resist:.29,warning:'HEAD SHAKE'},
 {speed:215,turn:4,leap:280,resist:.37,warning:'HEAVY RUN'},
 {speed:710,turn:16,leap:530,resist:.31,warning:'ZIGZAG'},
 {speed:200,turn:5,leap:0,resist:.3,warning:'DEEP DIVE'},
 {speed:380,turn:12,leap:300,resist:.27,warning:'ROLL'},
 {speed:640,turn:13,leap:700,resist:.3,warning:'THRASH'},
 {speed:420,turn:9,leap:520,resist:.26,warning:'GLIMMER'},
 {speed:240,turn:4,leap:0,resist:.36,warning:'DEEP ROLL'},
 {speed:200,turn:3,leap:0,resist:.24,warning:'SOFT RUN'},
 {speed:230,turn:2.5,leap:0,resist:.32,warning:'BURBOT DIVE'},
 {speed:260,turn:5,leap:0,resist:.3,warning:'EEL ROLL'},
 {speed:300,turn:3.5,leap:0,resist:.3,warning:'GAR THRASH'},
 {speed:250,turn:3,leap:0,resist:.34,warning:'BOWFIN SURGE'},
 {speed:210,turn:2.5,leap:0,resist:.26,warning:'PALE RUN'},
 {speed:520,turn:14,leap:760,resist:.28,warning:'BRONZE LEAP'},
 {speed:300,turn:12,leap:0,resist:.22,warning:'DART'},
 {speed:260,turn:4,leap:0,resist:.34,warning:'DEEP SWEEP'},
 {speed:300,turn:5,leap:0,resist:.5,warning:'COILING DIVE'},
 {speed:380,turn:7,leap:0,resist:.32,warning:'LUNGE'},
 {speed:230,turn:4,leap:0,resist:.3,warning:'PUSHES OFF'},
 {speed:330,turn:5,leap:0,resist:.34,warning:'SOUNDS DEEP'},
 {speed:240,turn:3,leap:0,resist:.3,warning:'IT PULLS'}
]
let swim
function newFish(){
 swim={gulp:0,gulpT:4,gulps:0,grace:0,twist:0,tear:0,still:0,nap:4,stillHeld:0,bolts:0,vy:0,vx:0,z:0,vz:0,load:0,tail:0,tilt:0,kick:0,run:0,final:false,
       elapsed:0,window:0,impact:0,landings:0,launch:false,reversed:false}
 trail=[]
}
function startRun(){
 swim.run++
 swim.elapsed=0
 swim.second=swim.third=false
 // Sunny Jim darts so fast that the counter window is halved.
 swim.window=boss===5?.48:.95
 swim.launch=true
 swim.reversed=false
 swim.variation=.9+rand()*.2
 swim.kick=1
}
function advanceFish(dt){
 const s=swim,style=styles[fish],running=phase==='run'
 const t=s.elapsed
 let turn=1,effort=0
 if(running){
  s.elapsed+=dt
  s.window=Math.max(0,s.window-dt)
  // Wind up before breaking the surface. Countering limits the escape distance.
  if(s.launch && t>.055){
   s.launch=false
   if(style.leap){
    s.vz=style.leap*s.variation*(.84+.16*energy)
    splash(fish===3?12:24)
   }
  }
  // Ghostgill leaps a second time in every run.
  if(boss===0&&!s.second&&t>.75&&s.z===0){s.second=true;s.vz=style.leap*.8;splash(20)}
  // Smallmouth jump twice in a run.
  if(fish===SMALLMOUTH&&!s.second&&t>.7&&s.z===0){s.second=true;s.vz=style.leap*.85;splash(18)}
  switch(fish){
   case 0:
    turn=Math.cos(t*17)
    effort=.54+.55*Math.abs(turn)
    break
   case 1:
    turn=t<.48?1:-.9
    effort=t<.22?1.28:t<.67?.78:1.14
    break
   case 2:
    turn=t<.25?1:Math.sin(38*t)
    effort=t<.28?1.55:.69+.39*Math.sin(t*32)
    break
   case 3:
    effort=.86+.31*Math.sin(t*1.7)
    turn=.78+.22*Math.cos(t*3)
    break
   case 4:
    // A second, telegraphed turn requires a fresh counter. Old Ironjaw turns again.
    if(!s.reversed&&t>=.61||boss===3&&s.reversed&&!s.third&&t>=1.05){
     if(s.reversed)s.third=true
     s.reversed=true;dir*=-1;counter=false;s.window=.75;askTurn()
     s.kick=1;splash(14);tone(620,870,.15)
    }
    turn=t<.12?-.42:1
    effort=t<.12?.18:1.18
    break
   case 5:
    // A slow, heavy dive toward the bottom.
    turn=.5+.3*Math.sin(t*2)
    effort=1.02+.12*Math.sin(t*3)
    break
   case 6:
    turn=.2+.8*Math.sin(t*7)
    effort=.82+.3*Math.sin(t*14)
    break
   case 7:
    turn=t<.35?1:Math.cos((t-.35)*9)
    effort=t<.3?1.4:.95+.2*Math.sin(t*20)
    break
   case 8:
    turn=t<.5?1:-.8
    effort=t<.25?1.1:.85
    break
   case 9:
    // A slow, armoured roll along the bottom.
    turn=.6+.4*Math.sin(t*1.5)
    effort=1.05+.15*Math.sin(t*2.4)
    break
   case 10:
    // Crappie: short, light darts.
    turn=.8+.3*Math.sin(t*6)
    effort=.85+.1*Math.sin(t*5)
    break
   case 11:
    // Burbot: a heavy, sullen dive.
    turn=.5+.3*Math.sin(t*1.2)
    effort=1+.2*Math.sin(t*1.8)
    break
   case 12:
    // Eel: a writhing, corkscrewing run.
    turn=1.1+.6*Math.sin(t*9)
    effort=.95+.2*Math.sin(t*7)
    break
   case 13:
    // Gar: a fast, straight slash near the surface.
    turn=.4+.2*Math.sin(t*3)
    effort=1+.25*Math.sin(t*6)
    break
   case 16:
    // Smallmouth: hard, twisting runs.
    turn=t<.4?1:Math.cos(t*9)
    effort=1.05+.3*Math.sin(t*7)
    break
   case 17:
    // Perch: quick little darts.
    turn=Math.sin(t*12)
    effort=.7+.2*Math.abs(Math.sin(t*10))
    break
   case 15:
    // Ghost koi: a slow, drifting glide.
    turn=.7+.3*Math.sin(t*1.1)
    effort=.9+.1*Math.sin(t*2)
    break
   case 21:
    // Tench: a strong, steady shove.
    turn=.6+.3*Math.sin(t*2)
    effort=.95+.15*Math.sin(t*3)
    break
   case 22:
    // Lake trout: sounds, then hangs there shaking its head.
    turn=t<.5?1:.4+.3*Math.sin(t*5)
    effort=t<.4?1.25:.9+.2*Math.sin(t*6)
    break
   case 23:
    // Turtle: four paddles and a grudge.
    turn=.5+.4*Math.sin(t*4)
    effort=1+.2*Math.sin(t*8)
    break
   case 14:
    // Bowfin: a stubborn, twisting bulldog run.
    turn=.9+.4*Math.sin(t*4)
    effort=1.1+.15*Math.sin(t*3)
    break
   case 18:
    // The Tollkeeper: one long, heavy sweep.
    turn=.9+.2*Math.sin(t*3)
    effort=1+.12*Math.sin(t*4)
    break
   case 19:
    // Grandmother Coil: slow loops from side to side.
    turn=Math.sin(t*4.5)
    effort=.95+.12*Math.sin(t*3)
    break
   case 20:
    // The Lantern Eater: a lunge, then hard shakes of those jaws.
    turn=t<.35?1.1:.6+.5*Math.sin(t*14)
    effort=t<.3?1.25:.85+.2*Math.sin(t*16)
    break
  }
 }
 const stamina=.51+.49*energy
 const braced=rod*dir<-.45
 const resistance=counter?style.resist:braced?.78:1
 const surge=s.final?1.24:1
 const pull=effort*species[fish][4]*stamina*resistance*surge
 s.load+=(pull-s.load)*dt*15
 s.kick*=Math.exp(-dt*6)
 s.impact*=Math.exp(-dt*9)
 s.tail+=dt*(10+14*stamina+effort*15)
 const lateral=running?dir*turn*style.speed*(counter?.66:1)*s.variation*stamina:
   phase==='warn'?-dir*80:Math.sin(fightTime*(3+fish*.55))*95
 const target=lateral+(450-y)*.87+rod*44
 s.vy+=(target-s.vy)*dt*style.turn
 y+=dt*s.vy
 if(y<280||y>645){y=clamp(y,280,645);s.vy*=-.47}
 if(s.vz||s.z){
  s.vz-=1940*dt
  s.z+=s.vz*dt
  if(s.z<=0){
   s.z=s.vz=0;s.impact=1;s.landings++
   trail.push({x:x+36,y,t:time,impact:true})
   splash(22+Math.round(style.leap/28));shake=style.leap/116
   tone(160,42,.25,.14)
  }
 }
 const pitch=clamp(.16-s.vy*.0011+s.vz*.00086,-.8,.95)
 s.tilt+=(pitch-s.tilt)*dt*13
 return pull
}
function swimDistance(dt,pull,gain){
 const s=swim
 // A sprint takes line even when the rod turns the fish. Spool speed lags changes.
 const drive=pull*162+(phase==='run'?s.kick*185:0)-gain
 s.vx+=(drive-s.vx)*dt*11
 dist=clamp(dist+dt*s.vx,0,800)
 x+=(670+dist-x)*Math.min(1,dt*14)
 if(!s.final && dist<123 && phase==='rest'){
  s.final=true
  remaining=0
 }
}

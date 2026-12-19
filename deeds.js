'use strict'
// Pictures of every fish for the journal and the catch card, and the deeds board:
// long-term things to do on the lake, each paid once.

// A fish painted by the game's own brush onto a small card. Unknown ones are shadows.
const pictures={}
let portrait=false
function fishPicture(i,known=true){
 const k=i+(known?'':'?')
 if(pictures[k])return pictures[k]
 const big=document.createElement('canvas');big.width=760;big.height=360
 const g=big.getContext('2d',{willReadFrequently:true}),main=c,keep=[fish,giant,swim,boss,trail]
 c=g
 try{portrait=true;fish=i;boss=-1;newFish();newGiant();swim.tail=.6;(isGiant(i)?drawGiant:drawFish)(120,180,0,1)}
 finally{portrait=false;c=main;[fish,giant,swim,boss,trail]=keep}
 if(!known){g.globalCompositeOperation='source-atop';g.fillStyle='#0e3a49';g.fillRect(0,0,760,360);g.globalCompositeOperation='source-over'}
 // Crop to the solid part, so long and short fish both fill the card.
 const a=g.getImageData(0,0,760,360).data;let l=760,r=0,t=360,b=0
 for(let y=0;y<360;y+=2)for(let x=0;x<760;x+=2)if(a[(y*760+x)*4+3]>140){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 const out=document.createElement('canvas');out.width=220;out.height=92
 const o=out.getContext('2d'),z=Math.min(204/(r-l+2),80/(b-t+2)),w=(r-l+2)*z,h=(b-t+2)*z
 o.imageSmoothingQuality='high';o.drawImage(big,l,t,r-l+2,b-t+2,110-w/2,46-h/2,w,h)
 return pictures[k]=out.toDataURL()
}
function picture(i,known=true){return '<img class="fish" alt="" src="'+fishPicture(i,known)+'">'}

const got=i=>caughtCount(i)>0,has=id=>data.eggs.includes(id)
// [name, what to do, coins, test, hidden until done]
const deeds={
 first:['Wet line','Land a fish',20,()=>data.log.fish>0],
 five:['The usual five','Land all five lake species',60,()=>[0,1,2,3,4].every(got)],
 eight:['Full creel','Land all eight lake species',150,()=>[0,1,2,3,4,5,6,7].every(got)],
 fifty:['Regular','Land 50 fish',100,()=>data.log.fish>=50],
 twohundred:['Fixture','Land 200 fish',300,()=>data.log.fish>=200],
 ton:['A ton of fish','Land 1000 kg in all',300,()=>data.log.kg>=1000],
 streak10:['Ten in the boat','Land 10 in a row',100,()=>data.best>=10],
 streak25:['Unbroken','Land 25 in a row',300,()=>data.best>=25],
 splus:['Nothing wasted','Earn an S+ grade',120,()=>Object.values(data.records).some(r=>r.grade==='S+')],
 master:['Master angler','Earn all 24 trophies',400,()=>master()],
 legend:['A name for the journal','Land a legend',80,()=>Object.keys(data.bosses).length>0],
 legends:['All the old names','Land all nine legends',500,()=>Object.keys(data.bosses).length>=bosses.length],
 shadow:['Bigger than the boat','Beat a boss',100,()=>giantOrder.some(got)],
 shadows:['Nothing left to fear','Beat all three bosses',300,()=>giantOrder.every(got)],
 dark:['Lights out','Land all three blackout fish',200,()=>[CRAPPIE,BURBOT,EEL].every(got)],
 shake:['Not a fish','Land the snapping turtle',80,()=>got(TURTLE)],
 waters:['Knows the lake','Land the tench, the turtle and the lake trout',200,()=>[TENCH,TURTLE,LAKER].every(got)],
 all:['Everything that swims','Land every creature in the lake',1000,()=>species.every((_,i)=>got(i))],
 school:['Follow the leader','Land three perch from one school',80,()=>(data.school||0)>=3],
 dips:['Wet sleeves','Dip 25 smelt in one run',80,()=>(data.smeltBest||0)>=25],
 smelt:['Frying tonight','Dip 200 smelt in all',150,()=>(data.smelt||0)>=200],
 nights:['Night shift','Finish five nights',100,()=>data.log.nights>=5],
 month:['No fixed address','Finish thirty nights',400,()=>data.log.nights>=30],
 board:['Good neighbour','Finish all three requests in one night',80,()=>has('board')],
 charms:['Everything rattles','Own all six charms',200,()=>Object.keys(charms).every(id=>data.owned.includes('charm-'+id))],
 notes:['Pen pal','Read every message in a bottle',120,()=>(data.notes||[]).length>=bottleNotes.length],
 ruth:['Stay till dawn','Finish the story',200,()=>has('story')],
 pip:['Every light on the lake','Finish part two',300,()=>has('story2')],
 four44:['You saw it too','Meet what rises at 4:44',150,()=>got(KOI),1],
 moon:['Moonlit','Land the fish that answers the moon',150,()=>got(LANTERN),1],
 storm:['Under the storm','Land what the worst storms bring up',150,()=>got(STURGEON),1],
 secrets:['Nobody believes you','Find fifteen of the lake’s secrets',300,()=>data.eggs.length>=15,1]}
let deedWait=3
function deedStep(dt){
 if((deedWait-=dt)>0||state!=='ready'||panel.open||radio||floats.length)return
 deedWait=2
 const old=Array.isArray(data.deeds)
 if(!old)data.deeds=[]
 const won=Object.keys(deeds).filter(id=>!data.deeds.includes(id)&&deeds[id][3]())
 if(!won.length)return
 // A save from before the board is paid for everything at once.
 const now=old?won.slice(0,1):won,pay=now.reduce((n,id)=>n+deeds[id][2],0)
 data.deeds.push(...now);data.coins+=pay;save()
 say(now.length>1?now.length+' DEEDS ALREADY DONE  /  +'+pay+' COINS':'DEED · '+deeds[now[0]][0].toUpperCase()+'  /  +'+pay+' COINS',3)
 chord(523,659,784,1046);deedWait=6
}
function deedBoard(){
 const done=data.deeds||[]
 const row=id=>{const [name,text,pay,,hidden]=deeds[id],ok=done.includes(id);return '<div class="row"'+(ok?'':' style="opacity:.75"')+'><div>'+(ok?'★ '+name:hidden?'???':name)+'<small>'+(hidden&&!ok?'The lake keeps this one to itself':text)+'</small></div><small>'+(ok?'DONE':pay+' coins')+'</small></div>'}
 const ids=Object.keys(deeds)
 modal('Deeds · '+done.length+'/'+ids.length,ids.filter(id=>!done.includes(id)).map(row).join('')+(done.length?'<h3>Done</h3>'+ids.filter(id=>done.includes(id)).map(row).join(''):''),[['Journal',book],['Back',closePanel]])
}

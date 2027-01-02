import {advantage} from './mente.js'
const {hypot,min,max}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const boss=e=>e.type==='guindaste'||e.type==='guarda'
export const armor=e=>1-.1*(e.level||0)
export const radius=e=>e.k.r*(e.size||1)
export function init(e){
 Object.assign(e,{level:0,size:1,max:e.max??e.k.hp,job:null,scan:0,duelled:false})
 e.root?.scale.setScalar(1)
}
export function stop(e){
 const j=e.job
 if(!j)return
 e.job=null
 if(j.part)j.part.owner=null
 if(j.rival)j.rival.job=null
}
export function wreck(parts,e){
 if(!e.alive)return
 stop(e)
 e.alive=false;e.hp=0
 if(e.root)e.root.visible=false
 const part={x:e.pos.x,z:e.pos.z,owner:null}
 parts.push(part)
 // Limite de memória em sessões com ondas infinitas.
 if(parts.length>96)parts.splice(parts.findIndex(o=>!o.owner),1)
 return part
}
function claim(e,part,t){
 part.owner=e
 e.job={part,time:0,total:2**e.level,deadline:t+5+dist(e.pos,part)/e.k.speed}
}
function upgrade(e){
 e.level++
 e.max*=2;e.hp=e.max
 e.size=1+.8*e.level
 e.root?.scale.setScalar(e.size)
 e.brain=null
}
function face(e,x,z){
 e.dir=Math.atan2(x,z)
 if(e.pivot)e.pivot.rotation.y=e.dir
}
// Uma decisão por vez. A aproximação consome tempo e pode falhar por colisão.
export function salvage(e,group,parts,p,player,t,dt,walk,allowed=()=>true,duels=true){
 if(e.level>=5)return false
 const range=dist(e.pos,p),sight=e.k.sight||10
 const danger=max(0,1-range/sight)
 if(e.job&&(e.frozen>0||e.hit>0||range<3&&player<=.2)){
  stop(e);e.scan=t+1.2
 }
 if(e.frozen>0)return false
 if(!e.job&&t>=e.scan){
  e.scan=t+.32
  if(e.hit>0||range<3&&player<=.2)return false
  let near=null,best=(e.k.coins&&e.hp>.7*e.max)?3:8,support=0
  for(const o of parts){
   const d=dist(e.pos,o)
   if(!o.owner&&d<best&&allowed(o)){best=d;near=o}
  }
  for(const b of group)if(b!==e&&b.alive&&!b.job&&b.frozen<=0&&dist(b.pos,e.pos)<12)support++
  const gain=(travel,risk)=>advantage(e.hp/e.max,player,risk,min(1,support/3),2**e.level,travel,false,e.level)
  if(near&&gain(best/e.k.speed,danger)>.08+danger*.35+best*.022){
   claim(e,near,t)
  }else if(!near&&duels&&!boss(e)&&!e.duelled&&range>sight+1&&range<24&&support>=2&&e.level===0){
   // Só inicia um duelo por participante, sem retirar chefes de missão.
   const b=group.find(o=>o!==e&&o.alive&&!o.job&&!o.duelled&&!boss(o)&&!o.level&&
    o.hp<=e.hp&&o.hit<=0&&o.frozen<=0&&(!o.state||o.state==='idle')&&
    dist(o.pos,p)>(o.k.sight||10)+1&&dist(e.pos,o.pos)<11.5&&allowed(o.pos))
   if(b&&gain(dist(e.pos,b.pos)/e.k.speed,0)>.14){
    e.duelled=b.duelled=true
    e.job={rival:b,time:0,deadline:t+6,leader:true}
    b.job={rival:e,time:0,deadline:t+6}
   }
  }
 }
 const j=e.job
 if(!j)return false
 const goal=j.part||j.rival.pos,d=dist(e.pos,goal)
 const dx=goal.x-e.pos.x,dz=goal.z-e.pos.z
 face(e,dx,dz)
 if(j.rival){
  const b=j.rival
  if(range<=sight||dist(p,b.pos)<=(b.k.sight||10)||t>j.deadline||!b.alive||b.hit>0||b.frozen>0){
   stop(e);return false
  }
  if(d>1.65)walk(dx,dz)
  else if(j.leader){
   j.time+=dt
   if(j.time>=.65){
    j.time-=.65
    e.swing=b.swing=.25
    b.hp-=b.max*.36;e.hp-=e.max*.095
    if(e.hp<=0)wreck(parts,e)
    else if(b.hp<=0)claim(e,wreck(parts,b),t)
   }
  }
  return true
 }
 if(d>1.4){
  if(t>j.deadline||j.time>0){stop(e);e.scan=t+1;return false}
  walk(dx,dz)
 }else{
  j.time+=dt
  if(j.time+1e-8>=j.total){
   const i=parts.indexOf(j.part)
   if(i>=0&&j.part.owner===e){parts.splice(i,1);upgrade(e)}
   stop(e);e.scan=t+.5
  }
 }
 return true
}

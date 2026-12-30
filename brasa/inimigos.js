// Monstros da estação: modelos, comportamento e reação à água, ao gelo e ao fogo.
import {collide} from './world.js?v=estacao'
const {sin,cos,hypot,atan2,max,min,abs}=Math
export const kinds={
 aranha:{name:'Tecelã',hp:45,r:.55,speed:3.3,sight:9,bar:'#ff7752',tall:1.3},
 rolo:{name:'Rolo',hp:170,r:1,speed:1.1,sight:11,bar:'#ffb12e',tall:2},
 regador:{name:'Borrifador',hp:90,r:.7,speed:1.5,sight:10,bar:'#59c6ff',tall:2.2},
 guarda:{name:'Comporta',hp:260,r:1.25,speed:1.15,sight:11,bar:'#c78bff',tall:3}
}
const spawns=[['aranha',-184,3],['aranha',-186,-7],['regador',-183,-17],['rolo',-190,13],['aranha',-209,-6],['aranha',-211,4],['regador',-214,-14],['guarda',-222,0]]

const builders={
 aranha(g,{ell,group}){
  const body=group(g,0,.55,0),legs=[]
  ell(body,0x3b2f45,0,0,-.12,.42,.3,.48);ell(body,0x8a4a2c,0,.12,-.2,.28,.24,.3);ell(body,0x221a2a,0,.02,.36,.26,.22,.22)
  for(const i of [-1,1]){
   ell(body,0xff4b3a,i*.11,.09,.54,.07,.07,.05)
   for(let j=0;j<3;j++){const leg=group(body,i*.3,0,.25-j*.27);legs.push(leg);ell(leg,0x565b66,i*.26,.08,0,.3,.06,.06).rotation.z=i*.45;ell(leg,0x2b2f38,i*.55,-.18,0,.06,.36,.06).rotation.z=i*.25}
  }
  return (e,t)=>{legs.forEach((l,i)=>l.rotation.y=sin(t*18+i*2.1)*.35*e.moving);body.position.y=.55+.05*sin(t*9)}
 },
 rolo(g,{ell,block,band,group}){
  const body=group(g),drum=group(body,0,.55,.75),spin=group(drum)
  block(body,0xc79224,0,.85,-.35,.62,.42,.66);block(body,0x3a3f46,0,1.38,-.55,.42,.22,.38);block(body,0x1c222b,0,1.4,-.14,.34,.12,.04)
  for(const i of [-1,1]){ell(body,0xff5a2a,i*.22,1.4,-.1,.08,.08,.05);block(body,0x23262c,i*.72,.4,-.55,.16,.36,.55)}
  spin.rotation.z=Math.PI/2
  band(spin,0x767d86,0,.55,.78);for(const j of [-1,1])band(spin,0x41464e,j*.6,.58,.07)
  for(let i=0;i<8;i++){const a=i*Math.PI/4;block(spin,0x555b64,cos(a)*.56,0,sin(a)*.56,.05,.72,.05)}
  return (e,t)=>{spin.rotation.y+=e.moving*(e.state==='charge'?.45:.1);body.position.x=e.state==='aim'?.08*sin(t*55):0}
 },
 regador(g,{ell,block,band,group}){
  const body=group(g,0,.2,0),top=group(body,0,.9,0)
  for(const i of [-1,0,1]){block(body,0x46505a,i*.42,.18,i?-.1:.42,.07,.42,.07);ell(body,0x23282f,i*.42,-.16,i?-.1:.42,.15,.09,.19)}
  band(top,0x2c7f9b,0,.5,.36);band(top,0xd8e4e2,.3,.52,.07);ell(top,0x9fe3f2,0,.52,0,.4,.3,.4)
  block(top,0x55606a,0,0,.66,.13,.11,.26);ell(top,0x1b232c,0,0,.96,.19,.17,.08);ell(top,0x66f0ff,0,.22,.46,.13,.1,.06)
  return (e,t)=>{top.position.y=.9+.06*sin(t*3);top.rotation.x=e.state==='aim'?-.2:0}
 },
 guarda(g,{ell,block,band,group}){
  const body=group(g),arms=[]
  block(body,0x565e66,0,1.35,0,.85,.72,.5);block(body,0xd5a53e,0,1.35,.53,.6,.14,.04);block(body,0x2a3036,0,2.3,0,.42,.26,.36)
  ell(body,0xd07bff,0,2.3,.38,.24,.09,.05)
  for(const i of [-1,1]){
   block(body,0x343b43,i*.45,.34,0,.24,.36,.34)
   const arm=group(body,i*1.08,1.8,0);arms.push(arm)
   ell(arm,0x8a5a36,0,0,0,.34,.34,.34);block(arm,0x444c55,i*.08,-.55,0,.2,.45,.22);block(arm,0x70777f,i*.08,-1.1,.14,.3,.3,.36)
  }
  const wheel=group(body,0,1.3,.62);for(let i=0;i<4;i++){const s=group(wheel);s.rotation.z=i*Math.PI/4;block(s,0xa8452a,0,0,0,.05,.42,.05)}
  return (e,t)=>{wheel.rotation.z=e.wet>0?0:t*1.5;arms.forEach((a,i)=>a.rotation.x=e.state==='aim'?-1.5:sin(t*3+i*3)*.3*e.moving)}
 }
}

export function enemies(kit,scene){
 const list=spawns.map(([type,x,z])=>{
  const root=kit.group(scene),pivot=kit.group(root),animate=builders[type](pivot,kit)
  root.visible=false
  return {type,k:kinds[type],home:{x,z},root,pivot,animate,pos:root.position}
 })
 const shots=[]
 function revive(e){
  e.pos.set(e.home.x,0,e.home.z)
  Object.assign(e,{hp:e.k.hp,alive:true,state:'idle',timer:1,wet:0,frozen:0,hit:0,moving:0,dirx:0,dirz:1,struck:false})
  e.root.visible=true;e.pivot.rotation.y=0
 }
 function reset(story){
  shots.length=0
  for(const e of list){revive(e);if(e.type==='guarda'&&story.boss)e.alive=e.root.visible=false}
 }
 function hide(){shots.length=0;for(const e of list)e.alive=e.root.visible=false}
 function move(e,x,z,speed,dt){
  const d=hypot(x,z)||1
  e.pos.x+=x/d*speed*dt;e.pos.z+=z/d*speed*dt;e.moving=1;collide(e.pos,e.k.r*.6)
 }
 function update(dt,t,p,hurt){
  for(const e of list){
   if(!e.alive)continue
   e.hit=max(0,e.hit-dt);e.wet=max(0,e.wet-dt);e.moving=0
   if(e.frozen>0){e.frozen-=dt;continue}
   const x=p.x-e.pos.x,z=p.z-e.pos.z,d=hypot(x,z),k=e.k
   const hx=e.home.x-e.pos.x,hz=e.home.z-e.pos.z,away=hypot(hx,hz)
   e.timer-=dt
   // Não persegue para longe de casa nem sem ver o viajante.
   if(e.state!=='charge'&&(d>k.sight||away>14)){e.state='idle';if(away>.5)move(e,hx,hz,k.speed*.7,dt)}
   else if(e.type==='aranha'){
    if(e.timer<=0){const side=sin(t*7+e.home.x)>0?1:-1;e.dirx=x/d-z/d*side*.8;e.dirz=z/d+x/d*side*.8;e.timer=.45}
    move(e,d<2?x:e.dirx,d<2?z:e.dirz,k.speed,dt)
    if(d<1&&e.state!=='rest'){hurt(e.pos,1.2,.25);e.state='rest';e.rest=1.3}
    if(e.state==='rest'&&(e.rest-=dt)<=0)e.state='idle'
    if(e.state==='rest'&&d<2.6)move(e,-x,-z,k.speed*2,dt)
   }else if(e.type==='rolo'){
    if(e.state==='idle'){move(e,x,z,k.speed,dt);if(d<8&&e.timer<=0){e.state='aim';e.timer=.9}}
    else if(e.state==='aim'){if(e.timer>.3){e.dirx=x/(d||1);e.dirz=z/(d||1)}if(e.timer<=0){e.state='charge';e.timer=1.1;e.struck=false}}
    else{move(e,e.dirx,e.dirz,9,dt);if(!e.struck&&d<1.7){hurt(e.pos,3,.55);e.struck=true}if(e.timer<=0){e.state='idle';e.timer=1.8}}
   }else if(e.type==='regador'){
    if(d<4.5)move(e,-x,-z,k.speed,dt);else if(d>7.5)move(e,x,z,k.speed,dt)
    if(e.state!=='aim'&&e.timer<=0){e.state='aim';e.timer=.7}
    else if(e.state==='aim'&&e.timer<=0){shots.push({x:e.pos.x,z:e.pos.z,vx:x/d*7,vz:z/d*7,life:1.6});e.state='idle';e.timer=2.4}
   }else{
    if(e.state==='idle'){move(e,x,z,k.speed*(e.wet>0?.45:1),dt);if(d<3.2&&e.timer<=0){e.state='aim';e.timer=1}}
    else if(e.timer<=0){if(d<3.5)hurt(e.pos,3.2,.6);e.state='idle';e.timer=1.6}
   }
   e.pivot.rotation.y=atan2(e.state==='charge'?e.dirx:x,e.state==='charge'?e.dirz:z)
  }
  for(const s of shots){
   s.life-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt
   if(s.life>0&&hypot(s.x-p.x,s.z-p.z)<.7){s.life=0;hurt(s,.8,.5,true)}
  }
  for(let i=shots.length;i--;)if(shots[i].life<=0)shots.splice(i,1)
  for(const e of list)if(e.alive){e.animate(e,e.frozen>0?0:t);e.pivot.position.y=e.hit>0?.05*sin(t*66):0}
 }
 const inCone=(e,p,a,range)=>{
  const x=e.pos.x-p.x,z=e.pos.z-p.z,d=hypot(x,z)
  return e.alive&&d<range+e.k.r&&(d<1.6||(x*sin(a)+z*cos(a))/d>.55)
 }
 return {list,shots,reset,hide,update,
  nearest(p,range){
   let best=null,at=range
   for(const e of list){const d=hypot(e.pos.x-p.x,e.pos.z-p.z);if(e.alive&&d<at){best=e;at=d}}
   return best
  },
  wet(p,a){for(const e of list)if(inCone(e,p,a,6)){e.wet=6;e.hit=.15}},
  freeze(p,a){
   let n=0
   for(const e of list)if(inCone(e,p,a,5.5)&&e.wet>0){e.frozen=e.type==='guarda'?5:4;e.wet=0;e.state='idle';e.timer=1;n++}
   return n
  },
  // Devolve os monstros destruídos neste passo.
  burn(tip,axis,reach,dps,dt){
   const dead=[]
   for(const e of list){
    if(!e.alive)continue
    const x=e.pos.x-tip.x,z=e.pos.z-tip.z,along=x*axis.x+z*axis.z,side=abs(x*axis.z-z*axis.x)
    if(along<-e.k.r||along>reach+e.k.r||side>e.k.r+.14*max(0,along))continue
    // A blindagem da Comporta só cede congelada. Congelados levam o dobro.
    const factor=e.frozen>0?2:e.type==='guarda'?.12:1
    e.hit=.145;e.hp-=dt*dps*factor
    if(e.hp<=0){e.alive=e.root.visible=false;dead.push(e)}
   }
   return dead
  }
 }
}

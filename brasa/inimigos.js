// Monstros da estação: modelos, comportamento e reação à água, ao gelo e ao fogo.
import * as T from './three.module.min.js'
import {collide} from './world.js?v=peca'
const {sin,cos,hypot,atan2,max,min,abs}=Math
export const kinds={
 aranha:{name:'Tecelã',hp:45,r:.55,speed:3.3,sight:9,bar:'#ff7752',tall:1.3},
 rolo:{name:'Rolo',hp:170,r:1,speed:1.1,sight:11,bar:'#ffb12e',tall:2},
 regador:{name:'Borrifador',hp:90,r:.7,speed:1.5,sight:10,bar:'#59c6ff',tall:2.2},
 guarda:{name:'Comporta',hp:260,r:1.25,speed:1.15,sight:11,bar:'#c78bff',tall:3}
}
const spawns=[['aranha',-184,3],['aranha',-186,-7],['regador',-183,-17],['rolo',-190,13],['aranha',-209,-6],['aranha',-211,4],['regador',-214,-14],['guarda',-222,0]]

// Caixa de cantos arredondados e cabos: o que separa uma máquina de uma pilha de blocos.
export const soft=new T.BoxGeometry(2,2,2,6,6,6)
{
 const q=soft.attributes.position,n=soft.attributes.normal,r=.3,v=new T.Vector3(),c=new T.Vector3()
 for(let i=0;i<q.count;i++){
  v.fromBufferAttribute(q,i)
  // Aproxima os vértices das bordas para o chanfro ficar suave.
  for(const k of ['x','y','z']){const a=abs(v[k]);if(a>.01&&a<.99)v[k]=Math.sign(v[k])*(a<.5?1-r:1-r*.45)}
  c.copy(v).clampScalar(-1+r,1-r);v.sub(c).normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(c);q.setXYZ(i,v.x,v.y,v.z)
 }
}
const STEEL=0x6b6f72,DARK=0x262a30,RUST=0x8d4a2a,RUST2=0x5e3322,YELLOW=0xc99b32,BONE=0xb9b3a2
const tubes=new Map()
function parts(kit){
 const {ell,block,band,group}=kit
 const pad=(p,c,x,y,z,a,b,d)=>ell(p,c,x,y,z,a,b,d,soft)
 function cable(p,c,pts,r=.045){
  const key=r+pts.join()
  let g=tubes.get(key)
  if(!g)tubes.set(key,g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),16,r,6))
  return ell(p,c,0,0,0,1,1,1,g)
 }
 const rivets=(p,pts,c=BONE)=>pts.forEach(([x,y,z])=>ell(p,c,x,y,z,.035))
 // Manchas de ferrugem achatadas sobre a chapa.
 const rust=(p,list)=>list.forEach(([x,y,z,a,b,d],i)=>ell(p,i%2?RUST2:RUST,x,y,z,a,b,d))
 const stripes=(p,x,y,z,n,w)=>{for(let i=0;i<n;i++)block(p,i%2?DARK:YELLOW,x+(i-(n-1)/2)*w,y,z,w*.5,.075,.025).rotation.z=-.0}
 // Olhos acesos com material próprio, para brilharem no escuro.
 const eye=(p,c,x,y,z,a,b=a)=>{ell(p,DARK,x,y,z-.03,a*1.55,b*1.55,.06);const m=ell(p,c,x,y,z,a,b,.05);m.material=glowing(c);return m}
 return {ell,block,band,group,pad,cable,rivets,rust,stripes,eye}
}
const glows=new Map()
function glowing(c){
 let m=glows.get(c)
 if(!m)glows.set(c,m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.4}))
 return m
}
const builders={
 aranha(g,k){
  const {ell,band,group,pad,cable,rivets,rust,eye}=k
  const body=group(g,0,.62,0),legs=[]
  ell(body,0x4a3a35,0,.04,-.34,.44,.36,.5);ell(body,RUST,0,.2,-.4,.36,.27,.4);band(body,DARK,.14,.33,.03).position.z=-.3
  pad(body,STEEL,0,0,.12,.3,.2,.3);pad(body,0x3b3f45,0,.06,.45,.27,.21,.2);pad(body,YELLOW,0,.28,.43,.2,.05,.15)
  for(const i of [-1,1]){
   eye(body,0xff4128,i*.12,.09,.66,.075);eye(body,0xff8a2a,i*.235,.17,.6,.035)
   cable(body,DARK,[[i*.1,-.08,.6],[i*.17,-.24,.74],[i*.07,-.36,.8]],.04);ell(body,BONE,i*.07,-.38,.81,.045,.07,.045)
   cable(body,i<0?0xb5432c:0x2f7077,[[i*.18,.2,.1],[i*.38,.45,-.22],[i*.16,.34,-.62]],.035)
   for(let j=0;j<3;j++){
    const leg=group(body,i*.26,.02,.26-j*.27);legs.push(leg);leg.rotation.y=(j-1)*i*.45
    cable(leg,STEEL,[[0,0,0],[i*.24,.21,0],[i*.44,.25,0]],.07);ell(leg,RUST,i*.45,.25,0,.1)
    cable(leg,0x40444c,[[i*.45,.25,0],[i*.66,-.08,0],[i*.72,-.56,0]],.055);ell(leg,BONE,i*.72,-.56,0,.05,.11,.05)
   }
  }
  rivets(body,[[-.23,.18,.26],[.23,.18,.26],[-.2,.4,-.56],[.2,.4,-.56],[0,.47,-.34]])
  rust(body,[[.3,.24,-.18,.09,.06,.1],[-.33,.02,-.55,.08,.11,.1]])
  return (e,t)=>{legs.forEach((l,i)=>{l.rotation.z=sin(t*18+i*2.1)*.16*e.moving});body.position.y=.62+.05*sin(t*9)}
 },
 rolo(g,k){
  const {ell,block,band,group,pad,cable,rivets,rust,stripes,eye}=k
  const body=group(g),drum=group(body,0,.56,.78),spin=group(drum)
  pad(body,YELLOW,0,.92,-.34,.66,.4,.68);pad(body,0xa87c28,0,1.36,-.62,.5,.2,.36);pad(body,STEEL,0,1.66,-.66,.38,.2,.28)
  pad(body,DARK,0,1.66,-.38,.31,.11,.04);eye(body,0xff5a22,-.13,1.66,-.33,.07,.05);eye(body,0xff5a22,.13,1.66,-.33,.07,.05)
  stripes(body,0,.78,.35,7,.16)
  pad(body,DARK,0,1.16,.35,.42,.13,.05);for(let i=-3;i<=3;i++)block(body,STEEL,i*.11,1.16,.41,.018,.1,.02)
  band(body,RUST2,1.72,.1,.34).position.set(.4,1.72,-.82);band(body,DARK,2.07,.13,.05).position.set(.4,2.07,-.82)
  for(const i of [-1,1]){
   pad(body,DARK,i*.76,.4,-.52,.18,.4,.62)
   for(const z of [-.95,-.5,-.08]){const w=band(body,STEEL,0,.19,.04);w.position.set(i*.96,.33,z);w.rotation.z=Math.PI/2;ell(body,RUST,i*1.01,.33,z,.05,.09,.09)}
   pad(body,STEEL,i*.73,.83,.34,.09,.12,.5);cable(body,DARK,[[i*.58,1.2,-.1],[i*.83,1.1,.25],[i*.73,.66,.74]],.055)
  }
  spin.rotation.z=Math.PI/2
  band(spin,STEEL,0,.54,.74);for(const j of [-1,1]){band(spin,DARK,j*.62,.59,.07);band(spin,RUST,j*.72,.3,.04);band(spin,BONE,j*.775,.11,.02)}
  for(let i=0;i<14;i++){const a=i*Math.PI/7;for(const y of [-.36,0,.36])ell(spin,i%3?0x8b8d8e:RUST,cos(a)*.55,y+(i%2)*.12,sin(a)*.55,.075)}
  rivets(body,[[-.55,1.2,.28],[.55,1.2,.28],[-.55,1.28,-.3],[.55,1.28,-.3],[-.28,1.8,-.45],[.28,1.8,-.45]])
  rust(body,[[.62,1.02,-.1,.07,.18,.2],[-.4,1.32,.05,.2,.05,.16],[-.66,.86,-.6,.05,.2,.22],[.2,1.56,-.7,.14,.04,.18]])
  return (e,t)=>{spin.rotation.y+=e.moving*(e.state==='charge'?.45:.1);body.position.x=e.state==='aim'?.08*sin(t*55):0}
 },
 regador(g,k){
  const {ell,band,group,pad,cable,rivets,rust,eye}=k
  const body=group(g,0,.24,0),top=group(body,0,.92,0)
  for(const [x,z] of [[-.46,-.2],[.46,-.2],[0,.52]]){
   cable(body,STEEL,[[x*.4,.55,z*.4],[x*1.25,.42,z*1.25],[x*1.1,-.14,z*1.1]],.075);ell(body,RUST,x*1.22,.42,z*1.22,.11);ell(body,DARK,x*1.1,-.18,z*1.1,.17,.09,.2)
  }
  band(top,0x3f6d78,-.04,.47,.36);ell(top,0x4b7e88,0,.3,0,.47,.34,.47);ell(top,0x35606c,0,-.38,0,.45,.18,.45)
  for(const y of [-.34,.24])band(top,RUST,y,.5,.05)
  ell(top,0x9fdde6,0,.6,0,.25,.2,.25);band(top,STEEL,.6,.27,.03);ell(top,DARK,0,.8,0,.08)
  pad(top,STEEL,0,-.02,.52,.2,.19,.14);eye(top,0x5ff2ff,0,.22,.5,.12,.09)
  cable(top,0x55606a,[[0,-.06,.55],[0,-.1,.82],[0,.02,1.05]],.11);const n=band(top,BONE,0,.15,.07);n.position.set(0,.04,1.09);n.rotation.x=Math.PI/2;ell(top,DARK,0,.04,1.16,.09,.09,.02)
  for(const i of [-1,1]){cable(top,i<0?0x2f7077:0xb5432c,[[i*.42,-.25,-.1],[i*.68,.1,-.25],[i*.3,.45,-.38]],.055);ell(top,STEEL,i*.5,.02,.02,.09,.17,.17)}
  rivets(top,[-1.1,-.55,.55,1.1,2.2,3.14,4.1].map(a=>[sin(a)*.49,.14,cos(a)*.49]))
  rust(top,[[.34,-.08,.3,.13,.2,.1],[-.42,.12,.16,.08,.14,.13],[.1,.5,-.3,.14,.08,.12]])
  return (e,t)=>{top.position.y=.92+.06*sin(t*3);top.rotation.x=e.state==='aim'?-.2:0}
 },
 guarda(g,k){
  const {ell,block,band,group,pad,cable,rivets,rust,stripes,eye}=k
  const body=group(g),arms=[]
  pad(body,0x555c62,0,1.46,0,.82,.66,.5);pad(body,YELLOW,0,1.94,.1,.64,.16,.46);pad(body,DARK,0,.8,0,.5,.18,.36)
  stripes(body,0,.82,.38,5,.18)
  pad(body,STEEL,0,2.34,.04,.4,.28,.36);pad(body,DARK,0,2.33,.34,.33,.12,.06);eye(body,0xd46bff,0,2.33,.42,.2,.055)
  cable(body,RUST,[[-.34,2.5,0],[0,2.74,-.05],[.34,2.5,0]],.06);ell(body,0xff4128,0,2.74,-.05,.09)
  band(body,RUST2,1.34,.45,.04).position.set(0,1.34,.48);body.children.at(-1).rotation.x=Math.PI/2
  for(const i of [-1,1]){
   pad(body,0x3a4047,i*.45,.38,0,.25,.38,.34);pad(body,STEEL,i*.45,.1,.1,.31,.14,.46);ell(body,RUST,i*.45,.66,.22,.17,.16,.14)
   cable(body,DARK,[[i*.3,1.9,-.45],[i*.72,2.3,-.5],[i*.98,1.9,-.15]],.09)
   cable(body,i<0?0xb5432c:0x2f7077,[[i*.2,.95,.34],[i*.62,1.05,.55],[i*.68,1.55,.42]],.05)
   const arm=group(body,i*1.06,1.82,0);arms.push(arm)
   ell(arm,0x7d5434,0,0,0,.4,.36,.4);pad(arm,YELLOW,i*.06,.2,0,.34,.11,.34)
   band(arm,STEEL,-.42,.16,.2);pad(arm,0x4a5058,i*.08,-.9,.06,.26,.36,.28);band(arm,RUST,-.66,.24,.05)
   pad(arm,STEEL,i*.08,-1.3,.14,.34,.2,.36);for(const j of [-1,0,1])pad(arm,DARK,i*.08+j*.2,-1.4,.5,.085,.1,.16)
   rivets(arm,[[i*.34,.12,.28],[i*.34,.12,-.28],[i*.08,-.8,.35]])
  }
  const wheel=group(body,0,1.34,.56)
  for(let i=0;i<4;i++){const s=group(wheel);s.rotation.z=i*Math.PI/4;pad(s,0xa8452a,0,0,0,.055,.43,.055)}
  for(let i=0;i<16;i++){const a=i*Math.PI/8;ell(wheel,i%4?0xa8452a:BONE,cos(a)*.44,sin(a)*.44,0,.085)}
  ell(wheel,BONE,0,0,.05,.12,.12,.08)
  rivets(body,[[-.68,1.9,.5],[.68,1.9,.5],[-.68,1,.5],[.68,1,.5],[-.3,2.56,.33],[.3,2.56,.33]])
  rust(body,[[.55,1.14,.46,.19,.25,.06],[-.62,1.66,.45,.13,.19,.07],[-.2,2.1,.4,.2,.05,.14],[.83,1.5,0,.05,.3,.25]])
  return (e,t)=>{wheel.rotation.z=e.wet>0?0:t*1.5;arms.forEach((a,i)=>a.rotation.x=e.state==='aim'?-1.5:sin(t*3+i*3)*.3*e.moving)}
 }
}

export function enemies(kit,scene){
 const tools=parts(kit)
 const list=spawns.map(([type,x,z])=>{
  const root=kit.group(scene),pivot=kit.group(root),animate=builders[type](pivot,tools)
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

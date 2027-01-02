import {plan,RETREAT,LEFT,RIGHT} from './mente.js'
import {init,armor,wreck,stop,salvage,radius} from './fusao.js'
// Monstros da estação: modelos, comportamento e reação à água, ao gelo e ao fogo.
import * as T from './three.module.min.js'
import {collide} from './world.js?v=prologo'
import {inYard,yard,GATE} from './patio.js?v=prologo'
const {sin,cos,hypot,atan2,max,min,abs}=Math
export const kinds={
 aranha:{name:'Tecelã',hp:45,r:.55,speed:3.3,sight:9,bar:'#ff7752',tall:1.3},
 rolo:{name:'Rolo',hp:170,r:1,speed:1.1,sight:11,bar:'#ffb12e',tall:2},
 regador:{name:'Borrifador',hp:90,r:.7,speed:1.5,sight:10,bar:'#59c6ff',tall:2.2},
 guarda:{name:'Comporta',hp:260,r:1.25,speed:1.15,sight:11,bar:'#c78bff',tall:3},
 ima:{name:'Ímã',hp:85,r:.7,speed:1.7,sight:10,bar:'#ff6d7a',tall:2.6},
 empilhadeira:{name:'Empilhadeira',hp:150,r:1,speed:1.3,sight:12,bar:'#ffd24a',tall:2.2},
 guindaste:{name:'Guindaste',hp:420,r:1.5,speed:1,sight:13,bar:'#ff8f4a',tall:4.4}
}
const spawns=[['aranha',-184,3],['aranha',-186,-7],['regador',-183,-17],['rolo',-190,13],['aranha',-209,-6],['aranha',-211,4],['regador',-214,-14],['guarda',-222,0],
 ['ima',-322,-3],['aranha',-323,3.5],['empilhadeira',-329,1],['ima',-333,6],['empilhadeira',-336,-7],['aranha',-334,-3],['guindaste',-344,0]]
// Dano de cada monstro e sucata que ele deixa.
export const harm={aranha:8,rolo:18,regador:8,guarda:24,ima:10,empilhadeira:18,guindaste:28},worth={aranha:4,rolo:12,regador:8,guarda:40,ima:8,empilhadeira:12,guindaste:60}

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
export function parts(kit){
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
export const builders={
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

Object.assign(builders,{
 ima(g,k){
  const {ell,band,group,pad,cable,rivets,rust,eye}=k
  const body=group(g,0,1.55,0),mag=group(body,0,-.08,.3),rot=[]
  ell(body,0x59626a,0,.12,-.1,.46,.4,.46);ell(body,0x7c868c,0,.27,-.1,.41,.3,.41);band(body,DARK,.02,.475,.04).position.z=-.1;pad(body,YELLOW,0,.5,-.12,.2,.07,.24)
  eye(body,0xff4a5c,0,.2,.34,.13,.1);ell(body,DARK,0,.36,.3,.2,.045,.06)
  // Ferradura de polos vermelhos com pontas de aço.
  const arc=ell(mag,0xc8323c,0,-.18,.1,.46,.46,.7,new T.TorusGeometry(1,.3,12,22,Math.PI));arc.rotation.x=.25
  for(const i of [-1,1]){pad(mag,0xc8323c,i*.46,-.36,.14,.14,.2,.16);pad(mag,0xd6dde0,i*.46,-.62,.2,.145,.12,.165);ell(mag,i<0?0xb5432c:0x2f7077,i*.46,-.28,.3,.15,.05,.06)}
  for(let j=0;j<4;j++)for(const i of [-1,1]){const q=band(mag,0xc8713a,0,.19,.02);q.position.set(i*(.44-.03*j),-.1+j*.075,.11)}
  for(const i of [-1,1]){
   cable(body,STEEL,[[i*.35,.2,-.1],[i*.6,.42,-.12],[i*.78,.44,-.12]],.055);const r=group(body,i*.82,.56,-.12);rot.push(r);ell(r,DARK,0,-.05,0,.09,.11,.09)
   for(let n=0;n<3;n++){const b=group(r);b.rotation.y=n*2.094;pad(b,0x9fa8ad,.2,0,0,.19,.02,.055)}
   band(r,YELLOW,-.02,.4,.012);cable(body,i<0?0xb5432c:0x2f7077,[[i*.2,-.2,-.35],[i*.28,-.6,-.45],[i*.1,-.85,-.32]],.035)
  }
  rivets(body,[[-.3,.42,.16],[.3,.42,.16],[-.38,.1,.2],[.38,.1,.2]]);rust(body,[[.28,.3,-.32,.14,.12,.12],[-.34,.12,-.3,.1,.14,.13]])
  return (e,t)=>{body.position.y=1.55+.1*sin(t*3+e.home.x);body.rotation.x=e.state==='pull'?.28:.06;body.rotation.z=.07*sin(t*2+e.home.z);rot.forEach((r,i)=>r.rotation.y=t*(i?31:-31));mag.scale.setScalar(e.state==='pull'?1+.05*sin(t*40):1)}
 },
 empilhadeira(g,k){
  const {ell,block,band,group,pad,cable,rivets,rust,stripes,eye}=k
  const body=group(g),fork=group(body,0,.16,.92),wheels=[]
  pad(body,YELLOW,0,.62,-.25,.58,.34,.72);pad(body,0xa87c28,0,.92,-.62,.55,.3,.36);pad(body,DARK,0,.38,-.2,.5,.12,.78);pad(body,0x3b3f45,0,.66,-1,.5,.3,.12);stripes(body,0,.66,-1.13,5,.18)
  for(const i of [-1,1]){
   for(const [z,r] of [[.32,.33],[-.72,.27]]){const w=group(body,i*.62,r,z);w.rotation.z=Math.PI/2;wheels.push(w);band(w,0x222428,0,r,.13);band(w,0xa9a08c,i*-.02,r*.5,.145);for(let n=0;n<5;n++)ell(w,0x55595c,cos(n*1.257)*r*.3,i*-.14,sin(n*1.257)*r*.3,.03)}
   cable(body,DARK,[[i*.46,.9,.3],[i*.45,1.7,.18],[i*.42,1.86,-.1],[i*.42,1.84,-.6],[i*.46,1.1,-.78]],.055)
   pad(body,STEEL,i*.27,1.05,.62,.06,1,.07);pad(body,0x3b3f45,i*.27,1.05,.7,.03,.95,.03)
   pad(fork,0x9fa8ad,i*.27,-.06,.5,.085,.03,.6);pad(fork,0x9fa8ad,i*.27,.14,-.06,.085,.24,.04);ell(fork,RUST,i*.27,-.05,.95,.06,.025,.13)
  }
  for(let i=-1;i<=1;i++)pad(body,DARK,i*.28,1.9,-.28,.05,.025,.42);pad(body,STEEL,0,1.9,.14,.45,.035,.05);pad(body,STEEL,0,2,.62,.34,.06,.07);pad(body,STEEL,0,.55,.62,.34,.05,.06)
  pad(fork,STEEL,0,.3,-.06,.42,.05,.04);pad(fork,STEEL,0,.06,-.06,.42,.05,.04)
  // Cabeça de robô onde ficaria o motorista.
  pad(body,0x59626a,0,1.38,-.22,.27,.22,.24);pad(body,DARK,0,1.4,.02,.22,.1,.03);eye(body,0xffb02e,-.1,1.4,.06,.055);eye(body,0xffb02e,.1,1.4,.06,.055);ell(body,0xff4128,0,1.66,-.22,.07,.08,.07)
  cable(body,0xb5432c,[[.2,1.25,-.4],[.38,1.1,-.5],[.3,.95,-.35]],.035);band(body,RUST2,1.35,.07,.35).position.set(-.4,1.35,-.85)
  rivets(body,[[-.5,.85,.3],[.5,.85,.3],[-.55,.62,-.3],[.55,.62,-.3]]);rust(body,[[.5,.7,-.5,.1,.14,.18],[-.4,1.1,-.6,.16,.12,.14],[.2,.98,.1,.17,.04,.12]])
  return (e,t)=>{wheels.forEach(w=>w.rotation.x+=e.moving*(e.state==='charge'?.5:.12));fork.position.y=e.state==='aim'?.16+.25*(1-e.timer):e.state==='charge'?.34:.16;body.rotation.x=e.state==='charge'?.06:0;body.position.x=e.state==='aim'?.05*sin(t*60):0;body.rotation.z=e.state==='stuck'?.05*sin(t*22):0}
 },
 guindaste(g,k){
  const {ell,block,band,group,pad,cable,rivets,rust,stripes,eye}=k
  const body=group(g),cab=group(body,0,.95,0),rope=group(body),claw=group(rope),fingers=[]
  for(const i of [-1,1]){
   pad(body,0x25282c,i*.95,.42,0,.3,.42,1.35);pad(body,STEEL,i*1.16,.44,0,.1,.2,1.05)
   for(let n=-3;n<=3;n++){const w=band(body,0x7c7466,0,.17,.05);w.position.set(i*1.25,.4,n*.33);w.rotation.z=Math.PI/2;pad(body,0x3a3e42,i*.95,.84,n*.36,.31,.04,.11)}
  }
  pad(body,0x3b3f45,0,.55,0,.75,.28,1);band(body,STEEL,.86,.72,.09)
  pad(cab,0xc2602c,0,.55,-.35,.9,.5,.85);pad(cab,0x8d3f1d,0,1.02,-.55,.8,.12,.6);pad(cab,0x3b3f45,0,.5,-1.25,.82,.42,.22);stripes(cab,0,.5,-1.48,7,.22)
  // Cabine com o olho do guindaste.
  pad(cab,0xd8722f,-.5,.95,.35,.42,.52,.45);pad(cab,DARK,-.5,1.05,.78,.34,.3,.05);eye(cab,0xff5a22,-.5,1.05,.86,.2,.13);ell(cab,0xfff0a0,-.5,1.05,.91,.07,.07,.03);pad(cab,YELLOW,-.5,1.5,.35,.44,.06,.48);ell(cab,0xff3a2a,-.5,1.64,.2,.11,.13,.11)
  for(let n=0;n<4;n++)block(cab,DARK,.55,.35+n*.13,.52,.27,.025,.02)
  band(cab,RUST2,1.45,.1,.4).position.set(.6,1.45,-.9);band(cab,DARK,1.86,.14,.05).position.set(.6,1.86,-.9)
  // Lança treliçada.
  const boom=group(cab,.35,.9,.2);boom.rotation.x=.62
  for(const x of [-.2,.2])for(const z of [-.17,.17])pad(boom,YELLOW,x,1.6,z,.05,1.75,.05)
  for(let n=0;n<9;n++)for(const z of [-.17,.17]){const q=pad(boom,n%3?0xa87c28:RUST,0,.1+n*.37,z,.025,.26,.025);q.rotation.z=n%2?.85:-.85}
  pad(boom,STEEL,0,3.38,0,.28,.13,.26);const w=band(boom,0x8b8674,0,.2,.07);w.position.set(0,3.42,.12);w.rotation.z=Math.PI/2
  cable(cab,DARK,[[.35,1.1,-.8],[.35,2.4,.2],[.35,3.55,2.1]],.03)
  const line=band(rope,DARK,0,.03,1);line.userData.solta=true
  pad(claw,STEEL,0,.2,0,.3,.16,.3);band(claw,YELLOW,.02,.34,.05);ell(claw,RUST,0,-.05,0,.24,.16,.24)
  for(let n=0;n<4;n++){const f=group(claw,0,-.05,0);f.rotation.y=n*Math.PI/2+.4;const h=group(f,.22,0,0);fingers.push(h);cable(h,0xa9a08c,[[0,0,0],[.28,-.22,0],[.26,-.55,0],[.05,-.78,0]],.075);ell(h,0xe0d8c4,.03,-.8,0,.06,.1,.06)}
  rivets(cab,[[-.8,.9,.1],[.8,.9,.1],[-.8,.25,.35],[.8,.25,.35],[.3,.95,.4]]);rust(cab,[[.7,.7,-.3,.24,.2,.3],[-.2,.35,.42,.25,.14,.1],[.3,1.12,-.5,.3,.05,.2],[-.85,.5,-.5,.08,.25,.25]])
  let drop=0
  return (e,t)=>{
   const slam=e.state==='slam',aim=e.state==='aim',far=slam||aim?max(1.6,min(6.5,e.far||3)):2.35,to=slam?1:0
   drop+=(to-drop)*(slam?.45:.1);e.zz=(e.zz??2.35)+(far-(e.zz??2.35))*.12
   const top=4.25,y=2.55+(aim?.5:0)-drop*(1.72+(aim?.5:0))+.05*sin(t*2)
   rope.position.set(.35*(1-drop),0,e.zz);claw.position.y=y;line.scale.y=max(.1,(top-y)/2);line.position.y=(top+y)/2
   fingers.forEach(f=>f.rotation.z=slam?-.25:aim?.6:.15+.05*sin(t*3));cab.position.x=aim?.04*sin(t*50):0;cab.rotation.z=e.moving*.02*sin(t*12)
  }
 }
})
export function enemies(kit,scene){
 const tools=parts(kit)
 const list=spawns.map(([type,x,z])=>{
  const root=kit.group(scene),pivot=kit.group(root),animate=builders[type](pivot,tools)
  root.visible=false
  return {type,k:kinds[type],home:{x,z},root,pivot,animate,pos:root.position}
 })
 const shots=[],partsHeap=[]
 function revive(e){
  e.pos.set(e.home.x,0,e.home.z)
  Object.assign(e,{brain:null,hp:e.k.hp,alive:true,state:'idle',timer:1,wet:0,frozen:0,hit:0,lit:0,far:0,moving:0,dirx:0,dirz:1,struck:false})
  e.max=e.k.hp;init(e);e.root.visible=true;e.pivot.rotation.y=0
 }
 // Só acorda os monstros do lugar em que o viajante está.
 function reset(story,x=-168){
  shots.length=partsHeap.length=0
  for(const e of list){revive(e);if(inYard(e.home.x)!==inYard(x)||e.type==='guarda'&&story.boss||e.type==='guindaste'&&story.crane)e.alive=e.root.visible=false}
 }
 function hide(){shots.length=partsHeap.length=0;for(const e of list)e.alive=e.root.visible=false}
 function move(e,x,z,speed,dt){
  const d=hypot(x,z)||1
  e.pos.x+=x/d*speed*dt;e.pos.z+=z/d*speed*dt;e.moving=1;collide(e.pos,e.k.r*.6)
 }
 function update(dt,t,p,hurt,playerHP=100){
  for(const e of list){
   if(!e.alive)continue
   e.hit=max(0,e.hit-dt);e.wet=max(0,e.wet-dt);e.lit=max(0,e.lit-dt);e.moving=0
   if(e.frozen>0){stop(e);e.frozen-=dt;continue}
   const x=p.x-e.pos.x,z=p.z-e.pos.z,d=hypot(x,z),k=e.k
   const hx=e.home.x-e.pos.x,hz=e.home.z-e.pos.z,away=hypot(hx,hz)
   e.timer-=dt
   // Não persegue para longe de casa nem sem ver o viajante.
   const walled=inYard(p.x)&&!yard.open&&p.x>GATE.x
   if(e.state==='idle'&&salvage(e,list,partsHeap,p,playerHP/100,t,dt,
    (a,b)=>move(e,a,b,k.speed,dt),o=>hypot(o.x-e.home.x,o.z-e.home.z)<=14))continue
   const free=!walled&&d<=k.sight&&away<=14&&e.state==='idle'
   const action=free?plan(e,list,p,t,playerHP/100,e.type==='aranha'||e.timer<=0):0
   const side=action===LEFT?1:action===RIGHT?-1:0
   const approach=(speed=k.speed)=>move(e,x-z*side*.82,z+x*side*.82,speed,dt)
   if(walled||e.state!=='charge'&&(d>k.sight||away>14)){e.state='idle';if(away>.5)move(e,hx,hz,k.speed*.7,dt)}
   else if(action===RETREAT)move(e,-x,-z,k.speed,dt)
   else if(e.type==='aranha'){
    if(e.state!=='rest'||d>=2.6)approach()
    if(d<1&&e.state!=='rest'){hurt(e.pos,1.2,.25,false,harm[e.type]);e.state='rest';e.rest=1.3}
    if(e.state==='rest'&&(e.rest-=dt)<=0)e.state='idle'
    if(e.state==='rest'&&d<2.6)move(e,-x,-z,k.speed,dt)
   }else if(e.type==='rolo'){
    if(e.state==='idle'){approach();if(d<8&&e.timer<=0){e.state='aim';e.timer=.9}}
    else if(e.state==='aim'){if(e.timer>.3){e.dirx=x/(d||1);e.dirz=z/(d||1)}if(e.timer<=0){e.state='charge';e.timer=1.1;e.struck=false}}
    else{move(e,e.dirx,e.dirz,9,dt);if(!e.struck&&d<1.7){hurt(e.pos,3,.55,false,harm[e.type]);e.struck=true}if(e.timer<=0){e.state='idle';e.timer=1.8}}
   }else if(e.type==='regador'){
    if(d<4.5)move(e,-x,-z,k.speed,dt);else if(d>7.5)approach();else if(side)move(e,-z*side,x*side,k.speed,dt)
    if(e.state!=='aim'&&e.timer<=0){e.state='aim';e.timer=.7}
    else if(e.state==='aim'&&e.timer<=0){shots.push({x:e.pos.x,z:e.pos.z,vx:x/(d||1)*7,vz:z/(d||1)*7,life:1.6});e.state='idle';e.timer=2.4}
   }else if(e.type==='ima'){
    // Puxa o viajante e dá choque de perto.
    if(e.state==='idle'){if(d>3.4)approach();else move(e,-z,x,k.speed*.6,dt);if(e.timer<=0&&d<7){e.state='pull';e.timer=1.9}}
    else if(e.state==='pull'){
     if(d>1){p.x-=x/d*3.4*dt;p.z-=z/d*3.4*dt;collide(p)}
     if(d<1.45){hurt(e.pos,2.2,.35,false,harm[e.type]);e.state='idle';e.timer=2.6}else if(e.timer<=0){e.state='idle';e.timer=2.2}
    }
   }else if(e.type==='empilhadeira'){
    if(e.state==='idle'){approach();if(d<9&&e.timer<=0){e.state='aim';e.timer=.8}}
    else if(e.state==='aim'){if(e.timer>.25){e.dirx=x/(d||1);e.dirz=z/(d||1)}if(e.timer<=0){e.state='charge';e.timer=.85;e.struck=false}}
    else if(e.state==='charge'){move(e,e.dirx,e.dirz,10.5,dt);if(!e.struck&&d<1.7){hurt(e.pos,2.8,.5,false,harm[e.type]);e.struck=true}if(e.timer<=0){e.state='stuck';e.timer=1.3}}
    else if(e.timer<=0){e.state='idle';e.timer=1.2}
   }else if(e.type==='guindaste'){
    if(e.state==='idle'){if(d>4.5)approach();if(d<8&&e.timer<=0){e.state='aim';e.timer=1.15;e.dirx=x/(d||1);e.dirz=z/(d||1);e.far=max(1.6,min(6.5,d))}}
    else if(e.state==='aim'){if(e.timer<=0){e.state='slam';e.timer=.9;if(hypot(p.x-e.pos.x-e.dirx*e.far,p.z-e.pos.z-e.dirz*e.far)<1.75)hurt({x:e.pos.x+e.dirx*e.far*.9,z:e.pos.z+e.dirz*e.far*.9},2.4,.6,false,harm[e.type]);e.thud=t}}
    else if(e.timer<=0){e.state='idle';e.timer=1.5}
   }else{
    if(e.state==='idle'){approach(k.speed*(e.wet>0?.45:1));if(d<3.2&&e.timer<=0){e.state='aim';e.timer=1}}
    else if(e.timer<=0){if(d<3.5)hurt(e.pos,3.2,.6,false,harm[e.type]);e.state='idle';e.timer=1.6}
   }
   const set=e.state==='charge'||e.state==='stuck'||e.state==='slam'||e.type==='guindaste'&&e.state==='aim'
   e.pivot.rotation.y=atan2(set?e.dirx:x,set?e.dirz:z)
  }
  for(const s of shots){
   s.life-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt
   if(s.life>0&&hypot(s.x-p.x,s.z-p.z)<.7){s.life=0;hurt(s,.8,.5,true,harm.regador)}
  }
  for(let i=shots.length;i--;)if(shots[i].life<=0)shots.splice(i,1)
  for(const e of list)if(e.alive){e.animate(e,e.frozen>0?0:t);e.pivot.position.y=e.hit>0?.05*sin(t*66):0}
 }
 const inCone=(e,p,a,range)=>{
  const x=e.pos.x-p.x,z=e.pos.z-p.z,d=hypot(x,z)
  return e.alive&&d<range+radius(e)&&(d<1.6||(x*sin(a)+z*cos(a))/d>.55)
 }
 return {list,shots,partsHeap,reset,hide,update,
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
  // Óleo queimando no chão.
  scorch(x,z,r,dps,dt){
   const dead=[]
   for(const e of list){
    if(!e.alive||e.type==='ima'||hypot(e.pos.x-x,e.pos.z-z)>r+radius(e)*.8)continue
    e.lit=.35;e.hit=.145;e.hp-=armor(e)*dt*dps*(e.type==='guarda'?.3:1)
    if(e.hp<=0){wreck(partsHeap,e);dead.push(e)}
   }
   return dead
  },
  // Devolve os monstros destruídos neste passo.
  burn(tip,axis,reach,dps,dt){
   const dead=[]
   for(const e of list){
    if(!e.alive)continue
    const x=e.pos.x-tip.x,z=e.pos.z-tip.z,along=x*axis.x+z*axis.z,side=abs(x*axis.z-z*axis.x)
    if(along<-radius(e)||along>reach+radius(e)||side>radius(e)+.14*max(0,along))continue
    // A blindagem da Comporta só cede congelada. Congelados levam o dobro.
    const factor=e.frozen>0?2:e.type==='guarda'?.12:e.type==='guindaste'?e.lit>0?1.7:.25:e.state==='stuck'?1.6:1
    e.hit=.145;e.hp-=armor(e)*dt*dps*factor
    if(e.hp<=0){wreck(partsHeap,e);dead.push(e)}
   }
   return dead
  }
 }
}

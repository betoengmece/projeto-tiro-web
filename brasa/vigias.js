// Vigias do quintal: máquinas desmontadas que acordam, patrulham e desconfiam. Não causam dano.
import * as T from './three.module.min.js'
import {parts} from './inimigos.js?v=prologo'
const {sin,cos,hypot,atan2,max,min,abs,PI}=Math

// ---------------------------------------------------------------- números para ajustar
export const RANGE=6.4                 // alcance da visão
export const APERTURE=70*PI/180        // abertura total do cone
export const FILL=.8,DRAIN=1.5         // segundos para encher e esvaziar a suspeita
export const HEAR=1.6,RUN=4.5          // ouvem quem passa de RUN unidades/s a menos de HEAR
export const GRACE=.8,WAKE=1.4         // folga depois de reiniciar e tempo de despertar
export const TURN=2.6,STARE=1.9        // giro (rad/s): patrulhando e encarando
export const SWEEP=.9                  // quanto a cabeça varre para cada lado numa parada
const FLAT=.72                         // achatamento do chão na câmera do jogo

// Rotas: cada ponto é [x, z, segundos parado, direção da olhada (rad; 0=+z, PI/2=+x)].
export const ROUTES=[
 {type:'manca',speed:1.35,pts:[[322,-12.5,2.4,PI/2],[322,-2.4,2,-PI/2]]},
 {type:'cabecao',speed:1.15,pts:[[316,11.5,2.6,-PI/2],[316,2.6,2,PI/2]]},
 {type:'carrinho',speed:1.9,pts:[[307.5,-10,1.8,0],[314,-10,1.2,PI],[314,-4.2,2.2,PI/2]]},
 {type:'arrasta',speed:.95,pts:[[310,7.4,2.6,PI],[323.5,9,3,PI]]}
]
export const TALL={manca:2.5,cabecao:2.15,carrinho:2.3,arrasta:1.5}

// ---------------------------------------------------------------- lógica pura (testável sem tela)
const wrap=a=>atan2(sin(a),cos(a))
const turn=(a,to,step)=>{const d=wrap(to-a);return a+max(-step,min(step,d))}
export function spawn(route){
 const [x,z,wait,look]=route.pts[0]
 return {route,type:route.type,x,z,a:look??0,i:0,wait:wait??1,look:look??0,clock:0,moving:0,walk:0,meter:0,grace:GRACE,wake:1,alert:false,lx:x,lz:z}
}
export function sees(e,p,range=RANGE){
 const x=p.x-e.x,z=p.z-e.z,d=hypot(x,z)
 return d<=range&&(d<.01||(x*sin(e.a)+z*cos(e.a))/d>=cos(APERTURE/2))
}
// Enche ou esvazia a suspeita. Devolve true só no instante em que enche.
export function sense(e,p,dt,{hidden=false,speed=0}={}){
 e.alert=false
 if(e.grace>0){e.grace-=dt;return false}
 const saw=!hidden&&sees(e,p),heard=speed>RUN&&hypot(p.x-e.x,p.z-e.z)<HEAR
 if(saw||heard){
  e.alert=true;e.lx=p.x;e.lz=p.z
  const was=e.meter
  e.meter=min(1,e.meter+dt/FILL)
  if(e.meter>1-1e-9)e.meter=1
  return was<1&&e.meter===1
 }
 e.meter=max(0,e.meter-dt/DRAIN)
 return false
}
// Patrulha: anda até o ponto, para, olha em volta. Desconfiada, fica parada encarando.
export function patrol(e,dt){
 e.moving=0
 if(e.alert){e.a=turn(e.a,atan2(e.lx-e.x,e.lz-e.z),STARE*dt);return}
 if(e.meter>.02)return
 const {pts,speed}=e.route
 if(e.wait>0){
  e.wait-=dt;e.clock+=dt
  e.a=turn(e.a,e.look+SWEEP*sin(e.clock*1.9),TURN*dt)
  return
 }
 const n=(e.i+1)%pts.length,[x,z,wait,look]=pts[n],dx=x-e.x,dz=z-e.z,d=hypot(dx,dz)
 if(d<.05){e.i=n;e.wait=wait??1;e.clock=0;e.look=look??e.a;return}
 const head=atan2(dx,dz)
 e.a=turn(e.a,head,TURN*dt)
 // Só anda quando já está quase de frente.
 if(abs(wrap(head-e.a))<.5){const s=min(d,speed*dt);e.x+=dx/d*s;e.z+=dz/d*s;e.moving=1;e.walk+=s}
}

// ---------------------------------------------------------------- modelos
const STEEL=0x6b6f72,DARK=0x262a30,RUST=0x8d4a2a,RUST2=0x5e3322,YELLOW=0xc99b32,BONE=0xb9b3a2,RED=0xb5432c,TEAL=0x2f7077,WOOD=0x8a5730,MOSS=0x6f7d52,PALE=0x93a7a4
const torus=new T.TorusGeometry(1,.14,8,28),hoop=new T.TorusGeometry(1,.3,10,20),cone=new T.CylinderGeometry(.45,1,2,22),pot=new T.CylinderGeometry(1,.82,2,22)
// Olhos num grupo só deles: apagam enquanto a máquina dorme.
function socket(k,p){return k.group(p)}
// Cabo solto arrastado atrás, com plugue na ponta.
function trail(k,g,c,x,y,z,len,side=1){
 const t=k.group(g,x,0,z)
 k.cable(t,c,[[0,y,0],[side*.12,y*.35,-len*.28],[side*-.18,.06,-len*.55],[side*.22,.05,-len*.8],[side*.05,.05,-len]],.05)
 k.pad(t,DARK,side*.05,.08,-len-.08,.1,.07,.13)
 for(const i of [-1,1])k.ell(t,YELLOW,side*.05+i*.045,.08,-len-.23,.017,.017,.065)
 return t
}
const builders={
 // Uma perna só: a outra é um cano com uma bota de borracha. Cabeça de poste de luz.
 manca(g,k){
  const {ell,band,group,pad,cable,rivets,rust,stripes,eye}=k
  const body=group(g,0,1.08,0),leg=group(g,-.34,1.02,0),crutch=group(g,.36,1.02,0)
  pad(leg,0x4a5058,0,-.25,0,.17,.3,.19);ell(leg,RUST,0,-.52,.02,.18,.17,.19);cable(leg,STEEL,[[0,-.52,0],[-.02,-.72,-.06],[0,-.9,.02]],.1)
  pad(leg,YELLOW,0,-.9,.14,.27,.12,.38);pad(leg,DARK,0,-1,.14,.29,.045,.4);rivets(leg,[[-.18,-.86,.5],[.18,-.86,.5]]);cable(leg,DARK,[[.14,-.1,.1],[.22,-.5,.22],[.1,-.86,.2]],.035)
  ell(crutch,RUST2,0,0,0,.2,.18,.2);cable(crutch,WOOD,[[-.08,.2,-.22],[0,.25,0],[-.08,.2,.22]],.075);cable(crutch,WOOD,[[0,.24,0],[0,0,0]],.055)
  cable(crutch,0x9aa3a8,[[0,0,0],[.12,-.45,.04],[.16,-.92,.08]],.07)
  for(const y of [-.28,-.58])band(crutch,y<-.4?RED:YELLOW,y,.095,.055).position.x=-y*.17
  pad(crutch,0x2c3a2c,.16,-.93,.14,.13,.1,.2);ell(crutch,DARK,.16,-1,.15,.15,.035,.22)
  // Tronco: caldeira velha com a tampa aberta mostrando os fios.
  ell(body,MOSS,0,.38,0,.5,.52,.42,pot);band(body,STEEL,.9,.52,.05);band(body,RUST,-.13,.44,.06);ell(body,0x5c6943,0,.93,0,.44,.14,.36)
  pad(body,DARK,0,.34,.4,.26,.27,.05)
  for(const [c,s] of [[RED,-1],[TEAL,1],[YELLOW,0]])cable(body,c,[[s*.16,.54,.44],[s*-.05+.07,.36,.53],[s*.13-.03,.14,.45]],.035)
  const door=pad(body,MOSS,-.43,.35,.52,.17,.28,.03);door.rotation.y=-.9;ell(body,BONE,-.52,.35,.65,.035)
  rivets(body,[-1.2,-.75,.75,1.2,2.4,3.14,3.9].map(a=>[sin(a)*.49,.76,cos(a)*.42]));rust(body,[[.34,.1,.3,.13,.18,.1],[-.2,.72,.36,.16,.08,.08],[.46,.6,-.05,.06,.2,.17],[-.1,.2,-.4,.2,.18,.06]])
  // Braço grande de um lado, coto com fios do outro.
  const arm=group(body,-.57,.66,0);ell(arm,RUST,0,0,0,.2,.19,.2);cable(arm,STEEL,[[0,0,0],[-.25,-.28,0],[-.22,-.62,.18]],.08);ell(arm,0x4a5058,-.25,-.3,0,.11)
  const hand=group(arm,-.22,-.66,.2);pad(hand,YELLOW,0,0,0,.14,.11,.13);for(const i of [-1,1])cable(hand,BONE,[[i*.08,-.05,0],[i*.17,-.24,.05],[i*.04,-.35,.09]],.045)
  ell(body,RUST2,.5,.66,0,.17,.17,.17);for(const [c,y] of [[RED,.1],[TEAL,-.08]]){cable(body,c,[[.55,.66,0],[.75,.66+y,.04],[.76,.5+y,.1]],.032);ell(body,BONE,.76,.48+y,.11,.045)}
  // Cabeça de poste: pescoço torto e um olho enorme.
  const neck=group(body,0,.98,-.05),head=group(neck,.06,.42,.06)
  cable(neck,STEEL,[[0,0,0],[-.13,.2,-.08],[.06,.4,.04]],.08);for(const y of [.09,.22])band(neck,DARK,y,.12,.022).position.x=-.08
  ell(head,0x3f6d78,0,.1,0,.37,.25,.37,cone);band(head,STEEL,-.15,.4,.045);ell(head,0x35606c,0,.34,0,.17,.08,.17);ell(head,RED,0,.46,0,.07,.08,.07)
  pad(head,DARK,0,.02,.3,.23,.17,.08);const eyes=socket(k,head);eye(eyes,0xffd24a,0,.03,.39,.14,.11);ell(head,0x3f6d78,0,.21,.38,.25,.04,.09).rotation.x=-.15
  rust(head,[[.22,.16,.2,.1,.08,.1],[-.26,.05,-.2,.08,.1,.12]])
  const tail=trail(k,g,DARK,.05,1.05,-.42,1.5)
  return {eyes,head:neck,sag(d){body.position.y-=d*.24;body.rotation.x+=d*.42;arm.rotation.x=d*-.4},pose(m,t){
   const s=sin(m.walk*4.2),hop=m.moving*max(0,s)*1.4
   leg.rotation.x=m.moving*-s*.55;leg.position.y=1.02+hop*.14
   crutch.rotation.x=m.moving*s*.6;crutch.position.y=1.02+m.moving*max(0,-s)*.07
   body.position.y=1.08+hop*.13+.015*sin(t*2.6);body.rotation.z=m.moving*(.14*s-.04);body.rotation.x=m.moving*.07
   arm.rotation.x=m.moving*s*.5+.08*sin(t*1.7);hand.rotation.y=sin(t*2.3)*.4
   tail.rotation.y=m.moving*.16*sin(m.walk*2.1)
  }}
 },
 // Cabeça de guardião num corpo de aspirador com três pernas: pesada demais, vive pendendo.
 cabecao(g,k){
  const {ell,band,group,pad,cable,rivets,rust,stripes,eye}=k
  const body=group(g,0,.52,0),legs=[]
  ell(body,0x54606a,0,0,0,.62,.24,.62);band(body,DARK,-.03,.65,.055);ell(body,0x6d7a84,0,.14,0,.45,.14,.45);band(body,YELLOW,.08,.57,.018)
  for(let n=0;n<9;n++){const a=-1.4+n*.35;pad(body,n%2?DARK:YELLOW,sin(a)*.63,-.02,cos(a)*.63,.07,.06,.04).rotation.y=a}
  for(const [x,z,s] of [[-.46,.3,-1],[.46,.3,1],[-.38,-.38,-1]]){
   const leg=group(body,x,-.02,z);legs.push(leg)
   cable(leg,STEEL,[[0,0,0],[s*.3,.16,.04],[s*.46,-.06,.08]],.07);ell(leg,RUST,s*.31,.17,.05,.105);cable(leg,0x40444c,[[s*.46,-.06,.08],[s*.52,-.28,.1],[s*.5,-.46,.1]],.06);ell(leg,BONE,s*.5,-.46,.11,.11,.06,.14)
  }
  // Onde falta a quarta perna sobrou um toco faiscando.
  ell(body,RUST2,.46,0,-.4,.14,.12,.14);for(const [c,y] of [[RED,.04],[TEAL,-.06]]){cable(body,c,[[.5,0,-.44],[.66,y,-.56],[.7,y-.16,-.6]],.03);ell(body,0xffe9a8,.7,y-.17,-.6,.032)}
  const neck=group(body,0,.22,0)
  band(neck,DARK,.04,.2,.09);for(const y of [.01,.1])band(neck,RUST,y,.23,.025)
  for(const [c,s] of [[RED,-1],[TEAL,1]])cable(neck,c,[[s*.26,-.04,.12],[s*.46,.24,.2],[s*.4,.5,.1]],.04)
  const head=group(neck,0,.64,0)
  pad(head,STEEL,0,.08,0,.66,.48,.52);pad(head,0x565c60,0,.58,-.04,.52,.09,.4);pad(head,DARK,0,.08,.5,.54,.23,.07)
  const eyes=socket(k,head);eye(eyes,0xd46bff,-.18,.1,.59,.14,.13);eye(eyes,0xff7a2a,.25,.06,.59,.08,.075)
  // Sobrancelha de chapa caída e boca de grade.
  pad(head,YELLOW,-.2,.33,.57,.25,.055,.07).rotation.z=.2;pad(head,YELLOW,.25,.25,.57,.18,.045,.07).rotation.z=-.3
  pad(head,DARK,0,-.27,.5,.32,.09,.05);for(let i=-3;i<=3;i++)pad(head,BONE,i*.085,-.27+(i%2)*.015,.555,.026,.065,.015)
  for(const i of [-1,1]){ell(head,RUST,i*.68,.08,0,.11,.24,.24);ell(head,DARK,i*.77,.08,0,.06,.12,.12)}
  cable(head,STEEL,[[-.3,.6,-.05],[-.36,.92,-.08],[-.24,1.04,-.04]],.035);const bulb=ell(head,0xff4128,-.23,1.07,-.04,.085);bulb.userData.solta=true
  const pan=ell(head,0x3f6d78,.25,.7,0,.24,.09,.24,pot);pan.rotation.z=-.18;pad(head,DARK,.55,.65,0,.14,.03,.045).rotation.z=-.18
  rivets(head,[[-.55,.44,.46],[.55,.44,.46],[-.55,-.3,.46],[.55,-.3,.46],[-.3,.66,.2],[0,.67,.2]])
  rust(head,[[.46,-.25,.5,.15,.12,.028],[-.5,.36,.5,.11,.1,.028],[.655,.34,-.1,.022,.13,.18],[-.2,.665,-.2,.18,.018,.12],[-.3,-.1,-.515,.18,.17,.025],[.22,.2,-.52,.1,.13,.02]])
  const tail=trail(k,g,RED,-.1,.55,-.55,1.35,-1)
  return {eyes,head,sag(d){body.position.y-=d*.24;neck.rotation.z+=d*.28;neck.rotation.x+=d*.2;legs.forEach(l=>{l.position.y+=d*.24;l.rotation.z=(l.position.x<0?-1:1)*d*.3})},pose(m,t){
   legs.forEach(l=>l.rotation.z=0)
   const s=m.walk*7
   legs.forEach((l,i)=>{l.rotation.x=m.moving*sin(s+i*2.1)*.6;l.position.y=-.02+m.moving*max(0,sin(s+i*2.1+1.57))*.15})
   body.position.y=.52+m.moving*abs(sin(s*.5))*.05;body.rotation.z=m.moving*.09*sin(s*.5)-.03;body.rotation.x=-.04
   neck.rotation.z=.08*sin(t*1.6)+m.moving*.14*sin(s*.5-1);neck.rotation.x=m.moving*.09*sin(s-.8)
   bulb.scale.setScalar(.085*(1+.18*sin(t*8)*m.wake));tail.rotation.y=m.moving*.2*sin(m.walk*2.6)
  }}
 },
 // Carrinho de mercado sem uma roda, com um tronco dentro: braço de ancinho, braço de garra, cabeça de caixa de correio.
 carrinho(g,k){
  const {ell,block,band,group,pad,cable,rivets,rust,eye}=k
  const cart=group(g),wheels=[]
  for(const [x,z] of [[-.46,.48],[.46,.48],[-.42,-.5]]){
   cable(cart,STEEL,[[x*.9,.52,z*.9],[x,.3,z],[x*1.08,.2,z*1.05]],.045)
   const w=group(cart,x*1.18,.2,z*1.05);wheels.push(w)
   ell(w,0x222428,0,0,0,.17,.17,.22,hoop).rotation.y=PI/2;ell(w,BONE,0,0,0,.07,.07,.07);block(w,STEEL,0,0,0,.025,.13,.02);block(w,STEEL,0,0,0,.025,.02,.13)
  }
  cable(cart,RUST,[[.42,.52,-.45],[.5,.2,-.56],[.55,.06,-.66]],.06);pad(cart,DARK,.56,.05,-.68,.1,.04,.14)
  // Cesto de arame.
  pad(cart,RUST2,0,.52,0,.5,.05,.6)
  for(const [y,w,d] of [[.74,.55,.65],[.98,.61,.72]]){
   for(const i of [-1,1]){cable(cart,0xaab4ba,[[i*w,y,-d],[i*w,y,0],[i*w,y,d]],y>.9?.05:.028);cable(cart,0xaab4ba,[[-w,y,i*d],[0,y,i*d],[w,y,i*d]],y>.9?.05:.028)}
  }
  for(const i of [-1,1]){
   for(let n=-3;n<=3;n++)cable(cart,0x8f999f,[[i*.49,.52,n*.18],[i*.55,.74,n*.2],[i*.61,.98,n*.22]],.022)
   for(let n=-2;n<=2;n++)cable(cart,0x8f999f,[[n*.2,.52,i*.6],[n*.22,.74,i*.65],[n*.25,.98,i*.72]],.022)
  }
  cable(cart,STEEL,[[-.58,.98,-.72],[-.6,1.2,-.94],[0,1.22,-.96],[.6,1.2,-.94],[.58,.98,-.72]],.04);cable(cart,RED,[[-.4,1.22,-.96],[0,1.22,-.97],[.4,1.22,-.96]],.065)
  const torso=group(cart,0,.62,-.05)
  pad(torso,0xc2602c,0,.38,0,.34,.36,.28);pad(torso,0x8d3f1d,0,.74,0,.38,.08,.3);pad(torso,DARK,0,.42,.28,.2,.15,.04)
  for(let i=0;i<3;i++)ell(torso,[0x5ff2ff,YELLOW,RED][i],-.11+i*.11,.42,.33,.035)
  rivets(torso,[[-.26,.66,.26],[.26,.66,.26],[-.26,.16,.26],[.26,.16,.26]]);rust(torso,[[.2,.22,.24,.12,.13,.07],[-.28,.55,.16,.09,.14,.12]])
  // Braço de ancinho.
  const rake=group(torso,-.42,.62,0);ell(rake,STEEL,0,0,0,.13);cable(rake,WOOD,[[0,0,0],[-.36,.1,.12],[-.64,-.1,.42]],.055)
  const teeth=group(rake,-.67,-.13,.46);pad(teeth,RUST,0,0,0,.27,.05,.05)
  for(let n=-3;n<=3;n++)cable(teeth,0x9aa3a8,[[n*.075,0,0],[n*.085,-.08,.14],[n*.085,-.24,.15]],.022)
  // Braço de garra.
  const claw=group(torso,.42,.62,0);ell(claw,STEEL,0,0,0,.13);cable(claw,0x4a5058,[[0,0,0],[.34,.14,.05],[.36,-.04,.4]],.075);ell(claw,YELLOW,.35,.15,.05,.11)
  const tip=group(claw,.36,-.05,.44);ell(tip,RUST,0,0,0,.1);for(const i of [-1,1])cable(tip,BONE,[[i*.06,0,0],[i*.18,-.04,.14],[i*.04,-.06,.27]],.045)
  const neck=group(torso,0,.82,0),head=group(neck,0,.3,0)
  cable(neck,STEEL,[[0,0,0],[.05,.14,-.04],[0,.24,0]],.07);band(neck,DARK,.06,.13,.03)
  // Caixa de correio com portinhola e bandeirinha.
  pad(head,0x3f6d78,0,.02,0,.28,.18,.4);const dome=ell(head,0x4b7e88,0,.18,0,.28,.39,.19,pot);dome.rotation.x=PI/2
  pad(head,DARK,0,.06,.4,.21,.14,.03);const eyes=socket(k,head);eye(eyes,0x5ff2ff,-.1,.1,.45,.07,.08);eye(eyes,0x5ff2ff,.1,.1,.45,.07,.08)
  const flap=group(head,0,-.15,.42);flap.rotation.x=.9;pad(flap,0x35606c,0,-.08,0,.22,.1,.025);ell(flap,BONE,0,-.13,.04,.035)
  const flag=group(head,.31,0,-.05);pad(flag,RED,0,.24,0,.02,.24,.028);pad(flag,RED,0,.43,.1,.022,.09,.11);ell(flag,BONE,.025,0,0,.04)
  rust(head,[[-.24,.2,-.15,.07,.12,.16],[.1,.36,-.2,.14,.04,.14]])
  const tail=trail(k,g,TEAL,-.15,.85,-.72,1.25)
  return {eyes,head:neck,sag(d){torso.rotation.x+=d*.5;torso.rotation.z+=d*.12;rake.rotation.z=d*.45;claw.rotation.z=d*-.6},pose(m,t){
   rake.rotation.z=claw.rotation.z=0
   const j=m.moving*sin(m.walk*9)
   wheels.forEach((w,i)=>{w.rotation.x=m.walk*5.5;w.rotation.y=i===1?j*.35:0})
   cart.rotation.z=.05+j*.035;cart.rotation.x=-.035+m.moving*abs(sin(m.walk*5))*.03;cart.position.y=m.moving*abs(j)*.035
   torso.rotation.z=-j*.08+.04*sin(t*1.4);torso.rotation.x=m.moving*.08
   rake.rotation.x=sin(t*2.1)*.14+j*.18;claw.rotation.x=sin(t*1.8+2)*.14-j*.18;tip.rotation.z=sin(t*3)*.4
   flap.rotation.x=.9+.18*sin(t*3.5)+j*.25;flag.rotation.x=m.meter>0?0:-1.25;tail.rotation.y=.18*m.moving*sin(m.walk*3)
  }}
 },
 // Só a metade de cima: se puxa pelos braços (um enorme, um de brinquedo), com um olho de periscópio.
 arrasta(g,k){
  const {ell,block,band,group,pad,cable,rivets,rust,stripes,eye}=k
  const body=group(g,0,.5,-.1),chest=group(body)
  chest.rotation.x=.18
  pad(chest,YELLOW,0,0,0,.48,.32,.44);pad(chest,0xa87c28,0,.28,-.08,.4,.1,.3);pad(chest,DARK,0,-.18,-.4,.34,.16,.12);stripes(chest,0,-.14,.46,5,.15)
  pad(chest,DARK,0,.08,.45,.22,.09,.03);for(let i=-2;i<=2;i++)block(chest,STEEL,i*.08,.08,.49,.015,.07,.01)
  rivets(chest,[[-.38,.22,.42],[.38,.22,.42],[-.38,-.1,.43],[.38,-.1,.43],[-.25,.39,.1],[.25,.39,.1]]);rust(chest,[[.3,.36,-.1,.16,.05,.18],[-.44,.05,.16,.07,.17,.16],[.22,-.22,.4,.17,.08,.07],[-.15,.3,-.34,.18,.1,.08]])
  // Arrasta três cabos onde ficavam as pernas.
  const tails=[trail(k,g,RED,-.25,.4,-.5,1.15,-1),trail(k,g,DARK,.02,.38,-.52,1.55),trail(k,g,TEAL,.26,.4,-.5,.9)]
  for(const i of [-1,1]){ell(body,RUST2,i*.25,-.14,-.5,.14,.13,.12);band(body,STEEL,-.14,.15,.03).position.set(i*.25,-.14,-.46)}
  const big=group(body,-.55,.14,.06);ell(big,0x7d5434,0,0,0,.26,.24,.26);pad(big,YELLOW,-.03,.16,0,.23,.08,.23)
  cable(big,STEEL,[[0,0,0],[-.32,.16,.18],[-.34,-.02,.42]],.1);ell(big,RUST,-.33,.17,.19,.14)
  pad(big,0x4a5058,-.34,-.24,.54,.17,.16,.3).rotation.x=.45;band(big,YELLOW,0,.19,.04).position.set(-.34,-.14,.4)
  pad(big,STEEL,-.34,-.34,.78,.24,.09,.17);for(const j of [-1,0,1]){pad(big,DARK,-.34+j*.15,-.38,.98,.062,.065,.12);ell(big,BONE,-.34+j*.15,-.28,.94,.032)}
  const small=group(body,.5,.08,.16);ell(small,TEAL,0,0,0,.13);cable(small,PALE,[[0,0,0],[.28,.06,.12],[.25,-.22,.36]],.045);ell(small,RED,.28,.06,.12,.065)
  const mitt=group(small,.25,-.28,.4);ell(mitt,0xd24f35,0,0,0,.11,.09,.11);ell(mitt,0xd24f35,-.1,.03,.03,.05);band(mitt,BONE,.05,.08,.03).position.z=-.07
  const neck=group(body,.08,.34,.08),head=group(neck,0,.52,.05)
  cable(neck,STEEL,[[0,0,0],[.14,.2,-.06],[-.04,.36,-.02],[0,.5,.04]],.065);for(const [x,y] of [[.08,.13],[.03,.3]])ell(neck,DARK,x,y,-.03,.1,.05,.1)
  pad(head,PALE,0,.04,0,.27,.2,.24);const lens=ell(head,DARK,0,.04,.24,.19,.1,.19,pot);lens.rotation.x=PI/2
  const eyes=socket(k,head);eye(eyes,0xff5a22,0,.04,.35,.12,.12);ell(head,STEEL,0,.04,.33,.17,.17,.17,torus)
  pad(head,YELLOW,0,.25,.1,.24,.035,.26);for(const i of [-1,1])ell(head,RUST,i*.28,.04,0,.07,.11,.11)
  rivets(head,[[-.2,.16,.24],[.2,.16,.24],[-.2,-.1,.24],[.2,-.1,.24]]);rust(head,[[.2,-.08,.14,.1,.08,.13],[-.15,.2,-.15,.14,.07,.12]])
  return {eyes,head,sag(d){body.position.y-=d*.14;neck.rotation.z+=d*1;neck.scale.y-=d*.25;big.rotation.x+=d*.22},pose(m,t){
   const s=m.walk*5.2,pull=sin(s),lift=max(0,cos(s))
   big.rotation.x=m.moving*(-.15+pull*.4);big.position.y=.14+m.moving*lift*.16
   small.rotation.x=m.moving*sin(s*2.6)*.5+(1-m.moving)*.12*sin(t*5);mitt.rotation.z=sin(t*6)*.3
   body.position.z=-.1+m.moving*pull*-.09;body.rotation.y=m.moving*pull*.18;body.rotation.z=m.moving*-lift*.1;body.position.y=.5+m.moving*lift*.06
   neck.rotation.z=.12*sin(t*1.3)+m.moving*.1*pull;neck.scale.y=1+.06*sin(t*2)+m.meter*.22
   tails.forEach((c,i)=>c.rotation.y=m.moving*.22*sin(m.walk*3+i*2))
  }}
 }
}
export const models=builders
// Aplica o estado (dormindo, desconfiando) por cima da animação de cada modelo.
export function animate(model,m,t){
 model.pose(m,m.wake>0?t:0)
 const d=1-m.wake
 model.head.rotation.x=d*.5
 if(d>0)model.sag(d)
 model.eyes.visible=m.wake>.55||m.wake>.2&&sin(m.wake*60)>0
}

// ---------------------------------------------------------------- cones e sinais no chão
let sprites
function sprite(rgb,fill,edge){
 const R=192,half=APERTURE/2,h=Math.ceil(R*sin(half))+3,cv=document.createElement('canvas');cv.width=R+3;cv.height=h*2
 const c=cv.getContext('2d');c.translate(0,h)
 const sector=r=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-half,half);c.closePath()}
 const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(${rgb},${fill})`);g.addColorStop(.7,`rgba(${rgb},${fill*.65})`);g.addColorStop(1,`rgba(${rgb},${fill*.3})`)
 c.fillStyle=g;sector(R);c.fill()
 // Faixas de varredura e borda nítida, para ler o limite no celular.
 c.strokeStyle=`rgba(${rgb},${edge*.3})`;c.lineWidth=3
 for(const r of [.4,.7]){c.beginPath();c.arc(0,0,R*r,-half,half);c.stroke()}
 c.strokeStyle=`rgba(${rgb},${edge})`;c.lineWidth=3;sector(R-1.5);c.stroke()
 return cv
}
function drawCone(ctx,screen,S,t,m){
 sprites??={calm:sprite('150,226,255',.34,.75),warm:sprite('255,170,40',.48,.9),hot:sprite('255,62,34',.66,1)}
 const [x,y]=screen({x:m.x,z:m.z}),k=RANGE*S/192,on=max(0,(m.wake-.55)/.45)
 if(!on)return
 const draw=(img,alpha,size=1)=>{ctx.globalAlpha=alpha;ctx.drawImage(img,0,-img.height/2*k*size,img.width*k*size,img.height*k*size)}
 ctx.save();ctx.translate(x,y);ctx.scale(1,FLAT);ctx.rotate(PI/2-m.a)
 const s=m.meter
 draw(sprites.calm,on*(1-min(1,s*3))*(.9+.1*sin(t*3+m.x)))
 if(s>0){
  draw(sprites.warm,on*min(1,s*3))
  // A parte vermelha cresce junto com o medidor.
  draw(sprites.hot,on*min(1,s*2),.15+.85*s)
 }
 ctx.restore()
}
function drawMark(ctx,screen,S,t,m){
 if(m.wake<=0)return
 if(m.meter<=0&&m.wake>=1)return
 const [x,top]=screen({x:m.x,z:m.z,y:TALL[m.type]+.35}),r=max(11,S*.4),y=top-r*.6,full=m.meter>=1
 ctx.save();ctx.translate(x,y+(full?sin(t*18)*2:0));ctx.lineCap='round'
 ctx.fillStyle=full?'#e8452a':'rgba(22,18,16,.88)';ctx.beginPath();ctx.arc(0,0,r,0,PI*2);ctx.fill()
 ctx.lineWidth=max(3,r*.24);ctx.strokeStyle='rgba(255,236,200,.28)';ctx.stroke()
 ctx.strokeStyle=full?'#ffe7b0':m.meter>.6?'#ff6a3a':'#ffb12e';ctx.beginPath();ctx.arc(0,0,r,-PI/2,-PI/2+PI*2*(m.wake<1?m.wake:m.meter));ctx.stroke()
 ctx.fillStyle=full?'#fff':'#ffe2a6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`900 ${Math.round(r*1.35)}px Brasa,system-ui`
 ctx.fillText(m.wake<1?'z':full?'!':'?',0,r*.08)
 ctx.restore()
}

// ---------------------------------------------------------------- conjunto
export function watchers(kit,scene){
 const tools=parts(kit)
 const list=ROUTES.map(route=>{
  const root=kit.group(scene),pivot=kit.group(root),model=builders[route.type](pivot,tools)
  root.visible=false
  const e={...spawn(route),root,pivot,model,pos:root.position}
  return e
 })
 let awake=false,caught=false,px=0,pz=0,known=false
 function place(e,t){
  e.pos.set(e.x,0,e.z);e.pivot.rotation.y=e.a
  animate(e.model,e,t)
 }
 // step<3: dormindo à vista. step>=3: acordadas e patrulhando.
 function reset(step){
  const was=awake;awake=step>=3;caught=false;known=false
  for(const e of list){
   Object.assign(e,spawn(e.route),{wake:awake&&was?1:0})
   e.root.visible=true;place(e,0)
  }
 }
 function hide(){awake=false;for(const e of list){e.root.visible=false;e.meter=0}}
 function update(dt,t,p,{hidden=false,onSeen}={}){
  const moved=known?hypot(p.x-px,p.z-pz):0,speed=dt>0&&moved<1.5?moved/dt:0
  px=p.x;pz=p.z;known=true
  let found=null
  for(const e of list){
   if(!e.root.visible)continue
   if(awake){
    if(e.wake<1)e.wake=min(1,e.wake+dt/WAKE)
    else{
     if(sense(e,p,dt,{hidden,speed})&&!caught){found=e;caught=true}
     patrol(e,dt)
    }
   }
   place(e,t)
  }
  // Um aviso só, até todas se acalmarem ou o jogo reiniciar.
  if(caught&&!found&&list.every(e=>e.meter===0))caught=false
  if(found)onSeen?.(found)
 }
 return {list,reset,hide,update,roots:list.map(e=>e.root),
  cones(ctx,screen,S,t){if(awake)for(const e of list)if(e.root.visible)drawCone(ctx,screen,S,t,e)},
  marks(ctx,screen,S,t){if(awake)for(const e of list)if(e.root.visible)drawMark(ctx,screen,S,t,e)}
 }
}

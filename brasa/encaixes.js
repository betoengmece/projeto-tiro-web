// Módulos eletrônicos: modelos presos às juntas do herói e a animação que os conecta.
// Cada módulo é feito de pedaços (grupos) que chegam separados e se fecham na junta.
import * as T from './three.module.min.js'
import {soft} from './inimigos.js?v=prologo'
const {sin,cos,PI,min,max,abs}=Math
const ring=new T.TorusGeometry(1,.13,8,26),arch=new T.TorusGeometry(1,.055,8,26,PI),can=new T.CapsuleGeometry(1,1.6,6,16),cyl=new T.CylinderGeometry(1,1,2,20),cone=new T.CylinderGeometry(.62,1,2,18)
// slot: espaço do corpo. alt: valor salvo em gear.alt. live: já tem função no jogo.
export const MODULES=[
 {key:'flash',slot:0,alt:true,name:'Clarão',what:'luz que cega sensores',file:'clarao.fw',place:'Cabeça',color:'#fff0a0',turn:.25},
 {key:'armor',slot:2,alt:2,name:'Blindagem',what:'reduz 30% do dano',file:'blindagem.fw',place:'Corpo',color:'#ffb45a',turn:.3,live:true},
 {key:'coil',slot:3,alt:2,name:'Bobina',what:'descarga elétrica',file:'bobina.fw',place:'Braço esquerdo',color:'#c79bff',turn:-.75},
 {key:'piston',slot:4,alt:true,name:'Pistão',what:'golpe de impacto',file:'pistao.fw',place:'Coxas',color:'#ffd24a',turn:-.85},
 {key:'oil',slot:5,alt:true,name:'Óleo',what:'espalha óleo que pega fogo',file:'oleo.fw',place:'Botas',color:'#ffa02e',turn:-.7,live:true},
 {key:'cold',slot:2,alt:true,name:'Frio',what:'congela o molhado',file:'frio.fw',place:'Corpo',color:'#bff2ff',turn:2.5,live:true},
 {key:'pump',slot:3,alt:true,name:'Bomba',what:'jato de água',file:'bomba.fw',place:'Braço esquerdo',color:'#55c8ff',turn:-.75,live:true}
]
const STEEL=0x4b5a66,DARK=0x1b242d,EDGE=0xa9bac4,ORANGE=0xe0662a,YELLOW=0xd9a32f,COPPER=0xc8713a
const LAMP=0xfff2b8,VIOLET=0xb98aff,CORE=0xffa94a,OIL=0xf08a1c,ICE=0x8fe9ff,AQUA=0x3fb6f2
export const lights=[[LAMP,0xffd75a,1.1],[VIOLET,0x8a4dff,1.2],[CORE,0xff7a1a,1.2],[OIL,0xc85a00,.7],[ICE,0x2fb4e8,.8],[AQUA,0x0b74c4,.7]]
export function modules({ell,block,group},{face,chest,hands,feet}){
 const out={}
 const pad=(p,c,x,y,z,a,b,d)=>ell(p,c,x,y,z,a,b,d,soft)
 const tub=(p,c,x,y,z,r,l,g=cyl)=>ell(p,c,x,y,z,r,l,r,g)
 // Cilindro deitado, com o eixo apontando para a frente ou para o lado.
 const front=(p,c,x,y,z,r,l)=>{const m=tub(p,c,x,y,z,r,l);m.rotation.x=PI/2;return m}
 const side=(p,c,x,y,z,r,l)=>{const m=tub(p,c,x,y,z,r,l);m.rotation.z=PI/2;return m}
 const hoop=(p,c,x,y,z,r,l=r)=>{const m=ell(p,c,x,y,z,r,r,l,ring);m.rotation.x=PI/2;return m}
 const hose=(p,c,r,...pts)=>ell(p,c,0,0,0,1,1,1,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),18,r,8))
 const bolt=(p,...pts)=>pts.forEach(([x,y,z])=>ell(p,EDGE,x,y,z,.024))
 function module(key,bones,build){
  out[key]=bones.map((bone,n)=>{
   const root=group(bone)
   build((dx,dy,dz,draw,x=0,y=0,z=0)=>{const g=group(root,x,y,z);g.userData.out=new T.Vector3(dx,dy,dz);draw(g);return g},bones.length>1?(n?1:-1):1)
   return root
  })
 }
 module('flash',[face],piece=>{
  piece(0,1,-.2,g=>{ell(g,STEEL,0,.08,-.06,.84,.93,1.6,arch);ell(g,ORANGE,0,.1,-.06,.86,.96,.7,arch)})
  for(const i of [-1,1])piece(i*.9,.1,0,g=>{
   side(g,DARK,i*.79,-.02,-.02,.22,.085);side(g,STEEL,i*.85,-.02,-.02,.19,.07);side(g,ORANGE,i*.91,-.02,-.02,.12,.035);side(g,LAMP,i*.945,-.02,-.02,.055,.015)
   pad(g,STEEL,i*.79,.27,.02,.07,.16,.11);hose(g,DARK,.03,[i*.84,-.12,-.1],[i*.8,.1,-.5],[i*.3,.3,-.86])
  })
  piece(0,.5,1,g=>{
   pad(g,DARK,0,1,.26,.38,.11,.16);pad(g,ORANGE,0,1.09,.22,.25,.05,.13)
   front(g,STEEL,0,1,.43,.215,.1);front(g,EDGE,0,1,.53,.235,.025);front(g,DARK,0,1,.55,.19,.02);ell(g,LAMP,0,1,.56,.17,.17,.07)
   for(const i of [-1,1]){front(g,STEEL,i*.35,.95,.37,.125,.09);front(g,EDGE,i*.35,.95,.455,.13,.016);ell(g,LAMP,i*.35,.95,.47,.088,.088,.04)}
   for(let i=-2;i<=2;i++)block(g,EDGE,i*.075,1.135,.2,.014,.02,.1)
  })
  piece(0,.2,-1,g=>{pad(g,STEEL,0,.34,-.87,.26,.19,.11);pad(g,DARK,0,.34,-.97,.17,.11,.035);for(let i=0;i<3;i++)block(g,LAMP,(i-1)*.1,.34,-1.01,.03,.05,.012);bolt(g,[-.2,.47,-.96],[.2,.47,-.96],[-.2,.21,-.96],[.2,.21,-.96])})
 })
 module('armor',[chest],piece=>{
  for(const i of [-1,1]){
   piece(i*.6,.1,.8,g=>{const q=pad(g,STEEL,i*.2,.12,.37,.21,.2,.09);q.rotation.y=i*.38;const w=pad(g,ORANGE,i*.24,.2,.44,.11,.055,.045);w.rotation.y=i*.42;bolt(g,[i*.1,.25,.46],[i*.34,.03,.38],[i*.12,-.02,.46])})
   piece(i*1,.5,0,g=>{ell(g,DARK,i*.53,.34,0,.25,.19,.26);ell(g,STEEL,i*.56,.4,0,.27,.18,.28);ell(g,ORANGE,i*.57,.45,0,.22,.155,.23);ell(g,EDGE,i*.55,.33,0,.285,.05,.295);bolt(g,[i*.68,.5,.14],[i*.68,.5,-.14])})
   piece(i*.7,-.4,.5,g=>{const q=pad(g,STEEL,i*.33,-.2,.25,.1,.13,.15);q.rotation.y=i*.6})
  }
  piece(0,-.5,.9,g=>{for(let j=0;j<3;j++){pad(g,j%2?ORANGE:STEEL,0,-.13-j*.1,.41-j*.012,.22-j*.025,.052,.065)}})
  piece(0,.1,1.2,g=>{front(g,DARK,0,.1,.47,.135,.045);front(g,EDGE,0,.1,.51,.12,.016);front(g,CORE,0,.1,.525,.085,.02)})
  piece(0,.1,-1,g=>{pad(g,STEEL,0,.13,-.67,.34,.32,.08);pad(g,ORANGE,0,.3,-.74,.22,.06,.04);pad(g,DARK,0,.05,-.74,.2,.12,.03);for(let i=-2;i<=2;i++)block(g,EDGE,i*.07,.05,-.775,.015,.09,.012);bolt(g,[-.27,.36,-.74],[.27,.36,-.74],[-.27,-.1,-.74],[.27,-.1,-.74])})
 })
 module('coil',[hands[1].elbow],piece=>{
  piece(.3,.9,0,g=>{tub(g,DARK,.05,-.06,0,.215,.07);tub(g,STEEL,.05,-.1,0,.245,.06);hoop(g,EDGE,.05,-.155,0,.23);for(const a of [0,2.1,4.2])pad(g,ORANGE,.05+sin(a)*.25,-.1,cos(a)*.25,.05,.075,.05)})
  piece(.9,0,.2,g=>{tub(g,DARK,.05,-.33,0,.15,.2);for(let j=0;j<6;j++)hoop(g,COPPER,.05,-.2-j*.055,0,.212-j*.009,.2)})
  piece(.3,-.9,0,g=>{hoop(g,STEEL,.05,-.55,0,.205,.3);hoop(g,EDGE,.05,-.55,0,.16,.2);tub(g,DARK,.05,-.56,0,.08,.07);ell(g,VIOLET,.05,-.69,0,.125)})
  for(const a of [.5,2.6,4.7])piece(sin(a)*.8,-.5,cos(a)*.8,g=>{hose(g,STEEL,.03,[.05+sin(a)*.2,-.5,cos(a)*.2],[.05+sin(a)*.25,-.66,cos(a)*.25],[.05+sin(a)*.15,-.83,cos(a)*.15]);ell(g,VIOLET,.05+sin(a)*.15,-.84,cos(a)*.15,.036)})
  piece(.9,.3,-.4,g=>{pad(g,DARK,.29,-.3,-.06,.055,.15,.09);for(let j=0;j<3;j++)block(g,VIOLET,.35,-.22-j*.075,-.06,.008,.022,.05);hose(g,COPPER,.022,[.29,-.43,-.06],[.33,-.52,0],[.24,-.55,.02])})
 })
 module('piston',feet.map(f=>f.hip),(piece,s)=>{
  piece(s*.3,.6,.2,g=>{tub(g,DARK,0,-.03,0,.2,.045);tub(g,STEEL,0,-.05,0,.212,.03);pad(g,YELLOW,0,-.09,.18,.1,.1,.04);bolt(g,[-.06,-.03,.215],[.06,-.03,.215])})
  piece(s*1,.2,0,g=>{tub(g,DARK,s*.285,-.05,0,.1,.15);tub(g,YELLOW,s*.285,-.02,0,.108,.055);tub(g,EDGE,s*.285,.085,0,.085,.018);hoop(g,EDGE,s*.285,-.17,0,.094)})
  piece(s*1,-.5,0,g=>{tub(g,EDGE,s*.285,-.25,0,.043,.13);for(let j=0;j<4;j++)hoop(g,ORANGE,s*.285,-.21-j*.04,0,.074,.12);tub(g,STEEL,s*.285,-.385,0,.1,.04)})
  piece(s*.3,-.6,.4,g=>{tub(g,STEEL,0,-.27,0,.2,.03);pad(g,DARK,s*.14,-.28,0,.1,.035,.09);hose(g,DARK,.022,[s*.28,.03,-.07],[s*.16,-.1,-.22],[0,-.25,-.19])})
 })
 module('oil',feet.map(f=>f.knee),(piece,s)=>{
  piece(0,.6,.5,g=>{tub(g,DARK,0,-.05,0,.212,.045);tub(g,ORANGE,0,-.085,0,.222,.02);pad(g,STEEL,0,-.14,.19,.105,.1,.045);pad(g,ORANGE,0,-.12,.235,.055,.03,.015)})
  piece(s*1,.2,-.1,g=>{tub(g,OIL,s*.255,-.17,-.03,.078,.1);for(const y of [-.055,-.285]){tub(g,STEEL,s*.255,y,-.03,.088,.022)}for(const a of [0,2.1,4.2])tub(g,EDGE,s*.255+sin(a)*.085,-.17,-.03+cos(a)*.085,.011,.11)})
  piece(0,-.7,.3,g=>{pad(g,DARK,0,-.385,.09,.215,.045,.3);for(let j=0;j<4;j++)block(g,STEEL,0,-.42,-.1+j*.12,.19,.018,.03);pad(g,STEEL,0,-.29,.3,.16,.08,.1);pad(g,ORANGE,0,-.235,.3,.1,.03,.07)})
  piece(0,-.1,-1,g=>{pad(g,STEEL,0,-.27,-.2,.1,.09,.06);const n=tub(g,EDGE,0,-.31,-.3,.055,.06,cone);n.rotation.x=-PI/2;ell(g,OIL,0,-.31,-.36,.034);hose(g,COPPER,.022,[s*.25,-.29,-.06],[s*.18,-.34,-.2],[0,-.29,-.26])})
 })
 module('cold',[chest],piece=>{
  piece(0,.1,-1,g=>{pad(g,0xdbe6e6,0,.13,-.69,.33,.35,.13);pad(g,STEEL,0,.13,-.81,.2,.26,.03);for(let j=0;j<6;j++)block(g,EDGE,0,-.05+j*.07,-.845,.17,.012,.02);pad(g,ORANGE,0,.42,-.72,.16,.03,.1)})
  for(const i of [-1,1]){
   piece(i*.8,.4,-.7,g=>{ell(g,ICE,i*.34,.17,-.78,.088,.115,.088,can);tub(g,STEEL,i*.34,.37,-.78,.075,.04);tub(g,STEEL,i*.34,-.03,-.78,.08,.04);hoop(g,EDGE,i*.34,.17,-.78,.096)})
   piece(i*.5,1,0,g=>{hose(g,0x2f7f9a,.042,[i*.33,.42,-.78],[i*.38,.7,-.35],[i*.4,.62,.2],[i*.22,.3,.43],[i*.08,.12,.46])})
  }
  piece(0,0,1.1,g=>{front(g,STEEL,0,.07,.43,.15,.05);front(g,EDGE,0,.07,.48,.135,.016);front(g,ICE,0,.07,.495,.1,.018);for(let j=0;j<3;j++){const b=block(g,0xffffff,0,.07,.517,.075,.009,.005);b.rotation.z=j*PI/3}})
 })
 module('pump',[hands[1].elbow],piece=>{
  piece(.3,.9,0,g=>{tub(g,DARK,.05,-.05,0,.21,.06);tub(g,0x2c7f9b,.05,-.1,0,.25,.06);hoop(g,EDGE,.05,-.16,0,.238)})
  piece(.9,0,0,g=>{tub(g,0x2c7f9b,.05,-.25,0,.235,.08);tub(g,STEEL,.05,-.25,0,.245,.03);side(g,EDGE,.3,-.25,0,.085,.025);side(g,0xf4f0dc,.325,-.25,0,.068,.012);const b=block(g,0xd8402a,.342,-.235,0,.006,.045,.01);b.rotation.x=.6})
  piece(.2,.3,-1,g=>{ell(g,AQUA,.05,-.17,-.27,.105,.11,.105,can);tub(g,STEEL,.05,.05,-.27,.085,.03);tub(g,STEEL,.05,-.38,-.27,.085,.03);hoop(g,EDGE,.05,-.17,-.27,.112)})
  piece(.1,-1,.2,g=>{tub(g,STEEL,.05,-.36,0,.2,.035);const n=tub(g,0x2c7f9b,.05,-.43,0,.19,.06,cone);n.rotation.x=PI;tub(g,EDGE,.05,-.5,0,.14,.018);tub(g,AQUA,.05,-.512,0,.1,.012)})
  piece(-.5,-.3,.9,g=>{for(const i of [-1,1])hose(g,COPPER,.026,[.05+i*.1,-.1,.22],[.05+i*.13,-.25,.29],[.05+i*.09,-.4,.2])})
 })
 return out
}
// ---------------------------------------------------------------- movimento
const ease=a=>(a=max(0,min(1,a)))*a*(3-2*a)
export const FIT={time:2.15,lock:1.45}
const fallback=[[0,.9,.4],[0,1,0],[0,.1,1],[.9,0,.3],[.6,.3,.5],[.5,.2,.6]].map(a=>new T.Vector3(...a))
export function pieces(root){const g=root.children.filter(o=>o.isGroup&&o.userData.out);return g.length?g:[root]}
// age<0 devolve tudo ao lugar.
export function assemble(roots,slot,age){
 for(const root of roots){
  const list=pieces(root)
  list.forEach((g,i)=>{
   g.userData.home??=g.position.clone()
   const k=age<0?1:ease((age-.3-i/list.length*.5)/.6),away=1-k,out=g.userData.out||fallback[slot]
   g.position.copy(g.userData.home).addScaledVector(out,away*.95)
   g.rotation.set(away*.5*sin(i*2+1),away*.9*cos(i*3),0)
   g.scale.setScalar(age<0?1:max(.001,ease((age-.1-i/list.length*.35)/.3)))
  })
 }
}
export function scatter(roots,slot,age){
 for(const root of roots)for(const g of pieces(root)){
  g.userData.home??=g.position.clone()
  const k=ease(age/.38);g.position.copy(g.userData.home).addScaledVector(g.userData.out||fallback[slot],k*.7);g.scale.setScalar(max(.001,1-k))
 }
}
// ---------------------------------------------------------------- luzes do encaixe (canvas 2D)
export function docking(c,S,t,age,at,from,bits,color){
 const near=1-ease((age-FIT.lock)/.35)
 c.save();c.lineCap='round'
 // Cabo de dados do terminal até a junta.
 if(from&&near>0){
  const mx=(from[0]+at[0])/2,my=min(from[1],at[1])-S*.5
  for(const [w,col,a] of [[.11,color,.22],[.035,color,.9]]){c.globalAlpha=a*near;c.strokeStyle=col;c.lineWidth=S*w;c.beginPath();c.moveTo(...from);c.quadraticCurveTo(mx,my,...at);c.stroke()}
  c.fillStyle='#fff'
  for(let i=0;i<7;i++){const u=(t*1.5+i/7)%1,v=1-u;c.globalAlpha=near*sin(u*PI);c.fillRect(v*v*from[0]+2*u*v*mx+u*u*at[0]-S*.03,v*v*from[1]+2*u*v*my+u*u*at[1]-S*.03,S*.06,S*.06)}
 }
 // Guias e mira de cada pedaço.
 if(near>0)for(const [x,y] of bits){
  c.globalAlpha=near*.55;c.strokeStyle=color;c.lineWidth=max(1,S*.014);c.setLineDash([S*.07,S*.06]);c.lineDashOffset=-t*S*.5
  c.beginPath();c.moveTo(x,y);c.lineTo(...at);c.stroke();c.setLineDash([])
 }
 if(near>0){
  const r=S*(.5+.35*(1-ease(age/FIT.lock)))
  c.globalAlpha=near*.85;c.strokeStyle=color;c.lineWidth=max(1.2,S*.022)
  for(let i=0;i<4;i++){const a=t*1.3+i*PI/2;c.beginPath();c.arc(...at,r,a,a+.85);c.stroke()}
  c.lineWidth=1;c.beginPath();c.arc(...at,r*1.16,0,7*ease(age/FIT.lock));c.stroke()
 }
 // Trava: clarão, anel e faíscas.
 const k=(age-FIT.lock)/.55
 if(k>0&&k<1){
  const g=c.createRadialGradient(...at,0,...at,S*1.1);g.addColorStop(0,'#ffffff');g.addColorStop(.25,color);g.addColorStop(1,'#00000000')
  c.globalAlpha=(1-k)*(1-k)*.85;c.fillStyle=g;c.fillRect(at[0]-S*1.1,at[1]-S*1.1,S*2.2,S*2.2)
  c.globalAlpha=1-k;c.strokeStyle='#fff';c.lineWidth=S*.05*(1-k);c.beginPath();c.arc(...at,S*(.3+k*1),0,7);c.stroke()
  for(let i=0;i<26;i++){
   const a=i*2.4,d=S*(.25+k*(.55+.55*abs(sin(i*7)))),x=at[0]+cos(a)*d,y=at[1]+sin(a)*d+S*.5*k*k
   c.strokeStyle=i%3?color:'#fff';c.lineWidth=max(1,S*.025*(1-k));c.beginPath();c.moveTo(x,y);c.lineTo(x-cos(a)*S*.14*(1-k),y-sin(a)*S*.14*(1-k));c.stroke()
  }
 }
 c.restore()
}
// Arco elétrico curto entre dois pontos da tela.
export function arc(c,a,b,S,t,seed){
 c.save();c.lineJoin='round'
 for(const [w,col] of [[.07,'#8a4dff70'],[.022,'#f3e9ff']]){
  c.strokeStyle=col;c.lineWidth=max(1,S*w);c.beginPath();c.moveTo(...a)
  for(let i=1;i<6;i++){const u=i/6,j=sin((t*24|0)*7.3+i*13+seed)*S*.055;c.lineTo(a[0]+(b[0]-a[0])*u+j,a[1]+(b[1]-a[1])*u-j)}
  c.lineTo(...b);c.stroke()
 }
 c.restore()
}

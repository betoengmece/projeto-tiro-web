// Gente e objetos do pátio de carga: modelos, falas e mercadorias.
import * as T from './three.module.min.js'
import {parts} from './inimigos.js?v=patio'
import {JADE,TONHO} from './patio.js?v=patio'
const {sin,cos,PI,max,abs,pow}=Math
const tor=new T.TorusGeometry(1,.3,10,22),drum=new T.CylinderGeometry(1,1,2,20),brim=new T.CylinderGeometry(.97,1,2,30),skirt=new T.CylinderGeometry(.42,1,2,26)
// Corpo nas mesmas proporções do viajante.
function person(kit,k,scene,o){
 const {ell,group}=kit,{pad}=k,root=group(scene),chest=group(root,0,1,0),head=group(chest,0,1,-.05),arms=[],lids=[]
 ell(chest,o.cloth,0,.02,0,.45,.55,.37);ell(chest,o.pants,0,-.28,0,.43,.24,.36);ell(chest,o.belt,0,-.14,0,.465,.085,.385)
 for(const i of [-1,1]){
  ell(chest,o.pants,i*.21,-.5,0,.19,.27,.19);ell(chest,o.boot,i*.21,-.76,0,.2,.18,.2);pad(chest,o.boot,i*.21,-.9,.09,.19,.1,.27);pad(chest,0x1c1a1c,i*.21,-.97,.09,.2,.035,.28)
  const arm=group(chest,i*.44,.33,0),fore=group(arm,0,-.34,0);arms.push({arm,fore})
  ell(arm,o.sleeve,i*.03,-.12,0,.19,.25,.2);ell(fore,o.skin,i*.03,-.03,0,.125,.19,.13);ell(fore,o.glove,i*.03,-.2,0,.15,.09,.15);ell(fore,o.glove,i*.03,-.3,.02,.15,.15,.16);ell(fore,o.glove,-i*.07,-.26,.1,.075)
  ell(head,o.skin,i*.65,-.109,.06,.13,.174,.132)
  const lid=group(head,i*.271,-.105,.669);lid.rotation.y=i*.39;lids.push(lid)
  ell(lid,0x22161f,0,0,0,.088,.13,.045);ell(lid,0xffffff,-.023,.049,.043,.031);ell(lid,o.iris,.014,-.066,.036,.026,.018,.012)
  ell(head,o.brow,i*.279,.09,.64,.128,.036,.035).rotation.z=i*(o.frown??.16)
  ell(head,o.blush,i*.408,-.239,.578,.09,.04,.024).rotation.y=i*.69
 }
 ell(head,o.skin,0,-.053,.122,.682,.621,.614);ell(head,o.nose,0,-.19,.72,o.big?.1:.055,o.big?.085:.045,.06)
 return {root,chest,head,arms,lids}
}
export function people(kit,scene){
 const k=parts(kit),{ell,group,block}=kit,{pad,cable,rivets}=k
 const j=person(kit,k,scene,{skin:0xa9683f,cloth:0xe9dcc0,sleeve:0xe9dcc0,pants:0xc8562a,belt:0x54301c,boot:0x3a2a2a,glove:0x3d4a52,iris:0x4f9a6a,brow:0x2a1a1c,blush:0xd06a4c,nose:0x945431})
 {
  const h=j.head,c=j.chest,hair=0x2b1a22,hair2=0x45293a
  // Cabelo cacheado preso em dois volumes, lenço e máscara de solda erguida.
  ell(h,hair,0,.16,-.16,.76,.7,.7)
  for(let i=0;i<26;i++){const a=i*2.4,y=.2+.55*((i*.37)%1);ell(h,i%3?hair:hair2,cos(a)*.66*(1-.45*(y-.2)),y,-.2+sin(a)*.5*(1-.35*(y-.2)),.19,.18,.19)}
  for(const s of [-1,1])for(let i=0;i<11;i++){const a=i*1.9,b=(i*.618%1-.5)*2.4;ell(h,i%4?hair:hair2,s*(.72+.22*cos(a)),.52+.26*sin(a),-.28+.2*b,.19)}
  for(let i=-2;i<=2;i++)ell(h,i%2?hair2:hair,i*.2,.42+(2-abs(i))*.06,.5-abs(i)*.06,.16,.14,.13)
  ell(h,0x127d86,0,.55,.02,.77,.13,.69);ell(h,0x19a0a8,0,.6,.02,.72,.1,.66);ell(h,0x127d86,.5,.5,-.58,.2,.1,.13).rotation.z=.6
  const m=group(h,0,.83,.42);m.rotation.x=-.72
  pad(m,0x4b565e,0,0,0,.42,.27,.1);pad(m,0xd9a32f,0,.2,.03,.34,.045,.1);pad(m,0x0f2a33,0,-.02,.1,.28,.12,.03);pad(m,0x2f8f86,-.08,.02,.125,.13,.03,.012);rivets(m,[[-.35,.17,.09],[.35,.17,.09],[-.35,-.18,.09],[.35,-.18,.09]])
  ell(h,0x8d3f34,0,-.35,.655,.12,.04,.026);ell(h,0xffffff,0,-.34,.675,.085,.017,.014)
  for(const s of [-1,1]){const g=ell(h,0xc9a24a,s*.271,-.105,.7,.155,.155,.06,tor);g.rotation.y=s*.39;ell(h,0xffc63c,s*.74,-.3,.03,.06)}
  // Macacão, alças, cinto de ferramentas e chave.
  pad(c,0xc8562a,0,.02,.31,.27,.24,.1);for(const s of [-1,1]){const q=pad(c,0xa8431f,s*.25,.3,.24,.06,.24,.07);q.rotation.x=-.45;ell(c,0xffc63c,s*.2,.2,.42,.045,.045,.02);pad(c,0x6b4123,s*.36,-.2,.24,.11,.13,.09);pad(c,0x8a5730,s*.36,-.13,.32,.1,.045,.03)}
  pad(c,0x93391a,0,.02,.42,.14,.1,.02);cable(c,0x9fb0b8,[[.3,-.1,.38],[.34,.1,.42]],.022);ell(c,0xd24f35,.33,.13,.42,.035,.07,.035)
  const w=group(j.arms[1].fore,.03,-.3,.1);w.rotation.x=1.2;pad(w,0x9fb0b8,0,.24,0,.045,.3,.03);ell(w,0xb8c6cc,0,.58,0,.12,.12,.16,tor);ell(w,0xb8c6cc,0,-.08,0,.08,.08,.12,tor)
  // Antebraço esquerdo mecânico: ela já fez a própria escolha.
  const f=j.arms[0].fore;ell(f,0x5b6a74,-.03,-.03,0,.15,.2,.155);for(const y of [-.14,0,.1])ell(f,0xd9a32f,-.03,y,0,.158,.02,.162);ell(f,0x66e0c8,-.03,-.03,.15,.035,.05,.02)
 }
 const o=person(kit,k,scene,{skin:0xe3a477,cloth:0x6d4a33,sleeve:0x8d7a5a,pants:0x4a4438,belt:0x3a2415,boot:0x4b2d20,glove:0xe3a477,iris:0x5f83a8,brow:0xf0ebe0,blush:0xe07b5a,nose:0xe08c66,big:true,frown:-.12})
 {
  const h=o.head,c=o.chest,white=0xf0ebe0,white2=0xd8d0c0
  ell(h,white2,0,.05,-.2,.75,.62,.65);for(const s of [-1,1]){ell(h,white,s*.6,.06,.2,.15,.27,.2);ell(h,white,s*.19,-.33,.66,.21,.085,.085).rotation.z=-s*.28;ell(h,white2,s*.37,-.38,.56,.13,.065,.07).rotation.z=-s*.7}
  ell(h,white,0,-.55,.45,.36,.2,.24);ell(h,white2,0,-.68,.42,.22,.16,.18);ell(h,0x8a3d33,0,-.42,.655,.07,.025,.025)
  // Chapéu de palha com fita e um fio de cobre enfiado.
  const t=group(h,0,.43,-.02);t.rotation.set(-.12,0,.05)
  ell(t,0xb98a45,0,0,0,1.13,.045,1.05,brim);ell(t,0xd8ae62,0,.045,0,1.06,.03,.98,brim);ell(t,0xe3bd72,0,.28,0,.63,.38,.6);ell(t,0xa33a26,0,.12,0,.655,.085,.625,drum);ell(t,0xc8713a,.58,.2,.28,.1,.1,.1,tor)
  for(let i=0;i<22;i++){const a=i*PI/11;ell(t,i%2?0xc39648:0xe6c47e,cos(a)*.96,.075,sin(a)*.89,.11,.018,.05).rotation.y=-a}
  // Poncho listrado.
  ell(c,0x9c3b2c,0,.06,0,.68,.33,.58,skirt);ell(c,0xe2b04a,0,-.08,0,.645,.035,.55,drum);ell(c,0x1f6f73,0,-.17,0,.672,.035,.574,drum);ell(c,0xefe1bd,0,.06,0,.53,.022,.455,drum);ell(c,0xb64a36,0,.38,0,.42,.12,.38)
  for(let i=0;i<20;i++){const a=i*PI/10;ell(c,i%2?0xe2b04a:0x9c3b2c,cos(a)*.66,-.3,sin(a)*.56,.035,.07,.035)}
  // Mochila enorme com rolo, lanterna e panela.
  pad(c,0x5f6b45,0,.3,-.68,.48,.58,.3);pad(c,0x7c8a58,0,.68,-.66,.5,.14,.33);for(const s of [-1,1]){pad(c,0x4d5638,s*.52,.05,-.66,.13,.27,.22);pad(c,0x8a5730,s*.24,.3,-.99,.045,.5,.03)}
  const r=ell(c,0xb98a5a,0,1,-.68,.19,.56,.19,drum);r.rotation.z=PI/2;for(const s of [-1,1]){const q=ell(c,0x8a5730,s*.3,1,-.68,.2,.03,.2,drum);q.rotation.z=PI/2}
  for(let i=0;i<4;i++)ell(c,i%2?0xffad29:0xd9793a,.72,-.02+i*.07,-.5,.12,.035,.12,drum)
  ell(c,0x3a4046,-.72,.1,-.5,.11,.03,.11,drum);ell(c,0xffd36a,-.72,-.02,-.5,.085,.1,.085);ell(c,0x3a4046,-.72,-.13,-.5,.12,.03,.12,drum)
 }
 const all=[{id:'jade',name:'Jade',job:'técnica do pátio',color:'#5fe0c8',at:JADE,turn:.15,half:1,mid:2.02,...j},{id:'tonho',name:'Seu Tonho',job:'vendedor de sucata',color:'#ffc45a',at:TONHO,turn:-.1,half:1.12,mid:2.06,...o}]
 for(const n of all){
  n.root.position.set(n.at.x,0,n.at.z);n.root.visible=false;n.face=n.turn
  // look: direção para onde olhar. talk: 0 a 1, gesticula enquanto fala.
  n.animate=(t,look,talk=0)=>{
   const s=n.id==='jade'?0:1.7,b=sin(t*2.6+s);n.face+=Math.atan2(sin(look-n.face),cos(look-n.face))*.08
   n.root.rotation.y=n.face;n.chest.position.y=1+.014*b;n.chest.rotation.z=.02*sin(t*1.1+s)
   n.head.rotation.set(-.3+.03*b+.07*talk*sin(t*9),.07*sin(t*.8+s),.04*sin(t*1.3+s)+.04*talk*sin(t*5))
   n.arms.forEach(({arm,fore},i)=>{const q=i?1:-1;arm.rotation.set(-.15-talk*(i?.75:.35)*(1+.3*sin(t*6+i*2)),0,q*(.24+.02*b+talk*.15));fore.rotation.x=-.45-talk*(i?.7:.3)*(1+.25*sin(t*7+i))})
   if(!talk&&n.id==='jade'){n.arms[1].arm.rotation.x=-.6;n.arms[1].fore.rotation.x=-.9+.28*max(0,sin(t*5))*max(0,sin(t*.7))}
   for(const l of n.lids)l.scale.y=1-.95*pow(max(0,cos(t*1.4+s*2)),120)
  }
 }
 return all
}
// ---------------------------------------------------------------- objetos do pátio
// Montados em 3D uma vez e guardados como imagem, na ordem de ART em patio.js.
export function props(kit){
 const k=parts(kit),{ell,block,group}=kit,{pad,cable,rivets}=k,out=[],make=(yaw,draw)=>{const o=new T.Group(),g=group(o);g.rotation.y=yaw;draw(g);out.push(o)}
 const bar=(g,c,x,y,z,r,l,ax)=>{const m=ell(g,c,x,y,z,r,l,r,drum);if(ax==='x')m.rotation.z=PI/2;if(ax==='z')m.rotation.x=PI/2;return m}
 const tire=(g,x,y,z,r=.42,c=0x2b2c30)=>{const m=ell(g,c,x,y,z,r*.78,r*.78,r*.95,tor);m.rotation.x=PI/2;const q=ell(g,0x17181b,x,y+.02,z,r*.5,.1,r*.5,drum);return q}
 const box=(c,c2,c3)=>make(.62,g=>{
  block(g,0x1d2226,0,.1,0,2.05,.1,1.02);block(g,c,0,1.22,0,2,1.1,.96);block(g,c2,0,2.33,0,2.04,.05,1)
  for(let i=-9;i<=9;i++){block(g,i%2?c2:c3,i*.205,1.22,.98,.06,.97,.035);block(g,c2,i*.205,2.4,0,.05,.02,.9)}
  for(const x of [-2,2])for(const z of [-.96,.96]){block(g,c2,x,1.2,z,.07,1.14,.07);for(const y of [.14,2.3])block(g,0x3a3f44,x,y,z,.11,.1,.11)}
  for(const s of [-1,1]){block(g,c3,2.02,1.22,s*.47,.03,1,.43);for(const d of [.2,.34]){bar(g,0xa9b0b2,2.1,1.2,s*(.1+d),.025,.98);block(g,0x3a3f44,2.11,.9,s*(.1+d),.03,.05,.05)}}
  block(g,0xe8dfc6,-1.1,1.7,1.03,.42,.17,.01);block(g,c2,-1.1,1.7,1.045,.34,.05,.01);block(g,0xd9a32f,1.2,.42,1.03,.5,.08,.01)
 })
 box(0xb5532a,0x7a3319,0xcc6b38);box(0x2c6a70,0x1b4247,0x3c868a);box(0x7b6a55,0x4b3c30,0x97836a)
 make(0,g=>{ // barricada de pneus, tábuas e tambores
  for(const [x,n] of [[-2.1,4],[-1.25,5],[-.35,4],[.55,5],[1.45,4],[2.2,3]])for(let i=0;i<n;i++)tire(g,x+.07*sin(i*5+x),.17+i*.27,.06*cos(i*3+x),.5,i%2?0x2b2c30:0x35363a)
  for(const [x,y,z,l,r,c] of [[-.9,.95,.55,1.5,.5,0x7c5a38],[.8,.9,.58,1.5,-.42,0x8d6a44],[0,1.32,.5,2.3,.06,0x6b4b2e],[-1.7,.6,.6,.9,-.9,0x94714a],[1.9,.75,.62,.95,1,0x7c5a38]]){const m=block(g,c,x,y,z,l,.105,.05);m.rotation.z=r;const q=block(g,0x3e2a1a,x,y-.02,z+.053,l*.96,.012,.004);q.rotation.z=r}
  for(const [x,c] of [[-2.75,0xa33a26],[2.8,0x2c6a70]]){bar(g,c,x,.5,.25,.34,.5);for(const y of [.05,.5,.95])bar(g,0x3a3f44,x,y,.25,.355,.025)}
  pad(g,0xd9a32f,0,.5,.66,.42,.25,.03);block(g,0x1d2226,0,.5,.7,.28,.04,.01).rotation.z=.7;block(g,0x1d2226,0,.5,.7,.28,.04,.01).rotation.z=-.7
 })
 make(.12,g=>{ // banca do Tonho
  block(g,0x6b4b2e,0,.5,.15,1.75,.5,.42);for(let i=-5;i<=5;i++)block(g,i%2?0x8d6a44:0x7c5a38,i*.31,.5,.59,.145,.48,.02);block(g,0xa27c50,0,1.04,.15,1.9,.06,.55)
  for(const x of [-1.75,1.75])for(const z of [-.45,.6])bar(g,0x5a4029,x,1.45,z,.055,1.4)
  for(let i=0;i<9;i++){const m=pad(g,i%2?0xe9dcc0:0xb64a36,(i-4)*.43,2.82,.15,.215,.05,.95);m.rotation.x=.28;ell(g,i%2?0xe9dcc0:0xb64a36,(i-4)*.43,2.5,1.06,.2,.13,.05)}
  for(let b=0;b<3;b++)for(let i=0;i<4;i++)ell(g,i%2?[0xffad29,0xd9793a,0x9ab1bf][b]:[0xdf632e,0xb35a24,0x3f5564][b],-1.45+b*.4,1.17+i*.07,.3,.15,.036,.15,drum)
  ell(g,0x304356,-.15,1.25,.25,.27,.22,.25);ell(g,0xed521b,-.15,1.3,.25,.07,.19,.26);pad(g,0x52ffda,-.15,1.2,.5,.1,.02,.01)
  for(const x of [.45,.75]){ell(g,0x304356,x,1.22,.25,.12,.13,.2);ell(g,0xed521b,x,1.32,.2,.11,.04,.11)}
  pad(g,0xefe8dc,1.35,1.26,.25,.27,.18,.18);block(g,0xd23b2a,1.35,1.28,.44,.11,.035,.01);block(g,0xd23b2a,1.35,1.28,.44,.035,.11,.01)
  for(const x of [-1,0,1]){cable(g,0x2b2c30,[[x,2.6,.5],[x+.02,2.3,.52]],.015);ell(g,0xffd36a,x,2.2,.52,.1,.12,.1)}
  pad(g,0x2c6a70,0,2.02,-.5,1.5,.34,.04);for(let i=-3;i<=3;i++)ell(g,i%2?0xa9b0b2:0xc8713a,i*.4,2.02,-.42,.13,.13,.1,tor)
 })
 make(-.2,g=>{ // bancada da Jade
  block(g,0x4b565e,0,.95,0,1.5,.06,.5);for(const x of [-1.35,1.35])for(const z of [-.38,.38])block(g,0x333b41,x,.45,z,.06,.46,.06);block(g,0x333b41,0,.3,0,1.35,.04,.4)
  pad(g,0x2b3238,0,1.75,-.45,1.5,.68,.05);for(let i=0;i<7;i++){const x=-1.25+i*.4;pad(g,i%3?0xa9b0b2:0xd9a32f,x,1.85,-.37,.04,.26,.02);ell(g,0xa9b0b2,x,2.12,-.37,.08,.08,.08,tor)}
  pad(g,0x1d2226,-.75,1.38,.02,.42,.34,.12);pad(g,0x4fe6b4,-.75,1.4,.14,.34,.25,.01);for(let i=0;i<4;i++)block(g,0x0e5a48,-.85+.05*(i%2),1.54-i*.1,.153,.18-.03*i,.016,.003)
  pad(g,0xc8562a,.35,1.13,.05,.26,.12,.2);ell(g,0xa9b0b2,.35,1.32,.05,.11,.11,.16,tor);for(let i=0;i<5;i++)ell(g,i%2?0xc8713a:0xd98a4a,1,1.05+i*.055,.1,.19-.01*i,.03,.19-.01*i,drum)
  cable(g,0xb5432c,[[-.4,1.05,.3],[0,1.1,.55],[.5,.9,.6],[.7,.2,.5]],.03);cable(g,0x2f7077,[[-.9,1.02,.35],[-1.1,.5,.62],[-.6,.05,.6]],.03);pad(g,0x8a3a26,-.7,.5,.1,.35,.17,.25);pad(g,0x2c6a70,.5,.52,.05,.4,.19,.28)
  for(let i=0;i<3;i++)tire(g,1.75,.15+i*.25,.3,.4)
 })
 make(.3,g=>{for(const [x,z,n] of [[-.5,0,4],[.45,.1,3],[0,.75,2]])for(let i=0;i<n;i++)tire(g,x+.05*sin(i*4),.16+i*.26,z,.48,i%2?0x2b2c30:0x383a3e);const m=ell(g,0x2b2c30,1.1,.42,.6,.36,.36,.42,tor);m.rotation.y=.6})
 make(.5,g=>{for(const [x,y,z,s,c] of [[-.6,.5,0,.5,0x8d6a44],[.5,.45,.15,.45,0x7c5a38],[-.1,1.35,0,.38,0x94714a],[.1,.3,.95,.3,0x6b4b2e]]){block(g,c,x,y,z,s,s,s);for(const a of [-1,1]){block(g,0x4f3722,x+a*s*.86,y,z+s,s*.12,s,.03);block(g,0x4f3722,x,y+a*s*.86,z+s,s,s*.12,.035);block(g,0x4f3722,x+s,y,z+a*s*.86,.03,s,s*.12)}const d=block(g,0x5f4329,x,y,z+s,s*1.15,s*.1,.03);d.rotation.z=.78;block(g,0xa98355,x,y+s,z,s*.97,.02,s*.97)}})
 make(-.35,g=>{ // rádio do pátio
  block(g,0x333b41,0,.12,0,1.1,.12,.75);pad(g,0x59645c,0,.85,0,.9,.65,.5);pad(g,0x3d4740,0,1.58,0,.95,.08,.55);pad(g,0x10201c,-.3,1.05,.5,.42,.27,.02);pad(g,0xffb13a,-.3,1.05,.52,.36,.2,.01);for(let i=0;i<7;i++)block(g,0x6b3c0c,-.58+i*.09,1.05,.535,.018,.04+.13*abs(sin(i*1.7)),.003)
  for(let i=0;i<3;i++)for(let q=0;q<2;q++){const d=ell(g,0xd8d0bc,.28+i*.22,1.15-q*.24,.52,.075,.03,.075,drum);d.rotation.x=PI/2}
  for(let i=0;i<6;i++)block(g,0x1d2420,-.5+i*.2,.45,.505,.06,.13,.01);for(const s of [-1,1])for(let i=0;i<5;i++){const m=bar(g,0x8b9296,.35+s*.16,1.9+i*.55,-.1,.03,.29);const q=bar(g,0xb5532a,.35,1.9+i*.55,-.1,.02,.2);q.rotation.z=i%2?.9:-.9}
  bar(g,0xd23b2a,.35,4.55,-.1,.025,.32);ell(g,0xff5a3a,.35,4.95,-.1,.09);const d=ell(g,0xc9cfcf,-.3,2.1,-.05,.52,.14,.52);d.rotation.set(.95,0,.35);ell(g,0x3a3f44,-.26,2.22,.24,.06)
  cable(g,0x1d2226,[[.9,.3,.3],[1.3,.05,.6],[1.7,.03,.2]],.05)
 })
 make(.2,g=>{block(g,0x8b8674,0,.15,0,.42,.15,.42);bar(g,0xc99b32,0,2,0,.08,1.9);for(let i=0;i<4;i++)bar(g,0x26292c,0,.5+i*.35,0,.085,.08);pad(g,0x3a3f44,0,3.9,.1,.75,.09,.12);for(const x of [-.5,0,.5]){pad(g,0x4b565e,x,3.9,.28,.21,.2,.14);pad(g,0xfff0b8,x,3.88,.42,.16,.15,.02)}cable(g,0x1d2226,[[.1,3.7,0],[.25,2.4,.05],[.08,.3,.1]],.025)})
 return out
}
// ---------------------------------------------------------------- mercadorias
// id é o mesmo item da mochila: w fio, p peça comum, k kit.
export const GOODS=[['w0',5],['w1',9],['w2',16],['k0',10],['p0',14],['p2',20],['p3',14],['p4',14],['p5',14]]
// ---------------------------------------------------------------- falas
// Cada fala é um texto. options abre escolhas; give e set mudam a partida (ver brasa.js).
export function script(who,s,serial){
 if(who==='tonho')return {
  lines:s.tonho?['Voltou inteiro! Isso já é raro por aqui.']:['Calma, calma. Se fosse máquina, a raposa já teria rosnado.','Seu Tonho, sucata fina e quase sem ferrugem. Aqui o dinheiro é peça: me traga sucata das máquinas que você derrubar.'],
  set:'tonho',options:[['Ver mercadorias','shop'],['Ouviu alguma coisa da estrada?','rumor'],['Até mais','bye']],
  rumor:s.radio?['Dizem que tem um médico na fronteira que troca braço por aço. Não cobra em sucata.','Meu conselho? Pergunte o preço antes de deitar na maca.']:['Passou um viajante por aqui, sozinho, indo para o oeste. Trocou fio novinho por comida.','Fio igualzinho ao daquela carcaça da rota 07. Quem emenda robô morto no meio do nada?']
 }
 if(!s.met)return {lines:['Não atira! Você é gente. E essa raposa tem mais juízo que nós dois.','Espera. Esse braço… Brasa, número '+serial+'. Deixa eu ver o chip.','Essa gravação é de fábrica. Só existiu um lugar que marcava assim: o complexo do Vale do Silício, onde a IA nasceu.','E tem mais. Há onze noites, às 3h07, meu rádio desligado ligou sozinho. Na mesma hora, máquinas acordaram na costa, no deserto e no norte.','Não foi defeito. Alguma coisa chamou todas de uma vez. O rádio grande do pátio gravou o chamado, mas um guindaste tomou conta de lá.','A passagem está fechada com pneu e madeira encharcada. Só com fogo não pega. Leve o meu injetor: primeiro o óleo, depois a chama.'],set:'met',give:'oil'}
 if(s.told)return {lines:['A clínica fica depois do portão oeste. Se encontrar quem mandou a segunda mensagem, diga que a Jade ainda escuta.'],options:[['Conte de novo o que você sabe','again'],['Até mais','bye']],again:['O chip do seu braço saiu do Vale do Silício, do mesmo complexo da IA.','Às 3h07, um sinal do oeste acordou as máquinas. Depois dele, uma pessoa respondeu e foi atrás.']}
 if(s.radio)return {lines:['Você conseguiu a gravação? Toca de novo… aí. São duas vozes diferentes.','A primeira não é voz, é comando. Veio do oeste, e as máquinas obedeceram.','A segunda é de gente. Alguém ouviu antes de nós e foi atrás do sinal. Passou pela clínica da fronteira.','Se essa pessoa chegou perto da origem, ela sabe por que o seu chip ainda funciona. Vá para o oeste.'],set:'told',coins:25}
 return {lines:[s.path?'A passagem abriu! O guindaste só sente o fogo quando está em cima do óleo queimando. Saia do círculo antes da garra cair.':'Óleo na barricada, depois fogo. De longe, por favor.'],options:[['O que você sabe do chip?','again'],['Até mais','bye']],again:['É do Vale do Silício, do complexo onde a IA nasceu. E tudo voltou a ligar na mesma noite, às 3h07.','A resposta está gravada no rádio grande, no fundo do pátio.']}
}

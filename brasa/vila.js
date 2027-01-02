// Vila do Farol: modelos, imagens dos personagens, objetos do lugar e desenho da guerra.
// Os combatentes são modelos 3D fotografados em 8 direções; em jogo só se desenham imagens.
import * as T from './three.module.min.js'
import {parts,builders} from './inimigos.js?v=prologo'
import {person} from './gente.js?v=prologo'
import {legs} from './rotina.js?v=prologo'
import {modules} from './encaixes.js?v=prologo'
import {water,frost,blaze,smoke,cluster,flake} from './efeitos.js?v=prologo'
import {FAROL,WALL,TURRETS,BELL,MOBS} from './guerra.js?v=vila'
const {sin,cos,PI,min,max,abs,hypot,atan2,floor,round}=Math
const drum=new T.CylinderGeometry(1,1,2,20),cone=new T.CylinderGeometry(.5,1,2,20),point=new T.ConeGeometry(1,2,20),roof=new T.CylinderGeometry(.08,1,2,4),tor=new T.TorusGeometry(1,.3,10,22)
const SKIN=[0xffbd87,0xa9683f,0x6f4128,0xe3a477,0xd99a6a]
// Aparência de cada jogador simulado. mod é a peça que ele usa; arm liga o braço de fogo.
const LOOK={
 'Kaue_07':{skin:1,cloth:0x3c3f58,pants:0x24283a,hair:0x1d1518,style:'moicano',tone:0xe8582a,arm:true,mod:['flash']},
 'LiaFaísca':{skin:0,cloth:0x6a3fa0,pants:0x2d2547,hair:0xf2c24a,style:'rabo',tone:0xb98aff,mod:['coil']},
 'Tuca':{skin:2,cloth:0x1f7f9a,pants:0x24405a,hair:0x14100f,style:'black',tone:0x3fb6f2,mod:['pump']},
 'NinaGelo':{skin:0,cloth:0xe3eef2,pants:0x5c86a0,hair:0xbfe9f5,style:'chanel',tone:0x8fe9ff,mod:['cold']},
 'Bigorna':{skin:3,cloth:0x6d3a24,pants:0x3a3230,hair:0xa8482a,style:'barba',tone:0xffa94a,mod:['armor'],big:1.14},
 'Dudu_BR':{skin:4,cloth:0x2f8f4e,pants:0x2a4a7a,hair:0x3a2418,style:'bone',tone:0xffd24a,arm:true,mod:[]},
 'Rô Mecânica':{skin:1,cloth:0xc8562a,pants:0x3d4a52,hair:0x5a1f2e,style:'lenco',tone:0x52ffda,mod:['piston'],tool:true},
 'SrParafuso':{skin:3,cloth:0x59645c,pants:0x4a4438,hair:0xe8e2d4,style:'careca',tone:0xffc63c,mod:['oil'],tool:true}}
function fighter(kit,k,name,brasa){
 const L=LOOK[name],{ell,group}=kit,{pad,cable}=k,holder=new T.Group(),c=new T.Color(L.hair),light=c.clone().offsetHSL(0,.02,.09).getHex(),skin=SKIN[L.skin]
 const n=person(kit,k,holder,{skin,cloth:L.cloth,sleeve:L.cloth,pants:L.pants,belt:0x54301c,boot:0x3a2a2a,glove:0x2f3a42,iris:0x5f83a8,brow:L.hair,blush:0xe0785a,nose:new T.Color(skin).multiplyScalar(.86).getHex()})
 n.id=name;n.hips=null;const hips=legs(n),h=n.head,b=n.chest
 ell(b,L.tone,0,.43,0,.5,.13,.45);ell(b,0xffc63c,0,.32,.42,.07,.07,.03)
 // Cabelos
 if(L.style!=='careca')ell(h,L.hair,0,.16,-.16,.76,.7,.68)
 if(L.style==='moicano')for(let i=0;i<7;i++){const a=-.5+i*.42;ell(h,i%2?L.tone:L.hair,0,.35+.62*cos(a-.5),.05-.75*sin(a-.5),.12,.3,.2).rotation.x=-(a-.5)}
 if(L.style==='rabo'){for(let i=-2;i<=2;i++)ell(h,i%2?light:L.hair,i*.2,.44+(2-abs(i))*.05,.48-abs(i)*.06,.17,.16,.14);for(const s of [-1,1]){ell(h,L.tone,s*.66,.42,-.3,.14,.1,.14);ell(h,L.hair,s*.9,.18,-.38,.2,.42,.2).rotation.z=s*.5;ell(h,light,s*1.02,-.1,-.4,.13,.24,.13)}}
 if(L.style==='black')for(let i=0;i<34;i++){const a=i*2.4,y=-.05+.95*((i*.618)%1),r=.82*cos((y-.1)*.9);ell(h,i%3?L.hair:0x2c211f,cos(a)*r,.12+y*.95,-.16+sin(a)*r*.82,.22)}
 if(L.style==='chanel'){for(const s of [-1,1]){ell(h,L.hair,s*.62,-.12,-.04,.19,.46,.34);ell(h,light,s*.6,.1,.3,.13,.3,.13)}for(let i=-2;i<=2;i++)ell(h,i%2?light:L.hair,i*.21,.38,.54-abs(i)*.06,.14,.2,.1)}
 if(L.style==='barba'){for(let i=-1;i<=1;i++)ell(h,L.hair,i*.26,.55,.36,.2,.2,.2);ell(h,L.hair,0,-.5,.42,.42,.28,.3);ell(h,light,0,-.72,.42,.24,.2,.2);for(const s of [-1,1]){ell(h,L.hair,s*.55,-.3,.3,.16,.3,.22);ell(h,light,s*.17,-.34,.67,.17,.07,.07)}}
 if(L.style==='bone'){ell(h,0x2f8f4e,0,.42,-.06,.77,.42,.73);ell(h,0xffd24a,0,.32,.62,.46,.05,.34).rotation.x=.18;ell(h,0xffd24a,0,.62,.5,.16,.12,.08);ell(h,0xffd24a,0,.84,-.06,.07)}
 if(L.style==='lenco'){ell(h,0x52b8a0,0,.44,-.04,.79,.36,.74);ell(h,0x2f8f80,0,.3,-.02,.8,.07,.75);ell(h,0x52b8a0,.3,.3,-.78,.22,.12,.12).rotation.z=.5;ell(h,L.hair,-.5,.24,.46,.18,.2,.14)}
 if(L.style==='careca'){for(const s of [-1,1])ell(h,L.hair,s*.66,.02,-.16,.14,.28,.3);ell(h,skin,0,.1,-.12,.71,.68,.66);for(const s of [-1,1])ell(h,0xffc63c,s*.271,-.105,.71,.155,.155,.06,tor).rotation.y=s*.39;ell(h,L.hair,0,-.34,.67,.26,.07,.07)}
 // Peças de verdade do jogo, nas juntas dele
 const own=modules(kit,{face:h,chest:b,hands:n.arms.map(a=>({elbow:a.fore})),feet:hips})
 for(const key in own)for(const o of own[key])o.visible=L.mod.includes(key)
 if(L.arm)brasa(n.arms[0].arm,n.arms[0].fore)
 if(L.tool){const w=group(n.arms[1].fore,.03,-.3,.1);w.rotation.x=1.2;pad(w,0x9fb0b8,0,.26,0,.05,.34,.035);ell(w,0xb8c6cc,0,.64,0,.14,.14,.18,tor)}
 if(L.mod.includes('armor')){const s=group(n.arms[0].fore,-.12,-.16,.16);pad(s,0x4b5a66,0,0,.1,.42,.56,.08);pad(s,L.tone,0,0,.19,.28,.07,.03);pad(s,L.tone,0,0,.19,.06,.4,.03);ell(s,0xffd24a,0,0,.22,.1,.1,.05)}
 holder.scale.setScalar(L.big||1)
 return {root:holder,pose(f){
  const walk=f<4,s=walk?sin(f*PI/2+.4):0,q=walk?cos(f*PI/2+.4):0
  n.chest.position.y=1+(walk?.05*abs(s):0);n.chest.rotation.set(walk?.1:.04,walk?.1*s:0,0);h.rotation.set(-.3,0,walk?.03*s:0)
  hips.forEach((l,i)=>{const d=i?1:-1;l.hip.rotation.x=walk?d*s*.75:0;l.knee.rotation.x=walk?max(0,-d*q)*.9:0;l.hip.rotation.z=walk?0:d*.1})
  n.arms.forEach(({arm,fore},i)=>{const d=i?1:-1;arm.rotation.set(walk?-d*s*.7:-.15,0,d*.24);fore.rotation.x=walk?-.5:-.4})
  if(f===4){const a=L.arm||L.mod.includes('armor')?0:1;n.arms[a].arm.rotation.set(-1.35,0,(a?1:-1)*.12);n.arms[a].fore.rotation.x=-.1;if(L.mod.includes('cold')){n.arms[0].arm.rotation.set(-1.2,0,-.3);n.arms[1].arm.rotation.set(-1.2,0,.3)}}
 },half:1.95*(L.big||1),mid:1.45*(L.big||1)}
}
// Máquinas: as mesmas do jogo. As aliadas trocam as cores e têm olhos azuis.
const CALMER=new Map([[0xc99b32,0x3fa79a],[0xa87c28,0x2b7f78],[0x8d4a2a,0xd8e4e2],[0x5e3322,0xa9bac4],[0x7d5434,0x2f7f9a],[0xa8452a,0xe9dcc0],[0xc8323c,0x2f8fd0],[0x555c62,0xd8dfe0],[0x59626a,0xe3eaea],[0x7c868c,0xf2f5f5],[0x6b6f72,0x8fa3ad]])
function machine(kit,type,ally){
 const swap=c=>ally?CALMER.get(c)??c:c,mine=ally?{...kit,ell:(p,c,...a)=>kit.ell(p,swap(c),...a),block:(p,c,...a)=>kit.block(p,swap(c),...a),band:(p,c,...a)=>kit.band(p,swap(c),...a)}:kit
 const tools=parts(mine);if(ally){const eye=tools.eye;tools.eye=(p,c,...a)=>eye(p,0x49d8ff,...a)}
 const root=new T.Group(),pivot=kit.group(root),run=builders[type](pivot,tools),e={moving:1,state:'idle',timer:.5,home:{x:0,z:0},wet:0,far:2.6,zz:2.4}
 if(ally){const {pad,cable}=tools,y={guarda:2.9,regador:2.35,ima:2.35}[type];kit.ell(pivot,0xe72f29,0,y-.5,type==='ima'?-.1:0,.42,.09,.42);cable(pivot,0xe72f29,[[-.3,y-.5,-.25],[-.5,y-.6,-.6],[-.45,y-.85,-.85]],.07)}
 const H={aranha:[1.25,.65],empilhadeira:[1.6,1],regador:[1.6,1.1],rolo:[1.75,1],guindaste:[3.3,2.4],guarda:[2,1.45],ima:[1.65,1.35]}[type]
 return {root,pose(f){e.moving=f<4?1:0;e.state=f<4?'idle':type==='guindaste'?'slam':type==='regador'||type==='guarda'?'aim':'idle';const n=type==='guindaste'?24:4;for(let i=0;i<n;i++)run(e,f*.35+.1+i*.02);if(f===4)pivot.position.z=type==='aranha'?.3:0;else pivot.position.z=0},half:H[0],mid:H[1]}
}
const CELL=132,ROWS=5
// Folhas de imagens: preenchidas aos poucos, as que faltam usam a mais próxima.
export function album({kit,bake,shoot,drop,brasa}){
 const k=parts(kit),make={},sheets={},jobs=[]
 for(const n in LOOK)make[n]=()=>fighter(kit,k,n,brasa)
 for(const t in MOBS)make[t]=()=>machine(kit,t)
 for(const t of ['guarda','ima'])make[t]=()=>machine(kit,t)
 for(const t of ['guarda','regador','ima'])make['+'+t]=()=>machine(kit,t,true)
 const cell=document.createElement('canvas');cell.width=cell.height=CELL
 const order=[0,4,2,1,3]
 for(const f of order)for(const id in make)for(const d of [0,2,6,1,7,4,3,5])jobs.push([id,f,d])
 const total=jobs.length,left={};for(const [id] of jobs)left[id]=(left[id]||0)+1
 const models={}
 return {sheets,get done(){return 1-jobs.length/total},
  work(n){
   while(n-->0&&jobs.length){
    const [id,f,d]=jobs.shift(),m=models[id]??=(()=>{const o=make[id]();bake(o.root);return o})()
    const s=sheets[id]??={cv:Object.assign(document.createElement('canvas'),{width:CELL*8,height:CELL*ROWS}),has:new Set(),half:m.half,mid:m.mid};s.c??=s.cv.getContext('2d')
    m.pose(f);m.root.rotation.y=d*PI/4;shoot(cell,m.root,m.half,m.mid,.803);drop(m.root)
    s.c.clearRect(d*CELL,f*CELL,CELL,CELL);s.c.drawImage(cell,d*CELL,f*CELL);s.has.add(f*8+d);if(!--left[id])delete models[id]
   }
  },
  draw(c,id,x,y,S,dir,frame,alpha=1){
   const s=sheets[id];if(!s)return false
   let d=((round(dir/(PI/4))%8)+8)%8,f=frame
   if(!s.has.has(f*8+d)){f=s.has.has(d)?0:f;if(!s.has.has(f*8+d)){let b=-1;for(let i=1;i<8&&b<0;i++)for(const q of [(d+i)%8,(d+8-i)%8])if(s.has.has(q)){b=q;break}if(b<0)return false;d=b;f=0}}
   const w=s.half*2*S;c.globalAlpha=alpha;c.drawImage(s.cv,d*CELL,f*CELL,CELL,CELL,x-w/2,y-s.mid*.694*S-w/2,w,w);c.globalAlpha=1;return true
  }}
}
// ---------------------------------------------------------------- objetos da vila
export function townProps(kit){
 const k=parts(kit),{ell,block,group}=kit,{pad,cable,rivets}=k,out={}
 const make=(name,yaw,draw)=>{const o=new T.Group(),g=group(o);g.rotation.y=yaw;draw(g);out[name]=o}
 const bar=(g,c,x,y,z,r,l,ax)=>{const m=ell(g,c,x,y,z,r,l,r,drum);if(ax==='x')m.rotation.z=PI/2;if(ax==='z')m.rotation.x=PI/2;return m}
 const window_=(g,x,y,z,s=1)=>{pad(g,0x4b2f1c,x,y,z,.25*s,.3*s,.05);pad(g,0xffd97a,x,y,z+.035,.19*s,.24*s,.03);block(g,0x4b2f1c,x,y,z+.07,.2*s,.02,.01);block(g,0x4b2f1c,x,y,z+.07,.02,.25*s,.01)}
 const house=(name,yaw,wall,wall2,tile,tile2,extra)=>make(name,yaw,g=>{
  block(g,0x6b645a,0,.12,0,1.62,.14,1.22);block(g,wall,0,1,0,1.5,.85,1.1)
  for(let i=-5;i<=5;i++)block(g,i%2?wall2:wall,i*.27,1,1.11,.125,.82,.02);for(const x of [-1.5,1.5])for(const z of [-1.1,1.1])block(g,0x4b2f1c,x,1,z,.08,.9,.08)
  for(const s of [-1,1])for(let r=0;r<5;r++)for(let i=-5;i<=5;i++){const m=pad(g,(i+r)%3?tile:tile2,i*.3+(r%2)*.14,1.9+r*.19,s*(1.18-r*.26),.16,.045,.18);m.rotation.x=s*.62}
  bar(g,tile2,0,2.86,0,.1,1.65,'x');for(const x of [-1.5,1.5]){const m=ell(g,wall2,x,2.2,0,.04,.62,.8,roof);m.rotation.y=PI/4}
  pad(g,0x5a3a22,-.55,.72,1.14,.3,.56,.05);ell(g,0xffc63c,-.35,.7,1.2,.04);pad(g,0x8a5730,-.55,.12,1.45,.42,.07,.22);window_(g,.55,1.1,1.14);extra?.(g)
 })
 house('casaA',.35,0xd9b98a,0xc9a472,0xa8452a,0x8d3a22,g=>{bar(g,0x8a8377,.95,2.9,-.4,.16,.45);bar(g,0x5b564e,.95,3.36,-.4,.2,.05);pad(g,0x7c5a38,.55,.62,1.24,.34,.1,.12);for(let i=0;i<6;i++)ell(g,i%2?0xe85a7a:0x5c8a3c,.3+i*.1,.76,1.26,.07)})
 house('casaB',-.4,0x6fa0a0,0x5c8c8e,0x3f5564,0x2f4252,g=>{bar(g,0x3a3f44,1.2,2.5,-.5,.03,.8);for(let i=0;i<3;i++)bar(g,0xa9b0b2,1.2,2.7+i*.2,-.5,.015,.3-.07*i,'x');for(let i=0;i<5;i++)ell(g,0xffd97a,-1.3+i*.65,1.78-.1*sin(i*PI/4),1.28,.06)})
 house('casaC',.15,0xb07a5a,0x9a684a,0x5f7a3c,0x4d6630,g=>{const m=pad(g,0xe9dcc0,.55,1.75,1.5,.75,.04,.38);m.rotation.x=.3;for(const x of [-.15,1.25])bar(g,0x5a4029,x,.85,1.8,.04,.82);for(let i=0;i<3;i++){bar(g,0xa27c50,.2+i*.36,.3,1.65,.15,.28);ell(g,[0xd9793a,0x7fae4a,0xc8323c][i],.2+i*.36,.62,1.65,.14,.1,.14)}})
 const light=on=>g=>{
  bar(g,0x6b645a,0,.2,0,1.5,.22);bar(g,0x857c6e,0,.5,0,1.28,.12)
  for(let i=0;i<8;i++){const r=1.06-i*.062;ell(g,i%2?0xb64a36:0xe9dcc0,0,.95+i*.55,0,r,.29,r,drum);ell(g,i%2?0x8d3a22:0xc9bda0,0,1.22+i*.55,0,r+.015,.025,r+.015,drum)}
  pad(g,0x4b2f1c,0,.85,1.05,.3,.5,.12);pad(g,0x7c5a38,0,.85,1.12,.24,.43,.08);for(const [y,a] of [[2.1,.3],[3.4,-.4]]){const q=group(g);q.rotation.y=a;window_(q,0,y,1-y*.1,.6)}
  bar(g,0x3a3f44,0,5.35,0,.95,.08);for(let i=0;i<14;i++){const a=i*PI/7;bar(g,0x2b3036,cos(a)*.88,5.65,sin(a)*.88,.025,.26)}ell(g,0x2b3036,0,5.9,0,.9,.9,.12,tor).rotation.x=PI/2
  bar(g,on?0xfff2b8:0x2a3238,0,5.95,0,.48,.45);for(let i=0;i<8;i++){const a=i*PI/4;bar(g,0x3a3f44,cos(a)*.5,5.95,sin(a)*.5,.03,.47)}
  ell(g,on?0xffe27a:0x1d2428,0,5.95,0,.3,.34,.3);ell(g,0xa33a26,0,6.65,0,.68,.34,.68,point);ell(g,0xffc63c,0,7.05,0,.1)
 }
 make('farol',.2,light(true));make('farolApagado',.2,light(false))
 make('muro',0,g=>{ // segmento de muralha visto de frente, feito de sucata
  for(let i=0;i<5;i++){const c=[0x6b6f72,0x7b5a44,0x59656c,0x8d6a44,0x5f6a5c][i],z=-1.35+i*.68;block(g,c,0,1.02,z,.62,1+.13*sin(i*2.3),.35);block(g,0x8d6a44,0,2.06+.13*sin(i*2.3),z,.56,.05,.3);rivets(g,[[.5,2.14+.13*sin(i*2.3),z-.2],[-.5,2.14+.13*sin(i*2.3),z+.2],[.3,1.5,z+.36],[-.3,1.5,z+.36]]);if(i%2){const m=block(g,0xc99b32,.64,1.05,z,.02,.1,.3);m.rotation.x=.5}}
  for(const z of [-1.7,0,1.7]){bar(g,0x3a3f44,0,1.25,z,.13,1.3);ell(g,0x8a8377,0,2.55,z,.17)}bar(g,0x3a3f44,.1,1.75,0,.06,1.75,'z');for(let i=0;i<9;i++){const m=ell(g,0x9aa4a8,-.55,2.38,-1.6+i*.4,.05,.26,.05,point);m.rotation.set(.2*sin(i*3),0,.35)}
 })
 const turret=ok=>g=>{
  bar(g,0x5b564e,0,.16,0,.86,.17);bar(g,0x857c6e,0,.4,0,.68,.14);for(let i=0;i<9;i++){const a=i*.7;pad(g,i%2?0xa08a6a:0x8a7556,cos(a)*.84,.3,sin(a)*.84,.25,.13,.18).rotation.y=-a}
  bar(g,0x3b454c,0,.95,0,.3,.45)
  if(ok){const h=group(g,0,1.55,0);h.rotation.y=-PI/2;pad(h,0x3f7f8a,0,0,0,.44,.33,.46);pad(h,0xe9dcc0,0,.33,-.05,.3,.06,.32);for(const s of [-1,1]){pad(h,0x2c5f68,s*.46,0,-.05,.1,.25,.34);for(const y of [-.08,.12]){const b=bar(h,0x2b3036,s*.18,y,.78,.055,.44,'z');bar(h,0x8a9297,s*.18,y,1.18,.075,.06,'z')}}ell(h,0x49d8ff,0,.06,.47,.1,.1,.05);bar(h,0xa9b0b2,.25,.65,-.2,.02,.35);ell(h,0xff5a3a,.25,1,-.2,.06)}
  else{const h=group(g,.25,1.1,.15);h.rotation.set(.7,-.9,.55);pad(h,0x4a4f50,0,0,0,.44,.33,.46);pad(h,0x6b3a24,.1,.2,.2,.2,.18,.2);const b=bar(h,0x2b3036,.18,.1,.7,.055,.4,'z');b.rotation.x=1.2;cable(g,0xb5432c,[[0,1.3,.2],[.4,1.6,.4],[.7,.9,.6]],.035);cable(g,0x2f7077,[[-.1,1.3,.1],[-.5,1.5,.4],[-.6,.8,.7]],.035);pad(g,0x3f7f8a,-.8,.12,.8,.3,.06,.24).rotation.y=.5}
 }
 make('torreta',0,turret(true));make('torretaQuebrada',0,turret(false))
 make('portao',0,g=>{for(const s of [-1,1]){bar(g,0x5b564e,0,1.5,s*3.1,.52,1.55);ell(g,0xffd36a,0,3.2,s*3.1,.2,.24,.2);bar(g,0x3a3f44,0,3.02,s*3.1,.24,.05)}for(let i=0;i<8;i++){const z=-2.6+i*.743;block(g,i%2?0x7c5a38:0x8d6a44,0,1.15,z,.42,1.05+.06*sin(i*3),.34)}for(const y of [.5,1.7])block(g,0xc99b32,0,y+.72,0,.46,.05,2.85);for(const s of [-1,1]){const m=block(g,0x3a4047,.17,1.1,s*1.45,.04,.09,1.5);m.rotation.x=s*.42}ell(g,0xc99b32,.24,1.1,0,.07,.3,.3,tor).rotation.y=PI/2})
 make('portaoQuebrado',0,g=>{for(const s of [-1,1]){bar(g,0x5b564e,0,s>0?1.5:1.1,s*3.1,.32,s>0?1.55:1.1);if(s>0)ell(g,0x3a3f44,0,3.2,s*3.1,.2,.24,.2)}for(let i=0;i<7;i++){const m=block(g,i%2?0x7c5a38:0x6b4b2e,-.5+.35*sin(i*4),.16+.1*(i%3),-2.5+i*.83,.13,.5+.25*sin(i),.28);m.rotation.set(1.2+.5*sin(i*2),i,.4*cos(i*3))}const m=block(g,0x3a4047,.5,.3,1,.05,.1,1.4);m.rotation.set(.2,.6,.1)})
 make('sino',.3,g=>{for(const s of [-1,1]){const m=bar(g,0x5a4029,s*.75,1.05,0,.1,1.1);m.rotation.z=s*-.13}bar(g,0x6b4b2e,0,2.1,0,.1,.95,'x');ell(g,0xd9a32f,0,1.55,0,.36,.3,.36,cone);ell(g,0xe8bb4a,0,1.27,0,.42,.05,.42,drum);ell(g,0xd9a32f,0,1.85,0,.2,.12,.2);ell(g,0x3a3f44,0,1.16,0,.09);cable(g,0xe9dcc0,[[0,1.1,0],[.1,.8,.1],[.05,.5,.15]],.025);for(const x of [-.9,.9])pad(g,0x857c6e,x,.1,0,.28,.12,.28)})
 make('sinalizador',0,g=>{bar(g,0x2b2428,0,.2,0,.72,.2);for(let i=0;i<5;i++){const a=i*1.257,m=ell(g,0x3a2f34,cos(a)*.5,.75,sin(a)*.5,.1,.7,.1,point);m.rotation.set(sin(a)*-.35,0,cos(a)*.35)}bar(g,0x4a2f34,0,1.2,0,.2,.9);ell(g,0xff4128,0,2.2,0,.34,.5,.34);for(let i=0;i<4;i++){const a=i*1.57;cable(g,0xb5432c,[[cos(a)*.15,1.9,sin(a)*.15],[cos(a)*.6,1.3,sin(a)*.6],[cos(a)*1.1,.06,sin(a)*1.1]],.05)}ell(g,0xff8a5a,0,1.5,0,.3,.3,.07,tor).rotation.x=PI/2})
 make('luz',0,g=>{bar(g,0x4b3a2c,0,1.3,0,.07,1.3);bar(g,0x4b3a2c,.25,2.5,0,.05,.3,'x');bar(g,0x2b3036,.5,2.35,0,.15,.04);ell(g,0xffd36a,.5,2.18,0,.13,.17,.13);bar(g,0x2b3036,.5,1.99,0,.13,.03);pad(g,0x857c6e,0,.08,0,.2,.1,.2)})
 make('feira',.25,g=>{block(g,0x6b4b2e,0,.45,0,1.3,.42,.45);block(g,0xa27c50,0,.92,0,1.42,.05,.55);for(const x of [-1.3,1.3])bar(g,0x5a4029,x,1.2,.4,.05,1.2);for(let i=0;i<7;i++){const m=pad(g,i%2?0xe9dcc0:0x2f8f80,(i-3)*.42,2.35,.15,.21,.05,.75);m.rotation.x=.3}for(let i=0;i<14;i++)ell(g,[0xc8323c,0xd9793a,0x7fae4a,0xe2b04a][i%4],-1.1+(i%7)*.36,1.05+.07*(i>6),-.12+(i>6?.24:0),.13)})
 return out
}
// Onde cada coisa fica. r é a colisão; casas e muralha já barram por outros meios quando r=0.
export function townLayout(){
 const a=[{x:FAROL.x,z:FAROL.z,w:3.4,art:'farol',r:0},{x:WALL.x,z:0,w:1.1,art:'portao',r:0},{x:BELL.x,z:BELL.z,w:2.2,art:'sino',r:.6}]
 for(const t of TURRETS)a.push({x:t.x,z:t.z,w:2.3,art:'torreta',r:0})
 for(let z=-29;z<=30;z+=3.4)if(abs(z)>3.6)a.push({x:WALL.x,z,w:.9,art:'muro',r:0})
 for(const [art,x,z] of [['casaA',-413,-13],['casaB',-419,-17],['casaC',-425.5,-21],['casaB',-412.5,15],['casaC',-418.5,19],['casaA',-426,22],['casaA',-412,-23],['casaC',-413,26]])a.push({x,z,w:4.5,art,r:1.45})
 a.push({x:-415,z:9.2,w:3.2,art:'feira',r:.95});for(const [x,z] of [[-416,-6],[-424,-9],[-424,10],[-433,-4.5],[-433,4.5],[-433,-14],[-433,14]])a.push({x,z,w:1.5,art:'luz',r:.2})
 return a
}
export function townFloor(c,i,j,n,h){
 const u=n/12,v=h/12,X=x=>(x-i*12)*u,Z=z=>(z-j*12)*v,o=(x,z,r)=>c.ellipse(X(x),Z(z),r*u,r*v,0,0,7)
 const g=c.createLinearGradient(0,0,n,h);g.addColorStop(0,'rgba(96,78,54,.34)');g.addColorStop(1,'rgba(72,70,58,.34)');c.fillStyle=g;c.fillRect(0,0,n,h)
 // Terra queimada fora da muralha
 const out=c.createLinearGradient(X(-446),0,X(-438),0);out.addColorStop(0,'rgba(38,24,18,.55)');out.addColorStop(1,'rgba(38,24,18,0)');c.fillStyle=out;c.fillRect(0,0,n,h)
 let s=abs(i*31+j*71)+7;const rnd=()=>(s=s*16807%2147483647)/2147483647;for(let q=0;q<9;q++)rnd()
 if((i+1)*12<-440)for(let q=0;q<5;q++){const x=rnd()*n,y=rnd()*h,r=30+rnd()*70,k=c.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,'rgba(12,8,7,.8)');k.addColorStop(.7,'rgba(40,24,16,.45)');k.addColorStop(1,'rgba(40,24,16,0)');c.fillStyle=k;c.fillRect(x-r,y-r,r*2,r*2)}
 // Praça do farol: anéis de pedra
 for(const [r,a] of [[7.2,.3],[5.4,.28],[3.6,.26]]){c.fillStyle=`rgba(190,166,126,${a*.55})`;c.beginPath();o(FAROL.x,FAROL.z,r);c.fill();c.strokeStyle='rgba(38,28,20,.5)';c.lineWidth=5;c.stroke();c.strokeStyle='rgba(236,212,166,.28)';c.lineWidth=2;c.stroke()}
 c.strokeStyle='rgba(38,28,20,.38)';c.lineWidth=3;for(let q=0;q<24;q++){const a=q*PI/12;c.beginPath();c.moveTo(X(FAROL.x+cos(a)*3.6),Z(sin(a)*3.6));c.lineTo(X(FAROL.x+cos(a)*7.2),Z(sin(a)*7.2));c.stroke()}
 // Rua do portão
 const y=Z(0);if(y>-200&&y<h+200&&i*12<-424){c.fillStyle='rgba(176,148,104,.2)';c.fillRect(0,y-v*2,min(n,X(-427)),v*4);c.strokeStyle='rgba(36,26,18,.4)';c.lineWidth=3;for(const q of [-2,2]){c.beginPath();c.moveTo(0,y+q*v);c.lineTo(min(n,X(-427)),y+q*v);c.stroke()}}
}
export function townMap(c,war,p){
 const mx=x=>150+(x+443)*3.9,mz=z=>189+z*3.9
 c.fillStyle='#4a4234';c.fillRect(mx(-478),mz(-30),70*3.9,60*3.9);c.fillStyle='#3a2018';c.fillRect(mx(-478),mz(-30),38*3.9,60*3.9)
 c.strokeStyle='#b8a888';c.lineWidth=4;c.beginPath();c.moveTo(mx(WALL.x),mz(-30));c.lineTo(mx(WALL.x),mz(-3));c.moveTo(mx(WALL.x),mz(3));c.lineTo(mx(WALL.x),mz(30));c.stroke()
 const dot=(o,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(mx(o.x),mz(o.z),r,0,7);c.fill()}
 for(const t of war.turrets)dot(t,6,t.hp>0?'#6fd8e0':'#7a4a42');dot(FAROL,9,war.core>0?'#ffe27a':'#4a4a4a')
 for(const f of war.foes)dot(f,f.type==='guindaste'?7:3.5,'#ff5a42');for(const b of war.team)dot(b,3.5,b.corrupt?'#ff8a5a':b.ally?'#49d8ff':'#8fe0a0')
 c.font='bold 13px Brasa,system-ui';c.textAlign='center';c.fillStyle='#fff8dc';c.fillText('Vila do Farol',150,40);c.fillText('Portão',mx(WALL.x)-26,mz(0)+4)
 dot(p,7,'#ff5522');c.strokeStyle='#fff';c.lineWidth=3;c.stroke()
}
// ---------------------------------------------------------------- desenho da batalha
const COLOR={fogo:'#ff8a3a',raio:'#c79bff',agua:'#55c8ff',gelo:'#bff2ff',escudo:'#ffb45a',conserto:'#70ffb0',ima:'#ff8d98'}
const jets={}
// Jatos prontos: seis quadros de cada elemento, girados na hora.
function jetArt(kind){
 return jets[kind]??=Array.from({length:6},(_,i)=>{
  const cv=document.createElement('canvas');cv.width=280;cv.height=120;const c=cv.getContext('2d'),t=i*.13+1
  if(kind==='agua')water(c,16,52,236,4,46,t,.3);else if(kind==='gelo')frost(c,16,60,236,0,46,t,.4)
  else{c.translate(14,60);c.rotate(PI/2);blaze(c,0,0,98,t,i,1.55,.5)}
  return cv
 })
}
export function battlefield(war,pics,mark){
 const puffs=[],shots=[]
 const fx=(kind,a,b)=>{
  if(kind==='tiro')shots.push({x:a.x,z:a.z,tx:b.x,tz:b.z,t:0})
  else puffs.push({kind,x:b&&kind==='pancada'?b.x:a.x,z:b&&kind==='pancada'?b.z:a.z,t:0,life:{morte:.7,gelo:.5,pancada:.8,quebra:2,portao:2.5,vitoria:3,derrota:3,farol:.5,torre:.8,queda:.6}[kind]||.6,big:a.type==='guindaste'})
  if(puffs.length>50)puffs.shift()
 }
 const idOf=b=>b.ally?(b.corrupt?'':'+')+b.kind:b.name
 // front=false: atrás do viajante (canvas do chão). front=true: na frente (canvas de efeitos).
 function actors(c,back,screen,S,t,p,front,W,H,glow){
  const list=[...war.team,...war.foes].filter(o=>(o.z>p.z+.05)===front).sort((a,b)=>a.z-b.z)
  for(const o of list){
   const [x,y]=screen({x:o.x,z:o.z});if(x<-90||x>W+90||y<-60||y>H+150)continue
   const foe=!!o.k,r=foe?o.k.r:.6,id=foe?o.type:idOf(o)
   glow(back,x+S*.05,y,S*r*1.35,S*r*.62,'#14100ecc')
   if(!foe&&!o.ally&&!o.down){back.strokeStyle=COLOR[o.role]+'88';back.lineWidth=max(1,S*.05);back.beginPath();back.ellipse(x,y,S*.52,S*.33,0,0,7);back.stroke()}
   if(o.down&&!foe){c.save();c.translate(x,y-S*.25);c.rotate(-PI/2);if(!pics.draw(c,id,0,S*.9,S*.95,PI/2,0,.75))dot(c,0,0,S);c.restore();if(!o.corrupt){c.strokeStyle='#ffe27a';c.lineWidth=S*.09;c.beginPath();c.arc(x,y-S*1.2,S*.3,-PI/2,-PI/2+o.rise/4.5*2*PI);c.stroke()}continue}
   const shake=o.hit>0?S*.05*sin(t*70):0,act=foe?o.swing>0:o.act>0,fr=act?4:o.moving?floor(t*(foe?9:10)+(o.i||0)*1.7+(o.id||0))%4:1
   if(!pics.draw(c,id,x+shake,y,S*(o.size||1),o.dir,foe&&o.frozen>0?0:fr))dot(c,x,y,S,foe)
   if(foe){
    if(o.frozen>0)cluster(c,x,y,S,r*.9,1,o.id)
    else if(o.wet>0){c.fillStyle='#6fd0ff';for(let i=0;i<3;i++){const u=(t*1.5+i*.35+o.id*.2)%1;c.fillRect(x+(i-1)*r*S*.5,y-S*(1.3-u*1.2),S*.07,S*.16)}}
    if(o.lit>0)blaze(c,x,y-S*.3,S*.6,t,o.id%7,.8,.7)
    if(o.level||o.hp<o.max||o.type==='guindaste'){const w=S*(o.type==='guindaste'?2.4:1),h=max(12,y-S*o.size*({guindaste:4,aranha:1.35,rolo:2.1,empilhadeira:2.1,regador:2.3}[o.type]));c.fillStyle='#1a0e0ccc';c.fillRect(x-w/2,h,w,4);c.fillStyle=o.hit>0?'#fff3a8':'#ff6a4a';c.fillRect(x-w/2,h,w*o.hp/o.max,4)}
   }
  }
 }
 const dot=(c,x,y,S,foe)=>{c.fillStyle=foe?'#a8452a':'#5fa08a';c.beginPath();c.arc(x,y-S*.7,S*.5,0,7);c.fill()}
 // Ataques, torretas, impactos e nomes: sempre por cima.
 function over(c,screen,S,t,dt,W,H,glow){
  for(const b of war.team){
   if(b.down)continue
   const [x,y]=screen({x:b.x,y:1,z:b.z});if(x<-200||x>W+200||y<-150||y>H+200)continue
   if(b.act>0&&b.aim&&!b.fix&&!b.corrupt){
    const [a,d]=screen({x:b.aim.x,y:.7,z:b.aim.z}),ang=atan2(d-y,a-x),len=hypot(a-x,d-y)
    if(b.role==='fogo'||b.role==='agua'||b.role==='gelo'){const im=jetArt(b.role)[floor(t*14+b.i)%6];c.save();c.translate(x+cos(ang)*S*.35,y+sin(ang)*S*.25);c.rotate(ang);c.drawImage(im,-14*len/240,-S*.62,280*len/240,S*1.25);c.restore()}
    else if(b.role==='raio')bolt(c,x,y,a,d,S,t,b.i);else if(b.role==='ima'){c.strokeStyle='#ffb0b8aa';c.lineWidth=S*.05;for(let i=0;i<3;i++){const u=(t*1.6+i/3)%1;c.globalAlpha=1-u;c.beginPath();c.ellipse(x,y,S*(4.5-4*u),S*(3-2.6*u),0,0,7);c.stroke()}c.globalAlpha=1}
   }
   if(b.fix&&b.act>0){const [a,d]=screen({x:b.fix.x,y:1,z:b.fix.z});for(let i=0;i<5;i++){const u=(t*3+i*.2)%1,q=i*2.3+floor(t*3);c.globalAlpha=1-u;c.fillStyle=i%2?'#ffe9a0':'#8fffd0';c.fillRect(a+cos(q)*S*.9*u-2,d+sin(q)*S*.6*u+S*u*u*.6-2,S*.09,S*.09)}c.globalAlpha=1}
  }
  for(const f of war.foes)if(f.arc>0){const o=war.team.find(b=>b.role==='raio'&&b.act>0);if(o?.aim){const [x,y]=screen({x:o.aim.x,y:.7,z:o.aim.z}),[a,d]=screen({x:f.x,y:.7,z:f.z});bolt(c,x,y,a,d,S*.7,t,f.id)}}
  for(const o of war.turrets){
   const [x,y]=screen({x:o.x,y:1.6,z:o.z});if(x<-300||x>W+300||y<-200||y>H+200)continue
   if(o.hp<=0)smoke(c,x,y+S*.4,S*.8,t,o.i*.3,.9)
   else if(o.flash>0&&o.shot){const [a,d]=screen({x:o.shot.x,y:.8,z:o.shot.z}),q=atan2(d-y,a-x),mx=x+cos(q)*S*.9,my=y+sin(q)*S*.6;c.strokeStyle='#ffe9a0';c.lineWidth=S*.06;c.beginPath();c.moveTo(mx,my);c.lineTo(a,d);c.stroke();glow(c,mx,my,S*.5,S*.5,'#ffd25acc');glow(c,a,d,S*.4,S*.4,'#ffb84a99')}
   if(o.hp<260){const w=S*1.3;c.fillStyle='#101820cc';c.fillRect(x-w/2,y-S*1.15,w,5);c.fillStyle=o.hp>90?'#6fd8e0':'#ff8a5a';c.fillRect(x-w/2,y-S*1.15,w*o.hp/260,5)}
  }
  for(const o of war.beacons){const [x,y]=screen({x:o.x,y:2.1,z:o.z}),im=mark();if(im){const w=S*im.w;c.globalAlpha=o.hp>0?1:.55;c.drawImage(im.cv,x-w/2,y+S*(2.1*.694+.72*im.dz)-w*im.cv.height/im.cv.width,w,w*im.cv.height/im.cv.width);c.globalAlpha=1}if(o.hp>0){glow(c,x,y,S*(1.3+.25*sin(t*5)),S*(1.3+.25*sin(t*5)),'#ff3a2088');const w=S*1.5;c.fillStyle='#1a0e0ccc';c.fillRect(x-w/2,y-S*.9,w,5);c.fillStyle=o.hit>0?'#fff3a8':'#ff4a3a';c.fillRect(x-w/2,y-S*.9,w*o.hp/o.max,5)}else smoke(c,x,y+S,S*.8,t,.2,.8)}
  for(let i=shots.length;i--;){const o=shots[i];o.t+=dt*2.6;if(o.t>=1){shots.splice(i,1);continue}const [x,y]=screen({x:o.x+(o.tx-o.x)*o.t,y:1+sin(o.t*PI)*.9,z:o.z+(o.tz-o.z)*o.t});glow(c,x,y,S*.45,S*.45,'#55bfff');c.fillStyle='#eafcff';c.beginPath();c.arc(x,y,S*.12,0,7);c.fill()}
  for(let i=puffs.length;i--;){
   const o=puffs[i];o.t+=dt;const u=o.t/o.life;if(u>=1){puffs.splice(i,1);continue}
   const [x,y]=screen({x:o.x,y:.6,z:o.z}),B=o.big?2.6:1
   if(o.kind==='morte'||o.kind==='quebra'||o.kind==='portao'){glow(c,x,y,S*B*(1+u*1.4),S*B*(1+u*1.2),u<.35?'#ffd27acc':'#5a4a3c88');for(let j=0;j<10;j++){const a=j*2.4,d=S*B*(.3+u*1.7);c.globalAlpha=1-u;c.fillStyle=['#ffb84a','#8d8578','#a8452a'][j%3];c.fillRect(x+cos(a)*d,y+sin(a)*d*.6-S*B*sin(u*PI)*(.5+.3*sin(j)),S*.13,S*.13)}c.globalAlpha=1}
   else if(o.kind==='pancada'||o.kind==='farol'||o.kind==='torre'||o.kind==='gelo'){c.globalAlpha=1-u;c.strokeStyle={pancada:'#e8d8b8',farol:'#ff6a4a',torre:'#8fffd0',gelo:'#dff8ff'}[o.kind];c.lineWidth=S*.14*(1-u);c.beginPath();c.ellipse(x,y+S*.4,S*(.5+u*2.3),S*(.35+u*1.6),0,0,7);c.stroke();c.globalAlpha=1}
   else if(o.kind==='vitoria'||o.kind==='derrota'){c.globalAlpha=(1-u)*.9;c.strokeStyle=o.kind==='vitoria'?'#ffe9a0':'#ff3a2a';c.lineWidth=S*.25*(1-u);for(const q of [0,.18,.36]){const k=max(0,u-q);c.beginPath();c.ellipse(x,y,S*k*22,S*k*15,0,0,7);c.stroke()}c.globalAlpha=1}
  }
 }
 function bolt(c,x,y,a,d,S,t,seed){c.save();c.lineJoin='round';for(const [w,col] of [[.2,'#8a4dff66'],[.07,'#f3e9ff']]){c.strokeStyle=col;c.lineWidth=max(1,S*w);c.beginPath();c.moveTo(x,y);for(let i=1;i<7;i++){const u=i/7,j=sin(floor(t*26)*7.3+i*13+seed)*S*.22;c.lineTo(x+(a-x)*u+j,y+(d-y)*u-j)}c.lineTo(a,d);c.stroke()}c.restore()}
 function names(c,screen,S,t,p,W,H){
  c.textAlign='center'
  for(const b of war.team){
   const [x,y]=screen({x:b.x,y:b.ally?(b.kind==='guarda'?3.3:2.9):2.75,z:b.z});if(x<-40||x>W+40||y<0||y>H)continue
   c.font='700 11px Brasa,system-ui';const text=b.name+(b.level?' '+b.level:''),w=c.measureText(text).width
   c.fillStyle='#08121acc';c.fillRect(x-w/2-5,y-11,w+10,15);c.fillStyle=b.corrupt?'#ff8a6a':b.ally?'#7fe6ff':b.down?'#9a9a8a':'#d8ffe0';c.fillText(text,x,y)
   if(b.hp<b.max&&!b.down){c.fillStyle='#08121a';c.fillRect(x-17,y+5,34,3);c.fillStyle=b.corrupt?'#ff6a4a':'#7dffb0';c.fillRect(x-17,y+5,34*b.hp/b.max,3)}
   if(b.bt>0&&!b.corrupt){c.globalAlpha=min(1,b.bt*2);c.font='600 12px Brasa,system-ui';const q=c.measureText(b.bubble).width,cx=max(q/2+12,min(W-q/2-12,x));c.fillStyle='#f4efe2';c.beginPath();c.roundRect(cx-q/2-8,y-36,q+16,20,8);c.fill();c.beginPath();c.moveTo(x-5,y-17);c.lineTo(x+5,y-17);c.lineTo(x,y-11);c.fill();c.fillStyle='#1c2226';c.fillText(b.bubble,cx,y-22);c.globalAlpha=1}
  }
 }
 // Facho do farol e clima: azul no cerco, vermelho na vila tomada.
 let mood=0,red=0
 function sky(c,screen,S,t,dt,W,H,glow){
  const night=war.phase==='calma'?0:1;mood+=(night-mood)*min(1,dt*1.2);red+=((war.phase==='tomada'?1:0)-red)*min(1,dt*1.5)
  if(mood>.01){c.fillStyle=`rgba(${round(12+46*red)},${round(18-8*red)},${round(52-34*red)},${.34*mood})`;c.fillRect(0,0,W,H)}
  if(war.core>0){
   const [x,y]=screen({x:FAROL.x,y:5.95,z:FAROL.z});c.save();c.globalCompositeOperation='lighter'
   for(const k of [0,PI]){const a=t*.7+k,l=S*17,g=c.createLinearGradient(x,y,x+cos(a)*l,y+sin(a)*l*.72);g.addColorStop(0,`rgba(255,236,170,${.2+.26*mood})`);g.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a-.13)*l,y+sin(a-.13)*l*.72);c.lineTo(x+cos(a+.13)*l,y+sin(a+.13)*l*.72);c.fill()}
   c.restore();glow(c,x,y,S*1.5,S*1.5,'#ffe9a0aa')
  }
 }
 return {actors,over,names,sky,fx}
}

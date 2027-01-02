// Objetos da Oficina da Represa (prólogo). Montados em 3D uma vez e guardados como imagem por picture().
// Base em y=0, centro em x=z=0, frente para +z. O giro de cada um já está aplicado dentro de root.
import * as T from './three.module.min.js'
import {parts} from './inimigos.js?v=prologo'
const {sin,cos,PI,abs,max,min,hypot}=Math
const tor=new T.TorusGeometry(1,.3,8,20),ring=new T.TorusGeometry(1,.1,8,26),drum=new T.CylinderGeometry(1,1,2,18),cone=new T.ConeGeometry(1,2,20),half=new T.SphereGeometry(1,20,8,0,PI*2,0,PI/2)
const STEEL=0x6b6f72,DARK=0x262a30,RUST=0x8d4a2a,RUST2=0x5e3322,YELLOW=0xc99b32,BONE=0xb9b3a2,RED=0xc23a2e,TEAL=0x1f7f86,WOOD=0x8a5f3c,WOOD2=0x6e4a2f,WOOD3=0xa67748,CUT=0xc99a63,CREAM=0xe9dcc0,LEAF=0x5f7a3c,LEAF2=0x7f9748
const mul=(c,k)=>(min(255,(c>>16)*k)<<16)|(min(255,(c>>8&255)*k)<<8)|min(255,(c&255)*k)
const dice=s=>{s=s*7919+13;return()=>(s=s*16807%2147483647)/2147483647}
const glows=new Map()
const glowing=(c,k)=>{let m=glows.get(c+k*.001);if(!m)glows.set(c+k*.001,m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k}));return m}
export function homeProps(kit){
 const k=parts(kit),{ell,block,group}=kit,{pad,cable,rivets,rust}=k,out={}
 const make=(name,yaw,draw)=>{const root=new T.Group(),g=group(root);g.rotation.y=yaw;draw(g);out[name]={root}}
 const lit=(m,c,i=1.3)=>{m.material=glowing(c,i);return m}
 const bar=(g,c,x,y,z,r,l,ax,tilt=0)=>{const m=ell(g,c,x,y,z,r,l,r,drum);if(ax==='x')m.rotation.z=PI/2+tilt;else if(ax==='z')m.rotation.x=PI/2+tilt;else m.rotation.z=tilt;return m}
 const tire=(g,x,y,z,r=.42,c=0x2b2c30)=>{const m=ell(g,c,x,y,z,r*.78,r*.78,r*.95,tor);m.rotation.x=PI/2;ell(g,0x17181b,x,y+.02,z,r*.5,.08,r*.5,drum)}
 // Linha de tábuas em pé, cada uma com tom e altura um pouco diferentes.
 function boards(g,r,x0,x1,n,y,h,z,d,c,jag=.02){
  const w=(x1-x0)/n
  for(let i=0;i<n;i++){const e=r()*jag;pad(g,mul(c,.86+r()*.26),x0+w*(i+.5),y-e,z+(r()-.5)*.012,w*.485,h-e,d)}
 }
 const nail=(g,x,y,z)=>ell(g,0x3b3733,x,y,z,.022)
 // Algarismos de traços, para relógio, mapa e placa.
 const SEG={0:'abcdef',1:'bc',3:'abgcd',7:'abc',':':''}
 function digits(g,c,text,x,y,z,s,i=0){
  for(const q of text){
   if(q===':'){for(const d of [.45,-.45]){const m=block(g,c,x,y+d*s,z,s*.12,s*.12,.01);if(i)lit(m,c,i)}x+=s*.55;continue}
   x+=s*.55
   for(const e of SEG[q]){const v='bcef'.includes(e),m=block(g,c,x+(v?('bc'.includes(e)?.5:-.5)*s:0),y+({a:1,d:-1,g:0,b:.5,f:.5,c:-.5,e:-.5}[e])*s,z,v?s*.13:s*.5,v?s*.5:s*.13,.01);if(i)lit(m,c,i)}
   x+=s*.95
  }
 }
 const leafy=(g,r,x,y,z,n,s,a=1)=>{for(let i=0;i<n;i++){const q=i*2.4,d=s*(.3+r()*.8),m=ell(g,i%3?LEAF:LEAF2,x+cos(q)*d*a,y+r()*s*.5,z+sin(q)*d*.7,s*.42,s*.14,s*.24);m.rotation.set(r()-.5,q,r()-.3)}}
 const mug=(g,c,x,y,z,s=1)=>{ell(g,c,x,y+.09*s,z,.085*s,.09*s,.085*s,drum);ell(g,0x2a1710,x,y+.182*s,z,.07*s,.006,.07*s,drum);const h=ell(g,c,x+.1*s,y+.09*s,z,.05*s,.055*s,.05*s,tor);h.rotation.y=.3}
 const chair=(g,x,z,yaw,c)=>{const a=group(g,x,0,z);a.rotation.y=yaw;pad(a,c,0,.56,0,.36,.05,.34);pad(a,mul(c,.8),0,.5,0,.32,.04,.3);for(const i of [-1,1])for(const q of [-1,1])bar(a,mul(c,.72),i*.28,.26,q*.26,.045,.27);for(const i of [-1,1])bar(a,mul(c,.85),i*.3,.95,-.3,.045,.42);for(const y of [.84,1.06,1.26])pad(a,c,0,y,-.3,.3,.06,.03)}
 // ------------------------------------------------------------ paredes (cortadas para mostrar o interior)
 function wallN(name,seed,extra){
  make(name,0,g=>{
   const r=dice(seed)
   block(g,0x3a2c24,0,1.25,-.1,1.5,1.25,.1)
   boards(g,r,-1.5,1.5,9,1.62,.88,.02,.06,0x9a7350);boards(g,r,-1.5,1.5,9,.42,.42,.05,.06,0x2b6a6c)
   pad(g,0x7a5232,0,.84,.1,1.5,.055,.06);pad(g,0x4c3323,0,.09,.12,1.5,.09,.07)
   // Topo cortado: madeira clara, como numa casa de boneca.
   pad(g,CUT,0,2.5,-.04,1.5,.055,.18);for(let i=-4;i<=4;i++)block(g,0xa87a48,i*.33+.05*r(),2.557,-.04,.006,.003,.15)
   for(let i=0;i<9;i++){nail(g,-1.34+i*.335,2.34,.09);nail(g,-1.34+i*.335,.95,.09)}
   extra?.(g,r)
  })
 }
 wallN('paredeLisa',3,(g,r)=>{ // eletroduto que leva ao quadro de força
  bar(g,STEEL,.1,2.05,.11,.035,1.38,'x');for(const x of [-1.1,-.3,.5,1.2])pad(g,DARK,x,2.05,.12,.03,.07,.05)
  ell(g,0xd9a32f,-.9,1.62,.1,.17,.17,.05,ring);cable(g,0xb5432c,[[-.9,1.45,.12],[-.98,1.2,.13],[-.85,1.02,.13]],.03)
 })
 wallN('paredeJanela',5,(g,r)=>{
  pad(g,0x6a4429,0,1.66,.08,.74,.56,.05);lit(block(g,0x3f6d9a,0,1.68,.125,.62,.44,.01),0x3f6d9a,.5)
  ell(g,0xdfeaf0,.3,1.9,.137,.09,.09,.004);for(let i=0;i<5;i++)ell(g,0x1c3147,-.5+i*.25,1.28+.06*sin(i*3),.137,.2,.11+.04*(i%2),.004)
  pad(g,0x8a5f3c,0,1.68,.15,.03,.46,.02);pad(g,0x8a5f3c,0,1.7,.15,.62,.026,.02);pad(g,CUT,0,1.1,.2,.82,.05,.13)
  bar(g,0x4c3323,0,2.3,.2,.03,.95,'x')
  for(const s of [-1,1])for(let i=0;i<4;i++)pad(g,i%2?0xb8442f:0xcf5a3c,s*(.86-i*.11),1.7,.2+.03*(i%2),.065,.58,.04).rotation.z=-s*i*.05
  ell(g,0xb0603a,.05,1.22,.24,.1,.085,.1,drum);leafy(g,r,.05,1.34,.24,9,.17);mug(g,TEAL,-.38,1.15,.24,.9)
 })
 wallN('paredeAltura',9,(g,r)=>{ // marcas de altura: vermelho Nara, verde-azulado viajante
  pad(g,CREAM,-.05,1.3,.1,.5,1.02,.03);pad(g,0xcdbb94,-.05,2.3,.11,.53,.04,.04)
  for(let i=0;i<9;i++)block(g,0x8a7555,-.5+.05,.42+i*.22,.134,i%2?.05:.09,.011,.004)
  ;[.62,.86,1.13,1.42,1.72,1.94].forEach((y,i)=>{block(g,RED,-.16,y,.135,.17,.024,.006);ell(g,RED,-.37,y,.14,.045,.045,.01);block(g,0x6b5a42,-.16,y+.075,.134,.09,.01,.003)})
  ;[.5,.68,.9,1.14,1.46,1.6].forEach((y,i)=>{block(g,TEAL,.2,y,.135,.16,.024,.006);ell(g,TEAL,.38,y,.14,.045,.045,.01);block(g,0x6b5a42,.18,y+.075,.134,.07,.01,.003)})
  // A raposa também foi medida.
  block(g,0xe0702a,.02,.36,.136,.2,.022,.006);for(const s of [-1,1]){const e=block(g,0xe0702a,.02+s*.05,.28,.136,.03,.03,.006);e.rotation.z=.78}
  // Retratos tortos e desenho de criança.
  for(const [x,y,w,h,a,c] of [[1,1.85,.27,.22,.06,0x6a4429],[1.12,1.3,.2,.24,-.08,0xa9823f],[-1.05,1.72,.3,.24,-.05,0x6a4429]]){const q=group(g,x,y,.12);q.rotation.z=a;pad(q,c,0,0,0,w,h,.03);block(q,0xd8c7a0,0,0,.035,w-.06,h-.06,.004);for(const s of [-1,1]){ell(q,s<0?RED:TEAL,s*.08,-.06,.042,.065,.09,.005);ell(q,0xe8ad80,s*.08,.05,.046,.05,.05,.005);ell(q,0x30223b,s*.08,.075,.05,.052,.03,.005)}}
 })
 wallN('paredeMapa',13,(g,r)=>{ // mapa da rota 07, com a estrada marcada até o oeste
  const q=group(g,-.52,1.6,.12);q.rotation.z=-.02;pad(q,0x6a4429,0,0,0,.94,.7,.02)
  block(q,0xe2cf9f,0,0,.03,.88,.63,.012);block(q,0xcdb887,-.3,0,.044,.006,.63,.003);block(q,0xcdb887,.3,0,.044,.006,.63,.003)
  ell(q,0x8fa86a,-.1,.35,.046,.34,.17,.004);ell(q,0x9db27a,.35,-.36,.046,.3,.16,.004);ell(q,0x5f9fb0,.58,.18,.046,.2,.12,.004);ell(q,0x5f9fb0,.44,.1,.046,.12,.07,.004)
  cable(q,0x7a5a3c,[[-.8,-.2,.05],[-.4,.1,.05],[0,-.08,.05],[.35,.12,.05],[.7,-.05,.05]],.016)
  cable(q,RED,[[.7,-.05,.06],[.35,.12,.065],[0,-.08,.065],[-.4,.1,.065],[-.74,-.16,.06]],.024)
  for(const [x,y,c] of [[.7,-.02,TEAL],[.1,-.05,0xd9a32f],[-.38,.12,0xd9a32f],[-.76,-.14,RED]])ell(q,c,x,y+.03,.1,.05)
  for(const a of [.7,-.7])block(q,RED,-.76,-.4,.05,.11,.018,.004).rotation.z=a
  pad(q,0x1e5a44,.5,.43,.06,.25,.13,.012);digits(q,0xfff6dc,'07',.27,.43,.078,.075)
  for(const [x,y] of [[-.84,.58],[.84,.58],[-.84,-.58],[.84,-.58]])ell(q,YELLOW,x,y,.06,.035)
  for(const [x,y,a,c] of [[.72,2.05,.12,0xf0e6c8],[1.02,1.9,-.14,0xe8d27a],[.78,1.66,-.05,0xf0e6c8]]){const n=group(g,x,y,.115);n.rotation.z=a;block(n,c,0,0,0,.15,.17,.008);for(let i=0;i<3;i++)block(n,0x6f6350,-.02,.08-i*.07,.01,.1-.02*i,.01,.002);ell(n,RED,0,.15,.02,.025)}
 })
 // Parede da frente e laterais: baixas, para não esconder ninguém.
 make('paredeFrente',0,g=>{
  const r=dice(21);block(g,0x3a2c24,0,.34,-.04,1.5,.34,.14)
  for(let y=0;y<3;y++)for(let i=0;i<2;i++)pad(g,mul(0x7f9a94,.84+r()*.24),-.75+i*1.5+(y%2?.0:.0),.26+y*.17,.14,.745,.088,.035)
  for(let i=0;i<9;i++)pad(g,mul(0x8a8478,.8+r()*.35),-1.35+i*.335,.08,.17,.16,.09,.07)
  pad(g,CUT,0,.72,0,1.5,.05,.25);for(let i=-3;i<=3;i++)block(g,0xa87a48,i*.44+.1*r(),.772,0,.006,.003,.21)
  for(let i=0;i<8;i++){const x=-1.4+r()*2.8;leafy(g,r,x,.02,.28,4,.16)}
 })
 make('paredeLado',0,g=>{
  const r=dice(23);block(g,0x3a2c24,0,.42,0,.2,.42,1);for(let i=0;i<5;i++)pad(g,mul(0x7f9a94,.86+r()*.22),-.21,.42,-.8+i*.4,.03,.42,.19)
  pad(g,0x7f9a94,0,.42,.99,.21,.42,.03);pad(g,CUT,0,.88,0,.26,.05,1.01);for(let i=0;i<4;i++)block(g,0xa87a48,0,.932,-.8+i*.5,.22,.003,.006)
  for(const z of [-.8,0,.8])nail(g,.1,.935,z)
 })
 make('divisoria',0,g=>{const r=dice(27);boards(g,r,-1.15,1.15,8,.46,.44,0,.07,0x9a7350);pad(g,0x4c3323,0,.08,.05,1.15,.08,.06);pad(g,CUT,0,.93,0,1.18,.045,.14);pad(g,0xcf5a3c,.55,.93,.02,.34,.06,.16);pad(g,0xe2b04a,.55,.7,.1,.33,.2,.025);pad(g,0xcf5a3c,.55,.56,.11,.335,.03,.025);for(let i=0;i<7;i++)block(g,0xe2b04a,.26+i*.1,.46,.1,.012,.05,.01)})
 make('divisoriaLado',0,g=>{const r=dice(29);for(let i=0;i<5;i++)pad(g,mul(0x9a7350,.86+r()*.22),0,.45,-.76+i*.38,.09,.45,.18);pad(g,CUT,0,.93,0,.15,.045,.97)})
 make('pilar',0,g=>{pad(g,WOOD2,0,1.25,0,.24,1.25,.24);pad(g,0x4c3323,0,.1,0,.28,.1,.28);pad(g,CUT,0,2.52,0,.27,.05,.27);pad(g,0x8a8478,0,.1,.24,.24,.1,.06)})
 // Porta do quintal: folha de ferro e madeira com tranca. Fechada no vão; aberta encostada para dentro.
 const leaf=g=>{const r=dice(31);boards(g,r,-1.2,1.2,6,1.1,1.08,0,.06,0x7a5232);for(const y of [.32,1.86]){pad(g,STEEL,0,y,.07,1.2,.08,.03);rivets(g,[-1,-.5,0,.5,1].map(x=>[x,y,.11]))}const d=block(g,0x5f3f27,0,1.1,.065,1.45,.07,.02);d.rotation.z=.9;pad(g,RUST2,0,2.2,0,1.2,.04,.08);ell(g,YELLOW,1.02,1.08,.12,.07);pad(g,DARK,1.02,1.08,.08,.1,.18,.02)}
 const jamb=(g,x,z)=>{pad(g,WOOD2,x,1.18,z,.2,1.18,.16);pad(g,CUT,x,2.38,z,.23,.05,.19)}
 make('porta',0,g=>{const a=group(g,0,0,0);a.rotation.y=PI/2;leaf(a);jamb(g,0,-1.36);jamb(g,0,1.36);pad(g,STEEL,.16,1.2,.1,.05,.06,.9);pad(g,STEEL,-.16,1.2,0,.05,.06,1.1);lit(ell(g,0xff5a3a,0,2.52,1.36,.09),0xff5a3a)})
 make('portaAberta',0,g=>{leaf(g);pad(g,CREAM,-.25,1.62,.1,.28,.16,.015);block(g,RED,-.25,1.66,.12,.2,.018,.004);block(g,RED,-.25,1.57,.12,.14,.018,.004)})
 make('batente',0,g=>jamb(g,0,0))
 // ------------------------------------------------------------ quarto
 function bed(name,made){
  make(name,0,g=>{
   const r=dice(made?37:41),c=made?RED:TEAL,c2=made?0xa12f2a:0x17646c,hi=made?0xe2b04a:0x6fc2bd
   for(const i of [-1,1])for(const z of [-1.55,1.55])bar(g,WOOD2,i*.76,z<0?.55:.36,z,.075,z<0?.55:.36)
   for(const i of [-1,1]){ell(g,CUT,i*.76,1.14,-1.55,.1);ell(g,CUT,i*.76,.75,1.55,.09)}
   for(let i=-2;i<=2;i++)bar(g,WOOD,i*.27,.72,-1.55,.04,.3);pad(g,WOOD,0,1.0,-1.55,.72,.07,.05);pad(g,WOOD,0,.5,1.55,.74,.15,.05)
   pad(g,WOOD2,0,.3,0,.78,.1,1.55);pad(g,0xe6ddc8,0,.5,0,.74,.15,1.5)
   if(made){
    // Cama da Nara: esticada há três semanas, travesseiro alinhado e um bilhete de ausência em forma de óculos.
    pad(g,0xf3ecd9,0,.7,-1.12,.5,.11,.25)
    pad(g,c,0,.6,.35,.8,.13,1.15);pad(g,0xf3ecd9,0,.66,-.66,.8,.09,.14)
    for(let i=0;i<4;i++)for(let j=0;j<5;j++)pad(g,(i+j)%3===0?hi:(i+j)%3===1?c2:0xd8743a,-.57+i*.38,.715,-.38+j*.4,.175,.03,.185)
    for(const i of [-1,1])for(let j=0;j<6;j++)ell(g,hi,i*.8,.5,-.5+j*.38,.03,.05,.03)
    pad(g,0x5b6a45,0,.84,1.2,.5,.1,.17);pad(g,0x7c8a58,0,.9,1.2,.42,.06,.13)
   }else{
    // Cama do viajante: acabou de levantar.
    const p=pad(g,0xf3ecd9,.1,.7,-1.1,.48,.13,.27);p.rotation.set(.1,.24,.08);ell(g,0xd9d0ba,.1,.8,-1.08,.24,.05,.16)
    pad(g,c,-.12,.62,.75,.7,.14,.78).rotation.y=.06
    for(const [x,y,z,a,b,d,q] of [[-.25,.75,.15,.58,.15,.26,.35],[.3,.72,.5,.42,.16,.3,-.5],[-.3,.74,.85,.5,.12,.26,.2],[.25,.7,1.15,.45,.13,.22,-.15]]){const m=ell(g,mul(c,.9+.25*r()),x,y,z,a,b,d);m.rotation.y=q}
    for(let i=0;i<5;i++){const m=pad(g,hi,-.62+i*.3,.79+.03*sin(i*2),.95+.1*sin(i*1.7),.045,.02,.45);m.rotation.y=.15*sin(i)}
    const f=ell(g,mul(c,1.05),.74,.42,.5,.16,.36,.42);f.rotation.z=.2;ell(g,mul(c,.8),.8,.14,.55,.24,.12,.38)
   }
  })
 }
 bed('camaNara',true);bed('cama',false)
 make('criado',0,g=>{ // rádio-relógio parado em 03:07, retrato das duas pessoas e livro
  pad(g,WOOD,0,.36,0,.42,.34,.34);pad(g,CUT,0,.72,0,.47,.045,.39);for(const y of [.24,.5]){pad(g,WOOD3,0,y,.34,.35,.1,.02);ell(g,YELLOW,0,y,.38,.04)}
  pad(g,0x2b2320,-.12,.9,.08,.27,.13,.13);block(g,0x120c0c,-.12,.91,.212,.23,.085,.005);digits(g,0xff5a2a,'03:07',-.31,.91,.222,.055,1.6)
  const q=group(g,.3,.96,-.08);q.rotation.y=-.25;pad(q,YELLOW,0,0,0,.14,.17,.02);block(q,0xd8c7a0,0,0,.024,.1,.13,.003);for(const s of [-1,1]){ell(q,s<0?RED:TEAL,s*.04,-.05,.03,.04,.06,.004);ell(q,0xe8ad80,s*.04,.03,.032,.032,.032,.004)}
  pad(g,0x5f3a5c,.16,.79,.22,.2,.03,.13).rotation.y=.3
 })
 make('cesto',0,g=>{ // cama da raposa
  for(let i=0;i<18;i++){const a=i*PI/9;ell(g,i%2?0x9a7040:0xb98a50,cos(a)*.62,.17,sin(a)*.5,.15,.16,.13)}
  ell(g,0xcf5a3c,0,.17,0,.54,.12,.43);ell(g,0xe2b04a,.05,.25,.02,.4,.07,.3);for(let i=0;i<5;i++)ell(g,0xf0832f,-.2+i*.11,.33,.05*sin(i*3),.05,.012,.015).rotation.y=i
  ell(g,0xe9e1cf,.36,.3,.24,.16,.045,.045).rotation.y=.5;for(const s of [-1,1]){ell(g,0xe9e1cf,.36+s*.14,.3,.24-s*.08,.06,.05,.05)}
 })
 // ------------------------------------------------------------ cozinha
 const table=g=>{
  const r=dice(51);for(const i of [-1,1])for(const z of [-.5,.5])bar(g,WOOD2,i*1.05,.4,z,.085,.4)
  pad(g,WOOD2,0,.72,0,1.15,.07,.58);for(let i=0;i<5;i++)pad(g,mul(WOOD3,.88+r()*.24),0,.84,-.54+i*.27,1.3,.05,.13)
  // Toalha, duas canecas: a dela está lavada e emborcada.
  const c=pad(g,CREAM,.2,.895,0,.5,.012,.69);for(const s of [-1,1]){pad(g,0xcf5a3c,.2+s*.36,.905,0,.035,.008,.69);pad(g,CREAM,.2,.78,s*.68,.5,.11,.018);pad(g,0xcf5a3c,.2,.71,s*.69,.5,.02,.018)}
  mug(g,TEAL,-.35,.89,.3,1.25);ell(g,RED,.78,1,-.22,.11,.1,.11,drum);ell(g,0xe9cfa8,.78,1.1,-.22,.085,.012,.085,drum);ell(g,RED,.9,1,-.22,.05,.06,.05,tor)
  ell(g,0xd9d2c2,.42,.92,.28,.22,.02,.22,drum);ell(g,0xe9e2d2,.42,.935,.28,.16,.02,.16,drum);ell(g,0xc98a45,.4,.97,.28,.1,.05,.07);ell(g,0xa9682f,.47,.96,.31,.05,.035,.04)
  ell(g,0x8a5730,-.95,.95,-.3,.24,.09,.18);for(const [x,z] of [[-1,-.32],[-.86,-.34],[-.94,-.22]])ell(g,x<-.9?0xd2553a:0xe2a23a,x,1.03,z,.085)
 }
 const lamp=(g,x,y,z,on)=>{ // lanterna a óleo
  ell(g,DARK,x,y+.05,z,.2,.05,.2,drum);ell(g,RED,x,y+.14,z,.17,.06,.17,drum);const v=ell(g,0xffd98a,x,y+.37,z,.14,.18,.14);if(on)lit(v,0xffc35a,1.5);ell(g,0xfff0b0,x,y+.34,z,.05,.1,.05)
  for(const i of [-1,1]){bar(g,DARK,x+i*.15,y+.37,z,.016,.2);bar(g,DARK,x,y+.37,z+i*.15,.016,.2)}
  ell(g,RED,x,y+.58,z,.17,.05,.17,drum);ell(g,DARK,x,y+.66,z,.1,.07,.1);const h=ell(g,STEEL,x,y+.72,z,.17,.2,.17,ring);h.rotation.y=.5
 }
 make('mesa',0,g=>{table(g);lamp(g,-.1,.89,-.15,true)});make('mesaVazia',0,g=>{table(g);ell(g,0xcfbf9a,-.1,.905,-.15,.19,.006,.19,ring).rotation.x=PI/2})
 make('cadeira',.35,g=>chair(g,0,0,0,0x9a5f38));make('cadeira2',PI*.78,g=>chair(g,0,0,0,0x3f7d78))
 make('fogao',0,g=>{ // fogão a lenha com brasa viva
  for(const i of [-1,1])for(const z of [-.35,.35])ell(g,DARK,i*.62,.08,z,.1,.1,.1)
  pad(g,0x3b3f45,0,.5,0,.76,.36,.5);pad(g,0x2b2e33,0,.88,0,.82,.055,.55);for(const x of [-.36,.34])ell(g,0x191b1e,x,.935,-.02,.24,.012,.24,drum)
  pad(g,0x23262b,-.28,.5,.5,.34,.22,.03);lit(block(g,0xff7a22,-.28,.5,.535,.24,.11,.005),0xff7a22,1.4);for(let i=0;i<4;i++)block(g,0x1a1c20,-.46+i*.12,.5,.545,.018,.12,.006);bar(g,YELLOW,.02,.5,.56,.022,.1)
  pad(g,0x23262b,.42,.5,.5,.24,.22,.03);bar(g,YELLOW,.42,.64,.55,.022,.14,'x');rivets(g,[[-.7,.78,.46],[.7,.78,.46],[-.7,.22,.46],[.7,.22,.46]],YELLOW)
  bar(g,0x2b2e33,.52,1.6,-.3,.12,.72);for(const y of [1.05,1.7])bar(g,STEEL,.52,y,-.3,.135,.03);pad(g,0x23262b,.52,2.33,-.3,.2,.04,.2)
  ell(g,0x3f7d78,-.36,1.12,-.02,.22,.18,.22);ell(g,0x3f7d78,-.36,1.3,-.02,.1,.04,.1);ell(g,YELLOW,-.36,1.36,-.02,.035);cable(g,0x3f7d78,[[-.18,1.1,0],[-.02,1.16,.02],[.06,1.28,.03]],.035);const h=ell(g,DARK,-.36,1.32,-.02,.17,.2,.17,ring);h.rotation.y=.2
  ell(g,0x9a5a34,.3,1.0,.06,.2,.07,.2,drum);ell(g,0xd9a050,.3,1.07,.06,.17,.015,.17,drum)
 })
 make('pia',0,g=>{
  pad(g,0x7f9a94,0,.44,0,1.08,.42,.42);pad(g,CUT,0,.9,0,1.14,.05,.48);for(const x of [-.72,0,.72]){pad(g,0x92aca5,x,.44,.43,.32,.33,.025);ell(g,YELLOW,x+.22,.52,.47,.035)}
  pad(g,0xb7bcbc,-.45,.94,.02,.42,.03,.3);pad(g,0x59676c,-.45,.96,.02,.34,.02,.23);cable(g,STEEL,[[-.45,.95,-.3],[-.45,1.32,-.28],[-.45,1.3,-.06]],.035);ell(g,RED,-.58,1.02,-.3,.06)
  for(const [x,h,c] of [[.2,.16,0xb5532a],[.44,.2,0xe2b04a],[.68,.14,0x3f7d78]]){ell(g,c,x,.95+h,-.2,.1,h,.1,drum);ell(g,DARK,x,.97+h*2,-.2,.09,.025,.09,drum)}
  ell(g,0xe9e2d2,.56,.97,.2,.2,.02,.2,drum);ell(g,0xd9d2c2,.56,1,.2,.17,.02,.17,drum);pad(g,0xcf5a3c,.98,.8,.46,.12,.2,.03)
 })
 make('caixas',.3,g=>{for(const [x,y,z,s,c] of [[-.38,.32,0,.32,0x8d6a44],[.34,.27,.1,.27,0x7c5a38],[-.3,.85,-.04,.22,0x94714a]]){pad(g,c,x,y,z,s,s,s);for(const a of [-1,1]){block(g,0x4f3722,x+a*s*.84,y,z+s*.98,s*.13,s*.94,.02);block(g,0x4f3722,x,y+a*s*.84,z+s*.99,s*.94,s*.13,.022)}block(g,0xa98355,x,y+s,z,s*.9,.02,s*.9)}for(let i=0;i<7;i++)ell(g,i%3?0xd2553a:0x8fa04a,.2+.13*(i%3),.58,-.02+.12*(i%4),.09)})
 // ------------------------------------------------------------ oficina
 // Bancada da Nara: o desenho do Brasa aberto, ferramentas no lugar e um suporte vazio.
 make('bancada',0,g=>{
  const r=dice(61);for(const i of [-1,1])for(const z of [-.52,.52])pad(g,0x4c3a2c,i*1.5,.4,z,.1,.4,.1)
  pad(g,0x3f332b,0,.22,0,1.5,.045,.5);pad(g,0x6b4b2e,0,.78,0,1.66,.08,.66);for(let i=0;i<4;i++)pad(g,mul(0x9c744a,.86+r()*.24),0,.88,-.5+i*.335,1.72,.05,.16)
  const p=group(g,-.28,.955,.08);p.rotation.y=.07 // folha do projeto
  pad(p,0x1d4f6e,0,0,0,.94,.012,.56);block(p,0x2a6a8c,0,.012,0,.88,.003,.5)
  for(let i=-4;i<=4;i++)block(p,0x3a7a9a,i*.2,.0155,0,.004,.001,.5);for(let i=-2;i<=2;i++)block(p,0x3a7a9a,0,.0155,i*.2,.88,.001,.004)
  const L=(c,x,z,a,d,t=0)=>{block(p,c,x,.02,z,a,.003,d).rotation.y=t},W=0xe8f6ff
  // Braço visto de lado: encaixe, corpo, anéis e bocal.
  for(const s of [-1,1]){L(W,-.18,s*.17,.3,.012);L(W,.23,s*.12,.13,.012);L(W,.45,s*.16,.1,.012)}
  L(W,-.48,0,.012,.18);L(W,.12,0,.012,.17);L(W,-.04,0,.01,.17);L(W,-.3,0,.01,.17);L(W,.36,0,.012,.16);L(W,.55,0,.012,.16)
  ell(p,W,-.62,.02,0,.13,.13,.13,ring).rotation.x=PI/2;ell(p,0xffb347,-.17,.022,0,.075,.006,.1)
  for(const [x,z,a,t] of [[.68,0,.1,0],[.67,.09,.08,-.35],[.67,-.09,.08,.35]])L(0xff8a3c,x,z,a,.016,t)
  L(W,-.1,-.34,.16,.008);L(W,.3,.34,.2,.008);L(W,-.5,.36,.14,.008);L(W,-.1,-.27,.008,.07)
  for(const [x,z] of [[-.9,-.5],[.9,-.5],[.9,.5]])ell(p,YELLOW,x,.035,z,.045);ell(p,0xd6c49a,-.92,.05,.3,.045,.3,.045,drum).rotation.x=PI/2
  // Caneca da Nara como peso de papel, lápis e chaves.
  mug(g,RED,-1.3,.93,.38,1.25);bar(g,0xe2b04a,.45,.97,.5,.02,.17,'x',.0).rotation.y=.5
  for(const [x,l,c] of [[.92,.26,0xa9b0b2],[1.1,.3,0xa9b0b2],[1.27,.22,0xd9a32f]]){pad(g,c,x,.95,.3,.032,.018,l);ell(g,c,x,.95,.3-l,.07,.07,.07,tor).rotation.x=PI/2}
  pad(g,0x8a3a26,1.25,1.05,-.34,.34,.13,.2);pad(g,0xb5532a,1.25,1.19,-.34,.35,.03,.21);bar(g,STEEL,1.25,1.3,-.34,.022,.18,'x')
  // Morsa e berço vazio, na medida do braço que ela levou.
  pad(g,0x2f6f77,-1.35,1.03,-.3,.14,.1,.2);pad(g,0x3f8a90,-1.35,1.17,-.42,.16,.09,.06);pad(g,0x3f8a90,-1.35,1.17,-.16,.16,.09,.06);bar(g,STEEL,-1.35,1.08,.06,.025,.13,'z')
  for(const x of [-.45,.35]){pad(g,DARK,x,.98,-.5,.07,.05,.16);for(const s of [-1,1])pad(g,YELLOW,x,1.08,-.5+s*.13,.06,.1,.03)}
  cable(g,0xd9793a,[[.72,.97,-.5],[.9,1,-.62],[1.0,.94,-.3],[.8,.95,-.1]],.022)
  // Luminária articulada.
  bar(g,DARK,.62,1.0,-.56,.1,.03);cable(g,DARK,[[.62,1,-.56],[.72,1.5,-.6],[.4,1.72,-.35]],.03);ell(g,0xd9a32f,.33,1.7,-.25,.19,.13,.19).rotation.x=.3
  for(const [x,c] of [[-.9,0x8d4a2a],[-.2,0x4b565e],[.6,0x7b6a55]]){pad(g,c,x,.4,.05,.3,.15,.34);for(let i=0;i<4;i++)ell(g,i%2?BONE:RUST,x-.18+i*.12,.56,.1*sin(i*4),.07,.07,.08,tor)}
  for(const i of [-1,1])rivets(g,[[i*1.58,.78,.66],[i*1.3,.78,.66]])
 })
 make('banco',0,g=>{ell(g,0xb5432c,0,.58,0,.3,.07,.3,drum);ell(g,0xcf5a3c,0,.65,0,.27,.04,.27);for(let i=0;i<4;i++){const a=i*PI/2+.78;cable(g,STEEL,[[cos(a)*.15,.55,sin(a)*.15],[cos(a)*.22,.3,sin(a)*.22],[cos(a)*.32,.02,sin(a)*.32]],.03)}ell(g,STEEL,0,.24,0,.25,.25,.25,ring).rotation.x=PI/2})
 // Quadro de força: lâminas, fusíveis e luzes.
 const board=on=>g=>{
  pad(g,0x4b565e,0,1.45,0,.62,.68,.1);pad(g,0x2b3238,0,1.45,.1,.54,.6,.03);pad(g,0x59645c,-.72,1.45,.3,.05,.62,.3).rotation.y=.25 // porta aberta
  for(let i=0;i<3;i++){const x=-.3+i*.3;pad(g,0xe2ddd0,x,1.68,.15,.09,.06,.03);pad(g,0xe2ddd0,x,1.3,.15,.09,.06,.03);const b=pad(g,0xc8713a,x,on?1.49:1.58,on?.19:.34,.035,.2,.02);b.rotation.x=on?0:.95;bar(g,0x8a2f22,x,on?1.66:1.68,on?.24:.48,.04,.05,'z')}
  for(let i=0;i<4;i++){ell(g,0xd9d2c2,-.33+i*.22,1.06,.15,.07,.07,.05);const m=ell(g,on?0x7dffb0:0x5a2a24,-.33+i*.22,1.06,.2,.038);if(on)lit(m,0x5fffa0,1.5)}
  const w=ell(g,on?0x7dffb0:0xff4a30,0,1.94,.14,.075);lit(w,on?0x5fffa0:0xff4a30,1.3)
  // Alavanca geral na lateral.
  pad(g,DARK,.74,1.45,.08,.08,.26,.1);const h=group(g,.8,1.45,.14);h.rotation.z=on?-.35:-2.5;bar(h,STEEL,0,.24,0,.035,.24);ell(h,RED,0,.5,0,.085,.11,.085)
  pad(g,YELLOW,-.02,.62,.05,.3,.14,.02);const z=block(g,DARK,-.02,.64,.075,.03,.08,.005);z.rotation.z=-.5;block(g,DARK,.01,.58,.075,.03,.06,.005).rotation.z=-.5
  for(const [x,c] of [[-.35,0xb5432c],[-.1,0xd9a32f],[.15,0x2f7077],[.38,DARK]])cable(g,c,[[x,.8,.06],[x*1.1,.5,.14],[x*.7,.2,.1],[x*.9+.1,.02,.12]],.032)
  bar(g,STEEL,.3,2.25,0,.04,.16);rivets(g,[[-.56,2.06,.1],[.56,2.06,.1],[-.56,.84,.1],[.56,.84,.1]]);rust(g,[[.5,.9,.09,.12,.08,.03],[-.5,2,.09,.1,.12,.03]])
 }
 make('quadro',0,board(false));make('quadroLigado',0,board(true))
 // Rádio velho em capela de madeira, antena subindo pela parede e o recado da Nara ao lado.
 const radio=on=>g=>{
  pad(g,0x5f3f27,0,.36,-.02,.84,.34,.4);pad(g,CUT,0,.74,0,.9,.045,.46);for(const x of [-.42,.42]){pad(g,0x7a5232,x,.36,.38,.36,.27,.025);ell(g,YELLOW,x*.25,.42,.42,.035)}
  const b=group(g,-.22,.78,-.02)
  pad(b,0x8a4f2a,0,.36,0,.5,.37,.3);ell(b,0x8a4f2a,0,.7,0,.49,.3,.3,drum).rotation.x=PI/2;ell(b,0x6b3a1f,0,.7,0,.42,.315,.235,drum).rotation.x=PI/2;pad(b,0x6b3a1f,0,.05,.02,.54,.05,.33)
  ell(b,0xc9a86a,0,.7,.02,.34,.315,.19,drum).rotation.x=PI/2;for(const x of [-.2,-.1,0,.1,.2])pad(b,0x6b3a1f,x,.7,.33,.02,.2-abs(x)*.5,.02)
  for(let i=-1;i<=1;i++)block(b,0xa88748,0,.66+i*.07,.336,.3-.05*abs(i),.008,.004)
  pad(b,0x2a1a12,0,.34,.3,.38,.12,.03);const d=block(b,on?0xffb84a:0x5a4428,0,.34,.332,.34,.085,.004);if(on)lit(d,0xffa52e,1.5);for(let i=0;i<7;i++)block(b,0x3a2410,-.27+i*.09,.37,.338,.007,.035,.002);block(b,RED,.08,.34,.34,.01,.085,.003)
  const e=ell(b,on?0x7dffb0:0x24392e,.0,.5,.325,.05,.035,.02);if(on)lit(e,0x6dffa6,1.7)
  for(const x of [-.3,0,.3]){ell(b,0x2a1a12,x,.14,.31,.075,.075,.05);ell(b,YELLOW,x,.14,.355,.05,.05,.02);block(b,0x2a1a12,x+.015,.17,.376,.008,.025,.004)}
  ell(b,0xb98a45,.02,1.03,0,.1,.03,.1);cable(b,0xa9b0b2,[[.35,.95,-.1],[.48,1.3,-.12],[.3,1.55,-.14],[.55,1.8,-.14]],.018);cable(b,0xd9793a,[[-.4,.9,-.1],[-.55,1.35,-.14],[-.3,1.6,-.15],[.1,1.72,-.15],[.55,1.8,-.14]],.016)
  // Recado preso com fita vermelha: a primeira coisa que se vê com a luz acesa.
  const n=group(g,.6,1.08,-.02);n.rotation.set(-.12,-.12,.06);pad(n,0xf7eed2,0,0,0,.27,.33,.012);for(let i=0;i<5;i++)block(n,0x6a5a46,-.02+.02*(i%2),.17-i*.09,.016,.19-.04*(i%3),.013,.002);pad(n,RED,0,.33,.014,.1,.045,.01);block(n,RED,.1,-.25,.016,.07,.015,.002)
  pad(g,0x6a4429,.6,.79,.02,.2,.03,.1);pad(g,0x2b2c30,.55,.81,.28,.12,.035,.08)
  for(let i=0;i<3;i++)pad(g,[0x5f3a5c,0x2c6a70,0xb5532a][i],-.72+.0,.2+.0,.0,.01,.01,.01)
 }
 make('radio',0,radio(false));make('radioLigado',0,radio(true))
 make('armario',0,g=>{ // armário de ferramentas com uma prateleira vazia
  pad(g,0x3f6d78,0,1.1,0,.68,1.08,.36);pad(g,0x2c5560,0,2.2,0,.72,.05,.4);pad(g,0x1b3138,.33,1.12,.35,.29,.95,.03)
  for(const y of [.5,1,1.5])pad(g,0x6b8c92,.33,y,.35,.29,.03,.06);for(const [x,y,c] of [[.18,.66,RUST],[.34,.64,YELLOW],[.48,.68,STEEL],[.2,1.15,0xd9793a],[.42,1.14,0xa9b0b2]]){ell(g,c,x,y,.4,.08,.11,.05)}
  const d=group(g,-.02,1.12,.36);pad(d,0x4b7e88,-.31,0,.02,.31,.97,.03);for(let i=0;i<4;i++)block(d,0x1b3138,-.31,.66+i*.07,.055,.16,.015,.004);ell(d,YELLOW,-.08,0,.07,.04);pad(d,0xe2b04a,-.34,.2,.055,.15,.1,.005);block(d,RED,-.34,.2,.065,.1,.02,.003)
  const o=group(g,.66,1.12,.42);o.rotation.y=-.9;pad(o,0x4b7e88,.25,0,0,.29,.95,.03)
  pad(g,0x8d6a44,-.25,2.37,0,.28,.13,.22);tire(g,.36,2.34,0,.26);rust(g,[[-.55,.2,.33,.1,.14,.05],[.62,2,.3,.06,.1,.08]])
 })
 make('cabide',0,g=>{ // o casaco dela não está; o do viajante ficou
  ell(g,0x4c3323,0,.05,0,.36,.05,.3,drum);bar(g,WOOD2,0,1,0,.05,.98);ell(g,CUT,0,2.02,0,.09);for(const [a,y] of [[0,1.8],[2.1,1.72],[4.2,1.78]])cable(g,WOOD3,[[0,y,0],[cos(a)*.22,y+.02,sin(a)*.2],[cos(a)*.32,y+.14,sin(a)*.28]],.03)
  ell(g,0x3f7d78,.3,1.3,.05,.24,.5,.2);ell(g,0x357069,.32,.95,.05,.28,.28,.22);ell(g,0x2c5f5a,.28,1.66,.07,.17,.15,.16);for(let i=0;i<3;i++)ell(g,YELLOW,.33,1.1+i*.18,.25,.025)
  for(const s of [-1,1]){pad(g,0x66312c,-.28+s*.11,.14,.36,.085,.14,.1);pad(g,0x482439,-.28+s*.11,.06,.43,.09,.06,.15)}
 })
 make('motor',.35,g=>{ // motor no cavalete, serviço parado no meio
  for(const i of [-1,1]){pad(g,YELLOW,i*.5,.3,0,.05,.3,.42);pad(g,DARK,i*.5,.05,0,.1,.05,.5)}
  pad(g,STEEL,0,.72,0,.46,.25,.34);pad(g,0x59645c,0,1.02,0,.4,.1,.3);for(let i=0;i<4;i++)bar(g,0xa9b0b2,-.28+i*.19,1.16,0,.055,.07);for(const s of [-1,1])for(let i=0;i<4;i++)cable(g,RUST,[[-.28+i*.19,.85,s*.3],[-.28+i*.17,.75,s*.48],[-.1+i*.07,.58,s*.5]],.04)
  ell(g,DARK,-.54,.72,0,.06,.24,.24);ell(g,BONE,-.6,.72,0,.03,.1,.1);ell(g,0xd9a32f,.15,1.2,.1,.12,.03,.12,drum);ell(g,0x1c1512,.2,.05,.5,.3,.02,.15);pad(g,0xa9b0b2,.55,.04,.55,.22,.02,.03).rotation.y=.5
  cable(g,0xb5432c,[[.3,1.05,.2],[.6,1.1,.3],[.62,.6,.4]],.03)
 })
 // ------------------------------------------------------------ quintal: cerca, portão e alavanca
 function sheet(g,r,x,z,w,h,yaw,c){const a=group(g,x,0,z);a.rotation.set(0,yaw,(r()-.5)*.05);const n=Math.round(w/.13);block(a,mul(c,.7),0,h,0,w,h,.018);for(let i=0;i<n;i++)ell(a,mul(c,i%2?1.05:.9),-w+(i+.5)*2*w/n,h,.02,w/n*.95,h*.995,.045);for(let i=0;i<3;i++)ell(a,i%2?RUST:RUST2,(r()-.5)*w*1.5,h*(.2+r()*1.6),.06,.1+r()*.16,.08+r()*.22,.012);return a}
 const tin=[0x77807f,0x8d5a3a,0x5b7f84,0x9a8a63,0x6f7672]
 make('cerca',0,g=>{
  const r=dice(71);for(const x of [-1.6,0,1.6])bar(g,0x4c3a2c,x,1,-.1,.07,1);for(const y of [.55,1.45])bar(g,0x5a4029,0,y,-.06,.045,1.7,'x')
  for(let i=0;i<4;i++)sheet(g,r,-1.26+i*.84,.02*(i%2),.44,.82+r()*.2,0,tin[(i*2+1)%5])
  pad(g,0x8d6a44,-.5,.9,.11,.8,.07,.03).rotation.z=.3;for(const x of [-1.5,-.7,.4,1.4])leafy(g,r,x,.02,.18,5,.2)
 })
 make('cercaLado',0,g=>{ // zigue-zague para a chapa aparecer na vista de cima
  const r=dice(73);for(let i=0;i<2;i++){sheet(g,r,-.02,-.76+i*1.5,.84,.86+r()*.1,PI/2-.52,tin[i*2+1]);bar(g,0x4c3a2c,.36,.95,-1.45+i*1.5,.075,.95)}
  bar(g,0x4c3a2c,-.36,.95,1.5,.075,.95);leafy(g,r,.35,.02,.3,6,.22);leafy(g,r,.3,.02,-1,5,.2);leafy(g,r,-.3,.02,1.5,5,.2)
 })
 // Metade do portão: pilar com farol e folha de carroceria. s=-1 norte, 1 sul.
 function gate(name,s,open){
  make(name,0,g=>{
   pad(g,0x6f6a60,0,.22,0,.42,.22,.42);pad(g,0x59605f,0,1.45,0,.27,1.25,.27);for(let i=0;i<5;i++)pad(g,i%2?DARK:YELLOW,0,.62+i*.24,.02,.285,.12,.285);pad(g,0x6f6a60,0,2.74,0,.34,.07,.34)
   ell(g,DARK,0,2.86,0,.16,.07,.16,drum);lit(ell(g,open?0x6dffa6:0xff4a30,0,2.98,0,.13,.13,.13),open?0x5fffa0:0xff4a30,1.5);rivets(g,[[-.2,2.5,.28],[.2,2.5,.28],[-.2,.5,.3],[.2,.5,.3]])
   const a=group(g,0,0,open?0:-s*.15);a.rotation.y=open?PI+s*.12:PI-s*-.82
   // Folha: 2,5 de comprimento a partir do pilar, no sentido +x local.
   const q=group(a,1.45,0,0),f=s*-1
   for(const y of [.28,1.12,1.96])pad(q,0x3f464a,0,y,0,1.25,.07,.07);for(const x of [-1.2,0,1.2])pad(q,0x3f464a,x,1.12,0,.07,.9,.07)
   for(const z of [-.07,.07])for(let i=0;i<9;i++)ell(q,mul(i<5?0x2c6a70:0x8d5a3a,i%2?1.08:.88),-1.06+i*.265,1.12,z,.13,.78,.035)
   for(const z of [-.12,.12]){const b=pad(q,0xd9a32f,0,1.12,z,1.35,.06,.02);b.rotation.z=.6;rivets(q,[[-1.1,1.96,z],[0,1.96,z],[1.1,1.96,z],[-1.1,.28,z],[1.1,.28,z]]);ell(q,RUST,.7,.7,z,.3,.2,.01);ell(q,RUST2,-.6,1.5,z,.16,.28,.01)}
   ell(q,DARK,1.1,.12,0,.12,.12,.08)
   if(!open&&s>0){for(let i=0;i<5;i++)ell(q,STEEL,1.25,1.0+.09*sin(i*2),-.18+i*.09,.07,.05,.05,tor).rotation.y=i;pad(q,YELLOW,1.28,.86,.1,.1,.11,.05)}
  })
 }
 gate('portaoN',-1,false);gate('portaoS',1,false);gate('portaoNAberto',-1,true);gate('portaoSAberto',1,true)
 const lever=on=>g=>{
  pad(g,0x6f6a60,0,.12,0,.58,.12,.46);pad(g,YELLOW,0,.5,0,.4,.3,.3);for(let i=0;i<4;i++){const b=block(g,DARK,-.3+i*.2,.5,.302,.045,.27,.006);b.rotation.z=-.5}
  pad(g,DARK,0,.84,0,.34,.07,.26);block(g,0x0e1114,0,.915,0,.07,.006,.22)
  const h=group(g,0,.84,0);h.rotation.set(.25,0,on?-.95:.75);bar(h,STEEL,0,.55,0,.055,.55);bar(h,BONE,.1,.4,0,.02,.35);ell(h,RED,0,1.15,0,.13,.17,.13);ell(h,0xff8a6a,-.04,1.22,.08,.04,.05,.03)
  ell(g,STEEL,.48,.5,.05,.06,.24,.24);for(let i=0;i<8;i++)ell(g,RUST,.52,.5+.22*sin(i*.785),.05+.22*cos(i*.785),.06)
  const l=ell(g,on?0x6dffa6:0xffb13a,-.42,.9,.12,.08);lit(l,on?0x5fffa0:0xffa52e,1.5);bar(g,DARK,-.42,.76,.12,.03,.08)
  cable(g,DARK,[[-.4,.3,.1],[-.8,.1,.2],[-1.1,.03,-.1]],.05);cable(g,0x9fb0b8,[[-.1,.2,-.3],[-.6,.25,-.4],[-1.1,.3,-.5]],.025)
  rivets(g,[[-.34,.72,.28],[.34,.72,.28],[-.34,.28,.28],[.34,.28,.28]])
 }
 make('alavanca',0,lever(false));make('alavancaPuxada',0,lever(true))
 // ------------------------------------------------------------ sucata
 const things={
  gear(g,r,s){const c=[RUST,STEEL,0xa87c28][r()*3|0];ell(g,c,0,0,0,s*.7,s*.7,s*.9,tor);ell(g,mul(c,.8),0,0,0,s*.55,s*.55,s*.09);for(let i=0;i<10;i++){const a=i*PI/5;pad(g,c,cos(a)*s*.95,sin(a)*s*.95,0,s*.13,s*.13,s*.16).rotation.z=a}ell(g,BONE,0,0,s*.1,s*.16,s*.16,s*.08)},
  plate(g,r,s){const c=[0xa33a26,0x2c6a70,YELLOW,0x7b8486,0x8d5a3a][r()*5|0];pad(g,c,0,0,0,s*1.1,s*.8,s*.07);pad(g,mul(c,.75),0,-s*.3,s*.06,s*.9,s*.1,s*.03);rivets(g,[[-s*.9,s*.6,s*.08],[s*.9,s*.6,s*.08],[-s*.9,-s*.6,s*.08],[s*.9,-s*.6,s*.08]]);ell(g,RUST,s*.3,s*.2,s*.065,s*.4,s*.3,s*.03)},
  pipe(g,r,s){const c=r()<.5?STEEL:RUST;bar(g,c,0,0,0,s*.17,s*1.5);for(const y of [-1.4,1.4])bar(g,mul(c,.75),0,y*s,0,s*.23,s*.12);bar(g,0x15171a,0,s*1.53,0,s*.13,s*.01)},
  skull(g,r,s){const c=[0xb9b3a2,0x3f6d78,YELLOW][r()*3|0];pad(g,c,0,0,0,s*.75,s*.62,s*.62);pad(g,DARK,0,0,s*.58,s*.58,s*.26,s*.08);for(const i of [-1,1]){ell(g,0x54403a,i*s*.26,0,s*.66,s*.14,s*.14,s*.06);ell(g,mul(c,.75),i*s*.78,0,0,s*.14,s*.24,s*.24)}for(let i=-2;i<=2;i++)block(g,DARK,i*s*.16,-s*.42,s*.61,s*.04,s*.1,s*.02);bar(g,STEEL,s*.3,s*.85,0,s*.04,s*.28);ell(g,0x8a2f22,s*.3,s*1.15,0,s*.1)},
  arm(g,r,s){ell(g,RUST,0,s*.9,0,s*.3);bar(g,STEEL,0,s*.35,0,s*.16,s*.5);ell(g,YELLOW,0,-s*.2,0,s*.24);bar(g,0x4a5058,s*.12,-s*.7,0,s*.19,s*.42,0,.25);for(const i of [-1,0,1])cable(g,DARK,[[s*.2,-s*1.1,0],[s*(.25+i*.22),-s*1.35,s*.12],[s*(.2+i*.14),-s*1.6,s*.02]],s*.07);cable(g,0xb5432c,[[-s*.1,s*.9,s*.2],[-s*.34,s*.3,s*.25],[-s*.1,-s*.3,s*.2]],s*.05)},
  spring(g,r,s){for(let i=0;i<7;i++)ell(g,i%2?0xa9b0b2:0x8b9296,0,-s*.6+i*s*.2,0,s*.3,s*.3,s*.3,ring).rotation.x=PI/2+.12},
  wheel(g,r,s){ell(g,0x2b2c30,0,0,0,s*.72,s*.72,s*.9,tor);ell(g,BONE,0,0,0,s*.48,s*.48,s*.1);ell(g,RUST,0,0,s*.08,s*.18,s*.18,s*.08);for(let i=0;i<5;i++)ell(g,DARK,cos(i*1.257)*s*.3,sin(i*1.257)*s*.3,s*.1,s*.06)},
  barrel(g,r,s){const c=[0xa33a26,0x2c6a70,0x6f7672][r()*3|0];bar(g,c,0,0,0,s*.52,s*.75);for(const y of [-.74,-.25,.25,.74])bar(g,mul(c,.7),0,y*s,0,s*.55,s*.05);bar(g,mul(c,.55),0,s*.76,0,s*.46,s*.01);ell(g,BONE,s*.2,s*.78,s*.1,s*.09,s*.03,s*.09);ell(g,RUST,s*.1,-s*.1,s*.5,s*.24,s*.34,s*.05)},
  washer(g,r,s){pad(g,0xcfcabb,0,0,0,s*.7,s*.85,s*.62);pad(g,0xa9a594,0,s*.68,s*.6,s*.62,s*.12,s*.05);ell(g,0x59605f,0,-s*.06,s*.62,s*.34,s*.34,s*.3,tor);ell(g,0x1b2a33,0,-s*.06,s*.6,s*.34,s*.34,s*.08);ell(g,0x5f8a9a,-s*.1,s*.06,s*.68,s*.11,s*.07,s*.02);for(const i of [0,1])ell(g,DARK,s*(.3+i*.2),s*.68,s*.66,s*.07);ell(g,RUST,-s*.5,-s*.6,s*.56,s*.18,s*.22,s*.08)},
  fridge(g,r,s){const c=r()<.5?0x8fb0a6:0xd8cfb4;pad(g,c,0,0,0,s*.7,s*1.3,s*.58);pad(g,mul(c,1.08),0,s*.72,s*.56,s*.64,s*.48,s*.08);pad(g,mul(c,1.04),0,-s*.46,s*.56,s*.64,s*.68,s*.08);for(const y of [.4,-.1])pad(g,0xa9b0b2,s*.46,s*y,s*.68,s*.05,s*.16,s*.05);ell(g,RUST,-s*.45,-s*.95,s*.6,s*.2,s*.2,s*.06);pad(g,0xe2b04a,-s*.2,s*.8,s*.65,s*.12,s*.12,s*.01)},
  tv(g,r,s){pad(g,0x6b4429,0,0,0,s*.75,s*.58,s*.5);ell(g,0x1a2226,-s*.14,0,s*.44,s*.5,s*.42,s*.12);ell(g,0x3d5660,-s*.28,s*.14,s*.53,s*.14,s*.08,s*.03);for(const y of [.24,0])ell(g,YELLOW,s*.55,s*y,s*.5,s*.08);for(const i of [-1,1])bar(g,STEEL,i*s*.25,s*.85,0,s*.025,s*.34,0,-i*.5)},
  coil(g,r,s){const c=[0xb5432c,0x2f7077,0xd9793a][r()*3|0];for(let i=0;i<4;i++){const m=ell(g,mul(c,.85+i*.08),s*.05*sin(i*3),i*s*.13,s*.05*cos(i*3),s*(.55-.04*i),s*(.55-.04*i),s*.6,ring);m.rotation.x=PI/2}cable(g,c,[[s*.5,s*.1,0],[s*.85,-s*.1,s*.2],[s*1.1,-s*.35,s*.1]],s*.055)}
 }
 // Monte: miolo escuro e peças reconhecíveis encaixadas na superfície, das maiores para as menores.
 function heap(name,seed,W,D,H,list,weeds=6){
  make(name,0,g=>{
   const r=dice(seed)
   for(let i=0;i<10;i++){const a=i*2.4,d=i/10;ell(g,i%2?0x2f2a28:0x3d332c,cos(a)*W*.6*d,H*.3*(1-d),sin(a)*D*.5*d,W*(.5-.18*d),H*(.62-.3*d),D*(.5-.12*d))}
   for(const [what,x,y,z,s,rx=0,ry=0,rz=0] of list){const a=group(g,x,y,z);a.rotation.set(rx,ry,rz);things[what](a,r,s)}
   // Miudezas na beirada.
   for(let i=0;i<16;i++){const a=r()*PI*2,d=.88+r()*.18,x=cos(a)*W*d,z=sin(a)*D*d;if(i%3)ell(g,[RUST,STEEL,BONE,RUST2][i%4],x,.05,z,.06+r()*.07,.05,.05+r()*.06).rotation.y=a;else ell(g,i%2?STEEL:RUST,x,.05,z,.09,.09,.09,tor).rotation.x=PI/2}
   for(let i=0;i<weeds;i++){const a=i*2.1+r();leafy(g,r,cos(a)*W*.92,.03,sin(a)*D*.95,5,.24)}
  })
 }
 heap('monteRobos',101,1.45,1.05,1.7,[
  ['plate',-.75,.75,.35,.62,-.5,.3,.25],['plate',.8,.7,.3,.6,-.6,-.4,-.3],['barrel',-1.05,.5,-.35,.62,.1,0,.2],['skull',.1,1.5,.1,.62,-.15,-.25,.18],['arm',.95,.95,.55,.62,-.5,.2,-1.1],
  ['gear',-.55,.55,.95,.44,-.45,.15,0],['wheel',.35,.42,1.02,.44,-.5,-.2,0],['pipe',-.75,1.35,-.1,.5,.2,0,.75],['coil',-.15,.95,.75,.38,.5,0,0],['spring',1.3,.4,.3,.42,.3,0,.5],['skull',1.05,.35,.95,.34,-.2,.5,-.5],['arm',-1.15,.35,.65,.46,-1.2,.6,.4]])
 heap('monteCasa',103,1.5,1,1.6,[
  ['fridge',-.8,1.05,-.15,.82,-.08,.28,.1],['washer',.45,.72,.25,.74,-.1,-.25,-.06],['tv',.5,1.75,.05,.52,-.1,-.15,.12],['plate',1.25,.55,.2,.55,-.5,-.6,-.4],['fridge',1.05,.35,-.45,.66,1.35,.2,1.2],
  ['pipe',-.1,.35,.98,.5,.1,0,1.4],['coil',-1.15,.25,.82,.36,.2,0,0],['gear',-.35,.35,.95,.34,-.5,.2,0],['barrel',1.35,.35,.62,.42,.1,.2,1.45],['skull',-.72,2.3,-.1,.3,-.1,.3,-.15]])
 heap('montePneus',107,1.4,1,1.5,[
  ['barrel',-.85,.68,-.2,.78,.05,0,-.06],['barrel',.15,.7,-.35,.8,0,.3,.04],['pipe',.75,1.15,-.1,.7,.25,0,-1.1],['pipe',.7,1.35,.1,.66,.1,.2,-.85],['gear',-.7,1.5,.1,.5,-.9,.3,.1],
  ['wheel',-.75,.45,.75,.55,-.45,.25,0],['wheel',.35,.42,.85,.52,-.55,-.1,0],['wheel',1.15,.4,.5,.52,-.5,-.55,0],['plate',.2,1.15,.45,.5,-.7,.2,.2],['spring',-.15,.3,1.1,.34,.4,0,1.3],['tv',-.05,1.62,-.35,.42,0,.25,-.1]])
 heap('tambores',109,.72,.6,.5,[['barrel',-.36,.55,-.05,.68],['barrel',.42,.5,.1,.62,0,.4,0],['wheel',.05,1.22,-.02,.42,-1.3,.2,0],['coil',-.3,1.12,.1,.26,0,0,0]],4)
 // Gigante sentado: as crianças da casa pintaram um sorriso nele.
 make('gigante',-.15,g=>{
  const r=dice(113)
  for(const i of [-1,1]){pad(g,0x59605f,i*.55,.3,.75,.3,.27,.62);pad(g,0x3a4047,i*.58,.3,1.42,.34,.3,.2);for(const q of [-1,0,1])pad(g,DARK,i*.58+q*.2,.5,1.5,.075,.07,.14);ell(g,RUST,i*.55,.42,.22,.34,.32,.32)}
  const b=group(g,0,.35,-.2);b.rotation.set(-.14,0,.05)
  pad(b,YELLOW,0,.72,0,.88,.66,.56);pad(b,0xa87c28,0,1.34,-.02,.72,.13,.48);pad(b,DARK,0,.12,.05,.6,.16,.46)
  pad(b,0x3a3025,-.18,.72,.52,.42,.36,.06);for(let i=0;i<5;i++)cable(b,[0xb5432c,0x2f7077,0xd9793a,DARK,0xa9b0b2][i],[[-.45+i*.13,.92,.56],[-.5+i*.17,.6,.72],[-.4+i*.12,.42-.06*i,.62]],.035)
  rivets(b,[[-.76,1.22,.5],[.76,1.22,.5],[-.76,.24,.5],[.76,.24,.5],[.5,1.22,.55]]);rust(b,[[.6,.42,.5,.2,.28,.06],[-.7,1.1,.42,.14,.2,.1]])
  for(let i=0;i<4;i++)block(b,DARK,.56,.62+i*.1,.555,.16,.022,.006)
  // Braço direito caído; o esquerdo só tem os fios.
  ell(b,RUST,.98,1.08,0,.32);const a=group(b,1.05,1.05,.05);a.rotation.set(-.5,0,.28);pad(a,0x59605f,.05,-.5,0,.22,.42,.24);ell(a,YELLOW,.05,-.95,.05,.25);pad(a,0x4a5058,.05,-1.05,.45,.23,.22,.42);for(const q of [-1,0,1])pad(a,DARK,.05+q*.15,-1.12,.98,.06,.07,.18)
  ell(b,RUST2,-.95,1.08,0,.24);for(let i=0;i<5;i++)cable(b,i%2?0xb5432c:DARK,[[-1.05,1.1,-.1+i*.06],[-1.3,1-.1*i,.02*i],[-1.25-.05*i,.6-.1*i,.1+.05*i]],.035)
  const h=group(b,.02,1.78,.08);h.rotation.set(.12,-.2,-.2);pad(h,0xb9b3a2,0,0,0,.56,.42,.44);pad(h,0x8f8a7c,0,.38,-.02,.5,.08,.4);for(const i of [-1,1]){ell(h,DARK,i*.22,.07,.42,.16,.16,.07);ell(h,0x4c5a60,i*.22,.07,.46,.1,.1,.05);ell(h,0x7c8d94,i*.22-.03,.11,.5,.03);ell(h,RUST,i*.58,0,0,.1,.18,.18)}
  for(let i=0;i<7;i++){const q=(i-3)/3;ell(h,0xf4f0e2,q*.24,-.24+.09*q*q,.45,.042,.026,.014)};for(const i of [-1,1])ell(h,0xe88a72,i*.4,-.14,.43,.06,.045,.015)
  bar(h,STEEL,-.2,.6,0,.025,.18);ell(h,0x8a2f22,-.2,.8,0,.07)
  leafy(h,r,.28,.44,.05,9,.26);for(const [x,z] of [[.2,.15],[.42,-.02],[.3,.28]]){for(let i=0;i<5;i++)ell(h,0xf2ead8,x+cos(i*1.257)*.06,.6,z+sin(i*1.257)*.06,.04,.02,.04);ell(h,YELLOW,x,.615,z,.03)}
  leafy(g,r,-1,.05,.5,9,.34);leafy(g,r,1.1,.05,-.3,7,.3);leafy(g,r,0,.03,1.6,6,.24)
  cable(g,LEAF,[[-1,.1,.3],[-.95,.8,.35],[-.6,1.2,.45],[-.35,1.5,.4]],.035);for(let i=0;i<6;i++)ell(g,LEAF2,-1+i*.13,.3+i*.22,.42,.1,.05,.07).rotation.z=i
 })
 // Carrinho sem rodas, em cima de blocos; a horta tomou conta do motor.
 make('carro',0,g=>{
  const r=dice(127),c=0x4f8f92,c2=mul(c,.78)
  for(const x of [-1.15,1.1])for(const z of [-.55,.55]){pad(g,0x8f8a80,x,.14,z,.26,.13,.17);pad(g,0x7c776d,x,.38,z,.22,.11,.15)}
  pad(g,c,0,.78,0,1.8,.3,.8);ell(g,c,-1.3,.86,0,.58,.34,.78);ell(g,c,1.3,.84,0,.6,.34,.78);pad(g,c2,0,.55,0,1.72,.1,.76)
  pad(g,c,.12,1.28,0,.86,.3,.66);ell(g,c,.12,1.5,0,.9,.22,.66);pad(g,mul(c,1.1),.12,1.62,0,.6,.06,.5)
  for(const s of [-1,1]){pad(g,0x16252b,-.3,1.28,s*.66,.32,.19,.02);pad(g,0x16252b,.48,1.28,s*.66,.34,.19,.02);ell(g,0x4d7680,-.42,1.36,s*.685,.1,.06,.01);block(g,c2,.05,.86,s*.81,.012,.26,.006);ell(g,BONE,.25,.94,s*.83,.1,.025,.025)}
  const w=pad(g,0x16252b,-.72,1.28,0,.03,.2,.54);w.rotation.z=-.35;pad(g,0x16252b,.98,1.28,0,.03,.18,.54).rotation.z=.35
  for(const s of [-1,1])for(const x of [-1.15,1.1]){ell(g,0x14171a,x,.58,s*.74,.38,.34,.1);ell(g,RUST,x,.56,s*.83,.12,.12,.04)}
  // Capô aberto com alface no lugar do motor.
  ell(g,0x2a1d15,-1.3,1.1,0,.42,.1,.52);leafy(g,r,-1.3,1.18,0,22,.44);const h=pad(g,mul(c,1.06),-.92,1.52,0,.045,.44,.6);h.rotation.z=.32
  for(const z of [-.5,.5]){ell(g,0xa9b0b2,-1.84,.9,z,.07,.17,.17);ell(g,z>0?0xf0e6c0:0x2a2d30,-1.89,.9,z,.05,.13,.13)}
  pad(g,0xa9b0b2,-1.88,.6,0,.07,.08,.78);pad(g,0xa9b0b2,1.88,.6,0,.07,.08,.78);ell(g,0xa33a26,1.84,.86,.55,.05,.11,.1)
  rust(g,[[-.55,.74,.8,.24,.14,.03],[.85,.7,.8,.3,.18,.03],[1.5,.92,.66,.22,.16,.14],[.6,1.68,.2,.22,.03,.2],[-.1,.6,.81,.3,.08,.02]])
  pad(g,0xe2b04a,.5,.92,.82,.17,.1,.01);leafy(g,r,1.5,.02,.9,8,.28);leafy(g,r,-.3,.02,.95,7,.24);leafy(g,r,-1.7,.02,.85,6,.24)
  tire(g,.6,1.8,-.05,.36);tire(g,.63,2,-.03,.35,0x35363a)
 })
 // Esconderijo de criança: lona esticada em canos. O viajante cabe embaixo.
 make('toca',0,g=>{
  const r=dice(131)
  for(const [x,z,h] of [[-1.15,-.65,.95],[1.15,-.65,.95],[-1.2,.7,.66],[1.2,.7,.66]]){bar(g,RUST2,x,h,z,.05,h);ell(g,RUST,x,h*2,z,.07)}
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){const u=(i-4)/4,v=j/4,sag=.16*(1-u*u)*sin(v*PI),y=1.9-.56*v-sag+.05*abs(u),m=pad(g,mul(i%2?0xc46a38:0xe0c48c,.92+r()*.14),u*1.1,y,-.68+v*1.42,.16,.035,.22);m.rotation.x=.38+(.5-v)*.55*(1-u*u)*-1;m.rotation.z=-u*.08}
  for(let i=0;i<9;i++)pad(g,i%2?0xa9552b:0xc9ab70,(i-4)*.275,1.16+.05*sin(i*2)-.1*(1-((i-4)/4)**2),.8,.135,.15,.03)
  // Remendo de estrela: marca das brincadeiras de esconde-esconde da casa.
  for(let i=0;i<5;i++){const a=i*1.257+PI/2;const q=pad(g,0xf4ecd4,.5+cos(a)*.11,1.64,.02-sin(a)*.11,.11,.02,.045);q.rotation.set(.3,a,0)}
  cable(g,CREAM,[[1.2,1.3,.7],[1.5,.6,1],[1.62,.04,1.1]],.02);cable(g,CREAM,[[-1.2,1.3,.7],[-1.5,.6,1],[-1.62,.04,1.1]],.02)
  pad(g,0x8d6a44,-.95,.2,-.5,.24,.2,.2);pad(g,0xa98355,-.95,.41,-.5,.23,.02,.19)
 })
 make('barco',.0,g=>{ // bote da represa virado para secar
  for(const x of [-.95,.95]){pad(g,WOOD2,x,.16,0,.1,.16,.7)}
  for(let j=0;j<9;j++){const a=(j/8)*PI,c=j%2?0xb5432c:0xc9553a;for(let i=-4;i<=4;i++){const u=i/4,k=Math.sqrt(1-u*u*.82);pad(g,mul(j<2||j>6?0xe6dcc0:c,.9+.03*(i+4)),u*1.6,.34+sin(a)*.58*k,cos(a)*.74*k,.24,.075,.13).rotation.x=-a+PI/2}}
  pad(g,0x6e4a2f,0,.95,0,1.5,.05,.05);pad(g,CUT,.2,.5,.86,1.5,.035,.035).rotation.z=.1;pad(g,CUT,1.55,.64,.88,.28,.1,.025).rotation.z=.1
  for(const x of [-1.2,-.4,.4,1.2])nail(g,x,.6,.74)
 })
 // ------------------------------------------------------------ marcos do quintal
 make('varal',0,g=>{
  for(const s of [-1,1]){bar(g,WOOD2,s*2,1.15,0,.07,1.15);pad(g,WOOD,s*2,2.2,0,.06,.06,.4);pad(g,WOOD2,s*2,.06,0,.09,.06,.38)}
  cable(g,CREAM,[[-2,2.22,.2],[0,2.02,.2],[2,2.22,.2]],.018);cable(g,CREAM,[[-2,2.22,-.2],[0,2.06,-.2],[2,2.22,-.2]],.018)
  // Lençol remendado, túnica do viajante, meias e um cachecol vermelho.
  for(let i=0;i<8;i++){const x=-1.62+i*.19,y=1.3+.05*sin(i*2.2);pad(g,i%2?0xeee4cc:0xdcd0b4,x,y,.2+.05*sin(i*1.9),.11,.78,.03)}pad(g,0xcf5a3c,-1.3,1.1,.27,.17,.16,.02);pad(g,0x3f7d78,-.72,.84,.27,.15,.14,.02)
  for(const [x,c] of [[.28,TEAL],[1.52,0xe2b04a]]){ell(g,c,x,1.55,.2,.27,.42,.1);ell(g,mul(c,.85),x,1.2,.2,.31,.14,.11);for(const s of [-1,1]){const m=ell(g,c,x+s*.3,1.72,.2,.12,.26,.09);m.rotation.z=s*.7}ell(g,mul(c,.6),x,1.93,.2,.13,.05,.07)}
  pad(g,RED,.82,1.62,.2,.1,.42,.035);pad(g,0xe2492f,.94,1.7,.22,.08,.36,.03);for(const q of [-1,0,1])ell(g,RED,.82+q*.06,1.16,.2,.02,.06,.02)
  for(const x of [1.0,1.16]){ell(g,0xe9dcc0,x+.02,1.72,-.2,.06,.22,.05);ell(g,0xcf5a3c,x+.05,1.5,-.18,.1,.06,.06)}
  for(const x of [-1.6,-.4,.1,.46,.8,1.35,1.7])pad(g,CUT,x,2.1,.22,.018,.06,.03)
  ell(g,0x9a7040,1.75,.2,.35,.3,.2,.24,drum);ell(g,0xe9dcc0,1.75,.4,.35,.26,.08,.2)
 })
 make('agua',0,g=>{ // caixa d'água de tábuas
  const r=dice(139);for(const i of [-1,1])for(const z of [-1,1]){const m=bar(g,WOOD2,i*.95,1.5,z*.8,.1,1.5,0,i*.06);pad(g,0x6f6a60,i*1.03,.08,z*.8,.2,.09,.2)}
  for(const y of [.9,2])for(const [a,b] of [[1,.8],[1,-.8]]){const m=bar(g,WOOD,0,y,b,.05,1.05,'x',b>0?.5:-.5)}
  pad(g,WOOD,0,3,0,1.25,.09,1.05);for(let i=0;i<22;i++){const a=i*PI/11;const m=pad(g,mul(0x8a6a48,.85+r()*.3),cos(a)*1.08,4,sin(a)*1.0,.165,.95,.06);m.rotation.y=-a+PI/2}
  for(const y of [3.4,4,4.6]){const m=ell(g,STEEL,0,y,0,1.13,1.05,.8,ring);m.rotation.x=PI/2}
  ell(g,0x3b3733,0,4.9,0,1,.05,.95,drum);ell(g,0x6f7672,0,5.35,0,1.32,.45,1.22,cone);for(let i=0;i<14;i++){const a=i*PI/7;const m=bar(g,i%3?0x59605f:RUST,cos(a)*.66,5.33,sin(a)*.6,.03,.02)}
  bar(g,STEEL,1.35,2.2,.3,.06,2);cable(g,STEEL,[[1.35,4.2,.3],[1.3,4.5,.3],[1,4.5,.3]],.06);for(let i=0;i<9;i++)bar(g,WOOD3,-1.2,.5+i*.36,1.0,.03,.2,'x');for(const s of [-1,1])bar(g,WOOD3,-1.2+s*.2,1.95,1.0,.035,1.95)
  ell(g,RED,.0,3.75,1.06,.14,.14,.04);pad(g,0xe6dcc0,0,4.15,1.05,.4,.2,.03);leafy(g,r,-.9,.05,.9,8,.3);leafy(g,r,1,.05,.9,8,.3)
 })
 make('moinho',.35,g=>{ // cata-vento de chapa feito pela Nara
  const r=dice(149);for(const i of [-1,1])for(const z of [-1,1]){const m=ell(g,STEEL,i*.5,2.1,z*.4,.05,2.15,.05,drum);m.rotation.set(-z*.13,0,i*.17);pad(g,0x6f6a60,i*.86,.07,z*.7,.16,.08,.16)}
  for(let i=0;i<4;i++){const y=.7+i*.95,w=.75-i*.17;for(const z of [-1,1]){bar(g,RUST,0,y,z*w*.8,.03,w,'x');bar(g,0x8b9296,0,y+.45,z*w*.72,.022,w*1.1,'x',(i%2?.6:-.6))}}
  pad(g,DARK,0,4.35,0,.2,.18,.4);const w=group(g,0,4.4,.55);w.rotation.x=-.12
  for(let i=0;i<12;i++){const a=group(w);a.rotation.z=i*PI/6;const b=pad(a,[0xb5432c,0xe6dcc0,0x3f7d78,0xe2b04a][i%4],0,.98,0,.19,.48,.025);b.rotation.y=.45;bar(a,STEEL,0,.5,0,.025,.5)}
  for(const q of [.62,1.38])ell(w,0x8b9296,0,0,-.02,q,q,.4,ring).scale.z=q*.3;ell(w,YELLOW,0,0,.08,.17,.17,.12)
  bar(g,STEEL,0,4.4,-.8,.035,.6,'z');pad(g,0xb5432c,0,4.55,-1.5,.03,.42,.4);pad(g,0xe6dcc0,0,4.55,-1.5,.04,.1,.3);leafy(g,r,.6,.05,.8,9,.3);leafy(g,r,-.8,.05,.5,7,.28)
 })
 const pole=on=>g=>{pad(g,0x6f6a60,0,.12,0,.28,.12,.28);bar(g,WOOD2,0,1.7,0,.08,1.65);for(let i=0;i<3;i++)bar(g,DARK,0,.5+i*.16,0,.09,.03);cable(g,DARK,[[0,3.3,0],[.15,3.6,.1],[.5,3.55,.25]],.04);ell(g,0x3f7d78,.55,3.42,.28,.3,.12,.3);const b=ell(g,on?0xfff0b0:0x8a8468,.55,3.3,.28,.14,.12,.14);if(on)lit(b,0xffd98a,1.7);cable(g,DARK,[[-.02,3.2,.06],[-.1,1.8,.1],[-.02,.3,.1]],.02);pad(g,YELLOW,0,1.5,.09,.16,.1,.02)}
 make('poste',0,pole(false));make('posteAceso',0,pole(true))
 return out
}

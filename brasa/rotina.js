// Vida no acampamento do pátio: Jade e Seu Tonho andam, trabalham, conversam e notam o viajante.
// Também monta os objetos que explicam por que moram ali. Roda sem WebGL (só three e patio.js).
import * as T from './three.module.min.js'
import {JADE,TONHO,FIRE} from './patio.js?v=prologo'
const {sin,cos,PI,abs,min,max,hypot,atan2}=Math,clamp=(x,a,b)=>max(a,min(b,x)),diff=(a,b)=>atan2(sin(a-b),cos(a-b))
export const AREA={x0:-310,x1:-288,z0:-12,z1:12}
const CHAIR={x:-294.9,z:2.4}
const toward=(a,b)=>atan2(b.x-a.x,b.z-a.z)
// Pontos com motivo. pose: quadril, joelho, inclinação do tronco. via: passagem obrigatória na ida e na volta.
const POSE={pe:[0,0,0],agacha:[-1.1,1.9,.3],cadeira:[-1.45,1.45,-.06],chao:[-1.5,.22,.06]}
export const SPOTS={
 jade:{
  bancada:{x:-300.3,z:-4.6,face:-2.35,act:'martelar',say:'Só mais um fio e pronto.'},
  gerador:{x:-293.4,z:-4.2,face:2.4,act:'puxar',pose:'agacha',say:'Pega, vai… pega!'},
  antena:{x:-304.2,z:-7.5,face:-2.4,act:'subir',say:'Alô, norte? Aqui é o pátio.',via:[{x:-303.7,z:-4.6}]},
  cadeira:{x:CHAIR.x,z:CHAIR.z,face:-1.25,act:'esperar',pose:'cadeira',say:'Escreve quando puder, filho.'}
 },
 tonho:{
  banca:{x:-302,z:5.2,face:.15,act:'arrumar',say:'Parafuso bom, preço justo!'},
  fogueira:{x:-298.9,z:2.5,face:1.9,act:'mexer',pose:'agacha',say:'Falta uma pitada de sal.'},
  roda:{x:-302.5,z:6.5,face:-1.75,act:'consertar',pose:'agacha',say:'Essa roda já viu o mundo.'},
  cobertor:{x:-300.4,z:8.7,face:.25,act:'descansar',pose:'chao',say:'Só vou fechar um olho.'}
 }
}
const PLAN={jade:['bancada','gerador','bancada','antena','cadeira'],tonho:['banca','fogueira','banca','roda','cobertor']}
// Conversas por etapa da história: quem começa, o que diz e a resposta do outro.
export const TALKS=[
 [['tonho','Jade, vem vindo alguém?','Só a raposa faz tanto barulho.'],['jade','Esses pneus não secam nunca.','Nem o meu joelho, Jade.']],
 [['tonho','Onze noites parado. Recorde!','E a sopa nunca foi tão boa.'],['jade','Molhei bem aquela passagem.','Bem até demais, dona Jade.']],
 [['tonho','A passagem abriu, Jade!','Cuidado com o Guindaste.'],['jade','O rádio grande está logo ali.','E o guindaste também.']],
 [['jade','O Guindaste calou de vez.','Posso vender as peças dele?'],['tonho','Que silêncio bom.','Dá até pra ouvir a costa.']],
 [['jade','Aquela gravação não me sai…','Come alguma coisa primeiro.'],['tonho','Duas vozes no rádio, é?','Uma delas era de gente.']],
 [['jade','Hoje eu chamo o norte de novo.','Um dia ele responde. Vai ver.'],['tonho','Vou fazer sopa pra três.','Pra quatro. A raposa conta.']]
]
export const stage=s=>!s?0:s.told?5:s.radio?4:s.crane?3:s.path?2:s.met?1:0
// Separa as pernas do corpo de person() em quadril e joelho, sem mexer em gente.js.
export function legs(n){
 if(n.hips)return n.hips
 const out=[]
 for(const s of [-1,1]){
  const mine=n.chest.children.filter(m=>m.isMesh&&m.position.y<-.45&&abs(m.position.x-s*.21)<.03)
  if(!mine.length)continue
  const hip=new T.Group(),knee=new T.Group();hip.position.set(s*.21,-.34,0);knee.position.set(0,-.3,0);n.chest.add(hip);hip.add(knee)
  for(const m of mine){const low=m.position.y<-.6,to=low?knee:hip;to.add(m);m.position.set(m.position.x-s*.21,m.position.y+(low?.64:.34),m.position.z)}
  out.push({hip,knee})
 }
 return n.hips=out
}
const mats=new Map(),ball=new T.SphereGeometry(1,16,10),rod=new T.CylinderGeometry(1,1,2,10)
const mat=c=>{let m=mats.get(c);if(!m)mats.set(c,m=new T.MeshStandardMaterial({color:c,roughness:.8,userData:{liso:true}}));return m}
function blob(p,c,x,y,z,a,b=a,d=a,g=ball){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m}
export function routines(folk,{fire=FIRE,step}={}){
 let seed=5081
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 const who=folk.filter(n=>SPOTS[n.id]),chatter=[],props={}
 const list=who.map(n=>{
  const plan=PLAN[n.id],s=SPOTS[n.id][plan[0]],base=n.animate,hips=legs(n)
  // n.pos é o mesmo objeto de n.at (JADE/TONHO): colisão, rótulos e conversa acompanham.
  const pos=n.pos=n.at;pos.x=s.x;pos.z=s.z;pos.y=0
  const m={n,base,hips,pos,i:0,spot:s,name:plan[0],path:[],wait:n.id==='jade'?7:11,phase:0,walk:0,pose:[0,0,0],look:0,head:s.face,stuck:0,visited:new Set([plan[0]]),speed:n.id==='jade'?1.15:.9,body:s.face,seen:false}
  n.face=s.face
  // Retrato e conversa usam a pose original, em pé.
  n.animate=(t,look,talk)=>{for(const h of m.hips){h.hip.rotation.x=0;h.knee.rotation.x=0}n.chest.rotation.x=0;base(t,look,talk)}
  return m
 })
 // Ferramenta na mão do Tonho e a cadeira da Jade (3D ao vivo, para sentar com profundidade certa).
 const tool=new T.Group(),tonho=list.find(m=>m.n.id==='tonho')
 if(tonho?.n.arms[1]){blob(tool,0x8a5730,0,.18,0,.045,.3,.045,rod);blob(tool,0x9fb0b8,0,.48,0,.11,.08,.08);tool.position.set(.03,-.3,.1);tool.rotation.x=1.25;tonho.n.arms[1].fore.add(tool)}
 const scene=who[0]?.root.parent
 if(scene){const c=chair();c.position.set(CHAIR.x,0,CHAIR.z);c.rotation.y=SPOTS.jade.cadeira.face;c.visible=false;scene.add(c);props.cadeira=c}
 let next=5,level=-1,turn=0,reply=null
 function say(m,text,life=2.8){
  const k=chatter.findIndex(b=>b.id===m.n.id);if(k>=0)chatter.splice(k,1)
  chatter.push({id:m.n.id,text,color:m.n.color,age:0,life,m})
 }
 function go(m){
  const plan=PLAN[m.n.id],from=m.spot
  m.i=(m.i+1)%plan.length;m.name=plan[m.i];m.spot=SPOTS[m.n.id][m.name]
  m.path=[...(from.via?[...from.via].reverse():[]),...(m.spot.via||[]),m.spot];m.stuck=0;m.seen=false
 }
 // Um passo em direção ao próximo ponto, contornando fogo, colega e viajante.
 function move(m,dt,p){
  const to=m.path[0],o=m.pos,d=hypot(to.x-o.x,to.z-o.z),len=min(d,m.speed*dt)
  if(d<.06){m.path.shift();m.stuck=0;return 0}
  const solid=[[fire.x,fire.z,1.4]]
  for(const b of list)if(b!==m)solid.push([b.pos.x,b.pos.z,1.15])
  if(p)solid.push([p.x,p.z,1.1])
  const dir=atan2(to.x-o.x,to.z-o.z)
  for(const a of [0,.5,-.5,1,-1,1.5,-1.5]){
   const x=clamp(o.x+sin(dir+a)*len,AREA.x0,AREA.x1),z=clamp(o.z+cos(dir+a)*len,AREA.z0,AREA.z1)
   // Só recusa o passo que entra mais fundo em algo: quem já está perto consegue sair.
   if(solid.every(([cx,cz,r])=>{const h=hypot(x-cx,z-cz);return h>=r||h>=hypot(o.x-cx,o.z-cz)})){
    o.x=x;o.z=z;m.body=dir+a;if(a)m.stuck+=dt;else m.stuck=max(0,m.stuck-dt);return len
   }
  }
  m.stuck+=dt;return 0
 }
 function update(dt,t,p,story,busy){
  dt=min(dt,.1)
  const lv=stage(story);if(lv!==level){if(level>=0)next=min(next,1.5);level=lv;turn=0;reply=null}
  if(busy){chatter.length=0;reply=null}
  for(const m of list){
   const n=m.n,o=m.pos,d=p?hypot(p.x-o.x,p.z-o.z):99,walking=m.path.length>0,close=d<2.6||busy&&d<3.4
   let moved=0,act=0
   if(!busy){
    if(walking){
     if(d>=2.4)moved=move(m,dt,p)
     if(m.stuck>6){go(m);m.stuck=0}
     if(!m.path.length){m.wait=9+rnd()*8;m.visited.add(m.name)}
    }else if(d>=2.6){
     m.wait-=dt
     if(!m.seen&&m.wait<6){m.seen=true;if(rnd()<.45&&!chatter.length&&m.spot.say)say(m,m.spot.say)}
     if(m.wait<=0)go(m);else act=1
    }
   }
   const still=!m.path.length,want=still&&!close?POSE[m.spot.pose||'pe']:POSE.pe
   for(let i=0;i<3;i++)m.pose[i]+=(want[i]-m.pose[i])*min(1,dt*5)
   const low=abs(m.pose[0])>.35
   // Para onde o corpo e a cabeça apontam.
   if(still)m.body=d<4&&!low&&!(m.spot.act==='esperar'&&!close)?toward(o,p):m.spot.face
   else if(d<2.4)m.body=toward(o,p)
   m.walk+=((moved>0?1:0)-m.walk)*min(1,dt*8);m.phase+=moved*5.2
   if(step&&moved&&Math.floor(m.phase/PI)!==Math.floor((m.phase-moved*5.2)/PI))step(o.x,o.z,n)
   m.base(t,m.body,0)
   m.look+=((d<4?clamp(diff(toward(o,p),n.face),-1.15,1.15):0)-m.look)*min(1,dt*6)
   pose(m,t,act&&d>=4?1:act&&d>=2.8?.5:0,d<4)
   n.root.position.set(o.x,n.root.position.y,o.z)
  }
  if(props.cadeira)props.cadeira.visible=who[0].root.visible
  if(!busy){
   for(let i=chatter.length;i--;)if((chatter[i].age+=dt)>chatter[i].life)chatter.splice(i,1)
   if(reply&&(reply.in-=dt)<=0){say(reply.m,reply.text);reply=null}
   next-=dt
   const a=list[0],b=list[1]
   // Só conversam quando nenhum dos dois está longe demais para se ouvir nem falando com o viajante.
   if(next<=0&&a&&b){
    if(!chatter.length&&hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)<12&&(!p||[a,b].every(m=>hypot(p.x-m.pos.x,p.z-m.pos.z)>2.6))){
     const [id,line,back]=TALKS[level][turn++%TALKS[level].length],first=list.find(m=>m.n.id===id),other=first===a?b:a
     say(first,line);reply={in:3,m:other,text:back};next=16+rnd()*10
    }else next=1
   }
  }
 }
 function pose(m,t,work,aware){
  const {n,hips,walk}=m,[h,k,lean]=m.pose,s=sin(m.phase),arm=n.arms,A=arm[1],B=arm[0]
  hips.forEach((l,i)=>{const q=i?1:-1;l.hip.rotation.x=h+q*s*.62*walk;l.knee.rotation.x=k+max(0,-q*cos(m.phase))*.95*walk})
  // Os pés ficam no chão: o corpo desce o quanto as pernas dobram.
  const drop=hips.length?max(0,.66-.3*cos(h)-.36*cos(h+k)):0
  n.root.position.y=-drop*(1-walk*.3)
  n.chest.rotation.x=lean+.09*walk;n.chest.rotation.z+=s*.055*walk;n.chest.position.y+=abs(cos(m.phase))*.07*walk
  if(!arm[1])return
  if(walk>.05)arm.forEach(({arm,fore},i)=>{const q=i?1:-1;arm.rotation.x+=(-q*s*.6-arm.rotation.x)*walk;fore.rotation.x+=(-.55-fore.rotation.x)*walk})
  const set=(a,x,f,z)=>{a.arm.rotation.x+=(x-a.arm.rotation.x)*work;a.fore.rotation.x+=(f-a.fore.rotation.x)*work;if(z!==undefined)a.arm.rotation.z+=(z-a.arm.rotation.z)*work}
  const beat=sin(t*.8)>-.55?1:0
  if(work){
   const act=m.spot.act,nod=v=>n.head.rotation.x+=v*work
   if(act==='martelar'){set(A,-.85-.55*beat*max(0,sin(t*8)),-.8+.35*beat*sin(t*8),.15);set(B,-.8,-.75,-.12);nod(.28)}
   if(act==='puxar'){const u=pow3(max(0,sin(t*2.1)));set(A,-1.15+1.2*u,-.4-1.3*u,.3);set(B,-1,-.5);nod(.2)}
   if(act==='subir'){const u=sin(t*2.4);set(A,-2.25-.45*max(0,u),-.35,.35);set(B,-2.25-.45*max(0,-u),-.35,-.35);nod(-.4);n.root.position.y+=.09*abs(u)*work}
   if(act==='esperar'){const u=max(0,sin(t*.45));set(A,-.5,-1.05,.08);set(B,-.5,-1.05,-.08);nod(-.25*u);n.head.rotation.y+=-.4*u*work*(aware?0:1)}
   if(act==='arrumar'){const u=sin(t*1.9);set(A,-.9-.35*max(0,u),-.75,.2+.3*sin(t*.95));set(B,-.9-.35*max(0,-u),-.75,-.2+.3*sin(t*.95));nod(.22)}
   if(act==='mexer'){set(A,-1.05+.22*sin(t*4),-.55,.05+.25*cos(t*4));set(B,-.55,-.9);nod(.2)}
   if(act==='consertar'){const u=pow3(max(0,sin(t*5)))*beat;set(A,-1.35+.6*u,-.5-.5*u,.15);set(B,-1.1,-.4,-.1);nod(.15)}
   if(act==='descansar'){set(A,-.55,-1.2,-.1);set(B,-.55,-1.2,.1);nod(.22+.1*sin(t*1.2));for(const l of n.lids)l.scale.y+=(.08-l.scale.y)*work}
  }
  n.head.rotation.y+=m.look
  tool.visible=!!tonho&&!m.path.length&&(tonho.spot.act==='mexer'||tonho.spot.act==='consertar')&&tonho.pose[0]<-.35
 }
 const pow3=v=>v*v*v
 // Balões de uma linha acima de quem fala.
 const widths=new Map()
 function labels(ctx,screen,S,t){
  for(const b of chatter){
   const o=b.m.pos;if(!b.m.n.root.visible)continue
   let [x,y]=screen({x:o.x,z:o.z,y:0});const W=ctx.canvas.width/(ctx.getTransform?.().a||1)
   if(x<-40||x>W+40)continue
   ctx.save();ctx.font='800 13px Brasa,system-ui';ctx.textAlign='center';ctx.textBaseline='alphabetic'
   let w=widths.get(b.text);if(!w)widths.set(b.text,w=ctx.measureText(b.text).width+20)
   const a=clamp(min(b.age*6,(b.life-b.age)*4),0,1),cx=clamp(x,w/2+6,W-w/2-6),by=y-S*2.35-52
   ctx.globalAlpha=a;ctx.fillStyle='#fff6e0';ctx.strokeStyle='#2a1c14';ctx.lineWidth=2
   ctx.beginPath();ctx.roundRect(cx-w/2,by,w,24,10);ctx.fill();ctx.stroke()
   const tx=clamp(x,cx-w/2+14,cx+w/2-14);ctx.beginPath();ctx.moveTo(tx-6,by+23);ctx.lineTo(tx,by+31);ctx.lineTo(tx+6,by+23);ctx.fill();ctx.stroke();ctx.fillRect(tx-5,by+20,10,3.5)
   ctx.fillStyle=b.color;ctx.fillRect(cx-w/2+8,by+20,w-16,2)
   ctx.fillStyle='#2a1c14';ctx.fillText(b.text,cx,by+16);ctx.restore()
  }
 }
 return {update,labels,chatter,props,state:list}
}
// ---------------------------------------------------------------- objetos do acampamento
const soft=new T.BoxGeometry(2,2,2,6,6,6)
{
 const q=soft.attributes.position,nr=soft.attributes.normal,r=.3,v=new T.Vector3(),c=new T.Vector3()
 for(let i=0;i<q.count;i++){
  v.fromBufferAttribute(q,i)
  for(const k of ['x','y','z']){const a=abs(v[k]);if(a>.01&&a<.99)v[k]=Math.sign(v[k])*(a<.5?1-r:1-r*.45)}
  c.copy(v).clampScalar(-1+r,1-r);v.sub(c).normalize();nr.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(c);q.setXYZ(i,v.x,v.y,v.z)
 }
}
const drum=new T.CylinderGeometry(1,1,2,24),ring=new T.TorusGeometry(1,.16,10,30),fat=new T.TorusGeometry(1,.34,12,28),pot=new T.SphereGeometry(1,24,14,0,PI*2,PI*.3,PI*.7)
const glow=c=>{let m=mats.get('g'+c);if(!m)mats.set('g'+c,m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.75}));return m}
const pad=(p,c,x,y,z,a,b,d)=>blob(p,c,x,y,z,a,b,d,soft),cyl=(p,c,x,y,z,r,h,d=r)=>blob(p,c,x,y,z,r,h,d,drum)
// Barra redonda entre dois pontos.
function bar(p,c,a,b,r=.05){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),m=blob(p,c,0,0,0,r,u.distanceTo(v)/2,r,drum)
 m.position.copy(u).add(v).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return m
}
function cable(p,c,pts,r=.04){const m=blob(p,c,0,0,0,1,1,1,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),24,r,6));return m}
const lit=(p,c,x,y,z,a,b,d,g=ball)=>{const m=blob(p,c,x,y,z,a,b,d,g);m.material=glow(c);return m}
function plant(p,x,y,z,s=1){for(let i=0;i<9;i++){const a=i*2.4,r=.17*s*(i%3)/2;const l=blob(p,i%2?0x4f9a4a:0x6fb552,x+cos(a)*r,y+(.06+.03*(i%4))*s,z+sin(a)*r,.07*s,.15*s,.04*s);l.rotation.set(sin(a)*.7,0,-cos(a)*.7)}}
function chair(){
 const g=new T.Group(),wood=0x9a6a3c,dark=0x5c3c22
 for(const x of [-.38,.38])for(const z of [-.24,.3])bar(g,dark,[x,0,z],[x*.9,.22,z*.9],.055)
 pad(g,wood,0,.23,.03,.46,.06,.36);pad(g,0xb64a36,0,.3,.05,.38,.05,.29)
 for(const x of [-.4,.4]){bar(g,dark,[x,.2,-.3],[x*1.05,1.05,-.5],.055);pad(g,wood,x*1.18,.55,.04,.07,.04,.34);bar(g,dark,[x*1.18,.25,.26],[x*1.18,.55,.26],.04)}
 for(const y of [.7,.95])bar(g,wood,[-.42,y,-.43-(y-.7)*.2],[.42,y,-.43-(y-.7)*.2],.06)
 return g
}
export function campProps(){
 const out={},make=(name,yaw,draw)=>{const o=new T.Group(),g=new T.Group();o.add(g);g.rotation.y=yaw;draw(g);out[name]=o}
 make('casa',.16,g=>{ // contêiner convertido da Jade
  const c=0x2f7f7a,c2=0x1f5a58,c3=0x3f9a90,trim=0xd9a32f
  pad(g,0x3a3f44,0,.1,0,2.55,.1,1.05);pad(g,c,0,1.4,0,2.5,1.22,1)
  for(let i=-12;i<=12;i++){const x=i*.197;if(x>-.85&&x<.75||x>1.1&&x<2.1)continue;pad(g,i%2?c3:c2,x,1.4,1.02,.045,1.13,.03)}
  for(const x of [-2.5,2.5])for(const z of [-1,1]){pad(g,c2,x,1.4,z,.09,1.26,.09);for(const y of [.18,2.64])pad(g,0x3a3f44,x,y,z,.13,.11,.13)}
  pad(g,c2,0,2.65,0,2.55,.07,1.05);for(let i=-7;i<=7;i++)pad(g,0x2b6a66,i*.34,2.73,0,.06,.025,.98)
  for(const z of [-.5,0,.5])cyl(g,c2,2.53,1.4,z,.03,1.15)
  // Porta aberta, interior aceso e cortina recolhida.
  pad(g,0x2a1a16,-.05,1.16,1.01,.72,1.02,.03);lit(g,0xffa63a,-.05,1.08,1.05,.6,.92,.015,soft);lit(g,0xffd97a,.12,1.3,1.075,.28,.4,.008,soft)
  pad(g,0x7a4a2a,.15,.72,1.09,.36,.04,.03);cyl(g,0x2c6a70,.02,.87,1.1,.08,.11);cyl(g,0xb5432c,.3,.83,1.1,.07,.07);for(const x of [-.1,.4])bar(g,0x5c3c22,[x,.2,1.09],[x,.7,1.09],.03)
  for(let i=0;i<4;i++)pad(g,i%2?0xc8453a:0xa63228,-.6+i*.11,1.3-(i===3?.06:0),1.14+i%2*.02,.07,.8,.035);pad(g,trim,-.43,.93,1.19,.25,.045,.03);bar(g,0x3a3f44,[-.78,2.13,1.15],[.68,2.13,1.15],.035)
  for(const x of [-.82,.72])pad(g,trim,x,1.17,1.05,.06,1.06,.06);pad(g,trim,-.05,2.24,1.05,.82,.06,.06)
  const door=new T.Group();door.position.set(.76,0,1.06);door.rotation.y=-.5;g.add(door);pad(door,c3,.4,1.16,0,.4,1.04,.05);for(const x of [.2,.6])pad(door,c2,x,1.16,.06,.03,.95,.02);bar(door,0xa9b0b2,[.68,.5,.1],[.68,1.8,.1],.025);pad(door,0xe8dfc6,.4,1.65,.08,.16,.1,.01)
  // Janela com cortininha e floreira.
  pad(g,0x3a2418,1.6,1.62,1.02,.48,.44,.03);lit(g,0xffc45a,1.6,1.62,1.05,.4,.36,.015,soft);for(const s of [-1,1]){const q=pad(g,0xe9dcc0,1.6+s*.28,1.66,1.09,.12,.34,.025);q.rotation.z=s*.22}
  bar(g,0x5c3c22,[1.6,1.26,1.09],[1.6,1.98,1.09],.025);bar(g,0x5c3c22,[1.2,1.62,1.09],[2,1.62,1.09],.025);pad(g,0x8a5730,1.6,1.1,1.16,.52,.1,.14);plant(g,1.35,1.18,1.18,.85);plant(g,1.82,1.18,1.18,.85);for(const x of [1.4,1.62,1.86])blob(g,0xff8a4a,x,1.42,1.24,.055)
  // Toldo, lampião, vaso, degrau e capacho.
  for(let i=0;i<8;i++){const q=pad(g,i%2?0xe9dcc0:0xc8562a,-.75+i*.2,2.43,1.38,.1,.035,.42);q.rotation.x=.36}
  cable(g,0x2b2c30,[[-1.08,2.3,1.1],[-1.08,2.05,1.22]],.018);lit(g,0xffd36a,-1.08,1.9,1.23,.13,.16,.13);cyl(g,0x3a4046,-1.08,2.07,1.23,.15,.035);cyl(g,0x3a4046,-1.08,1.73,1.23,.1,.03)
  cyl(g,0xb5603a,-1.25,.38,1.3,.25,.28);cyl(g,0xd17a4a,-1.25,.65,1.3,.3,.06);plant(g,-1.25,.72,1.3,1.9)
  pad(g,0x8d6a44,0,.12,1.38,.82,.1,.32);pad(g,0x6b4b2e,0,.23,1.4,.52,.02,.22)
  pad(g,0xe8dfc6,-1.8,1.9,1.04,.44,.18,.015);for(let i=-2;i<=2;i++)pad(g,c2,-1.8+i*.15,1.9,1.06,.045,.09,.008)
  pad(g,0x8d4a2a,-1.75,.75,1.04,.4,.3,.02);for(const x of [-2.08,-1.42])for(const y of [.52,.98])blob(g,0xb9b3a2,x,y,1.08,.03)
  // Telhado: antena, cabo descendo até a porta, painel solar e lona.
  bar(g,0x8b9296,[-1.7,2.7,-.3],[-1.7,4.5,-.3],.045);for(const [y,w] of [[3.5,.6],[3.95,.45],[4.35,.3]])bar(g,0xa9b0b2,[-1.7-w,y,-.3],[-1.7+w,y,-.3],.025)
  blob(g,0xff5a3a,-1.7,4.55,-.3,.08);cable(g,0x1d2226,[[-1.7,3.3,-.25],[-1.3,2.85,.4],[-1.05,2.72,1.02],[-.92,2.35,1.14],[-.9,1.9,1.1]],.035)
  const s=pad(g,0x22415c,1,3,-.1,.8,.04,.52);s.rotation.x=.38;for(let i=-2;i<=2;i++){const q=pad(g,0x6fa0c0,1+i*.31,3.04,-.09,.012,.012,.5);q.rotation.x=.38}
  for(const x of [.4,1.6])bar(g,0x3a3f44,[x,2.7,-.35],[x,3.1,-.35],.035)
 })
 make('antena',.25,g=>{ // torre baixa com escada, até o alto do rádio
  const s=0x8b9296
  pad(g,0x6d675e,0,.1,0,.8,.1,.6)
  for(const x of [-.42,.42]){bar(g,0xc99b32,[x,0,.25],[x*.55,3.4,.08],.065);bar(g,s,[x,0,-.4],[x*.4,3.4,-.1],.045)}
  for(let i=1;i<=8;i++){const y=i*.39,u=y/3.4;bar(g,i%3?0xd9a32f:0x8d4a2a,[-.42+.19*u,y,.25-.17*u],[.42-.19*u,y,.25-.17*u],.04)}
  for(let i=0;i<4;i++)bar(g,s,[(i%2?.4:-.4)*(1-i*.1),i*.8,-.38+i*.07],[(i%2?-.34:.34)*(1-i*.1),(i+1)*.8,-.31+i*.07],.025)
  pad(g,0x3a3f44,0,3.45,0,.45,.06,.3);bar(g,s,[0,3.4,0],[0,5,0],.04);for(const [y,w] of [[4.1,.6],[4.5,.44],[4.85,.28]])bar(g,0xd9d2c0,[-w,y,0],[w,y,0],.028)
  blob(g,0xff5a3a,0,5.07,0,.09)
  const d=blob(g,0xc9cfcf,-.5,3,.1,.46,.46,.12);d.rotation.set(-.25,-.5,0);bar(g,0x3a3f44,[-.5,3,.15],[-.68,3.12,.55],.025);blob(g,0x3a3f44,-.68,3.12,.55,.07)
  cable(g,0x1d2226,[[-.35,2.8,.15],[.1,2,.35],[.5,.9,.4],[.9,.06,.5],[1.5,.05,.3]],.04)
  pad(g,0x4b565e,.65,.4,.35,.2,.22,.16);lit(g,0x52ffda,.65,.46,.52,.08,.04,.01,soft)
 })
 make('gerador',-.35,g=>{
  const c=0xc8562a
  for(const z of [-.42,.42]){bar(g,0x2b2c30,[-.85,.12,z],[.85,.12,z],.06);for(const x of [-.85,.85])bar(g,0x2b2c30,[x,.1,z],[x,1.15,z],.05);bar(g,0x2b2c30,[-.85,1.15,z],[.85,1.15,z],.05)}
  pad(g,0x4a5058,-.2,.48,0,.52,.3,.36);for(let i=0;i<6;i++)pad(g,0x2b2f35,-.58+i*.14,.5,.37,.03,.22,.03)
  pad(g,c,-.05,.92,0,.72,.2,.4);pad(g,0x93391a,-.05,.78,.37,.72,.04,.05);cyl(g,0x2b2c30,-.35,1.16,0,.13,.05)
  pad(g,0x59645c,.5,.48,0,.28,.3,.36);blob(g,0x2b2c30,.5,.5,.38,.2,.2,.08,fat);cyl(g,0xa9b0b2,.5,.5,.4,.07,.05).rotation.x=PI/2
  lit(g,0x70ffa0,.42,.95,.43,.05,.05,.03);blob(g,0xd23b2a,.6,.95,.43,.05,.05,.03);pad(g,0xe8dfc6,.1,.94,.42,.18,.09,.01)
  cable(g,0x6b6f72,[[-.65,.6,-.2],[-1.05,.8,-.2],[-1.05,1.5,-.2]],.09);cyl(g,0x3a3f44,-1.05,1.55,-.2,.11,.05)
  cable(g,0x1d2226,[[.75,.5,.2],[1.15,.1,.45],[.7,.05,.85],[-.2,.05,.9]],.045);bar(g,0x2b2c30,[.5,.5,.46],[.75,.75,.6],.018);cyl(g,0x8a5730,.78,.78,.62,.04,.1).rotation.z=1.2
  pad(g,0xa33a26,1.2,.35,-.25,.2,.32,.16);bar(g,0x7a2a1c,[1.08,.72,-.25],[1.32,.72,-.25],.035);cyl(g,0xd9a32f,1.34,.7,-.25,.05,.07)
 })
 make('varal',.1,g=>{
  for(const x of [-1.7,1.7]){bar(g,0x6b4b2e,[x,0,0],[x,1.85,0],.075);bar(g,0x6b4b2e,[x-.3,1.85,0],[x+.3,1.85,0],.05);pad(g,0x6d675e,x,.1,0,.28,.1,.28)}
  cable(g,0x2b2c30,[[-1.7,1.9,0],[0,1.66,0],[1.7,1.9,0]],.025)
  // Camisa, macacão, toalha e meias.
  const shirt=0xe9dcc0;pad(g,shirt,-1.05,1.28,0,.3,.38,.045);for(const s of [-1,1]){const q=pad(g,shirt,-1.05+s*.36,1.5,0,.1,.2,.04);q.rotation.z=s*.6}
  pad(g,0x36577a,-.25,1.3,0,.26,.25,.045);for(const s of [-1,1])pad(g,0x36577a,-.25+s*.13,.86,0,.11,.25,.045);pad(g,0xffb731,-.25,1.43,.06,.08,.05,.01)
  pad(g,0xc8562a,.62,1.3,0,.34,.35,.04);for(const y of [1.14,1.48])pad(g,0xefe1bd,.62,y,.05,.34,.04,.01)
  for(const x of [1.15,1.38]){pad(g,0x9c3b2c,x,1.57,0,.075,.18,.04);pad(g,0x9c3b2c,x+.05,1.38,0,.12,.07,.045)}
  for(const x of [-1.3,-.8,-.4,-.1,.35,.9,1.15,1.38])pad(g,0xd9a32f,x,1.72+.16*(abs(x)/1.7)**2,.04,.035,.07,.03)
  cyl(g,0x59645c,1.05,.2,.45,.32,.19);blob(g,0xe9dcc0,1.02,.42,.45,.25,.1,.22);blob(g,0x2c6a70,1.15,.45,.48,.14,.08,.13)
 })
 make('horta',.15,g=>{
  const tire=(x,y,z,r,c)=>{const m=blob(g,c,x,y,z,r*.75,r*.75,r*.9,fat);m.rotation.x=PI/2}
  for(const [x,z,r,n] of [[-1.05,0,.58,1],[.15,-.2,.62,2],[1.25,.25,.52,1]]){
   for(let i=0;i<n;i++)tire(x,.18+i*.3,z,r,i?0x35363a:0x2b2c30)
   const h=.18+(n-1)*.3;cyl(g,0x5a3a26,x,h+.05,z,r*.65,.1)
   if(x<-.5)for(const [a,b] of [[-.2,0],[.15,-.15],[.12,.2]]){plant(g,x+a,h+.17,z+b,1.5);blob(g,0xe2432f,x+a+.08,h+.3,z+b+.14,.08)}
   else if(x<.5)for(const [a,b,s] of [[-.16,.05,2.4],[.2,-.05,1.9]]){bar(g,0x8a5730,[x+a,h,z+b],[x+a,h+.8,z+b],.025);plant(g,x+a,h+.16,z+b,s);plant(g,x+a,h+.46,z+b,s*.7);blob(g,0xffb731,x+a+.1,h+.52,z+b+.12,.07)}
   else for(let i=0;i<5;i++){const a=i*1.26;blob(g,0x8fcf62,x+cos(a)*.18,h+.22,z+sin(a)*.18,.16,.11,.16);blob(g,0xc4e69a,x+cos(a)*.18,h+.3,z+sin(a)*.18,.08)}
  }
  cyl(g,0x5f83a8,-.3,.22,.65,.2,.2);bar(g,0x5f83a8,[-.15,.2,.68],[.22,.48,.72],.04);cyl(g,0xa9b0b2,.24,.5,.72,.07,.025).rotation.z=-.9;cable(g,0x3a4046,[[-.48,.3,.65],[-.52,.55,.65],[-.25,.5,.65]],.025)
  for(const [x,c] of [[-.7,0xefe8dc],[.8,0xefe8dc]]){bar(g,0x8a5730,[x,0,.6],[x,.45,.6],.025);pad(g,c,x,.48,.62,.13,.09,.02);blob(g,0x4f9a4a,x,.48,.65,.04,.05,.01)}
 })
 make('painel',-.15,g=>{ // o retrato do filho
  for(const x of [-.85,.85]){bar(g,0x5c3c22,[x,0,0],[x,2.2,0],.07);pad(g,0x3a3f44,x,.08,0,.16,.08,.25)}
  pad(g,0x8d6a44,0,1.45,0,.98,.72,.06);for(const y of [.95,1.45,1.95])pad(g,0x6b4b2e,0,y,.065,.94,.012,.004)
  pad(g,0xc8713a,0,2.24,.04,1.08,.07,.18)
  // Foto: rapaz de boina azul diante do mar.
  pad(g,0xf3ecd8,-.3,1.5,.09,.5,.56,.025);pad(g,0x8fd0e8,-.3,1.58,.12,.42,.42,.012);pad(g,0x2f7f9a,-.3,1.37,.13,.42,.15,.012)
  blob(g,0xe0a63a,-.3,1.22,.15,.25,.15,.04);blob(g,0xa9683f,-.3,1.54,.17,.2,.21,.07);blob(g,0x2b1a22,-.3,1.68,.15,.23,.15,.07);blob(g,0x27405e,-.3,1.76,.19,.22,.075,.08);blob(g,0x27405e,-.17,1.72,.25,.13,.03,.03)
  for(const s of [-1,1])blob(g,0x22161f,-.3+s*.07,1.55,.24,.028,.036,.012);blob(g,0x6d2f28,-.3,1.45,.24,.06,.02,.01);blob(g,0xd23b2a,-.3,2.08,.13,.055)
  pad(g,0xe8dfc6,.52,1.7,.09,.27,.24,.012);for(let i=0;i<4;i++)pad(g,0x6b5a4a,.52,1.84-i*.09,.11,.2-(i===3?.08:0),.012,.004);blob(g,0x2c6a70,.52,1.94,.12,.045)
  pad(g,0xd8c8a0,.48,1.1,.09,.3,.24,.012);cable(g,0x2f7077,[[.24,1.22,.12],[.4,1.08,.12],[.55,1.16,.12],[.72,.96,.12]],.018);blob(g,0xd23b2a,.72,.96,.13,.04)
  cyl(g,0x3a4046,-.3,.7,.2,.09,.03);lit(g,0xffd36a,-.3,.84,.2,.06,.11,.06);pad(g,0x5c3c22,-.3,.65,.14,.3,.03,.14);plant(g,-.08,.68,.2,.7)
 })
 make('carrinho',.22,g=>{ // carrinho-banca do Tonho: rodas, cabo de puxar e mercadoria
  const w=0x8d6a44,d=0x6b4b2e
  const wheel=(x,z,r)=>{
   blob(g,0x2b2c30,x,r,z,r*.84,r*.84,r*.7,fat);blob(g,0xa9b0b2,x,r,z+.03,r*.62,r*.62,r*.25,ring)
   for(let i=0;i<4;i++){const a=i*PI/4+.2;bar(g,0xd9a32f,[x-cos(a)*r*.62,r-sin(a)*r*.62,z+.04],[x+cos(a)*r*.62,r+sin(a)*r*.62,z+.04],.032)}
   cyl(g,0x8d4a2a,x,r,z+.08,.11,.07).rotation.x=PI/2
  }
  for(const x of [-1,1]){wheel(x,.78,.56);wheel(x,-.68,.56)}
  pad(g,w,0,.94,0,1.6,.3,.64);for(let i=-5;i<=5;i++)pad(g,i%2?0xa27c50:d,i*.287,.94,.65,.13,.28,.02)
  pad(g,d,0,1.27,0,1.72,.05,.72);for(const x of [-1.6,1.6])for(const y of [.72,1.16])blob(g,0xb9b3a2,x,y,.69,.035)
  // Cabo de puxar para oeste, com travessa.
  bar(g,d,[-1.55,.85,.4],[-2.75,.5,.4],.065);bar(g,d,[-1.55,.85,-.4],[-2.75,.5,-.4],.065);bar(g,0x5c3c22,[-2.75,.5,-.52],[-2.75,.5,.52],.075);bar(g,0xb64a36,[-2.75,.5,-.2],[-2.75,.5,.2],.095)
  for(const x of [-1.55,1.55])for(const z of [-.58,.58])bar(g,0x5a4029,[x,1.25,z],[x,2.75,z],.05)
  for(let i=0;i<8;i++){const c=i%2?0xe9dcc0:0xb64a36,m=pad(g,c,(i-3.5)*.45,2.86,0,.226,.05,.74);m.rotation.x=.22;blob(g,c,(i-3.5)*.45,2.66,.74,.21,.13,.05)}
  pad(g,0x2c6a70,0,1.85,-.62,1.55,.42,.04);for(let i=-2;i<=2;i++)blob(g,i%2?0xa9b0b2:0xc8713a,i*.52,1.95,-.54,.16,.16,.14,ring)
  for(let i=0;i<4;i++)cyl(g,i%2?0xffad29:0xd9793a,-1.15,1.37+i*.085,.2,.23,.042)
  for(let i=0;i<3;i++)cyl(g,i%2?0x9ab1bf:0x3f5564,-.65,1.37+i*.085,.35,.19,.042)
  pad(g,0x304356,0,1.52,.15,.3,.24,.26);blob(g,0xed521b,0,1.6,.18,.09,.18,.27);lit(g,0x52ffda,0,1.45,.43,.1,.025,.01,soft)
  for(const x of [.5,.8]){cyl(g,0x304356,x,1.5,.3,.12,.2);cyl(g,0xed521b,x,1.73,.3,.1,.04)}
  pad(g,0xefe8dc,1.28,1.52,.15,.25,.2,.2);pad(g,0xd23b2a,1.28,1.53,.36,.11,.035,.01);pad(g,0xd23b2a,1.28,1.53,.36,.035,.11,.01)
  for(const x of [-.9,.35]){cable(g,0x2b2c30,[[x,2.65,.68],[x+.02,2.38,.7]],.014);lit(g,0xffd36a,x,2.27,.7,.09,.12,.09)}
  cyl(g,0x3a4046,1.75,1.9,.65,.15,.035);cable(g,0x3a4046,[[1.6,2.4,.6],[1.75,2.25,.65],[1.75,1.95,.65]],.014);blob(g,0x59645c,1.75,1.72,.65,.19,.19,.19,pot)
  pad(g,0xe3bd72,-.55,3.12,-.1,.5,.16,.3);const r=cyl(g,0x9c3b2c,.5,3.14,-.1,.17,.55);r.rotation.z=PI/2
 })
 make('cobertor',.35,g=>{
  pad(g,0x9c3b2c,0,.06,0,1.05,.055,.68);for(const [x,c] of [[-.6,0xe2b04a],[-.35,0x1f6f73],[.4,0x1f6f73],[.65,0xe2b04a]])pad(g,c,x,.1,0,.07,.025,.69)
  for(let i=-6;i<=6;i++)for(const s of [-1,1])pad(g,0xefe1bd,s*1.09,.05,i*.1,.075,.018,.02)
  const r=cyl(g,0xb98a5a,-.15,.27,-.72,.2,.75);r.rotation.z=PI/2;for(const x of [-.55,.25]){const q=cyl(g,0x5c3c22,x,.27,-.72,.21,.035);q.rotation.z=PI/2}
  pad(g,0x7c8a58,.9,.35,-.6,.28,.32,.24);pad(g,0x4d5638,.9,.6,-.52,.3,.08,.25)
  cyl(g,0x3a4046,-1,.2,.35,.12,.03);lit(g,0xffd36a,-1,.36,.35,.09,.13,.09);cyl(g,0x3a4046,-1,.53,.35,.13,.035)
  cyl(g,0xc9cfcf,.85,.2,.45,.11,.13);blob(g,0xc9cfcf,.98,.22,.45,.08,.08,.08,ring)
 })
 make('panela',0,g=>{
  for(const a of [.4,2.5,4.6])bar(g,0x4b4038,[cos(a)*.6,0,sin(a)*.45],[0,1.35,0],.04)
  cable(g,0x2b2c30,[[0,1.35,0],[0,.95,0]],.018);cable(g,0x2b2c30,[[-.34,.62,0],[-.2,.98,0],[.2,.98,0],[.34,.62,0]],.022)
  blob(g,0x3a4046,0,.55,0,.4,.36,.4,pot);const m=blob(g,0x59645c,0,.66,0,.36,.36,.36,ring);m.rotation.x=PI/2
  cyl(g,0xc8713a,0,.65,0,.33,.012);for(const [x,z,c] of [[-.1,.05,0x8fcf62],[.13,-.05,0xe2432f],[.05,.14,0xefe1bd]])blob(g,c,x,.68,z,.06,.035,.06)
  for(let i=0;i<5;i++){const a=i*1.26;const q=cyl(g,0x5c3c22,cos(a)*.17,.09,sin(a)*.13,.05,.22);q.rotation.set(0,-a,PI/2)}
  lit(g,0xff8a2a,0,.15,0,.17,.1,.13);lit(g,0xffd36a,0,.18,.03,.08,.13,.07)
 })
 const c=chair();const o=new T.Group();c.rotation.y=-1.25;o.add(c);out.cadeira=o
 return out
}
// Centro de cada objeto no chão: [nome, x, z, raio de colisão]. A cadeira é 3D ao vivo e vem em routines().props.
export const CAMP=[['casa',-297.5,-9.3,1.7],['antena',-304.6,-9.2,.7],['painel',-293.6,-8.1,.7],['gerador',-293.5,-6,.85],
 ['varal',-307.6,-2.6,1.1],['horta',-296.2,10,1.2],['carrinho',-304.9,4.7,1.15],['cobertor',-300.4,8.5,0],['panela',-297.9,2.6,.3]]
// Do centro para o ponto de apoio do recorte: [dx, dz, largura no mundo].
const FIT={casa:[0,1.5,5.55],antena:[.32,.6,2.56],painel:[0,.24,2.19],gerador:[.2,1.12,2.52],varal:[0,.4,4],horta:[.09,.66,3.57],carrinho:[-.4,.89,4.95],cobertor:[0,.81,2.62],panela:[.03,.34,1.11]}
export function campLayout(){
 return CAMP.map(([art,x,z,r])=>{const [dx,dz,w]=FIT[art];return {x:x+dx,z:z+dz,w,art,r}})
}

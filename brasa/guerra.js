import {plan,RETREAT,LEFT,RIGHT} from './mente.js'
import {init,armor,wreck,stop,salvage,radius} from './fusao.js'
// Guerra da Vila do Farol: regras puras, sem desenho. Roda também em node (ver README).
// Jogadores simulados, IAs aliadas, torretas e invasores. O jogador de verdade entra como `hero`.
const {hypot,min,max,abs,random,atan2,sin,cos,PI}=Math
export const TOWN={x0:-478,x1:-408,z0:-30,z1:30}
export const inTown=x=>x<-400
export const T_ENTRY={x:-413,z:5},T_EXIT={x:-410.5,z:-5},FAROL={x:-420,z:0,r:1.7},WALL={x:-440,half:3.1},BELL={x:-424.5,z:5.5},TOWN_SIGN={x:-291,z:7.6}
export const TURRETS=[-19,-9,9,19].map(z=>({x:-438,z}))
// Papéis: alcance, dano por segundo e vida. Para virar NPC basta trocar nome e falas.
export const ROSTER=[
 {name:'Kaue_07',role:'fogo',level:14},{name:'LiaFaísca',role:'raio',level:19},{name:'Tuca',role:'agua',level:11},{name:'NinaGelo',role:'gelo',level:16},
 {name:'Bigorna',role:'escudo',level:22},{name:'Dudu_BR',role:'fogo',level:8},{name:'Rô Mecânica',role:'conserto',level:17},{name:'SrParafuso',role:'conserto',level:9}]
export const ALLIES=[{name:'Dona Porta',kind:'guarda',role:'escudo'},{name:'Gota',kind:'regador',role:'agua'},{name:'Ferrinho',kind:'ima',role:'ima'}]
export const ROLES={fogo:{reach:3.7,dps:17,hp:100},raio:{reach:4.8,dps:13,hp:90},agua:{reach:4.6,dps:3,hp:100},gelo:{reach:4.4,dps:4,hp:100},escudo:{reach:1.8,dps:10,hp:280},conserto:{reach:2.1,dps:6,hp:100},ima:{reach:5,dps:5,hp:160}}
// prey: o que cada máquina procura primeiro.
export const MOBS={
 aranha:{hp:42,speed:2.7,dmg:6,every:.9,r:.55,prey:'portao',coins:1},
 empilhadeira:{hp:150,speed:2,dmg:26,every:1.5,r:.95,prey:'torres',coins:3},
 regador:{hp:85,speed:1.5,dmg:8,every:1.7,r:.7,prey:'gente',shot:4.6,coins:2},
 rolo:{hp:190,speed:1.5,dmg:20,every:1.4,r:1,prey:'portao',coins:3},
 guindaste:{hp:1500,speed:.85,dmg:95,every:2.5,r:1.6,prey:'portao',coins:25}}
// Cada onda pede uma ordem diferente.
export const WAVES=[
 {need:'portao',title:'Enxame no portão',mobs:{aranha:17,rolo:2}},
 {need:'torres',title:'Empilhadeiras contra as torretas',mobs:{empilhadeira:8,regador:3,aranha:4}},
 {need:'gigante',title:'O Guindaste vem aí',mobs:{guindaste:1,aranha:8,regador:2}}]
export const ORDERS={portao:'Segurem o portão!',torres:'Consertem as torretas!',gigante:'Molha, congela e queima o grandão!'}
// Equilíbrio: vida dos invasores, dano deles, dano das torretas, força sem coordenação e com ordem errada.
export const TUNE={hp:2,dmg:1.4,turret:3,solo:.5,wrong:.55,pace:.5}
export const CALM=100,LIMIT=24
const pick=a=>a[random()*a.length|0],far=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const posts=[{...FAROL},...TURRETS.map(t=>({...t,r:.75}))]

// closed: o portão também barra (máquinas enquanto ele está de pé).
export function blockTown(p,size=.45,closed){
 const d=p.x-WALL.x
 if(abs(d)<.75+size&&(abs(p.z)>WALL.half-size||closed))p.x=WALL.x+(d<0?-1:1)*(.75+size)
 for(const o of posts){const x=p.x-o.x,z=p.z-o.z,l=hypot(x,z),q=o.r+size;if(l<q){p.x=o.x+(l?x/l:1)*q;p.z=o.z+(l?z/l:0)*q}}
}
export function war({say=()=>{},chat=()=>{},fx=()=>{}}={}){
 const s={partsHeap:[],phase:'calma',clock:CALM,wave:-1,order:null,orderAge:0,unity:0,core:1000,gate:600,foes:[],queue:[],beacons:[],spawn:0,kills:0,wins:0,losses:0,t:0,hero:null}
 const turrets=s.turrets=TURRETS.map((t,i)=>({...t,i,hp:260,cool:0,aim:-PI/2}))
 const unit=(o,i,ally)=>({...o,ally,i,x:-430+(i%4)*2.6,z:-13+i*2.5,hp:ROLES[o.role].hp,max:ROLES[o.role].hp,dir:-PI/2,down:0,rise:0,think:random(),act:0,moving:0,home:{x:-430+(i%4)*2.6,z:-13+i*2.5},target:null,fix:null,bubble:'',bt:0,stun:0})
 const bots=s.bots=ROSTER.map((o,i)=>unit(o,i,false)),allies=s.allies=ALLIES.map((o,i)=>unit(o,i+8,true)),team=s.team=[...bots,...allies]
 let id=0,idle=4
 const talk=(b,text)=>{if(!b)return;b.bubble=text;b.bt=3.2;chat(b,text)}
 const live=()=>bots.filter(b=>!b.down)
 function summon(type,x,z){
  const k=MOBS[type],f={id:id++,type,k,x,z,hp:k.hp*TUNE.hp,max:k.hp*TUNE.hp,dir:PI/2,cool:random(),wet:0,frozen:0,hit:0,moving:0,lit:0,pull:0,arc:0,swing:0,alive:true,lane:(random()-.5)*4}
  f.pos=f;init(f);s.foes.push(f);return f
 }
 const setPhase=(name,clock)=>{s.phase=name;s.clock=clock}
 s.start=()=>{if(s.phase!=='calma')return false;setPhase('aviso',9);s.order=null;say('Sino! As máquinas vêm pelo oeste.',4);talk(pick(live()),'Lá vem onda! Quem puxa?');return true}
 function wave(n){
  s.wave=n;s.order=null;s.queue=[]
  for(const [type,count] of Object.entries(WAVES[n].mobs))for(let i=0;i<count;i++)s.queue.push(type)
  s.queue.sort(()=>random()-.5)
  if(n===2){s.queue.splice(s.queue.indexOf('guindaste'),1);s.queue.splice(2,0,'guindaste')}
  setPhase('cerco',0);say('Onda '+(n+1)+' de 3 · '+WAVES[n].title,4)
 }
 // Ordem certa anima o grupo; a errada confunde.
 s.command=name=>{
  if(s.phase==='calma')return
  const right=s.phase==='cerco'&&WAVES[s.wave].need===name
  s.order=name;s.right=right;s.orderAge=0;s.unity=min(100,s.unity+(right?45:8));for(const b of team)b.think=random()*.5
  talk(pick(live()),right?pick(['Boa! Comigo!','Fechou, tô indo.','Isso, todo mundo junto!','Agora sim!']):pick(['Tem certeza?','Tá, mas e o resto?','Hmm, ok…']))
 }
 // Combinações: molhado + raio dobra, congelado + fogo triplica.
 s.strike=(f,n,kind)=>{
  if(!f.alive)return
  if(kind==='fogo'){n*=f.frozen>0?3:f.wet>0?.6:1;f.lit=.3}
  if(kind==='raio'&&f.wet>0)n*=2.1
  if(f.type==='guindaste'&&kind!=='torre'&&!(f.frozen>0))n*=.45
  f.hp-=n*armor(f);f.hit=.14
  if(f.hp<=0){wreck(s.partsHeap,f);s.kills++;fx('morte',f)}
 }
 s.soak=f=>{if(f.frozen<=0)f.wet=4}
 s.chill=f=>{if(f.wet>0&&f.frozen<=0){f.frozen=f.type==='guindaste'?2.2:3;f.wet=0;fx('gelo',f);return true}}
 function hurtUnit(b,n){
  if(b.down)return
  b.hp-=n
  if(b.hp<=0){b.hp=0;b.down=.01;b.rise=0;b.target=null;if(!b.ally)chat(b,pick(['Caí! Alguém me levanta?','Fui pro chão…','Preciso de ajuda aqui!']));fx('queda',b)}
 }
 function go(b,x,z,speed,dt){
  let dx=x-b.x,dz=z-b.z
  // Atravessar a muralha só pelo portão.
  if((b.x-WALL.x)*(x-WALL.x)<0&&abs(b.z)>WALL.half-.9){dz=(b.z>0?1.4:-1.4)-b.z;dx=(b.x>WALL.x?WALL.x+1.9:WALL.x-1.9)-b.x}
  const d=hypot(dx,dz);if(d<.12)return
  const k=min(d,speed*dt);b.x+=dx/d*k;b.z+=dz/d*k;b.moving=1;b.dir=atan2(dx,dz);blockTown(b,.4)
 }
 const near=(list,from)=>{let o=null,m=1e9;for(const f of list){const d=far(f,from);if(d<m){m=d;o=f}}return o}
 function think(b){
  let foes=s.foes.filter(f=>f.alive);const united=s.order&&s.orderAge<26&&(s.right||s.phase!=='cerco'||random()<.15) // com a ordem errada, poucos seguem
  b.fix=null;b.target=null
  if(s.phase==='tomada'){const c=s.beacons.filter(o=>o.hp>0);b.target=near(foes.filter(f=>far(f,b)<4),b)||(s.order?c[0]:near(c,b));return}
  if(b.role==='conserto'){
   const w=turrets.filter(t=>t.hp<250).sort((a,c)=>a.hp-c.hp),gate=s.gate<560?{x:WALL.x+1.2,z:b.i%2?1:-1,gate:true}:null
   if(united&&s.order==='torres')b.fix=w[b.i%2&&w.length>1?1:0]||gate
   else if(united&&s.order==='portao'||s.phase==='calma')b.fix=gate||w[0]
   else if(random()<.55)b.fix=pick([...w,gate].filter(Boolean))
   if(!b.fix)b.target=near(foes.filter(f=>far(f,b)<7),b)
   return
  }
  if(!foes.length)return
  // Sem ordem, cada um por si: alvo qualquer, muitas vezes longe do grupo.
  b.hold=null
  if(!united){b.target=random()<.42?pick(foes):random()<.5?near(foes,b):null;return}
  // Grupo unido não corre para longe: espera perto da muralha, ao alcance das torretas.
  const front={x:WALL.x-1,z:0};foes=foes.filter(f=>f.x>WALL.x-(s.queue.length||foes.length>4?10.5:40))
  const row=s.order==='torres'?TURRETS[b.i%4].z*.8:-5+(b.i%8)*1.45;b.hold={x:WALL.x-(b.role==='escudo'?5:3.2),z:row}
  if(!foes.length)return
  let t=s.order==='gigante'?foes.find(f=>f.type==='guindaste'):s.order==='torres'?near(foes.filter(f=>f.type==='empilhadeira'),b):null
  t||=near(foes,front)
  if(b.role==='gelo')t=near(foes.filter(f=>f.wet>0&&f.frozen<=0&&far(f,t)<5),t)||t
  if(b.role==='fogo')t=near(foes.filter(f=>f.frozen>0),b)||t
  if(b.role==='raio')t=near(foes.filter(f=>f.wet>0),b)||t
  if(b.role==='agua'&&t.wet>1.5)t=near(foes.filter(f=>f.wet<=0&&f.frozen<=0),b)||t
  b.target=t
 }
 function runUnit(b,dt){
  b.moving=0;b.act=max(0,b.act-dt);b.bt=max(0,b.bt-dt);b.stun=max(0,b.stun-dt)
  if(b.down){
   b.down+=dt
   if(b.corrupt)return
   // Levantar: o viajante, um colega em grupo unido, ou o tempo.
   const hero=s.hero&&!s.hero.down&&far(s.hero,b)<1.7,help=hero?1.6:s.order&&team.some(o=>o!==b&&!o.down&&far(o,b)<2.6)?1:.35
   b.rise+=dt*help
   if(b.rise>4.5){if(hero){s.unity=min(100,s.unity+12);talk(b,pick(['Valeu, viajante!','Te devo uma!']))}b.down=b.rise=0;b.hp=b.max*.6}
   return
  }
  if(b.corrupt){ // IA aliada tomada: ronda o farol e ataca quem chega
   const prey=near([...live(),...(s.hero&&!s.hero.down?[s.hero]:[])].filter(o=>far(o,b)<7),b)
   if(!prey){if(far(b,FAROL)>5)go(b,FAROL.x-3,FAROL.z+b.i-9,1.4,dt);return}
   if(far(prey,b)>1.8)return go(b,prey.x,prey.z,1.5,dt)
   b.dir=atan2(prey.x-b.x,prey.z-b.z);if(b.act<=0){b.act=1.5;prey===s.hero?s.hero.hurt?.(b,10):hurtUnit(prey,10)}
   return
  }
  if((b.think-=dt)<=0){b.think=.45+random()*.5;think(b)}
  const r=ROLES[b.role],speed=b.ally?2.2:3.5,force=(1+s.unity/220)*(b.ally?.9:1)*(s.phase!=='cerco'?1:!s.order?TUNE.solo:s.right?1:TUNE.wrong)
  if(b.hp<b.max)b.hp=min(b.max,b.hp+dt*(s.phase==='calma'?9:1.2))
  if(b.fix){
   const o=b.fix
   if(far(o,b)>1.75)return go(b,o.x+(o.gate?0:1.25),o.z+(o.gate?0:.5),speed,dt)
   b.dir=atan2(o.x-b.x,o.z-b.z);b.act=.25;const n=dt*(s.order?s.right?27:17:12)
   if(o.gate)s.gate=min(600,s.gate+n*1.5);else{const was=o.hp;o.hp=min(260,o.hp+n);if(was<90&&o.hp>=90)fx('torre',o)}
   return
  }
  const t=b.target
  if(!t||t.hp<=0||t.alive===false){b.target=null;const o=s.phase==='cerco'&&b.hold||b.home;if(far(b,o)>.8)go(b,o.x,o.z,speed*(o===b.home?.6:1),dt);else if(o!==b.home)b.dir=-PI/2;return}
  const d=far(t,b)-(t.k?.r||.6)
  if(d>r.reach*.86)return go(b,t.x,t.z,speed,dt)
  if(d<1.1&&r.reach>3&&b.role!=='fogo')go(b,b.x*2-t.x,b.z*2-t.z,speed*.6,dt)
  b.dir=atan2(t.x-b.x,t.z-b.z);b.act=.22;b.aim={x:t.x,z:t.z}
  if(t.beacon){t.hp-=r.dps*dt*force;t.hit=.14;return}
  if(b.role==='agua')for(const f of s.foes)if(f.alive&&far(f,t)<1.7)s.soak(f)
  if(b.role==='gelo'&&b.stun<=0&&s.chill(t)){b.stun=1;for(const f of s.foes)if(f.alive&&f!==t&&far(f,t)<1.8)s.chill(f)}
  if(b.role==='ima')for(const f of s.foes)if(f.alive&&f.type!=='guindaste'&&far(f,b)<5)f.pull=.3
  const wet=t.wet>0;s.strike(t,r.dps*dt*force,b.role)
  if(b.role==='raio'&&wet)for(const f of s.foes)if(f.alive&&f!==t&&f.wet>0&&far(f,t)<3){s.strike(f,r.dps*dt*.6*force,'raio');f.arc=.12}
 }
 function step(f,x,z,speed,dt){
  // Com o portão no chão, a entrada continua sendo só por ele.
  if(f.x<WALL.x&&x>WALL.x-.3&&s.gate<=0&&abs(f.z)>1.8){x=WALL.x-1.8;z=f.z>0?1:-1}
  const dx=x-f.x,dz=z-f.z,d=hypot(dx,dz)||1
  f.x+=dx/d*speed*dt;f.z+=dz/d*speed*dt;f.moving=1;blockTown(f,min(.6,f.k.r*.5),s.gate>0)
 }
 function runFoe(f,dt){
  f.moving=0;for(const k of ['hit','wet','lit','arc','pull','swing'])f[k]=max(0,f[k]-dt)
  if(f.frozen>0){stop(f);f.frozen-=dt;return}
  f.cool-=dt
  const k=f.k,pace=k.speed*(f.wet>0?.7:1)*(f.pull>0?.45:1),out=f.x<WALL.x&&s.gate>0
  const people=[...team.filter(b=>!b.down&&!b.corrupt),...(s.hero&&!s.hero.down?[s.hero]:[])].filter(o=>!out||o.x<WALL.x+2)
  const threat=near(people,f)||s.hero||FAROL
  if(salvage(f,s.foes,s.partsHeap,threat,(threat.hp??100)/(threat.max??100),s.t,dt,
    (x,z)=>step(f,f.x+x,f.z+z,pace,dt),o=>(o.x<WALL.x)===(f.x<WALL.x),
    f.x<WALL.x-8&&(s.phase==='calma'||s.phase==='aviso')))return
  const close=(n,who=people)=>near(who.filter(o=>far(o,f)<n),f),shield=f.type!=='guindaste'&&close(4.5,people.filter(b=>b.role==='escudo'))
  let t=null,kind=''
  if(shield){t=shield;kind='gente'}
  else if(s.phase==='tomada'){t=close(8);kind='gente';if(!t){const c=s.beacons.find(o=>o.hp>0)||FAROL;if(far(f,c)>3.5)step(f,c.x,c.z,pace*.6,dt);return}}
  else if(k.prey==='torres'){t=near(turrets.filter(o=>o.hp>0),f);kind='torre'}
  else if(k.prey==='gente'){t=close(9);kind='gente'}
  if(!t&&f.type==='aranha'){t=close(1.9);kind='gente'}
  if(!t){if(out){t={x:WALL.x-.4,z:max(-2.4,min(2.4,f.z))};kind='portao'}else{t=FAROL;kind='farol'}}
  const reach=(k.shot&&kind==='gente'?k.shot:1)+k.r+(kind==='farol'?1.9:kind==='torre'?2.2:.5)
  f.dir=atan2(t.x-f.x,t.z-f.z)
  if(kind==='gente'){
   const action=plan(f,s.foes,t,s.t,(t.hp??100)/(t.max??100),f.cool<=0)
   const x=t.x-f.x,z=t.z-f.z
   if(action===RETREAT)return step(f,f.x-x,f.z-z,pace,dt)
   if(far(t,f)>reach&&(action===LEFT||action===RIGHT)){
    const side=action===LEFT?.75:-.75
    return step(f,t.x-z*side,t.z+x*side,pace,dt)
   }
  }
  if(far(t,f)>reach)return step(f,t.x,t.z,pace,dt)
  if(f.cool>0)return
  f.cool=k.every;f.swing=.3
  if(k.shot)fx('tiro',f,t)
  if(f.type==='guindaste'){fx('pancada',f,t);for(const b of team)if(!b.down&&far(b,t)<2.3)hurtUnit(b,34*TUNE.dmg*.7)}
  if(kind==='portao'){s.gate=max(0,s.gate-k.dmg*TUNE.dmg);if(!s.gate){say('O portão caiu!',3);fx('portao',WALL)}}
  else if(kind==='torre'){t.hp-=k.dmg*TUNE.dmg;if(t.hp<=0){t.hp=0;fx('quebra',t);talk(pick(live()),pick(['Perdemos uma torreta!','Cadê o mecânico?','Torreta no chão!']))}}
  else if(kind==='farol'){s.core=max(0,s.core-k.dmg*TUNE.dmg);fx('farol',FAROL)}
  else if(t===s.hero)s.hero.hurt?.(f,k.dmg*TUNE.dmg);else hurtUnit(t,k.dmg*TUNE.dmg)
 }
 function runTurret(o,dt){
  o.cool-=dt;o.flash=max(0,(o.flash||0)-dt);if(o.hp<=0)return
  const t=near(s.foes.filter(f=>f.alive&&far(f,o)<10.5),o);if(!t)return
  o.aim=atan2(t.x-o.x,t.z-o.z);if(o.cool<=0){o.cool=.32;o.flash=.09;o.shot={x:t.x,z:t.z};s.strike(t,TUNE.turret,'torre')}
 }
 function lose(){
  s.losses++;setPhase('tomada',0);s.order=null;s.unity=0;s.queue=[];s.core=0;s.gate=0
  for(const o of turrets)o.hp=0
  for(const b of allies){b.corrupt=true;b.down=0;b.hp=b.max}
  for(const b of bots){b.down=b.rise=0;b.hp=b.max*.7;b.x=-411+random()*1.5;b.z=-8+b.i*2}
  for(const f of s.foes)stop(f)
  s.foes=s.foes.slice(0,7);s.beacons=[[-430,-14],[-431,13],[-424,-5]].map(([x,z])=>({x,z,hp:420,max:420,beacon:true,hit:0}))
  say('O farol apagou. A vila foi tomada.',6);talk(pick(bots),'Recuem! A gente retoma isso.');fx('derrota',FAROL)
 }
 function calm(){for(const f of s.foes)stop(f);s.partsHeap.length=0;setPhase('calma',CALM);s.order=null;s.wave=-1;s.foes=[];s.queue=[];s.beacons=[]}
 function win(){s.wins++;calm();s.core=min(1000,s.core+500);say('A vila resistiu!',5);talk(pick(live()),'GG! Que defesa!');fx('vitoria',FAROL)}
 function retake(){
  calm();s.core=600;s.gate=300;for(const b of allies){b.corrupt=false;b.hp=b.max;b.down=0}for(const o of turrets)o.hp=130
  say('O farol acendeu de novo. A vila é nossa!',6);talk(pick(live()),'Retomamos! As IAs voltaram pro nosso lado.');fx('vitoria',FAROL)
 }
 function apart(list,space,soft){
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
   const a=list[i],b=list[j];if(a.down||b.down||a.job||b.job||a.alive===false||b.alive===false)continue
   const x=b.x-a.x,z=b.z-a.z,q=space(a,b),l=hypot(x,z)||.01;if(l<q){const n=(q-l)/l*soft;a.x-=x*n;a.z-=z*n;b.x+=x*n;b.z+=z*n}}
 }
 s.update=(dt,hero)=>{
  s.t+=dt;s.hero=hero;s.orderAge+=dt;s.unity=max(0,s.unity-dt*(s.order?1:3));if(s.orderAge>26)s.order=null
  for(const b of team)runUnit(b,dt)
  for(const f of s.foes)if(f.alive)runFoe(f,dt)
  apart(s.foes,(a,b)=>(a.k.r+b.k.r)*.72,.5);apart(team,()=>1.3,.3)
  for(const o of turrets)runTurret(o,dt)
  s.foes=s.foes.filter(f=>f.alive);for(const c of s.beacons)c.hit=max(0,c.hit-dt)
  s.spawn-=dt
  if(s.phase==='calma'){
   s.clock-=dt;s.core=min(1000,s.core+dt*6)
   // A guerra não para: sempre há batedores rondando.
   if(s.spawn<=0){s.spawn=9+random()*6;if(s.foes.length<3)summon(pick(['aranha','aranha','regador']),TOWN.x0+2,(random()-.5)*36)}
   if((idle-=dt)<=0){idle=7+random()*7;talk(pick(live()),pick(['Alguém troca fio blindado?','Falta quanto pro próximo ataque?','Rô, a torreta do norte tá fumando.','Gota, você é a melhor máquina daqui.','Vi luz vermelha no oeste.','Quem topa ir ao pátio depois?','Dona Porta segurou três ontem!','Novato? Fica perto do farol.']))}
   if(s.clock<=0)s.start()
  }else if(s.phase==='aviso'){if((s.clock-=dt)<=0)wave(0)}
  else if(s.phase==='cerco'){
   if(s.spawn<=0&&s.queue.length&&s.foes.length<LIMIT){s.spawn=TUNE.pace*(1+random());summon(s.queue.shift(),TOWN.x0+1+random()*3,(random()-.5)*(s.wave===0?26:44))}
   if(s.core<=0)lose()
   else if(!s.queue.length&&!s.foes.length){if(s.wave<2)wave(s.wave+1);else win()}
  }else{
   if(s.spawn<=0){s.spawn=5;if(s.foes.length<8)summon(pick(['aranha','aranha','rolo']),WALL.x-3,(random()-.5)*4)}
   if(s.beacons.every(c=>c.hp<=0))retake()
  }
 }
 // Mesma interface de enemies(), para as armas do viajante.
 const cone=(e,p,a,r)=>{const x=e.x-p.x,z=e.z-p.z,d=hypot(x,z);return d<r+radius(e)&&(d<1.6||(x*sin(a)+z*cos(a))/d>.55)}
 s.nearest=(p,r)=>{const o=near([...s.foes.filter(f=>f.alive),...s.beacons.filter(c=>c.hp>0),...allies.filter(b=>b.corrupt&&!b.down)].filter(f=>far(f,p)<r),p);if(o)o.pos=o;return o}
 s.wet=(p,a)=>{for(const f of s.foes)if(cone(f,p,a,6))s.soak(f)}
 s.freeze=(p,a)=>{let n=0;for(const f of s.foes)if(cone(f,p,a,5.5)&&s.chill(f))n++;if(n)s.unity=min(100,s.unity+4);return n}
 s.burn=(tip,axis,reach,dps,dt)=>{
  const dead=[],hit=(o,r)=>{const x=o.x-tip.x,z=o.z-tip.z,a=x*axis.x+z*axis.z;return a>-r&&a<reach+r&&abs(x*axis.z-z*axis.x)<r+.14*max(0,a)}
  for(const f of s.foes)if(f.alive&&hit(f,radius(f))){s.strike(f,dps*dt,'fogo');if(!f.alive)dead.push(f)}
  for(const c of s.beacons)if(c.hp>0&&hit(c,.8)){c.hp-=dps*dt;c.hit=.14}
  for(const b of allies)if(b.corrupt&&!b.down&&hit(b,.9)){b.hp-=dps*dt*.6;if(b.hp<=0){b.hp=0;b.down=.01}}
  return dead
 }
 s.scorch=(x,z,r,dps,dt)=>{const dead=[];for(const f of s.foes)if(f.alive&&hypot(f.x-x,f.z-z)<r+radius(f)*.8){s.strike(f,dps*dt,'fogo');if(!f.alive)dead.push(f)}return dead}
 s.repair=o=>{if(o.gate)s.gate=min(600,s.gate+90);else o.hp=min(260,o.hp+80);s.unity=min(100,s.unity+6)}
 return s
}

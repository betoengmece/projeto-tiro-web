import {drawParts,drawJobs} from './oficina-visual.js'
import {defense,energy,loot,nextRepair,pulse,replace} from './gear.js?v=patio'
import {prepare,landscape,collide,mapView,bounds,terrain,openGate,addArt,addPlace,swapArt} from './world.js?v=prologo'
import {flame} from './fire.js?v=piloto'
import {LIFE,water as waterJet,frost,flake,stain,cluster,blaze,smoke,slick,pull} from './efeitos.js?v=prologo'
import {MODULES,modules,lights,assemble,scatter,pieces,docking,arc,FIT} from './encaixes.js?v=prologo'
import {workshop} from './workshop.js?v=prologo'
import {bake,glow,setText,quality} from './perf.js?v=estacao'
import {enemies,worth} from './inimigos.js?v=fusao1'
import {ROAD_SIGN,CLUE,ENTRY,RETURN,ROAD_BACK,PUMP,COLD,CANAL,LOG,WEST_SIGN,inStation,canal,bridged,pour,freeze,drawSign,drawClue,drawTerminal,drawRack} from './estacao.js?v=prologo'
import {inYard,Y_ENTRY,Y_RETURN,JADE,TONHO,FIRE,GATE,RADIO,Y_WEST,YARD_SIGN,STATION_WEST,yard} from './patio.js?v=prologo'
import {people,props,GOODS} from './gente.js?v=prologo'
import {falas} from './falas.js?v=prologo'
import {routines,campProps,campLayout} from './rotina.js?v=prologo'
import {nara} from './nara.js?v=prologo'
import {watchers} from './vigias.js?v=prologo'
import {inHome,H_START,LAMP,POWER,HRADIO,LEVER,H_GATE,CHECK,home,homeLayout,night,hideSpots,swap} from './casa.js?v=prologo'
import {homeProps} from './casa3d.js?v=prologo'
import {opening,card} from './abertura.js?v=prologo'
import {war,inTown,T_ENTRY,T_EXIT,FAROL,WALL,BELL,TURRETS,TOWN_SIGN,ORDERS} from './guerra.js?v=fusao1'
import {album,battlefield,townProps,townLayout} from './vila.js?v=fusao1'
import * as T from './three.module.min.js'
const $=id=>document.getElementById(id),canvas=$('stage'),back=$('ground').getContext('2d',{alpha:false}),c=$('fx').getContext('2d'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true}),r=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):software(canvas),scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.01,90)
const {sin,cos,PI,abs,min,max,sqrt,atan2}=Math,clamp=(x,a=0,b=1)=>max(a,min(x,b)),ease=a=>(a=clamp(a))*a*(3-2*a)
const sun=new T.DirectionalLight(0xffecc8,2.35),heat=new T.PointLight(0xff5c11,0,5)
sun.position.set(-6,10,4);scene.add(sun,heat,new T.HemisphereLight(0xfff6e2,0xbca4a3,1.56))
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z),sphere=new T.SphereGeometry(1,gl?28:12,gl?18:8),materials={},finePointer=matchMedia('(pointer:fine)')
// Peças pequenas usam menos polígonos; na tela elas têm poucos pixels.
const smallSphere=gl?new T.SphereGeometry(1,20,12):sphere,tinySphere=gl?new T.SphereGeometry(1,14,9):sphere
function ell(p,c,x,y,z,a,b=a,d=a,g=sphere){
 let m=materials[c]??=new T.MeshStandardMaterial({color:c,roughness:.86,userData:{liso:true}})
 if(g===sphere){let s=max(a,b,d);if(s<.1)g=tinySphere;else if(s<.25)g=smallSphere}
 let o=put(p,new T.Mesh(g,m),x,y,z);o.scale.set(a,b,d);return o
}
const player=group(scene),hero=group(player),chest=group(hero,0,1,0),face=group(chest,0,1,-.05)
const pet=group(scene,1.49,0,.36),fox=group(pet),body=group(fox,0,.68,0),head=group(body,0,.87,-.025)
pet.scale.setScalar(.61)
const hair=0x30223b,lock=0x45304b,skin=0xffbd87,boot=0x66312c,belt=0x9f4826,brass=0xffb731,cloth=0x087f91,red=0xe72f29
const feet=[],hands=[],lids=[]
ell(chest,cloth,0,.02,0,.432,.55,.345)
ell(chest,0x063959,0,-.284,0,.415,.205,.33)
ell(chest,boot,0,-.14,0,.451,.125,.369)
ell(chest,brass,0,-.14,.356,.122,.104,.04)
ell(chest,belt,0,.16,.292,.063,.472,.063).rotation.z=.93
ell(chest,belt,0,.1,-.342,.412,.442,.234)
ell(chest,0xcb6735,0,.225,-.455,.418,.246,.168)
ell(chest,brass,0,.122,-.618,.084,.085,.031)
ell(chest,0xa91b30,0,.429,0,.542,.215,.478)
ell(chest,red,0,.472,.099,.553,.182,.481)
ell(chest,brass,-.32,.409,.478,.095)
const scarf=group(chest,-.34,.42,-.21)
ell(scarf,red,-.154,-.155,-.405,.178,.078,.569).rotation.set(-.34,.33,0)
ell(scarf,0xff5635,-.365,-.127,-.254,.15,.067,.431).rotation.set(-.32,.86,0)
ell(face,hair,0,.135,-.145,.773,.728,.712)
ell(face,skin,0,-.053,.122,.682,.621,.614)
ell(face,0x702d38,0,-.327,.655,.096,.056,.028)
ell(face,0xff7662,0,-.348,.675,.064,.024,.016)
ell(face,0xffae75,0,-.19,.72,.055,.045,.038)
for(let i of [-1,1]){
 let hip=group(chest,i*.203,-.294,0),knee=group(hip,0,-.288,0)
 feet.push({hip,knee})
 ell(hip,0x21314b,0,-.14,0,.179,.25,.167)
 ell(knee,boot,0,-.136,0,.18,.212,.176)
 ell(knee,belt,0,-.062,0,.202,.085,.194)
 ell(knee,0x482439,0,-.27,.064,.194,.147,.262)
 ell(knee,boot,0,-.235,.109,.193,.135,.246)
 let shoulder=group(chest,i*.421,.326,0),elbow=group(shoulder,0,-.343,0)
 hands.push({shoulder,elbow})
 ell(shoulder,cloth,i*.025,-.112,0,.192,.238,.198)
 ell(shoulder,brass,i*.04,-.226,0,.19,.084,.191)
 ell(elbow,skin,i*.042,0,0,.131,.18,.134)
 ell(elbow,belt,i*.05,-.132,0,.168,.109,.158)
 ell(elbow,boot,i*.05,-.256,.022,.16,.164,.167)
 ell(elbow,boot,-i*.055,-.226,.108,.084)
 ell(face,skin,i*.65,-.109,.06,.13,.174,.132)
 ell(face,hair,i*.606,.116,.254,.117,.313,.154).rotation.z=i*.16
 let lid=group(face,i*.271,-.105,.669);lid.rotation.y=i*.39;lids.push(lid)
 ell(lid,0x28162c,0,0,0,.09,.134,.045)
 ell(lid,0xffffff,-.023,.049,.043,.031)
 ell(lid,0x994735,.017,-.072,.036,.022,.015,.012)
 ell(face,hair,i*.279,.082,.64,.126,.036,.035).rotation.z=i*.2
 ell(face,0xff8769,i*.408,-.239,.578,.09,.04,.024).rotation.y=i*.69
 ell(face,lock,i*.464,.325,.428,.229,.314,.193).rotation.z=i*.57
}
ell(face,hair,0,.429,.222,.7,.425,.496)
for(let i=-1;i<=1;i++)ell(face,lock,i*.221-.038,.359+abs(i)*.064,.561,.166,.318,.154).rotation.z=-.676+i*.21
ell(face,lock,.108,.788,-.125,.127,.323,.133).rotation.z=-.82
ell(face,hair,-.115,.778,-.12,.111,.266,.123).rotation.z=.64
// Brass aviator goggles
ell(face,boot,0,.481,-.038,.801,.134,.728)
for(let i of [-1,1]){
 let lens=group(face,i*.265,.559,.56);lens.rotation.set(-.43,i*.28,0)
 ell(lens,boot,0,0,0,.282,.263,.125)
 ell(lens,brass,0,0,.059,.255,.24,.116)
 ell(lens,0x133653,0,0,.108,.206,.194,.098)
 ell(lens,0x127696,0,.031,.135,.185,.147,.081)
 ell(lens,0x99fafc,-.052,.088,.203,.088,.034,.013).rotation.z=.48
}
let heading=0,stride=0,rest=0,side=1
function animateDuo(p,dt){
 let speed=Math.hypot(vx,vz),run=min(1,speed*1.55)
 rest=speed>.035?0:rest+dt
 let target=speed>.035?atan2(vx,vz):rest>1.65?.34:heading
 let turn=atan2(sin(target-heading),cos(target-heading))
 heading+=turn*(1-Math.exp(-18*dt));hero.rotation.y=heading
 stride+=dt*(4+speed*8.4)
 let swing=sin(stride)*run,breathe=.022*sin(t*3.5)*(1-run)
 chest.position.y=1+breathe+.056*abs(swing)
 chest.rotation.set(.135*speed,.092*swing,-.056*swing-.11*clamp(turn,-1,1)*speed)
 face.rotation.set(-.506+.04*abs(swing)-breathe,.087*sin(t*1.7)*(1-run)+turn*.1,.04*swing+.038*cos(t*2))
 scarf.rotation.set(.25*run+.11*sin(t*8),.2*sin(t*6),0)
 feet.forEach(({hip,knee},i)=>{
 let k=i?1:-1,lift=max(0,k*cos(stride))*run
 hip.rotation.x=-k*swing*.716-.36*lift-.11*speed
 knee.rotation.x=.81*lift+.12*run
 let {shoulder,elbow}=hands[i]
 shoulder.rotation.set(k*swing*.78+.18*run,0,k*(.16+.09*run+breathe))
 elbow.rotation.x=-.25-.62*run
 lids[i].scale.y=1-.95*Math.pow(max(0,cos(t*1.65-1.75)),110)
 })
}
const fur=0xed6523,lightfur=0xff892c,milk=0xffefd2,dark=0x462332,eye=0x241728,teal=0x029899,gold=0xffbb27
ell(body,fur,0,0,0,.405,.475,.355)
ell(body,milk,0,-.02,.215,.295,.36,.185)
const tail=group(body,0,-.18,-.22)
ell(tail,fur,0,.18,-.53,.316,.326,.594).rotation.x=.43
ell(tail,milk,0,.385,-.926,.278,.29,.336).rotation.x=.54
ell(tail,milk,0,.56,-1.102,.186,.31,.155,new T.ConeGeometry(1,2,20)).rotation.x=-.66
ell(body,0x006778,0,.317,0,.524,.222,.47)
ell(body,teal,0,.351,.115,.55,.177,.497)
ell(body,0x009898,-.325,.175,-.52,.174,.095,.43).rotation.y=.51
ell(body,0x9e4922,0,.236,.575,.14,.145,.055)
ell(body,gold,0,.245,.618,.112,.112,.055)
ell(body,0xfff9ab,-.027,.286,.67,.04,.031,.013)
ell(head,lightfur,0,0,0,.76,.63,.641)
ell(head,milk,0,-.22,.322,.647,.339,.365)
let legs=[],arms=[],eyes=[],ears=[]
for(let i of [-1,1]){
 let leg=group(body,.208*i,-.232,0);legs.push(leg)
 ell(leg,fur,0,-.111,0,.159,.195,.154)
 ell(leg,dark,0,-.286,.068,.17,.16,.219)
 let arm=group(body,.367*i,.178,0);arms.push(arm)
 ell(arm,fur,.054*i,-.155,0,.135,.213,.145)
 ell(arm,dark,.074*i,-.339,.022,.139,.146,.148)
 let e=group(head,.455*i,.365,-.088);ears.push(e)
 let cone=new T.ConeGeometry(1,2,24)
 ell(e,0x5d2d30,0,.19,0,.342,.465,.235,cone)
 ell(e,fur,0,.101,.03,.364,.39,.234,cone)
 ell(e,0xffab90,0,.146,.107,.248,.319,.167,cone)
 ell(head,milk,.475*i,-.206,.295,.285,.235,.24).rotation.z=.28*i
 ell(head,milk,.678*i,-.163,.316,.127,.177,.136,cone).rotation.z=-1.24*i
 let lid=group(head,.302*i,.012,.584);eyes.push(lid);lid.rotation.y=.34*i
 ell(lid,eye,0,0,0,.096,.142,.053)
 ell(lid,0xffffff,-.024,.052,.046,.033)
 ell(lid,0xf6a276,.022,-.059,.046,.016)
 ell(head,milk,.274*i,.219,.563,.079,.037,.027).rotation.z=-i*.23
 ell(head,0xff9580,.45*i,-.141,.55,.087,.045,.031).rotation.y=i*.55
 ell(head,milk,.098*i,-.195,.623,.158,.117,.097)
}
ell(head,dark,0,-.25,.664,.092,.095,.043)
ell(head,0xff7973,0,-.288,.696,.059,.046,.019)
ell(head,eye,0,-.13,.715,.081,.052,.052)
ell(head,0xfffada,-.02,-.107,.759,.021,.009,.008)
for(let i=0;i<2;i++)ell(head,lightfur,.085*i,.58,.11,.096,.215-i*.05,.115,new T.ConeGeometry(1,2,16)).rotation.z=.78-i*.99
// Two independent shells follow the original upper arm and forearm bones.
const joint=hands[0],steel=0x304356,black=0x152235,edge=0x9ab1bf,paint=0xed521b,amber=0xffad29,hot=0xffec85
const box=new T.BoxGeometry(2,2,2),tube=new T.CylinderGeometry(1,1,2,12)
function block(p,color,x,y,z,a,b,d){return ell(p,color,x,y,z,a,b,d,box)}
function band(p,color,y,r,l){return ell(p,color,0,y,0,r,l,r,tube)}
function fittings(top,lower){
 band(top,black,-.108,.223,.137)
 band(top,paint,-.081,.256,.106)
 band(top,amber,-.177,.258,.025)
 band(top,steel,-.223,.218,.029)
 for(let i of [-1,1]){
 block(top,steel,i*.181,-.268,0,.044,.124,.064)
 block(top,edge,i*.207,-.266,.057,.019,.074,.016)
 }
 band(lower,steel,-.27,.211,.31)
 band(lower,black,-.14,.254,.067)
 band(lower,edge,-.105,.259,.022)
 band(lower,paint,-.309,.272,.116)
 band(lower,amber,-.42,.279,.03)
 band(lower,steel,-.49,.249,.043)
 band(lower,black,-.59,.196,.105)
 band(lower,hot,-.596,.204,.034)
 band(lower,steel,-.728,.225,.085)
 band(lower,edge,-.79,.233,.028)
 band(lower,black,-.824,.187,.012)
 band(lower,paint,-.842,.132,.01)
 band(lower,hot,-.854,.084,.01)
 for(let i of [-1,1]){
 for(let [x,r,l,col] of [[.202,.14,.064,black],[.263,.11,.022,edge],[.285,.081,.014,paint],[.303,.046,.012,hot]]){
 let cap=ell(lower,col,i*x,0,0,r,l,r,tube);cap.rotation.z=PI/2}
 block(lower,steel,i*.249,-.32,0,.038,.134,.143)
 for(let j=-1;j<=1;j++)block(lower,hot,i*.29,-.31+j*.068,0,.008,.014,.095).rotation.x=.25
 block(lower,black,0,-.35,i*.254,.086,.202,.034)
 block(lower,amber,0,-.341,i*.29,.044,.144,.016)
 }
 for(let j=0;j<6;j++){
 let o=group(lower);o.rotation.y=j*PI/3;block(o,steel,0,-.62,.2,.025,.12,.019)
 }
}
materials[hot]=new T.MeshStandardMaterial({color:hot,emissive:0xffb411,emissiveIntensity:1.3})
const upper=group(joint.shoulder,-.04,0,0),lower=group(joint.elbow,-.04,0,0),muzzle=group(lower,0,-.865,0)
fittings(upper,lower)
const relic=group(scene),loose=group(relic,0,-.343,0)
fittings(relic,loose)
const p=player.position,q=pet.position,item=new T.Vector3(1.1,0,.05)
let W,H,D,S,ox,oy,zoom=1,focusX=0,focusZ=0,t=0,vx=0,vz=0,start=-1,held=false,power=0,pose=0,walk=null,aim=null,dx=0,dz=0,view=0,fireAngle=1.52,dir=1.52
const keys=new Set(),hint=$('hint'),equip=$('equip'),button=$('fire'),stick=$('stick'),nub=$('nub')
const screen=o=>[ox+S*o.x,oy+S*(.72*o.z-.694*(o.y||0))]
const tipAt=new T.Vector3(),tipAxis=new T.Vector3(),scratch=new T.Vector3(),turnAt=new T.Quaternion()
function nozzle(){
 muzzle.getWorldPosition(tipAt);tipAxis.set(0,-1,0).applyQuaternion(muzzle.getWorldQuaternion(turnAt))
 return {tip:tipAt,axis:tipAxis}
}
const shop=workshop(restart),bot=group(scene),shell=group(bot,0,.96,0),drop=group(scene),pack=$('pack')
const mint=0x52ffda,ivory=0xefe8cd
ell(shell,steel,0,0,0,.65,.51,.52)
ell(shell,ivory,0,.124,-.04,.684,.53,.533)
ell(shell,black,0,.075,.295,.603,.355,.299)
ell(shell,0x0b151f,0,.069,.36,.541,.28,.268)
for(let i of [-1,1]){
 ell(shell,mint,i*.212,.092,.596,.062,.121,.04)
 ell(shell,paint,i*.628,.039,0,.161,.259,.214)
 ell(shell,steel,i*.77,.046,0,.062,.146,.131)
 let base=group(shell,i*.73,-.22,0)
 block(base,steel,0,-.06,0,.09,.19,.104)
 ell(base,ivory,0,-.248,0,.185,.218,.19)
 block(base,black,0,-.4,0,.132,.075,.137)
 ell(shell,amber,i*.34,.44,.27,.067,.054,.07)
}
block(shell,steel,.29,.683,0,.027,.17,.027)
ell(shell,paint,.29,.87,0,.095)
band(shell,black,-.471,.354,.083);band(shell,mint,-.56,.272,.035)
const chipModel=group(drop),spool=group(drop)
spool.rotation.z=1.18
for(let j=-3;j<=3;j++)band(spool,j%2?0xdf632e:amber,j*.068,.24,.034)
for(let j of [-1,1])band(spool,steel,j*.27,.32,.049)
block(chipModel,0x12655e,0,0,0,.337,.327,.061)
block(chipModel,black,0,0,.072,.22,.211,.043)
block(chipModel,mint,0,0,.127,.136,.133,.017)
for(let i of [-1,1])for(let j=-2;j<=2;j++){
 block(chipModel,brass,i*.374,j*.122,0,.05,.037,.039)
 block(chipModel,brass,j*.122,i*.368,0,.037,.05,.039)
}
// Tudo montado: junta as peças fixas. O modo sem WebGL usa as peças originais.
const gear=shop.gear,armor=[]
function plate(parent,slot){
 const o=group(parent);armor.push({o,slot});return o
}
const visor=plate(face,0),vest=plate(chest,2),glove=plate(hands[1].elbow,3)
ell(visor,steel,0,.39,-.06,.834,.57,.808)
ell(visor,paint,0,.44,-.06,.138,.535,.822)
block(visor,black,0,.15,.72,.55,.066,.065)
block(visor,mint,0,.15,.79,.29,.022,.012)
ell(vest,steel,0,.14,.01,.5,.295,.444)
block(vest,edge,0,.12,.426,.15,.11,.03)
block(vest,mint,0,.12,.46,.077,.055,.015)
band(glove,steel,-.145,.233,.174);band(glove,paint,-.04,.244,.044)
ell(glove,black,.05,-.3,.03,.2,.161,.198)
for(const {hip,knee} of feet){
 const thigh=plate(hip,4),shoe=plate(knee,5)
 band(thigh,steel,-.16,.21,.142);band(thigh,edge,-.25,.217,.025)
 ell(shoe,steel,0,-.218,.078,.225,.21,.316)
 band(shoe,paint,-.09,.218,.052)
}
// Módulos da estação, presos às mesmas juntas das peças que substituem.
for(const [color,emissive,emissiveIntensity] of lights)materials[color]=new T.MeshStandardMaterial({color,emissive,emissiveIntensity,roughness:.45})
const rigs=modules({ell,block,group},{face,chest,hands,feet}),pumpModel=rigs.pump[0],coldModel=rigs.cold[0]
const foes=enemies({ell,block,band,group},scene)
const folk=people({ell,block,band,group},scene),life=routines(folk,{fire:FIRE}),sis=nara({ell,block,band,group},scene),watch=watchers({ell,block,band,group},scene)
const story=gear.story,water=$('water'),ice=$('ice')
canal.bridges.push(...story.bridges)
let stun=0,wetAim=0,iceAim=0,lookWest=0,casts=[],marks=[],install=null
const talk=$('talk'),oilButton=$('oil'),healButton=$('heal'),panel=()=>!term.hidden||!talk.hidden
let pro=null,pools=[],oilAim=0,fallen=0,calm=9,ouch=0,floats=[],gateFire=0
const term=$('term'),termBar=$('termBar'),termLog=$('termLog'),termGo=$('termGo')
const has=slot=>gear.equipped[slot]&&gear.alt[slot]===true
// O que o corpo mostra agora. Quando difere do inventário, o encaixe é animado.
const wearing=i=>i===1||!gear.equipped[i]?null:gear.alt[i]||false
const rootsOf=(slot,alt)=>alt===null?[]:alt===false?armor.filter(a=>a.slot===slot).map(a=>a.o):rigs[MODULES.find(m=>m.slot===slot&&m.alt===alt).key]
const names=['Visor','','Peitoral','Manopla','Grevas','Botas'],worn=[0,1,2,3,4,5].map(wearing)
let fits=[],fit=null,fitView=0,fitZoom=1.9
const charge=$('charge'),bars=$('bars').children,extract=$('extract'),notice=$('notice')
let repair=null,shot=0,near=null,expiry=0,markers=[]
function say(message,seconds=2.25){
 setText(notice,message);notice.hidden=false;expiry=t+seconds
}
function finishShot(){
 if(!shot)return
 shot=0
 const broken=pulse(gear)
 if(broken.length)say('Fio '+broken.map(i=>i+1).join(' e ')+' rompido · '+energy(gear)+'%')
 shop.save()
}
function service(dt){
 if(shot&&!held)finishShot()
 if(repair){
  if(gear.lines[repair.i].left||!gear.auto)repair=null
  else if((repair.time+=dt)>=.74){
   if(replace(gear,repair.i)){shop.save();say('Fio '+(repair.i+1)+' conectado · '+energy(gear)+'%')}
   repair=null
  }
 }
 if(!repair){
  const i=nextRepair(gear)
  if(i>=0){repair={i,time:0};power=0}
 }
 if(held&&!repair&&energy(gear)){
  shot+=dt
  if(shot>=.8-1e-6)finishShot()
 }
}
function salvage(){
 if(pro)return proAct()
 if(!playable()||shop.open||!mapShade.hidden||panel()||fit||!near)return
 if(near.act){near.act();near=null;extract.hidden=true;return}
 let msg=loot(gear,near.wreck)
 if(!msg)return
 const gain=3+floor(Math.random()*4);gear.coins+=gain;msg+='   ·   +'+gain+' sucata'
 shop.save();say(msg)
 for(let i=0;i<12;i++)burst.push({x:near.x,z:near.z,y:.7,a:i*2.4,v:1.4,life:.6})
 near=null;extract.hidden=true
}
// ---------------------------------------------------------------- história e viagem
function travel(to){
 casts=[];marks=[];finishShot();clearInput();power=vx=vz=stun=0
 p.set(to.x,0,to.z);q.set(to.x+1.3,0,to.z+.7)
 bot.visible=drop.visible=false;burst=[];born=0;respawn=t+2.5
 pools=[];story.place=inTown(p.x)?'vila':inYard(p.x)?'patio':inStation(p.x)?'estacao':'';shop.save();for(const n of folk)n.root.visible=inYard(p.x);for(const k in life.props)life.props[k].visible=inYard(p.x)
 if(inTown(p.x)){
  foes.hide();if(!village)buildVillage();story.town=true;shop.save();clearInput()
  say('Vila do Farol. Viajantes e máquinas amigas defendem este lugar.',5)
 }else if(inYard(p.x)){
  foes.reset(story,p.x);story.yard=true;shop.save()
  say(story.met?'Pátio de carga':'Tem fumaça de fogueira. Alguém mora aqui.',4)
 }else if(inStation(p.x)){
  foes.reset(story,p.x)
  say(story.pump&&story.cold?'Estação de bombeamento':'O terminal perto da entrada ainda tem energia.',4)
 }else foes.hide()
}
function points(){
 if(inTown(p.x))return townPoints()
 if(inYard(p.x)){
  const out=folk.map(n=>({...n.at,near:3,label:(n.id==='tonho'?'Negociar com ':'Conversar com ')+n.name,act:()=>openTalk(n)}))
  if(story.met)out.push({...TOWN_SIGN,label:'Seguir para a Vila do Farol',act:()=>travel(T_ENTRY)})
  out.push({...Y_RETURN,label:'Voltar à estação',act:()=>travel(STATION_WEST)},{...Y_WEST,label:'Ver a placa',act:()=>say(story.told?'Clínica de fronteira · próxima etapa, ainda em construção.':'Portão para a fronteira. Trancado por enquanto.',3)})
  out.push({...RADIO,near:3,label:'Ouvir a gravação',act(){
   if(!story.crane)return say('O Guindaste não deixa ninguém chegar perto do rádio.',3)
   openTalk({id:'radio',name:'Rádio do pátio',job:'gravação das 3h07',color:'#ffb13a'},{lines:[...falas.radioPatio,falas.radioPatioVoz],set:'radio'})
  }})
  return out
 }
 if(!inStation(p.x)){
  const out=[{...ROAD_SIGN,label:'Seguir para a estação',act:()=>story.clue?travel(ENTRY):say('Placa gasta apontando para oeste. Falta saber o que há lá.',3)}]
  if(story.yard)out.push({...YARD_SIGN,label:'Seguir para o pátio',act:()=>travel(Y_ENTRY)})
  if(story.recording&&!story.clue)out.push({...CLUE,label:'Examinar o fio novo',act(){
   story.clue=true;lookWest=t+3.5;shop.save()
   say('Fio recém-emendado sobre metal corroído. A raposa escuta uma bomba a oeste.',5)
  }})
  return out
 }
 return [{...PUMP,label:story.pump&&story.cold?'Terminal de módulos':'Conectar o chip ao terminal',act:openTerm},
  {...RETURN,label:'Voltar à rota 07',act:()=>travel(ROAD_BACK)},
  {...LOG,label:'Ler o registro',act(){
   if(!story.boss)return say('A Comporta ainda protege o terminal.',3)
   story.log=true;shop.save()
   say('Registro: “As bombas abriram as comportas sozinhas. Ordem: quebrar toda máquina ligada à rede.” A mensagem que causou a ordem foi apagada.',9)
  }},
  {...WEST_SIGN,label:story.log?'Seguir para o pátio':'Ver a placa',act:()=>story.log?travel(Y_ENTRY):say('Pátio de carga. Primeiro, o registro da estação.',3)}]
}
function goal(){
 if(inTown(p.x))return null
 if(inYard(p.x)){
  if(!story.met)return JADE
  if(!story.path)return GATE.x+2>p.x?null:{x:GATE.x+2,z:0}
  if(!story.crane)return foes.list.find(e=>e.type==='guindaste').pos
  return !story.radio?RADIO:!story.told?JADE:Y_WEST
 }
 if(!inStation(p.x))return story.clue?ROAD_SIGN:story.recording?CLUE:null
 if(!story.pump||!story.cold)return PUMP
 if(p.x>CANAL.x)return {x:CANAL.x+CANAL.half+1,z:canal.bridges.length?canal.bridges[0]:p.z}
 const boss=foes.list.find(e=>e.type==='guarda')
 return boss.alive?boss.pos:!story.log?LOG:WEST_SIGN
}
function storyTick(){
 if(shop.data.owned&&!story.recording){story.recording=true;shop.save();say('Gravação no chip: “Rota 07 · Estação de bombeamento”',5)}
 if(!inStation(p.x))return
}
// ---------------------------------------------------------------- terminal de módulos
// Os módulos são firmware: o chip conecta, baixa e grava nas juntas do herói.
const missing=()=>MODULES.filter(m=>!story[m.key])
function termView(){
 const n=install?install.list.length:0,u=install?install.u:0
 $('mods').innerHTML||=MODULES.map(m=>`<button data-mod="${m.key}"><img src="${shop.art.thumb('m:'+m.key)}" alt=""><b>${m.name}</b><span>${m.place}</span><em></em></button>`).join('')
 for(const el of $('mods').children){
  const m=MODULES.find(m=>m.key===el.dataset.mod),i=install?install.list.indexOf(m):-1,on=gear.equipped[m.slot]&&gear.alt[m.slot]===m.alt
  el.className=i>=0&&u*n<i+1?(u*n>=i?'busy':''):story[m.key]||i>=0?'ok':''
  setText(el.lastChild,i>=0&&u*n<i+1?(u*n>=i?'baixando…':'na fila'):on&&story[m.key]?'conectado':story[m.key]||i>=0?'conectar':'baixar')
 }
 const now=install&&install.list[min(n-1,Math.floor(u*n))]
 setText(termLog,now?'> '+now.file+'  →  '+now.place+'\n> '+now.what:'> Chip reconhecido: braço Brasa\n> Toque em uma peça ou conecte todas')
 termBar.style.width=u*100+'%';setText($('termPct'),Math.floor(u*100)+'%')
 setText(termGo,install?'Baixando…':missing().length?'Baixar e conectar todas':'Ver todas conectando')
 termGo.disabled=!!install
}
function openTerm(){finishShot();clearInput();power=0;install=null;term.hidden=false;termView()}
function closeTerm(){term.hidden=true;install=null}
function connect(list){
 const fresh=list.filter(m=>!story[m.key])
 if(fresh.length){install={list:fresh,all:list,u:0};termView()}else plug(list)
}
function plug(list){
 for(const m of list){story[m.key]=true;gear.equipped[m.slot]=true;gear.alt[m.slot]=m.alt;fits.push({slot:m.slot,to:m.alt,cable:true})}
 shop.save();closeTerm()
}
function termTick(dt){
 if(!install)return
 install.u=min(1,install.u+dt/(.5+install.list.length*.45))
 if(install.u>=1)plug(install.all);else termView()
}
termGo.onclick=()=>{if(!install)connect(MODULES)}
$('mods').onclick=e=>{const k=e.target.closest('button')?.dataset.mod;if(k&&!install)connect([MODULES.find(m=>m.key===k)])}
$('termX').onclick=closeTerm
// ---------------------------------------------------------------- encaixe das peças
function fitInfo(f){
 const m=MODULES.find(m=>m.slot===f.slot&&m.alt===f.to)
 return m||{name:names[f.slot],place:['Cabeça','','Corpo','Braço esquerdo','Coxas','Botas'][f.slot],color:'#9fe8ff',turn:f.slot===3?-.75:.3,live:true}
}
function endFit(){
 assemble(rootsOf(fit.slot,fit.to),fit.slot,-1);assemble(rootsOf(fit.slot,fit.from),fit.slot,-1)
 worn[fit.slot]=fit.to;fit=null
}
function skipFits(){
 if(fit)endFit()
 fits=[];for(let i=0;i<6;i++)worn[i]=wearing(i)
}
function fitTick(dt){
 if(!playable()){if(fit||fits.length)skipFits();return}
 if(fit&&(fit.age+=dt)>=FIT.time){
  const end=fit.last&&fit.cable,oil=fit.slot===5&&fit.to===true;endFit()
  if(end&&oil&&inYard(p.x))say('Óleo: C ou botão marrom. Espalhe no chão e acenda com a chama.',6)
  else
  if(end&&story.pump&&story.cold)say('Água: Q ou botão azul. Frio: X ou botão branco. Troque peças no Inventário.',6)
 }
 if(!fit&&!fits.length&&!shop.open&&!panel())for(let i=0;i<6;i++){
  const to=wearing(i)
  if(to===worn[i])continue
  if(to===null)worn[i]=null;else fits.push({slot:i,to})
 }
 if(!fit&&fits.length){
  fit=fits.shift();fit.age=0;fit.from=worn[fit.slot]===fit.to?null:worn[fit.slot]
  finishShot();clearInput();power=vx=vz=0;notice.hidden=true;foes.shots.length=0
  if(!fits.length)fit.last=true
 }
 document.body.classList.toggle('fitting',!!fit)
}
// Mostra ou esconde cada peça e posiciona os pedaços do encaixe em curso.
function dress(){
 for(const {o,slot} of armor)o.visible=worn[slot]===false
 for(const m of MODULES)for(const o of rigs[m.key])o.visible=worn[m.slot]===m.alt
 if(!fit)return
 const off=rootsOf(fit.slot,fit.from),on=rootsOf(fit.slot,fit.to)
 for(const o of off)o.visible=fit.age<.38
 if(fit.age<.38)scatter(off,fit.slot,fit.age)
 for(const o of on)o.visible=fit.age>.1
 assemble(on,fit.slot,fit.age)
}
function fitLights(){
 if(!fit)return
 const on=rootsOf(fit.slot,fit.to),info=fitInfo(fit),bits=[]
 let X=0,Y=0
 for(const root of on){
  const local=[[0,.55,.2],0,[0,.1,info.turn>2?-.7:.45],[.05,-.3,0],[0,-.15,.1],[0,-.2,.1]][fit.slot]
  const [x,y]=screen(root.parent.localToWorld(scratch.set(...local)));X+=x/on.length;Y+=y/on.length
 }
 // Cada pedaço anda a partir da origem do módulo: o deslocamento na tela dá a guia.
 for(const root of on)for(const g of pieces(root)){
  const [hx,hy]=screen(root.parent.localToWorld(scratch.copy(g.userData.home||g.position))),[x,y]=screen(g.getWorldPosition(scratch))
  if(Math.hypot(x-hx,y-hy)>S*.05)bits.push([X+x-hx,Y+y-hy])
 }
 let from=null
 if(fit.cable&&inYard(p.x)){const [x,y]=screen(JADE);from=[x-S*1.1,y-S*2]}else if(fit.cable){const [x,y]=screen(PUMP);from=[x+S*.55,y-S*2.37]}
 docking(c,S,t,fit.age,[X,Y],from,bits,info.color)
 const a=min(1,fit.age*4,(FIT.time-fit.age)*5),y=H*.77
 c.save();c.globalAlpha=max(0,a);c.textAlign='center'
 c.fillStyle='#08161dea';c.strokeStyle=info.color;c.lineWidth=1.5;c.beginPath();c.roundRect(W/2-125,y-36,250,72,12);c.fill();c.stroke()
 c.fillStyle=info.color;c.font='bold 12px Brasa,monospace';c.fillText(info.place.toUpperCase(),W/2,y-15)
 c.fillStyle='#fff';c.font='800 20px Brasa,system-ui';c.fillText(info.name,W/2,y+8)
 c.fillStyle='#b9cdd4';c.font='600 12px Brasa,system-ui';c.fillText(fit.age<FIT.lock?'Conectando…':info.live?'Conectado':'Conectado · só visual por enquanto',W/2,y+26)
 c.restore()
}
// ---------------------------------------------------------------- retratos 3D do inventário
// Os mesmos modelos do jogo, com luz própria. Usa um canto do canvas principal e copia o resultado.
const studio=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.01,60),thumbs=new Map(),box3=new T.Box3()
{const key=new T.DirectionalLight(0xfff0d8,2.6),rim=new T.PointLight(0x8fd0ff,26,12);key.position.set(-4,7,8);rim.position.set(3.5,3,-3);studio.add(key,rim,new T.HemisphereLight(0xffffff,0x8a8fa0,1.7))}
const wires=[[0xd9793a,0xb35a24],[0xffad29,0xdf632e],[0x9ab1bf,0x3f5564]].map(([a,b])=>{
 const o=new T.Group()
 for(let j=-3;j<=3;j++)band(o,j%2?a:b,j*.068,.24,.034)
 for(const j of [-1,1]){band(o,steel,j*.27,.32,.049);band(o,black,j*.325,.12,.01)}
 return o
})
function shoot(cv,root,half,y,tilt){
 const w=cv.width,h=cv.height,ctx=cv.getContext('2d')
 ctx.clearRect(0,0,w,h)
 if(!gl){r.portrait(ctx,root,w,h,half,y);return}
 const k=min(1,canvas.width/w,canvas.height/h),a=w*k/D,b=h*k/D
 Object.assign(lens,{left:-half*w/h,right:half*w/h,top:half,bottom:-half});lens.position.set(0,y+20*sin(tilt),20*cos(tilt));lens.lookAt(0,y,0);lens.updateProjectionMatrix()
 studio.add(root)
 r.setScissorTest(true);r.setScissor(0,0,a,b);r.setViewport(0,0,a,b);r.render(studio,lens)
 ctx.drawImage(canvas,0,canvas.height-h*k,w*k,h*k,0,0,w,h)
 r.setScissorTest(false);r.setViewport(0,0,W,H)
}
const kitModel=new T.Group()
{const o=(c,x,y,z,a,b,d)=>block(kitModel,c,x,y,z,a,b,d);o(0xefe8dc,0,0,0,.5,.34,.24);o(0xb9b3a2,0,-.02,0,.515,.035,.25);o(0xd23b2a,0,.02,.245,.2,.06,.012);o(0xd23b2a,0,.02,.245,.06,.2,.012);o(0x3a3f44,0,.42,0,.17,.03,.05);for(const i of [-1,1]){o(0x3a3f44,i*.15,.38,0,.03,.06,.05);o(0x9ab1bf,i*.33,.02,.25,.05,.07,.02)}}
// Objeto 3D do pátio vira imagem recortada, com ferrugem e sujeira pintadas por cima.
function picture(root,n){
 root.updateMatrixWorld(true);box3.setFromObject(root)
 const size=box3.getSize(new T.Vector3()),mid=box3.getCenter(new T.Vector3()),cv=document.createElement('canvas');cv.width=cv.height=560
 const inner=new T.Group();inner.add(root);root.position.sub(mid)
 shoot(cv,inner,max(size.x,size.y*.694+size.z*.72)*.53,0,.803);studio.remove(inner)
 const x=cv.getContext('2d'),d=x.getImageData(0,0,560,560).data;let a=560,b=0,e=560,f=0
 for(let j=0;j<560;j+=2)for(let i=0;i<560;i+=2)if(d[(j*560+i)*4+3]>20){a=min(a,i);b=max(b,i);e=min(e,j);f=max(f,j)}
 const w=b-a+6,h=f-e+6,out=document.createElement('canvas');out.width=w;out.height=h
 const g=out.getContext('2d');g.drawImage(cv,a-3,e-3,w,h,0,0,w,h);g.globalCompositeOperation='source-atop'
 let seed=n*977+41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;for(let i=0;i<9;i++)rnd()
 const k=n<3?1:.45
 for(let i=0;i<90*k;i++){const px=rnd()*w,py=rnd()*h*.8,l=h*(.04+rnd()*.17),s=g.createLinearGradient(0,py,0,py+l);s.addColorStop(0,i%3?'rgba(96,46,20,.5)':'rgba(24,18,14,.45)');s.addColorStop(1,'rgba(70,36,18,0)');g.fillStyle=s;g.fillRect(px,py,1.5+rnd()*6,l)}
 for(let i=0;i<700*k;i++){g.fillStyle=['rgba(20,14,10,.3)','rgba(150,82,44,.35)','rgba(255,238,205,.16)'][i%3];const q=1+rnd()*3.4;g.beginPath();g.ellipse(rnd()*w,rnd()*h,q,q*.7,rnd()*3,0,7);g.fill()}
 for(let i=0;i<12*k;i++){const px=rnd()*w,py=rnd()*h,q=10+rnd()*26,s=g.createRadialGradient(px,py,0,px,py,q);s.addColorStop(0,'rgba(104,50,22,.5)');s.addColorStop(1,'rgba(104,50,22,0)');g.fillStyle=s;g.fillRect(px-q,py-q,q*2,q*2)}
 const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'rgba(255,236,200,.1)');s.addColorStop(.5,'rgba(20,26,36,.1)');s.addColorStop(1,'rgba(12,12,16,.5)');g.fillStyle=s;g.fillRect(0,0,w,h)
 return out
}
const views={k0:[.45,0],brasa:[.5,-.5],'m:flash':[.35,0],'m:cold':[2.6,0],'m:coil':[.3,-.55],'m:pump':[-.5,-.5],'m:armor':[.35,0],'m:piston':[-.3,0],'m:oil':[-.5,0],p3:[.5,-.5]}
shop.art.thumb=id=>{
 if(thumbs.has(id))return thumbs.get(id)
 const holder=new T.Group(),turn=group(holder),slot=+id[1],m=MODULES.find(m=>'m:'+m.key===id)
 const list=id==='brasa'?[upper,lower]:id==='k0'?[kitModel]:id[0]==='w'?[wires[slot]]:m?rigs[m.key]:rootsOf(slot,false)
 list.forEach((o,i)=>{
  const copy=o.clone();copy.visible=true;turn.add(copy)
  const pair=id!=='brasa'&&list.length>1,k=i*2-1
  copy.position.set(pair?k*.25:0,pair?k*.17:id==='brasa'&&i?-.343:0,pair?-k*.1:0)
 })
 const [yaw,roll]=views[id]||[.5,id[0]==='w'?-.9:0];turn.rotation.set(0,yaw,roll)
 holder.updateMatrixWorld(true);box3.setFromObject(holder)
 const size=box3.getSize(new T.Vector3()),mid=box3.getCenter(new T.Vector3())
 turn.position.copy(mid).negate()
 const cv=document.createElement('canvas');cv.width=cv.height=176
 shoot(cv,holder,max(size.x,size.y*.92+size.z*.4)*.49,0,.42);studio.remove(holder);redraw=true
 const url=cv.toDataURL();thumbs.set(id,url);return url
}
// ---------------------------------------------------------------- conversa e loja
let chat=null
const face2d=$('face'),lines2=$('words'),picks=$('picks'),market=$('market')
function openTalk(who,say_){
 finishShot();clearInput();power=vx=vz=0
 notice.hidden=true
 const plan=say_||falas[who.id](story,shop.data.serial)
 chat={who,plan,lines:plan.lines,at:0,shown:0,clock:0,mode:'lines'}
 talk.hidden=false;talk.style.setProperty('--hue',who.color);setText($('whoName'),who.name);setText($('whoJob'),who.job)
 market.hidden=true;lines2.hidden=false;talkView()
}
function closeTalk(){talk.hidden=true;chat=null;redraw=true}
function talkView(){
 const last=chat.at>=chat.lines.length-1,done=chat.shown>=chat.lines[chat.at].length
 setText(lines2,chat.lines[chat.at].slice(0,Math.ceil(chat.shown)))
 const key=chat.mode+chat.at+last+done;if(chat.key===key)return;chat.key=key
 picks.innerHTML=!done?'<button data-pick=skip>Mostrar tudo</button>':!last?'<button data-pick=next class=go>Continuar</button>':(chat.plan.options&&chat.mode!=='end'?chat.plan.options:[['Encerrar','bye']]).map(([l,k],i)=>`<button data-pick="${k}" class="${i?'':'go'}">${l}</button>`).join('')
}
function talkPick(k){
 if(!chat)return
 if(k==='skip'){chat.shown=999;return talkView()}
 if(k==='next'){chat.at++;chat.shown=0;return talkView()}
 if(k==='shop')return openMarket()
 if(k==='back'){market.hidden=true;lines2.hidden=false;chat.lines=['Negócio fechado é negócio feito. Mais alguma coisa?'];chat.at=chat.shown=0;chat.key='';return talkView()}
 if(k==='bye')return endTalk()
 if(chat.plan[k]){chat.lines=chat.plan[k];chat.at=chat.shown=0;chat.key='';talkView()}
}
// O que a conversa muda só vale quando ela termina.
function endTalk(){
 const {plan,who}=chat;closeTalk()
 if(plan.set)story[plan.set]=true
 if(plan.coins){gear.coins+=plan.coins;say('+'+plan.coins+' sucata da Jade. O caminho agora é a clínica da fronteira.',5)}
 plan.then?.()
 if(plan.set==='radio')say('Gravação copiada. Mostre à Jade.',4)
 shop.save()
 if(plan.give==='oil'&&!(story.oil&&gear.alt[5]===true&&gear.equipped[5]))plug([MODULES.find(m=>m.key==='oil')])
}
// ---------------------------------------------------------------- abertura e prólogo
// pro existe só durante a noite na oficina: o viajante anda sem o Brasa e sem combate.
const host=document.body,skipPro=$('skipPro'),framing={heroi:[.35,1.8,1.45],raposa:[.4,1.05,.75],jade:[.2,1.8,1.5],tonho:[-.2,1.9,1.55],nara:[.25,1.95,1.72],aranha:[.5,1.3,.7],rolo:[.5,1.9,1.1],regador:[.4,1.7,1.1],guarda:[.35,2.1,1.5],ima:[.4,1.6,1.4],empilhadeira:[.6,1.7,1.05],guindaste:[.7,3.4,2.5]}
let film=null
// Retrato 3D com fundo transparente para os quadros da abertura.
function photo(id,w=520,h=640){
 const name=id.replace('-costas',''),[yaw,half,y]=framing[name],cv=document.createElement('canvas');cv.width=w;cv.height=h
 const o={heroi:player,raposa:pet,jade:folk[0].root,tonho:folk[1].root,nara:sis.root}[name]||foes.list.find(e=>e.type===name).root
 const keep=[o.visible,o.position.clone(),o.rotation.y,hero.rotation.y,upper.visible,lower.visible]
 o.visible=true;o.position.set(0,0,0);o.rotation.y=yaw+(name===id?0:3.1);if(o===player){hero.rotation.y=0;upper.visible=lower.visible=false;for(const a of armor)a.o.visible=false;for(const k in rigs)for(const a of rigs[k])a.visible=false}
 shoot(cv,o,half,y,.2);scene.add(o)
 o.visible=keep[0];o.position.copy(keep[1]);o.rotation.y=keep[2];hero.rotation.y=keep[3];upper.visible=keep[4];lower.visible=keep[5];redraw=true
 return cv
}
function begin(){
 // Quem já jogava antes da abertura existir segue de onde estava.
 if(story.begun===undefined&&(shop.data.owned||gear.kills||Object.keys(gear.scrap).length))story.begun=story.letter=true
 if(!story.begun)return story.home?enterHome():showOpening(enterHome)
 if(!story.armed)return restart()
 // Retoma no último lugar visitado, já com o Brasa no braço.
 restart();t=max(t,20);start=t-10;equip.hidden=true
 if(story.place==='vila')travel(T_ENTRY);else if(story.place==='patio')travel(Y_ENTRY);else if(story.place==='estacao')travel(ENTRY)
}
function showOpening(next){
 restart();equip.hidden=true;setText(hint,'')
 film=opening({host,photo,onEnd(){film=null;redraw=true;last=performance.now();next()}});film.play()
}
$('rewatch').onclick=()=>{toggleMap();film=opening({host,photo,onEnd(){film=null;redraw=true;last=performance.now()}});film.play()}
// CHECK vai da porta ao portão: vale o último alcançado no quintal.
const safe=()=>home.step<3?H_START:CHECK[pro.mark]
function enterHome(){
 resetBot();clearInput();vx=vz=power=pose=0;start=-1;zoom=1;focusX=focusZ=0;relic.visible=false;equip.hidden=button.hidden=true;stick.hidden=false
 home.step=story.home||0;home.gate=home.step>3
 pro={caught:0,lines:0,mark:home.step>3?CHECK.length-1:0};swapArt('h:',swap(home.gate,home.step>1))
 const at=home.step?safe():H_START;p.set(at.x,0,at.z);q.set(at.x-1,0,at.z+.7);heading=dir=-.6
 watch.reset(home.step);document.body.classList.add('pro');$('hud').className='play';skipPro.hidden=false
 say(falas.etapas[home.step].aviso,4);expiry=t+4
}
function stepTo(n){
 home.step=story.home=n;shop.save()
 swapArt('h:',swap(n>3,n>1))
 if(n===3)watch.reset(3)
 say(falas.etapas[n].aviso,4)
}
const HOME_ACTS=()=>[[LAMP,'Pegar a lanterna',()=>stepTo(1)],[POWER,'Ligar a força',()=>stepTo(2)],[HRADIO,'Ouvir o rádio',()=>openTalk({id:'radio',name:'Rádio velho',job:'ligou sozinho às 3h07',color:'#ffb13a'},
 {lines:[...falas.radio,...falas.recado],then:()=>stepTo(3)})],[LEVER,'Puxar a alavanca',()=>{home.gate=true;stepTo(4)}],[null]][home.step]
function proAct(){
 if(panel()||pro.caught||!near)return
 near.act();near=null;extract.hidden=true
}
function proTick(dt){
 sparks(dt);if(t>expiry)notice.hidden=true
 if(pro.caught){
  const was=pro.caught;pro.caught+=dt
  if(was<.6&&pro.caught>=.6){const a=safe();p.set(a.x,0,a.z);q.set(a.x+.9,0,a.z+.6);watch.reset(3);vx=vz=0}
  if(pro.caught>1.2)pro.caught=0
  return
 }
 const [at,label,act]=HOME_ACTS();near=null
 if(at&&Math.hypot(at.x-p.x,at.z-p.z)<1.95)near={...at,label,act}
 extract.hidden=!near;if(near)setText(extract,near.label)
 setText(hint,near?near.label:falas.etapas[home.step].objetivo)
 if(home.step>=3)for(let i=pro.mark+1;i<CHECK.length;i++)if(Math.hypot(CHECK[i].x-p.x,CHECK[i].z-p.z)<1.8)pro.mark=i
 pro.hidden=home.step>=3&&hideSpots.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<h.r)
 watch.update(dt,t,p,{hidden:pro.hidden||home.step>3,onSeen(){if(pro.caught)return;pro.caught=.001;clearInput();say(falas.visto[pro.lines++%falas.visto.length],3.2)}})
 if(home.step===4&&p.x<H_GATE.x-.5)endHome()
}
function endHome(){
 story.begun=true;story.home=5;shop.save();leaveHome()
 film=card({host,title:falas.cartao.titulo,text:falas.cartao.linhas.join(' '),onEnd(){film=null;redraw=true;last=performance.now();arrive()}})
}
function leaveHome(){pro=null;watch.hide();document.body.classList.remove('pro');skipPro.hidden=true;notice.hidden=extract.hidden=true;near=null;restart();equip.hidden=true}
// Na estrada, o bilhete da Nara antes de vestir o braço.
function arrive(){
 restart();if(story.letter)return
 equip.hidden=true
 openTalk({...sis,name:'Bilhete da Nara',job:'preso no braço, à beira da estrada'},{lines:falas.brasa.bilhete,then(){story.letter=true;equip.hidden=false}})
}
skipPro.onclick=()=>{if(pro&&!pro.caught)endHome()}
function proLabels(){
 const lights=[{x:p.x,z:p.z,r:home.step?5.2:2.5},{x:q.x,z:q.z,r:1.3}]
 if(home.step>=3)for(const e of watch.list)lights.push({x:e.x??e.pos?.x??e.root.position.x,z:e.z??e.pos?.z??e.root.position.z,r:1.7,cor:'255,154,90'})
 night(c,W,H,S,screen,lights,t,home.step>1?.72:.9)
 if(home.step>=3)watch.marks(c,screen,S,t)
 const goal=HOME_ACTS()[0]||H_GATE,[x,y]=screen(goal),b=y-S*1.7-4*abs(sin(t*3))
 if(x>40&&x<W-40&&y>110&&y<H-120){c.fillStyle='#ffe29a';c.strokeStyle='#14202a';c.lineWidth=3;c.beginPath();c.moveTo(x-9,b-10);c.lineTo(x+9,b-10);c.lineTo(x,b+3);c.closePath();c.stroke();c.fill()}
 pointer(goal)
 if(pro.hidden){const [a,d]=screen({x:p.x,y:2.7,z:p.z});c.font='800 12px Brasa,system-ui';c.textAlign='center';c.fillStyle='#8fe0b0';c.fillText('ESCONDIDO',a,d-6)}
 if(pro.caught){c.globalAlpha=clamp(1-abs(pro.caught-.6)/.55);c.fillStyle='#05080c';c.fillRect(0,0,W,H);c.globalAlpha=1}
}
function openMarket(){
 market.hidden=false;lines2.hidden=true;chat.key='';marketView('Escolha o que levar.')
 picks.innerHTML='<button data-pick=back>Voltar</button><button data-pick=bye>Até mais</button>'
}
function marketView(note){
 $('goods').innerHTML=GOODS.map(([id,cost])=>{
  const d=shop.info(id),have=id==='k0'?gear.kits:id[0]==='w'?gear.stock[+id[1]]:gear.found[+id[1]]
  return `<button data-buy="${id}" ${gear.coins<cost?'class=poor':''}><img src="${shop.art.thumb(id)}" alt=""><b>${d.name}</b><em>${cost}</em><small>você tem ${have}</small></button>`}).join('')
 setText($('purse'),'Sucata '+gear.coins);setText($('deal'),note)
}
market.onclick=e=>{
 const id=e.target.closest('[data-buy]')?.dataset.buy;if(!id)return
 const cost=GOODS.find(g=>g[0]===id)[1],d=shop.info(id)
 if(gear.coins<cost)return marketView('Faltam '+(cost-gear.coins)+' de sucata para '+d.name.toLowerCase()+'.')
 gear.coins-=cost
 if(id==='k0')gear.kits++;else if(id[0]==='w')gear.stock[+id[1]]++;else gear.found[+id[1]]++
 chat.nod=1;shop.save();marketView(d.name+' na mochila. '+d.text+'.')
}
picks.onclick=e=>{const k=e.target.closest('button')?.dataset.pick;if(k)talkPick(k)}
lines2.onclick=()=>{if(chat&&chat.shown<chat.lines[chat.at].length)talkPick('skip')}
$('talkX').onclick=()=>chat&&closeTalk()
function talkKey(e){
 if(e.code==='Escape')return closeTalk()
 if(['Space','Enter','KeyF'].includes(e.code)&&!(document.activeElement?.closest?.('#talk')&&e.code!=='KeyF')){e.preventDefault();if(!e.repeat)picks.querySelector('.go,button')?.click()}
}
function talkTick(dt){
 chat.clock+=dt;const speaking=market.hidden&&chat.shown<chat.lines[chat.at].length
 if(speaking){chat.shown+=dt*46;talkView()}
 chat.wait=(chat.wait||0)-dt;if(chat.wait>0)return;chat.wait=gl?.03:.25
 const w=face2d.width=Math.round(face2d.clientWidth*min(2,devicePixelRatio||1)),h=face2d.height=Math.round(face2d.clientHeight*min(2,devicePixelRatio||1)),n=chat.who
 if(!w)return
 if(!n.root){ // rádio: onda na tela
  const x=face2d.getContext('2d');x.fillStyle='#1c0f04';x.fillRect(0,0,w,h);x.strokeStyle='#ffb13a';x.lineWidth=w*.02;x.beginPath()
  for(let i=0;i<=40;i++)x.lineTo(i*w/40,h/2+sin(i*.9+chat.clock*14)*sin(i*.31+chat.clock*5)*h*(speaking?.34:.05));x.stroke();x.fillStyle='#ffb13a22';for(let y=0;y<h;y+=6)x.fillRect(0,y,w,2);return
 }
 chat.nod=max(0,(chat.nod||0)-dt*1.5)
 const at=n.root.position.clone(),turn=n.face;n.face=.18;n.animate(chat.clock,.18,speaking?1:chat.nod);n.root.position.set(0,0,0)
 const seen=n.root.visible;n.root.visible=true;shoot(face2d,n.root,n.half,n.mid,.22);scene.add(n.root);n.root.visible=seen;n.root.position.copy(at);n.face=turn
 if(gl)r.render(scene,cam)
}
// Herói vivo no centro: gira com o dedo e mostra a peça se encaixando.
const doll=$('doll'),DT=.3,DH=1.78,DY=1.5
let dollOn=false,dollClock=0,yaw=.3,yawTo=.3,spin=null,dollFit=null,dollWait=0
shop.art.face=(slot,id)=>{yawTo=MODULES.find(m=>'m:'+m.key===id)?.turn??(slot===3?-.6:slot===1?.55:.3)}
shop.art.changed=(slot,from,to)=>{
 if(dollFit)settle()
 dollFit={slot,from,to,age:0};if(to!==null)yawTo=fitInfo(dollFit).turn
}
function settle(){for(const a of [dollFit.to,dollFit.from])assemble(rootsOf(dollFit.slot,a),dollFit.slot,-1);dollFit=null}
function dollEnd(){if(dollFit)settle();dollOn=false;spin=null;for(let i=0;i<6;i++)worn[i]=wearing(i);redraw=true}
doll.onpointerdown=e=>{spin={x:e.clientX,yaw};doll.setPointerCapture(e.pointerId)}
doll.onpointermove=e=>{if(spin)yaw=yawTo=spin.yaw+(e.clientX-spin.x)*.012}
doll.onpointerup=doll.onpointercancel=()=>spin=null
function dollTick(dt){
 dollOn=true
 if(shop.page!=='gear')return
 dollClock+=dt;dollWait-=dt
 if(!gl&&dollWait>0&&!dollFit&&!spin)return
 dollWait=.15
 const q=min(2,devicePixelRatio||1),w=Math.round(doll.clientWidth*q),h=Math.round(doll.clientHeight*q)
 if(!w)return
 if(doll.width!==w||doll.height!==h){doll.width=w;doll.height=h}
 yaw+=(yawTo-yaw)*(1-Math.exp(-dt*7))
 const f=dollFit,b=sin(dollClock*2.4),at=player.position.clone(),turn=hero.rotation.y,lift=f&&f.to!==null&&f.slot>3?ease(f.age*3)*(1-ease((f.age-1.7)/.4)):0
 if(f&&(f.age+=dt)>=(f.to===null?.4:FIT.time))settle()
 // Pose parada; a partida refaz a pose sozinha ao voltar.
 chest.position.y=1+.014*b;chest.rotation.set(0,0,0);face.rotation.set(-.16+.02*b,.05*sin(dollClock*.9),0);scarf.rotation.set(.08*b,0,0)
 hands.forEach(({shoulder,elbow},i)=>{shoulder.rotation.set(i?-.12:-.2,0,(i?1:-1)*(.3+.02*b)+(i?1:-1)*lift*.9);elbow.rotation.x=-.3})
 feet.forEach(({hip,knee},i)=>{hip.rotation.set(i?-.7*lift:0,0,i?.1:-.1);knee.rotation.x=i?.5*lift:0})
 const keep=worn.slice(),hold=fit;fit=null
 for(let i=0;i<6;i++)worn[i]=wearing(i)
 dress()
 if(dollFit){
  const off=rootsOf(f.slot,f.from),on=rootsOf(f.slot,f.to)
  for(const o of off)o.visible=f.age<.38
  if(f.age<.38)scatter(off,f.slot,f.age)
  for(const o of on)o.visible=f.age>.1
  assemble(on,f.slot,f.age)
 }
 upper.visible=lower.visible=true
 player.position.set(0,0,0);hero.rotation.y=yaw
 shoot(doll,player,DH,DY,DT)
 if(gl&&dollFit&&f.to!==null){
  const c2=doll.getContext('2d'),on=rootsOf(f.slot,f.to),i=fitInfo(f),px=v=>{v.project(lens);return [(v.x+1)*w/2,(1-v.y)*h/2]},local=[[0,.55,.3],0,[0,.1,i.turn>2?-.7:.45],[.05,-.3,0],[0,-.15,.1],[0,-.2,.1]][f.slot]
  let X=0,Y=0;for(const o of on){const [x,y]=px(o.parent.localToWorld(scratch.set(...local)));X+=x/on.length;Y+=y/on.length}
  docking(c2,h/DH/2*.8,dollClock,f.age,[X,Y],null,[],i.color)
 }
 scene.add(player);player.position.copy(at);hero.rotation.y=turn
 keep.forEach((v,i)=>worn[i]=v);fit=hold
 if(gl)r.render(scene,cam)
}
// Brilhos discretos dos módulos ligados.
function idleLights(){
 if(!gl||fit&&fit.age<FIT.lock&&(fit.slot===0||fit.slot===3))return
 if(worn[0]===true&&cos(heading)>.1){const [x,y]=screen(face.localToWorld(scratch.set(0,1,.6)));glow(c,x,y,S*.34,S*.34,'#fff0a066')}
 if((fit?fit.slot===3?fit.to:worn[3]:worn[3])===2&&cos(heading-.75)>-.2){
  const e=hands[1].elbow,q=a=>screen(e.localToWorld(scratch.set(.05+sin(a)*.15,-.84,cos(a)*.15))),o=screen(e.localToWorld(scratch.set(.05,-.69,0)))
  glow(c,...o,S*.3,S*.3,'#a66bff66');if(sin(t*9)+sin(t*23)>-.3)arc(c,o,q([.5,2.6,4.7][(t*7|0)%3]),S,t,1)
 }
}
// ---------------------------------------------------------------- Vila do Farol
let village=null,wide=1,lead=0
const warBox=$('war'),feed=$('feed'),orders=$('orders'),mob=()=>inTown(p.x)&&village?village.war:foes
const logs=[]
// Montada na primeira visita: 11 combatentes, 5 invasores e os objetos da vila.
function buildVillage(){
 const kit={ell,block,band,group}
 const v=village={hero:{x:0,z:0,down:false,hurt(from,n){hurt(from,1.1,.28,false,n)}},art:{},items:{}}
 v.war=war({say:(m,s)=>say(m,s),chat(b,m){logs.push([b,m]);if(logs.length>3)logs.shift();feed.replaceChildren(...logs.map(([b,m])=>{const d=document.createElement('div'),i=document.createElement('b');i.textContent=b.name+': ';if(b.ally)i.className='ia';d.append(i,m);return d}))},fx(...a){v.field.fx(...a)}})
 v.pics=album({kit,bake,shoot,drop:o=>studio.remove(o),brasa(a,b){const s=group(a),l=group(b);fittings(s,l)}})
 v.field=battlefield(v.war,v.pics,()=>v.mark)
 const pics={};let i=3
 for(const [k,o] of Object.entries(townProps(kit))){o.updateMatrixWorld(true);box3.setFromObject(o);v.art[k]={w:(box3.max.x-box3.min.x)*1.03,dz:box3.max.z,dx:(box3.max.x+box3.min.x)/2};pics[k]=picture(o,i++)}
 v.mark={cv:pics.sinalizador,...v.art.sinalizador}
 const at=(x,z,art)=>({x:x+v.art[art].dx,z:z+v.art[art].dz,w:v.art[art].w,art})
 addPlace('v:',townLayout().map(o=>({...at(o.x,o.z,o.art),r:0})),pics)
 // Troca rápida, sem refazer o chão: a base fica no mesmo lugar.
 const find=(x,z,art)=>{const q=at(x,z,art);return terrain.all.find(o=>o.art==='v:'+art&&o.x===q.x&&o.z===q.z)}
 v.set=(o,x,z,art)=>{if(o&&o.art!=='v:'+art){const q=at(x,z,art);o.art='v:'+art;o.w=q.w;o.x=q.x;o.z=q.z}}
 v.turrets=TURRETS.map(o=>find(o.x,o.z,'torreta'));v.gate=find(WALL.x,0,'portao');v.lamp=find(FAROL.x,FAROL.z,'farol');redraw=true
}
function townTick(dt){
 const v=village,w=v.war,h=v.hero;h.x=p.x;h.z=p.z;h.hp=gear.hp;h.down=fallen>0
 v.pics.work(gl?7:1)
 const before=w.phase,wins=w.wins;w.update(dt,h)
 if(before!==w.phase){
  if(w.phase==='tomada'){story.fell=(story.fell||0)+1;shop.save()}
  if(w.phase==='calma'&&(before==='cerco'||before==='tomada')){const n=before==='cerco'?60:35;gear.coins+=n;gear.kits++;story.held=(story.held||0)+(w.wins>wins?1:0);shop.save();pop('+'+n+' sucata','#ffd68a')}
 }
 w.turrets.forEach((o,i)=>v.set(v.turrets[i],o.x,o.z,o.hp>0?'torreta':'torretaQuebrada'))
 v.set(v.gate,WALL.x,0,w.gate>0?'portao':'portaoQuebrado');v.set(v.lamp,FAROL.x,FAROL.z,w.core>0?'farol':'farolApagado')
}
function townPoints(){
 const w=village.war,out=[{...T_EXIT,label:'Voltar ao pátio',act:()=>travel(Y_ENTRY)}]
 if(w.phase==='calma')out.push({...BELL,near:3,label:'Tocar o sino: chamar o ataque',act:()=>w.start()})
 const fix=(o,label)=>out.push({x:o.x,z:o.z,near:3,label,act(){w.repair(o);for(let i=0;i<10;i++)burst.push({x:o.x,z:o.z+.8,y:1,a:i*2.4,v:1.5,life:.5,color:i%2?'#8fffd0':'#ffe9a0'})}})
 if(w.phase!=='tomada'){for(const o of w.turrets)if(o.hp<200)fix(o,o.hp>0?'Reforçar a torreta':'Consertar a torreta');if(w.gate<500)fix({x:WALL.x+.6,z:0,gate:true},'Consertar o portão')}
 return out
}
const clockText=s=>Math.floor(max(0,s)/60)+':'+String(Math.floor(max(0,s)%60)).padStart(2,'0')
function townHUD(){
 const on=inTown(p.x)&&!!village;warBox.hidden=feed.hidden=!on;orders.hidden=!on||village.war.phase==='calma'||!!fit||fallen>0
 if(!on)return
 const w=village.war
 setText($('warTitle'),w.phase==='calma'?'Ataque em '+clockText(w.clock):w.phase==='aviso'?'Eles chegam em '+Math.ceil(w.clock):w.phase==='cerco'?'Onda '+(w.wave+1)+'/3 · '+(w.queue.length+w.foes.length)+' máquinas':'Vila tomada · '+w.beacons.filter(o=>o.hp>0).length+' antenas')
 const bar=(id,u)=>$(id).style.width=clamp(u)*100+'%'
 bar('bCore',w.core/1000);bar('bGate',w.gate/600);bar('bUnity',w.unity/100)
 for(const b of orders.children)b.classList.toggle('on',w.order===b.dataset.order)
}
orders.onpointerdown=e=>{const k=e.target.closest('button')?.dataset.order;if(k&&village){e.preventDefault();village.war.command(k);say(ORDERS[k],1.6)}}
function townHint(){
 const w=village.war
 return w.phase==='calma'?'Explore a vila ou toque o sino':w.phase==='aviso'?'Prepare-se no portão':w.phase==='tomada'?'Destrua as antenas vermelhas':!w.order?'Dê uma ordem ao grupo!':w.right?'O grupo está unido':'O grupo está confuso'
}
// ---------------------------------------------------------------- bomba e frio
function aimTool(){
 const e=mob().nearest(p,6.5)
 if(e)return atan2(e.pos.x-p.x,e.pos.z-p.z)
 if(inStation(p.x)&&abs(p.x-CANAL.x)<6)return p.x>CANAL.x?-PI/2:PI/2
 return dir
}
function useTool(kind){
 if(!playable()||shop.open||!mapShade.hidden||panel()||fit||stun>0)return
 const wet=kind==='water'
 if(!has(wet?3:2)||t<(wet?wetAim:iceAim))return
 const a=aimTool();heading=fireAngle=dir=a
 const atCanal=inStation(p.x)&&abs(p.x-CANAL.x)<6
 const kind_=wet?'water':'ice',reach=wet?5:4.6
 casts=casts.filter(o=>o.kind!==kind_);casts.push({kind:kind_,a,reach,born:t})
 marks.push({kind:kind_,x:p.x+sin(a)*reach*.9,z:p.z+cos(a)*reach*.9,born:t+.14})
 if(wet){
  wetAim=t+.7;mob().wet(p,a)
  if(atCanal&&pour(CANAL.x,p.z))say('Canal molhado. Agora congele.')
 }else{
  iceAim=t+1.6
  const n=mob().freeze(p,a)
  if(atCanal&&freeze(CANAL.x,p.z)){story.bridges=[...canal.bridges];shop.save();for(const d of [-1.3,0,1.3])marks.push({kind:'ice',x:CANAL.x+d,z:canal.bridges.at(-1),born:t+.2});say('A água virou gelo. Atravesse!',3)}
  else if(!n)say('Nada molhado ao alcance.',1.4)
 }
}
for(const [el,kind] of [[water,'water'],[ice,'ice']])el.onpointerdown=e=>{e.preventDefault();useTool(kind)}
// ---------------------------------------------------------------- vida
function pop(text,color,o=p){floats.push({x:o.x+Math.random()*.5-.25,z:o.z,y:2.6,text,color,born:t})}
function wound(n){
 if(!n||fallen)return
 const loss=max(1,Math.round(n*(1-defense(gear)/100)))
 gear.hp=max(0,gear.hp-loss);calm=0;ouch=.65;pop('−'+loss,'#ff7a66')
 if(gear.hp<=0){
  fallen=.001;finishShot();clearInput();power=vx=vz=0;casts=[]
  for(let i=0;i<22;i++)burst.push({x:p.x,z:p.z,y:1,a:i*2.4,v:1+Math.random()*2,life:.7})
 }
 shop.save()
}
function heal(n){if(gear.hp>=100)return false;const v=min(100-gear.hp,n);gear.hp+=v;pop('+'+Math.ceil(v),'#7dffb0');for(let i=0;i<14;i++)burst.push({x:p.x+sin(i)*.5,z:p.z+cos(i)*.4,y:.5,a:i*2.4,v:.5,life:.8,color:'#7dffb0'});return true}
function useKit(){
 if(!gear.kits||fallen||!heal(50))return false
 gear.kits--;shop.save();return true
}
shop.art.heal=useKit
healButton.onpointerdown=e=>{e.preventDefault();if(playable()&&!panel()&&!shop.open)useKit()}
function lifeTick(dt){
 ouch=max(0,ouch-dt);calm+=dt
 floats=floats.filter(f=>t-f.born<1.1)
 if(fallen){
  fallen+=dt
  if(fallen>2.6){
   const yardHere=inYard(p.x),townHere=inTown(p.x),far=p.x<-100
   fallen=0;gear.hp=100;calm=9
   if(townHere){p.set(T_ENTRY.x,0,T_ENTRY.z);q.set(T_ENTRY.x+1.2,0,T_ENTRY.z+.6)}else if(far)travel(yardHere?Y_ENTRY:ENTRY);else{p.set(-1.17,0,0);q.set(-2.56,0,.66);bot.visible=false;respawn=t+3}
   shop.save();say('A raposa arrastou você até um lugar seguro.',4)
  }
  return
 }
 // Descanso: devagar longe de briga, rápido junto da fogueira.
 const camp=inYard(p.x)&&Math.hypot(p.x-FIRE.x,p.z-FIRE.z)<3.2
 if(gear.hp<100&&(camp||calm>8)){const was=gear.hp;gear.hp=min(100,gear.hp+dt*(camp?14:1.6));if(gear.hp>=100||floor(was/10)!==floor(gear.hp/10))shop.save()}
}
const floor=Math.floor
function lifeHUD(){
 const u=gear.hp/100
 $('lifeBar').style.width=u*100+'%';$('lifeBar').style.background=u>.5?'linear-gradient(#8ff0a4,#36b56a)':u>.25?'linear-gradient(#ffd46a,#e0922a)':'linear-gradient(#ff8a70,#d23a2a)'
 setText($('lifeText'),'♥ '+Math.ceil(gear.hp));setText($('coins'),'Sucata '+gear.coins)
 healButton.hidden=!gear.kits||gear.hp>=100||fallen>0;setText($('kitN'),'×'+gear.kits)
 oilButton.hidden=!(gear.equipped[5]&&gear.alt[5]===true);oilButton.classList.toggle('wait',t<oilAim)
 const w=$('wound');w.style.opacity=fallen?1:max(ouch*1.1,u<.3?.28+.12*sin(t*5):0)
 w.classList.toggle('down',fallen>.5)
}
// ---------------------------------------------------------------- óleo e fogo no chão
function useOil(){
 if(!playable()||shop.open||!mapShade.hidden||panel()||fit||fallen||stun>0||t<oilAim||!(gear.equipped[5]&&gear.alt[5]===true))return
 const e=mob().nearest(p,6.5),gate=inYard(p.x)&&!yard.open&&p.x>GATE.x&&p.x-GATE.x<7&&abs(p.z)<4,a=gate?atan2(GATE.x-p.x,-p.z):e?atan2(e.pos.x-p.x,e.pos.z-p.z):dir
 oilAim=t+1.3;heading=fireAngle=dir=a
 for(let i=0;i<4;i++)pools.push({x:p.x+sin(a)*(1.3+i*1.15),z:p.z+cos(a)*(1.3+i*1.15),born:t+i*.09,lit:0})
 while(pools.length>24)pools.shift()
 for(let i=0;i<14;i++)burst.push({x:p.x+sin(a)*.5,z:p.z+cos(a)*.5,y:.4,a:PI/2-a+(i%5-2)*.14,v:3+i%4*2,life:.45,color:'#8a5a24'})
}
oilButton.onpointerdown=e=>{e.preventDefault();useOil()}
function poolTick(dt){
 if(!pools.length)return
 let jet=null
 if(power>.1){const {tip,axis}=nozzle();jet={x:tip.x,z:tip.z,ax:axis.x,az:axis.z,reach:flame(power,shop.data.boost,energy(gear)).reach}}
 for(const o of pools){
  if(t<o.born)continue
  if(!o.lit){
   if(jet){const x=o.x-jet.x,z=o.z-jet.z,along=x*jet.ax+z*jet.az,side=abs(x*jet.az-z*jet.ax);if(along>-1&&along<jet.reach+.9&&side<1.2)o.lit=t}
   if(!o.lit&&pools.some(b=>b.lit&&t-b.lit>.16&&Math.hypot(b.x-o.x,b.z-o.z)<1.7))o.lit=t
   continue
  }
  for(const e of mob().scorch(o.x,o.z,1,34,dt))fell(e)
  if(Math.hypot(o.x-p.x,o.z-p.z)<.75&&ouch<=0)wound(5)
  if(inYard(o.x)&&!yard.open&&!gateFire&&abs(o.x-GATE.x)<2.9&&abs(o.z)<3){gateFire=t;say('A barricada pegou fogo!',3)}
 }
 pools=pools.filter(o=>o.lit?t-o.lit<4.6:t-o.born<16)
}
function gateTick(){
 if(gateFire&&!yard.open&&t-gateFire>3.2){openGate();story.path=true;shop.save();say('Passagem aberta.',3);for(let i=0;i<40;i++)burst.push({x:GATE.x,z:(i%9-4)*.5,y:1,a:i*2.4,v:1+Math.random()*3,life:.9})}
 if(gateFire&&t-gateFire>7)gateFire=0
}
// Recompensa comum a todos os monstros.
function fell(e){
 // Na vila, recompensa discreta: são dezenas de máquinas.
 if(e.k?.coins){gear.coins+=e.k.coins;pop('+'+e.k.coins,'#ffd68a',{x:e.x,z:e.z});return}
 for(let i=0;i<25;i++)burst.push({x:e.pos.x,z:e.pos.z,y:1,a:i*2.4,v:1+Math.random()*2,life:.72})
 const coins=worth[e.type],kit=Math.random()<.14;gear.coins+=coins;if(kit)gear.kits++
 const extra='   ·   +'+coins+' sucata'+(kit?'   ·   +1 kit':'')
 if(e.type==='guarda'){story.boss=true;say('Comporta destruída. O terminal está livre.   '+loot(gear)+extra,5)}
 else if(e.type==='guindaste'){story.crane=true;say('Guindaste destruído. O rádio está livre.   '+loot(gear)+extra,5)}
 else say(e.k.name+' destruíd'+(e.type==='rolo'||e.type==='regador'||e.type==='ima'?'o':'a')+'   ·   '+loot(gear)+extra)
 shop.save()
}
function hurt(from,force,time,wet,harm=0){
 if(stun>0||fallen||ouch>0)return
 wound(harm)
 if(fallen)return
 const x=p.x-from.x,z=p.z-from.z,d=Math.hypot(x,z)||1
 stun=time;finishShot();power=0
 // Empurrão em passos curtos para não atravessar o canal nem as máquinas.
 for(let i=0;i<8;i++){p.x+=x/d*force/8;p.z+=z/d*force/8;collide(p)}
 say(wet?'Jato de água apagou a chama!':'Golpe! Recuperando o equilíbrio…',1.2)
}
function sparks(dt){
 for(let s of burst){s.life-=dt;s.x+=cos(s.a)*s.v*dt;s.z+=sin(s.a)*s.v*dt;s.y+=dt*(s.life*11-5)}
 if(burst.length)burst=burst.filter(s=>s.life>0)
}
function stationTick(dt){
 if(inTown(p.x))townTick(dt);else foes.update(dt,t,p,hurt,gear.hp)
 if(power>.1){
  let {tip,axis}=nozzle()
  const jetStats=flame(power,shop.data.boost,energy(gear))
  for(const e of mob().burn(tip,axis,jetStats.reach,jetStats.dps,dt))fell(e)
  if(inYard(p.x)&&!yard.open&&!gateFire&&p.x-GATE.x<jetStats.reach+2&&p.x>GATE.x&&abs(p.z)<2.6&&axis.x<-.6&&t>expiry)say('Molhado demais: só a chama não pega. Falta combustível.',2)
 }
 if(inYard(p.x))gateTick()
 if(!near&&(mob().foes||foes.list).some(e=>e.alive&&e.job?.part&&Math.hypot(p.x-e.pos.x,p.z-e.pos.z)<8)){setText(hint,'Acerte a máquina para interromper a absorção');return}
 if(inTown(p.x)){setText(hint,near?near.label:townHint());return}
 if(inYard(p.x)){
  setText(hint,near?near.label:!story.met?'Procure quem acendeu a fogueira':!story.path?'Óleo na barricada, depois fogo':!story.crane?'Queime óleo embaixo do Guindaste':!story.radio?'Ouça o rádio do pátio':!story.told?'Conte à Jade o que ouviu':'Pátio concluído')
  return
 }
 setText(hint,near?near.label:!story.pump||!story.cold?'Conecte o chip ao terminal':p.x>CANAL.x&&!canal.bridges.length?(has(3)&&has(2)?'Molhe o canal e congele':'Equipe a bomba e o frio no Inventário'):!story.boss?'Molhe e congele a Comporta antes do fogo':!story.log?'Leia o registro':'Estação concluída')
}
extract.onclick=salvage
function salvageHUD(){
 if(t>expiry)notice.hidden=true
 let best=Infinity
 markers=[];near=null
 for(const o of terrain.around(p.x,p.z,9,11)){
  if(Math.abs(o.x-p.x)>12)continue
  if(!o.wreck||gear.scrap[o.wreck])continue
  const d=Math.hypot(o.x-p.x,o.z-p.z)-o.r
  if(d<7)markers.push(o)
  if(d<1.85&&d<best){near=o;best=d}
 }
 for(const o of points()){
  const d=Math.hypot(o.x-p.x,o.z-p.z)
  if(d<(o.near||2.4)&&o.act&&d-1<best){near=o;best=d-1}
 }
 extract.hidden=!near
 if(near)setText(extract,near.label||'Extrair peças')
 water.hidden=!has(3);ice.hidden=!has(2)
 water.classList.toggle('wait',t<wetAim);ice.classList.toggle('wait',t<iceAim)
 charge.hidden=pack.hidden=false
 const count=gear.stock[0]+gear.stock[1]+gear.stock[2]
 setText($('amps'),(repair?'Trocando…':energy(gear)+'%')+' · '+count+(count===1?' fio':' fios'))
 gear.lines.forEach((l,i)=>bars[i].classList.toggle('bad',!l.left))
}
function indicators(){
 c.save()
 for(const o of markers){
  const [x,y]=screen(o)
  c.save();c.translate(x,y-S*o.w*.34+2*sin(t*2));c.rotate(PI/4)
  c.fillStyle='#151b20';c.strokeStyle=o===near?'#fffad3':'#efb765';c.lineWidth=2
  c.fillRect(-8,-8,16,16);c.strokeRect(-8,-8,16,16);c.fillStyle=c.strokeStyle;c.fillRect(-3,-3,6,6);c.restore()
 }
 if(repair){
  const [x,y]=screen(lower.getWorldPosition(scratch)),u=repair.time/.74,k=(1-ease(u*1.34))*S
  c.translate(x,y);c.rotate(-.45)
  c.beginPath();c.moveTo(-k*1.4,-k);c.bezierCurveTo(-k*1.2,k*.62,-k*.2,-k*1.7,0,0)
  c.strokeStyle='#121a21';c.lineWidth=8;c.stroke();c.strokeStyle='#ffad3f';c.lineWidth=4;c.stroke()
  c.fillStyle='#fff7d3';c.fillRect(-k*1.4-5,-k-4,10,8)
  c.beginPath();c.arc(0,0,.48*S,0,u*2*PI);c.stroke()
  if(u>.6){glow(c,0,0,S*.7,S*.7,'#ffdc77');for(let j=0;j<10;j++){const r=(u-.6)*S*2;c.fillRect(r*sin(j*2.4),r*cos(j*2.4),4,4)}}
 }
 c.restore()
}
if(gl)bake(scene)
let hp=100,respawn=0,hit=0,born=0,auto=false,burst=[],timer=0
function resetBot(){
 finishShot();repair=near=null;charge.hidden=notice.hidden=extract.hidden=water.hidden=ice.hidden=true
 foes.hide();pools=[];floats=[];fallen=oilAim=gateFire=ouch=0;closeTalk();for(const n of folk)n.root.visible=false;$('wound').style.opacity=0;oilButton.hidden=healButton.hidden=true;stun=wetAim=iceAim=lookWest=0;casts=[];marks=[];skipFits();closeTerm()
 bot.visible=drop.visible=false;hp=100;respawn=hit=born=timer=0;auto=false;burst=[];pack.hidden=true;shop.close()
}
function inventory(){
 if(fit||panel()||fallen)return
 finishShot();clearInput();auto=false;power=0;shop.show()
}
pack.onclick=inventory
function spawn(){
 bot.position.set(p.x+(p.x>3?-3.5:3.5),0,p.z+(p.z>3?-1.1:.28))
 born=t;bot.visible=true;hp=100
}
function tick(dt){
 if(!playable()){if(pro)proTick(dt);return}
 if(!story.armed){story.armed=true;shop.save()}
 if(fit){setText(hint,'Toque para pular');sparks(dt);return}
 storyTick()
 salvageHUD()
 lifeTick(dt);lifeHUD();poolTick(dt)
 if(fallen){sparks(dt);setText(hint,'');return}
 if(p.x<-100){sparks(dt);stationTick(dt);return}
 if(!bot.visible&&!drop.visible&&t>=respawn&&(!born||Math.hypot(p.x-bot.position.x,p.z-bot.position.z)>8||t>respawn+6))spawn()
 let b=bot.position,range=Math.hypot(b.x-p.x,b.z-p.z)
 if(bot.visible){
 hit=max(0,hit-dt)
 bot.scale.setScalar(.84*ease((t-born)/.47))
 shell.position.y=1.04+.105*sin(t*4)
 shell.rotation.set(-.42+hit,.0,.07*sin(t*3)+hit*sin(t*66))
 bot.rotation.y=atan2(p.x-b.x,p.z-b.z)*.72
 if(range>(energy(gear)?4.45:2.9)){let k=dt*1.66/range;b.x+=(p.x-b.x)*k;b.z+=(p.z-b.z)*k}
 if(power>.1&&t-born>.42){
 let {tip,axis}=nozzle()
 let x=b.x-tip.x,z=b.z-tip.z,along=x*axis.x+z*axis.z,side=Math.abs(x*axis.z-z*axis.x)
 const jetStats=flame(power,shop.data.boost,playable()?energy(gear):100)
 if(along>-.58&&along<jetStats.reach+.51&&side<.65+.14*max(0,along)){
 hit=.145;hp-=dt*jetStats.dps
 if(hp<=0){
 bot.visible=false;respawn=t+3.5
 for(let i=0;i<25;i++)burst.push({x:b.x,z:b.z,y:1,a:i*2.4,v:1+Math.random()*2,life:.72})
 {drop.visible=true;drop.position.copy(b);collide(drop.position,.52);timer=t}
 }
 }
 }
 }
 if(drop.visible){
 chipModel.visible=!shop.data.owned;spool.visible=shop.data.owned
 drop.position.y=.65+.1*sin(4*t);drop.rotation.set(-.65,.42*sin(t*3),.12)
 if(t-timer>.45&&Math.hypot(drop.position.x-p.x,drop.position.z-p.z)<1.23){
 drop.visible=false;gear.coins+=5;say(loot(gear)+'   ·   +5 sucata');shop.save();respawn=t+3
 if(!shop.data.owned){finishShot();clearInput();power=0;shop.pickup()}
 }
 }
 sparks(dt)
 setText(hint,drop.visible?'Recolha o material':near?near.label||'Extraia peças da máquina':!energy(gear)?'Chama piloto · Aproxime-se e ataque':!bot.visible?'Explore a estrada':shop.data.owned?'Segure a chama para atacar':finePointer.matches?'WASD para andar · Segure espaço para atacar':'Segure a chama para atacar')
}
function labels(){
 townHUD()
 if(village&&inTown(p.x)){const f=village.field;f.actors(c,back,screen,S,t,p,true,W,H,glow);f.over(c,screen,S,t,.016,W,H,glow);f.sky(c,screen,S,t,.016,W,H,glow);f.names(c,screen,S,t,p,W,H)}
 if(!playable()){if(pro)proLabels();return}
 places()
 if(inYard(p.x))life.labels(c,screen,S,t)
 for(let s of burst){let [x,y]=screen(s);glow(c,x,y,11,11,s.color||'#ffbb36');c.fillStyle=s.color||'#fff1a2';c.fillRect(x,y,4,4)}
 fires()
 indicators()
 monsters()
 if(p.x<-100)drawJobs(c,screen,S,t,mob().foes||foes.list)
 for(const f of floats){const u=(t-f.born)/1.1,[x,y]=screen(f);c.globalAlpha=1-u*u;c.font='900 '+Math.round(20+6*max(0,1-u*5))+'px Brasa,system-ui';c.textAlign='center';c.strokeStyle='#14100c';c.lineWidth=4;c.strokeText(f.text,x,y-u*34);c.fillStyle=f.color;c.fillText(f.text,x,y-u*34);c.globalAlpha=1}
 let o=drop.visible?drop:bot.visible?bot:null
 if(!o)return
 let [x,y]=screen(o.position),ch=o===drop
 glow(back,x,y+(ch?.45*S:0),.77*S,.32*S,ch?'#3bffc0':'#111518b0')
 y-=S*(ch?.79:1.61)
 let off=x<53||x>W-53||y<88||y>H-125
 let xx=clamp(x,54,W-54),yy=clamp(y,89,H-126)
 c.save();c.translate(xx,yy)
 c.fillStyle='#0a1928e8';c.beginPath();c.roundRect(-48,-20,96,37,11);c.fill()
 c.textAlign='center';c.font='bold 13px Brasa,system-ui';c.fillStyle=ch?'#70ffdc':'white';c.fillText(ch?(shop.data.owned?'◆ FIO':'CHIP + FIO'): 'Sucatinha',0,ch?3:-3)
 if(!ch){c.fillStyle='#4c5158';c.fillRect(-37,4,74,6);c.fillStyle=hit?'#fff79d':'#ff7752';c.fillRect(-37,4,74*max(0,hp/100),6)}
 if(off){c.rotate(atan2(y-yy,x-xx));c.fillStyle='white';c.beginPath();c.moveTo(53,-6);c.lineTo(62,0);c.lineTo(53,6);c.fill()}
 c.restore()
}

// ---------------------------------------------------------------- desenhos da história e dos monstros
function places(){
 if(inTown(p.x))return
 const at=(o,draw,...a)=>{const [x,y]=screen(o);if(x>-120&&x<W+120&&y>-80&&y<H+150)draw(c,x,y,S,...a)}
 if(inYard(p.x)){
  if(story.met)at(TOWN_SIGN,drawSign,'◀ VILA DO FAROL',true)
  at(Y_RETURN,drawSign,'ESTAÇÃO ▶',true);at(Y_WEST,drawSign,'◀ CLÍNICA DE FRONTEIRA',!!story.told)
  at(FIRE,(c,x,y,S)=>{c.fillStyle='#2b2320';for(let i=0;i<9;i++){const a=i*.698;c.beginPath();c.ellipse(x+cos(a)*S*.55,y+sin(a)*S*.36,S*.16,S*.12,0,0,7);c.fillStyle=i%2?'#6d675e':'#8a8377';c.fill()}c.strokeStyle='#4b2f1c';c.lineWidth=S*.13;c.lineCap='round';for(const a of [.3,1.4,2.5]){c.beginPath();c.moveTo(x-cos(a)*S*.36,y-sin(a)*S*.16);c.lineTo(x+cos(a)*S*.36,y+sin(a)*S*.16);c.stroke()}blaze(c,x,y,S*.8,t,3,1,.9)})
  for(const n of folk){
   const [x,y]=screen({...n.at,y:0}),d=Math.hypot(p.x-n.at.x,p.z-n.at.z);if(x<-60||x>W+60||y<-20||y>H+120)continue
   const top=y-S*2.35,mark=n.id==='jade'&&(!story.met||story.radio&&!story.told)
   if(mark){const b=top-16-4*abs(sin(t*3));glow(c,x,b,22,22,'#ffd24a88');c.fillStyle='#ffe27a';c.strokeStyle='#2a1c08';c.lineWidth=4;c.font='900 30px Brasa,system-ui';c.textAlign='center';c.strokeText('!',x,b+10);c.fillText('!',x,b+10)}
   else if(d<7){c.font='bold 12px Brasa,system-ui';c.textAlign='center';const w=c.measureText(n.name).width+16;c.fillStyle='#0a1928d8';c.beginPath();c.roundRect(x-w/2,top-18,w,19,7);c.fill();c.fillStyle=n.color;c.fillText(n.name,x,top-4)}
  }
  if(gateFire){const k=min(1,(t-gateFire)*.8)*(t-gateFire>3.2?max(0,1-(t-gateFire-3.2)/3):1);for(let i=-2;i<=2;i++)at({x:GATE.x+.2*sin(i*3),z:.4+i*.35},(c,x,y,S)=>blaze(c,x+i*S*.95,y-S*.15*k,S*1.5,t,i+5,k,.9));at({x:GATE.x,z:0},(c,x,y,S)=>smoke(c,x,y-S,S,t,.3,k))}
 }else
 if(!inStation(p.x)){
  at(ROAD_SIGN,drawSign,story.clue?'◀ ESTAÇÃO':'◀ OESTE',story.clue)
  if(!story.clue)at(CLUE,drawClue,t)
  if(story.yard)at(YARD_SIGN,drawSign,'◀ PÁTIO',true)
 }else{
  at(RETURN,drawSign,'ROTA 07 ▶',true);at(WEST_SIGN,drawSign,'◀ PÁTIO DE CARGA',false);at(LOG,drawTerminal,t)
  const [rx,ry]=screen(PUMP);drawRack(p.z>PUMP.z?back:c,rx,ry,S,t,story.pump&&story.cold)
 }
 pointer(fit?null:goal())
}
// Seta para o próximo objetivo quando ele está fora da tela.
function pointer(g){
 if(!g)return
 const [x,y]=screen(g)
 if(x>40&&x<W-40&&y>110&&y<H-150)return
 const a=atan2(y-H/2,x-W/2),xx=clamp(x,34,W-34),yy=clamp(y,150,H-190)
 c.save();c.translate(xx,yy);c.rotate(a);c.fillStyle='#ffe29a';c.strokeStyle='#14202a';c.lineWidth=3
 c.beginPath();c.moveTo(16,0);c.lineTo(-8,-11);c.lineTo(-2,0);c.lineTo(-8,11);c.closePath();c.stroke();c.fill();c.restore()
}
// Poças já vão no chão (ground); aqui só as chamas.
function fires(){
 for(const o of pools)if(o.lit){const [x,y]=screen(o),a=t-o.lit;if(x>-80&&x<W+80&&y>-20&&y<H+80)blaze(c,x,y,S*.95,t,o.x*3+o.z,min(1,a*4)*min(1,(4.6-a)*1.5),.95)}
}
function monsters(){
 if(p.x>-100||inTown(p.x))return
 for(const s of foes.shots){
  const [x,y]=screen({x:s.x,z:s.z,y:1});glow(c,x,y,S*.45,S*.45,'#55bfff')
  for(let i=4;i>=0;i--){c.fillStyle=i?'#4db8ea':'#eafcff';c.globalAlpha=1-i*.17;c.beginPath();c.arc(x+sin(t*30+i*2)*i,y+cos(t*27+i)*i,S*(.14-i*.022),0,7);c.fill()}
  c.globalAlpha=1
 }
 for(const e of foes.list){
  if(!e.alive)continue
  let [x,y]=screen(e.pos)
  if(x<-60||x>W+60||y<0||y>H+80)continue
  glow(back,x,y,e.k.r*S*e.size,e.k.r*S*.45*e.size,'#111518b0')
  if(e.frozen>0){
   glow(c,x,y-S*.6,e.k.r*S*1.4,e.k.r*S*1.5,'#bdeeffb0');cluster(c,x,y,S,e.k.r*.95,min(1,(e.type==='guarda'?5:4)-e.frozen)*4>1?1:((e.type==='guarda'?5:4)-e.frozen)*4,e.k.r*9)
   c.strokeStyle='#fff';c.lineWidth=max(1,S*.025)
   for(let i=0;i<5;i++){c.globalAlpha=abs(sin(t*3+i*1.7));flake(c,x+sin(i*2.6)*e.k.r*S,y-S*e.k.tall*.55*((i*.31)%1),S*.09,i)}
   c.globalAlpha=1
  }
  else if(e.wet>0){c.fillStyle='#55bfff';for(let i=0;i<4;i++){const u=(t*1.6+i*.27)%1;c.fillRect(x+(i-1.5)*e.k.r*S*.45,y-S*e.k.tall*.7*(1-u),3,7)}}
  if(e.state==='pull'){const [a,b]=screen({x:p.x,z:p.z,y:1});pull(c,[x,y-S*.85],[a,b],S,t)}
  if(e.state==='stuck'){c.fillStyle='#ffe27a';for(let i=0;i<3;i++){const a=t*5+i*2.1;c.beginPath();c.arc(x+cos(a)*S*.6,y-S*1.75+sin(a)*S*.18,S*.07,0,7);c.fill()}}
  if(e.type==='guindaste'&&(e.state==='aim'||e.state==='slam')){
   const [a,b]=screen({x:e.pos.x+e.dirx*e.far,z:e.pos.z+e.dirz*e.far}),u=e.state==='aim'?1-e.timer/1.15:1,R=1.75*S
   if(e.state==='aim'){back.save();back.fillStyle='#ff3a2040';back.strokeStyle='#ff6a4a';back.lineWidth=3;back.beginPath();back.ellipse(a,b,R,R*.72,0,0,7);back.fill();back.stroke();back.fillStyle='#ff3a2070';back.beginPath();back.ellipse(a,b,R*u,R*.72*u,0,0,7);back.fill();back.restore()}
   else{const k=clamp(1-e.timer/.9);back.save();back.globalAlpha=1-k;back.strokeStyle='#e8d8b8';back.lineWidth=S*.16*(1-k);back.beginPath();back.ellipse(a,b,R*(.5+k),R*.72*(.5+k),0,0,7);back.stroke();for(let i=0;i<16;i++){const q=i*.393;glow(back,a+cos(q)*R*(.4+k*.9),b+sin(q)*R*.65*(.4+k*.9),S*.5,S*.35,'#8a7a62a0')}back.restore()}
  }
  if(e.lit>0)for(let i=0;i<3;i++)blaze(c,x+(i-1)*e.k.r*S*.6,y-S*(.3+.25*(i%2)),S*.7,t,i*3,.9,.8)
  if(e.state==='aim'){c.fillStyle='#ffdf5a';c.font='bold 22px Brasa,system-ui';c.textAlign='center';c.fillText('!',x,y-S*e.k.tall*.78-22)}
  if(e.type!=='guarda'&&e.type!=='guindaste'&&e.hp===e.max&&!e.level&&Math.hypot(e.pos.x-p.x,e.pos.z-p.z)>8)continue
  const top=max(28,y-S*e.k.tall*e.size*.78-10)
  c.fillStyle='#0a1928e8';c.fillRect(x-36,top-14,72,22)
  c.fillStyle='white';c.font='bold 11px Brasa,system-ui';c.textAlign='center';c.fillText(e.k.name,x,top-3)
  c.fillStyle='#4c5158';c.fillRect(-30+x,top+1,60,4);c.fillStyle=e.hit?'#fff79d':e.k.bar;c.fillRect(x-30,top+1,60*max(0,e.hp/e.max),4)
 }
}
const front=$('front').getContext('2d'),mapShade=$('mapShade')
function toggleMap(){
 if(pro)return
 if(shop.open)return
 clearInput();mapShade.hidden=!mapShade.hidden
 if(!mapShade.hidden)mapView($('chart').getContext('2d'),p,inTown(p.x)?village?.war:null)
}
$('atlas').onclick=toggleMap;$('resume').onclick=toggleMap
mapShade.onclick=e=>{if(e.target===mapShade)toggleMap()}
let redraw=true
const detail=quality(size)
function size(){
 W=innerWidth;H=innerHeight;D=detail.ratio(W,H);redraw=true
 for(let a of [back,c,front]){a.canvas.width=W*D;a.canvas.height=H*D;a.setTransform(D,0,0,D,0,0)}
 back.fillStyle='#162832';back.fillRect(0,0,W,H)
 r.setPixelRatio(D);r.setSize(W,H,false)
}
size();window.onresize=()=>{detail.reset(true);size()}
function frameCamera(){
 let unit=min(W/9.2,H/11.7),travel=pro?1:start<0?0:ease((t-start-3.55)/1.2)
 S=(unit+(min(W/11.6,H/13.8)-unit)*travel)*zoom
 ox=W*.5-(focusX+p.x*travel)*S;oy=H*(.62-.05*travel)-(focusZ+p.z*travel)*S*.72
 let x=(W*.5-ox)/S,z=(H*.5-oy)/(.72*S)
 cam.position.set(x,14.4,z+13.88);cam.lookAt(x,0,z)
 Object.assign(cam,{left:-W/2/S,right:W/2/S,top:H/2/S,bottom:-H/2/S});cam.updateProjectionMatrix()
}
function clearInput(){
 keys.clear();walk=aim=null;dx=dz=0;held=false;nub.style.transform='none'
}
function restart(){
 resetBot();clearInput();view=power=pose=vx=vz=0;start=-1;heading=.64;dir=1.52;zoom=1;focusX=focusZ=0
 p.set(-1.17,0,0);q.set(-2.56,0,.66);upper.visible=lower.visible=false;relic.visible=true
 equip.hidden=false;button.hidden=stick.hidden=true;$('hud').className=''
 hint.textContent='Módulo encontrado  ·  Brasa'
}
function take(){
 if(start>=0)return
 clearInput();start=t;equip.hidden=true;hint.textContent='Encaixando a braçadeira…'
}
$('reset').onclick=()=>pro?enterHome():restart();equip.onclick=take
function playable(){return start>=0&&t-start>3.85}
window.onkeydown=e=>{
 if(film)return
 if(pro&&e.code==='KeyF'&&talk.hidden){if(!e.repeat)proAct();return}
 if(e.code==='KeyM'||(!mapShade.hidden&&e.code==='Escape')){toggleMap();return}
 if(!mapShade.hidden)return
 if(!talk.hidden){talkKey(e);return}
 if(!term.hidden){if(e.code==='Escape')closeTerm();return}
 if(shop.open){if(e.code==='Escape')shop.close();return}
 if(e.code==='KeyF'&&!e.repeat)salvage()
 if(e.code==='KeyQ')useTool('water')
 if(e.code==='KeyX')useTool('ice')
 if(e.code==='KeyC')useOil()
 if(e.code==='KeyH')useKit()
 if(inTown(p.x)&&village&&/^Digit[123]$/.test(e.code))village.war.command(Object.keys(ORDERS)[e.code[5]-1])
 if(e.code==='KeyI'&&playable()){inventory();return}
 if(e.code==='Space'||e.code==='KeyE'){e.preventDefault();if(pro)proAct();else if(start<0)take();else if(playable())held=true}
 if(e.code==='KeyR')restart()
 keys.add(e.code)
}
window.onkeyup=e=>{keys.delete(e.code);if(e.code==='Space'||e.code==='KeyE'){held=false;finishShot()}}
window.onblur=clearInput
function point(e){
 if(aim===e.pointerId){
 let [x,y]=screen({x:p.x,y:1.05,z:p.z})
 if(e.target.closest('#fire')){let a=button.getBoundingClientRect();x=a.left+a.width/2;y=a.top+a.height/2;if(Math.hypot(e.clientX-x,e.clientY-y)<12)return}
 auto=false;fireAngle=atan2(e.clientX-x,(e.clientY-y)/.72)
 }else if(walk?.id===e.pointerId){
 let x=e.clientX-walk.x,z=e.clientY-walk.y,l=max(34,Math.hypot(x,z))
 dx=x/l;dz=z/l;nub.style.transform='translate('+dx*24+'px,'+dz*24+'px)'
 }
}
window.onpointerdown=e=>{
 if(fit&&!e.target.closest('#reset')){skipFits();return}
 if(!mapShade.hidden||shop.open||e.target.closest('#atlas,#mapShade,#reset,#equip,#pack,#extract,#water,#ice,#oil,#heal,#modal,#term,#talk,#skipPro,#orders')||film)return
 if(start<0&&!pro){take();return}
 if(!playable()&&!pro)return
 if(!pro&&(e.target.closest('#fire')||e.pointerType==='mouse'&&!e.target.closest('#stick')||e.clientX>W*.5&&!e.target.closest('#stick'))){
 auto=!!e.target.closest('#fire');aim=e.pointerId;held=true;fireAngle=dir
 if(e.target.closest('#fire'))button.setPointerCapture(aim)
 }else{
 let a=stick.getBoundingClientRect(),fixed=e.target.closest('#stick')
 walk={id:e.pointerId,x:fixed?a.left+a.width/2:e.clientX,y:fixed?a.top+a.height/2:e.clientY}
 }
 point(e)
}
window.onpointermove=point
window.onpointerup=window.onpointercancel=e=>{
 if(aim===e.pointerId){aim=null;held=false;finishShot()}
 if(walk?.id===e.pointerId){walk=null;dx=dz=0;nub.style.transform='none'}
}
button.querySelector('svg').style.pointerEvents='none'
const angleDiff=(a,b)=>atan2(sin(a-b),cos(a-b))
let petDir=.42,petPhase=0
function update(dt){
 let age=start<0?-1:t-start,locked=age>=0&&age<3.85,attached=age>=1.18
 if(playable()&&button.hidden){
 button.hidden=stick.hidden=false;$('hud').className='play'
 hint.textContent=finePointer.matches?'WASD para andar · Segure o mouse para mirar e disparar':'Segure e arraste para mirar'
 }
 if(locked&&attached)setText(hint,'Brasa  ·  Encaixe externo  ·  1×')
 let key=(a,b)=>Number(keys.has('Key'+a)||keys.has('Arrow'+b)),mx=dx+key('D','Right')-key('A','Left'),mz=dz+key('S','Down')-key('W','Up'),len=max(1,Math.hypot(mx,mz))
 fitTick(dt);dress()
 stun=max(0,stun-dt)
 if(stun>0||fit||fallen||pro?.caught)mx=mz=0
 if(playable())service(dt)
 let firing=locked?age>1.97&&age<3.62:playable()&&held&&!repair&&!stun&&!fit&&!fallen
 let u=1-Math.exp(-dt*16)
 vx+=((playable()||pro?mx/len:0)-vx)*u;vz+=((playable()||pro?mz/len:0)-vz)*u
 let v=Math.hypot(vx,vz)
 if(v>.1&&!held)dir=fireAngle=atan2(vx,vz)
 if(firing&&aim===null&&v>.15)fireAngle=atan2(vx,vz)
 if(locked)fireAngle=1.48
 else if(firing&&(aim===null||auto)){
  const target=bot.visible?bot.position:mob().nearest(p,8)?.pos
  if(target)fireAngle=atan2(target.x-p.x,target.z-p.z)+Math.asin(min(.5,.48/max(1,p.distanceTo(target))))
 }
 pose+=((firing||locked&&age>1.59?1:0)-pose)*u
 power=clamp(power+dt*(firing?5:-4))
 button.classList.toggle('active',firing)
 let lift=ease((age-.23)/.91)
 let show=ease((age-.15)/.85)*(1-ease((age-3.2)/.83))
 let move=6.35*dt*(firing?.46:pro?.66:1),edges=bounds(p.x)
 p.x=clamp(p.x+vx*move,edges.x0,edges.x1);p.z=clamp(p.z+vz*move,edges.z0,edges.z1);collide(p)
 let d=1-Math.exp(-dt*7)
 let desired=locked?.7+pose*.78:held?fireAngle:v>.08?dir:attached?.56:.62
 const cast=casts.findLast(o=>t-o.born<.55)
 if(cast&&!firing)desired=cast.a
 if(fit)desired=fitInfo(fit).turn+.22*sin(fit.age*2)
 fitView=clamp(fitView+dt*(fit?3:-3))
 let oldHeading=heading
 animateDuo(p,dt)
 heading=oldHeading+angleDiff(desired,oldHeading)*u
 hero.rotation.y=heading;hero.visible=!(ouch>.05&&!fallen&&sin(t*48)>.35)
 if(attached||locked){
 let k=ease(age/.55)
 joint.shoulder.rotation.set(-.28*k-1.11*pose,0,-.38*k+.32*pose)
 joint.elbow.rotation.x=-.59*k+.41*pose-(repair?.85*sin(PI*repair.time/.74):0)
 chest.rotation.y*=1-pose;chest.rotation.x*=1-pose
 face.rotation.x+=.26*k-.24*pose
 }
 if(casts.some(o=>o.kind==='water'&&t-o.born<.55)){hands[1].shoulder.rotation.set(-1.45,0,.12);hands[1].elbow.rotation.x=-.08}
 if(fit){
  face.rotation.x=-.35
  if(fit.slot===3){const k=ease(fit.age*3);hands[1].shoulder.rotation.set(-.62*k,0,.5*k);hands[1].elbow.rotation.x=-.35*k}
  if(fit.slot>3){
   // Levanta a perna esquerda e abre o Brasa para a peça aparecer.
   const k=ease(fit.age*3);hands[0].shoulder.rotation.set(.35*k,0,-.75*k);hands[1].shoulder.rotation.set(-.2*k,0,1.75*k)
   feet[1].hip.rotation.set(-1.02*k,0,.3*k);feet[1].knee.rotation.x=(fit.slot===4?.75:.35)*k;feet[0].hip.rotation.set(.08*k,0,-.12*k)
  }
 }
 {const k=fallen?ease(fallen/.55):0;hero.rotation.x=-1.42*k;hero.position.y=.34*k}
 if(inYard(p.x))life.update(dt,t,p,story,panel())
 let tx=p.x+(p.x<edges.x0+1.6?1.38:-1.38),tz=p.z+.7
 if((playable()||pro)&&v>.1){tx=p.x-1.64*vx-.58;tz=p.z-1.64*vz+.42}
 let a=tx-q.x,b=tz-q.z,l=Math.hypot(a,b)
 q.x=clamp(q.x+a*dt*4,edges.x0-.4,edges.x1+.4);q.z+=b*dt*4;collide(q,.23);if(q.distanceTo(p)>4)q.copy(p)
 petDir+=angleDiff(t<lookWest?-PI/2:l>.3?atan2(a,b):.56,petDir)*d;fox.rotation.y=petDir
 petPhase+=dt*17;let gait=sin(petPhase)*min(1,l*1.8)
 legs.forEach((o,i)=>{o.rotation.x=gait*(i?1:-1)*.79;arms[i].rotation.x=-o.rotation.x})
 body.position.y=.69+.025*sin(4*t)+.08*abs(gait);tail.rotation.y=.93+.49*sin(4*t);head.rotation.set(-.46,.12*sin(t*2),.12*cos(t*2));eyes.forEach(o=>o.scale.y=1-.93*Math.pow(max(0,cos(t*2.3)),90))
 upper.visible=lower.visible=attached;relic.visible=!attached&&!pro
 if(!attached){
 let dest=upper.getWorldPosition(scratch),rot=upper.getWorldQuaternion(turnAt)
 relic.position.set(item.x-.59,.49+sin(t*2.6)*.075,item.z).lerp(dest,lift)
 relic.position.y+=sin(lift*PI)*.88
 relic.rotation.set(-.38,.25,1.46);relic.quaternion.slerp(rot,lift);loose.rotation.x=-.59*lift
 relic.scale.setScalar(1.34-.34*lift)
 }
 zoom=1+show*((W/H<.8?.38:.54)-.29*ease((age-1.55)/.52))
 if(fit)fitZoom+=((fit.slot>3?2.9:1.9)-fitZoom)*d
 zoom*=1+fitZoom*ease(fitView)
 wide+=((inTown(p.x)&&!fit?.66:1)-wide)*d;zoom*=wide
 lead+=((inTown(p.x)&&!fit&&p.x<-431?-3.4:0)-lead)*d*.5
 focusX=show*(p.x+.26+1.85*pose)+lead;focusZ=show*.4
}
function ground(){
 landscape(back,front,S,ox,oy,p,W,H,t)
 marks=marks.filter(o=>t-o.born<2.8)
 for(const o of marks){const [x,y]=screen(o);if(x>-99&&x<W+99&&y>-99&&y<H+99)stain(back,x,y,S,o.kind,t-o.born,o.x*7+o.z)}
 if(playable()&&p.x<-100)drawParts(back,screen,S,t,mob().partsHeap)
 if(village&&inTown(p.x))village.field.actors(back,back,screen,S,t,p,false,W,H,glow)
 if(pro&&home.step>=3)watch.cones(back,screen,S,t)
 for(const o of pools){const [x,y]=screen(o);if(t>o.born&&x>-80&&x<W+80&&y>-60&&y<H+60)slick(back,x,y,S,t,o.x*5+o.z,min(1,(t-o.born)*5)*(o.lit?max(.3,1-(t-o.lit)/4.6):min(1,(16-t+o.born))))}
 if(inYard(p.x))for(const n of folk){const [x,y]=screen(n.at);glow(back,x+S*.1,y,S*1.1,S*.5,'#1a1114cf')}
 for(let o of [p,q,item]){
 if(o===item&&(pro||start>=0&&t-start>1.1))continue
 let [x,y]=screen(o),k=S*(o===p?1.12:.78)
 glow(back,x+.18*k,y,k,.46*k,'#1e1419d9')
 glow(back,x,y,k*.61,k*.25,'#1a1114cf')
 if(o===item){
 glow(back,x,y,k*1.55,k*.82,'#ff9e1488')
 back.strokeStyle='#ffda80';back.lineWidth=2.2
 for(let j=0;j<3;j++){let a=t*.76+j*2.095;back.beginPath();back.ellipse(x,y,k*1.19,k*.52,0,a,a+1.7);back.stroke()}
 }
 }
}
const edgeF=new Float64Array(39),edgeA=new Float64Array(39),edgeB=new Float64Array(39),flameFills=new Map()
function flameFill(color){
 let g=flameFills.get(color)
 if(!g){g=c.createLinearGradient(0,0,1,0);g.addColorStop(0,color);g.addColorStop(.62,color);g.addColorStop(1,color.slice(0,7)+'70');flameFills.set(color,g)}
 return g
}
function jet(){
 let {tip,axis}=nozzle()
 const jetStats=flame(power,shop.data.boost,playable()?energy(gear):100)
 heat.position.copy(tip).addScaledVector(axis,.32);heat.intensity=jetStats.intensity*(4+sin(t*44))
 if(power<.01||!lower.visible)return
 let [x,y]=screen(tip),length=jetStats.reach
 let ax=axis.x,ay=.72*axis.z-.694*axis.y
 let A=atan2(ay,ax),L=S*length*Math.hypot(ax,ay)
 glow(back,x+L*.55*cos(A),y+L*.55*sin(A)+S*.66,length*S*.51,S*1.18*jetStats.width,'#ff6800a0')
 c.save();c.translate(x,y);c.rotate(A);c.scale(L,S*power*jetStats.width)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<7;i++)glow(c,i*.135,0,.34,.28+i*.16,'#fa420034')
 c.globalCompositeOperation='source-over'
 // Advected ridges and individual curving tongues all originate at the nozzle.
 const lean=.28*cos(A)
 function ribbon(j,start,end,radius,off,color){
 // Mesma densidade de pontos por comprimento: línguas curtas pedem menos pontos.
 let drift=t*13+j*8,steps=start>0?22:38,span=end-start
 for(let i=0;i<=steps;i++){
 let u=i/steps,f=start+span*u,z=f*12-drift
 let a=f*(.065*sin(z)+.055*sin(2.13*z+j)+.022*sin(z*4.3))+off*f*(.36+.64*u)-lean*f*f
 let w=radius*(.15+1.45*f)*Math.pow(1-u,.82)*(.89+.16*cos(z*2)+.08*sin(z*5))
 if(start>0)w*=min(1,u*6)*(.65+.35*sin(PI*u))
 edgeF[i]=f;edgeA[i]=a+w;edgeB[i]=a-w
 }
 c.beginPath()
 for(let i=0;i<=steps;i++)c.lineTo(edgeF[i],edgeA[i])
 for(let i=steps;i>=0;i--)c.lineTo(edgeF[i],edgeB[i])
 c.closePath()
 // O degradê vai de 0 a 1 e é esticado até a língua, assim um só serve para todas.
 c.save();c.translate(start,0);c.scale(span,1);c.fillStyle=flameFill(color);c.fill();c.restore()
 }
 for(let [layer,col] of ['#e72b09dc','#ff6611','#ffb619','#fff36a','#fffce6'].entries()){
 let h=1-layer*.137
 for(let j=0;j<9;j++){
 let u=(t*1.14+j*.112)%1
 ribbon(j+layer,(.03+u*.51)*h,(.44+.64*u)*h+.04*sin(t*21+j),.45*h,(j%2?1:-1)*(.23+.56*u)*h,col)
 }
 ribbon(1,0,h*(.925+.064*sin(t*22)),h*.97,0,col)
 }
 c.globalCompositeOperation='lighter'
 glow(c,.04,0,.14,.31,'#fff6ae')
 for(let i=0;i<64;i++){
 let u=(t*(.83+.21*sin(i))+i*.618)%1,f=.12+u*(1+.14*sin(i*3))
 let a=(sin(i*135)*1.11+.18*cos(t*13+i))*u-.43*u*u*cos(A)
 c.fillStyle=i%3?'#ffc42a':'#ff6015';c.globalAlpha=sin(u*PI)
 c.beginPath();c.ellipse(f,a,.006+.014*u,.008+abs(.01*sin(i)),.52*cos(i),0,7);c.fill()
 }
 c.restore()
}
// Água e frio saem do próprio módulo e acompanham o herói.
function spray(){
 casts=casts.filter(o=>t-o.born<LIFE[o.kind])
 for(const o of casts){
  const wet=o.kind==='water'
  if(wet){pumpModel.updateWorldMatrix(true,false);pumpModel.localToWorld(scratch.set(0,-.46,0))}
  else{coldModel.parent.getWorldPosition(scratch);scratch.x+=sin(o.a)*.55;scratch.z+=cos(o.a)*.55}
  const [x,y]=screen(scratch),dx=sin(o.a)*o.reach*S,dy=cos(o.a)*o.reach*S*.72+(scratch.y-.35)*.5*S
  ;(wet?waterJet:frost)(c,x,y,dx,dy,S,t,t-o.born)
  const age=t-o.born
  if(!wet&&age>.2){const [a,b]=screen({x:p.x+sin(o.a)*o.reach,z:p.z+cos(o.a)*o.reach});c.save();c.globalAlpha=age>.65?max(0,(LIFE.ice-age)/.3):1;cluster(c,a,b,S,.75,min(1,(age-.2)*4),o.born*7);c.restore()}
 }
}
function overlay(){
 c.clearRect(0,0,W,H)
 c.fillStyle='#cbc2ac'
 for(let j=0;j<52;j++){
 let a=(j*.647+t*.023)%1
 c.globalAlpha=.25+.23*sin(j+t*2)
 c.beginPath();c.arc(W*((j*.373+.027*sin(j+t))%1),H*a,.6+j%3*.38,0,7);c.fill()
 }
 c.globalAlpha=1
 if(start<0&&!pro){
 let [x,y]=screen(item);y-=S*(1.39+.065*sin(t*4))
 c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle='#412813';c.strokeStyle='#ffe284';c.lineWidth=2.6;c.fillRect(-11,-11,22,22);c.strokeRect(-11,-11,22,22);c.fillStyle='#ffcb4d';c.fillRect(-5,-5,10,10);c.restore()
 for(let j=0;j<18;j++){
 let a=(t*.77+j*.382)%1
 glow(c,x+S*.78*sin(32*j),y+S*(1.39-a),4,6,'#ffef8c')
 }
 }
 let a=(t-start-1.16)*2
 if(start>=0&&a>=0&&a<1){
 let [x,y]=screen(lower.getWorldPosition(scratch))
 c.globalAlpha=1-a;glow(c,x,y,S,S,'#ffde87')
 for(let j=0;j<27;j++){let d=j*3.882,s=S*(.52+.53*sin(j*7));c.strokeStyle='#fffac5';c.lineWidth=2;c.beginPath();c.moveTo(x+a*cos(d)*s,y+a*sin(d)*s);c.lineTo(x+cos(d)*(a+.17)*s,y+sin(d)*(a+.17)*s);c.stroke()}
 c.globalAlpha=1
 }
 jet();spray();idleLights();fitLights()
}
document.addEventListener('visibilitychange',()=>{clearInput();detail.reset(true);last=performance.now()})
let last=performance.now()
// Telas de 120 Hz ou mais desenham um quadro sim, outro não: metade do gasto, ainda a 60 fps ou mais.
const MIN_FRAME=10.5
function loop(now){
 if(film){last=now;requestAnimationFrame(loop);return}
 if(now-last<MIN_FRAME&&!redraw){requestAnimationFrame(loop);return}
 let interval=now-last
 let elapsed=clamp((now-last)/1000,0,1.65);last=now
 if(!term.hidden)termTick(elapsed)
 if(!talk.hidden)talkTick(min(elapsed,.1))
 if(shop.open)dollTick(min(elapsed,.1));else if(dollOn)dollEnd()
 if(!mapShade.hidden||shop.open||panel()){
 detail.reset()
 if(panel())redraw=false
 if(redraw)draw()
 requestAnimationFrame(loop);return
 }
 detail.sample(interval)
 let count=Math.ceil(elapsed*30)
 for(let i=0;i<count&&!shop.open;i++){let dt=elapsed/count;t+=dt;update(dt);tick(dt)}
 draw();requestAnimationFrame(loop)
}
function draw(){redraw=false;frameCamera();ground();overlay();labels();r.render(scene,cam)}
// A fonte precisa estar pronta antes do primeiro texto no canvas; sem ela, o jogo segue com a do aparelho.
const letters=Promise.race([Promise.all(['500 16px Brasa','800 16px Brasa'].map(f=>document.fonts?.load(f))).catch(()=>{}),new Promise(ok=>setTimeout(ok,2500))])
Promise.all([prepare(),letters]).then(()=>{
 addArt(props({ell,block,band,group}).map(picture))
 const shots=(all,n)=>Object.fromEntries(Object.entries(all).map(([k,o],i)=>{const g=o.root||o;if(o.yaw)g.rotation.y=o.yaw;return [k,picture(g,n+i)]}))
 addPlace('c:',campLayout(),shots(campProps(),3),true);addPlace('h:',homeLayout(),shots(homeProps({ell,block,band,group}),3))
 if(story.path)openGate();redraw=true;begin();requestAnimationFrame(loop)}).catch(err=>{console.error(err);hint.textContent='Não foi possível abrir a estrada. Recarregue a página.'})
function software(canvas){
 const c=canvas.getContext('2d'),f=document.createElement('canvas'),g=f.getContext('2d')
 let ratio=1,bg,cache=new Map(),dim,buf,depth
 let origin;function model(mesh,scale){
 let geo=mesh.geometry,pos=geo.attributes.position.array,n=geo.attributes.normal.array,id=geo.index.array
 let m=mesh.matrixWorld.elements,nm=new T.Matrix3().getNormalMatrix(mesh.matrixWorld).elements
 let pts=cache.get(geo)
 if(!pts){pts=new Float32Array(pos.length*4/3);cache.set(geo,pts)}
 let color=mesh.material.color.getHex(),red=color>>16,green=color>>8&255,blue=color&255
 for(let i=0,j=0;i<pos.length;i+=3,j+=4){
 let x=pos[i],y=pos[i+1],z=pos[i+2],X=x*m[0]+y*m[4]+z*m[8]+m[12]-origin.x,Y=x*m[1]+y*m[5]+z*m[9]+m[13],Z=x*m[2]+y*m[6]+z*m[10]+m[14]-origin.z
 pts[j]=dim*.5+X*scale;pts[j+1]=dim*.54+(.72*Z-.694*Y)*scale;pts[j+2]=.72*Y+.694*Z
 x=n[i];y=n[i+1];z=n[i+2]
 X=x*nm[0]+y*nm[3]+z*nm[6];Y=x*nm[1]+y*nm[4]+z*nm[7];Z=x*nm[2]+y*nm[5]+z*nm[8]
 let l=sqrt(X*X+Y*Y+Z*Z)||1
 pts[j+3]=.79+.09*Y/l+.24*max(0,(-.45*X+.8*Y+.36*Z)/l)
 }
 for(let i=0;i<id.length;i+=3){
 let A=id[i]*4,B=id[i+1]*4,C=id[i+2]*4,x=pts[A],y=pts[A+1],u=pts[B]-x,v=pts[B+1]-y,s=pts[C]-x,t=pts[C+1]-y,D=u*t-v*s
 if(D>=-.000001)continue
 let x1=max(0,Math.ceil(x+min(0,u,s))),x2=min(dim-1,Math.floor(x+max(0,u,s))),y1=max(0,Math.ceil(y+min(0,v,t))),y2=min(dim-1,Math.floor(y+max(0,v,t)))
 for(let Y=y1;Y<=y2;Y++)for(let X=x1;X<=x2;X++){
 let b=((X-x)*t-(Y-y)*s)/D,h=((Y-y)*u-(X-x)*v)/D,a=1-b-h
 if(a<0||b<0||h<0)continue
 let k=Y*dim+X,z=a*pts[A+2]+b*pts[B+2]+h*pts[C+2]
 if(depth[k]>=z)continue
 depth[k]=z;let L=color===hot?1.2:a*pts[A+3]+b*pts[B+3]+h*pts[C+3],data=buf.data
 k*=4;data[k]=L*red;data[k+1]=L*green;data[k+2]=L*blue;data[k+3]=255
 }
 }
 }
 return {setPixelRatio(v){ratio=min(v,1.5)},setSize(w,h){canvas.width=w*ratio;canvas.height=h*ratio;dim=f.width=f.height=360;buf=g.createImageData(dim,dim);depth=new Float32Array(dim*dim)},
 // Retrato de um objeto só, para o inventário.
 portrait(ctx,root,w,h,half,y){
 origin={x:0,z:-y*.694/.72};buf.data.fill(0);depth.fill(-100);root.updateMatrixWorld(true)
 root.traverseVisible(o=>{if(o.isMesh)model(o,dim/2/half*.94)})
 g.putImageData(buf,0,0);ctx.drawImage(f,(w-h)/2,-h*.04,h,h)
 },
 render(){
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,W,H)
 for(let root of [player,pet,relic,bot,drop,...foes.list.map(e=>e.root),...folk.map(n=>n.root),...watch.roots].filter(o=>o.visible).sort((a,b)=>a.position.z-b.position.z)){
 origin=root.position;root.updateMatrixWorld(true);buf.data.fill(0);depth.fill(-100)
 const factor=max(1,root.scale.x);root.traverseVisible(o=>{if(o.isMesh)model(o,dim/5.8/factor)})
 let [x,y]=screen({x:origin.x,z:origin.z})
 if(x<-200||x>W+200||y<-200||y>H+300)continue
 g.putImageData(buf,0,0);c.drawImage(f,x-2.9*S*factor,y-3.132*S*factor,5.8*S*factor,5.8*S*factor)
 }
 }}
}

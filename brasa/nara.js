// Nara, a irmã do viajante: mecânica de estrada. Mesmo formato dos objetos de people() em gente.js.
import * as T from './three.module.min.js'
import {parts} from './inimigos.js?v=prologo'
const {sin,cos,PI,max,pow}=Math
const drum=new T.CylinderGeometry(1,1,2,24),tor=new T.TorusGeometry(1,.22,10,26),flare=new T.CylinderGeometry(.72,1,2,28,1,true,PI*.2,PI*1.6)
const hair=0x30223b,lock=0x45304b,skin=0xffbd87,red=0xe72f29,red2=0xa91b30,brass=0xffb731,belt=0x9f4826,boot=0x66312c
const coat=0x36577a,coat2=0x27405e,coat3=0x4d7199,shirt=0xe7d7b8,pants=0x4a3f3a
export function nara(kit,scene){
 const k=parts(kit),{ell,group}=kit,{pad,cable,rivets}=k
 const root=group(scene),chest=group(root,0,1,0),head=group(chest,0,1,-.05),arms=[],lids=[],hips=[]
 // Tronco e casaco longo aberto na frente.
 ell(chest,coat,0,.02,0,.44,.55,.36);ell(chest,shirt,0,.06,.17,.2,.42,.22);ell(chest,pants,0,-.3,0,.4,.22,.33);ell(chest,belt,0,-.15,0,.455,.075,.38);pad(chest,brass,0,-.15,.38,.09,.065,.03)
 const skirt=ell(chest,coat,0,-.47,-.02,.57,.31,.46,flare);skirt.material=new T.MeshStandardMaterial({color:coat,roughness:.86,side:T.DoubleSide,userData:{liso:true}})
 const hem=ell(chest,coat2,0,-.75,-.02,.575,.035,.465,flare);hem.material=new T.MeshStandardMaterial({color:coat2,roughness:.86,side:T.DoubleSide,userData:{liso:true}})
 for(const s of [-1,1]){
  // Lapelas, costuras, bolsos e botões.
  const l=pad(chest,coat3,s*.22,.17,.33,.075,.25,.035);l.rotation.set(-.2,s*.35,s*.22)
  pad(chest,coat2,s*.36,-.34,.33,.13,.11,.05).rotation.y=s*.65;pad(chest,coat3,s*.36,-.25,.36,.14,.035,.05).rotation.y=s*.65;ell(chest,brass,s*.37,-.27,.42,.03)
  for(const y of [.06,-.06])ell(chest,brass,s*.23,y,.385,.032,.032,.02)
  const strap=pad(chest,0x6b4123,s*.3,.22,.29,.048,.31,.05);strap.rotation.set(-.35,0,s*.08);ell(chest,0xc9a24a,s*.29,.16,.38,.055,.045,.025)
  // Pernas com quadril e joelho para andar.
  const hip=group(chest,s*.2,-.34,0),knee=group(hip,0,-.3,0);hips.push({hip,knee})
  ell(hip,pants,0,-.15,0,.18,.26,.18);ell(knee,boot,0,-.11,0,.19,.19,.19);ell(knee,0x8a4a34,0,0,.01,.2,.06,.2);pad(knee,boot,0,-.26,.09,.19,.1,.27);pad(knee,0x1c1a1c,0,-.33,.09,.2,.035,.28)
  for(const y of [-.08,-.16])ell(knee,brass,s*.17,y,.06,.03,.025,.03)
  const arm=group(chest,s*.44,.33,0),fore=group(arm,0,-.34,0);arms.push({arm,fore})
  ell(arm,coat,s*.03,-.12,0,.19,.25,.2);ell(arm,coat3,s*.03,.06,0,.2,.075,.21);ell(fore,coat,s*.03,-.04,0,.15,.17,.16);ell(fore,coat3,s*.03,-.16,0,.175,.065,.18)
  ell(fore,boot,s*.03,-.27,.02,.15,.15,.16);ell(fore,boot,-s*.07,-.24,.1,.075);ell(fore,brass,s*.03,-.22,.15,.08,.025,.02)
  // Rosto: o mesmo desenho do viajante.
  ell(head,skin,s*.65,-.109,.06,.13,.174,.132);ell(head,hair,s*.61,.09,.22,.12,.34,.17).rotation.z=s*.14
  const lid=group(head,s*.271,-.105,.669);lid.rotation.y=s*.39;lids.push(lid)
  ell(lid,0x28162c,0,0,0,.09,.128,.045);ell(lid,0xffffff,-.023,.047,.043,.031);ell(lid,0x994735,.017,-.068,.036,.022,.015,.012);ell(lid,0x28162c,s*.07,.09,.012,.06,.022,.02).rotation.z=s*.5
  ell(head,hair,s*.279,.082,.64,.126,.036,.035).rotation.z=s*.2
  ell(head,0xff8769,s*.408,-.239,.578,.09,.04,.024).rotation.y=s*.69
  ell(head,brass,s*.74,-.27,.06,.045,.05,.045)
 }
 ell(head,skin,0,-.053,.122,.682,.621,.614);ell(head,0x8d3a40,0,-.335,.66,.1,.036,.028);ell(head,0xffae75,0,-.19,.72,.055,.045,.038)
 // Graxa na bochecha.
 ell(head,0x6d5a5a,.33,-.31,.655,.075,.026,.015).rotation.z=.5
 // Cabelo: franja de lado e rabo alto preso com latão.
 ell(head,hair,0,.135,-.145,.773,.728,.712);ell(head,hair,0,.43,.21,.69,.42,.49)
 for(let i=-1;i<=1;i++)ell(head,lock,-i*.23+.03,.37+Math.abs(i)*.06,.56,.18,.31,.15).rotation.z=.75-i*.22
 for(const s of [-1,1])ell(head,lock,s*.47,.31,.41,.22,.3,.19).rotation.z=s*.6
 ell(head,brass,.24,.79,-.33,.17,.085,.17,drum).rotation.z=-.5
 // Coque alto desarrumado, com mechas soltas.
 ell(head,hair,.28,.93,-.36,.3,.27,.29)
 for(const [c,x,y,z,a,b,r] of [[lock,.17,1.05,-.22,.15,.19,.5],[lock,.46,1.02,-.3,.14,.22,-.8],[hair,.52,.86,-.46,.13,.23,-1.9],[lock,.23,1.15,-.42,.11,.17,0]])ell(head,c,x,y,z,a,b,a).rotation.z=r
 for(const [x,y,z,a,b,r] of [[.72,.34,.2,.055,.3,.22],[-.72,.06,.16,.045,.25,-.16]])ell(head,lock,x,y,z,a,b,.08).rotation.z=r
 // Cachecol vermelho, igual ao do viajante.
 ell(chest,red2,0,.43,0,.54,.19,.47);ell(chest,red,0,.475,.085,.552,.16,.478);ell(chest,0xff5635,-.18,.5,.44,.18,.075,.1).rotation.z=.25
 const scarf=group(chest,-.36,.43,-.15)
 ell(scarf,red,-.2,-.16,-.22,.16,.075,.46).rotation.set(-.4,.75,0);ell(scarf,0xff5635,-.36,-.26,-.1,.12,.065,.36).rotation.set(-.4,1.1,0)
 // Óculos de solda pendurados.
 for(const s of [-1,1]){
  const g=group(chest,s*.13,.27,.5);g.rotation.set(-.5,s*.25,0)
  ell(g,0x4b565e,0,0,0,.125,.125,.06);const a=ell(g,brass,0,0,.06,.1,.1,.09,tor);a.userData.aro=1;ell(g,0x173f35,0,0,.055,.085,.085,.03);ell(g,0x8fe8c8,-.028,.028,.085,.028,.016,.008).rotation.z=.5
 }
 pad(chest,0x4b565e,0,.27,.52,.035,.025,.03);cable(chest,0x2b2c30,[[-.24,.29,.47],[-.36,.4,.25],[-.3,.46,0]],.022);cable(chest,0x2b2c30,[[.24,.29,.47],[.36,.4,.25],[.3,.46,0]],.022)
 // Mochila de viagem com rolo, cantil, chave e antena.
 pad(chest,0x8a5a30,0,.02,-.52,.42,.46,.24);pad(chest,0xa8713c,0,.4,-.53,.44,.13,.26);pad(chest,0x6b4123,0,-.18,-.76,.27,.17,.07);ell(chest,brass,0,-.06,-.85,.05,.04,.02)
 for(const s of [-1,1]){pad(chest,0x5a371f,s*.22,.16,-.77,.04,.36,.03);ell(chest,brass,s*.22,.3,-.81,.045,.035,.02)}
 const roll=ell(chest,0x7c8a58,0,.62,-.52,.16,.48,.16,drum);roll.rotation.z=PI/2;for(const s of [-1,1]){const q=ell(chest,0x5a371f,s*.26,.62,-.52,.17,.03,.17,drum);q.rotation.z=PI/2}
 ell(chest,0x9ab1bf,-.5,-.1,-.52,.12,.18,.09);ell(chest,0x3a4046,-.5,.1,-.52,.05,.04,.05)
 pad(chest,0xb9c3c8,.49,.04,-.52,.035,.3,.03);ell(chest,0xb9c3c8,.49,.38,-.52,.08,.08,.08,tor)
 cable(chest,0x9ab1bf,[[.3,.3,-.72],[.52,.9,-.72],[.6,1.65,-.72]],.028);cable(chest,0x9ab1bf,[[.46,1.34,-.72],[.62,1.31,-.72],[.74,1.34,-.72]],.018)
 ell(chest,red,.6,1.69,-.72,.07);ell(chest,0x3a4046,.33,.32,-.72,.08,.08,.06);cable(chest,0x2f7077,[[.33,.3,-.75],[.1,.1,-.84],[-.15,.4,-.76]],.022)
 const n={id:'nara',name:'Nara',job:'mecânica',color:'#ff7a5a',at:{x:0,z:0},turn:0,half:1.2,mid:1.98,root,chest,head,arms,lids,hips,face:0}
 root.visible=false
 n.animate=(t,look,talk=0)=>{
  const b=sin(t*2.4+.9);n.face+=Math.atan2(sin(look-n.face),cos(look-n.face))*.08
  root.rotation.y=n.face;chest.position.y=1+.013*b;chest.rotation.set(0,0,.02*sin(t*1.05))
  head.rotation.set(-.32+.03*b+.07*talk*sin(t*9),.07*sin(t*.7),.05+.03*sin(t*1.2)+.04*talk*sin(t*5))
  arms.forEach(({arm,fore},i)=>{const q=i?1:-1;arm.rotation.set(-.12-talk*(i?.7:.3)*(1+.3*sin(t*6+i*2)),0,q*(.22+.02*b+talk*.15));fore.rotation.x=-.4-talk*(i?.75:.3)*(1+.25*sin(t*7+i))})
  for(const h of hips){h.hip.rotation.x=0;h.knee.rotation.x=0}
  scarf.rotation.set(.06*sin(t*3),.1*sin(t*2.2),0)
  for(const l of lids)l.scale.y=1-.95*pow(max(0,cos(t*1.5+2)),120)
 }
 n.animate(0,0)
 return n
}

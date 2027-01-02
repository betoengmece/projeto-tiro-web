export const types=['Cobre','Isolado','Blindado'],life=[16,28,44]
export const slots=['Cabeça','Braço direito','Corpo','Braço esquerdo','Coxas','Botas']
export const parts=['Visor','Brasa','Peitoral','Manopla','Grevas','Botas']
export function initGear(a){
 a.gear??={auto:true,autoVersion:1,stock:[2,0,0],lines:[5,9,13,16].map(left=>({type:0,left,wait:0})),
  scrap:{},found:[0,1,0,0,0,0],equipped:[false,true,false,false,false,false],kills:0}
 // Missão e estação (partidas antigas ganham os campos vazios).
 a.gear.story??={};a.gear.story.bridges??=[]
 a.gear.alt??={}
 // Vida, sucata (dinheiro) e kits. Quem já lutou começa com algum troco.
 a.gear.hp??=100;a.gear.coins??=Math.min(60,a.gear.kills*3);a.gear.kits??=0
 // Ativa uma única vez em partidas anteriores à nova configuração padrão.
 if(!a.gear.autoVersion){a.gear.auto=true;a.gear.autoVersion=1}
 return a.gear
}
export const energy=g=>g.lines.reduce((n,l)=>n+(l.left>0?25:0),0)
// Redução de dano, em %: peças comuns protegem um pouco; a Blindagem, muito.
const shield=[6,0,10,6,6,6]
export const defense=g=>g.equipped.reduce((n,on,i)=>n+(!on||i===1?0:!g.alt[i]?shield[i]:i===2&&g.alt[i]===2?30:3),0)
export function pulse(g){
 const broken=[]
 g.lines.forEach((l,i)=>{
  if(l.left>0){if(--l.left===0){l.wait=2;broken.push(i)}}
  else if(l.wait>0)l.wait--
 })
 return broken
}
export function nextRepair(g){
 if(!g.auto||!g.stock.some(Boolean))return -1
 const disabled=!energy(g)
 return g.lines.findIndex(l=>!l.left&&(!l.wait||disabled))
}
export function replace(g,i,type=g.stock.findIndex(n=>n>0)){
 if(!g.lines[i]||g.lines[i].left||!(g.stock[type]>0))return false
 g.stock[type]--
 g.lines[i]={type,left:life[type],wait:0}
 return true
}
export function loot(g,wreck){
 if(wreck&&g.scrap[wreck])return ''
 if(wreck)g.scrap[wreck]=1
 else g.kills++
 const n=Math.random(),kind=n<.52?0:n<.84?1:2
 g.stock[kind]++
 let msg='+1 fio · '+types[kind]
 if(wreck){
  const choices=[0,2,3,4,5],missing=choices.filter(i=>!g.found[i]),pool=missing.length?missing:choices
  const part=pool[Math.floor(Math.random()*pool.length)]
  g.found[part]++;msg+='   /   +1 '+parts[part]
 }
 return msg
}

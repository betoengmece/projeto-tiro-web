import {pilotPercent} from './fire.js?v=piloto'
import {initGear,slots,parts,types,life,energy,replace} from './gear.js?v=estacao'
const $=id=>document.getElementById(id)
const key='brasa:arm:01'
function permutations(a){return a.length?a.flatMap(x=>permutations(a.filter(y=>x!==y)).map(p=>x+p)):['']}
export const configs=permutations(['0','1','2','3'])
export function makeArm(){
 const table=configs.map((_,i)=>i<2?20:i<9?-20:0)
 for(let i=23;i>0;i--){const j=Math.floor(Math.random()*(i+1));[table[i],table[j]]=[table[j],table[i]]}
 return {serial:crypto.randomUUID().slice(0,8).toUpperCase(),table,owned:false,installed:false,wire:[-1,-1,-1,-1],tried:{},boost:0}
}
export function workshop(reset){
 let arm
 try{arm=JSON.parse(localStorage.getItem(key))}catch{}
 if(!arm||arm.table?.length!==24)arm=makeArm()
 function save(){try{localStorage.setItem(key,JSON.stringify(arm))}catch{$('warn').hidden=false}}
 const modal=$('modal'),board=$('board'),colors=['#ff705c','#ffc447','#53e7cf','#87aaff'],starts=[[31,52],[31,156],[309,52],[309,156]],ports=[[126,62],[214,62],[126,146],[214,146]]
 let selected=-1,drag=null,tested=false,confirming=false
 const g=initGear(arm)
 const icons=['M5 26V14Q5 4 18 4T31 14V26L24 32H12ZM5 15L18 18L31 15M11 19V24L16 26M25 19V24L20 26','M12 5H24L29 12L25 23H11L7 12ZM10 23V30H26V23M14 30V34H22V30M14 9V18H22V9Z','M3 9L12 4L18 10L24 4L33 9L29 17L26 16V29L18 33L10 29V16L7 17ZM10 16L18 21L26 16M18 21V30','M10 4H26L24 17L29 13L31 18L24 31H12L6 20ZM9 14H24M12 24H24M15 17V22M20 17V22','M6 5H30L32 30L21 32L18 16L15 32L4 30ZM6 10H30M5 22L15 25M31 22L21 25','M6 5H16V30H2V25L7 20ZM30 5H20V30H34V25L29 20ZM6 12H16M20 12H30M3 26H16M20 26H33']
 let mode='gear',kind=0
 // Módulos de cada espaço. Em gear.alt, true é o primeiro e 2 é o segundo.
 const extras={0:[['Clarão','flash',true]],2:[['Frio','cold',true],['Blindagem','armor',2]],3:[['Bomba','pump',true],['Bobina','coil',2]],4:[['Pistão','piston',true]],5:[['Óleo','oil',true]]}
 const nameOf=i=>g.alt[i]?extras[i].find(e=>e[2]===g.alt[i])[0]:parts[i]
 const owned=i=>(extras[i]||[]).filter(e=>g.story[e[1]]).map(e=>e[2]),owns=i=>owned(i).length
 function garage(){
  $('loadout').hidden=mode!=='gear';$('weapon').hidden=mode==='gear'
  $('maintenance').hidden=mode!=='wires';$('chipPane').hidden=mode!=='chip'
  $('maint').classList.toggle('on',mode==='wires');$('puzzle').classList.toggle('on',mode==='chip')
  $('puzzle').disabled=!arm.owned;$('puzzle').textContent=arm.owned?'Chip':'Sem chip'
  $('automatic').checked=g.auto
  $('gearGrid').innerHTML=slots.map((s,i)=>`<button data-part="${i}" class="${g.equipped[i]?'on':g.found[i]||owns(i)?'available':''}">${s}<svg viewBox="0 0 36 36" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"><path d="${icons[i]}"/></svg><span>${i===1?'Brasa · '+energy(g)+'%':g.equipped[i]?nameOf(i):g.found[i]||owns(i)?'Equipar':'Vazio'}</span></button>`).join('')
  $('bag').textContent=parts.map((s,i)=>i!==1&&g.found[i]?s+' ×'+g.found[i]:'').filter(Boolean).join(' · ')||'Extraia peças das máquinas marcadas com ◆.'
  if(!g.stock[kind])kind=Math.max(0,g.stock.findIndex(Boolean))
  for(const el of document.querySelectorAll('.stock'))el.innerHTML=types.map((s,i)=>`<button class="${mode==='wires'&&kind===i&&g.stock[i]?'selected':''}" data-kind="${i}">${s}<b>×${g.stock[i]}</b><span>${life[i]} tiros</span></button>`).join('')
  $('lines').innerHTML=g.lines.map(({type,left,wait},i)=>`<div><div class=row><b style="color:${colors[i]}">${i+1} · ${types[type]}</b>${left?'<span>'+left+' / '+life[type]+'</span>':'<em>Rompido</em><button data-fix="'+i+'" '+(g.stock[kind]?'':'disabled')+'>Trocar</button>'}</div><i style="--hue:${colors[i]};--v:${100*left/life[type]}%"></i></div>`).join('')
  $('how').textContent=g.stock.some(Boolean)?'Para trocar à mão, escolha o fio da reserva e toque em Trocar. A ligação do chip é mantida.':'Sem reserva. A chama piloto funciona sem fios. Derrote inimigos de perto ou extraia peças.'
 }
 $('gearGrid').onclick=e=>{
  const i=Number(e.target.closest('button')?.dataset.part)
  if(i===1)return show('wires')
  if(!g.found[i]&&!owns(i)){$('gearNote').textContent='Procure '+parts[i].toLowerCase()+' nas máquinas marcadas com ◆.';return}
  // Alterna entre guardado, peça comum e módulo da estação.
  const list=[null,...(g.found[i]?[false]:[]),...owned(i)]
  const next=list[(list.indexOf(g.equipped[i]?g.alt[i]||false:null)+1)%list.length]
  g.equipped[i]=next!==null;g.alt[i]=next||false;save();garage()
  $('gearNote').textContent=next===null?'Espaço livre':nameOf(i)+' · equipado'
 }
 $('backGear').onclick=()=>show()
 $('maint').onclick=()=>show('wires')
 $('puzzle').onclick=()=>show('chip')
 $('automatic').onchange=e=>{g.auto=e.target.checked;save()}
 for(const el of document.querySelectorAll('.stock'))el.onclick=e=>{
  const k=Number(e.target.closest('button')?.dataset.kind)
  if(g.stock[k])kind=k
  show('wires')
 }
 $('lines').onclick=e=>{if(replace(g,Number(e.target.dataset.fix),kind)){save();render()}}
 function render(){
 if(!drag)garage()
 $('serial').textContent='BRASA  /  Nº '+arm.serial
 $('power').textContent=(energy(g)?energy(g)*(100+arm.boost)/100:pilotPercent)+'%'
 $('power').style.color=!energy(g)?'#ff9950':arm.boost>0?'#74f5be':arm.boost<0?'#ff8069':'#ffd887'
 $('mount').hidden=arm.installed;$('circuit').hidden=!arm.installed
 $('amount').textContent=Object.keys(arm.tried).length+' / 24 testadas'
 $('help').textContent=arm.installed?'Arraste cada fio até uma entrada. Para trocar dois fios, ligue um deles à entrada do outro.':'Arraste o chip até o encaixe no braço ou toque no chip e depois no encaixe.'
 if(!arm.installed)return
 let links='',pins=''
 starts.forEach(([x,y],i)=>{
 let pos=arm.wire[i],moving=drag?.i===i&&drag.moved
 let [a,b]=moving?drag.pt:pos<0?[x+(x<170?36:-36),y]:ports[pos]
 let mid=x<170?92:248
 let path='M'+x+' '+y+' C'+mid+' '+y+' '+(a+(x<170?-38:38))+' '+b+' '+a+' '+b
 links+='<path d="'+path+'" stroke="#07131c" stroke-width="12"/><path d="'+path+'" stroke="'+colors[i]+'" stroke-width="7" '+(g.lines[i].left?'':'stroke-dasharray="6 6" opacity=".45"')+'/>'
 pins+='<g data-wire="'+i+'"><circle cx="'+x+'" cy="'+y+'" r="23" fill="#101e2b" stroke="'+(selected===i?'white':colors[i])+'" stroke-width="'+(selected===i?4:2)+'"/><text x="'+x+'" y="'+(y+6)+'" fill="'+colors[i]+'">'+(i+1)+'</text></g>'
 if(pos<0||moving)links+='<circle cx="'+a+'" cy="'+b+'" r="7" fill="'+colors[i]+'" data-wire="'+i+'"/>'
 })
 ports.forEach(([x,y],i)=>{
 const k=arm.wire.indexOf(i)
 pins+='<g data-port="'+i+'"><circle cx="'+x+'" cy="'+y+'" r="22" stroke="'+(colors[k]||'#79929f')+'" fill="'+(colors[k]||'#102634')+'" stroke-width="2"/><text x="'+x+'" y="'+(y+6)+'" fill="'+(k<0?'white':'#0a1926')+'">'+(k<0?'＋':k+1)+'</text><text x="'+x+'" y="'+(y+(i<2?-29:39))+'" fill="#b6cbd1" font-size="14">'+('ABCD'[i])+'</text></g>'
 })
 $('links').innerHTML=links;$('pins').innerHTML=pins
 const code=arm.wire.join(''),complete=!arm.wire.includes(-1),seen=Object.hasOwn(arm.tried,code),v=arm.tried[code]
 $('test').disabled=!complete
 $('status').textContent=complete?(seen?(tested?'Fogo ajustado  ·  ':'Já testada  ·  ')+(v>0?'+':'')+v+'%':'Combinação inédita'):(4-arm.wire.filter(i=>i<0).length)+' de 4 fios ligados'
 $('status').style.color=seen&&v>0?'#63ffc5':seen&&v<0?'#ff9884':'white'
 }
 save()
 function show(page='gear'){
 mode=page;modal.scrollTop=0
 modal.hidden=false;selected=-1;tested=false;confirming=false;$('new').textContent='Novo braço';render()
 }
 function close(){modal.hidden=true;drag=null;$('ghost').hidden=true}
 function install(){arm.installed=true;save();render()}
 $('chip').onpointerdown=e=>{
 drag={i:4,x:e.clientX,y:e.clientY};$('chip').setPointerCapture(e.pointerId);$('chip').classList.add('chosen')
 }
 $('socket').onclick=()=>{if($('chip').classList.contains('chosen'))install()}
 $('chip').onclick=()=>$('chip').classList.add('chosen')
 function connect(i,j){
 let k=arm.wire.indexOf(j)
 if(k>=0)arm.wire[k]=arm.wire[i]
 arm.wire[i]=j;selected=-1;tested=false;save();render()
 }
 function coords(e){let v=board.getBoundingClientRect();return [(e.clientX-v.left)*340/v.width,(e.clientY-v.top)*208/v.height]}
 board.onpointerdown=e=>{
 const el=e.target.closest('[data-wire],[data-port]')
 if(!el)return
 let port=el.dataset.port
 if(port!==undefined&&selected>=0){connect(selected,+port);return}
 let i=port===undefined?+el.dataset.wire:arm.wire.indexOf(+port)
 if(i<0)return
 drag={i,x:e.clientX,y:e.clientY};selected=i;board.setPointerCapture(e.pointerId);render()
 }
 modal.onpointermove=e=>{
 if(!drag)return
 let x=e.clientX,y=e.clientY
 if(Math.hypot(x-drag.x,y-drag.y)<4&&!drag.moved)return
 drag.moved=true
 if(drag.i===4){let g=$('ghost');g.hidden=false;g.style.left=x+'px';g.style.top=y+'px'}
 else{drag.pt=coords(e);render()}
 }
 modal.onpointerup=e=>{
 if(!drag)return
 let {i,moved}=drag;drag=null;$('ghost').hidden=true
 if(i===4){
 let b=$('socket').getBoundingClientRect()
 if(e.clientX>b.left-20&&e.clientX<b.right+20&&e.clientY>b.top-20&&e.clientY<b.bottom+20)install()
 }else if(moved){
 let [x,y]=coords(e),j=ports.findIndex(([a,b])=>Math.hypot(a-x,b-y)<33)
 if(j>=0)connect(i,j);else render()
 }
 }
 modal.onpointercancel=()=>{drag=null;$('ghost').hidden=true;render()}
 $('test').onclick=()=>{
 let code=arm.wire.join(''),idx=configs.indexOf(code)
 if(idx<0)return
 arm.boost=arm.tried[code]=arm.table[idx];tested=true;save();render()
 }
 $('undo').onclick=()=>{arm.wire.fill(-1);selected=-1;tested=false;save();render()}
 $('close').onclick=close
 $('new').onclick=()=>{
 if(!confirming){confirming=true;$('new').textContent='Apagar este braço e recomeçar?';return}
 arm=makeArm();arm.gear=g;save();close();$('chip').classList.remove('chosen');reset()
 }
 return {gear:g,save,get data(){return arm},get open(){return !modal.hidden},pickup(){arm.owned=true;save();show('chip')},show,close}
}

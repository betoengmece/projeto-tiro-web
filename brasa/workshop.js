import {pilotPercent} from './fire.js?v=piloto'
import {MODULES} from './encaixes.js?v=prologo'
import {initGear,slots,parts,types,life,energy,replace,defense} from './gear.js?v=patio'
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
 // ---- mochila: 20 casas; cada item guarda o lugar em que foi deixado.
 // Itens: p0..p5 peça comum, m:chave módulo, w0..w2 fio, k0 kit. art vem de brasa.js e desenha o modelo 3D.
 const CELLS=20,art={thumb:()=>'',changed(){}},places=['na cabeça','no braço direito','no corpo','no braço esquerdo','nas coxas','nas botas']
 let picked=null,move=null
 const mod=(i,alt)=>MODULES.find(m=>m.slot===i&&m.alt===alt)
 const worn=i=>i===1?'brasa':!g.equipped[i]?null:g.alt[i]?'m:'+mod(i,g.alt[i]).key:'p'+i
 const count=id=>id==='k0'?g.kits:id[0]==='w'?g.stock[+id[1]]:id[0]==='p'?g.found[+id[1]]-(worn(+id[1])===id?1:0):g.story[id.slice(2)]&&!slots.some((_,i)=>worn(i)===id)?1:0
 function info(id){
  if(id==='brasa')return {name:'Brasa',slot:1,text:'Lança-chamas · '+energy(g)+'% de energia'}
  if(id[0]==='w'){const k=+id[1];return {name:'Fio '+types[k].toLowerCase(),slot:1,text:life[k]+' tiros · arraste até o Brasa para trocar um fio rompido'}}
  if(id==='k0')return {name:'Kit de reparo',slot:-1,text:'Recupera 50 de vida'}
  if(id[0]==='p')return {name:parts[+id[1]],slot:+id[1],text:'Peça comum · '+[6,0,10,6,6,6][+id[1]]+'% menos dano'}
  const m=MODULES.find(m=>m.key===id.slice(2));return {name:m.name,slot:m.slot,text:m.what[0].toUpperCase()+m.what.slice(1)+(m.live?'':' · só visual por enquanto')}
 }
 function bag(){
  const all=['p0','p2','p3','p4','p5',...MODULES.map(m=>'m:'+m.key),'w0','w1','w2','k0'].filter(id=>count(id)>0)
  const b=Array.from({length:CELLS},(_,i)=>all.includes(g.bag?.[i])?g.bag[i]:null)
  b.forEach((id,i)=>{if(id&&b.indexOf(id)!==i)b[i]=null})
  for(const id of all)if(!b.includes(id))b[b.indexOf(null)]=id
  return g.bag=b
 }
 const tile=id=>`<img src="${art.thumb(id)}" alt="" draggable=false>`
 function note(text){$('gearNote').innerHTML='<span></span>';$('gearNote').firstChild.textContent=text}
 function details(){
  $('vitals').textContent='♥ '+Math.ceil(g.hp)+'   Defesa '+defense(g)+'%   Sucata '+g.coins
  if(!picked)return note('Arraste uma peça até o corpo, ou de volta para a mochila.')
  const d=info(picked),on=slots.some((_,i)=>worn(i)===picked)
  $('gearNote').innerHTML=`<span><b>${d.name}</b><br>${d.text}</span>`+(picked[0]==='w'?'':`<button id=act>${picked==='brasa'?'Fios e chip':picked==='k0'?'Usar':on?'Guardar':'Equipar'}</button>`)
 }
 function wear(i,id){
  const from=g.equipped[i]?g.alt[i]||false:null,to=id===null?null:id[0]==='p'?false:MODULES.find(m=>m.key===id.slice(2)).alt
  g.equipped[i]=to!==null;g.alt[i]=to||false
  art.changed(i,from,to)
 }
 function refuse(el,text){note(text);el?.classList.remove('no');void el?.offsetWidth;el?.classList.add('no')}
 // alvo: {slot} ou {cell}. Devolve sem mexer em nada quando a peça não serve ali.
 function drop(id,from,to,el){
  const d=info(id)
  if(id==='k0'&&to.slot!==undefined){if(!art.heal?.())return refuse(el,'A vida já está cheia.');garage();return}
  if(to.slot!==undefined){
   if(from.slot===to.slot)return
   if(to.slot<0)to.slot=d.slot
   if(d.slot!==to.slot)return refuse(el,d.name+' só encaixa '+places[d.slot]+'.')
   if(id[0]==='w'){
    const i=g.lines.findIndex(l=>!l.left)
    if(i<0)return refuse(el,'Os quatro fios do Brasa ainda funcionam.')
    replace(g,i,+id[1]);picked='brasa'
   }else{
    // A peça que sai ocupa a casa da que entrou.
    const old=worn(d.slot),b=bag(),at=b.indexOf(id);wear(d.slot,id)
    if(old&&count(id)<1)b[at]=old
    picked=id
   }
  }else if(from.slot!==undefined){
   if(id==='brasa')return refuse(el,'O Brasa fica preso ao braço. Toque em Fios e chip para ajustá-lo.')
   const b=bag();wear(from.slot,null)
   const at=b.indexOf(id);if(at>=0)b[at]=null
   if(to.cell>=0){const other=b[to.cell];b[to.cell]=id;if(other){const e=b.indexOf(null);b[e<0?to.cell:e]=other}}
   picked=id
  }else if(to.cell>=0){const b=bag(),a=b.indexOf(id);[b[a],b[to.cell]]=[b[to.cell],b[a]]}
  save();garage()
 }
 function garage(){
  $('loadout').hidden=mode!=='gear';$('weapon').hidden=mode==='gear'
  $('maintenance').hidden=mode!=='wires';$('chipPane').hidden=mode!=='chip'
  $('maint').classList.toggle('on',mode==='wires');$('puzzle').classList.toggle('on',mode==='chip')
  $('puzzle').disabled=!arm.owned;$('puzzle').textContent=arm.owned?'Chip':'Sem chip'
  $('automatic').checked=g.auto
  if(mode==='gear'){
   const cells=bag()
   if(picked&&!count(picked)&&!slots.some((_,i)=>worn(i)===picked))picked=null
   for(const [el,list] of [['slotsL',[0,1,4]],['slotsR',[2,3,5]]])$(el).innerHTML=list.map(i=>{
    const id=worn(i)
    return `<button data-slot="${i}" ${id?`data-item="${id}"`:''} class="${id?'full':''} ${id&&picked===id?'picked':''}" aria-label="${slots[i]}: ${id?info(id).name:'vazio'}">${id?tile(id):`<svg viewBox="0 0 36 36" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" fill="none"><path d="${icons[i]}"/></svg>`}<small>${slots[i].replace('direito','dir.').replace('esquerdo','esq.')}</small></button>`}).join('')
   $('bag').innerHTML=cells.map((id,i)=>id?`<button data-cell="${i}" data-item="${id}" class="full ${picked===id?'picked':''}" aria-label="${info(id).name}">${tile(id)}${count(id)>1?'<b>'+count(id)+'</b>':''}</button>`:`<button data-cell="${i}" tabindex=-1 aria-label="Casa vazia"></button>`).join('')
   details()
  }
  if(!g.stock[kind])kind=Math.max(0,g.stock.findIndex(Boolean))
  for(const el of document.querySelectorAll('.stock'))el.innerHTML=types.map((s,i)=>`<button class="${mode==='wires'&&kind===i&&g.stock[i]?'selected':''}" data-kind="${i}">${s}<b>×${g.stock[i]}</b><span>${life[i]} tiros</span></button>`).join('')
  $('lines').innerHTML=g.lines.map(({type,left,wait},i)=>`<div><div class=row><b style="color:${colors[i]}">${i+1} · ${types[type]}</b>${left?'<span>'+left+' / '+life[type]+'</span>':'<em>Rompido</em><button data-fix="'+i+'" '+(g.stock[kind]?'':'disabled')+'>Trocar</button>'}</div><i style="--hue:${colors[i]};--v:${100*left/life[type]}%"></i></div>`).join('')
  $('how').textContent=g.stock.some(Boolean)?'Para trocar à mão, escolha o fio da reserva e toque em Trocar. A ligação do chip é mantida.':'Sem reserva. A chama piloto funciona sem fios. Derrote inimigos de perto ou extraia peças.'
 }
 // Arrastar e soltar. Um toque sem arrastar só seleciona.
 const load=$('loadout'),carry=$('carry')
 function under(x,y){
  const el=document.elementFromPoint(x,y)?.closest('[data-slot],[data-cell],#doll,#bag')
  if(!el)return null
  return {el,to:el.dataset.slot!==undefined?{slot:+el.dataset.slot}:el.dataset.cell!==undefined?{cell:+el.dataset.cell}:el.id==='doll'?{slot:-1}:{cell:-1}}
 }
 function letGo(){
  move=null;carry.hidden=true
  for(const el of load.querySelectorAll('.from,.fits,.over'))el.classList.remove('from','fits','over')
 }
 load.addEventListener('pointerdown',e=>{
  const el=e.target.closest('[data-item]')
  if(!el||move||e.button>0)return
  move={id:el.dataset.item,el,from:el.dataset.slot!==undefined?{slot:+el.dataset.slot}:{cell:+el.dataset.cell},x:e.clientX,y:e.clientY,pointer:e.pointerId,on:false}
  load.setPointerCapture(e.pointerId)
 })
 load.addEventListener('pointermove',e=>{
  if(!move||e.pointerId!==move.pointer)return
  if(!move.on){
   if(Math.hypot(e.clientX-move.x,e.clientY-move.y)<7)return
   move.on=true;move.el.classList.add('from');carry.src=art.thumb(move.id);carry.hidden=false
   load.querySelector(move.id==='k0'?'#body3d':'[data-slot="'+info(move.id).slot+'"]').classList.add('fits');art.face?.(info(move.id).slot,move.id)
  }
  // No toque, a peça fica um pouco acima do dedo.
  const lift=e.pointerType==='touch'?34:0
  carry.style.transform=`translate(${e.clientX}px,${e.clientY-lift}px) translate(-50%,-50%)`
  const hit=under(e.clientX,e.clientY-lift)
  for(const el of load.querySelectorAll('.over'))el.classList.remove('over')
  if(hit&&hit.el!==move.el)hit.el.classList.add('over')
 })
 load.addEventListener('pointerup',e=>{
  if(!move||e.pointerId!==move.pointer)return
  const m=move,hit=m.on&&under(e.clientX,e.clientY-(e.pointerType==='touch'?34:0));letGo()
  if(!m.on){picked=picked===m.id?null:m.id;garage();return}
  if(hit)drop(m.id,m.from,hit.to,hit.el.dataset.slot!==undefined?hit.el:m.el)
 })
 load.addEventListener('pointercancel',letGo)
 // Teclado: Enter seleciona; o botão do painel equipa ou guarda.
 load.addEventListener('click',e=>{
  if(e.target.id==='act'){
   if(picked==='brasa')return show('wires')
   const i=slots.findIndex((_,i)=>worn(i)===picked)
   return i>=0?drop(picked,{slot:i},{cell:-1}):drop(picked,{},{slot:-1})
  }
  const el=e.target.closest('[data-item]')
  if(el&&e.detail===0){picked=el.dataset.item;garage()}
 })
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
 function close(){modal.hidden=true;drag=null;letGo();picked=null;$('ghost').hidden=true}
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
 return {gear:g,save,art,info,get page(){return mode},get data(){return arm},get open(){return !modal.hidden},pickup(){arm.owned=true;save();show('chip')},show,close}
}

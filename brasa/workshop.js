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
 save()
 const modal=$('modal'),board=$('board'),colors=['#ff705c','#ffc447','#53e7cf','#87aaff'],starts=[[31,52],[31,156],[309,52],[309,156]],ports=[[126,62],[214,62],[126,146],[214,146]]
 let selected=-1,drag=null,tested=false,confirming=false
 function render(){
 $('serial').textContent='BRASA  /  Nº '+arm.serial
 $('power').textContent=(100+arm.boost)+'%'
 $('power').style.color=arm.boost>0?'#74f5be':arm.boost<0?'#ff8069':'#ffd887'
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
 links+='<path d="'+path+'" stroke="#07131c" stroke-width="12"/><path d="'+path+'" stroke="'+colors[i]+'" stroke-width="7"/>'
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
 function show(){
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
 arm=makeArm();save();close();$('chip').classList.remove('chosen');reset()
 }
 return {get data(){return arm},get open(){return !modal.hidden},pickup(){arm.owned=true;save();show()},show,close}
}

import {AREA,ROAD_SIGN,CLUE,ENTRY,RETURN,PUMP,COLD,CANAL,LOG,WEST_SIGN,inStation,blockCanal,drawCanal,canal} from './estacao.js?v=prologo'
import {YARD,inYard,Y_ENTRY,Y_RETURN,JADE,TONHO,FIRE,GATE,RADIO,Y_WEST,YARD_SIGN,ART,yard,blockYard,yardFloor} from './patio.js?v=prologo'
import {TOWN,inTown,blockTown} from './guerra.js?v=vila'
import {townFloor,townMap} from './vila.js?v=vila'
import {HOME,inHome,blockHome,homeFloor} from './casa.js?v=prologo'
const {sin,cos,min,max,abs,floor,ceil,PI,hypot}=Math
export const X=54,Z=68
export const bounds=x=>inTown(x)?TOWN:inHome(x)?HOME:inYard(x)?YARD:inStation(x)?AREA:{x0:-X,x1:X,z0:-Z,z1:Z}
const zones=['Bosque das Antenas','Pátio das Máquinas','Estrada das Ruínas','Ferro-velho','Vale dos Pinheiros']
const region=(x,z)=>z< -35?0:z>35?4:x< -14?1:x>14?3:2
const bend=z=>5.4*sin(z*.072)-2.3*sin(z*.168)-.34
let seed=35442
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const chunk=12,chunks=new Map(),all=[],cell=(i,j)=>(i+512)*1024+j+512
let version=0
function around(x,z,rx,rz){
 const out=[]
 for(let j=floor((z-rz)/chunk);j<=floor((z+rz)/chunk);j++)
 for(let i=floor((x-rx)/chunk);i<=floor((x+rx)/chunk);i++){
 const a=chunks.get(cell(i,j))
 if(a)out.push(...a)
 }
 return out
}
function place(k,x,z,w,m=false,obstacle=true){
 let r=w*[.33,.32,.115,.32,0,.11,.21,.31,.09][k]
 let obj={x,z,k,w,m,r:obstacle?r:0,variant:abs(floor(x*17+z*29))%3}
 const id=cell(floor(x/chunk),floor(z/chunk))
 if(!chunks.has(id))chunks.set(id,[])
 chunks.get(id).push(obj);all.push(obj)
 refresh()
}
// Chame depois de mudar o cenário (incluir, mover ou tirar objetos): refaz chão, sombras e lista visível.
function refresh(){version++}
export function collide(p,size=.45){
 for(let o of around(p.x,p.z,4,4)){
 if(!o.r)continue
 let x=p.x-o.x,z=(p.z-o.z)*1.25,d=hypot(x,z),padding=o.r+size
 if(d<padding){p.x=o.x+(d?x/d:1)*padding;p.z=o.z+(d?z/d:0)*padding/1.25}
 }
 if(inStation(p.x))blockCanal(p);else if(inYard(p.x))blockYard(p);else if(inHome(p.x))blockHome(p);else if(inTown(p.x))blockTown(p,size)
 const e=bounds(p.x);p.x=max(e.x0,min(e.x1,p.x));p.z=max(e.z0,min(e.z1,p.z))
}
place(0,-3.84,-2.94,5.6)
place(1,-5.1,-.6,3.48)
place(4,-3.67,-1.38,2.17)
place(2,-6.12,-3.95,5.26)
place(2,4.48,-3.17,4.72,true)
place(8,2.77,-3.1,3.42)
place(4,3.97,-2.65,2.53)
place(6,4.94,1.4,2.31)
place(7,-4.69,3.37,3.15)
place(4,-4,3.67,2.59,true)
place(5,6.5,3.15,4.65)
place(3,7,-1.63,4.23)
place(6,2.9,4.7,2.36)
place(2,-6.94,6,5.3)
place(4,-3,5.87,2.35)
place(5,-8,-8,5)
const biomes=[[2,2,4,5,7,8,8,2,5],[0,1,6,3,2,4,6,8,3],[2,4,5,7,0,3,8,1,2],[3,6,6,0,1,1,4,7,8],[5,5,5,2,4,7,7,5,0]]
for(let z=-94;z<96;z+=3.36)for(let x=-84;x<85;x+=3.24){
 let a=x+rand()*3.2,b=z+rand()*3.3
 if(abs(a)<7.5&&abs(b)<6.4||abs(a-bend(b))<4.05)continue
 const border=abs(a)>X||abs(b)>Z
 if(!border&&rand()<.21+.17*sin(a*.28)*cos(b*.2))continue
 let k=border?(rand()<.5?2:5):biomes[region(a,b)][floor(rand()*9)]
 let w=[4.87,3.67,4.3,4.22,2.17,4.2,2.38,2.92,3.3][k]*(.71+rand()*.57)
 if(!border&&around(a,b,4,4).some(o=>hypot(o.x-a,o.z-b)<(w+o.w)*.336))continue
 place(k,a,b,w,rand()>.5)
 if(rand()<.41)place(4,a+rand()*2-1,b+.9,1.05+rand()*1.2,rand()>.5)
}
for(let z=-79;z<80;z+=1+rand()*1.9){
 if(abs(z)<5)continue
 let side=rand()<.5?-1:1,x=bend(z)+side*(3.21+rand()*1.45)
 place(rand()<.17?6:4,x,z,.65+rand()*1.22,rand()<.5,false)
}
for(let i=0;i<620;i++){
 let x=rand()*118-59,z=rand()*146-73
 if(abs(x-bend(z))>3.28)place(rand()<.74?4:7,x,z,rand()*.92+.45,false,false)
}
// Substituir a arte após gerar o mapa mantém posições, colisões e sementes.
all.forEach((o,i)=>{
 if((o.k===2||o.k===5)&&(i===4||i%3!==0))o.art=29
 if(o.k===7&&o.w>2.8&&i%2===0)o.art=30
 if(!o.r||![0,1,3,6].includes(o.k))return
 if(o.k===3||o.k===6&&o.w>2)o.art=27
 if(o.k===1||o.k===0&&i%2)o.art=28
 if(i!==1&&o.w>=2)o.wreck='m'+i
})
// ---- Acrescentado depois de tudo: não muda a semente nem os identificadores já salvos.
function clear(x,z,r){
 for(const o of around(x,z,r+4,r+4))if(hypot(o.x-x,o.z-z)<r+o.r){
  const a=chunks.get(cell(floor(o.x/chunk),floor(o.z/chunk)));a.splice(a.indexOf(o),1);all.splice(all.indexOf(o),1)
 }
}
clear(ROAD_SIGN.x,ROAD_SIGN.z,3.5);clear(CLUE.x,CLUE.z,1.6)
place(1,CLUE.x,CLUE.z,2.9)
// Estação de bombeamento
const keep=[ENTRY,RETURN,PUMP,COLD,LOG,WEST_SIGN]
function station(k,x,z,w,obstacle=true,art,wreck){
 if(obstacle&&(abs(x-CANAL.x)<CANAL.half+w*.4+1||keep.some(a=>hypot(a.x-x,a.z-z)<w*.4+2.6)))return
 place(k,x,z,w,rand()>.5,obstacle)
 const o=all[all.length-1];o.art=art;o.wreck=wreck
}
seed=90121
// Muros do entorno e máquinas da estação
for(let x=AREA.x0-6;x<=AREA.x1+6;x+=4.6)for(const z of [AREA.z0-3,AREA.z1+4.5])station(0,x+rand(),z+rand(),4.4,true,30)
for(let z=AREA.z0;z<=AREA.z1;z+=4.4)for(const x of [AREA.x0-3.5,AREA.x1+3.5])station(0,x+rand(),z,4.4,true,rand()<.5?30:29)
station(0,-171,-12,6,true,30);station(0,-183,-11,5.5,true,30);station(0,-184,12,6,true,30)
station(0,-172,14,4.6,true,27,'s0');station(1,-188,-2,3.6,true,28,'s1');station(0,-208,13,4.8,true,27,'s2')
station(1,-220,-16,3.8,true,28,'s3');station(0,-235,-14,5.5,true,30);station(0,-216,8,5,true,30)
// Sucata, pedras e mato em grupos, como na estrada. Só o que é grande bloqueia o caminho.
for(let i=0;i<60;i++){
 const x=AREA.x0+rand()*80,z=AREA.z0+rand()*60
 if(abs(z)<6||abs(x-CANAL.x)<6||around(x,z,4,4).some(o=>hypot(o.x-x,o.z-z)<3.4))continue
 const k=[7,6,3,7,8,1,6,0][floor(rand()*8)];station(k,x,z,(k===7||k===6?1.7:2.6)+rand()*1.3,true)
 if(rand()<.7)station(4,x+rand()*2.4-1.2,z+1,1+rand(),false)
}
for(let i=0;i<230;i++){
 const x=AREA.x0+rand()*80,z=AREA.z0+rand()*60
 if(abs(x-CANAL.x)<4.4||keep.some(a=>hypot(a.x-x,a.z-z)<(a===PUMP?4.2:2)))continue
 station(rand()<.62?4:7,x,z,.45+rand()*.8,false)
}
// Pátio de carga: paredes de contêineres, acampamento na entrada e a passagem bloqueada.
seed=71993
const quay=[Y_ENTRY,Y_RETURN,JADE,TONHO,FIRE,RADIO,Y_WEST,{x:-343,z:0}]
function dock(x,z,w,art,obstacle=true,wreck,k=0,r){
 if(obstacle&&!wreck&&art!==ART.stall&&art!==ART.bench&&art!==ART.radio&&quay.some(a=>hypot(a.x-x,a.z-z)<w*.36+2.2))return
 place(k,x,z,w,rand()>.5&&art!==ART.stall&&art!==ART.bench&&art!==ART.gate&&art!==ART.radio,obstacle)
 const o=all[all.length-1];o.art=art;o.wreck=wreck;if(r!==undefined)o.r=r;return o
}
const crate=()=>[ART.orange,ART.teal,ART.rust][floor(rand()*3)]
for(let x=YARD.x0-4;x<=YARD.x1+4;x+=5)for(const z of [YARD.z0-2.5,YARD.z1+5])dock(x+rand(),z+rand(),6.2,crate())
for(let z=YARD.z0;z<=YARD.z1+2;z+=4.6)for(const x of [YARD.x0-4,YARD.x1+4])dock(x+rand(),z,6,crate())
for(let z=YARD.z0;z<=YARD.z1+2;z+=3.7)if(z<-4||z>9)dock(GATE.x+rand()*.8-.4,z,5.9,crate())
// Ao sul da passagem, pilhas baixas: um contêiner ali esconderia a barricada.
dock(GATE.x,-4.3,5.6,ART.rust);dock(GATE.x-.6,3.5,2.7,ART.tires);dock(GATE.x+.5,5,2.5,ART.crates);dock(GATE.x-.9,6.1,2.8,ART.tires);dock(GATE.x+.9,7,2.6,ART.tires)
const gate=dock(GATE.x,.55,6.2,ART.gate,true,undefined,0,0)
dock(JADE.x-.6,JADE.z-1.7,4.2,ART.bench,true,undefined,0,1)
dock(RADIO.x,RADIO.z-1,3.6,ART.radio,true,undefined,0,.95)
for(const [x,z] of [[-294,-9],[-322,-8],[-335,10],[-350,8]])dock(x,z,2.1,ART.lamp,true,undefined,0,.3)
dock(-324,7,4.6,27,true,'y0',0);dock(-333,-11,4.2,28,true,'y1',1);dock(-347,13,4.8,27,true,'y2',0);dock(-309,-13,3.9,28,true,'y3',1)
for(let i=0;i<46;i++){
 const x=YARD.x0+rand()*76,z=YARD.z0+rand()*60
 if(abs(z)<5.5||abs(x-GATE.x)<4||around(x,z,5,5).some(o=>hypot(o.x-x,o.z-z)<4))continue
 const a=[ART.tires,ART.crates,crate(),ART.crates,ART.tires,27,crate()][floor(rand()*7)];dock(x,z,a<34&&a>30?5.6:a===27?4.4:2.3+rand()*.8,a)
}
for(let i=0;i<150;i++){
 const x=YARD.x0+rand()*76,z=YARD.z0+rand()*60
 if(quay.some(a=>hypot(a.x-x,a.z-z)<2.6)||abs(x-GATE.x)<3&&abs(z)<4)continue
 place(rand()<.5?4:7,x,z,.4+rand()*.7,rand()>.5,false)
}
clear(YARD_SIGN.x,YARD_SIGN.z,2.6)
// A barricada some quando queima.
export function openGate(){
 if(yard.open)return
 yard.open=true;const a=chunks.get(cell(floor(gate.x/chunk),floor(gate.z/chunk)));a.splice(a.indexOf(gate),1);all.splice(all.indexOf(gate),1);refresh()
}
// Imagens feitas pelo jogo (objetos do pátio). Chamar depois de prepare().
export function addArt(list){sprites.push(...list);refresh()}
// Objetos com nome (oficina e acampamento): pics = {nome:canvas}, list = [{x,z,w,art,r}].
export function addPlace(tag,list,pics,sweep){
 for(const n in pics)sprites[tag+n]=pics[n]
 if(sweep)for(const o of list)clear(o.x,o.z,o.w*.42)
 for(const o of list){place(o.k??0,o.x,o.z,o.w,!!o.m,o.r>0);const q=all[all.length-1];q.r=o.r||0;if(o.art)Object.assign(q,{art:tag+o.art,ox:o.x,oz:o.z})}
}
// Troca a imagem de um objeto (portão, luz, porta). s.x,s.z é o lugar original; w, nx e nz são opcionais.
export function swapArt(tag,list){
 for(const s of list){
  const o=all.find(o=>o.ox===s.x&&o.oz===s.z&&String(o.art).startsWith(tag));if(!o)continue
  const put=(x,z)=>chunks.get(cell(floor(x/chunk),floor(z/chunk)))
  const a=put(o.x,o.z);a.splice(a.indexOf(o),1);o.x=s.nx??s.x;o.z=s.nz??s.z;o.art=tag+s.art;if(s.w)o.w=s.w
  const id=cell(floor(o.x/chunk),floor(o.z/chunk));if(!chunks.has(id))chunks.set(id,[]);chunks.get(id).push(o)
 }
 refresh()
}
export const terrain={all,around,bend,region,refresh}
function bitmap(w,h=w){let e=document.createElement('canvas');e.width=w;e.height=h;return e.getContext('2d')}
function load(url){return new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url})}
const tiles=new Map(),sprites=[]
let tilesVersion=-1,capacity=27
let meadow,road,shade
function tile(i,j){
 let id=cell(i,j)
 if(tiles.has(id)){let v=tiles.get(id);tiles.delete(id);tiles.set(id,v);return v}
 const n=648,h=468,c=bitmap(n,h)
 c.save();if(i%2){c.translate(n,0);c.scale(-1,1)}if(j%2){c.translate(0,h);c.scale(1,-1)}
 c.drawImage(meadow,0,0,n,h);c.restore()
 if(inHome(i*chunk))homeFloor(c,i,j,n,h)
 else if(i*chunk<-100){paving(c,i,j,n,h);if(inYard(i*chunk))yardFloor(c,i,j,n,h);if(inTown(i*chunk))townFloor(c,i,j,n,h)}
 else if(abs(i+.5)<1.55){
 for(let y=0;y<h;y++){
 let z=j*chunk+y*chunk/h
 let a=z/10.25,frac=a-floor(a)
 let row=(floor(a)%2?1-frac:frac)*958
 c.drawImage(road,0,min(row,957),960,2,(bend(z)/chunk-i)*n-243,y,486,1)
 }}
 let wash=c.createLinearGradient(0,0,n,h)
 let tone=(x,z)=>'rgba('+(z>32?'14,76,74':x>12?'152,86,48':'84,91,115')+',0.065)'
 wash.addColorStop(0,tone(i*12,j*12));wash.addColorStop(1,tone(i*12+12,j*12+12))
 c.fillStyle=wash;c.fillRect(0,0,n,h)
 shadows(c,i,j,n/chunk,h/chunk)
 tiles.set(id,c.canvas);if(tiles.size>capacity)tiles.delete(tiles.keys().next().value)
 return c.canvas
}
// Chão da estação: placas recortadas do próprio asfalto pintado, com juntas, óleo, grelhas e mato.
function paving(c,i,j,n,h){
 let s=abs(i*97+j*57)+11
 const next=()=>(s=s*16807%2147483647)/2147483647
 for(let k=0;k<30;k++)next()
 c.fillStyle='rgba(78,62,48,.55)';c.fillRect(0,0,n,h)
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const x=a*216,y=b*156
  if(next()<.2)continue
  const w=216,hh=156
  c.save();c.beginPath()
  // Cantos quebrados e irregulares.
  const q=()=>3+next()*(next()<.2?38:8)
  c.moveTo(x+q(),y+3);c.lineTo(x+w-q(),y+4);c.lineTo(x+w-3,y+q());c.lineTo(x+w-4,y+hh-q());c.lineTo(x+w-q(),y+hh-3);c.lineTo(x+q(),y+hh-4);c.lineTo(x+3,y+hh-q());c.lineTo(x+4,y+q());c.closePath()
  c.save();c.clip()
  // Metades do asfalto sem as faixas pintadas.
  c.drawImage(road,(next()<.5?185:545)+next()*30,next()*690,220,270,x,y,w,hh)
  c.fillStyle='rgba('+(next()<.5?'158,140,112':'96,104,104')+',.2)';c.fillRect(x,y,w,hh)
  c.restore()
  c.strokeStyle='rgba(22,17,12,.75)';c.lineWidth=4;c.stroke();c.restore()
  c.strokeStyle='rgba(214,194,154,.28)';c.lineWidth=2;c.beginPath();c.moveTo(x+10,y+7);c.lineTo(x+w-12,y+8);c.stroke()
 }
 for(let k=0;k<3;k++){
  const x=60+next()*(n-120),y=50+next()*(h-100),r=20+next()*40,g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,next()<.6?'rgba(14,10,8,.55)':'rgba(142,78,36,.5)');g.addColorStop(1,'rgba(20,14,8,0)')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 if(next()<.3){
  const x=50+next()*(n-180),y=50+next()*(h-140)
  c.fillStyle='#5c4a3a';c.fillRect(x,y,104,66);c.fillStyle='#120f0c';c.fillRect(x+8,y+8,88,50)
  c.fillStyle='#8a735a';for(let k=0;k<7;k++)c.fillRect(x+14+k*12,y+8,5,50)
 }
 for(let k=0;k<26;k++){
  const x=next()*n,y=next()*h,a=1.5+next()*5
  c.fillStyle='#17120d99';c.beginPath();c.ellipse(x+2,y+2,a,a*.7,0,0,7);c.fill()
  c.fillStyle=['#8d8578','#6f665a','#a0624a'][k%3];c.beginPath();c.ellipse(x,y,a,a*.7,next()*3,0,7);c.fill()
 }
 for(let k=0;k<9;k++){
  const x=20+next()*(n-40),y=20+next()*(h-40)
  for(let m=0;m<9;m++){c.strokeStyle=m%2?'#66723c':'#8a8a4c';c.lineWidth=2.2;c.beginPath();c.moveTo(x+m*2-9,y);c.quadraticCurveTo(x+m*2-9,y-9,x+m*3-13+next()*5,y-8-next()*11);c.stroke()}
 }
}
// O cenário não anda, então a sombra dele fica gravada no próprio pedaço de chão.
function shadows(c,i,j,sx,sz){
 for(let o of around((i+.5)*chunk,(j+.5)*chunk,chunk/2+6,chunk/2+9).sort((a,b)=>a.z-b.z)){
 let w=o.w*sx,x=(o.x-i*chunk)*sx,y=(o.z-j*chunk)*sz
 let tree=[2,5,8].includes(o.k)
 c.globalAlpha=tree?.67:.74
 c.drawImage(shade,x-w*.44,y-w*(tree?.29:.31),w*1.02,w*.39)
 if(tree){c.globalAlpha=.26;c.drawImage(shade,x-w*.29,y-w*.41,w*.99,w*.46)}
 }
 c.globalAlpha=1
}
// A correção de cor é feita uma vez no carregamento, antes do cache de terreno.
function weathered(img){
 const c=bitmap(img.width,img.height)
 c.drawImage(img,0,0)
 const data=c.getImageData(0,0,img.width,img.height),d=data.data
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],l=.29*r+.58*g+.13*b
  const green=min(1,max(0,(g-b)/55)*min(1,max(0,(g-r+28)/34)))
  const sat=.6-.48*green
  d[i]=6+l*.78+(r-l)*sat
  d[i+1]=11+l*(.76-.08*green)+(g-l)*sat
  d[i+2]=19+l*(.73-.21*green)+(b-l)*sat
 }
 c.putImageData(data,0,0);return c.canvas
}
export async function prepare(){
 let [a,b,d,u]=await Promise.all(['meadow.webp','road.webp','props.webp','ruins.webp'].map(load))
 meadow=weathered(a);b=weathered(b)
 let cc=bitmap(960);cc.drawImage(b,0,0,960,960)
 cc.globalCompositeOperation='destination-in'
 let fade=cc.createLinearGradient(0,0,960,0)
 for(let f of [0,.087,.913,1])fade.addColorStop(f,f===0||f===1?'transparent':'black')
 cc.fillStyle=fade;cc.fillRect(0,0,960,960);road=cc.canvas
 cc=bitmap(160);let pen=cc.createRadialGradient(80,80,0,80,80,80);pen.addColorStop(0,'#111c23d9');pen.addColorStop(.58,'#10281e85');pen.addColorStop(1,'#0e2c2100')
 cc.fillStyle=pen;cc.fillRect(0,0,160,160);shade=cc.canvas
 atlas(weathered(d));variants()
 const n=u.width/2
 for(let k=0;k<4;k++){
  const c=bitmap(n)
  c.drawImage(u,k%2*n,floor(k/2)*n,n,n,0,0,n,n)
  sprites.push(c.canvas)
 }
}
function sprite(c,o,x,y,s,t,alpha,dpr){
 let a=sprites[o.art??(o.k+9*o.variant)],w=s*o.w,h=w*a.height/a.width
 y+=w*[.052,.085,.035,.047,.132,.04,.065,.055,.036][o.k]
 c.globalAlpha=alpha
 if((o.k===2||o.k===5||o.k===4)&&o.art!==29&&h>=24){
  // A metade inferior fica fixa. Alinhar a junção a um pixel físico
  // evita linhas entre as duas partes durante o movimento da câmera.
  const mid=Math.round((y-h*.5)*dpr)/dpr
  const top=mid-(y-h), cut=a.height*top/h
  const phase=t*1.38-.27*o.x-.14*o.z
  const wind=.78*sin(phase)+.22*sin(2.31*phase+o.z)
  const sway=w*(o.k===4?.006:o.k===5?.009:.012)*wind
  c.save()
  c.translate(x,mid)
  if(o.m)c.scale(-1,1)
  c.drawImage(a,0,cut,a.width,a.height-cut,-w*.5,0,w,y-mid)
  // Inclinação horizontal nula na junção, máxima no topo.
  c.transform(1,0,(o.m?1:-1)*sway/top,1,0,0)
  c.drawImage(a,0,0,a.width,cut,-w*.5,-top,w,top)
  c.restore()
 }else if(o.m){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(a,-w*.5,-h,w,h);c.restore()}
 else c.drawImage(a,x-w*.5,y-h,w,h)
 c.globalAlpha=1
}
const title=document.querySelector('h1'),number=document.querySelector('header small')
let name=-1,near=null,frontUsed=true
// Lista de objetos perto da câmera: só é refeita quando a câmera sai da folga de 3 unidades.
function visible(x0,x1,z0,z1){
 if(!near||near.version!==version||x0<near.x0||x1>near.x1||z0<near.z0||z1>near.z1){
 near={version,x0:x0-3,x1:x1+3,z0:z0-3,z1:z1+3}
 near.list=around((x1+x0)/2,(z0+z1)/2,(x1-x0)/2+8,(z1-z0)/2+17).filter(o=>o.z>=near.z0-1&&o.z<=near.z1+13&&o.x>near.x0-4&&o.x<near.x1+4).sort((a,b)=>a.z-b.z)
 }
 return near.list
}
// Prepara no máximo um pedaço de chão por quadro, antes de ele aparecer na tela.
function prefetch(x0,x1,z0,z1){
 const a=floor((x0-4)/chunk),b=floor((x1+4)/chunk),d=floor((z0-4)/chunk),e=floor((z1+4)/chunk)
 capacity=max(27,(b-a+1)*(e-d+1)+4)
 for(let j=d;j<=e;j++)for(let i=a;i<=b;i++)if(!tiles.has(cell(i,j))){tile(i,j);return}
}
export function landscape(back,front,S,ox,oy,p,W,H,t){
 const row=S*.72,x0=-ox/S,z0=-oy/row,x1=x0+W/S,z1=z0+H/row
 let section=inTown(p.x)?8:inHome(p.x)?7:inYard(p.x)?6:inStation(p.x)?5:region(p.x,p.z)
 if(section!==name){title.textContent=zones[section]||['Estação de Bombeamento','Pátio de Carga','Oficina da Represa','Vila do Farol'][section-5];number.textContent=section===8?'DEFESA   /   SIMULAÇÃO':section===7?'03:07   /   CASA':'ROTA 07   /   '+['NORTE','OESTE','CENTRO','LESTE','SUL','CANAL','PÁTIO'][section];name=section}
 if(tilesVersion!==version){tiles.clear();tilesVersion=version}
 for(let j=floor(z0/chunk);j<=floor(z1/chunk);j++)for(let i=floor(x0/chunk);i<=floor(x1/chunk);i++){
 let x=ox+i*chunk*S,y=oy+j*chunk*row
 back.drawImage(tile(i,j),x-.45,y-.45,chunk*S+.9,chunk*row+.9)
 }
 prefetch(x0,x1,z0,z1)
 if(inStation(p.x))drawCanal(back,S,ox,oy,W,H,t)
 if(frontUsed){front.clearRect(0,0,W,H);frontUsed=false}
 const dpr=back.getTransform().d
 const px=ox+p.x*S,py=oy+p.z*row
 for(let o of visible(x0,x1,z0,z1)){
 let w=o.w*S,x=ox+o.x*S,y=oy+o.z*row,tall=w*sprites[o.k].height/sprites[o.k].width
 if(x+w*.55<0||x-w*.55>W||y+w*.14<0||y-tall>H)continue
 let depth=o.z-(o.k===2||o.k===5||o.k===8?.04:.12)*o.w
 let cover=depth>p.z+.08
 let fade=cover&&abs(x-px)<w*.47+S*.46&&y-py<tall
 if(cover)frontUsed=true
 sprite(cover?front:back,o,x,y,S,t,fade?.48:1,dpr)
 }
}
export function mapView(c,p,war){
 const w=c.canvas.width,h=c.canvas.height
 c.save();c.scale(w/300,h/378);c.fillStyle='#173e39';c.fillRect(0,0,300,378)
 if(war){townMap(c,war,p);c.restore();return}
 if(inYard(p.x)){yardMap(c,p);c.restore();return}
 if(inStation(p.x)){stationMap(c,p);c.restore();return}
 c.translate(150,189);c.scale(2.7,2.7)
 for(let o of all){
 if(abs(o.x)>100)continue
 c.fillStyle=[0,1,3,6,8].includes(o.k)?'#bb865198':'#639556b0'
 c.beginPath();c.arc(o.x,o.z,o.w*.48,0,PI*2);c.fill()
 }
 c.lineWidth=4;c.strokeStyle='#d3b684';c.beginPath();for(let z=-76;z<77;z++)c.lineTo(bend(z),z);c.stroke()
 c.restore()
 c.save();c.scale(w/300,h/378);c.textAlign='center';c.font='bold 13px Brasa,system-ui';c.fillStyle='#fff8dc';c.shadowBlur=5;c.shadowColor='#000'
 zones.forEach((n,i)=>c.fillText(n,[150,74,150,235,150][i],[43,139,215,139,338][i]))
 let x=150+p.x*2.7,y=189+p.z*2.7
 c.beginPath();c.arc(x,y,7,0,PI*2);c.fillStyle='#ff5522';c.strokeStyle='#fff';c.lineWidth=3;c.fill();c.stroke();c.restore()
}
function yardMap(c,p){
 const mx=x=>150+(x+322)*3.5,mz=z=>189+z*3.5
 c.fillStyle='#3a444c';c.fillRect(mx(YARD.x0),mz(YARD.z0),76*3.5,60*3.5)
 for(const o of all)if(inYard(o.x)&&o.r){c.fillStyle=o.art===ART.orange?'#c8703a':o.art===ART.teal?'#3f8a90':'#a08a6a';c.beginPath();c.arc(mx(o.x),mz(o.z),o.w*1.2,0,PI*2);c.fill()}
 c.fillStyle=yard.open?'#70ffb0':'#ff6a4a';c.fillRect(mx(GATE.x)-4,mz(-GATE.half),8,GATE.half*7)
 c.font='bold 13px Brasa,system-ui';c.textAlign='center';c.fillStyle='#fff8dc';c.shadowBlur=4;c.shadowColor='#000'
 c.fillText('Pátio de Carga',150,40);c.fillText('Jade',mx(JADE.x),mz(JADE.z)-9);c.fillText('Seu Tonho',mx(TONHO.x),mz(TONHO.z)+17);c.fillText('Rádio',mx(RADIO.x),mz(RADIO.z)-9);c.textAlign='right';c.fillText(yard.open?'Passagem':'Bloqueio',mx(GATE.x)-9,mz(0)+5);c.textAlign='center'
 c.beginPath();c.arc(mx(p.x),mz(p.z),7,0,PI*2);c.fillStyle='#ff5522';c.strokeStyle='#fff';c.lineWidth=3;c.fill();c.stroke()
}
function stationMap(c,p){
 const mx=x=>150+(x+200)*3.4,mz=z=>189+z*3.4
 c.fillStyle='#4d443b';c.fillRect(mx(AREA.x0),mz(AREA.z0),80*3.4,60*3.4)
 c.fillStyle='#bb865198';for(const o of all)if(inStation(o.x)&&o.r){c.beginPath();c.arc(mx(o.x),mz(o.z),o.w*1.4,0,PI*2);c.fill()}
 c.fillStyle='#14110e';c.fillRect(mx(CANAL.x-CANAL.half),mz(AREA.z0),CANAL.half*6.8,60*3.4)
 c.fillStyle='#bfeaf2';for(const z of canal.bridges)c.fillRect(mx(CANAL.x-CANAL.half),mz(z-1.5),CANAL.half*6.8,10)
 c.font='bold 13px Brasa,system-ui';c.textAlign='center';c.fillStyle='#fff8dc'
 c.fillText('Estação de Bombeamento',150,40);c.fillText('Entrada',mx(-168),mz(4));c.fillText('Canal',mx(CANAL.x),mz(AREA.z0)-6)
 c.beginPath();c.arc(mx(p.x),mz(p.z),7,0,PI*2);c.fillStyle='#ff5522';c.strokeStyle='#fff';c.lineWidth=3;c.fill();c.stroke()
}
function atlas(img){
 const s=img.width/3
 for(let i=0;i<9;i++){
 let c=bitmap(s)
 c.drawImage(img,i%3*s,floor(i/3)*s,s,s,0,0,s,s)
 const data=c.getImageData(0,0,s,s)
 for(let j=3;j<data.data.length;j+=4)data.data[j]=(data.data[j]-62)*1.75
 c.putImageData(data,0,0)
 sprites.push(c.canvas)
 }
}

function variants(){
 for(let k=0;k<18;k++){
 const a=sprites[k%9],c=bitmap(a.width)
 const green=[2,4,5].includes(k%9)
 c.filter=k<9?(green?'hue-rotate(22deg) brightness(.92)':'saturate(.76) brightness(.88)'):(green?'hue-rotate(-19deg) saturate(1.12)':'hue-rotate(-16deg) saturate(1.18)')
 c.drawImage(a,0,0)
 sprites.push(c.canvas)
 }
}

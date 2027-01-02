// Estação de bombeamento e missão "O fio emendado": posições, canal e desenhos no chão.
// A estação fica longe da estrada no mesmo mundo; só se chega pela placa.
export const AREA={x0:-240,x1:-160,z0:-30,z1:30}
export const ROAD_SIGN={x:-49,z:1}
export const CLUE={x:-9.5,z:2.6}
export const ENTRY={x:-168,z:0},RETURN={x:-165,z:-4},ROAD_BACK={x:-45.5,z:1}
export const PUMP={x:-175,z:-6},COLD={x:-176,z:7}
export const CANAL={x:-198,half:2.6,span:1.5}
export const LOG={x:-226,z:-5},WEST_SIGN={x:-233,z:4}
export const inStation=x=>x<-100&&x>-262
// Posições dos pontos de gelo já feitos. A água dura só até o jogo ser recarregado.
export const canal={bridges:[],water:new Map()}
const slot=z=>Math.round(z/2)*2
export const bridged=z=>canal.bridges.some(b=>Math.abs(b-z)<=CANAL.span)
export function blockCanal(p){
 const d=p.x-CANAL.x
 if(Math.abs(d)<CANAL.half&&!bridged(p.z))p.x=CANAL.x+(d<0?-CANAL.half:CANAL.half)
}
export function pour(x,z){
 if(Math.abs(x-CANAL.x)>CANAL.half+.4)return false
 const s=slot(z)
 if(bridged(s))return false
 canal.water.set(s,1);return true
}
// Devolve true quando um novo trecho vira travessia.
export function freeze(x,z){
 if(Math.abs(x-CANAL.x)>CANAL.half+.6)return false
 const s=slot(z)
 if(!canal.water.has(s))return false
 canal.water.delete(s);canal.bridges.push(s);return true
}

// Trecho de 12 unidades do canal, pintado uma vez e repetido.
let strip=null
function seeded(n){return ()=>(n=n*16807%2147483647)/2147483647}
function paintCanal(){
 const u=64,w=Math.ceil((CANAL.half*2+2)*u),h=12*u,cv=document.createElement('canvas'),c=cv.getContext('2d'),r=seeded(4711)
 cv.width=w;cv.height=h
 const bed=c.createLinearGradient(u,0,w-u,0)
 for(const [s,col] of [[0,'#4b4339'],[.12,'#26211c'],[.3,'#0f1314'],[.55,'#172022'],[.82,'#221e1a'],[1,'#5a5044']])bed.addColorStop(s,col)
 c.fillStyle=bed;c.fillRect(u,0,w-2*u,h)
 for(let i=0;i<260;i++){
  const x=u+r()*(w-2*u),y=r()*h,a=2+r()*9
  c.fillStyle=['#3a332b','#514636','#242d2a','#5d3b27'][i%4];c.globalAlpha=.35+r()*.4
  c.beginPath();c.ellipse(x,y,a,a*.6,r()*3,0,7);c.fill()
 }
 c.globalAlpha=1
 // Paredes com escorridos e bordas de pedra.
 for(const [x,dir] of [[u,1],[w-u,-1]]){
  for(let i=0;i<46;i++){const y=r()*h;c.fillStyle=r()<.5?'rgba(132,72,38,.45)':'rgba(10,10,8,.45)';c.fillRect(dir>0?x:x-10-r()*30,y,10+r()*30,2+r()*5)}
  for(let y=0;y<h;){
   const len=Math.min(h-y,52+r()*46),bx=dir>0?x-u*.66:x-u*.06,bw=u*.72,g=c.createLinearGradient(0,y,0,y+len)
   const tone=92+r()*34|0
   g.addColorStop(0,'rgb('+(tone+40)+','+(tone+30)+','+(tone+12)+')');g.addColorStop(.25,'rgb('+tone+','+(tone-6)+','+(tone-20)+')');g.addColorStop(1,'rgb('+(tone-38)+','+(tone-42)+','+(tone-48)+')')
   c.fillStyle='#14110e';c.fillRect(bx-2,y,bw+4,len)
   c.fillStyle=g;c.beginPath();c.roundRect(bx+r()*3,y+3,bw-r()*5,len-6,9);c.fill()
   for(let k=0;k<14;k++){c.fillStyle=r()<.5?'rgba(255,240,205,.18)':'rgba(20,16,10,.3)';c.fillRect(bx+r()*(bw-5),y+5+r()*(len-12),2+r()*4,2+r()*3)}
   if(r()<.5){c.strokeStyle='rgba(20,15,10,.65)';c.lineWidth=2;c.beginPath();c.moveTo(bx+r()*bw,y+4);c.lineTo(bx+r()*bw,y+len*.5);c.lineTo(bx+r()*bw,y+len-6);c.stroke()}
   if(r()<.4)for(let k=0;k<9;k++){c.fillStyle=k%2?'#56693a':'#748446';c.beginPath();c.ellipse(bx+(dir>0?6:bw-6)+r()*12-6,y+len-12+r()*14-7,4+r()*4,2+r()*2,r()*3,0,7);c.fill()}
   y+=len
  }
 }
 // Cano partido atravessando o fundo.
 const p=c.createLinearGradient(0,h*.62,0,h*.62+34)
 p.addColorStop(0,'#b37a44');p.addColorStop(.35,'#7a4a2c');p.addColorStop(1,'#2a1a11')
 c.save();c.translate(u*1.1,h*.62);c.rotate(.12);c.translate(0,-h*.62)
 c.fillStyle=p;c.fillRect(0,h*.62,u*3.1,34);c.fillStyle='#3b2618';for(const x of [u*.5,u*2.1])c.fillRect(x,h*.62-4,14,42)
 c.fillStyle='#120c08';c.beginPath();c.ellipse(u*3.1,h*.62+17,8,17,0,0,7);c.fill();c.restore()
 return cv
}
export function drawCanal(c,S,ox,oy,W,H,t){
 const row=S*.72,x=ox+(CANAL.x-CANAL.half)*S,w=CANAL.half*2*S
 if(x-S>W||x+w+S<0)return
 const zy=z=>oy+z*row
 strip??=paintCanal()
 const tall=12*row
 for(let z=Math.floor(-oy/tall)*12;zy(z)<H;z+=12)c.drawImage(strip,x-S,zy(z),w+2*S,tall+1)
 for(const z of canal.water.keys()){
  const y=zy(z-1.1),hh=row*2.2,g=c.createLinearGradient(x,0,x+w,0)
  g.addColorStop(0,'#5fb3bdc0');g.addColorStop(.25,'#1d647ae8');g.addColorStop(.6,'#2b829aee');g.addColorStop(1,'#73c4c8c0')
  c.fillStyle=g;c.beginPath()
  for(let i=0;i<=40;i++){const u=i/20,top=u<=1,k=top?u:2-u,px=x+.05*S+(w-.1*S)*k,edge=Math.sin(k*17+z+t*2.2)*.12+Math.sin(k*7-t*1.6)*.1,round=Math.pow(Math.abs(k*2-1),6)*hh*.36
   c.lineTo(px,top?y+edge*row+round:y+hh+edge*row-round)}
  c.closePath();c.fill();c.strokeStyle='#d5f6fb99';c.lineWidth=2;c.stroke()
  c.strokeStyle='#bfeff5';c.lineWidth=Math.max(1,S*.045)
  for(let i=0;i<5;i++){
   const a=y+hh*(.16+i*.17)+Math.sin(t*4+i+z)*row*.08,bx=x+w*(.1+((i*.37+t*.13)%1)*.55)
   c.globalAlpha=.75;c.beginPath();c.moveTo(bx,a);c.quadraticCurveTo(bx+w*.14,a-row*.2,bx+w*.3,a);c.stroke()
  }
  c.globalAlpha=1
 }
 for(const z of canal.bridges){
  const top=zy(z-CANAL.span),hh=row*CANAL.span*2,r=seeded(99+Math.abs(z)*31)
  const g=c.createLinearGradient(x,top,x+w,top+hh)
  g.addColorStop(0,'#e9fbff');g.addColorStop(.45,'#8fc9da');g.addColorStop(.7,'#c4ecf4');g.addColorStop(1,'#6fa9c2')
  const jag=(px,py,dx,n)=>{for(let i=0;i<=n;i++)c.lineTo(px+dx*i/n,py+(r()-.5)*row*.4)}
  c.beginPath();jag(x-.2*S,top,w+.4*S,9);jag(x+w+.2*S,top+hh,-w-.4*S,9);c.closePath()
  c.fillStyle=g;c.fill();c.strokeStyle='#f4feff';c.lineWidth=2;c.stroke()
  c.lineWidth=1.3;c.strokeStyle='#ffffffcc';c.beginPath()
  for(let i=0;i<9;i++){let px=x+r()*w,py=top+r()*hh;c.moveTo(px,py);for(let k=0;k<3;k++){px+=(r()-.5)*S;py+=(r()-.5)*row;c.lineTo(Math.max(x,Math.min(x+w,px)),Math.max(top,Math.min(top+hh,py)))}}
  c.stroke()
  c.fillStyle='#fff';for(let i=0;i<22;i++){c.globalAlpha=.35+.5*Math.abs(Math.sin(t*2+i));c.fillRect(x+r()*w,top+r()*hh,2,2)}
  c.globalAlpha=1
 }
}
// Placa, carcaça examinável e terminal. Desenhados na camada de efeitos.
export function drawSign(c,x,y,S,text,on){
 c.fillStyle='#3a2a1e';c.fillRect(x-.08*S,y-1.5*S,.16*S,1.5*S)
 c.font='bold 12px Brasa,system-ui';c.textAlign='center'
 const w=Math.max(c.measureText(text).width+22,2*S)
 c.fillStyle=on?'#1e5a44':'#4a4438';c.strokeStyle=on?'#ffe29a':'#8d8572';c.lineWidth=2
 c.beginPath();c.moveTo(x-w/2-12,y-1.45*S);c.lineTo(x-w/2,y-1.45*S-13);c.lineTo(x+w/2,y-1.45*S-13);c.lineTo(x+w/2,y-1.45*S+13);c.lineTo(x-w/2,y-1.45*S+13);c.closePath();c.fill();c.stroke()
 c.fillStyle='#fff6dc';c.fillText(text,x,y-1.45*S+4)
}
export function drawClue(c,x,y,S,t){
 c.strokeStyle='#ff9b35';c.lineWidth=4;c.beginPath();c.moveTo(x-.9*S,y-.5*S);c.bezierCurveTo(x-.3*S,y+.3*S,x+.2*S,y-1.1*S,x+.9*S,y-.35*S);c.stroke()
 c.fillStyle='#fff7d3';const a=.5+.5*Math.sin(t*5)
 c.globalAlpha=a;c.beginPath();c.arc(x+.9*S,y-.35*S,5,0,7);c.fill();c.globalAlpha=1
}
export function drawTerminal(c,x,y,S,t){
 c.fillStyle='#2b3438';c.fillRect(x-.55*S,y-1.25*S,1.1*S,1.25*S)
 c.fillStyle=Math.sin(t*3)>-.6?'#66f0c0':'#2f7a66';c.fillRect(x-.4*S,y-1.1*S,.8*S,.5*S)
 c.fillStyle='#e0a94a';c.fillRect(x-.4*S,y-.4*S,.8*S,.1*S)
}

// Armário do terminal de módulos, na entrada.
export function drawRack(c,x,y,S,t,done){
 const u=S/40,col=done?'#70ffb0':'#5fe6ff'
 c.save();c.translate(x,y);c.scale(u,u)
 c.fillStyle='#0b0f1270';c.beginPath();c.ellipse(4,3,40,14,0,0,7);c.fill()
 c.strokeStyle='#14181c';c.lineWidth=6;c.lineCap='round'
 for(const [a,b] of [[-52,12],[48,16]]){c.beginPath();c.moveTo(a>0?18:-18,-4);c.quadraticCurveTo(a*.7,-2,a,b);c.stroke()}
 const g=c.createLinearGradient(-26,0,26,0);g.addColorStop(0,'#5a646a');g.addColorStop(.5,'#3b444a');g.addColorStop(1,'#1f262b')
 c.fillStyle=g;c.beginPath();c.roundRect(-26,-76,52,76,5);c.fill();c.strokeStyle='#0d1114';c.lineWidth=2;c.stroke()
 c.fillStyle='#c99b32';c.fillRect(-26,-12,52,7);c.fillStyle='#1c2227';for(let i=-22;i<24;i+=12)c.fillRect(i,-12,6,7)
 c.fillStyle='#07181d';c.beginPath();c.roundRect(-20,-69,40,32,3);c.fill();c.strokeStyle=col;c.lineWidth=1.5;c.stroke()
 c.fillStyle=col;c.globalAlpha=.8
 for(let i=0;i<5;i++)c.fillRect(-16,-64+i*5.5,8+22*Math.abs(Math.sin(i*3+Math.floor(t*3)*.7)),2)
 c.globalAlpha=1
 for(let i=0;i<6;i++){c.fillStyle=Math.sin(t*5+i*2.1)>0?(i%2?'#ffbe52':col):'#27333a';c.fillRect(-20+i*7,-31,4,4)}
 c.fillStyle='#11171b';for(let i=0;i<3;i++)c.fillRect(-20,-23+i*3.5,40,1.8)
 c.strokeStyle='#8a939a';c.lineWidth=2.5;c.beginPath();c.moveTo(18,-76);c.lineTo(22,-94);c.stroke()
 c.fillStyle=col;c.beginPath();c.arc(22,-95,3.5,0,7);c.fill()
 c.globalCompositeOperation='lighter';c.strokeStyle=col
 for(let i=0;i<3;i++){const k=(t*.8+i/3)%1;c.globalAlpha=(1-k)*.7;c.lineWidth=1.5;c.beginPath();c.arc(22,-95,6+k*18,-2.6,-.5);c.stroke()}
 c.restore()
}

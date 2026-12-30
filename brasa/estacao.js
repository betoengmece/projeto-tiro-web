// Estação de bombeamento e missão "O fio emendado": posições, canal e desenhos no chão.
// A estação fica longe da estrada no mesmo mundo; só se chega pela placa.
export const AREA={x0:-240,x1:-160,z0:-30,z1:30}
export const ROAD_SIGN={x:-49,z:1}
export const CLUE={x:-9.5,z:2.6}
export const ENTRY={x:-168,z:0},RETURN={x:-165,z:-4},ROAD_BACK={x:-45.5,z:1}
export const PUMP={x:-175,z:-6},COLD={x:-176,z:7}
export const CANAL={x:-198,half:2.6,span:1.5}
export const LOG={x:-226,z:-5},WEST_SIGN={x:-233,z:4}
export const inStation=x=>x<-100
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

export function drawCanal(c,S,ox,oy,W,H,t){
 const row=S*.72,x=ox+(CANAL.x-CANAL.half)*S,w=CANAL.half*2*S
 if(x>W||x+w<0)return
 const zy=z=>oy+z*row
 c.fillStyle='#4a4640';c.fillRect(x-.35*S,0,w+.7*S,H)
 c.fillStyle='#171512';c.fillRect(x,0,w,H)
 c.fillStyle='#2a2620';c.fillRect(x+.45*S,0,w-.9*S,H)
 for(let z=Math.floor(-oy/row/3)*3;zy(z)<H;z+=3){c.fillStyle='#d5a53e';c.fillRect(x-.3*S,zy(z),.22*S,row*1.3);c.fillRect(x+w+.08*S,zy(z),.22*S,row*1.3)}
 for(const z of canal.water.keys()){
  c.fillStyle='#2f86a8';c.fillRect(x+.1*S,zy(z-1.1),w-.2*S,row*2.2)
  c.strokeStyle='#9fe6f5';c.lineWidth=2
  for(let i=0;i<3;i++){const a=zy(z-.7+i*.7)+Math.sin(t*4+i+z)*row*.1;c.beginPath();c.moveTo(x+.5*S,a);c.quadraticCurveTo(x+w/2,a-row*.25,x+w-.5*S,a);c.stroke()}
 }
 for(const z of canal.bridges){
  c.fillStyle='#bfeaf2';c.fillRect(x-.15*S,zy(z-CANAL.span),w+.3*S,row*CANAL.span*2)
  c.strokeStyle='#ffffff';c.lineWidth=2;c.beginPath()
  c.moveTo(x+.6*S,zy(z-1));c.lineTo(x+w*.45,zy(z-.1));c.lineTo(x+w*.35,zy(z+.9))
  c.moveTo(x+w*.45,zy(z-.1));c.lineTo(x+w-.6*S,zy(z+.4));c.stroke()
 }
}
// Placa, carcaça examinável e terminal. Desenhados na camada de efeitos.
export function drawSign(c,x,y,S,text,on){
 c.fillStyle='#3a2a1e';c.fillRect(x-.08*S,y-1.5*S,.16*S,1.5*S)
 c.font='bold 12px system-ui';c.textAlign='center'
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

// Pátio de carga (etapa 3): posições, passagem bloqueada e chão. Sem dependência de 3D.
export const YARD={x0:-360,x1:-284,z0:-30,z1:30}
export const inYard=x=>x<-262&&x>-400
export const Y_ENTRY={x:-290,z:0},Y_RETURN={x:-287,z:-4},JADE={x:-300,z:-4.4},TONHO={x:-302,z:5.2},FIRE={x:-297,z:1.6}
export const GATE={x:-315,half:2.3},RADIO={x:-349,z:-5},Y_WEST={x:-354,z:3.5},YARD_SIGN={x:-49,z:5.2},STATION_WEST={x:-230,z:4}
export const yard={open:false,heat:0}
// Ordem em que os retratos 3D entram na lista de imagens do cenário (ver gente.js).
export const ART={orange:31,teal:32,rust:33,gate:34,stall:35,bench:36,tires:37,crates:38,radio:39,lamp:40}
const solid=[[JADE,.55],[TONHO,.55],[FIRE,.75]]
export function blockYard(p){
 const d=p.x-GATE.x
 if(Math.abs(d)<1.5&&!(yard.open&&Math.abs(p.z)<GATE.half))p.x=GATE.x+(d<0?-1.5:1.5)
 for(const [o,r] of solid){const x=p.x-o.x,z=p.z-o.z,l=Math.hypot(x,z);if(l<r+.45){p.x=o.x+(l?x/l:1)*(r+.45);p.z=o.z+(l?z/l:0)*(r+.45)}}
}
// Pintura por cima das placas: concreto mais frio, faixas de doca e trilhos do pórtico.
export function yardFloor(c,i,j,n,h){
 const u=n/12,v=h/12,top=j*12,y=z=>(z-top)*v
 c.fillStyle='rgba(38,52,66,.3)';c.fillRect(0,0,n,h)
 for(const z of [-7,7])if(z>top-1&&z<top+13)for(let k=0;k<9;k++){
  const x=k*n/8-20
  c.fillStyle=k%2?'rgba(24,24,24,.55)':'rgba(214,160,44,.55)'
  c.beginPath();c.moveTo(x,y(z)+9);c.lineTo(x+n/8,y(z)+9);c.lineTo(x+n/8+18,y(z)-9);c.lineTo(x+18,y(z)-9);c.fill()
 }
 for(const z of [13.4,-14.6]){
  if(z<top-3||z>top+15)continue
  for(let k=0;k<12;k++){const x=(k+.25)*u;c.fillStyle='#2c211a';c.fillRect(x,y(z)-30,u*.5,60);c.fillStyle='#57422f';c.fillRect(x+2,y(z)-28,u*.5-6,54);c.fillStyle='#33261c';c.fillRect(x+6,y(z)-20,u*.5-16,3);c.fillRect(x+4,y(z)+8,u*.5-12,3)}
  for(const d of [-17,17]){c.fillStyle='#14110f';c.fillRect(0,y(z)+d-5,n,12);c.fillStyle='#8a5a3a';c.fillRect(0,y(z)+d-5,n,7);c.fillStyle='#d3c2a6';c.fillRect(0,y(z)+d-4,n,2)}
 }
 // Números de vaga gastos.
 if((i+j)%3===0){c.save();c.globalAlpha=.32;c.fillStyle='#e6dcc0';c.font='900 120px Brasa,system-ui';c.textAlign='center';c.fillText(String(Math.abs(i*7+j*3)%30+1).padStart(2,'0'),n*.55,h*.72);c.globalCompositeOperation='destination-over';c.restore()}
}

// Eixo, engrenagem e bobina ficam no chão até a conclusão da fusão.
const {sin,cos,PI,min,max}=Math
export function drawParts(c,screen,S,t,parts){
 c.save()
 for(const o of parts){
  const [x,y]=screen(o)
  if(x<-80||y<-80||x>c.canvas.width+80||y>c.canvas.height+80)continue
  c.save();c.translate(x,y);c.scale(S,S*.76)
  c.fillStyle='#100f10a6';c.beginPath();c.ellipse(0,.07,.58,.37,0,0,7);c.fill()
  c.rotate(sin(o.x+o.z)*.8)
  c.fillStyle='#20292c';c.fillRect(-.46,-.1,.92,.18)
  c.fillStyle='#aab6af';c.fillRect(-.42,-.08,.84,.07)
  c.translate(-.2,0)
  for(let i=0;i<8;i++){
   c.rotate(PI/4);c.fillStyle='#384343';c.fillRect(-.068,-.3,.136,.3)
  }
  for(const [r,col] of [[.24,'#acbab6'],[.19,'#515850'],[.11,'#172529'],[.06,'#ffd56b']]){
   c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,7);c.fill()
  }
  c.fillStyle='#41261c';c.fillRect(.39,-.19,.34,.38)
  for(let i=0;i<4;i++){
   c.fillStyle='#eb8140';c.fillRect(.415+.075*i,-.165,.055,.33)
   c.fillStyle='#ffcc71';c.fillRect(.415+.075*i,-.12,.055,.055)
  }
  c.restore()
  c.strokeStyle=o.owner?'#55ffdc':'#ffc16d'
  c.globalAlpha=.62+.3*sin(t*4+o.x);c.lineWidth=1.6
  c.beginPath();c.ellipse(x,y,S*.63,S*.35,0,0,7);c.stroke();c.globalAlpha=1
 }
 c.restore()
}
export function drawJobs(c,screen,S,t,group){
 c.save();c.font='bold 12px Brasa,system-ui';c.textAlign='center'
 for(const e of group){
  if(!e.alive||!e.job&&!e.level)continue
  const j=e.job,[x,y]=screen(e.pos)
  let label='×'+e.size.toLocaleString('pt-BR',{maximumFractionDigits:1})+'  −'+e.level*10+'%'
  let color='#ffbb62'
  if(j){
   const [a,b]=screen(j.part||j.rival.pos)
   color=j.part?'#68ffdf':'#ff875d'
   if(j.part||j.leader){
    c.strokeStyle=color;c.lineWidth=1.5;c.setLineDash([4,5]);c.lineDashOffset=-t*18
    c.beginPath();c.moveTo(x,y-S*.3);c.lineTo(a,b);c.stroke();c.setLineDash([])
    for(let i=0;i<4;i++){
     const u=(t*1.8+i*.25)%1
     c.fillStyle=color;c.fillRect(a+(x-a)*u-2,b+(y-b-S*.3)*u-8*sin(u*PI),4,4)
    }
   }
   label=j.rival?'Duelo':j.time?'Absorvendo '+(max(0,j.total-j.time)).toFixed(1)+' s':'Buscar peças'
  }
  if(j?.rival){const hp=max(0,e.hp/e.max);c.fillStyle='#251815';c.fillRect(x-22,y-12,44,4);c.fillStyle=color;c.fillRect(x-22,y-12,44*hp,4)}
  const w=c.measureText(label).width+14,top=y+S*.22
  c.fillStyle='#11191cee';c.fillRect(x-w/2,top,w,20)
  c.fillStyle=color;c.fillText(label,x,top+14)
  if(j?.part)c.fillRect(x-w/2,top+18,w*min(1,j.time/j.total),3)
 }
 c.restore()
}

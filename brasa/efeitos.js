// Jato de água e rajada de frio, desenhados em camadas como o jato de fogo.
const {sin,cos,PI,min,max,abs,atan2,hypot}=Math
export const LIFE={water:.68,ice:.95}
const edgeF=new Float64Array(31),edgeA=new Float64Array(31),edgeB=new Float64Array(31)
function orb(c,x,y,r,inner,outer){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer)
 c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()
}
// Uma língua que sai do bico e ondula; o comprimento vai de 0 a 1.
function ribbon(c,j,t,start,end,radius,off,color,speed){
 const drift=t*speed+j*7,span=end-start
 for(let i=0;i<=30;i++){
  const u=i/30,f=start+span*u,z=f*13-drift
  const a=f*(.05*sin(z)+.035*sin(2.2*z+j))+off*f*(.3+.7*u)
  let w=radius*(.16+1.25*f)*Math.pow(1-u,.6)*(.86+.18*cos(z*2)+.1*sin(z*4.7))
  if(start>0)w*=min(1,u*5)
  edgeF[i]=f;edgeA[i]=a+w;edgeB[i]=a-w
 }
 c.beginPath()
 for(let i=0;i<=30;i++)c.lineTo(edgeF[i],edgeA[i])
 for(let i=30;i>=0;i--)c.lineTo(edgeF[i],edgeB[i])
 c.closePath();c.fillStyle=color;c.fill()
}
// Espaço local: x de 0 a 1 ao longo do jato, y na largura.
function frame(x,y,dx,dy){return {x,y,a:atan2(dy,dx),L:hypot(dx,dy)}}
export function water(c,x,y,dx,dy,S,t,age){
 const k=age/LIFE.water,grow=min(1,age/.14),fade=k>.72?max(0,(1-k)/.28):1
 const f=frame(x,y,dx,dy),sag=S*.45
 const at=(u,off=0)=>[x+dx*u-sin(f.a)*off,y+dy*u+cos(f.a)*off+sag*u*u]
 c.save();c.globalAlpha=fade
 c.globalCompositeOperation='lighter'
 for(let i=1;i<6;i++){const [a,b]=at(i/6*grow);orb(c,a,b,S*(.3+i*.13),'#1f7fd038','#1f7fd000')}
 c.globalCompositeOperation='source-over'
 c.save();c.translate(x,y);c.rotate(f.a);c.scale(f.L*grow,S*1.25*(.6+.4*fade))
 const tail=max(0,(k-.62)*1.7)
 for(const [n,color] of [['#0c4f8ccc'],['#1679bddd'],['#35a9e0e8'],['#85dbf2f0'],['#e9fcff']].map((a,i)=>[i,a[0]])){
  const h=1-n*.15
  for(let j=0;j<5;j++){
   const u=(t*1.9+j*.2+n*.07)%1
   ribbon(c,j+n,t,max(tail,(.02+u*.55)*h),(.42+.68*u)*h,.34*h,(j%2?1:-1)*(.14+.42*u)*h,color,19)
  }
  ribbon(c,n,t,tail,h*.95,h*.66,0,color,19)
 }
 c.restore()
 // Fios de espuma correndo por dentro.
 c.lineCap='round';c.strokeStyle='#f4feff'
 for(let i=0;i<14;i++){
  const u=(t*2.6+i*.618)%1
  if(u>grow||u<tail)continue
  const off=sin(i*9.7)*S*.34*u,[a,b]=at(u,off),[d,e]=at(min(1,u+.11),off*1.1)
  c.globalAlpha=fade*sin(u*PI);c.lineWidth=S*(.025+.02*(i%3));c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()
 }
 // Gotas soltas caindo pelos lados.
 for(let i=0;i<42;i++){
  const u=(t*(1.3+.3*sin(i))+i*.381)%1
  if(u>grow||u<tail*.8)continue
  const [a,b]=at(u*1.05,sin(i*57)*S*(.12+.95*u)),r=S*(.018+.035*abs(sin(i*3)))
  c.globalAlpha=fade*(1-u*.35);c.fillStyle=i%3?'#8fdcf5':'#effdff'
  c.beginPath();c.ellipse(a,b+S*.3*u*u*abs(cos(i)),r*1.6,r,f.a,0,7);c.fill()
 }
 // Estouro onde a água bate.
 if(grow===1){
  const [a,b]=at(.96)
  c.globalAlpha=fade;orb(c,a,b,S*.85,'#d8f8ffb0','#3aa9e000')
  c.strokeStyle='#dff8ff';c.lineWidth=S*.045
  for(let i=0;i<11;i++){
   const u=(t*3.1+i*.29)%1,g=i*2.4,r=S*(.15+u*.8)
   c.globalAlpha=fade*(1-u);c.beginPath()
   c.moveTo(a+cos(g)*r*.55,b+sin(g)*r*.3-S*.7*sin(u*PI)*.6)
   c.quadraticCurveTo(a+cos(g)*r*.8,b+sin(g)*r*.4-S*.8*sin(u*PI),a+cos(g)*r,b+sin(g)*r*.5-S*.45*sin(u*PI));c.stroke()
  }
 }
 c.globalAlpha=fade;orb(c,x,y,S*.24,'#ffffff','#55c8ff00')
 c.restore()
}
export function flake(c,x,y,r,turn){
 c.beginPath()
 for(let i=0;i<3;i++){const a=turn+i*PI/3;c.moveTo(x-cos(a)*r,y-sin(a)*r);c.lineTo(x+cos(a)*r,y+sin(a)*r)}
 for(let i=0;i<6;i++){const a=turn+i*PI/3,px=x+cos(a)*r*.6,py=y+sin(a)*r*.6;for(const s of [-.8,.8]){c.moveTo(px,py);c.lineTo(px+cos(a+s)*r*.34,py+sin(a+s)*r*.34)}}
 c.stroke()
}
// Cristal facetado apontando para cima a partir do chão.
export function crystal(c,x,y,h,w,lean){
 if(h<1)return
 const tx=x+lean*h,ty=y-h
 c.beginPath();c.moveTo(x-w,y);c.lineTo(tx-w*.55,ty+h*.3);c.lineTo(tx,ty);c.lineTo(x,y+w*.35);c.closePath();c.fillStyle='#dff8ffe6';c.fill()
 c.beginPath();c.moveTo(x+w,y);c.lineTo(tx+w*.55,ty+h*.3);c.lineTo(tx,ty);c.lineTo(x,y+w*.35);c.closePath();c.fillStyle='#62b9ded9';c.fill()
 c.beginPath();c.moveTo(x-w,y);c.lineTo(tx-w*.55,ty+h*.3);c.lineTo(tx,ty);c.lineTo(tx+w*.55,ty+h*.3);c.lineTo(x+w,y);c.strokeStyle='#ffffffd0';c.lineWidth=1;c.stroke()
}
export function frost(c,x,y,dx,dy,S,t,age){
 const k=age/LIFE.ice,grow=min(1,age/.2),fade=k>.68?max(0,(1-k)/.32):1
 const f=frame(x,y,dx,dy),tail=max(0,(k-.55)*1.8)
 const at=(u,off=0)=>[x+dx*u-sin(f.a)*off,y+dy*u+cos(f.a)*off]
 c.save()
 // Névoa gelada que engrossa na ponta.
 for(let i=0;i<22;i++){
  const u=(t*(.95+.2*sin(i))+i*.618)%1
  if(u>grow||u<tail)continue
  const [a,b]=at(u,sin(i*41+t*5)*S*.6*u)
  c.globalAlpha=fade*sin(u*PI)*.85;orb(c,a,b,S*(.18+.62*u),i%3?'#cdf2ffa8':'#ffffffb8','#8ad2f000')
 }
 c.globalAlpha=fade
 c.save();c.translate(x,y);c.rotate(f.a);c.scale(f.L*grow,S*.95)
 for(const [n,color] of ['#2f8fd0b0','#62c4eee0','#bdeffff0','#ffffff'].entries()){
  const h=1-n*.17
  for(let j=0;j<5;j++){
   const u=(t*1.35+j*.2+n*.09)%1
   ribbon(c,j+n,t,max(tail,(.03+u*.5)*h),(.4+.62*u)*h,.36*h,(j%2?1:-1)*(.2+.6*u)*h,color,11)
  }
  ribbon(c,n,t,tail,h*.82,h*.6,0,color,11)
 }
 c.restore()
 // Raios de geada quebrados.
 c.globalCompositeOperation='lighter';c.strokeStyle='#bff0ff';c.lineCap='round'
 for(let j=0;j<4;j++){
  c.globalAlpha=fade*(.45+.45*abs(sin(t*23+j*2)));c.lineWidth=S*(j?.022:.045);c.beginPath();c.moveTo(x,y)
  for(let i=1;i<=7;i++){const u=i/7*grow;const [a,b]=at(u,(sin(i*13+j*31+(t*14|0))*.2+(j-1.5)*.24)*S*u*1.6);c.lineTo(a,b)}
  c.stroke()
 }
 // Flocos girando.
 c.strokeStyle='#f6feff';c.lineWidth=max(1,S*.022)
 for(let i=0;i<24;i++){
  const u=(t*(.8+.25*sin(i*2))+i*.447)%1
  if(u>grow||u<tail*.7)continue
  const [a,b]=at(u*1.08,sin(i*29)*S*(.1+1.1*u))
  c.globalAlpha=fade*sin(u*PI);flake(c,a,b,S*(.05+.1*abs(sin(i*5))),t*3+i)
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=fade;orb(c,x,y,S*.3,'#ffffff','#9fe4ff00')
 c.restore()
}
// Poça ou geada deixada no chão; vai no canvas do cenário, por baixo dos personagens.
export function stain(c,x,y,S,kind,age,seed){
 const wet=kind==='water',k=age/(wet?2.2:2.8)
 if(k>=1||k<0)return
 c.save();c.globalAlpha=k>.6?(1-k)/.4:min(1,age*6)
 const R=S*(.55+.65*min(1,age*3))
 c.translate(x,y);c.scale(1,.55)
 orb(c,0,0,R,wet?'#2a86b890':'#eafaffb0',wet?'#1b5d8a00':'#a8ddf000')
 c.strokeStyle=wet?'#bdeeff':'#ffffff';c.lineWidth=max(1,S*.03)
 if(wet)for(let i=0;i<3;i++){const u=(age*1.4+i*.33)%1;c.globalAlpha*=1-u*.5;c.beginPath();c.arc(sin(seed+i)*R*.3,cos(seed*2+i)*R*.3,R*.7*u,0,7);c.stroke()}
 else{
  c.beginPath()
  for(let i=0;i<11;i++){
   const a=seed+i*.571,r=R*(.5+.45*abs(sin(i*7+seed)))*min(1,age*4)
   c.moveTo(0,0);c.lineTo(cos(a)*r,sin(a)*r)
   const m=.6;for(const s of [-.5,.5]){c.moveTo(cos(a)*r*m,sin(a)*r*m);c.lineTo(cos(a)*r*m+cos(a+s)*r*.28,sin(a)*r*m+sin(a+s)*r*.28)}
  }
  c.stroke()
 }
 c.restore()
}
// Cristais brotando: em volta de um alvo congelado ou na ponta da rajada.
export function cluster(c,x,y,S,r,grown,seed){
 for(let i=0;i<9;i++){
  const a=seed+i*.698,px=x+cos(a)*r*S,py=y+sin(a)*r*S*.48
  crystal(c,px,py,S*(.24+.34*abs(sin(i*5+seed)))*grown,S*.085,cos(a)*.45)
 }
}

// Língua de base larga: nasce cheia no chão e afina no alto.
function tongue(c,j,t,end,radius,off,color){
 for(let i=0;i<=22;i++){
  const u=i/22,z=u*7-t*9+j*5,a=off*(1-u*.75)+u*(.16*sin(z)+.08*sin(z*2.1+j))
  const w=radius*Math.pow(1-u,.75)*(.72+.55*sin(min(1,u*1.5+.12)*PI))*(.9+.12*sin(z*1.7))*min(1,Math.sqrt(u*7))
  edgeF[i]=u*end+off*off*.5-.06;edgeA[i]=a+w;edgeB[i]=a-w
 }
 c.beginPath();for(let i=0;i<=22;i++)c.lineTo(edgeF[i],edgeA[i]);for(let i=22;i>=0;i--)c.lineTo(edgeF[i],edgeB[i])
 c.closePath();c.fillStyle=color;c.fill()
}
// Labareda que sobe do chão: fogueira, óleo e barricada.
export function blaze(c,x,y,S,t,seed,k=1,wide=1){
 if(k<=0)return
 c.save()
 c.globalCompositeOperation='lighter';c.globalAlpha=min(1,k)*.8
 c.save();c.translate(x,y);c.scale(1,.5);orb(c,0,0,S*1.5*wide,'#ff7a1c70','#ff5a0000');c.restore()
 c.globalCompositeOperation='source-over';c.globalAlpha=min(1,k*1.5)
 c.save();c.translate(x,y+S*.08);c.rotate(-PI/2);c.scale(S*1.45*k,S*.95*wide*(.6+.4*k))
 for(const [n,color] of ['#d8290ae0','#ff6611','#ffb019','#fff07a','#fffce6'].entries()){
  const h=1-n*.17
  for(let j=0;j<5;j++){
   const off=(j-2)*.21*(1-n*.1),tall=(.62+.38*abs(cos(j-2+seed*.3)))*(.86+.2*sin(t*(7+j)+j*2+seed))
   tongue(c,j+seed,t,tall*h,.24*h,off,color)
  }
  // Pontas soltas que se desprendem.
  if(n<3)for(let j=0;j<3;j++){const u=(t*(1.3+j*.2)+j*.37+seed*.2)%1;c.globalAlpha=min(1,k*1.5)*(1-u);c.beginPath();c.ellipse(.55+u*.75,(j-1)*.24+.12*sin(t*6+j),.12*(1-u)*h,.06*(1-u)*h,0,0,7);c.fillStyle=color;c.fill();c.globalAlpha=min(1,k*1.5)}
 }
 c.restore()
 for(let i=0;i<12;i++){
  const u=(t*(.55+.2*sin(i))+i*.618+seed)%1
  c.globalAlpha=k*(1-u);c.fillStyle=i%3?'#ffc42a':'#ff6015';c.beginPath();c.arc(x+sin(i*9+t*2)*S*.5*wide*(.4+u),y-S*k*(.3+1.9*u),S*(.03-.018*u),0,7);c.fill()
 }
 c.restore()
}
// Fumaça escura que sobe de um incêndio.
export function smoke(c,x,y,S,t,seed,k=1){
 c.save()
 for(let i=0;i<9;i++){const u=(t*.34+i/9+seed)%1;c.globalAlpha=k*.5*sin(u*PI);orb(c,x+sin(i*5+t+u*3)*S*.5*(u+.3),y-S*(1+3*u),S*(.3+.75*u),'#25211fd0','#25211f00')}
 c.restore()
}
// Poça de óleo com reflexo; vai no canvas do chão.
export function slick(c,x,y,S,t,seed,k=1){
 if(k<=0)return
 c.save();c.globalAlpha=min(1,k);c.translate(x,y);c.scale(1,.6)
 const R=S*.95*min(1,k*1.2)
 c.beginPath();for(let i=0;i<=24;i++){const a=i*PI/12,r=R*(.82+.13*sin(a*3+seed)+.08*sin(a*5+seed*2));c.lineTo(cos(a)*r,sin(a)*r)}c.closePath()
 const g=c.createRadialGradient(-R*.3,-R*.3,0,0,0,R);g.addColorStop(0,'#4a3820');g.addColorStop(.5,'#1a130d');g.addColorStop(1,'#0c0907');c.fillStyle=g;c.fill();c.strokeStyle='#6d5230';c.lineWidth=max(1,S*.03);c.stroke()
 c.lineWidth=S*.05;for(const [i,col] of ['#b06ad060','#4ab0d060','#d0b04a70'].entries()){c.strokeStyle=col;c.beginPath();c.arc(-R*.12,-R*.1,R*(.25+i*.13+.02*sin(t*2+i)),2.6+.3*sin(t+seed),4.7);c.stroke()}
 c.restore()
}
// Linhas de força do Ímã.
export function pull(c,a,b,S,t){
 c.save();c.lineCap='round'
 for(let i=0;i<5;i++){
  const u=(t*1.7+i/5)%1,v=1-u,x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v,r=S*(.22+.5*v),g=atan2(b[1]-a[1],b[0]-a[0])
  c.globalAlpha=sin(u*PI)*.85;c.strokeStyle=i%2?'#ff8d98':'#bfe6ff';c.lineWidth=max(1.2,S*.045);c.beginPath();c.ellipse(x,y,r*.4,r,g,-1.25,1.25);c.stroke()
 }
 c.restore()
}

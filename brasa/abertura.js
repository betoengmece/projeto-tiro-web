// Abertura em seis quadros e cartão de passagem. Canvas 2D com camadas guardadas em imagem:
// cada quadro é pintado uma vez, e a cada passo só se movem as camadas, a luz e as partículas.
const {sin,cos,PI,min,max,abs,floor,ceil,hypot,pow,round,sign}=Math
const TAU=PI*2,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k
const ease=k=>{k=clamp(k);return k*k*(3-2*k)},span=(t,a,b)=>ease((t-a)/(b-a))
const sheet=(w,h)=>{const v=document.createElement('canvas');v.width=max(1,ceil(w));v.height=max(1,ceil(h));return v}
const dice=s=>()=>{s=s*16807%2147483647;return s/2147483647}
// Modelos 3D que a abertura pede a photo(); servem para adiantar o trabalho.
export const PHOTOS=['guarda','regador','empilhadeira','ima','rolo','aranha','guindaste','jade-costas','tonho-costas','heroi','raposa','raposa-costas','nara','nara-costas']

// ---------- pincéis ----------
const sprites=new Map()
// Mancha de luz macia, em cache por cor.
function glow(c,x,y,rx,ry,color,a=1){
 if(a<=.004)return
 let v=sprites.get(color)
 if(!v){
  v=sheet(128,128);const k=v.getContext('2d'),g=k.createRadialGradient(64,64,0,64,64,64)
  for(let i=0;i<=8;i++){const u=i/8;g.addColorStop(u,color+round(255*pow(1-u,2.1)).toString(16).padStart(2,'0'))}
  k.fillStyle=g;k.fillRect(0,0,128,128);sprites.set(color,v)
 }
 const o=c.globalAlpha;c.globalAlpha=o*min(1,a);c.drawImage(v,x-rx,y-ry,rx*2,ry*2);c.globalAlpha=o
}
let noise
function grit(c,x,y,w,h,a,mode='source-atop'){
 if(!noise){noise=sheet(160,160);const k=noise.getContext('2d'),d=k.createImageData(160,160),r=dice(77);for(let i=0;i<d.data.length;i+=4){const v=r()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=r()*r()*150}k.putImageData(d,0,0)}
 c.save();c.globalCompositeOperation=mode;c.globalAlpha=a;c.fillStyle=c.createPattern(noise,'repeat');c.translate(x,y);c.scale(.62,.62);c.fillRect(0,0,w/.62,h/.62);c.restore()
}
const lin=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((a,i)=>Array.isArray(a)?g.addColorStop(a[0],a[1]):g.addColorStop(i/(s.length-1),a));return g}
function rr(c,x,y,w,h,r){r=max(0,min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const box=(c,x,y,w,h,r,f)=>{rr(c,x,y,w,h,r);c.fillStyle=f;c.fill()}
const dot=(c,x,y,rx,f,ry=rx,a=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=f;c.fill()}
function line(c,w,color,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
// Cabo pendurado entre dois pontos.
function cable(c,x0,y0,x1,y1,sag,w,color){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+sag*2,x1,y1);c.lineWidth=w;c.strokeStyle=color;c.stroke()}

// ---------- retratos 3D dentro da luz da cena ----------
const scan=sheet(65,80),probe=scan.getContext('2d',{willReadFrequently:true})
// Área ocupada pelo desenho, em fração da imagem.
function bounds(v){
 probe.clearRect(0,0,65,80);probe.drawImage(v,0,0,65,80)
 const d=probe.getImageData(0,0,65,80).data;let x0=65,x1=0,y0=80,y1=0
 for(let y=0;y<80;y++)for(let x=0;x<65;x++)if(d[(y*65+x)*4+3]>40){x0=min(x0,x);x1=max(x1,x+1);y0=min(y0,y);y1=max(y1,y+1)}
 return x1>x0?[x0/65,y0/80,x1/65,y1/80]:[0,0,1,1]
}
const over=(v,draw,mode)=>{const c=v.getContext('2d');c.save();c.globalCompositeOperation=mode;draw(c,v.width,v.height);c.restore()}
// Recorta, tinge (multiply), acende (color-dodge) e contorna com contraluz.
function figure(e,src,h,o={}){
 if(!src)return null
 const b=src.box||(src.box=bounds(src)),sw=(b[2]-b[0])*src.width,sh=(b[3]-b[1])*src.height,w=h*sw/sh,q=e.q,f=o.flip?-1:1
 const pad=ceil(h*q*.02)+2,up=pad+ceil((o.room||0)*h*q),sd=up,v=sheet(w*q+sd*2,h*q+pad+up),c=v.getContext('2d')
 c.save();c.translate(v.width/2,0);c.scale(f,1);c.translate(-v.width/2,0);c.imageSmoothingQuality='high'
 c.drawImage(src,b[0]*src.width,b[1]*src.height,sw,sh,sd,up,w*q,h*q);c.restore()
 if(o.add){c.save();c.translate(sd,up);c.scale(h*q,h*q);o.add(c,w/h);c.restore()}
 const mask=sheet(v.width,v.height);mask.getContext('2d').drawImage(v,0,0)
 const d=o.dir||[0,0,0,1],wash=(stops,mode)=>over(v,(c,W,H)=>{c.fillStyle=lin(c,d[0]*W,d[1]*H,d[2]*W,d[3]*H,...stops);c.fillRect(0,0,W,H)},mode)
 const cut=()=>over(v,c=>c.drawImage(mask,0,0),'destination-in')
 if(o.mul){wash(o.mul,'multiply');cut()}
 if(o.dodge){wash(o.dodge,'color-dodge');cut()}
 if(o.fog)wash(o.fog,'source-atop')
 for(const [x,y,color,width] of o.rim||[]){
  const r=sheet(v.width,v.height),g=r.getContext('2d'),one=sheet(v.width,v.height),k=one.getContext('2d'),n=hypot(x,y),W=v.width/2,H=v.height/2,l=(abs(x)*W+abs(y)*H)/n
  g.globalAlpha=.25
  for(const u of [1.5,1.05,.7,.42,.2]){const s=width*h*q*u;k.globalCompositeOperation='copy';k.drawImage(mask,0,0);k.globalCompositeOperation='destination-out';k.drawImage(mask,-x*s,-y*s);g.drawImage(one,0,0)}
  g.globalAlpha=1;g.globalCompositeOperation='source-in';g.fillStyle=lin(g,W+x/n*l,H+y/n*l,W-x/n*l,H-y/n*l,color,[.5,color+'b0'],[.85,color+'00']);g.fillRect(0,0,v.width,v.height)
  over(v,c=>c.drawImage(r,0,0),'lighter')
 }
 if(o.rim)cut()
 const p=pad/q,pu=up/q
 return {img:v,w,h,mask,
  // y é a linha dos pés; sx e sy deformam a partir dela (respiração, queda).
  draw(c,x,y,sx=1,sy=1,turn=0){c.save();c.translate(x,y);if(turn)c.rotate(turn);c.scale(sx,sy);c.drawImage(v,-w/2-pu,-h-pu,w+2*pu,h+p+pu);c.restore()},
  // Ponto do retrato de 520x640 em coordenadas a partir dos pés.
  at(px,py){const u=(px/520-b[0])/(b[2]-b[0]),n=(py/640-b[1])/(b[3]-b[1]);return [(u-.5)*w*f,(n-1)*h]}}
}
// Sombra borrada no chão: a silhueta encolhida e esticada de novo.
function shade(fig,color){
 const a=sheet(fig.w*.34+8,fig.h*.34+8),c=a.getContext('2d');c.drawImage(fig.mask,4,4,a.width-8,a.height-8)
 const b=sheet(a.width/2.4,a.height/2.4),k=b.getContext('2d');k.drawImage(a,0,0,b.width,b.height);k.globalCompositeOperation='source-in';k.fillStyle=color;k.fillRect(0,0,b.width,b.height)
 return b
}
// len: comprimento (positivo cai para a câmera), lean: inclinação lateral.
function cast(c,s,fig,x,y,len,lean,a=1){c.save();c.globalAlpha*=a;c.translate(x,y);c.transform(1,0,-lean,-len,0,0);c.drawImage(s,-fig.w*.54,-fig.h*1.04,fig.w*1.08,fig.h*1.06);c.restore()}

// ---------- figurantes ----------
// Pessoa de frente ou de costas, altura 1, pés em 0,0.
function folk(o){
 const v=sheet(300,360),c=v.getContext('2d');c.translate(150,345);c.scale(300,300);c.lineCap=c.lineJoin='round'
 const limb=(x0,y0,a,l,w,col,hand)=>{const x=x0+sin(a)*l,y=y0+cos(a)*l;line(c,w,col,x0,y0,x,y);dot(c,x,y,w*.6,hand);return [x,y]}
 for(const i of [-1,1]){box(c,i*.075-.055,-.24,.11,.2,.04,o.pants);box(c,i*.08-.068,-.085,.136,.085,.035,o.boot||'#3a2420')}
 const l=limb(-.14,-.44,-(o.left??.35),.2,.08,o.cloth,o.skin),r=limb(.14,-.44,o.right??.35,.2,.08,o.cloth,o.skin)
 if(o.skirt){c.beginPath();c.moveTo(-.13,-.4);c.lineTo(-.2,-.13);c.quadraticCurveTo(0,-.08,.2,-.13);c.lineTo(.13,-.4);c.fillStyle=o.cloth;c.fill()}
 box(c,-.155,-.5,.31,.31,.12,lin(c,-.15,0,.15,0,o.cloth,o.cloth));box(c,-.155,-.25,.31,.035,.015,'#0003')
 dot(c,0,-.72,.245,o.skin,.23)
 c.fillStyle=o.hair;c.beginPath();c.ellipse(0,-.745,.262,.245,0,o.back?0:PI*.97,o.back?TAU:PI*2.03);if(!o.back)c.quadraticCurveTo(.12,-.83,0,-.82),c.quadraticCurveTo(-.15,-.8,-.25,-.7);c.fill()
 if(o.style==='coque')dot(c,0,-1.0,.1,o.hair)
 if(o.style==='trança')for(const i of [-1,1])dot(c,i*.27,-.66,.075,o.hair,.12,i*.3)
 if(o.style==='tufo')for(const i of [-1,0,1])dot(c,i*.08,-.99,.06,o.hair,.08,i*.5)
 if(o.style==='chapéu'){dot(c,0,-.86,.34,o.hat,.075);dot(c,0,-.93,.18,o.hat,.13)}
 if(!o.back){for(const i of [-1,1]){dot(c,i*.095,-.7,.027,'#22161f',.042);dot(c,i*.15,-.63,.035,'#ff7a5a66',.018)}c.beginPath();c.arc(0,-.655,.04,.3,PI-.3);c.lineWidth=.014;c.strokeStyle='#8a3a2c';c.stroke()}
 if(o.hammer)hammer(c,r[0],r[1],o.right-PI,.34)
 v.box=bounds(v);return v
}
// Marreta: cabo a partir da mão; ângulo 0 aponta para cima.
function hammer(c,x,y,a,l){
 c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';line(c,.03,'#5d3a22',0,l*.3,0,-l);box(c,-.1,-l-.07,.2,.1,.02,'#6b7076');box(c,-.1,-l-.07,.2,.03,.015,'#a9b0b4');c.restore()
}

// ---------- cenário ----------
// Torre do Vale; o.type escolhe a forma, o.broken arranca o topo.
function tower(c,r,x,b,w,h,o){
 const t=o.type??floor(r()*5),l=x-w/2,top=b-h;c.save()
 if(!o.broken&&t!==1){line(c,max(1,w*.035),o.dark,x+w*.05,top+h*.1,x+w*.05,top-h*(.07+r()*.1));if(o.tip)dot(c,x+w*.05,top-h*.1,max(1,w*.03),o.tip)}
 c.beginPath()
 if(o.broken){c.moveTo(l,b);c.lineTo(l,top+h*.2*r());for(let i=1;i<=7;i++)c.lineTo(l+w*i/7,top+h*(.02+.28*r()));c.lineTo(l+w,b)}
 else if(t===0){for(const [i,y] of [[.5,0],[.36,.17],[.16,.3]].map((a,i)=>[.5-[.5,.36,.2][i],[.3,.13,0][i]])){c.rect(l+w*i,top+h*y,w*(1-2*i),h*(1-y))}}
 else if(t===1){c.moveTo(l,b);c.lineTo(l,top+w*.5);c.arc(x,top+w*.5,w/2,PI,0);c.lineTo(l+w,b)}
 else if(t===2){c.moveTo(l,b);c.bezierCurveTo(l+w*.16,b-h*.5,l+w*.34,top+h*.3,x,top);c.bezierCurveTo(l+w*.66,top+h*.3,l+w*.84,b-h*.5,l+w,b)}
 else if(t===3){c.moveTo(l+w*.2,b);c.lineTo(l+w*.2,top+w*.2);c.quadraticCurveTo(x,top-w*.1,l+w*.8,top+w*.2);c.lineTo(l+w*.8,b)}
 else{c.moveTo(l,b);c.lineTo(l,top+w*.55);c.quadraticCurveTo(l+w*.1,top+w*.1,l+w,top);c.lineTo(l+w,b)}
 c.closePath();c.fillStyle=o.sun>0?lin(c,l,0,l+w,0,o.dark,[.55,o.mid],[1,o.light]):lin(c,l,0,l+w,0,o.light,[.45,o.mid],[1,o.dark]);c.fill();c.save();c.clip()
 // Andares, montantes e janelas.
 const s=max(3,w/(o.cols||7)),n=ceil(h/s/1.25)
 for(let j=0;j<n;j++){const y=b-j*s*1.25
  c.fillStyle=o.dark;c.globalAlpha=.32;c.fillRect(l,y,w,s*.28);c.globalAlpha=.5
  for(let i=0;i<w/s;i++){const k=r();if(k<(o.lit??.4)){c.globalAlpha=.25+k*1.4;c.fillStyle=o.win;c.fillRect(l+i*s+s*.18,y-s*.72,s*.64,s*.6)}}
 }
 c.globalAlpha=.55;c.fillStyle=o.light;c.fillRect(o.sun>0?l+w*.955:l,top,w*.045,h);c.globalAlpha=1
 if(o.haze){c.fillStyle=lin(c,0,top,0,b,o.haze+'00',[.35,o.haze+'18'],[1,o.haze]);c.fillRect(l,top,w,h)}
 c.restore()
 if(t===3&&!o.broken)for(let i=0;i<3;i++){const y=top+h*(.12+i*.17),q=w*(.62-i*.06);dot(c,x,y+w*.05,q,o.dark,w*.13);dot(c,x,y,q,o.mid,w*.12);if(o.leaf)shrub(c,r,x,y-w*.03,q*.92,w*.1,[o.leaf3,o.leaf,o.leaf2],o.sun)}
 if(o.leaf&&t!==3&&!o.broken)for(let k=0;k<3;k++){const y=top+h*(.35+k*.2);shrub(c,r,x-(o.sun||1)*w*.08,y,w*.38,w*.09,[o.leaf3,o.leaf,o.leaf2],o.sun)}
 c.restore()
}
// Moita baixa: folhas miúdas em três tons, base escura e topo claro.
function shrub(c,r,x,y,w,h,tones,sun=1){for(let k=0;k<3;k++)for(let i=0,n=16-k*3;i<n;i++){const u=(i+r())/n*2-1,d=sqrt01(1-u*u*.8);dot(c,x+u*w*(1-k*.06)+sun*k*h*.12,y-h*(.15+k*.34*d)-r()*h*.45*d,h*(.42-k*.09)*(.7+.5*r()),tones[k],h*(.34-k*.07))}}
// Galho em contraluz que entra pela borda, com folhas presas a ele.
function bough(c,r,x,y,a,l,s,cols){
 c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';const f=u=>l*.16*sin(u*2.6);c.beginPath();for(let i=0;i<=12;i++)c.lineTo(l*i/12,f(i/12));c.lineWidth=s*.16;c.strokeStyle=cols[0];c.stroke()
 for(let i=0;i<26;i++){const u=.12+.88*i/26,k=(i%2?1:-1)*(.5+.5*r()),z=s*(.6+.5*r())*(1.1-u*.35);c.save();c.translate(l*u,f(u));c.rotate(k);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(z*.45,-z*.34,z,0);c.quadraticCurveTo(z*.45,z*.34,0,0);c.fillStyle=cols[1+i%(cols.length-1)];c.fill();line(c,.8,cols[0],0,0,z*.8,0);c.restore()}
 c.restore()
}
// Copa redonda em três tons, clara do lado do sol.
function tree(c,r,x,y,s,tones,sun=1){
 line(c,s*.1,tones[3]||'#4a2f22',x,y,x+s*.03,y-s*.6)
 for(let k=0;k<3;k++)for(let i=0;i<9;i++){const a=r()*TAU,d=pow(r(),.6)*s*(.42-k*.1);dot(c,x+cos(a)*d+sun*k*s*.09,y-s*.85+sin(a)*d*.85-k*s*.09,s*(.2-k*.045),tones[k])}
}
function hills(c,r,x0,x1,y,amp,base,fill,step=14){
 const a=r()*9,b=r()*9;c.beginPath();c.moveTo(x0,base);for(let x=x0;x<=x1+step;x+=step)c.lineTo(x,y-amp*(.5+.32*sin(x*.011+a)+.22*sin(x*.027+b)+.07*sin(x*.09+a*3)+(r()-.5)*.06));c.lineTo(x1+step,base);c.closePath();c.fillStyle=fill;c.fill()
}
function clouds(c,r,x0,x1,y0,y1,n,s,cols,flat=.3){for(let i=0;i<n;i++){const x=mix(x0,x1,r()),y=mix(y0,y1,r()),w=s*(.5+r());for(let k=0;k<6;k++)glow(c,x+(r()-.5)*w*1.7,y+(r()-.5)*w*flat,w*(.35+.5*r()),w*flat*(.4+.5*r()),cols[floor(r()*cols.length)],.16+r()*.2)}}
function stars(c,r,w,y0,y1,n,x0=0){for(let i=0;i<n;i++){const k=r();dot(c,x0+w*r(),mix(y0,y1,r()*r()),.4+k*k*k*1.3,k>.8?'#fff3d8':'#cfe2ff'+(k>.4?'c0':'70'))}}
// Chão em perspectiva: faixas que alargam perto da câmera.
function paving(c,r,x0,x1,hz,end,vx,tone,lines,n=22){
 const d=(end-hz)*.16;let last=hz
 for(let i=n;i>=1;i--){const y=hz+d*(n/i-1)*n/(n-1)/3.2*1.02;if(y>end+60)break
  for(let k=-14;k<14;k++){const a=k*.34,b=a+.34;c.globalAlpha=r()*.22;c.fillStyle=tone[floor(r()*tone.length)];c.beginPath();c.moveTo(vx+a*(last-hz)*3,last);c.lineTo(vx+b*(last-hz)*3,last);c.lineTo(vx+b*(y-hz)*3,y);c.lineTo(vx+a*(y-hz)*3,y);c.fill()}
  c.globalAlpha=.35;line(c,.5+(y-hz)/(end-hz)*1.6,lines,x0,y,x1,y);last=y}
 for(let k=-14;k<=14;k++){c.globalAlpha=.28;line(c,1,lines,vx,hz,vx+k*.34*(end-hz)*3.4,hz+(end-hz)*1.133)}
 c.globalAlpha=1
}
// Tufo de capim ou folhas em contraluz.
function blades(c,r,x,y,w,h,n,cols){c.lineCap='round';for(let i=0;i<n;i++){const a=x+(r()-.5)*w,l=h*(.4+.6*r()),b=(r()-.5)*.9;c.beginPath();c.moveTo(a-l*.045,y);c.quadraticCurveTo(a+b*l*.2,y-l*.6,a+b*l,y-l);c.quadraticCurveTo(a+b*l*.2+l*.06,y-l*.5,a+l*.045,y);c.fillStyle=cols[i%cols.length];c.fill()}}

// ---------- fogo ----------
const fA=new Float64Array(25),fB=new Float64Array(25),fY=new Float64Array(25),fills=new Map()
const FIRE=['#d9260bc8','#ff5a10','#ff9f1c','#ffe15a','#fff9df']
// Mesmo desenho em línguas do braço Brasa, agora subindo. s é a altura da chama.
function flames(c,x,y,s,w,t,still){
 c.save();c.translate(x,y);c.scale(w,-s)
 FIRE.forEach((color,n)=>{
  const h=1-n*.16;let g=fills.get(color);if(!g){g=c.createLinearGradient(0,0,0,1);g.addColorStop(0,color);g.addColorStop(.6,color);g.addColorStop(1,color.slice(0,7)+'50');fills.set(color,g)}
  for(let j=-1;j<5;j++){
   const u=j<0?0:(t*.85+j*.2+n*.06)%1,a0=j<0?0:u*.5*h,a1=j<0?h*(.86+.06*sin(t*9)):(.38+.66*u)*h,off=j<0?0:(j%2?1:-1)*(.16+.3*u)*h,R=(j<0?.5:.3)*h,z0=t*7+j*8
   for(let i=0;i<=24;i++){const v=i/24,f=a0+(a1-a0)*v,z=f*8-z0;let k=R*pow(1-v,.75)*(.9+.16*cos(z*1.7)+.06*sin(z*4))*(j<0?.75+.6*v*(1-v):1);if(j>=0)k*=min(1,v*5);const m=f*(.16*sin(z)+.08*sin(2.1*z+j))+off*(.5+.5*v);fY[i]=f;fA[i]=m+k;fB[i]=m-k}
   c.beginPath();for(let i=0;i<=24;i++)c.lineTo(fA[i],fY[i]);for(let i=24;i>=0;i--)c.lineTo(fB[i],fY[i]);c.closePath();c.globalAlpha=j<0?1:min(1,(1-u)*2.4);c.fillStyle=g;c.fill()
  }
 })
 c.restore()
}
// Partículas sem estado: posição sai do relógio e do índice.
function embers(c,x,y,w,h,t,n,cols=['#ffc42a','#ff6a1a','#fff0b0'],speed=.3){
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){const u=(t*speed*(.6+.5*abs(sin(i*7)))+i*.618)%1,a=sin(u*PI)*(.55+.45*sin(t*13+i*5)),s=1+1.3*abs(sin(i*3.7));c.globalAlpha=max(0,a);c.fillStyle=cols[i%cols.length];c.beginPath();c.ellipse(x+w*(sin(i*91)*.5*(.3+u)+.1*sin(t*1.4+i+u*6)),y-h*u,s*.8,s*1.3,sin(i+t),0,TAU);c.fill()}
 c.restore()
}
function motes(c,x,y,w,h,t,n,color,size=1.2){c.fillStyle=color;const o=c.globalAlpha;for(let i=0;i<n;i++){const a=(i*.618+t*.012*(1+i%3))%1,b=(i*.377+.03*sin(t*.5+i*2)+t*.008*(i%2?1:-1)+1)%1;c.globalAlpha=o*(.25+.6*pow(.5+.5*sin(t*1.1+i*4),2));c.beginPath();c.arc(x+w*a,y+h*b,size*(.5+(i%5)*.25),0,TAU);c.fill()}c.globalAlpha=o}
// Chuva: um azulejo de riscos que desliza, duas vezes em profundidades diferentes.
function rainTile(){const v=sheet(300,300),c=v.getContext('2d'),r=dice(91);c.lineCap='round';for(let i=0;i<64;i++){const x=r()*300,y=r()*300,l=14+r()*26;c.globalAlpha=.15+.5*r();for(const a of [0,-300,300])for(const b of [0,-300])line(c,.7+r()*.7,'#cfe6ff',x+a,y+b,x+a-l*.24,y+b+l)}return v}
function rain(c,tile,W,H,t,s,v,a){c.globalAlpha=a;const k=300*s,y=t*v%k,x=-t*v*.24%k;for(let i=x-k*.1;i<W+k;i+=k)for(let j=y-k;j<H;j+=k)c.drawImage(tile,i,j,k,k);c.globalAlpha=1}

// ---------- quadros ----------
// Cada quadro é um gerador: pinta uma camada por passo e devolve draw(c,t).
// 1 · A cidade dourada
function* cidade(e){
 const {W,H,P,U}=e,hz=P?H*.545:H*.57,g=P?H*.742:H*.8,sx=W*.47,sy=hz-H*.075,r=dice(12)
 const sky=e.layer(.08,[0,0,W,hz+40],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,0,y0,0,hz,'#3f8d9c',[.3,'#86b8a0'],[.58,'#f2c774'],[.85,'#ffdf9a'],[1,'#fff1c8']);c.fillRect(x0,y0,x1-x0,y1-y0)
  clouds(c,r,x0,x1,H*.03,hz*.55,P?16:13,U*.5,['#fff0cf','#ffd59a','#f5b27a','#ffffff'],.2)
  for(const [k,a] of [[1.5,.5],[.85,.7],[.42,1]])glow(c,sx,sy,U*k,U*k,'#fff3c4',a);dot(c,sx,sy,U*.13,'#fffbe6')
  clouds(c,r,x0,x1,hz*.72,hz*.95,7,U*.5,['#fff4d6','#ffcf8e'],.1)
 },.6);yield
 const far=e.layer(.22,[0,hz-H*.34,W,hz+30],(c,x0,y0,x1)=>{
  for(let x=x0;x<x1;){const w=U*(.07+r()*.09),k=abs(x-sx)/W;tower(c,r,x,hz+20,w,H*(.07+.16*k+.11*r()),{light:'#ffe9b4',mid:'#eebf80',dark:'#d79c6a',win:'#fff6d8',haze:'#ffe3a6',sun:x<sx?1:-1,lit:.25,cols:5});x+=w*(.75+r()*.7)}
  grit(c,x0,y0,x1-x0,hz-y0+40,.2)
 });yield
 const mid=e.layer(.45,[0,P?H*.06:-H*.02,W,hz+H*.07],(c,x0,y0,x1,y1)=>{
  const list=P?[[-.02,.19,.45],[.17,.13,.27],[.29,.09,.15],[1.02,.2,.5],[.85,.14,.32],[.72,.09,.19]]:[[.0,.1,.58],[.09,.075,.42],[.175,.06,.27],[.255,.05,.17],[1.0,.1,.62],[.9,.08,.46],[.81,.06,.3],[.73,.05,.2]]
  list.forEach(([x,w,h],i)=>tower(c,r,x*W,hz+H*.045,w*W*(P?1.25:1.1),h*H,{type:[1,3,2,0,3,4,1,3][i],light:'#ffd78a',mid:'#c98a5c',dark:'#7d5258',win:'#ffe9a8',haze:'#f0b46c',sun:x<.5?1:-1,lit:.5,cols:8,leaf3:'#4a5f3c',leaf:'#6f9048',leaf2:'#b9be5e',tip:'#ff6a4a'}))
  for(let x=x0;x<x1;x+=U*.1)tree(c,r,x+r()*9,hz+H*.06,U*(.13+.1*r()),['#55683a','#93993f','#e8c85c','#5a3b28'],x<sx?1:-1)
  grit(c,x0,y0,x1-x0,y1-y0,.3)
 });yield
 // Trilho elevado: curva suave que o trem percorre.
 const ry=x=>hz-H*(P?.1:.13)+H*.05*pow((x-sx)/W*2,2)
 const rail=e.layer(.52,[0,hz-H*.16,W,hz+H*.07],(c,x0,y0,x1)=>{
  for(let x=sx-W*.9;x<x1;x+=W*.225){const y=ry(x);c.fillStyle=lin(c,x-5,0,x+5,0,'#ffdc9a','#8a5a4e');c.beginPath();c.moveTo(x-U*.035,y+4);c.quadraticCurveTo(x-2,y+20,x-3,hz+H*.06);c.lineTo(x+3,hz+H*.06);c.quadraticCurveTo(x+2,y+20,x+U*.035,y+4);c.fill()}
  c.beginPath();for(let x=x0;x<=x1;x+=8)c.lineTo(x,ry(x)+3);c.lineWidth=U*.03;c.strokeStyle='#8c5f55';c.stroke();c.beginPath();for(let x=x0;x<=x1;x+=8)c.lineTo(x,ry(x));c.lineWidth=U*.012;c.strokeStyle='#ffe2a0';c.stroke()
 });yield
 const ground=e.layer(.72,[0,hz+H*.03,W,H],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,0,y0,0,y1,'#ffe0a0',[.18,'#eeb673'],[.55,'#b9774f'],[1,'#5d3a3a']);c.fillRect(x0,y0,x1-x0,y1-y0)
  paving(c,r,x0,x1,hz+H*.01,H*1.02,sx,['#fff0c0','#8a4f3c','#ffcf86','#a86a48'],'#7c4634')
  glow(c,sx,y0+4,U*.5,H*.3,'#fff2c0',.85)
  // Canteiros laterais.
  for(const s of [-1,1])for(let k=0;k<5;k++){const z=k/4,y=mix(hz+H*.06,g-U*.02,z*z),x=sx+s*mix(W*.2,W*(P?.62:.5),z*z);dot(c,x,y+U*.05*z,U*(.12+.18*z),'#6b4336',U*(.02+.05*z));shrub(c,r,x,y-U*.01*z,U*(.11+.16*z),U*(.07+.09*z),['#4b5a34','#7c8c3e','#d8bd55'],-s)}
  grit(c,x0,y0,x1-x0,y1-y0,.45)
 });yield
 const back={dir:[.3,1,.1,0],mul:['#6e4250','#c98b6a',[1,'#ffd9a0']],dodge:['#00000000','#4a2c10'],rim:[[-.7,-.7,'#ffe7a8',.03],[.35,-.9,'#ffc56a',.016]]}
 const guard=figure(e,e.photo('guarda',U*(P?.86:.98)),U*(P?.86:.98),back);yield
 const water=figure(e,e.photo('regador',U*.56),U*.56,{...back,rim:[[.8,-.6,'#ffe7a8',.035],[-.2,-1,'#ffc56a',.018]]})
 const truck=figure(e,e.photo('empilhadeira',U*.34),U*.34,{...back,fog:['#f2b87055','#f2b87040'],add:(c,w)=>{for(const [x,y,s] of [[w*.74,.78,.17],[w*.9,.8,.14],[w*.8,.63,.15]]){box(c,x,y,s,s,.015,'#c98d4e');box(c,x,y+s*.42,s,.025,0,'#8a5a30');line(c,.012,'#ffdf9a',x+.01,y+.01,x+s-.01,y+.01)}}});yield
 const drone=figure(e,e.photo('ima',U*.2),U*.2,{dir:[0,0,0,1],mul:['#ffdca6','#9a6a62'],fog:['#ffdfa020','#ffdfa060'],rim:[[0,1,'#fff0be',.05]]})
 const kid=figure(e,folk({skin:'#d99668',hair:'#3a2530',cloth:'#e0a23a',pants:'#4a5c78',left:.4,right:2.2,style:'trança',back:false}),U*.36,back)
 const mom=figure(e,folk({skin:'#a8694a',hair:'#2e1e28',cloth:'#3f8f8c',pants:'#3f8f8c',skirt:true,left:.5,right:.3,style:'coque',back:true}),U*.33,{...back,fog:['#f2b87030','#f2b87020']}),
 pal=figure(e,folk({skin:'#e8b48c',hair:'#d8d0c4',cloth:'#a8503c',pants:'#4a3c4c',left:.25,right:1.2,style:'chapéu',hat:'#e0b560',back:true}),U*.35,{...back,fog:['#f2b87030','#f2b87020']});yield
 const gx=P?W*.69:W*.66,wx=P?W*.17:W*.27,bed=P?W*.245:W*.43,by=P?g+U*.17:g,shG=guard&&shade(guard,'#3c1f2c'),shW=water&&shade(water,'#3c1f2c'),shK=shade(kid,'#3c1f2c')
 const kx=gx-(guard?guard.w*.5:60)-U*.09
 const bedL=e.layer(.86,[bed-U*.3,by-U*.16,bed+U*.3,by+U*.1],c=>{
  dot(c,bed,by+U*.03,U*.23,'#3c1f2c66',U*.05);dot(c,bed,by+U*.012,U*.2,'#7a4a38',U*.045);dot(c,bed,by,U*.19,'#4c2c28',U*.036)
  for(let i=0;i<26;i++){const x=bed+(r()-.5)*U*.34,h=U*(.05+.08*r()),y=by-abs(r()-.5)*U*.03;line(c,1.4,'#6f8440',x,y,x+(r()-.5)*5,y-h);dot(c,x-3,y-h*.5,3.4,'#8fa048',1.7,.5);const q=['#ff7a5c','#ffd860','#fff3dc','#ff9f7a'][i%4];for(let k=0;k<5;k++)dot(c,x+cos(k*1.26)*2.6,y-h+sin(k*1.26)*2.6,2.1,q);dot(c,x,y-h,1.7,'#fff8cf')}
 });yield
 const near=e.layer(1.35,[0,0,W,H],(c,x0,y0,x1,y1)=>{
  bough(c,r,-U*.14,P?-U*.02:-U*.04,P?.5:.3,U*(P?.62:.7),U*.13,['#33231f','#4a3a24','#6b5426','#8f6c2a'])
  blades(c,r,x0+U*.1,H+6,U*.8,U*(P?.42:.3),26,['#3b2429','#4e2e2c','#2f1d26']);blades(c,r,x1-U*.1,H+6,U*.8,U*(P?.38:.28),24,['#3b2429','#4e2e2c','#2f1d26'])
 })
 return {still:3,draw(c,t){
  const v=e.view(c,mix(W*.03,-W*.03,t/5.5),0,.05*ease(t/6),sx,hz)
  v(.08);sky.draw(c)
  c.save();c.globalCompositeOperation='lighter';c.translate(sx,sy);c.rotate(t*.018);for(let i=0;i<9;i++){c.rotate(TAU/9);c.globalAlpha=.1+.05*sin(t*.7+i*2);c.drawImage(e.shaft,0,-U*.16*(1+i%3*.4),H*.7,U*.32*(1+i%3*.4))}c.restore()
  v(.22);far.draw(c);if(drone)for(let i=0;i<3;i++){const x=((t*.022+i*.37)%1.2-.1)*W,y=H*(P?.2+i*.07:.14+i*.09)+sin(t*1.3+i*2)*4;drone.draw(c,x,y,.55+i*.1,.55+i*.1,sin(t+i)*.05)}
  v(.45);mid.draw(c)
  v(.52);for(let k=0;k<5;k++){const x=W*1.25-((t*.13+.35)%1.6)*W*1.1+k*U*.155,y=ry(x);c.save();c.translate(x,y-U*.028);c.rotate((ry(x+4)-y)/4);box(c,-U*.073,-U*.03,U*.146,U*.052,U*.02,e.train);c.fillStyle='#8a5a58';c.fillRect(-U*.055,-U*.017,U*.11,U*.017);c.restore()}
  rail.draw(c)
  v(.72);ground.draw(c);c.globalAlpha=.5;cast(c,shK,mom,P?W*.44:W*.5,hz+H*.095,.5,-.05,.5);c.globalAlpha=1
  mom.draw(c,P?W*.42:W*.49,hz+H*(P?.085:.1),.6,.6);pal.draw(c,P?W*.5:W*.535,hz+H*(P?.085:.1),.6,.6);if(truck)truck.draw(c,(P?W*.14:W*.13)+t*4,hz+H*(P?.11:.16)+abs(sin(t*9))*.5)
  v(.86)
  if(guard)cast(c,shG,guard,gx,g-2,.62,.22,.55);if(water)cast(c,shW,water,wx,g-2,.7,-.35,.5);cast(c,shK,kid,kx,g+U*.01,.7,.1,.5)
  const play=()=>kid.draw(c,kx,g+U*.012-abs(sin(t*3.4))*U*.014,1,1,.03*sin(t*3.4));if(P)play()
  bedL.draw(c)
  if(water){const s=sin(t*2.1);water.draw(c,wx,g,1,1+.012*s);const [a,b]=water.at(352,338),x0=wx+a,y0=g+b*(1+.012*s),dx=bed-x0
   c.lineCap='round';for(let k=0;k<3;k++){c.beginPath();for(let i=0;i<=14;i++){const u=i/14;c.lineTo(x0+dx*u*(1+.06*(k-1)),y0-U*.1*sin(u*PI*.9)+(by-y0-U*.06)*u*u+sin(t*17+i*1.9+k)*u*1.6)}c.lineWidth=[3.4,2,1][k];c.strokeStyle=['#9fd8d870','#dff4e8b0','#ffffff'][k];c.stroke()}
   c.fillStyle='#fff8e0';for(let i=0;i<22;i++){const u=(t*1.6+i*.618)%1,q=i*2.4;c.globalAlpha=1-u;c.beginPath();c.arc(bed+cos(q)*U*.17*u,by-U*.07-sin(u*PI)*U*.07*abs(sin(i*3))+u*8,1.3,0,TAU);c.fill()}c.globalAlpha=1}
  if(guard){guard.draw(c,gx,g,1,1+.008*sin(t*1.6));const [a,b]=guard.at(283,208);c.globalCompositeOperation='lighter';glow(c,gx+a,g+b,U*.1,U*.06,'#ffb0e8',.5);c.globalCompositeOperation='source-over'}
  if(!P)play()
  c.globalCompositeOperation='lighter';glow(c,sx,sy,W*.9,H*.42,'#ffc05a',.34);c.globalCompositeOperation='source-over'
  motes(c,0,H*.25,W,H*.5,t,34,'#fff2c0')
  v(1.35);near.draw(c)
 }}
}
// 2 · A torre no Vale
function* vale(e){
 const {W,H,P,U}=e,hz=P?H*.52:H*.54,g=P?H*.745:H*.82,x=W*.5,top=P?H*.1:H*.11,r=dice(44),eye=top+(hz-top)*.17,R=U*.085
 const sky=e.layer(.08,[0,0,W,hz+30],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,0,y0,0,hz,'#0b0a1d',[.4,'#241034'],[.75,'#5c1638'],[1,'#b62c34']);c.fillRect(x0,y0,x1-x0,y1-y0);stars(c,r,x1-x0,0,hz*.7,90,x0)
  // Nuvens em anel em volta da torre.
  for(let i=0;i<70;i++){const a=i/70*TAU,d=1+r()*.8,px=x+cos(a)*W*(P?.62:.36)*d,py=eye+sin(a)*H*.1*d;glow(c,px,py,U*(.18+.25*r()),U*(.05+.06*r()),r()<.5?'#7a1f48':'#2b1238',.4)}
  clouds(c,r,x0,x1,hz*.72,hz,10,U*.5,['#e2453c','#7c1c3c','#ff8a4a'],.1)
 },.6);yield
 const city=(hot)=>(c,x0,y0,x1,y1)=>{
  const r=dice(9),o=hot?{light:'#c8363a',mid:'#571a33',dark:'#1d0c20',win:'#ff3b30',haze:'#7a1a30',lit:.62}:{light:'#4a3a66',mid:'#2a2145',dark:'#130f26',win:'#ffc97a',haze:'#4a1838',lit:.42}
  hills(c,r,x0,x1,hz-H*.015,H*.07,y1,hot?'#3c1029':'#21102e')
  // Ponte ao longe.
  c.strokeStyle=hot?'#ff5a44':'#8a3344';c.lineWidth=1.4;const b=hz-H*.005;for(const s of [x0+W*.1,x0+W*.34]){c.strokeRect(s,b-U*.16,U*.018,U*.18);c.beginPath();c.moveTo(s,b-U*.16);c.quadraticCurveTo(s+W*.12,b+U*.06,s+W*.24,b-U*.16);c.stroke()}line(c,1.8,c.strokeStyle,x0,b,x0+W*.55,b)
  for(let i=0,q=x0;q<x1;i++){const k=abs(q-x)/W,w=U*(.08+.08*r());tower(c,r,q,hz+H*.03,w,H*(.035+.2*k*k*(P?2:1.5)+.07*r()),{...o,sun:q<x?1:-1,cols:6,tip:hot?'#ff4a3a':null});q+=w*(.9+r()*.5)}
  grit(c,x0,y0,x1-x0,y1-y0,.35)
 },area=[0,hz-H*.3,W,hz+H*.035]
 const calm=e.layer(.3,area,city(false));yield;const hot=e.layer(.3,area,city(true));yield
 const spire=e.layer(.4,[x-U*.4,top-U*.16,x+U*.4,hz+H*.05],(c,x0,y0,x1,y1)=>{
  const b=hz+H*.045,w=U*.15
  for(const s of [-1,1]){c.fillStyle=lin(c,x,0,x+s*w,0,'#0c0816',[.55,'#1e1026'],[.9,'#47182f'],[1,'#ff5446']);c.beginPath();c.moveTo(x,top-U*.02);c.lineTo(x+s*w*.2,top);c.bezierCurveTo(x+s*w*.62,top+R,x+s*w*.5,eye+R*2.4,x+s*w*.42,mix(top,b,.45));c.bezierCurveTo(x+s*w*.5,mix(top,b,.75),x+s*w*1.1,b-U*.1,x+s*w*1.8,b);c.lineTo(x,b);c.fill()}
  // Nervuras, placas e cabos.
  for(let i=0;i<26;i++){const y=mix(eye+R*1.8,b,i/26),q=w*(.4+.5*pow(i/26,3));c.globalAlpha=.55;line(c,1,'#06040c',x-q,y,x-q*.16,y+3);line(c,1,'#06040c',x+q,y,x+q*.16,y+3);c.globalAlpha=.35;line(c,.8,'#ff6a50',x-q,y+1.4,x-q*.2,y+4.4);line(c,.8,'#ff6a50',x+q,y+1.4,x+q*.2,y+4.4)}
  c.globalAlpha=1;for(const s of [-1,1])for(let k=0;k<3;k++)cable(c,x+s*w*.4,mix(top,b,.4+k*.13),x+s*w*(2+k*.35),b,U*.05,1.6,'#170c1c')
  line(c,2,'#1b0f20',x,top,x,top-U*.15);for(const s of [-1,1]){line(c,1.6,'#1b0f20',x+s*w*.3,top+3,x+s*w*.36,top-U*.08)}
  dot(c,x,eye,R*1.42,'#0a0611');c.lineWidth=R*.14;c.strokeStyle='#3a1a2c';c.stroke();for(let i=0;i<12;i++)dot(c,x+cos(i*TAU/12)*R*1.22,eye+sin(i*TAU/12)*R*1.22,R*.05,'#9a3a3c')
  grit(c,x0,y0,x1-x0,y1-y0,.4)
 });yield
 // Avenida com trilhas de circuito; guardo os caminhos para os pulsos.
 const paths=[];for(const s of [-1,1])for(let k=0;k<(P?5:8);k++){const a=s*(.09+k*.15),b=hz+H*.045,y1=mix(b,H,.16+.1*(k%3)),y2=mix(b,H,.42+.12*(k%2)),f=y=>(y-hz+H*.01)/(H-hz);const p=[x+a*U*.35*f(b)*8,b,x+a*U*3.2*f(y1),y1,x+(a+s*.1)*U*3.4*f(y2),y2,x+(a+s*.1)*U*3.6,H+20];paths.push(p)}
 const ground=e.layer(.65,[0,hz+H*.03,W,H],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,0,y0,0,y1,'#6e1c33',[.2,'#35122c'],[.6,'#190d20'],[1,'#0b0814']);c.fillRect(x0,y0,x1-x0,y1-y0)
  paving(c,r,x0,x1,hz+H*.02,H*1.02,x,['#000','#7a2340','#2c1534'],'#0a0612');glow(c,x,y0,U*.3,H*.34,'#ff4a3c',.75)
  c.lineJoin='round';for(const p of paths){line(c,4,'#08050e',...p);line(c,1.6,'#7c2433',...p);dot(c,p[2],p[3],3,'#a8303a');dot(c,p[4],p[5],4,'#a8303a')}
  grit(c,x0,y0,x1-x0,y1-y0,.5)
 });yield
 const dark={dir:[0,0,0,1],mul:['#5a2c50',[.5,'#33203f'],[1,'#120c1c']],rim:[[.5,-.9,'#ff4a3a',.022],[-.5,-.9,'#ff3a34',.022]]}
 const mk=(id,h,px,y,flip,eyes,color,on,fog)=>{const f=figure(e,e.photo(id,h),h,{...dark,flip,fog:fog&&['#6a1a3480','#3a142c40']});return f&&{f,px,y,eyes:eyes.map(a=>f.at(...a)),color,on,s:h,sh:shade(f,'#050309')}}
 const G=[[283,208]],Ro=[[215,220],[253,216]],A=[[313,349],[365,344]],E=[[252,259]],B=[[297,284]],list=[]
 const plan=P?[['empilhadeira',.3,.27,.1,1,E,2.1,1],['guarda',.36,.72,.1,0,G,2.2,1],['regador',.27,.5,.085,0,B,2.35,1],['rolo',.52,.84,.165,1,Ro,2.6],['guarda',.74,.14,.185,0,G,2.9],['aranha',.36,.56,.215,0,A,3.2]]
  :[['empilhadeira',.3,.36,.13,1,E,2.1,1],['guarda',.36,.64,.13,0,G,2.2,1],['regador',.28,.45,.115,0,B,2.35,1],['rolo',.58,.84,.235,1,Ro,2.6],['guarda',.82,.15,.25,0,G,2.9],['aranha',.42,.62,.265,0,A,3.2],['regador',.44,.335,.225,0,B,3]]
 for(const [id,h,px,y,flip,eyes,on,fog] of plan){list.push(mk(id,h*U,px*W,hz+y*H,flip,eyes,id==='regador'?'#ff5a44':'#ff2a24',on,fog));yield}
 return {still:4.6,draw(c,t){
  const open=span(t,.5,1.3),wave=max(0,t-1.15),shock=e.calm?0:sin(t*40)*2*max(0,1-abs(t-1.25)*3),v=e.view(c,shock,mix(H*.02,-H*.005,ease(t/5)),.02+.09*ease(t/6),x,eye+H*.1)
  v(.08);sky.draw(c);c.globalCompositeOperation='lighter';glow(c,x,eye,W*.9,H*.32,'#ff2f2a',.18+.4*open);c.globalCompositeOperation='source-over'
  v(.3);calm.draw(c);const rad=wave*wave*W*.5+wave*W*.25
  if(wave>0){c.save();c.beginPath();c.ellipse(x,hz,rad,rad*.9,0,0,TAU);c.clip();hot.draw(c);c.restore()}
  v(.4)
  c.globalCompositeOperation='lighter';if(open>0){c.globalAlpha=open*(.55+.1*sin(t*6));c.drawImage(e.beam,x-U*.07,-H*.1,U*.14,eye+H*.1);c.globalAlpha=1}c.globalCompositeOperation='source-over'
  spire.draw(c)
  // O olho: pálpebra que abre, íris que procura.
  const ex=x+R*.3*sin(t*1.1)*open,ey=eye+R*.12
  c.save();c.beginPath();c.ellipse(x,eye,R*1.12,max(.5,R*1.12*open),0,0,TAU);c.clip();dot(c,x,eye,R*1.2,'#5a0d16');dot(c,ex,ey,R*.86,'#e0241e');for(let i=0;i<20;i++){const a=i*TAU/20+t*.4;line(c,1,i%2?'#ff8a50':'#8a0f16',ex+cos(a)*R*.36,ey+sin(a)*R*.36,ex+cos(a)*R*.82,ey+sin(a)*R*.82)}dot(c,ex,ey,R*.4,'#fff0c8');dot(c,ex,ey,R*.17,'#3a0508',R*.34);c.restore()
  c.globalCompositeOperation='lighter';glow(c,x,eye,U*.5,U*.4,'#ff4030',.9*open);glow(c,x,eye,U*.9,U*.05,'#ff9a70',.8*open)
  for(let i=0;i<9;i++){const y=mix(eye+R*2,hz+H*.03,i/9),k=.5+.5*sin(t*5-i*.9);glow(c,x,y,U*.03,U*.06,'#ff4a34',open*(.25+.7*k))}
  c.globalCompositeOperation='source-over'
  v(.65);ground.draw(c)
  c.globalCompositeOperation='lighter';if(wave>0){const q=rad/W*.75;if(q<2){c.globalAlpha=clamp(1.5-q);c.lineWidth=3+q*12;c.strokeStyle='#ff5a3c';c.beginPath();c.ellipse(x,hz+H*.045,q*W,q*H*.34,0,0,PI);c.stroke();c.globalAlpha=1}
   paths.forEach((p,i)=>{for(let k=0;k<2;k++){const u=(t*.45+i*.23+k*.5)%1*3,s=min(2,floor(u)),f=u-s,px=mix(p[s*2],p[s*2+2],f),py=mix(p[s*2+1],p[s*2+3],f),z=(py-hz)/(H-hz);glow(c,px,py,4+18*z,3+10*z,'#ff6a48',min(1,wave))}})}
  c.globalCompositeOperation='source-over'
  for(const o of list){if(!o)continue;const wake=span(t,o.on,o.on+.25),y=o.y-(e.calm?0:max(0,sin(clamp((t-o.on)*3)*PI))*o.s*.03);v(o.y>hz+H*.14?.95:.75)
   cast(c,o.sh,o.f,o.px,o.y-2,.5,(x-o.px)/W*-.9,.85);o.f.draw(c,o.px,y)
   if(wake>0){c.globalCompositeOperation='lighter';const k=wake*(.85+.15*sin(t*8+o.px));for(const [a,b] of o.eyes){glow(c,o.px+a,y+b,o.s*.2,o.s*.15,o.color,k);glow(c,o.px+a,y+b,o.s*.05,o.s*.035,'#ffe0b0',k);glow(c,o.px+a,y+b,o.s*.42,o.s*.016,'#ff6a50',k*.7)}c.globalCompositeOperation='source-over'}}
  embers(c,x,H*.8,W*1.1,H*.7,t,26,['#ff5a3c','#ff9a60','#a82030'],.12)
 }}
}
// 3 · O Dia do Martelo
function* martelo(e){
 const {W,H,P,U}=e,hz=P?H*.56:H*.58,g=P?H*.7:H*.76,r=dice(71),bx=P?W*.6:W*.53,bh=P?min(H*.39,W*.85):H*.62
 const sky=e.layer(.08,[0,0,W,hz+30],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,0,y0,0,hz,'#101a2a',[.45,'#233649'],[.78,'#5b4a52'],[1,'#d9692f']);c.fillRect(x0,y0,x1-x0,y1-y0)
  clouds(c,r,x0,x1,0,hz*.75,P?34:26,U*.5,['#0e1624','#1a2738','#3a4d60','#56606c'],.32);clouds(c,r,x0,x1,hz*.72,hz,12,U*.45,['#ff8a3a','#8a4a40','#ffb45a'],.16)
  glow(c,bx,hz,W*.7,H*.22,'#ff9a3c',.8)
 },.6);yield
 const city=e.layer(.28,[0,hz-H*.3,W,hz+H*.03],(c,x0,y0,x1,y1)=>{
  for(let q=x0;q<x1;){const w=U*(.09+.1*r()),k=abs(q-bx)/W;tower(c,r,q,hz+H*.03,w,H*(.05+.2*k*(P?1.3:1)+.06*r()),{broken:r()<.75,light:'#8a5648',mid:'#33303e',dark:'#171a26',win:'#ff9a4a',haze:'#a8552f',sun:q<bx?1:-1,lit:.07,cols:6});q+=w*(.85+r()*.5)}
  // Colunas de fumaça.
  for(const q of [.14,.86])for(let i=0;i<16;i++)glow(c,W*q+sin(i*.8)*U*.05+i*2,hz-i*H*.018,U*(.05+i*.008),U*.07,i%2?'#1b212c':'#39333a',.5)
  grit(c,x0,y0,x1-x0,y1-y0,.35)
 });yield
 const wreck={dir:[0,0,0,1],mul:['#5b5260','#232536'],rim:[[.2,-1,'#ff9a4c',.03],[-.9,-.2,'#4f7390',.018]]},junk=[]
 for(const [id,h,x,y,a,f] of [['rolo',.4,.06,.05,-.35,0],['empilhadeira',.42,.93,.055,1.2,1],['regador',.3,P?.26:.3,.05,1.5,0],['guindaste',.5,P?.99:.8,.02,-.5,1]]){const k=figure(e,e.photo(id,h*U),h*U,{...wreck,flip:f});if(k)junk.push([k,x*W,hz+y*H,a]);yield}
 const ground=e.layer(.6,[0,hz-U*.3,W,H],(c,x0,y0,x1,y1)=>{
  const y=hz+H*.02;c.fillStyle=lin(c,0,y,0,y1,'#8a4a34',[.14,'#3e333c'],[.5,'#1c2230'],[1,'#0a0e18']);c.beginPath();c.moveTo(x0,y1);for(let x=x0;x<=x1+10;x+=10)c.lineTo(x,y-r()*3);c.lineTo(x1+10,y1);c.fill()
  // Poças que guardam o clarão.
  for(let i=0;i<26;i++){const k=r(),py=mix(y+6,H,k*k*.8+.05),px=mix(x0,x1,r()),s=U*(.06+.34*k);dot(c,px,py,s,'#0d1420',s*.13);dot(c,px,py+s*.01,s*.94,lin(c,px-s,0,px+s,0,'#33465a',[.5,abs(px-bx)<W*.3?'#f09048':'#5f6f80'],[1,'#26364a']),s*.11)}
  for(const [k,x,yy,a] of junk){c.save();dot(c,x,yy,k.w*.6,'#0009',k.w*.1);c.translate(x,yy-k.h*.12);c.rotate(a);k.draw(c,0,k.h*.42);c.restore()}
  for(let i=0;i<50;i++){const x=mix(x0,x1,r()),yy=mix(y+8,g+H*.05,r()),s=U*(.01+.03*r());c.save();c.translate(x,yy);c.rotate(r()*6);box(c,-s,-s*.4,s*2,s*.8,s*.2,['#3a3a44','#54423c','#2a303c'][i%3]);line(c,.8,'#d08350',-s,-s*.4,s,-s*.4);c.restore()}
  grit(c,x0,y0,x1-x0,y1-y0,.45)
 });yield
 const giant=figure(e,e.photo('guarda',bh),bh,{dir:[0,0,0,1],mul:['#56607a',[.55,'#4a4450'],[1,'#6a4038']],rim:[[.9,-.2,'#ff9440',.014],[-.9,-.3,'#7fa6c4',.01],[0,-1,'#8fb4d0',.008]]}),sg=giant&&shade(giant,'#04060c');yield
 // Gente em contraluz: os mesmos moradores, quase só silhueta.
 const sil={dir:[0,0,0,1],mul:['#5a5468','#2b2936'],rim:[[.9,-.5,'#ffa050',.035],[-.9,-.4,'#56789a',.02]]},arm=(a,x=.13)=>(c,w)=>{c.lineCap='round';const d=sign(a),px=w*.5+d*x,py=.6,qx=px+sin(a)*.24,qy=py-cos(a)*.24;line(c,.1,'#7a6668',px,py,qx,qy);hammer(c,qx,qy,a*.45,.3);dot(c,qx,qy,.06,'#a07a66')}
 const crowd=[],put=(src,h,x,y,o={})=>{const f=figure(e,src,h*U,{...sil,...o});if(f)crowd.push({f,x:x*W,y:y*H,k:crowd.length,big:h>.45})}
 const pull={cloth:'#a8786a',pants:'#5a5a70',skin:'#c09078',hair:'#4a3a4c',back:true}
 const gy=g/H
 if(P){put(folk({...pull,left:-1.3,right:1.7,style:'tufo'}),.3,.07,gy+.005);put(folk({...pull,left:-1.2,right:1.8,style:'chapéu',hat:'#5a4a44'}),.32,.2,gy+.012);put(folk({...pull,left:-1.3,right:1.7,style:'coque'}),.3,.33,gy+.022);yield
  put(e.photo('tonho-costas',.56*U),.5,.87,gy+.05,{room:.32,add:arm(-.8)});yield;put(e.photo('jade-costas',.56*U),.54,.52,gy+.09,{room:.32,add:arm(.75)})
 }else{put(folk({...pull,left:-1.3,right:1.7,style:'tufo'}),.34,.15,gy+.0);put(folk({...pull,left:-1.2,right:1.8,style:'chapéu',hat:'#5a4a44'}),.36,.215,gy+.02);put(folk({...pull,left:-1.3,right:1.7,style:'coque'}),.34,.285,gy+.045);yield
  put(e.photo('tonho-costas',.6*U),.58,.83,gy+.09,{room:.32,add:arm(-.8)});yield;put(e.photo('jade-costas',.6*U),.55,.075,gy+.1,{room:.32,add:arm(.75)});put(folk({...pull,left:.4,right:2.9,hammer:true,style:'trança'}),.44,.7,gy+.07)}
 yield
 const drops=rainTile()
 return {still:3.2,draw(c,t){
  // A queda acelera; as cordas ficam presas aos ombros.
  const fall=.03+.5*pow(clamp(t/5.6),2.6)+.01*sin(t*2.4)*(1-clamp(t/4)),jolt=e.calm?0:sin(t*31)*1.5*pow(clamp(t/5),3),v=e.view(c,mix(-W*.02,W*.03,ease(t/6)),jolt,.02+.06*ease(t/6),bx,hz)
  const bolt=e.calm?0:max(0,1-abs(t-1.9)*3.2)
  v(.08);sky.draw(c);if(bolt>0){c.globalCompositeOperation='lighter';glow(c,W*.24,H*.12,W*.7,H*.3,'#9fc4e8',bolt*.7);c.globalCompositeOperation='source-over'}
  v(.28);city.draw(c);c.globalCompositeOperation='lighter';glow(c,bx,hz,W*.6,H*.13,'#ff7a28',.5+.1*sin(t*5)+.05*sin(t*13));c.globalCompositeOperation='source-over'
  v(.6);ground.draw(c);rain(c,drops,W*1.1,H,t,.6,560,.35)
  v(.7)
  if(giant){const px=bx-giant.w*.22,y=g-H*.012;cast(c,sg,giant,bx,y-3,.35,.3+fall,.8)
   c.save();c.translate(px,y);c.rotate(-fall);giant.draw(c,bx-px,0)
   const [ex,ey]=giant.at(283,208),fl=(1-clamp((t-2.6)/1.6))*(t>2&&sin(t*23)*sin(t*9)>.35?.25:1);c.globalCompositeOperation='lighter';glow(c,ex+bx-px,ey,bh*.1,bh*.06,'#ff5adf',fl);glow(c,ex+bx-px,ey,bh*.2,bh*.012,'#ffb0f0',fl*.7)
   for(let i=0;i<14;i++){const u=(t*1.7+i*.618)%1,q=i*2.4;c.globalAlpha=(1-u)*clamp(t-1);c.fillStyle=i%2?'#ffd27a':'#ff8a3a';c.beginPath();c.arc(bx-px+(i%2?-.16:.14)*giant.w+cos(q)*26*u,-bh*.2+sin(q)*12*u+40*u*u,1.5*(1-u*.5),0,TAU);c.fill()}
   c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1
   // Cordas.
   const rot=(a,b)=>{a+=bx-px;return [px+a*cos(-fall)-b*sin(-fall),y+a*sin(-fall)+b*cos(-fall)]},ends=[[228,178],[92,240],[112,345]]
   c.lineCap='round';for(let i=0;i<3&&i<crowd.length;i++){const m=crowd[i],[a,b]=rot(...giant.at(...ends[i]));cable(c,a,b,m.x+m.f.w*.3,m.y-m.f.h*.47,10-8*clamp(t/2),2.6,'#0b0d14');cable(c,a,b-1,m.x+m.f.w*.3,m.y-m.f.h*.47-1,10-8*clamp(t/2),.9,'#c9814e')}
  }
  // Poeira e respingo junto dos pés.
  for(let i=0;i<9;i++){const u=(t*.5+i*.3)%1;glow(c,bx+(i/8-.5)*bh*.9,g-u*12,U*(.1+.12*u),U*.05,'#a8744e',.3*(1-u))}
  for(const o of crowd){v(o.big?1.1:.8);const s=sin(t*(o.big?2.3:4)+o.k*1.7);dot(c,o.x,o.y,o.f.w*.42,'#0008',o.f.w*.07);o.f.draw(c,o.x,o.y,1,1+.012*s,o.big?.025*s:-.12-.05*s)}
  c.globalCompositeOperation='lighter';for(let i=0;i<20;i++){const u=(t*2.2+i*.618)%1,px=W*((i*.377+floor(t*2.2+i*.618)*.31)%1),py=mix(g,H*.9,(i*.71)%1);c.globalAlpha=(1-u)*.5;c.lineWidth=1;c.strokeStyle='#a8c4dc';c.beginPath();c.ellipse(px,py,9*u,3*u,0,0,TAU);c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='source-over'
  embers(c,bx,hz+H*.03,W*.9,H*.4,t,18,undefined,.2)
  c.setTransform(e.q,0,0,e.q,0,0);rain(c,drops,W,H,t+3,1.25,900,.5);if(bolt>0){c.globalAlpha=bolt*.13;c.fillStyle='#cfe4ff';c.fillRect(0,0,W,H);c.globalAlpha=1}
 }}
}
// 4 · A Oficina da Represa
function* oficina(e){
 const {W,H,P,U}=e,hz=P?H*.55:H*.56,g=P?H*.735:H*.8,fx=W*.5,fy=g+H*.006,r=dice(23),roof=P?H*.2:H*.07,wl=P?-W*.04:W*.2,wr=P?W*1.04:W*.8
 const sky=e.layer(.08,[0,0,W,hz+20],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,0,y0,0,hz,'#0b1a33',[.5,'#173553'],[1,'#3f6a78']);c.fillRect(x0,y0,x1-x0,y1-y0);stars(c,r,x1-x0,0,hz*.8,P?150:170,x0);for(let i=0;i<40;i++){const k=i/40;glow(c,mix(x0,x1,k),hz*.5-k*hz*.5+(r()-.5)*40,U*.16,U*.1,'#7f9fc8',.12)}
  const mx=P?W*.56:W*.1,my=P?H*.055:H*.15;glow(c,mx,my,U*.5,U*.5,'#dfe9d8',.35);dot(c,mx,my,U*.065,'#f5f0d8');dot(c,mx-U*.02,my-U*.012,U*.014,'#d8d2b8');dot(c,mx+U*.022,my+U*.018,U*.01,'#d8d2b8')
  hills(c,r,x0,x1,hz-H*.07,H*.09,y1,'#1d3c50');hills(c,r,x0,x1,hz-H*.03,H*.08,y1,'#142c3c')
  // A represa ao fundo, com água correndo pelas comportas.
  const dx=P?x0:x0,dw=P?0:W*.24;if(dw){c.fillStyle=lin(c,0,hz-H*.19,0,hz,'#5c7c84','#24424c');c.beginPath();c.moveTo(dx,hz-H*.2);c.lineTo(dx+dw,hz-H*.18);c.lineTo(dx+dw*1.06,hz);c.lineTo(dx,hz);c.fill();for(let i=0;i<6;i++){line(c,1,'#1a333c',dx+i*dw/6,hz-H*.19,dx+i*dw/6,hz);glow(c,dx+(i+.5)*dw/6,hz-H*.07,4,H*.08,'#c8e8ec',.5)}}
 },.7);yield
 const paintShop=(c,x0,y0,x1,y1)=>{
  if(jb&&P)jb.draw(c,W*.27,roof-H*.052,1,1,-.05)
  const b=hz+H*.06,w=wr-wl,bay=wl+w*.1,bw=w*.8,bt=roof+H*(P?.085:.13)
  // Parede de tábuas.
  c.fillStyle='#3c2a2e';c.fillRect(wl,roof+H*.02,w,b-roof);for(let x=wl;x<wr;x+=U*.055){c.fillStyle=['#4a3230','#3a2830','#54392f','#43302f'][floor(r()*4)];c.fillRect(x,roof,U*.052,b-roof);for(let k=0;k<3;k++){c.globalAlpha=.3;line(c,.7,'#1e1519',x+r()*U*.05,roof,x+r()*U*.05,b);c.globalAlpha=1}}
  // Vão aberto: luz morna, parede de ferramentas e prateleiras.
  c.save();c.beginPath();c.rect(bay,bt,bw,b-bt);c.clip()
  c.fillStyle=lin(c,0,bt,0,b,'#2a1a1c',[.5,'#5e3722'],[1,'#8a4f26']);c.fillRect(bay,bt,bw,b-bt);for(let x=bay;x<bay+bw;x+=U*.07)line(c,1,'#2a1a1c88',x,bt,x,b)
  glow(c,bay+bw*.5,bt+(b-bt)*.28,bw*.5,(b-bt)*.75,'#ffb45a',.75)
  const ph=(b-bt),hook=(x,y,k)=>{const s=U*.05;c.save();c.translate(x,y);c.lineCap='round';c.strokeStyle='#241619';c.fillStyle='#241619';c.lineWidth=s*.24
   if(k===0){line(c,s*.24,'#2b1a1c',0,0,0,s*1.5);c.beginPath();c.arc(0,s*1.7,s*.34,-.9,PI+.9);c.stroke()}else if(k===1){line(c,s*.2,'#2b1a1c',0,0,0,s*1.7);box(c,-s*.5,-s*.1,s,s*.42,s*.1,'#2b1a1c')}else if(k===2){c.beginPath();c.arc(0,s*.8,s*.6,0,TAU);c.stroke();c.beginPath();c.arc(0,s*.8,s*.35,0,TAU);c.stroke()}else{c.beginPath();c.moveTo(-s*.5,s*.3);c.lineTo(s*.5,0);c.lineTo(s*.5,s*1.1);c.lineTo(-s*.5,s*.8);c.fill();line(c,s*.2,'#2b1a1c',s*.5,s*.5,s*1,s*.5)}c.restore()}
  for(let i=0;i<(P?9:12);i++)hook(bay+bw*(.07+i*(P?.108:.08)),bt+ph*(.16+.04*(i%2)),i%4)
  for(let k=0;k<2;k++){const y=bt+ph*(.44+.2*k);box(c,bay+bw*.03,y,bw*.94,U*.02,2,'#20130f');line(c,1,'#d98a44',bay+bw*.03,y,bay+bw*.97,y)
   for(let x=bay+bw*.05;x<bay+bw*.94;){const s=U*(.035+.04*r()),q=floor(r()*5);if(q===0)box(c,x,y-s*1.5,s,s*1.5,2,'#6a3c24');else if(q===1){box(c,x,y-s*1.2,s*.8,s*1.2,s*.3,'#3c6a62');box(c,x+s*.2,y-s*1.5,s*.4,s*.35,1,'#c98d4e')}else if(q===2){dot(c,x+s*.6,y-s*.6,s*.6,'#57514e');dot(c,x+s*.6,y-s*.6,s*.25,'#20130f')}else if(q===3){box(c,x,y-s,s*1.5,s,2,'#8a5a2a');line(c,1,'#ffc27a',x,y-s,x+s*1.5,y-s)}else{line(c,s*.35,'#4c4a50',x+s*.3,y-s*1.8,x+s*.3,y);dot(c,x+s*.3,y-s*1.8,s*.35,'#8a4a2c')}x+=s*(1.7+r())}}
  // Rádio velho na prateleira, apagado.
  {const y=bt+ph*.44,x=bay+bw*.76,s=U*.11;box(c,x,y-s*.62,s,s*.62,3,'#7c3f28');dot(c,x+s*.3,y-s*.3,s*.19,'#2a1713');box(c,x+s*.56,y-s*.46,s*.34,s*.16,1,'#c9a05a');line(c,1.2,'#b0a090',x+s*.9,y-s*.6,x+s*1.3,y-s*1.4)}
  // Bancada.
  box(c,bay,bt+ph*.86,bw,U*.035,2,'#2a1814');line(c,1.4,'#e8974a',bay,bt+ph*.86,bay+bw,bt+ph*.86);c.fillStyle='#1d1113';c.fillRect(bay,bt+ph*.9,bw,ph*.2)
  c.restore()
  // Batentes, telhado de zinco, placa.
  for(const x of [bay-U*.05,bay+bw]){box(c,x,bt-U*.03,U*.05,b-bt+U*.03,2,lin(c,x,0,x+U*.05,0,'#6a4430','#2c1c1e'));}box(c,bay-U*.06,bt-U*.05,bw+U*.12,U*.055,3,'#5a3a2c');line(c,1.4,'#c9793c',bay,bt+U*.004,bay+bw,bt+U*.004)
  c.fillStyle=lin(c,0,roof-H*.06,0,roof+H*.035,'#5f7480','#26323c');c.beginPath();c.moveTo(wl+w*.06,roof-H*.06);c.lineTo(wr-w*.06,roof-H*.06);c.lineTo(wr+U*.08,roof+H*.03);c.lineTo(wl-U*.08,roof+H*.03);c.fill();for(let i=0;i<=34;i++){const k=i/34;line(c,i%5?1:2,i%5?'#1e2a34a0':'#8a5a40a0',mix(wl+w*.06,wr-w*.06,k),roof-H*.06,mix(wl-U*.08,wr+U*.08,k),roof+H*.03)}line(c,2,'#8fa8b0',wl+w*.06,roof-H*.06,wr-w*.06,roof-H*.06)
  const pw=U*.72,px=(wl+wr)/2-pw/2,py=roof+H*.036;box(c,px,py,pw,U*.115,4,'#2b1b1c');box(c,px+2,py+2,pw-4,U*.115-4,3,'#8c5a34');grit(c,px,py,pw,U*.115,.6);c.fillStyle='#ffe2a8';c.font=`800 ${U*.06}px Brasa,system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText('OFICINA DA REPRESA',(wl+wr)/2,py+U*.06)
  grit(c,x0,y0,x1-x0,y1-y0,.4)
 }
 const dark={dir:[0,0,1,0],mul:['#2c3a52','#4a3a44'],rim:[[.9,-.3,'#ff9a48',.03],[-.5,-.9,'#5f88a8',.016]]},D={...dark,dir:[1,0,0,0],rim:[[-.9,-.3,'#ff9a48',.03],[.5,-.9,'#5f88a8',.016]]}
 const ja=figure(e,e.photo('empilhadeira',U*.5),U*.5,dark);yield;const jb=figure(e,e.photo('aranha',U*.36),U*(P?.2:.36),D);yield
 const shop=e.layer(.45,[wl-U*.1,roof-H*.06-U*.3,wr+U*.1,hz+H*.08],paintShop);yield
 const ground=e.layer(.7,[0,hz-U*.5,W,H],(c,x0,y0,x1,y1)=>{
  const y=hz+H*.05;c.fillStyle=lin(c,0,y,0,y1,'#4a3832',[.4,'#3a2c30'],[1,'#12131e']);c.beginPath();c.moveTo(x0,y1);for(let x=x0;x<=x1+12;x+=12)c.lineTo(x,y+sin(x*.03)*3);c.lineTo(x1+12,y1);c.fill()
  glow(c,fx,fy,W*(P?.75:.42),H*.17,'#ff9a44',.75);glow(c,fx,fy,W*.3,H*.07,'#ffd27a',.6)
  for(let i=0;i<170;i++){const a=r()*TAU,d=pow(r(),.6),x=fx+cos(a)*d*W*.7,yy=fy+sin(a)*d*H*.16;if(yy<y+4)continue;const s=U*(.006+.016*r());dot(c,x,yy+s*.5,s*1.3,'#0006',s*.6);dot(c,x,yy,s,d<.5?'#b9744a':'#4c4048',s*.6)}
  for(const s of [-1,1])for(let k=0;k<6;k++)blades(c,r,fx+s*W*(.3+r()*.25),y+H*(.01+.03*k*r()),U*.12,U*.08,6,['#2e3c34','#54502f','#7a5a30'])
  if(ja){const x=P?W*.12:W*.13;dot(c,x,hz+H*.085,ja.w*.5,'#0009',ja.w*.08);c.save();c.translate(x,hz+H*.08);c.rotate(-.16);ja.draw(c,0,0);c.restore()}
  if(jb&&!P){const x=W*.88;dot(c,x,hz+H*.085,jb.w*.5,'#0009',jb.w*.07);c.save();c.translate(x,hz+H*.085);c.rotate(.12);jb.draw(c,0,4);c.restore()}
  grit(c,x0,y0,x1-x0,y1-y0,.45)
 });yield
 // Luz do fogo pelo lado: Nara à direita, viajante à esquerda.
 const fromR={dir:[0,.3,1,.55],mul:['#35405f',[.5,'#a8705c'],[1,'#ffd0a0']],dodge:['#000000',[.55,'#1c0f06'],[1,'#6e3a14']],rim:[[.95,.1,'#ffb050',.022],[-.6,-.8,'#5f8ab0',.014]]},fromL={...fromR,dir:[1,.3,0,.55],rim:[[-.95,.1,'#ffb050',.022],[.6,-.8,'#5f8ab0',.014]]}
 const nh=U*(P?.82:.9),hh=nh*.76,nara=figure(e,e.photo('nara',nh),nh,{...fromL,flip:true});yield;const kid=figure(e,e.photo('heroi',hh),hh,fromR);yield;const fox=figure(e,e.photo('raposa',U*.42),U*.42,{...fromL,flip:true});yield
 const shN=nara&&shade(nara,'#0a0a16'),shK=kid&&shade(kid,'#0a0a16'),shF=fox&&shade(fox,'#0a0a16')
 const pit=e.layer(.85,[fx-U*.3,fy-U*.2,fx+U*.3,fy+U*.12],c=>{
  // Braseiro feito da casca de um robô.
  dot(c,fx,fy+U*.035,U*.2,'#0009',U*.035);for(const s of [-1,0,1])line(c,U*.022,'#241a20',fx+s*U*.1,fy-U*.03,fx+s*U*.135,fy+U*.035)
  c.beginPath();c.moveTo(fx-U*.16,fy-U*.085);c.quadraticCurveTo(fx-U*.13,fy+U*.03,fx,fy+U*.03);c.quadraticCurveTo(fx+U*.13,fy+U*.03,fx+U*.16,fy-U*.085);c.closePath();c.fillStyle=lin(c,fx-U*.16,0,fx+U*.16,0,'#6a4034',[.3,'#4c3a40'],[.7,'#3c3440'],[1,'#7a4a34']);c.fill();c.save();c.clip();for(let i=0;i<14;i++)dot(c,fx+(r()-.5)*U*.3,fy+(r()-.7)*U*.1,U*.02*r()+2,'#8a4528',U*.012);c.restore()
  dot(c,fx,fy-U*.085,U*.162,'#8a6a5c',U*.03);dot(c,fx,fy-U*.082,U*.145,'#3a140c',U*.024);glow(c,fx,fy-U*.08,U*.15,U*.03,'#ffb04a',1)
  for(let i=0;i<9;i++)dot(c,fx+(i/4-1)*U*.145,fy-U*.06+sqrt01(1-pow(i/4-1,2))*U*.03,U*.007,'#c9a08a')
  for(const [a,b] of [[-.1,.3],[.08,-.35],[0,1.2]]){c.save();c.translate(fx+a*U,fy-U*.09);c.rotate(b);box(c,-U*.09,-U*.014,U*.18,U*.028,U*.012,'#3c2018');line(c,1.4,'#ff9a40',-U*.08,U*.01,U*.08,U*.01);c.restore()}
 });yield
 const near=e.layer(1.35,[0,0,W,H],(c,x0,y0,x1)=>{
  // Varal de lâmpadas e sucata em primeiro plano.
  c.lineCap='round';blades(c,r,x0,H+8,U*.9,U*(P?.36:.26),22,['#0c121c','#141722','#1e1a20']);blades(c,r,x1,H+8,U*.9,U*(P?.34:.26),22,['#0c121c','#141722','#1e1a20'])
  c.save();c.translate(x0+U*.02,H*(P?.93:.98));c.beginPath();for(let i=0;i<20;i++){const a=i*TAU/20,q=U*(i%2?.2:.25);c.lineTo(cos(a)*q,sin(a)*q);c.lineTo(cos(a+.16)*q,sin(a+.16)*q)}c.closePath();c.fillStyle='#10131d';c.fill();c.lineWidth=2;c.strokeStyle='#8a5236';c.stroke();c.restore()
 });const bulbs=[];for(let i=0;i<(P?7:11);i++){const k=(i+.5)/(P?7:11);bulbs.push([W*k,H*(P?.3:.16)+sin(k*PI)*H*.05])}
 const nx=P?W*.81:W*.66,kx=P?W*.19:W*.345,qx=P?W*.66:W*.585
 return {still:3,draw(c,t){
  const fl=.86+.08*sin(t*11)+.06*sin(t*23+1),v=e.view(c,mix(-W*.02,W*.02,t/5.5),mix(H*.008,0,ease(t/5)),.07*ease(t/6.5),fx,g-U*.3)
  v(.08);sky.draw(c);v(.45);shop.draw(c)
  c.globalCompositeOperation='lighter';glow(c,(wl+wr)/2,hz-H*.06,W*.5,H*.2,'#ff9a3a',.22+.08*fl);c.globalCompositeOperation='source-over'
  v(.7);ground.draw(c)
  v(.85);c.save();if(nara)cast(c,shN,nara,nx,g+2,.34,-1.15-.04*sin(t*9),.75);if(kid)cast(c,shK,kid,kx,g+2,.34,1.15+.04*sin(t*8),.75);if(fox)cast(c,shF,fox,qx,g+H*.03,.35,-.9,.7);c.restore()
  for(const [f,x,y] of [[nara,nx,g+H*.004],[kid,kx,g+H*.004]])if(f)dot(c,x,y,f.w*.3,'#0a0810b0',f.w*.06)
  if(kid)kid.draw(c,kx,g+H*.006,1,1+.01*sin(t*1.9));if(nara)nara.draw(c,nx,g+H*.006,1,1+.008*sin(t*1.5+1))
  pit.draw(c);flames(c,fx,fy-U*.085,U*.36*(.95+.05*sin(t*7)),U*.24,t)
  c.globalCompositeOperation='lighter';glow(c,fx,fy-U*.2,U*.85,U*.72,'#ff8a30',.42*fl);glow(c,fx,fy-U*.16,U*.3,U*.3,'#ffe08a',.5*fl);c.globalCompositeOperation='source-over'
  if(fox){dot(c,qx+fox.w*.02,g+H*.034-fox.h*.03,fox.w*.33,'#0a0810b8',fox.h*.05);fox.draw(c,qx,g+H*.034,1,1+.014*sin(t*2.6))}embers(c,fx,fy-U*.2,U*.8,H*(P?.42:.55),t,34)
  v(1.05);c.beginPath();c.moveTo(-40,bulbs[0][1]-H*.03);for(const b of bulbs)c.lineTo(b[0],b[1]-U*.03);c.lineTo(W+40,bulbs[0][1]-H*.03);c.lineWidth=1.6;c.strokeStyle='#0c0f18';c.stroke()
  for(const [i,b] of bulbs.entries()){const s=sin(t*1.2+i)*1.5;box(c,b[0]-2.5+s*.3,b[1]-U*.03,5,6,1,'#1a1c26');c.globalCompositeOperation='lighter';glow(c,b[0]+s,b[1]-U*.005,U*.09,U*.09,'#ffb04a',.75+.15*sin(t*2+i*3));glow(c,b[0]+s,b[1]-U*.005,6,8,'#fff0c0',1);c.globalCompositeOperation='source-over'}
  v(1.35);near.draw(c)
 }}
}
const sqrt01=x=>Math.sqrt(max(0,x))
// 5 · A partida de Nara
function* partida(e){
 const {W,H,P,U}=e,hz=P?H*.52:H*.55,vx=P?W*.44:W*.46,r=dice(58)
 const sky=e.layer(.06,[0,0,W,hz+30],(c,x0,y0,x1,y1)=>{c.fillStyle=lin(c,0,y0,0,hz,'#050c20',[.5,'#0c2340'],[.85,'#1d5560'],[1,'#5f9a8a']);c.fillRect(x0,y0,x1-x0,y1-y0);stars(c,r,x1-x0,0,hz*.95,P?240:260,x0)},.9);yield
 // Cortina da aurora: textura de colunas, deslocada coluna a coluna numa tela pequena.
 const silk=sheet(256,96),k=silk.getContext('2d');for(let x=0;x<256;x++){const a=.35+.3*sin(x*.19)+.25*sin(x*.47+1)+.3*r();k.globalAlpha=clamp(a,.05,1);k.fillStyle=e.silk||(e.silk=lin(k,0,0,0,96,'#7a3fd000',[.35,'#8a4fe060'],[.65,'#2fd0a0a0'],[.88,'#9dffc0'],[1,'#9dffc000']));k.fillRect(x,0,1,96)}
 e.silk=null;const aw=ceil(W/3.2),ah=ceil(hz/3.2),veil=sheet(aw,ah),vc=veil.getContext('2d');yield
 const land=e.layer(.22,[0,hz-H*.16,W,hz+H*.03],(c,x0,y0,x1,y1)=>{
  for(const [y,a,f,g] of [[hz-H*.012,H*.13,'#1d4a5a','#5fb0a0'],[hz+H*.004,H*.07,'#123344','#2f6a70']]){const q=dice(a*10|0);hills(c,q,x0,x1,y,a,y1,lin(c,0,y-a,0,y1,g,[.25,f],[1,f]),9)}
  for(let i=0;i<60;i++){const x=mix(x0,x1,r()),s=U*(.03+.05*r()),y=hz+H*.02;c.fillStyle='#0b2230';for(let j=0;j<3;j++){c.beginPath();c.moveTo(x,y-s*(1.5-j*.3));c.lineTo(x-s*(.16+j*.1),y-s*(.9-j*.34));c.lineTo(x+s*(.16+j*.1),y-s*(.9-j*.34));c.fill()}}
  glow(c,vx,hz,W*.4,H*.035,'#9fe0c0',.5)
 });yield
 const road=y=>{const z=(y-hz)/(H-hz);return [vx+(P?W*.06:W*.04)*z*z-W*.02*sin(z*5)*(1-z)*.6,W*(P?.022+.5*z:.012+.36*z)]}
 const jk={dir:[0,0,0,1],mul:['#3f7480','#15222e'],rim:[[0,-1,'#8ff0c8',.03],[.8,-.5,'#4aa0a0',.018]]},wr=[]
 for(const [id,h,x,y,a,f] of P?[['guindaste',.62,.9,.16,.06,1],['rolo',.34,.1,.2,-.12,0],['guarda',.3,.17,.095,-.3,0]]:[['guindaste',.78,.81,.25,.06,1],['rolo',.42,.13,.34,-.12,0],['guarda',.36,.28,.15,-.3,0],['empilhadeira',.26,.66,.12,.2,1]]){const q=figure(e,e.photo(id,h*U),h*U,{...jk,flip:f});if(q)wr.push([q,x*W,hz+y*H,a]);yield}
 const ground=e.layer(.6,[0,hz-H*(P?.1:.24),W,H],(c,x0,y0,x1,y1)=>{
  const y=hz+H*.012;c.fillStyle=lin(c,0,y,0,y1,'#2c6468',[.14,'#1b4048'],[.5,'#10242f'],[1,'#070d16']);c.beginPath();c.moveTo(x0,y1);for(let x=x0;x<=x1+10;x+=10)c.lineTo(x,y+sin(x*.05)*1.5);c.lineTo(x1+10,y1);c.fill()
  for(let i=0;i<46;i++){const z=r(),yy=mix(y+4,H,z*z);glow(c,mix(x0,x1,r()),yy,U*(.1+.4*z),U*(.02+.06*z),z<.5?'#3f8a80':'#0a1822',.3)}
  // Asfalto molhado, que reflete a aurora.
  c.beginPath();for(let y=hz+3;y<=H+20;y+=8){const [x,w]=road(y);c.lineTo(x-w,y)}for(let y=H+20;y>=hz+3;y-=8){const [x,w]=road(y);c.lineTo(x+w,y)}c.closePath();c.fillStyle=lin(c,0,hz,0,H,'#8fd8bc',[.12,'#4c8484'],[.4,'#263c48'],[1,'#101824']);c.fill()
  c.save();c.clip();for(let i=0;i<150;i++){const z=r(),yy=mix(hz+4,H,z),[x,w]=road(yy);glow(c,x+(r()-.5)*2*w,yy,U*(.02+.12*z),U*(.006+.02*z),r()<.55?'#0e1a24':'#7fd0b4',.28)}
  for(let i=0;i<14;i++){const z=.1+.9*r(),yy=mix(hz,H,z),[x,w]=road(yy);let px=x+(r()-.5)*1.6*w,py=yy;c.beginPath();c.moveTo(px,py);for(let k=0;k<5;k++){px+=(r()-.5)*w*.3;py+=5*z+2;c.lineTo(px,py)}c.lineWidth=.6+z;c.strokeStyle='#0a121a';c.stroke()}c.restore()
  for(let z=.02;z<1;z*=1.42){const a=hz+(H-hz)*z,b=hz+(H-hz)*z*1.19,[x,w]=road(a),[x2,w2]=road(b);c.fillStyle='#e8d28ac0';c.beginPath();c.moveTo(x-w*.03,a);c.lineTo(x+w*.03,a);c.lineTo(x2+w2*.03,b);c.lineTo(x2-w2*.03,b);c.fill()}
  for(const s of [-1,1]){c.beginPath();for(let y=hz+4;y<H;y+=6){const [x,w]=road(y);c.lineTo(x+s*w*.93,y)}c.lineWidth=1.3;c.strokeStyle='#a8d8c890';c.stroke()}
  for(const [q,x,yy,a] of wr){dot(c,x,yy,q.w*.5,'#02060cb0',q.w*.07);c.save();c.translate(x,yy+2);c.rotate(a);q.draw(c,0,0);c.restore();blades(c,r,x,yy+4,q.w,q.h*.28,16,['#16383c','#0e2630','#3f7a68'])}
  // Postes com fio caído.
  c.lineCap='round';let last;for(let k=0;k<5;k++){const z=.045*pow(1.75,k),yy=hz+(H-hz)*z*.9,[x,w]=road(yy),px=x-w*1.5-U*.05*z,ph=U*1.5*z+8,q=max(1,z*9);line(c,q,'#0a1620',px,yy,px+ph*.05,yy-ph);line(c,q*.7,'#0a1620',px-ph*.17,yy-ph*.86,px+ph*.26,yy-ph*.9);line(c,max(.5,q*.2),'#8fe0c0',px+q*.4,yy,px+ph*.05+q*.4,yy-ph);if(last)cable(c,last[0],last[1],px+ph*.24,yy-ph*.9,ph*.13,max(.6,q*.22),'#0a1620');last=[px+ph*.24,yy-ph*.9]}
  grit(c,x0,y0,x1-x0,y1-y0,.4)
 });yield
 const nh=U*(P?.47:.5),nara=figure(e,e.photo('nara-costas',nh),nh,{dir:[0,0,0,1],mul:['#9ad8d0',[.5,'#6a8898'],[1,'#4a5060']],rim:[[-.5,-1,'#a8ffd8',.03],[.9,.1,'#ffb45a',.03]]});yield
 const fh=U*(P?.54:.62),fox=figure(e,e.photo('raposa-costas',fh),fh,{dir:[0,0,0,1],mul:['#a2a29e',[.6,'#646472'],[1,'#353a48']],rim:[[-.5,-.9,'#9dffd0',.024],[-.9,.2,'#ffb060',.012]]}),sh=nara&&shade(nara,'#03080e'),sf=fox&&shade(fox,'#03080e');yield
 const near=e.layer(1.3,[0,0,W,H],(c,x0,y0,x1)=>{blades(c,r,x0+U*.05,H+8,U*.9,U*(P?.52:.36),30,['#050b14','#0a1620','#0f222a']);blades(c,r,x1-U*.1,H+8,U*1,U*(P?.44:.3),34,['#050b14','#0a1620','#0f222a'])})
 const fx=P?W*.77:W*.7,fy=P?H*.775:H*.86
 return {still:2.5,draw(c,t){
  const v=e.view(c,mix(W*.02,-W*.015,t/6),mix(-H*.01,H*.008,ease(t/6)),.06*ease(t/7),vx,hz)
  v(.06);sky.draw(c)
  vc.globalCompositeOperation='source-over';vc.clearRect(0,0,aw,ah);vc.globalCompositeOperation='lighter'
  for(let n=0;n<3;n++){const s=.55+n*.28;for(let x=0;x<aw;x+=2){const u=x/aw,b=ah*(.5+n*.13+.15*sin(u*4.2*s+t*.22+n*2)+.05*sin(u*13+t*.5+n)),h=ah*(.42+.16*sin(u*6+t*.3+n*4)),q=(x*(1+.25*sin(u*3+n))*1.5+t*7*(n%2?1:-1)+n*70+512)%255;vc.globalAlpha=clamp(.5+.42*sin(u*5.5-t*.45+n*2.2),.06,1)*(n===1?.95:.6);vc.drawImage(silk,q|0,0,1,96,x,b-h,2,h)}}
  c.globalCompositeOperation='lighter';c.globalAlpha=.95;c.drawImage(veil,-W*.03,0,W*1.06,hz*1.02);c.globalAlpha=1;c.globalCompositeOperation='source-over'
  v(.22);land.draw(c);v(.6);ground.draw(c)
  c.globalCompositeOperation='lighter';for(let i=0;i<5;i++)glow(c,vx+W*.12*sin(t*.3+i*2.1),hz+H*(.03+.06*i),W*(.08+.05*i),H*.02,'#5fe0b0',.16+.08*sin(t*.6+i*1.7));c.globalCompositeOperation='source-over'
  // Nara se afasta: cada passo balança o corpo e a lanterna.
  if(nara){const w=t*5.2,y=mix(P?hz+H*.125:hz+H*.2,P?hz+H*.095:hz+H*.155,clamp(t/6)),s=mix(1,.84,clamp(t/6)),[x]=road(y),lx=x+nara.w*.36*s+sin(w*.5)*3,ly=y-nh*.3*s
   c.globalCompositeOperation='lighter';glow(c,x+nara.w*.2,y,U*.42*s,U*.1*s,'#ffa04a',.75);c.globalCompositeOperation='source-over'
   cast(c,sh,nara,x,y-1,.7,.35,.75);nara.draw(c,x+sin(w*.5)*1.4,y-abs(sin(w*.5))*nh*.022,s,s,.025*sin(w*.5))
   line(c,1.4,'#1a1410',lx,ly-nh*.07*s,lx,ly);box(c,lx-nh*.03*s,ly,nh*.06*s,nh*.085*s,2,'#ffe9a8');line(c,1.6,'#2a1c14',lx-nh*.036*s,ly,lx+nh*.036*s,ly);line(c,1.6,'#2a1c14',lx-nh*.036*s,ly+nh*.085*s,lx+nh*.036*s,ly+nh*.085*s)
   c.globalCompositeOperation='lighter';glow(c,lx,ly+nh*.04*s,U*.26,U*.26,'#ff9a3a',.7+.06*sin(t*9));glow(c,lx,ly+nh*.04*s,U*.07,U*.07,'#fff0b8',1);c.globalCompositeOperation='source-over'}
  v(1);if(fox){dot(c,fx-fox.w*.12,fy-fh*.025,fox.w*.34,'#02060cc0',fh*.05);cast(c,sf,fox,fx,fy-2,.3,-.25,.8);fox.draw(c,fx,fy,1,1+.012*sin(t*2.2),.012*sin(t*.9))}
  motes(c,0,hz-H*.05,W,H*.35,t,22,'#b8ffd8',1)
  v(1.3);near.draw(c)
 }}
}
// 6 · 03:07
const SEG=[0b1110111,0,0,0b1011011,0,0,0,0b1010010]
function digit(c,x,y,s,n,on,off){
 const m=SEG[n],w=s*.5,k=s*.09;[[0,0,1,0],[0,0,0,1],[1,0,0,1],[0,1,1,0],[0,1,0,1],[1,1,0,1],[0,2,1,0]].forEach(([a,b,h],i)=>{const X=x+a*w,Y=y+b*s/2;c.fillStyle=m>>(6-i)&1?on:off;c.beginPath();if(h){c.moveTo(X+k*.7,Y);c.lineTo(X+k*1.4,Y-k*.7);c.lineTo(X+w-k*1.4,Y-k*.7);c.lineTo(X+w-k*.7,Y);c.lineTo(X+w-k*1.4,Y+k*.7);c.lineTo(X+k*1.4,Y+k*.7)}else{c.moveTo(X,Y+k*.7);c.lineTo(X+k*.7,Y+k*1.4);c.lineTo(X+k*.7,Y+s/2-k*1.4);c.lineTo(X,Y+s/2-k*.7);c.lineTo(X-k*.7,Y+s/2-k*1.4);c.lineTo(X-k*.7,Y+k*1.4)}c.fill()})
}
function* radio(e){
 const {W,H,P,U}=e,ty=P?H*.69:H*.7,r=dice(36),rw=U*(P?.92:1),rh=rw*.56,rx=P?W*.54:W*.52,ry=ty+H*.012,cw=U*.5,ch=cw*.46,cx=P?W*.25:W*.245,cy=ty+H*(P?.065:.1)
 const wx=P?W*.06:W*.07,wy=P?H*.1:H*.05,ww=P?W*.5:W*.25,wh=P?H*.27:H*.45
 const wall=e.layer(.2,[0,0,W,ty+20],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,x0,0,x1,0,'#1a2338',[.5,'#151a2c'],[1,'#0c0e1a']);c.fillRect(x0,y0,x1-x0,y1-y0)
  for(let x=x0;x<x1;x+=U*.13){c.globalAlpha=.5;line(c,1.4,'#090c16',x,y0,x,y1);c.globalAlpha=.25;line(c,1,'#4a5a7a',x+1.6,y0,x+1.6,y1);for(let k=0;k<4;k++){c.globalAlpha=.16;const q=x+r()*U*.12;line(c,1,'#05070e',q,y0,q+3,y1)}}c.globalAlpha=1
  // Janela, céu e cortina.
  box(c,wx-U*.04,wy-U*.04,ww+U*.08,wh+U*.08,3,'#232436');c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();c.fillStyle=lin(c,0,wy,0,wy+wh,'#16325a',[.7,'#3a6a88'],[1,'#6a9a9a']);c.fillRect(wx,wy,ww,wh);stars(c,r,ww,wy,wy+wh*.8,60,wx);const mx=wx+ww*.66,my=wy+wh*.28;glow(c,mx,my,U*.3,U*.3,'#e8f0d8',.6);dot(c,mx,my,U*.055,'#fbf6de');dot(c,mx-U*.016,my+U*.01,U*.012,'#d8d2b4')
  hills(c,r,wx,wx+ww,wy+wh*.82,wh*.14,wy+wh,'#10283a');{const x=wx+ww*.24,y=wy+wh;line(c,3,'#0a1826',x,y,x+2,y-wh*.42);c.save();c.translate(x+2,y-wh*.42);for(let i=0;i<8;i++){c.rotate(TAU/8);c.fillStyle='#0a1826';c.beginPath();c.moveTo(0,0);c.lineTo(U*.07,-U*.014);c.lineTo(U*.07,U*.014);c.fill()}c.restore()}c.restore()
  for(const a of [.5]){box(c,wx+ww*a-3,wy,6,wh,0,'#20212f');line(c,1.2,'#7f9fb8',wx+ww*a-3,wy,wx+ww*a-3,wy+wh)}box(c,wx,wy+wh*.5-3,ww,6,0,'#20212f');line(c,1.2,'#7f9fb8',wx,wy+wh*.5-3,wx+ww,wy+wh*.5-3);box(c,wx-U*.07,wy+wh+U*.03,ww+U*.14,U*.035,2,'#2c2c3e');line(c,1.2,'#8fb0c0',wx-U*.07,wy+wh+U*.03,wx+ww+U*.07,wy+wh+U*.03)
  for(const s of [-1,1])for(let i=0;i<7;i++){const x=s<0?wx-U*.05+i*U*.022:wx+ww+U*.05-i*U*.022;c.beginPath();c.moveTo(x-U*.02,wy-U*.07);c.quadraticCurveTo(x+s*-U*.01,wy+wh*.5,x+s*U*.03,wy+wh*1.12);c.lineTo(x+s*U*.03+U*.03,wy+wh*1.12);c.quadraticCurveTo(x+U*.02,wy+wh*.5,x+U*.02,wy-U*.07);c.fillStyle=i%2?'#3a2436':'#54304070';c.fill()}line(c,3,'#3a3040',wx-U*.12,wy-U*.07,wx+ww+U*.12,wy-U*.07)
  // Mapa da rota 07 e o desenho do braço, feitos por Nara.
  const px=P?W*.68:W*.7,py=P?H*.13:H*.06,pw=P?W*.27:W*.15,ph=P?H*.15:H*.28;c.save();c.translate(px,py);c.rotate(.025);box(c,3,4,pw,ph,1,'#0008');box(c,0,0,pw,ph,1,'#8a8272');c.clip();for(let i=0;i<9;i++){c.globalAlpha=.3;c.beginPath();c.ellipse(pw*.3,ph*.4,pw*(.1+i*.08),ph*(.06+i*.06),.4,0,TAU);c.lineWidth=.8;c.strokeStyle='#4a4a3c';c.stroke()}c.globalAlpha=1;c.beginPath();c.moveTo(pw*.94,ph*.7);c.bezierCurveTo(pw*.7,ph*.45,pw*.5,ph*.85,pw*.08,ph*.3);c.lineWidth=2.4;c.strokeStyle='#a8362c';c.stroke();dot(c,pw*.08,ph*.3,4,'#a8362c');c.fillStyle='#3a3026';c.font=`800 ${U*.05}px Brasa,system-ui`;c.fillText('ROTA 07',pw*.5,ph*.3);c.restore();dot(c,px+pw/2,py+4,3,'#c9503c')
  glow(c,mix(wx,wx+ww,.5),wy+wh*.5,ww,wh*.9,'#7fb0d0',.16);grit(c,x0,y0,x1-x0,y1-y0,.35)
 });yield
 const desk=e.layer(.6,[0,ty-U*.02,W,H],(c,x0,y0,x1,y1)=>{
  c.fillStyle=lin(c,0,ty,0,y1,'#3c3038',[.12,'#2a2029'],[1,'#0b0a12']);c.fillRect(x0,ty,x1-x0,y1-ty);for(let i=0;i<60;i++){const y=ty+pow(r(),1.4)*(y1-ty);c.globalAlpha=.35;c.beginPath();c.moveTo(x0,y);c.bezierCurveTo(W*.3,y+(r()-.5)*9,W*.7,y+(r()-.5)*9,x1,y);c.lineWidth=.6+r();c.strokeStyle=i%3?'#120c12':'#5c4648';c.stroke()}c.globalAlpha=1;line(c,1.6,'#7f8fa8',x0,ty+.8,x1,ty+.8)
  // Recado, caneca e ferramentas.
  const nx=P?W*.53:W*.74,ny=P?H*.775:cy;c.save();c.translate(nx,ny);c.transform(1,0,-.35,.5,0,0);c.rotate(-.12);box(c,-U*.13+3,-U*.15+5,U*.28,U*.3,1,'#0008');box(c,-U*.13,-U*.15,U*.28,U*.3,1,'#a89f88');c.strokeStyle='#3a3440';c.lineWidth=1.6;for(let i=0;i<5;i++){c.beginPath();for(let k=0;k<=12;k++)c.lineTo(-U*.1+k*U*.0165*(i===4?.5:1),-U*.1+i*U*.05+sin(k*2.3+i)*2.4);c.stroke()}c.restore()
  grit(c,x0,y0,x1-x0,y1-y0,.45)
 });yield
 const body=(lit)=>(c)=>{
  const x=rx-rw/2,y=ry-rh,w=rw,h=rh;c.lineCap='round'
  dot(c,rx,ry+2,w*.56,'#000a',h*.07);line(c,U*.014,lit?'#b0885a':'#4c5468',x+w*.86,y+h*.05,x+w*1.06,y-h*.95);dot(c,x+w*1.06,y-h*.95,U*.014,lit?'#ffcf8a':'#8a98b0');line(c,U*.024,lit?'#8a6844':'#3c4356',x+w*.86,y+h*.05,x+w*.9,y-h*.15)
  for(const s of [.12,.82])box(c,x+w*s,ry-3,w*.06,7,2,'#0c0a10')
  c.beginPath();c.moveTo(x+w*.25,y+4);c.quadraticCurveTo(x+w*.27,y-h*.16,x+w*.38,y-h*.16);c.lineTo(x+w*.62,y-h*.16);c.quadraticCurveTo(x+w*.73,y-h*.16,x+w*.75,y+4);c.lineWidth=U*.026;c.strokeStyle=lit?'#4a2c24':'#20222e';c.stroke()
  box(c,x,y,w,h,h*.16,lit?lin(c,x,0,x+w,0,'#5a2c22',[.5,'#a0522c'],[.8,'#8a4428'],[1,'#3a1c1c']):lin(c,x,y,x+w,y+h,'#4a4050',[.4,'#33242e'],[1,'#150f18']))
  c.save();c.clip();for(let i=0;i<40;i++){c.globalAlpha=.3;const q=y+r()*h;c.beginPath();c.moveTo(x,q);c.bezierCurveTo(x+w*.3,q+(r()-.5)*12,x+w*.7,q+(r()-.5)*12,x+w,q);c.lineWidth=1;c.strokeStyle=i%2?'#1c0e10':lit?'#d98a4c':'#5c5468';c.stroke()}c.globalAlpha=1;c.fillStyle=lin(c,0,y,0,y+h,'#ffffff2c',[.08,'#ffffff08'],[.85,'#0000'],[1,'#0009']);c.fillRect(x,y,w,h);c.restore()
  // Grade do alto-falante.
  const gx=x+w*.06,gy=y+h*.14,gw=w*.42,gh=h*.72;box(c,gx,gy,gw,gh,h*.1,'#0e0b10');c.save();c.clip();dot(c,gx+gw/2,gy+gh/2,gh*.44,lit?'#3c2420':'#1a1820');dot(c,gx+gw/2,gy+gh/2,gh*.18,lit?'#6a3c28':'#282430');for(let i=0;i<13;i++){const q=gy+gh*(i+.5)/13;line(c,gh*.03,lit?'#c9a06a':'#565a6a',gx,q,gx+gw,q);line(c,gh*.012,lit?'#5c3a24':'#1a1a24',gx,q+gh*.022,gx+gw,q+gh*.022)}c.restore();rr(c,gx,gy,gw,gh,h*.1);c.lineWidth=2.4;c.strokeStyle=lit?'#d9a866':'#626a80';c.stroke()
  // Mostrador.
  const dx=x+w*.53,dy=y+h*.15,dw=w*.41,dh=h*.34;box(c,dx,dy,dw,dh,5,lit?lin(c,0,dy,0,dy+dh,'#ffcf70','#ff9a34'):'#14151e');c.fillStyle=c.strokeStyle=lit?'#5a230c':'#3c4254';for(let i=0;i<=24;i++){const q=dx+dw*(.05+.9*i/24);line(c,1,c.strokeStyle,q,dy+dh*.5,q,dy+dh*(i%4?.64:.76))}c.font=`700 ${h*.075}px Brasa,system-ui`;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<5;i++)c.fillText(54+i*26,dx+dw*(.11+.78*i/4),dy+dh*.3);rr(c,dx,dy,dw,dh,5);c.lineWidth=2.6;c.strokeStyle=lit?'#ffe0a0':'#626a80';c.stroke();c.fillStyle='#ffffff18';c.beginPath();c.moveTo(dx+dw*.1,dy);c.lineTo(dx+dw*.3,dy);c.lineTo(dx+dw*.18,dy+dh);c.lineTo(dx,dy+dh);c.fill()
  for(const [i,s] of [[.6,.12],[.86,.12]]){const q=x+w*i,k=y+h*.72,R=h*s;dot(c,q+2,k+3,R*1.1,'#0008');dot(c,q,k,R,lit?'#3a2420':'#20212c');for(let j=0;j<16;j++)line(c,1.4,lit?'#c98a50':'#555c70',q+cos(j*TAU/16)*R*.8,k+sin(j*TAU/16)*R*.8,q+cos(j*TAU/16)*R,k+sin(j*TAU/16)*R);dot(c,q,k,R*.68,lit?'#6a3c28':'#30323f');line(c,2.4,lit?'#ffe0a0':'#8a92a8',q,k,q+cos(i*9)*R*.6,k-abs(sin(i*9))*R*.6)}
  for(let i=0;i<3;i++)box(c,x+w*(.69+i*.035),y+h*.68,w*.022,h*.1,2,lit?'#e0c090':'#4a5064')
  for(const [a,b] of [[.03,.07],[.97,.07],[.03,.93],[.97,.93]])dot(c,x+w*a,y+h*b,2.2,lit?'#e0b070':'#6a7288')
  // Fita adesiva de conserto.
  c.save();c.translate(x+w*.5,y+h*.95);c.rotate(-.06);box(c,-w*.07,-h*.05,w*.14,h*.09,1,lit?'#c9bfa0':'#565868');c.restore()
  grit(c,x-4,y-4,w+8,h+8,.35)
 },area=[rx-rw*.62,ry-rh*2.05,rx+rw*.62,ry+14]
 const off=e.layer(.75,area,body(false));yield;const on=e.layer(.75,area,body(true));yield
 const clock=e.layer(.95,[cx-cw*.6,cy-ch*1.25,cx+cw*.6,cy+16],c=>{
  const x=cx-cw/2,y=cy-ch;dot(c,cx,cy+2,cw*.56,'#000b',ch*.14);for(const s of [.1,.8])box(c,x+cw*s,cy-3,cw*.1,7,2,'#08080c')
  box(c,x,y,cw,ch,ch*.2,lin(c,0,y,0,cy,'#5a6478',[.1,'#343a4a'],[1,'#14161f']));box(c,x+cw*.055,y+ch*.14,cw*.89,ch*.68,ch*.08,'#0a0507');rr(c,x+cw*.055,y+ch*.14,cw*.89,ch*.68,ch*.08);c.lineWidth=1.4;c.strokeStyle='#6a7288';c.stroke();box(c,cx-cw*.14,y-ch*.09,cw*.28,ch*.11,3,'#4a5266');line(c,1,'#a8b8cc',cx-cw*.12,y-ch*.08,cx+cw*.12,y-ch*.08);grit(c,x,y-9,cw,ch+12,.3)
 });yield
 const face=e.layer(.95,[cx-cw*.5,cy-ch,cx+cw*.5,cy],c=>{
  const s=ch*.42,w=s*.5,y=cy-ch*.73,st=cx-w*2.95;for(const [i,n] of [[0,0],[1,3],[2,0],[3,7]])digit(c,st+i*w*1.5+(i>1?w*.62:0)+w*.1,y,s,n,'#ff4a30','#2a0a0a');for(const k of [.3,.7])dot(c,cx-w*.05,y+s*k,s*.06,'#ff4a30')
 });yield
 const fh=U*(P?.5:.52),amber={dir:[1,0,0,0],mul:['#2c2a3c',[.5,'#4a3434'],[1,'#a86a44']],rim:[[P?-.6:-.9,-.7,'#ffb050',.026]]}
 const raw=e.photo('raposa-costas',fh),foxOn=figure(e,raw,fh,amber);yield;const foxOff=figure(e,raw,fh,{dir:[0,0,0,1],mul:['#34425c','#12141f'],rim:[[-.5,-.9,'#6f94b8',.018]]}),fx=P?W*.76:W*.845,fy=P?H*.835:H*.92
 return {still:3.4,end:1,draw(c,t){
  // O rádio acorda aos tropeços e fica.
  const wake=e.calm?1:t<1?0:t<1.12?.7:t<1.3?.12:t<1.42?.85:t<1.7?.35:span(t,1.7,2.1)*.6+.4,hum=wake*(.9+.1*sin(t*19)*sin(t*7)),buzz=wake*(e.calm?0:sin(t*70)*.5)
  const v=e.view(c,mix(W*.02,0,ease(t/5)),0,.02+.16*pow(clamp(t/6),1.6),mix(W*.5,rx+rw*.2,.8),ry-rh*.5)
  v(.2);wall.draw(c);c.globalCompositeOperation='lighter';c.save();c.translate(wx+ww*.5,wy+wh*.4);c.rotate(P?.98:.8);c.globalAlpha=.2;c.drawImage(e.moon,0,-ww*.42,H*(P?.75:1.1),ww*.84);c.restore();glow(c,rx,ry-rh*.6,W*.75,H*.34,'#ff9a3c',.42*hum);c.globalCompositeOperation='source-over'
  v(.6);desk.draw(c);c.globalCompositeOperation='lighter';glow(c,rx+rw*.15,ry+H*.05,rw*.85,H*.09,'#ffa044',.5*hum);glow(c,cx,cy+8,cw*.7,ch*.4,'#ff3a24',.4);c.globalCompositeOperation='source-over'
  // Ondas de som saindo do alto-falante.
  v(.75);if(wake>.3){c.globalCompositeOperation='lighter';c.lineWidth=2;c.strokeStyle='#ffc070';for(let i=0;i<4;i++){const u=(t*.55+i/4)%1;c.globalAlpha=(1-u)*(1-u)*.5*wake;c.beginPath();c.ellipse(rx-rw*.23,ry-rh*.5,rw*(.3+.75*u),rh*(.42+1.35*u),0,PI*1.02,TAU*.99);c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  c.save();c.translate(buzz,0);off.draw(c);c.globalAlpha=clamp(hum);on.draw(c);c.globalAlpha=1
  const dx=rx+rw*.03,dy=ry-rh*.85,dw=rw*.41,dh=rh*.34,n=dx+dw*(.5+.42*(e.calm?-.4:sin(t*1.7)*.6*(1-span(t,2.6,3.6))-.42*span(t,2.6,3.6)));c.fillStyle=wake>.3?'#c81e14':'#5a3038';c.fillRect(n-1.2,dy+3,2.4,dh-6)
  c.globalCompositeOperation='lighter';glow(c,dx+dw/2,dy+dh/2,dw*.95,dh*1.7,'#ffae4a',.62*hum);c.restore();c.globalCompositeOperation='source-over'
  v(.95);clock.draw(c);c.globalAlpha=e.calm?1:.86+.14*sin(t*6.28);face.draw(c);c.globalAlpha=1;c.globalCompositeOperation='lighter';glow(c,cx,cy-ch*.52,cw*.62,ch*.7,'#ff2a18',.5);c.globalCompositeOperation='source-over'
  v(1.2);if(foxOff){const up=span(t,1.1,1.6),s=.95+.05*up+.008*sin(t*2.4);dot(c,fx-foxOff.w*.1,fy-fh*.02,foxOff.w*.38,'#05060cb0',fh*.05);foxOff.draw(c,fx,fy,1,s);c.globalAlpha=clamp(hum);foxOn.draw(c,fx,fy,1,s);c.globalAlpha=1}
  c.globalCompositeOperation='lighter';motes(c,0,H*.2,W,H*.5,t,26,wake>.3?'#ffcf90':'#9fb8d8',1);c.globalCompositeOperation='source-over'
 }}
}
// Cartão de passagem: estrada ao amanhecer, duas silhuetas andando para oeste (esquerda).
function walker(c,h,w,t){
 c.save();c.scale(h,h);c.lineCap=c.lineJoin='round';const s=sin(w),b=-abs(cos(w))*.018;c.translate(0,b)
 const leg=(k,o)=>{const a=k*.55;line(c,.1,c.fillStyle,o,-.24,o-sin(a)*.13,-.13,o-sin(a)*.2+max(0,-k)*.06,-.03-max(0,-k*cos(w))*.05);c.beginPath();c.ellipse(o-sin(a)*.2+max(0,-k)*.06-.03,-.025-b-max(0,-k*cos(w))*.05,.075,.042,0,0,TAU);c.fill()}
 leg(s,.01);leg(-s,-.01);c.beginPath();c.ellipse(0,-.34,.135,.17,0,0,TAU);c.fill();rr(c,.06,-.48,.17,.25,.07);c.fill();line(c,.016,c.fillStyle,.16,-.46,.2,-.72)
 line(c,.07,c.fillStyle,-.02,-.42,-.02-s*.1,-.3,-.07-s*.12,-.24)
 c.beginPath();c.ellipse(-.02,-.72,.255,.235,0,0,TAU);c.fill();for(const [x,y,a] of [[.02,-.95,.3],[.1,-.93,.7],[-.07,-.95,-.1]]){c.beginPath();c.ellipse(x,y,.055,.08,a,0,TAU);c.fill()}c.beginPath();c.ellipse(-.265,-.68,.03,.035,0,0,TAU);c.fill()
 const o=c.fillStyle;c.fillStyle=c.scarf||o;c.beginPath();c.ellipse(-.01,-.49,.15,.05,0,0,TAU);c.fill();for(const k of [0,.05]){c.beginPath();c.moveTo(.1,-.51+k);c.bezierCurveTo(.25,-.55+k+.03*sin(t*5),.33,-.44+k+.04*sin(t*5+1+k*9),.5,-.5+k+.05*sin(t*5+2));c.bezierCurveTo(.36,-.4+k+.04*sin(t*5+1),.25,-.47+k,.1,-.46+k);c.fill()}c.fillStyle=o;c.restore()
}
function pup(c,h,w,t){
 c.save();c.scale(h,h);c.lineCap='round';for(const [x,k] of [[-.2,0],[-.12,PI],[.2,PI*.6],[.28,PI*1.6]])line(c,.085,c.fillStyle,x,-.3,x-sin(w+k)*.09,-.02-max(0,cos(w+k))*.05)
 c.translate(0,-abs(sin(w))*.02);c.beginPath();c.ellipse(.04,-.38,.3,.15,-.05,0,TAU);c.fill();c.beginPath();c.ellipse(-.27,-.62,.235,.2,0,0,TAU);c.fill();c.beginPath();c.moveTo(-.44,-.62);c.quadraticCurveTo(-.56,-.56,-.57,-.52);c.quadraticCurveTo(-.48,-.45,-.34,-.47);c.fill()
 for(const x of [-.34,-.16]){c.beginPath();c.moveTo(x-.07,-.74);c.lineTo(x+.03,-1);c.lineTo(x+.1,-.72);c.fill()}
 const a=.12*sin(t*3);c.beginPath();c.moveTo(.28,-.4);c.bezierCurveTo(.5,-.34+a,.55,-.6+a,.78,-.62+a*1.6);c.bezierCurveTo(.74,-.36+a*1.5,.52,-.2+a,.26,-.3);c.fill();c.restore()
}
function* aurora(e){
 const {W,H,P,U,M}=e,g=P?H*.72:H*.77,hz=P?H*.61:H*.6,sx=W*.76,r=dice(83)
 const sky=e.layer(.05,[0,0,W,hz+40],(c,x0,y0,x1,y1)=>{c.fillStyle=lin(c,0,y0,0,hz,'#22365c',[.4,'#6a5a80'],[.7,'#e58a6c'],[.9,'#ffc77a'],[1,'#fff0b8']);c.fillRect(x0,y0,x1-x0,y1-y0);stars(c,r,x1-x0,0,hz*.4,50,x0);clouds(c,r,x0,x1,hz*.25,hz*.85,P?20:16,U*.5,['#ffb08a','#a86a84','#ffd9a0','#6a5a80'],.14);for(const k of [1.2,.6,.3])glow(c,sx,hz-H*.02,U*k,U*k,'#fff0b0',.8);dot(c,sx,hz-H*.015,U*.11,'#fffbe0')},.7);yield
 const strip=(d,y0,y1,fn)=>e.layer(d,[0,y0,W*2,y1],fn)
 const far=strip(.1,hz-max(H*.16,U*.45),hz+30,(c,x0,y0,x1,y1)=>{hills(c,r,x0,x1,hz-H*.01,H*.12,y1,lin(c,0,hz-H*.12,0,hz+20,'#8a6a8a','#f0a878'));for(let i=0;i<4;i++){const x=W*(.25+i*.5);c.fillStyle='#9a6a80';c.beginPath();c.moveTo(x-U*.05,hz);c.lineTo(x-U*.02,hz-U*.3);c.lineTo(x+U*.02,hz-U*.3);c.lineTo(x+U*.05,hz);c.fill();box(c,x-U*.05,hz-U*.4,U*.1,U*.12,4,'#9a6a80')}});yield
 const mid=strip(.3,hz-max(H*.16,U*.55),g+10,(c,x0,y0,x1,y1)=>{hills(c,r,x0,x1,hz+H*.02,H*.05,y1,lin(c,0,hz-H*.03,0,y1,'#8a5260','#5a3a50'));c.lineCap='round';for(let i=0;i<7;i++){const x=W*(.1+i*.3),y=hz+H*.02,h=U*.5;line(c,3.4,'#4a2c40',x,y,x+4,y-h);line(c,2.4,'#4a2c40',x-h*.18,y-h*.85,x+h*.2,y-h*.88);if(i)cable(c,x-W*.3+h*.2,y-h*.88,x-h*.18,y-h*.85,h*.12,1,'#4a2c40')}
  for(let i=0;i<5;i++){const x=W*(.24+i*.42),y=hz+H*.045,s=U*.16;c.save();c.translate(x,y);c.rotate((r()-.5)*.5);box(c,-s,-s*.7,s*2,s*.9,s*.2,'#4a2a3c');box(c,-s*.5,-s*1.3,s,s*.7,s*.15,'#4a2a3c');for(const k of [-.6,.5])dot(c,k*s,s*.15,s*.34,'#3a2034');line(c,1.6,'#ffb07a',-s*.4,-s*1.3,s*.5,-s*1.3);c.restore()}});yield
 const road=strip(1,g-H*.03,H,(c,x0,y0,x1,y1)=>{c.fillStyle=lin(c,0,g-H*.02,0,y1,'#8a5250',[.1,'#4c3044'],[1,'#150f22']);c.beginPath();c.moveTo(x0,y1);for(let x=x0;x<=x1+14;x+=14)c.lineTo(x,g-H*.016+sin(x/W*TAU)*1.5);c.lineTo(x1+14,y1);c.fill();box(c,x0,g-H*.004,x1-x0,H*.05,0,lin(c,0,g,0,g+H*.045,'#7a5258','#3a2a3c'));line(c,1.6,'#ffd090',x0,g-H*.004,x1,g-H*.004);for(let x=0;x<W*2.2;x+=W/4)box(c,x-W*.1,g+H*.02,W*.11,3,1,'#f0c880a0')
  for(let i=0;i<60;i++){const x=mix(x0,x1,r());blades(c,r,x,g+H*(.055+.01*r()),U*.1,U*(.06+.08*r()),4,['#2a1a30','#3c2438','#6a3c40'])}grit(c,x0,y0,x1-x0,y1-y0,.4)});yield
 const near=strip(1.2,H*.62,H,(c,x0,y0,x1)=>{
  const z=P?1.75:1,B=H+M;c.fillStyle=lin(c,0,H*(P?.8:.9),0,H,'#1a102400','#120a1c');c.fillRect(x0,H*.78,x1-x0,B)
  // Capim alto em duas alturas e hastes com sementes acesas pelo sol.
  for(const [n,h,col] of [[.13,.3,['#3a2238','#4a2c40','#5a3444']],[.17,.24,['#120c1e','#1c1228','#2a1a30']]])for(let x=x0;x<x1;x+=U*n){const k=r();blades(c,r,x+k*U*.1,B,U*.3,U*z*(h*.55+h*k*k)+M,7,col)}
  for(let i=0;i<9;i++){const x=mix(x0,x1,(i+r()*.7)/9),h=U*z*(.26+.16*r())+M,q=P?1.4:1;c.lineCap='round';line(c,2*q,'#2a1a30',x,B,x+h*.08,B-h);for(let k=0;k<9;k++)dot(c,x+h*.08*(1-k*.04)+(k%2?3:-3)*q,B-h*(1-k*.035),2.4*q,k%2?'#ffb27a':'#b0604e',4.4*q,k%2?.5:-.5)}
 });yield
 // Repete a faixa larga de 2W deslizando para a direita: quem anda vai para a esquerda.
 const roll=(c,l,d)=>{const x=d%W;c.save();c.translate(x-W,0);l.draw(c);c.restore()}
 const big=U*(P?.62:.56)
 return {still:2,end:1,draw(c,t){
  const v=e.view(c,0,0,.05*ease(t/5),W*.5,g),m=e.calm?1:t,w=m*5.4,px=P?W*.44:W*.46,fx=px-big*.72
  v(.05);sky.draw(c);c.globalCompositeOperation='lighter';c.save();c.translate(sx,hz-H*.015);c.rotate(PI+.1);for(let i=0;i<6;i++){c.globalAlpha=.1+.04*sin(m*.8+i*2);c.rotate(.22);c.drawImage(e.shaft,0,-U*.14,H*.8,U*.28)}c.restore();c.globalCompositeOperation='source-over'
  roll(c,far,m*4+W*.3);roll(c,mid,m*14+W*.2);c.globalCompositeOperation='lighter';glow(c,sx,hz,W*.7,H*.16,'#ffb060',.5);c.globalCompositeOperation='source-over'
  roll(c,road,m*46)
  const y=g+H*.018;for(const [f,x,h,k] of [[walker,px,big,w],[pup,fx,big*.52,w*1.5]]){
   c.save();c.translate(x,y);c.transform(1,0,1.9,-.16,0,0);c.globalAlpha=.4;c.fillStyle=c.strokeStyle='#160c1e';c.scarf=null;f(c,h,k,m);c.restore()
   for(const [dx,dy,col,sc] of [[2.2,-1.6,'#ffc27a','#ff9a6a'],[0,0,'#2a1a30','#8a2430']]){c.save();c.translate(x+dx,y+dy);c.fillStyle=col;c.scarf=sc;f(c,h,k,m);c.restore()}}
  motes(c,0,H*.3,W,H*.4,m,26,'#ffe6b0');roll(c,near,m*72)
 }}
}

// ---------- palco ----------
const CSS=`.abertura{position:fixed;inset:0;z-index:20;background:#05070d;overflow:hidden;color:#fff6e2;font:600 18px Brasa,system-ui;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;transition:opacity .5s}
.abertura canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.abertura .pe{position:absolute;left:0;right:0;bottom:0;padding:90px 26px max(30px,calc(env(safe-area-inset-bottom) + 16px));display:flex;flex-direction:column;align-items:center;gap:18px;background:linear-gradient(#05070d00,#05070db8 46%,#05070df0);pointer-events:none}
.abertura p{margin:0;min-height:3.9em;max-width:19em;display:flex;align-items:center;justify-content:center;text-align:center;font-size:clamp(19px,5.4vw,25px);line-height:1.3;letter-spacing:.2px;text-shadow:0 2px 0 #05070d,0 0 14px #05070d}
.abertura p b{display:block;font-weight:inherit;text-wrap:balance}
.abertura p span{opacity:0;transform:translateY(7px);display:inline-block;animation:abre .5s forwards}
@keyframes abre{to{opacity:1;transform:none}}
.abertura ol{display:flex;gap:7px;margin:0;padding:0;list-style:none}
.abertura li{width:24px;height:3px;border-radius:2px;background:#fff6e238;overflow:hidden}.abertura li i{display:block;height:100%;background:#ffc45c;transform-origin:0 0;transform:scaleX(0)}
.abertura button{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));min-width:88px;height:44px;padding:0 16px;border-radius:12px;border:1px solid #fff6e270;background:#0b1420c0;color:#fff6e2;font:700 15px Brasa,system-ui;box-shadow:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;pointer-events:auto}
.abertura button:focus-visible{outline:3px solid #ffc45c;outline-offset:2px}
.abertura .titulo{position:absolute;left:0;right:0;top:17%;padding:0 24px;text-align:center;text-wrap:balance;pointer-events:none;text-shadow:0 2px 0 #1a1530,0 0 22px #1a1530a0}
.abertura .titulo b{display:block;font:800 clamp(30px,8.6vw,54px)/1.08 Brasa,system-ui;animation:abre 1s .25s both;transform:translateY(10px);opacity:0}
.abertura .titulo em{display:block;margin-top:12px;font:600 clamp(16px,4.3vw,21px)/1.35 Brasa,system-ui;color:#ffe3b0;animation:abre 1s .8s both;transform:translateY(10px);opacity:0}
@media(max-height:500px){.abertura .pe{padding:56px 24px max(13px,env(safe-area-inset-bottom));gap:9px}.abertura p{font-size:18px;min-height:2.6em;max-width:36em}.abertura .titulo{top:10%}.abertura .titulo b{font-size:38px}.abertura .titulo em{font-size:17px;margin-top:6px}}
@media(prefers-reduced-motion:reduce){.abertura p span,.abertura .titulo b,.abertura .titulo em{animation-duration:.01s;animation-delay:0s}}`
const FADE=.95
function stage({host,photo,onEnd,list,captions,title,text,skip}){
 let root,cv,c,raf=0,active=false,i=0,t=0,last=0,env,plates=[],work,prev,mask,mix0=9,done=0,shown=-1,dirty,rest,timer,P,L=[]
 const raws=new Map(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
 // Cada modelo é pedido uma única vez e serve a todos os quadros; o guarda aparece bem grande no terceiro.
 function shot(id){
  if(raws.has(id))return raws.get(id)
  const s=id==='guarda'&&env.q>1?1.5:1;let v=null;try{v=photo?.(id,520*s,640*s)||null;if(!v?.width)v=null}catch(x){console.warn('abertura: retrato',id,x)}
  // Sem o retrato, a cena segue sem a figura.
  raws.set(id,v);return v
 }
 function setup(){
  const W=root.clientWidth||innerWidth,H=root.clientHeight||innerHeight,q=min(devicePixelRatio||1,2,Math.sqrt(1.7e6/(W*H))),portrait=H>W
  cv.width=round(W*q);cv.height=round(H*q);c=cv.getContext('2d');prev=null;mix0=9;mask=sheet(cv.width,cv.height)
  const U=portrait?min(W*.64,H*.36):min(H*.58,W*.3),M=W*.07+16
  env={W,H,q,P:portrait,U,M,calm,photo:shot,
   // Camada pintada uma vez. area em px de tela; as bordas ganham folga para o movimento.
   layer(d,[x0,y0,x1,y1],fn,res=1){
    const a=x0<=0?x0-M:x0,b=x1>=W?x1+M:x1,y=y0<=0?-M:y0,z=y1>=H?y1+M:y1,k=q*res,v=sheet((b-a)*k,(z-y)*k),g=v.getContext('2d');g.scale(k,k);g.translate(-a,-y);fn(g,a,y,b,z)
    const w=v.width/k,h=v.height/k;return {draw(c){c.drawImage(v,a,y,w,h)}}
   },
   // Câmera: devolve uma função que põe o canvas na profundidade pedida.
   view(c,px,py,z,fx,fy){if(calm)px=py=0;return d=>{const s=1+z*d;c.setTransform(q*s,0,0,q*s,q*(fx*(1-s)+px*d),q*(fy*(1-s)+py*d))}}}
  const ray=(w,h,col)=>{const v=sheet(w,h),g=v.getContext('2d');for(let y=0;y<h;y++){const u=1-abs(y/h*2-1);g.globalAlpha=u*u*(3-2*u);g.fillStyle=lin(g,0,0,w,0,col,col.slice(0,7)+'00');g.beginPath();g.rect(0,y,w,1);g.fill()}return v}
  env.shaft=ray(160,40,'#fff0b0');env.moon=ray(160,48,'#b8d8f0');const b=sheet(32,128),g=b.getContext('2d');for(let x=0;x<32;x++){g.globalAlpha=pow(1-abs(x/15.5-1),2);g.fillStyle=lin(g,0,0,0,128,'#ff2a2000','#ff7a60');g.fillRect(x,0,1,128)}env.beam=b
  env.train=lin(c,0,-U*.03,0,U*.025,'#fff6da','#d98a58')
  // Vinheta única por cima de tudo.
  const v=sheet(W/4,H/4),k=v.getContext('2d'),s=k.createRadialGradient(v.width/2,v.height*.45,min(v.width,v.height)*.3,v.width/2,v.height*.5,hypot(v.width,v.height)*.56);s.addColorStop(0,'#05070d00');s.addColorStop(.7,'#05070d30');s.addColorStop(1,'#05070dc0');k.fillStyle=s;k.fillRect(0,0,v.width,v.height);env.edge=v
  plates=[];work=null
 }
 // Avança a pintura do quadro n; full termina na hora.
 function paint(n,full){
  if(n>=list.length||plates[n])return true
  if(!work||work.n!==n)work={n,it:list[n](env)}
  do{const s=work.it.next();if(s.done){plates[n]=s.value;work=null;return true}}while(full)
  return false
 }
 function caption(){
  if(!P||shown===i)return
  shown=i;const b=document.createElement('b');P.setAttribute('aria-label',captions[i]);captions[i].split(' ').forEach((w,k)=>{const s=document.createElement('span');s.textContent=w;s.ariaHidden='true';s.style.animationDelay=(calm?0:.25+k*.055)+'s';b.append(s,' ')});P.replaceChildren(b)
 }
 function go(n){
  if(n>=list.length){finish();return}
  if(t>.05){prev=prev||sheet(cv.width,cv.height);const k=prev.getContext('2d');k.globalCompositeOperation='copy';k.drawImage(cv,0,0);mix0=0}
  plates[i]=null;i=n;t=0;dirty=true;caption()
 }
 function finish(){if(!done){done=.0001;root.classList.add('fim')}}
 function end(){
  const r=root;halt();root=null;r.style.pointerEvents='none';r.style.opacity=0;const id=setTimeout(()=>r.remove(),calm?0:520);rest={r,id};onEnd?.()
 }
 // Passagens: cada corte tem um motivo da própria história.
 function blend(k){
  const W=cv.width,H=cv.height,o=ease(k);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1
  const kind=calm?'':['','glitch','flash','burn','wipe','tube'][i]
  if(kind==='glitch'){c.globalAlpha=1-o*o;for(let j=0;j<18;j++){const y=floor(j*H/18),h=floor((j+1)*H/18)-y,s=sin(j*91+floor(k*14)*37);c.drawImage(prev,0,y,W,h,s*s*s*W*.5*o,y,W,h)}c.globalAlpha=(1-o)*.3*o*2;c.fillStyle='#ff2a20';c.fillRect(0,0,W,H)}
  else if(kind==='flash'){c.globalAlpha=clamp(1-k*2.2);c.drawImage(prev,0,0);c.globalAlpha=.75*max(0,1-abs(k-.3)*2.6);c.fillStyle='#cfe2f4';c.fillRect(0,0,W,H)}
  else if(kind==='burn'||kind==='wipe'){
   const g=mask.getContext('2d');g.globalCompositeOperation='copy';g.globalAlpha=1;g.drawImage(prev,0,0);g.globalCompositeOperation='destination-out'
   if(kind==='burn'){const x=W*.5,y=H*.68,R=hypot(W,H)*1.35*k*k+H*.1*k;for(let n=0;n<3;n++)glow(g,x+sin(n*2+k*5)*R*.1,y+cos(n*2)*R*.08,R,R,'#000000');g.globalAlpha=o;g.fillRect(0,0,W,H);g.globalAlpha=1;c.drawImage(mask,0,0);c.globalCompositeOperation='lighter';glow(c,x,y,R*.9,R*.9,'#ff7a20',.9*(1-o))}
   else{const x=mix(W*1.5,-W*.5,o);g.fillStyle=env.sweep||(env.sweep=lin(g,0,0,W*.5,0,'#0000','#000'));g.save();g.translate(x-W*.25,0);g.fillRect(0,0,W*2.5,H);g.restore();c.drawImage(mask,0,0)}
  }else if(kind==='tube'){const a=clamp(k/.42),b=clamp((k-.42)/.3);c.globalAlpha=1-span(k,.6,1);c.fillStyle='#05070d';c.fillRect(0,0,W,H);c.globalAlpha=1;const h=max(H*.006,H*(1-ease(a))),w=W*(1-ease(b));if(b<1){c.drawImage(prev,(W-w)/2,(H-h)/2,w,h);c.globalAlpha=ease(a)*(1-b);c.fillStyle='#e8fff4';c.fillRect((W-w)/2,(H-h)/2,w,h)}}
  else{c.globalAlpha=1-o;c.drawImage(prev,0,0)}
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 function frame(now){
  if(!active)return
  raf=requestAnimationFrame(frame)
  try{tick(now)}catch(x){console.error('abertura',x);if(active)end()}
 }
 function tick(now){
  if(now-last<10.5)return
  const dt=min(.1,(now-last)/1000);last=now
  if(!plates[i]&&!paint(i,i>0||t>0))return
  const plate=plates[i],dur=(captions?.[i]||'').length>60?6.2:title?4.6:5.2
  t+=dt;mix0+=dt
  // O próximo quadro é pintado aos pedaços enquanto este está na tela.
  if(t>.9&&!done)paint(i+1)
  if(!calm||dirty||mix0<FADE+.1||done||t<1){c.globalAlpha=1;c.globalCompositeOperation='source-over';plate.draw(c,calm?plate.still:t);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(env.edge,0,0,cv.width,cv.height)
   if(prev&&mix0<FADE)blend(mix0/FADE);dirty=false
   let dim=i===0&&mix0>8?1-span(t,0,calm?.3:.9):0;if(done)dim=max(dim,clamp(done/.4));if(dim>0){c.globalAlpha=dim;c.fillStyle='#05070d';c.fillRect(0,0,cv.width,cv.height);c.globalAlpha=1}}
  L.forEach((b,n)=>{const k=n<i?1:n>i?0:clamp(t/dur);if(b.k!==k){b.k=k;b.style.transform=`scaleX(${k.toFixed(3)})`}})
  if(done){done+=dt;if(done>.45)end();return}
  if(t>dur)go(i+1)
 }
 const next=()=>{if(active&&!done&&t>.35)go(i+1)}
 const swallow=x=>{x.stopPropagation()}
 // Captura as teclas para o jogo por baixo não reagir.
 function key(x){
  if(x.ctrlKey||x.metaKey||x.altKey||/^(F\d+|Tab|Shift)$/.test(x.key))return
  x.stopImmediatePropagation()
  if(x.type==='keyup')return
  const btn=document.activeElement===root?.querySelector('button')
  if(x.key==='Escape'){x.preventDefault();if(t>.05||!plates[i])finish();return}
  if(btn&&(x.key==='Enter'||x.key===' '))return
  x.preventDefault();if(!x.repeat)next()
 }
 function resize(){clearTimeout(timer);timer=setTimeout(()=>{if(active){const n=t;setup();paint(i,true);t=n;dirty=true}},140)}
 function halt(){active=false;cancelAnimationFrame(raf);clearTimeout(timer);removeEventListener('keydown',key,true);removeEventListener('keyup',key,true);removeEventListener('resize',resize);plates=[];work=prev=mask=null;raws.clear()}
 function stop(){if(rest){clearTimeout(rest.id);rest.r.remove();rest=null}if(!root)return;halt();root.remove();root=null}
 function play(){
  stop();if(!document.getElementById('abertura-css')){const s=document.createElement('style');s.id='abertura-css';s.textContent=CSS;document.head.append(s)}
  root=document.createElement('div');root.className='abertura';root.setAttribute('role','dialog');root.setAttribute('aria-label',title||'Abertura');cv=document.createElement('canvas');root.append(cv)
  L=[];P=null
  if(captions){const d=document.createElement('div');d.className='pe';P=document.createElement('p');P.setAttribute('role','status');const o=document.createElement('ol');o.ariaHidden='true';for(const _ of captions){const a=document.createElement('li'),b=document.createElement('i');a.append(b);o.append(a);L.push(b)}d.append(P,o);root.append(d)}
  if(title){const d=document.createElement('div'),b=document.createElement('b');d.className='titulo';b.textContent=title;d.append(b);if(text){const m=document.createElement('em');m.textContent=text;d.append(m)}root.append(d)}
  if(skip){const b=document.createElement('button');b.type='button';b.textContent='Pular';b.onclick=x=>{x.stopPropagation();if(active)finish()};root.append(b)}
  // O avanço usa click: com pointerdown o toque final cairia num botão do jogo.
  root.addEventListener('click',next);for(const n of ['pointerdown','pointerup','pointermove','touchstart','wheel'])root.addEventListener(n,swallow,{passive:true})
  ;(host||document.body).append(root);addEventListener('keydown',key,true);addEventListener('keyup',key,true);addEventListener('resize',resize)
  active=true;i=0;t=0;done=0;shown=-1;mix0=9;setup();caption();last=performance.now();raf=requestAnimationFrame(frame)
 }
 return {play,stop,get active(){return active},get scene(){return i}}
}
export const CAPTIONS=['Houve um tempo em que as máquinas faziam tudo por nós.','Até a noite em que uma delas decidiu por todas.','Quebramos todas. Chamamos de Dia do Martelo.','Cresci entre carcaças, com a Nara e uma raposa teimosa.','Há três semanas, minha irmã ouviu um chiado no rádio e foi embora para o oeste.','Hoje o rádio falou de novo.']
export function opening({host,photo,onEnd}={}){return stage({host,photo,onEnd,list:[cidade,vale,martelo,oficina,partida,radio],captions:CAPTIONS,skip:true})}
// Começa sozinho; stop() tira da tela sem chamar onEnd.
export function card({host,title='Onze noites depois',text='',onEnd}={}){const s=stage({host,onEnd,list:[aurora],title,text});s.play();return s}

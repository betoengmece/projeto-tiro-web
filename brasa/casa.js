// Oficina da Represa (prólogo "03:07"): planta, colisão, chão, noite e objetos. Sem dependência de 3D.
const {sin,cos,min,max,abs,floor,ceil,hypot,PI}=Math
export const HOME={x0:300,x1:352,z0:-20,z1:20}
export const inHome=x=>x>200
// Etapa: 0 no escuro, 1 lanterna, 2 luz ligada, 3 quintal (a porta destranca), 4 portão.
export const home={step:0,gate:false}

// Casa: x 332,5..350,5 e z -6,5..6,5. Oficina a oeste; a leste, quarto (norte) e cozinha (sul).
const A={x0:332.5,xm:341.5,x1:350.5,z0:-6.5,zm:0,z1:6.5},DOOR={x:332.5,z:2.5},FENCE=17
export const H_START={x:343.9,z:-3.4},LAMP={x:346.9,z:3.7},POWER={x:334.3,z:-6.1},HRADIO={x:340.15,z:-5.75},LEVER={x:305,z:-4.9},H_GATE={x:302.3,z:0,half:1.75}
// Pontos seguros, do leste para o oeste. O primeiro é dentro da porta do quintal.
export const CHECK=[{x:334,z:2.5},{x:330.4,z:2.5},{x:326.6,z:.75},{x:319,z:.05},{x:312.2,z:1.55},{x:305.1,z:-3.4}]
// Esconderijos: atrás da sucata, marcados no chão com uma estrela de giz das brincadeiras de infância.
export const hideSpots=[
 {x:326.6,z:.75,r:1.15},{x:319,z:.05,r:1.2},{x:312.2,z:1.55,r:1.15},{x:319.2,z:-4.1,r:1.1},
 {x:322.2,z:4.7,r:1.05},{x:306.9,z:3.3,r:1.05},{x:327.4,z:-9.9,r:1.05},{x:316.9,z:-13.5,r:1.05},
 {x:320.6,z:14.5,r:1.1},{x:310.6,z:14.1,r:1.1},{x:327.2,z:9.7,r:1.1}
]

// ---------------------------------------------------------------- objetos
// Medidas das imagens feitas por picture(): largura, pé da imagem à frente do centro, desvio lateral.
const SIZE={paredeLisa:[3.032,.195,0],paredeJanela:[3.032,.193,0],paredeAltura:[3.032,.195,0],paredeMapa:[3.032,.186,0],paredeFrente:[3.042,.418,0],paredeLado:[.539,1.025,0],divisoria:[2.385,.107,0],divisoriaLado:[.322,.909,0],pilar:[.583,.293,0],porta:[.496,1.485,0],portaAberta:[2.426,.173,0],batente:[.475,.122,0],camaNara:[1.747,1.644,0],cama:[1.93,1.644,.084],criado:[.952,.267,0],cesto:[1.557,.535,0],mesa:[2.628,.602,0],mesaVazia:[2.628,.6,0],cadeira:[.87,.406,0],cadeira2:[.933,.444,0],fogao:[1.667,.425,0],pia:[2.305,.355,0],caixas:[1.438,.518,-.025],bancada:[3.477,.611,0],banco:[.599,.235,0],quadro:[2.039,.152,.179],quadroLigado:[1.915,.152,.111],radio:[1.826,.317,0],radioLigado:[1.826,.317,0],armario:[1.752,.641,.145],cabide:[1.096,.574,.056],motor:[1.597,.66,.076],cerca:[3.477,.354,0],cercaLado:[1.134,1.687,.023],portaoN:[2.357,.388,-.743],portaoS:[2.477,1.765,-.81],portaoNAberto:[3.163,.38,-1.144],portaoSAberto:[3.163,.389,-1.144],alavanca:[1.732,.438,-.277],alavancaPuxada:[2.247,.439,-.022],monteRobos:[3.225,1.29,.026],monteCasa:[3.645,1.122,.193],montePneus:[3.373,1.108,.093],tambores:[1.919,.657,0],gigante:[3.096,1.797,.015],carro:[3.984,1.15,-.021],toca:[3.302,1.098,0],barco:[3.72,.676,0],varal:[4.225,.602,0],agua:[2.897,1.1,0],moinho:[2.918,1.175,.17],poste:[1.158,.272,.285],posteAceso:[1.158,.272,.285]}
// Do centro do objeto para o ponto em que sprite() (k=0) desenha a imagem: o pé cai no lugar certo.
function put(art,x,z,m=false){const [w,f,d]=SIZE[art];return {x:x+(m?-d:d),z:z+f-.052/.72*w,w,art,m,r:0}}
const POSTS=[[330.9,-1.3],[312.1,-8.1],[304.7,5.6],[316.6,15.6]]
const items=[],solids=[]
// Sólido: núcleo retangular (meias medidas a, b) com cantos arredondados de raio q.
const solid=(x,z,a,b,q=0)=>solids.push({x,z,a,b,q})
const add=(art,x,z,a,b,q=0,m=false)=>{items.push(put(art,x,z,m));if(a!==undefined)solid(x,z,a,b,q)}
{
 // Casca da casa. Norte alto, o resto cortado baixo.
 ;['paredeLisa','paredeMapa','paredeLisa','paredeAltura','paredeJanela','paredeJanela'].forEach((n,i)=>add(n,334+i*3,A.z0-.15))
 for(let i=0;i<6;i++)add('paredeFrente',334+i*3,A.z1+.15)
 for(const z of [-5.5,-3.6,-1.7,.1,4.95,5.6])add('paredeLado',A.x0,z)
 for(const z of [-5.5,-3.5,-1.5,.5,2.5,4.5,5.6])add('paredeLado',A.x1,z)
 for(const z of [-5.35,-3.5,-1.65,.1,5,5.5])add('divisoriaLado',A.xm,z)
 for(const x of [349.3,347,345.35])add('divisoria',x,A.zm)
 for(const x of [A.x0,A.xm,A.x1])add('pilar',x,A.z0)
 for(const z of [1.14,3.86])add('batente',DOOR.x,z)
 for(const z of [1.2,3.95])add('batente',A.xm,z)
 add('batente',344.1,A.zm);add('porta',DOOR.x,DOOR.z)
 solid(341.5,A.z0-.15,9.3,.25);solid(341.5,A.z1+.15,9.3,.25);solid(A.x1,0,.22,6.7)
 solid(A.x0,-2.72,.22,3.95);solid(A.x0,5.2,.22,1.45);solid(A.xm,-2.65,.14,3.95);solid(A.xm,5.2,.14,1.4);solid(347.3,A.zm,3.3,.12)
 // Quarto
 add('cabide',342.55,-5.75,.3,.25,.1);add('cama',345.5,-4.55,.76,1.55);add('criado',347.15,-5.9,.42,.33);add('camaNara',348.9,-4.55,.76,1.55);add('cesto',348.6,-1.25,.45,.3,.1)
 // Cozinha
 add('pia',347.15,.72,1.08,.42);add('fogao',349.3,.75,.76,.5);add('mesa',347,3.85,1.2,.5,.1);add('cadeira',345.15,3.95,.2,.2,.12);add('cadeira2',348.85,4.35,.2,.2,.12);add('caixas',349.45,5.75,.6,.3)
 // Oficina
 add('quadro',POWER.x,A.z0+.18,.62,.12);add('bancada',337.45,-5.65,1.62,.6);add('radio',HRADIO.x,-5.95,.84,.38);add('banco',337.2,-4.25,.1,.1,.15)
 add('armario',340.35,-.1,.66,.38);add('motor',336.9,.9,.5,.35,.1);add('caixas',333.75,5.5,.6,.3,0,true)
 // Cerca do quintal
 for(let x=303.9,i=0;x<333;x+=3.3,i++){add('cerca',x,-FENCE,undefined,0,0,i%2>0);add('cerca',x,FENCE,undefined,0,0,i%2<1)}
 for(const z of [-15.4,-12.4,-9.4,-6.4,-4.1])add('cercaLado',H_GATE.x,z)
 for(const z of [4.1,6.4,9.4,12.4,15.4])add('cercaLado',H_GATE.x,z)
 for(const z of [-15.4,-12.4,-9.4,-8])add('cercaLado',A.x0,z)
 for(const z of [8.3,10,12.8,15.4])add('cercaLado',A.x0,z)
 solid(317.3,-FENCE,16,.3);solid(317.3,FENCE,16,.3)
 for(const s of [-1,1]){solid(H_GATE.x,s*9.7,.35,7.4);solid(A.x0,s*12,.35,5.4);solid(H_GATE.x,s*2.15,.3,.3)}
 // O portão fecha em V para fora: a folha do pilar norte desce e a do pilar sul sobe.
 add('portaoS',H_GATE.x,-2.15);add('portaoN',H_GATE.x,2.15);add('alavanca',LEVER.x,LEVER.z,.5,.36)
 // Sucata: corredor do meio (mais curto), beirada norte e beirada sul.
 add('monteCasa',326.5,-1.15,1.15,.35,.45);add('toca',319,0);solid(317.95,-.55,.25,.15);solid(320.15,-.65,.06,.06)
 add('barco',312.2,-.1,1.5,.45,.15);add('gigante',319.2,-6.2,.6,.6,.45);add('monteRobos',319.9,4.3,.8,.3,.45);add('montePneus',309.3,3.2,.95,.3,.45)
 add('carro',327.2,7.75,1.75,.65,.1);add('tambores',325.6,-9.9,.4,.2,.35);add('montePneus',316.9,-15,.95,.1,.45,true);add('tambores',320.6,12.9,.4,.2,.35,true);add('varal',310.6,12.9)
 solid(308.6,12.9,.1,.1);solid(312.6,12.9,.1,.1);solid(309.5,12.95,.65,.05)
 add('cerca',328.6,-5.1,1.6,.1);add('cerca',308.2,-1.95,1.5,.1,0,true);add('cerca',326.1,12.9,1.6,.1);add('cerca',306,8.9,1.6,.1,0,true)
 add('cercaLado',308.5,-5.3,.16,1.5);add('cercaLado',325,-13.7,.16,1.5);add('cercaLado',324.9,5.6,.16,1.4);add('cercaLado',324.4,14.7,.16,1.5)
 add('cerca',312.4,5,1.6,.1,0,true);add('cerca',311.6,-13,1.6,.1);add('tambores',323.7,3.7,.4,.2,.35,true);add('tambores',314.9,-1.3,.4,.2,.35);add('motor',327,-7.2,.5,.35,.1);add('caixas',329.8,-7,.55,.3);add('tambores',319.9,-15.1,.4,.2,.35)
 add('agua',329.3,-13.2,.9,.75,.25);add('moinho',305.6,-13.8,.6,.45,.25);add('monteRobos',305.6,12.6,.8,.3,.45,true);add('tambores',330.7,14.4,.4,.2,.35);add('monteCasa',313.6,-15.9);solid(313.6,-15.9,1.1,.3,.4)
 for(const [x,z] of POSTS)add('poste',x,z,.1,.1,.12)
}
// Mato e árvores do próprio jogo (sem art: usa o desenho k do cenário). Fora da cerca, só moldura.
{
 let s=7331;const rnd=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<20;i++)rnd()
 const wild=(k,x,z,w)=>items.push({k,x,z,w,m:rnd()<.5,r:0})
 for(let x=289;x<364;x+=3.1)for(let z=-38;z<41;z+=3.3){
  const a=x+rnd()*2.4,b=z+rnd()*2.4,k=rnd()<.55?2:5,q=rnd()
  const south=b>19.5+(k===2?2.2:1.4)&&b>20.5,north=b<-19,east=a>353.5&&abs(b)<=21,west=a<298.5&&abs(b)>4.5
  const yard=a>335&&a<352&&(b>12.6||b<-10.5)&&abs(b)<21
  if(south||north||east||west)wild(k,a,b,3.6+q*1.8)
  else if(yard&&q<.5)wild(k,a,b,k===2?3.2:3)
  if(q<.4&&(south||north||east||west||yard))wild(4,a+1.2,b+.8,1.2+rnd())
 }
 for(const [x,z,w] of [[303.6,-15.8,1.3],[308.6,-16.1,1.1],[323.3,-15.9,1.4],[331.2,-8.3,1.2],[331.4,8.6,1.3],[324.2,15.9,1.3],[303.7,10.6,1.2],[314.2,16,1.1],[328.6,-3.9,.9],[307.2,-3,.8],[331.3,-15.6,1.2],[335.2,8.2,1.4],[339.6,8.4,1.1],[345.1,8.3,1.5],[349.2,8.5,1.2]])wild(4,x,z,w)
}
export const homeLayout=()=>items.map(o=>({...o}))
// Trocas conforme portão, luz e home.step. x,z apontam o objeto do layout; w,nx,nz são a medida e o lugar novos.
export function swap(open,lit){
 const out=[],to=(from,art,x,z,x2=x,z2=z)=>{const a=put(from,x,z),b=put(art,x2,z2);out.push({x:a.x,z:a.z,art,w:b.w,nx:b.x,nz:b.z})}
 to('mesa',home.step>0?'mesaVazia':'mesa',347,3.85)
 to('quadro',lit?'quadroLigado':'quadro',POWER.x,A.z0+.18);to('radio',lit?'radioLigado':'radio',HRADIO.x,-5.95)
 for(const [x,z] of POSTS)to('poste',lit?'posteAceso':'poste',x,z)
 if(home.step>2)to('porta','portaAberta',DOOR.x,DOOR.z,DOOR.x+1.3,1.15);else to('porta','porta',DOOR.x,DOOR.z)
 to('portaoS',open?'portaoSAberto':'portaoS',H_GATE.x,-2.15);to('portaoN',open?'portaoNAberto':'portaoN',H_GATE.x,2.15)
 to('alavanca',open?'alavancaPuxada':'alavanca',LEVER.x,LEVER.z)
 return out
}

// ---------------------------------------------------------------- colisão
const shut={x:301.2,z:0,a:1.2,b:2.2,q:0},leaves=[-1,1].map(s=>({x:300.9,z:s*2.15,a:1.5,b:.14,q:0})),door={x:DOOR.x,z:DOOR.z,a:.22,b:1.4,q:0},leaf={x:DOOR.x+1.3,z:1.15,a:1.2,b:.06,q:0}
function push(p,o,size){
 const x=p.x-o.x,z=p.z-o.z,cx=max(-o.a,min(o.a,x)),cz=max(-o.b,min(o.b,z)),dx=x-cx,dz=z-cz,d=hypot(dx,dz),r=o.q+size
 if(d>=r)return
 if(d>0){p.x=o.x+cx+dx/d*r;p.z=o.z+cz+dz/d*r}
 else if(o.a-abs(x)<o.b-abs(z))p.x=o.x+(x<0?-1:1)*(o.a+r)
 else p.z=o.z+(z<0?-1:1)*(o.b+r)
}
// Empurra p para fora das paredes, móveis, sucata, porta trancada (home.step<3) e portão.
export function blockHome(p,size=.45){
 for(let n=0;n<2;n++){
  for(const o of solids)if(abs(p.x-o.x)<o.a+o.q+size&&abs(p.z-o.z)<o.b+o.q+size)push(p,o,size)
  if(home.gate)for(const o of leaves)push(p,o,size);else push(p,shut,size)
  push(p,home.step>2?leaf:door,size)
 }
}

// ---------------------------------------------------------------- chão
const hash=(a,b=0,c=0)=>{let n=(a*374761393+b*668265263+c*2147483647)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
const tint=(r,g,b,k)=>`rgb(${r*k|0},${g*k|0},${b*k|0})`
const wob=(a,s=0)=>.34*sin(a*1.3+s)+.22*sin(a*2.9+s*2)+.12*sin(a*6.1+s*3)
// Poças, manchas e trilhas em coordenadas do mundo: atravessam a emenda dos ladrilhos.
const puddles=[[328.4,5,1.4,.7],[315.3,9.8,.9,.5],[307.6,-6.2,1.3,.7],[329.2,11.3,1.2,.6],[317.3,-10.6,1.1,.55]]
const trail=[[332.5,2.5],[329.5,2.3],[326.2,1.7],[322.8,.9],[319.5,1.3],[315.2,.2],[313.8,1.9],[309,.5],[305.5,.1],[302,0],[296,.2],[286,-.3]]
const loop=[[329.5,2.3],[324.4,-3.2],[324.1,-8],[323.3,-11.4],[319,-11.9],[311,-12.4],[305.6,-9.6],[303.9,-5],[304.4,-1],[305.5,.1]],loop2=[[329.5,2.3],[330.3,6.5],[330,11],[324.6,11.3],[319,11.2],[313.8,10.6],[307,11],[304.2,6.2],[304.4,2],[305.5,.1]]
export function homeFloor(c,i,j,n,h){
 const u=n/12,v=h/12,X=x=>(x-i*12)*u,Y=z=>(z-j*12)*v,wx=i*12,wz=j*12
 const sees=(x0,x1,z0,z1)=>x1>wx-1&&x0<wx+13&&z1>wz-1&&z0<wz+13
 const path=(pts,w,color)=>{c.strokeStyle=color;c.lineWidth=w*u;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let k=1;k<pts.length-1;k++)c.quadraticCurveTo(X(pts[k][0]),Y(pts[k][1]),X((pts[k][0]+pts[k+1][0])/2),Y((pts[k][1]+pts[k+1][1])/2));const e=pts[pts.length-1];c.lineTo(X(e[0]),Y(e[1]));c.stroke()}
 const soft=(x,z,r,color,a)=>{const g=c.createRadialGradient(0,0,0,0,0,r*u);g.addColorStop(0,`rgba(${color},${a})`);g.addColorStop(.6,`rgba(${color},${a*.55})`);g.addColorStop(1,`rgba(${color},0)`);c.save();c.translate(X(x),Y(z));c.scale(1,.72);c.fillStyle=g;c.beginPath();c.arc(0,0,r*u,0,7);c.fill();c.restore()}
 const blade=(x,z,k,s=1)=>{for(let m=0;m<7;m++){const q=hash(k,m,9);c.strokeStyle=['#5f7a3c','#7f9748','#8d8a4c'][m%3];c.lineWidth=2.2;c.beginPath();c.moveTo(X(x)+(m-3)*3*s,Y(z));c.quadraticCurveTo(X(x)+(m-3)*3.4*s,Y(z)-8*s,X(x)+((m-3)*5+q*6-3)*s,Y(z)-(9+q*12)*s);c.stroke()}}
 // A beirada da grama é irregular; a terra entra por baixo da cerca e segue para oeste como estrada.
 c.save();c.beginPath()
 const zt=x=>x<301?-2.6:-FENCE-.5,zb=x=>x<301?2.6:FENCE+.5
 if(sees(301,334,-FENCE-1.5,FENCE+1.5)){
  c.moveTo(X(301.6),Y(zt(302)));for(let x=301.6;x<=333.4;x+=.3)c.lineTo(X(x),Y(zt(x)+wob(x)));for(let z=-17.3;z<=17.3;z+=.3)c.lineTo(X(333.2+wob(z,1)*min(1,(17.4-abs(z))/2)),Y(z))
  for(let x=333.2;x>=301.6;x-=.3)c.lineTo(X(x),Y(zb(x)+wob(x,2)));for(let z=17.3;z>=-17.3;z-=.3)c.lineTo(X(301.7+wob(z,3)*min(1,(17.4-abs(z))/2)),Y(z));c.closePath()
 }
 if(wx<304){c.moveTo(X(284),Y(-2.5));for(let x=284;x<=303;x+=.3)c.lineTo(X(x),Y(-2.5+wob(x,4)));for(let x=303;x>=284;x-=.3)c.lineTo(X(x),Y(2.5+wob(x,5)));c.closePath()}
 // Jardim de barro batido em volta da casa.
 if(wx>320){c.moveTo(X(332),Y(-7.6));for(let x=332;x<=351.6;x+=.3)c.lineTo(X(x),Y(-7.5+wob(x,6)*.7));for(let z=-7.5;z<=7.9;z+=.3)c.lineTo(X(351.6+wob(z,7)*.7*min(1,(8-abs(z))/1.5)),Y(z));for(let x=351.6;x>=332;x-=.3)c.lineTo(X(x),Y(7.9+wob(x,8)*.7));c.closePath()}
 c.lineWidth=16;c.strokeStyle='rgba(66,52,36,.4)';c.stroke();c.lineWidth=7;c.strokeStyle='rgba(52,38,26,.55)';c.stroke()
 c.fillStyle='#86694b';c.fill();c.clip()
 // Terra: manchas largas, trilhas pisadas, pedrinhas e parafusos.
 for(let a=-1;a<8;a++)for(let b=-1;b<8;b++){
  const gx=floor(wx/2)+a,gz=floor(wz/2)+b,q=hash(gx,gz),x=(gx+hash(gx,gz,1))*2,z=(gz+hash(gx,gz,2))*2
  soft(x,z,1.1+q*1.7,q<.34?'58,42,30':q<.7?'168,134,94':q<.86?'104,92,66':'128,72,42',.2+.16*hash(gx,gz,3))
 }
 for(const t of [loop,loop2]){path(t,1.7,'rgba(182,148,104,.13)');path(t,.9,'rgba(194,160,116,.16)')}
 path(trail,2.3,'rgba(182,148,104,.18)');path(trail,1.3,'rgba(200,166,120,.22)')
 for(const s of [-.75,.75]){const t=trail.slice(-4).map(([x,z])=>[x,z+s]);path(t,.34,'rgba(62,44,30,.42)');path(t,.16,'rgba(44,32,24,.35)')}
 for(let a=0;a<12;a++)for(let b=0;b<12;b++)for(let m=0;m<4;m++){
  const gx=wx+a,gz=wz+b,x=gx+hash(gx,gz,m+10),z=gz+hash(gx,gz,m+20),q=hash(gx,gz,m+30),r=(.02+.05*q*q)*u
  c.fillStyle='rgba(38,26,18,.5)';c.beginPath();c.ellipse(X(x)+1.5,Y(z)+2,r,r*.7,0,0,7);c.fill()
  c.fillStyle=['#a89a82','#7c6f5e','#b48a62','#5d5348'][m];c.beginPath();c.ellipse(X(x),Y(z),r,r*.68,q*6,0,7);c.fill()
  if(m===0&&q>.9){ // peça perdida: arruela, parafuso ou mola
   const k=hash(gx,gz,40);c.save();c.translate(X(x+.3),Y(z+.2));c.rotate(k*6);c.strokeStyle='rgba(34,24,18,.6)';c.lineWidth=4;c.beginPath();if(k<.4)c.arc(1,2,6,0,7);else{c.moveTo(-9,2);c.lineTo(9,2)}c.stroke()
   c.strokeStyle=k<.25?'#98a0a2':k<.7?'#9a5f3e':'#a58c4e';c.lineWidth=k<.4?3.5:3;c.beginPath();if(k<.4)c.arc(0,0,6,0,7);else{c.moveTo(-9,0);c.lineTo(9,0);c.moveTo(-9,-4);c.lineTo(-9,4)}c.stroke();c.restore()
  }
  if(m===1&&q>.8)blade(x,z,gx*31+gz,.8)
 }
 // Poças: borda escura, reflexo do céu e um fio de óleo colorido.
 for(const [x,z,a,b] of puddles)if(sees(x-2,x+2,z-2,z+2)){
  const ring=(k,fill)=>{c.fillStyle=fill;c.beginPath();for(let m=0;m<=24;m++){const q=m/24*PI*2,w=k*(1+.16*sin(q*3+x)+.08*sin(q*5));c.lineTo(X(x+cos(q)*a*w),Y(z+sin(q)*b*w))}c.fill()}
  ring(1.16,'rgba(52,38,28,.5)');ring(1,'#33424c');ring(.86,'#40586a');c.strokeStyle='rgba(190,216,230,.5)';c.lineWidth=2.5;c.beginPath();c.ellipse(X(x-a*.15),Y(z-b*.2),a*.5*u,b*.38*v,0,3.5,5.4);c.stroke()
  for(const [q,t] of [['rgba(226,120,190,.28)',.34],['rgba(110,220,200,.28)',.26],['rgba(240,200,90,.28)',.18]]){c.strokeStyle=q;c.lineWidth=5;c.beginPath();c.ellipse(X(x+a*.3),Y(z+b*.2),a*t*u,b*t*v,.3,0,7);c.stroke()}
 }
 // Esconderijos: capim amassado e estrela de giz.
 for(const o of hideSpots)if(sees(o.x-2,o.x+2,o.z-2,o.z+2)){
  soft(o.x,o.z,o.r*1.25,'44,58,40',.62)
  for(let m=0;m<16;m++){const q=m/16*PI*2+.2;if(hash(m,o.x*10|0)<.8)blade(o.x+cos(q)*o.r*.98,o.z+sin(q)*o.r*.98,m*7+(o.x|0),.85)}
  c.strokeStyle='rgba(238,232,210,.6)';c.lineWidth=3.2;c.lineJoin='round';c.beginPath();for(let m=0;m<11;m++){const q=m*PI/5-PI/2,r=m%2?.15:.36;c.lineTo(X(o.x+cos(q)*r),Y(o.z+sin(q)*r))}c.stroke()
 }
 c.restore()
 if(sees(A.x0-1,A.x1+1,A.z0-1,A.z1+1))inside(c,X,Y,u,v,sees,soft)
}
// Três pisos diferentes dizem qual é o cômodo: tábua no quarto, ladrilho na cozinha, cimento na oficina.
function inside(c,X,Y,u,v,sees,soft){
 const room=(x0,x1,z0,z1,draw)=>{if(!sees(x0,x1,z0,z1))return;c.save();c.beginPath();c.rect(X(x0),Y(z0),(x1-x0)*u,(z1-z0)*v);c.clip();draw();c.restore()}
 const line=(a,b,x,z,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(X(a),Y(b));c.lineTo(X(x),Y(z));c.stroke()}
 room(A.xm,A.x1,A.z0-.2,.05,()=>{
  for(let b=0,z=A.z0-.2;z<.1;z+=.46,b++)for(let x=A.xm-hash(b,4)*2.6,k=0;x<A.x1;k++){
   const w=2.1+hash(b,k)*1.9,q=.84+.3*hash(b,k,1);c.fillStyle=tint(150,104,66,q);c.fillRect(X(x),Y(z),w*u,.46*v+1)
   for(let m=0;m<5;m++){const y=Y(z+.05+.36*hash(b,k,m+5)),a=X(x+w*hash(b,k,m+15));c.strokeStyle=m%2?'rgba(74,42,24,.3)':'rgba(222,174,120,.2)';c.lineWidth=1.6;c.beginPath();c.moveTo(a,y);c.quadraticCurveTo(a+40,y+4*sin(m),a+60+60*hash(k,m),y);c.stroke()}
   if(hash(b,k,2)<.3){c.strokeStyle='rgba(70,38,22,.5)';c.lineWidth=2;c.beginPath();c.ellipse(X(x+w*.6),Y(z+.23),9,4,0,0,7);c.stroke()}
   c.fillStyle='rgba(48,28,18,.72)';c.fillRect(X(x),Y(z),w*u,2.4);c.fillRect(X(x),Y(z),2.6,.46*v);c.fillStyle='rgba(240,196,140,.16)';c.fillRect(X(x)+3,Y(z)+2.5,w*u-4,2)
   c.fillStyle='#3a2519';for(const e of [.1,w-.1])for(const f of [.12,.34]){c.beginPath();c.arc(X(x+e),Y(z+f),1.9,0,7);c.fill()}
   x+=w
  }
  // Tapete de retalhos trançado, entre as duas camas.
  const rug=['#b5432c','#e2b04a','#e9dcc0','#1f7f86','#e9dcc0','#c9553a','#5f3a5c','#e2b04a','#b5432c']
  c.fillStyle='rgba(30,16,10,.4)';c.beginPath();c.ellipse(X(345.7)+3,Y(-1.55)+5,1.66*u,.98*v,0,0,7);c.fill()
  rug.forEach((q,k)=>{const t=1-k/9;c.fillStyle=q;c.beginPath();c.ellipse(X(345.7),Y(-1.55),1.62*t*u,.95*t*v,0,0,7);c.fill();const n=ceil(44*t);c.strokeStyle='rgba(50,24,16,.34)';c.lineWidth=1.8;for(let m=0;m<n;m++){const a=m/n*PI*2,r=t-.06;c.beginPath();c.moveTo(X(345.7+cos(a)*1.62*t),Y(-1.55+sin(a)*.95*t));c.lineTo(X(345.7+cos(a+.09)*1.62*r),Y(-1.55+sin(a+.09)*.95*r));c.stroke()}})
 })
 room(A.xm,A.x1,.05,A.z1+.2,()=>{
  const s=.75;c.fillStyle='#4a4038';c.fillRect(X(A.xm),Y(0),9*u,7*v)
  for(let a=0;a<12;a++)for(let b=0;b<9;b++){
   const x=A.xm+a*s,z=.05+b*s,q=.86+.22*hash(a,b,50),w=s*u-3,d=s*v-3,k=(a+b)%2;c.save();c.translate(X(x)+1.5,Y(z)+1.5)
   c.fillStyle=k?tint(206,186,150,q):tint(92,124,120,q);c.fillRect(0,0,w,d)
   c.fillStyle=k?'rgba(168,76,48,.6)':'rgba(222,206,170,.5)';c.beginPath();c.moveTo(w/2,d*.2);c.lineTo(w*.8,d/2);c.lineTo(w/2,d*.8);c.lineTo(w*.2,d/2);c.fill()
   c.fillStyle=k?tint(206,186,150,q):tint(92,124,120,q);c.beginPath();c.ellipse(w/2,d/2,w*.13,d*.13,0,0,7);c.fill()
   c.fillStyle='rgba(255,250,230,.16)';c.fillRect(0,0,w,2);c.fillRect(0,0,2,d)
   if(hash(a,b,51)<.2){c.strokeStyle='rgba(46,34,26,.6)';c.lineWidth=1.8;c.beginPath();c.moveTo(w*hash(a,b,52),0);c.lineTo(w*.5,d*.45);c.lineTo(w*hash(a,b,53),d);c.stroke()}
   c.restore()
  }
  soft(349.2,2,1.3,'40,26,18',.45);soft(347,5,2.3,'60,42,28',.25)
 })
 room(A.x0,A.xm,A.z0-.2,A.z1+.2,()=>{
  c.fillStyle='#7d7a72';c.fillRect(X(A.x0),Y(-7),9*u,14*v)
  for(let a=0;a<3;a++)for(let b=0;b<5;b++){const x=A.x0+a*3,z=-6.7+b*2.7,q=hash(a,b,60);c.fillStyle=q<.5?'rgba(58,54,50,.2)':'rgba(190,178,156,.16)';c.fillRect(X(x),Y(z),3*u,2.7*v);line(x,z,x+3,z,'rgba(40,34,30,.75)',3.4);line(x,z,x,z+2.7,'rgba(40,34,30,.75)',3.4);line(x,z+.07,x+3,z+.07,'rgba(220,208,184,.2)',2)}
  for(let k=0;k<420;k++){const x=A.x0+9*hash(k,61),z=-6.7+13.4*hash(k,62);c.fillStyle=['rgba(40,34,30,.28)','rgba(226,214,190,.2)','rgba(142,84,48,.28)'][k%3];c.beginPath();c.ellipse(X(x),Y(z),1+4*hash(k,63),1+2.4*hash(k,64),0,0,7);c.fill()}
  for(const [x,z,p] of [[334.2,-2.2,0],[339.3,3.2,2],[335.5,4.9,4]]){c.strokeStyle='rgba(36,30,26,.6)';c.lineWidth=2.4;c.beginPath();c.moveTo(X(x),Y(z));for(let k=1;k<8;k++)c.lineTo(X(x+k*.22),Y(z+.35*sin(k*1.7+p)*(k%2?1:.4)));c.stroke()}
  for(const [x,z,r,a] of [[336.9,1.6,1.25,.75],[335,3.6,.7,.5],[338.9,-2.6,.8,.45],[337.4,-4.6,1.5,.3]])soft(x,z,r,'24,18,15',a)
  // Vaga do motor pintada, riscos de pneu e pegadas até a porta.
  c.save();c.translate(X(336.9),Y(1.05));c.lineWidth=9;c.strokeStyle='rgba(216,164,50,.72)';c.setLineDash([26,12]);c.strokeRect(-1.55*u,-1.15*v,3.1*u,2.3*v);c.setLineDash([]);c.restore()
  for(const d of [0,.5]){c.strokeStyle='rgba(30,26,24,.22)';c.lineWidth=11;c.beginPath();c.moveTo(X(332.5),Y(2.2+d*1.4));c.quadraticCurveTo(X(335.4),Y(2.6+d),X(336+d),Y(2.5+d*.3));c.stroke()}
  for(let k=0;k<9;k++){c.fillStyle='rgba(44,32,24,.34)';c.save();c.translate(X(333.3+k*.52),Y(2.55+.13*(k%2?1:-1)+.02*k*k*.3));c.rotate(.12);c.beginPath();c.ellipse(0,0,8,4,0,0,7);c.ellipse(-11,0,3.6,3.2,0,0,7);c.fill();c.restore()}
  // Desenho de giz de criança: três bonecos e um robô.
  c.save();c.translate(X(339.3),Y(5.1));c.strokeStyle='rgba(236,230,212,.5)';c.lineWidth=3;c.lineCap='round'
  for(const [x,s,q] of [[-50,1,'236,230,212'],[-16,.75,'236,230,212'],[16,.42,'226,140,84']]){c.strokeStyle=`rgba(${q},.55)`;c.beginPath();c.arc(x,-28*s,8*s,0,7);c.moveTo(x,-20*s);c.lineTo(x,4*s);c.lineTo(x-8*s,20*s);c.moveTo(x,4*s);c.lineTo(x+8*s,20*s);c.moveTo(x-12*s,-10*s);c.lineTo(x+12*s,-10*s);c.stroke()}
  c.strokeStyle='rgba(150,206,208,.5)';c.strokeRect(38,-26,26,22);c.strokeRect(43,-46,16,16);c.beginPath();c.moveTo(51,-46);c.lineTo(51,-55);c.moveTo(44,-4);c.lineTo(44,14);c.moveTo(58,-4);c.lineTo(58,14);c.stroke();c.restore()
 })
 // Sombra das paredes: encosta o piso na casa. Degradê curto em cada lado.
 const edge=(x0,z0,x1,z1,a)=>{const g=x1===undefined?0:c.createLinearGradient(X(x0),Y(z0),X(a?x1:x0),Y(a?z0:z1));g.addColorStop(0,'rgba(22,14,12,.62)');g.addColorStop(1,'rgba(22,14,12,0)');c.fillStyle=g;c.fillRect(min(X(x0),X(x1)),min(Y(z0),Y(z1)),abs(x1-x0)*u,abs(z1-z0)*v)}
 edge(A.x0,A.z0-.2,A.x1,A.z0+1.1);edge(A.xm,0,A.x1,.9);edge(A.x0,A.z1+.1,A.x1,A.z1-.45)
 edge(A.x0,A.z0,A.x0+.8,A.z1,1);edge(A.xm,A.z0,A.xm+.7,A.z1,1);edge(A.xm,A.z0,A.xm-.5,A.z1,1);edge(A.x1,A.z0,A.x1-.6,A.z1,1)
}

// ---------------------------------------------------------------- noite
// Luzes do próprio lugar. on/off: etapa em que acendem e apagam; k: força.
const FIXED=[
 // Luar: no quintal acordado dá para ler sucata, rotas e estrelas.
 ...hideSpots.map(o=>({x:o.x,z:o.z,r:2.5,cor:'112,190,205',on:3,sway:0,k:.55})),
 {x:LAMP.x,z:LAMP.z-.4,r:2,cor:'255,190,96',on:0,off:1,sway:1},
 {x:349,z:1.5,r:2.5,cor:'255,120,44',on:0,sway:1},{x:347,z:-4.9,r:1.5,cor:'255,110,60',on:0},{x:346.5,z:-4.4,r:2.6,cor:'120,160,225',on:0},{x:349,z:-4.2,r:2.2,cor:'120,160,225',on:0},
 {x:346.3,z:-2.7,r:5.6,cor:'255,196,116',on:2},{x:346.6,z:3.4,r:5.6,cor:'255,196,116',on:2},{x:337.6,z:-3.6,r:6.2,cor:'255,206,136',on:2},{x:336.4,z:2.8,r:5.2,cor:'255,196,116',on:2},
 {x:330.9,z:3,r:3,cor:'255,190,110',on:3},...POSTS.map(([x,z])=>({x:x+.5,z:z+.3,r:3.5,cor:'255,210,140',on:2,sway:.4})),
 {x:LEVER.x-.2,z:LEVER.z+.7,r:1.9,cor:'255,176,60',on:2},{x:302.3,z:0,r:3,cor:'255,92,60',on:2,gate:false},{x:302.3,z:0,r:3.4,cor:'110,255,170',on:2,gate:true}
]
let veil,hole;const glows=new Map()
const disc=(stops)=>{const a=document.createElement('canvas');a.width=a.height=128;const c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);for(const [p,q] of stops)g.addColorStop(p,q);c.fillStyle=g;c.fillRect(0,0,128,128);return a}
const glow=q=>{if(!glows.has(q))glows.set(q,disc([[0,`rgba(${q},.34)`],[.45,`rgba(${q},.17)`],[1,`rgba(${q},0)`]]));return glows.get(q)}
// Véu azul em baixa resolução com furos de luz. dark: 0 dia, 1 noite fechada.
export function night(c,W,H,S,screen,lights,t,dark=1){
 if(dark<=0)return
 const k=6,w=ceil(W/k),h=ceil(H/k)
 veil??=document.createElement('canvas').getContext('2d');hole??=disc([[0,'rgba(0,0,0,1)'],[.3,'rgba(0,0,0,.88)'],[.58,'rgba(0,0,0,.5)'],[.8,'rgba(0,0,0,.16)'],[1,'rgba(0,0,0,0)']])
 if(veil.canvas.width!==w||veil.canvas.height!==h){veil.canvas.width=w;veil.canvas.height=h}
 const list=[];for(const o of FIXED)if(home.step>=o.on&&!(home.step>=o.off)&&(o.gate??home.gate)===home.gate)list.push(o);for(const o of lights||[])list.push(o)
 const seen=[];for(const o of list){const [x,y]=screen({x:o.x,z:o.z}),r=o.r*S*(1+(o.sway??.5)*.05*sin(t*7+o.x*3)*sin(t*3.1+o.z));if(x+r>0&&x-r<W&&y+r>0&&y-r<H)seen.push([x,y,r,o.cor,o.k??1])}
 veil.globalCompositeOperation='source-over';veil.globalAlpha=1;veil.clearRect(0,0,w,h);veil.fillStyle=`rgba(${home.step>2?'12,26,62':'9,16,38'},${[.86,.84,.66,.56,.56][min(4,home.step)]*min(1,dark)})`;veil.fillRect(0,0,w,h)
 veil.globalCompositeOperation='destination-out';for(const [x,y,r,,a] of seen){veil.globalAlpha=a;veil.drawImage(hole,(x-r)/k,(y-r*.78)/k,2*r/k,1.56*r/k)}
 c.save();c.globalAlpha=1;c.imageSmoothingEnabled=true;c.drawImage(veil.canvas,0,0,w*k,h*k)
 c.globalCompositeOperation='lighter';c.globalAlpha=min(1,dark);for(const [x,y,r,q,a] of seen)if(q){c.globalAlpha=min(1,dark)*a;c.drawImage(glow(q),x-r,y-r*.78,2*r,1.56*r)}
 c.restore()
}

// Mapa do papel: mx,mz convertem o mundo em pontos da folha.
export function homeMap(c,mx,mz){
 const box=(x0,x1,z0,z1,q)=>{c.fillStyle=q;c.fillRect(mx(x0),mz(z0),mx(x1)-mx(x0),mz(z1)-mz(z0))}
 box(302,332.5,-17,17,'#6d5840');box(A.x0,A.xm,A.z0,A.z1,'#8a8578');box(A.xm,A.x1,A.z0,0,'#a9774a');box(A.xm,A.x1,0,A.z1,'#7f9a94')
 for(const o of solids)box(o.x-o.a-o.q,o.x+o.a+o.q,o.z-o.b-o.q,o.z+o.b+o.q,'#33281f')
 box(301.8,302.8,-1.8,1.8,home.gate?'#70ffb0':'#ff6a4a')
}

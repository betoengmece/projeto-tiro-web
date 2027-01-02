// Uma MLP para o grupo inteiro. Cada máquina guarda só sua decisão e os prazos.
import {data,scale} from './pesos-fusao.js'
const w=new Float32Array(10000)
{
 const bytes=atob(data)
 if(bytes.length!==2*w.length)throw Error('Pesos incompletos')
 for(let i=0;i<w.length;i++){
  const n=bytes.charCodeAt(i*2)+256*bytes.charCodeAt(i*2+1)
  w[i]=(n>=32768?n-65536:n)*scale
 }
}
const buffers=[10,80,54,48,4].map(n=>new Float32Array(n))
export const PRESS=0,LEFT=1,RIGHT=2,RETREAT=3
export function predict(input){
 buffers[0].set(input)
 let offset=0
 for(let layer=1;layer<buffers.length;layer++){
  const a=buffers[layer-1],b=buffers[layer],bias=offset+a.length*b.length
  for(let j=0;j<b.length;j++)b[j]=w[bias+j]
  for(let i=0;i<a.length;i++){
   const v=a[i]
   if(!v){offset+=b.length;continue}
   for(let j=0;j<b.length;j++)b[j]+=v*w[offset++]
  }
  offset+=b.length
  if(layer<4)for(let j=0;j<b.length;j++)b[j]=Math.max(0,b[j])
 }
 const y=buffers[4]
 let best=0
 for(let i=1;i<4;i++)if(y[i]>y[best])best=i
 return best
}

// Decide só durante o contato. O vetor lateral positivo é (-dz,dx).
export function plan(e,group,target,t,hp,ready){
 const a=e.brain??={next:0,until:0,commit:0,action:PRESS}
 const dx=target.x-e.pos.x,dz=target.z-e.pos.z,d=Math.hypot(dx,dz)
 if(ready&&hp<=.2||d>9.5){a.until=0;return a.action=PRESS}
 if(t<a.until)return RETREAT
 if(t<a.commit)return PRESS
 if(t<a.next)return a.action
 a.next=t+.2
 let left=0,right=0,covering=false
 for(const b of group){
  if(e===b||!b.alive||b.frozen>0)continue
  const x=b.pos.x-target.x,z=b.pos.z-target.z
  if(Math.hypot(x,z)>Math.min(8,b.k.sight??8))continue
  if(b.brain?.until>t){covering=true;continue}
  if(dx*z-dz*x>0)left++;else right++
 }
 const choice=predict([e.hp/(e.max??e.k.hp),hp,d/10,+(e.hit>0),+ready,
  Math.min(1,left/3),Math.min(1,right/3),Math.min(1,(left+right)/3),+(e.wet>0),+(e.type==='regador')])
 if(choice===RETREAT){
  // Quem cobre a retirada mantém pressão. Nunca fugir indefinidamente.
  if(covering||d>6)return a.action=PRESS
  a.until=t+.65
  a.commit=t+2.65
  a.action=PRESS
  return RETREAT
 }
 return a.action=choice
}

// Modelo preditivo no espaço latente. Mesmo formato das matrizes de treinar.py.
const obs=new Float32Array(10),z=new Float32Array(10),hidden=new Float32Array(95)
const future=new Float32Array(8),value=new Float32Array(1)
function dense(x,y,start,relu=false){
 const bias=start+x.length*y.length
 for(let j=0;j<y.length;j++)y[j]=w[bias+j]
 for(const a of x)for(let j=0;j<y.length;j++)y[j]+=a*w[start++]
 if(relu)for(let j=0;j<y.length;j++)y[j]=Math.max(0,y[j])
}
function outcome(eat){
 z[8]=1-eat;z[9]=eat
 dense(z,hidden,8178,true)
 dense(hidden,future,9223)
 dense(future,value,9991)
 return value[0]
}
export function advantage(hp,player,risk,cover,seconds,travel,hit,level){
 obs.set([hp,player,risk,cover,seconds/16,Math.min(1,travel/5),+hit,level/5,hp*hp,risk*risk])
 dense(obs,z.subarray(0,8),8090)
 return outcome(1)-outcome(0)
}

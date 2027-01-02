import assert from 'node:assert/strict'
import {plan,LEFT,RIGHT,PRESS,RETREAT} from './tatica.js'
import {data} from './pesos.js'
import {war} from './guerra.js'
import * as T from './three.module.min.js'
assert.equal(atob(data).length,20000)
const target={x:0,z:0}
const bot=(z=0,hp=100)=>({alive:true,pos:{x:-2,z},hp,k:{hp:100},hit:.1})
const e=bot(0,8),b=bot(1,10)
assert.equal(plan(e,[e,b],target,1,1,false),RETREAT)
assert.notEqual(plan(b,[e,b],target,1,1,false),RETREAT)
assert.equal(plan(e,[e,b],target,1.7,1,false),PRESS)
assert.equal(plan(e,[e,b],target,3.8,1,false),RETREAT)
assert.equal(plan(e,[e,b],target,3.9,.1,true),PRESS)
for(const z of [-1,1])assert.equal(plan(bot(),[bot(z),bot(z)],target,1,1,true),z>0?RIGHT:LEFT)

globalThis.document={querySelector:()=>null}
const {enemies}=await import('./inimigos.js')
const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
const pack=enemies({ell:group,block:group,band:group,group},new T.Scene())
pack.reset({})
const spider=pack.list[0],p={x:spider.pos.x+2,z:spider.pos.z}
spider.hp=4;spider.hit=.14
let damage=0
function tick(i){pack.update(1/60,i/60,p,(_a,_b,_c,_d,n)=>damage+=n,100)}
tick(1)
assert.ok(spider.pos.x<spider.home.x)
for(let i=2;i<180;i++)tick(i)
assert.ok(damage>0)
pack.reset({})
assert.equal(spider.brain,null)
spider.frozen=1
tick(181)
assert.equal(spider.pos.x,spider.home.x)
let seed=42
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const w=war()
w.start()
let decisions=0
for(let i=0;i<5400;i++){
 w.update(1/30,{x:-448,z:0,hp:100,hurt(){}})
 for(const f of w.foes){
  assert.ok(Number.isFinite(f.x+f.z))
  if(f.brain)decisions++
 }
}
assert.ok(decisions>0)
console.log('OK: 10 mil parâmetros, recuo, cobertura, retomada, flancos, gelo, Estação e Vila')
const {initGear,energy,replace,nextRepair}=await import('./gear.js')
const {flame}=await import('./fire.js')
const save={},g=initGear(save)
for(const line of g.lines)line.left=0
assert.ok(flame(1,0,energy(g)).dps>0)
assert.equal(nextRepair(g),0)
assert.ok(replace(g,nextRepair(g)))
g.auto=false
assert.equal(nextRepair(g),-1)
assert.ok(replace(g,1))
assert.equal(energy(initGear(JSON.parse(JSON.stringify(save)))),50)

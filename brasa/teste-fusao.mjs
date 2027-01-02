import assert from 'node:assert/strict'
import {plan,LEFT,RIGHT,PRESS,RETREAT} from './mente.js'
import {data} from './pesos-fusao.js'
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

let seed=42
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const {war}=await import('./guerra.js')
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

import {init,armor,wreck,salvage} from './fusao.js'
import {advantage} from './mente.js'
assert.ok(advantage(.4,1,0,.5,1,1,false,0)>0)
assert.ok(advantage(.4,1,1,.5,16,1,false,4)<0)
function make(x=0){
 const o={...bot(),pos:{x,z:0},hit:0,frozen:0,k:{hp:100,speed:2},type:'aranha'}
 init(o);return o
}
const first=make(),second=make(),pool=[],both=[first,second]
const far={x:20,z:0}
let time=1
function run(e,dt=.05){
 time+=dt
 return salvage(e,both,pool,far,1,time,dt,()=>{})
}
const spare=make()
wreck(pool,spare);wreck(pool,spare)
assert.equal(pool.length,1)
run(first);run(second)
assert.equal(pool[0].owner,first)
assert.equal(second.job,null)
first.hit=.1;run(first);assert.equal(pool[0].owner,null)
time+=2;run(second);second.frozen=2;run(second)
assert.equal(pool[0].owner,null)
first.hit=0
for(let level=0;level<5;level++){
 time+=2
 if(level)wreck(pool,make())
 first.hp=5
 for(let i=0;i<20*2**level-1;i++)run(first)
 assert.equal(first.level,level)
 run(first)
 assert.equal(first.hp,100*2**(level+1))
 assert.equal(first.max,first.hp)
 assert.equal(pool.length,0)
}
wreck(pool,make());time+=3;run(first)
assert.equal(first.size,5);assert.equal(armor(first),.5);assert.equal(pool.length,1)
pack.reset({})
const a=pack.list[0]
const killed=pack.scorch(a.pos.x,a.pos.z,.1,1000,1)
assert.equal(killed.length,1);assert.equal(pack.partsHeap.length,1)
pack.reset({});assert.equal(pack.partsHeap.length,0)
for(const region of [-168,-316]){
 pack.reset({},region)
 let duel=false,growth=false
 for(let i=0;i<600;i++){
  pack.update(1/30,10+i/30,{x:region,z:0},()=>{})
  duel ||=pack.list.some(e=>e.job?.rival)
  growth ||=pack.list.some(e=>e.level>0)
 }
 assert.ok(duel&&growth)
 console.log('Mapa',region,'duelo',duel,'crescimento',growth)
}
const town=war()
town.update(.05,far)
const victim=town.foes[0]
town.strike(victim,1e5,'torre');town.strike(victim,1e5,'fogo')
assert.equal(town.partsHeap.length,1)
assert.equal(town.kills,1)
console.log('OK: reserva, dano, congelamento, 1/2/4/8/16 s, cura, limite, descarte e mortes')

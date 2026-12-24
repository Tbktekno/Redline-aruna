import {step,reset} from './physics.js'
import assert from 'node:assert/strict'
const zero=()=>0,world={collide:()=>false},degrees=180/Math.PI
for(const hz of [120,150])for(const km of [60,80,100])for(const dir of [-1,1]){
 const p={damage:0,t:0}
 reset(p,zero,zero)
 p.v=km/3.6
 const run=(seconds,input,hand=true)=>{
  for(let i=0;i<Math.round(seconds*hz);i++)step(p,1/hz,input,false,hand,0,zero,zero,[],true,world)
 }
 run(.85,dir)
 assert(dir*p.slip*degrees>69)
 const wheels=[p.delta,p.left,p.right]
 run(.15,0)
 assert.deepEqual([p.delta,p.left,p.right],wheels)
 run(.55,-dir)
 assert(dir*p.delta<0&&dir*p.slip>.25&&dir*p.turn>0)
 run(.3,0)
 assert(dir*p.turn>0)
 for(let i=0;i<hz&&p.delta;i++)run(1/hz,dir,false)
 assert.equal(p.delta,0)
 run(1,0,false)
 assert(Math.abs(p.slip)<.001)
 run(.15,dir,false)
 const angle=p.delta
 run(.5,0,false)
 assert(angle*dir>0&&p.delta===angle)
}

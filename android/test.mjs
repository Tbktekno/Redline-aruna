import {step,reset} from './web/physics.js'
import assert from 'node:assert/strict'
const zero=()=>0,world={collide:()=>false}
for(const hz of [120,180])for(const km of [60,100,200])for(const steer of [0,1]){
 const p={t:0,damage:0}
 reset(p,zero,zero)
 p.v=km/3.6
 const tick=brake=>step(p,1/hz,steer,brake,false,0,zero,zero,[],false,world)
 let peak=0,active=false,dist=0
 for(let i=0;i<hz*8&&p.v>0;i++){
  const before=p.v
  tick(true)
  assert(p.v<=before)
  peak=Math.max(peak,...p.brakeSlip)
  active ||= p.absTime>0
  dist+=(before+p.v)/2/hz
 }
 console.log(hz,km,steer,dist.toFixed(1),peak.toFixed(2))
 assert(active&&peak<.4&&p.v===0)
 if(steer)assert(p.angle>.1)
 for(let i=0;i<hz;i++)tick(true)
 assert(!p.reverse&&p.v===0)
 tick(false);tick(true)
 assert(p.reverse&&p.v>0)
}

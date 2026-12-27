import {curve} from './track.js'
import {jump} from './ramps.js'
// SI world axes: X right, D forward. Heading increases clockwise.
const {sin,cos,hypot,abs,atan2,exp,min,max,sign,tanh}=Math
const clamp=(x,l,h)=>max(l,min(h,x))
const mass=1888,inertia=3220,a=1.53,b=1.18
export function reset(p,path,yaw,d=0,x=0){
 Object.assign(p,{trail:[],reverse:false,brakeHeld:false,pressure:new Float32Array(4),wheelSpeed:new Float32Array(4),brakeSlip:new Float32Array(4),absTime:0,centerHold:0,slideDir:0,left:0,right:0,turn:0,y:0,air:false,up:0,pitch:0,landed:0,ramp:null,X:path(d)+x,x,d,v:0,vx:0,vd:0,angle:-yaw(d),rate:0,delta:0,lat:0,slip:0,slideRate:0,arc:0,drift:false,tire:0,accel:0,shake:0,flash:0,hit:0,cross:0,cool:0})
}
// Three overlapping discs approximate a rounded body. Impulse includes yaw torque.
function contact(p,nx,nd,depth,arm,other){
 const rx=arm*sin(p.angle),rd=arm*cos(p.angle)
 const lever=rd*nx-rx*nd
 const vx=p.vx+p.rate*rd-(other?.vx||0),vd=p.vd-p.rate*rx-(other?.vd||0)
 const closing=-(vx*nx+vd*nd)
 p.X+=nx*depth;p.d+=nd*depth
 if(closing<=0)return
 const j=1.19*closing/(1/mass+lever*lever/inertia+(other?1/1570:0))
 const drag=clamp(-(vx*nd-vd*nx)*mass*.32,-.34*j,.34*j)
 const ix=j*nx+drag*nd,id=j*nd-drag*nx
 p.vx+=ix/mass;p.vd+=id/mass
 p.rate=clamp(p.rate+(rd*ix-rx*id)/inertia,-5,5)
 if(other){
 other.kick=clamp(other.kick-id/1570,-18,18)
 other.push=clamp(other.push-ix/1570,-7,7)
 }
 if(closing>2.3&&p.cool<=0){
 p.hit=closing;p.shake=min(1,closing/15);p.flash=.62;p.cool=.24
 p.damage=min(100,p.damage+min(38,(closing-2)*1.65))
 }
}
// Wheel peripheral speed in m/s. Four independent hydraulic channels.
function braking(p,h,brake){
 const v=p.v
 p.absTime=max(0,p.absTime-h)
 if(!brake||p.reverse||p.air||v<2){
  p.pressure.fill(0);p.wheelSpeed.fill(v);p.brakeSlip.fill(0)
  p.absTime=0
  return brake&&!p.reverse&&!p.air?min(17,v/h):0
 }
 const grip=18.8+.00065*v*v
 const lateral=clamp(p.turn*v/30,-.93,.93)
 const capacity=grip*Math.sqrt(1-.63*lateral*lateral)*(1-.24*abs(p.slip)/1.23)
 let total=0
 for(let i=0;i<4;i++){
  const load=(i<2?1.13:.87)*(1+(i%2?-1:1)*lateral*.22)
  const peak=capacity*load
  let w=p.pressure[i]?min(v,p.wheelSpeed[i]):v
  // Substep tire slip near standstill to avoid oscillations at low speeds.
  const count=Math.ceil(h*2800/v),dt=h/count
  for(let j=0;j<count;j++){
   const slip=clamp(1-w/v,0,1)
   if(slip>.145)p.absTime=.12
   const rate=slip>.145?-21:slip<.105?13:0
   p.pressure[i]=clamp(p.pressure[i]+rate*dt,0,1)
   const torque=30*p.pressure[i]*(i<2?1.12:.88)
   const force=peak*min(1,slip/.105)*(1-.35*max(0,slip-.15))
   w=clamp(w+(force-torque)*dt*9,0,v)
   total+=force/(4*count)
  }
  p.wheelSpeed[i]=w
  p.brakeSlip[i]=1-w/v
 }
 return total
}
function clearBody(world,x,d,s,c){
 return !world.collide(x,d)&&!world.collide(x+1.04*s,d+1.04*c)&&!world.collide(x-1.04*s,d-1.04*c)
}
export function step(p,h,input,brake,hand,boost,yaw,path,rivals=[],gas=false,world=null){
 p.t+=h;p.shake*=exp(-7*h);p.flash=max(0,p.flash-h);p.cool-=h
 const oldAngle=p.angle,old=p.d,road=-yaw(p.d),cross=5*sin(.53*p.t)+3*sin(1.3*p.t+.6)+2*sin(.014*p.d)
 const drift=!!(hand&&(input||p.delta||p.slideDir)&&!p.reverse&&p.v>(p.drift?7:10)&&!p.air&&!p.ramp)
 const drag=.000235*p.v*p.v
 const k=world?0:curve(p.d),ahead=world?0:curve(p.d+p.v*.55),bend=.65*k+.35*ahead
 const limit=Math.sqrt((drift?27:20)/max(.0001,abs(bend)))
 const excess=max(0,p.v-limit)
 if(world&&brake&&!p.brakeHeld&&p.v<.01&&!gas)p.reverse=true
 if(p.reverse&&p.v<.3&&(!brake||gas))p.reverse=false
 p.brakeHeld=!!brake
 const decel=braking(p,h,brake)
 const accel=brake?-decel:!gas?-1.45:min(8.9,365/max(1,p.v))*(1-p.damage*.003)+boost*4.3
 const scrape=world?0:clamp((abs(p.x)-6.1)*2,0,1)*p.v*.28
 const speed=p.reverse?(brake&&!gas?min(9,p.v+4*h):max(0,p.v-h*(gas?12:4))):clamp(p.v+h*(p.air?-.28:accel-drag-(brake?0:min(13,excess*.85))-(drift&&!brake?min(17,2+max(0,p.v-15)*.95):0)-scrape),0,94)
 // Manual rack hold and center detent apply only during handbrake slides.
 const L=2.802, effective=L+.00155*speed*speed
 const course=p.angle-p.slip
 const steerLimit=min(.55,(.51/(1+(speed/14)**1.74)+.023)*(drift?1.48:1))
 if(!drift){
  p.centerHold=0
  const response=!input?16:input*p.delta<0?13:8
  p.delta+=(input*steerLimit-p.delta)*(1-exp(-response*h))
  if(!input&&abs(p.delta)<.0005)p.delta=0
 }else if(!input)p.centerHold=0
 else if(p.centerHold>0)p.centerHold-=h
 else if(input*p.delta<0){
  const travel=max(.48,abs(p.delta)*7,steerLimit*6)*h
  if(abs(p.delta)<=travel){p.delta=0;p.centerHold=.085}
  else p.delta+=input*travel
 }else if(abs(p.delta)<steerLimit){
  p.delta+=input*min(steerLimit-abs(p.delta),h*steerLimit*3.8)
 }
 const roadRate=k*speed/clamp(1-p.x*k,.78,1.22)
 // Ackermann angles for the actual front hubs, clockwise positive.
 const curvature=Math.tan(p.delta)/L
 p.left=Math.atan2(L*curvature,1+.912*curvature)
 p.right=Math.atan2(L*curvature,1-.912*curvature)
 const rack=.5*(Math.tan(p.left)/(L-.912*Math.tan(p.left))+Math.tan(p.right)/(L+.912*Math.tan(p.right)))
 const yawDemand=(p.reverse?-1:1)*speed*rack*L/effective
 // Extra cornering authority under handbrake, still limited by rack and speed.
 const maxYaw=min(drift?1.62:1.52,1.12*abs(roadRate)+(drift?39:24)/max(speed,8))
 // Rear slip retains its direction under opposite lock until grip returns.
 if(!drift)p.slideDir=0
 else if(!p.slideDir&&abs(p.slip)>.15)p.slideDir=sign(p.slip)
 const counter=clamp(-p.slideDir*p.delta/steerLimit,0,1)
 const momentum=p.slideDir*min(maxYaw,abs(p.slip)*1.8)*(1-.62*counter)
 // Damp residual rotation without letting opposite lock initiate a second turn.
 const stabilized=!drift&&!input
 const yawTarget=stabilized?0:p.slideDir?p.slideDir*max(abs(momentum),min(maxYaw,p.slideDir*yawDemand)):clamp(yawDemand,-maxYaw,maxYaw)
 const lastSlip=p.slip
 if(!p.air){
  p.turn+=(yawTarget-p.turn)*(1-exp(-h*(stabilized?17:drift?10:12)))
  // Critically damped rear slip. Unwind before transitioning to the other side.
  const lock=70*Math.PI/180
  const effort=p.slideDir
    ?p.slideDir*max(min(1,p.slideDir*yawDemand/1.32),min(abs(p.slip)/lock,.88-.54*counter))
    :clamp(yawDemand/1.32,-1,1)
  const target=drift?lock*effort*clamp((speed-7)/8,0,1):0
  const omega=drift?10:11
  const error=p.slip-target, impulse=p.slideRate+omega*error
  const decay=exp(-omega*h)
  p.slip=clamp(target+(error+h*impulse)*decay,-lock,lock)
  p.slideRate=(p.slideRate-h*omega*impulse)*decay
 }
 if(!p.drift)p.arc=0
 if(!p.air&&(drift||p.drift))p.arc+=p.turn*h
 p.drift=!p.air&&abs(p.slip)>.075
 // Integrate wheel-induced turning in the circuit tangent frame.
 const beta=p.air?0:(p.reverse?-1:1)*Math.atan(1.21*p.turn/max(speed,1))*max(0,1-abs(p.slip)*3)
 const travel=course+(p.reverse?Math.PI:0)+beta+.5*h*(p.turn-roadRate)
 p.vx=speed*sin(travel);p.vd=speed*cos(travel)
 const distance=h*p.vd/clamp(1-p.x*k,.78,1.22)
 p.angle+=h*p.turn-distance*k+p.slip-lastSlip
 p.rate=p.turn+(p.slip-lastSlip)/max(.001,h)-roadRate
 p.d+=distance;p.X=path(p.d)+p.x+h*p.vx
 p.tire+=(clamp(p.turn*speed,-16,16)-p.tire)*(1-exp(-h*7))
 p.accel=accel;p.cross=cross
 const s=sin(p.angle),c=cos(p.angle)
 if(world){
 if(!clearBody(world,p.X,p.d,s,c)){
  if(speed>3&&p.cool<=0){p.hit=speed;p.flash=.55;p.shake=min(1,speed/22);p.cool=.45;p.damage=min(100,p.damage+speed*.34)}
  // Retrace only positions actually driven through, with the entire body clear.
  let x=p.x,d=old,angle=oldAngle
  const clearance=clamp(speed*.018,.24,1.25)
  while(p.trail.length&&(speed>3||p.drift)){
   const pose=p.trail.pop()
   if(!clearBody(world,pose.x,pose.d,sin(pose.angle),cos(pose.angle)))continue
   x=pose.x;d=pose.d;angle=pose.angle
   if(hypot(x-p.x,d-old)>=clearance)break
  }
  p.X=x;p.d=d;p.angle=angle
  p.turn=p.rate=p.v=p.vx=p.vd=p.slip=p.slideRate=p.slideDir=p.arc=0
  p.drift=false;p.absTime=0;p.pressure.fill(0);p.brakeSlip.fill(0)
 }else{
  const last=p.trail.at(-1)
  if(!last||hypot(p.x-last.x,old-last.d)>.26){
   if(p.trail.length>=10)p.trail.shift()
   p.trail.push({x:p.x,d:old,angle:oldAngle})
  }
  p.v=speed
 }
 p.x=p.X;p.lat=0;p.rate=p.turn
 return
 }
 jump(p,old,p.X-path(p.d),h)
 if(p.landed>.37)p.shake=max(.13,p.shake)
 for(const [i,o] of rivals.entries()){
 const heading=-yaw(o.d),vel=max(0,min(50+i*5,8+p.t*7)+o.kick)
 o.vd=min(vel,Math.sqrt(23/max(.0001,abs(curve(o.d+10)))))*cos(heading);o.vx=vel*sin(heading)+o.push;o.speed=vel
 const prev=o.d;o.d+=o.vd*h;jump(o,prev,o.lane,h);o.lane=clamp(o.lane+h*o.push,-6,6)
 o.push+=h*(-2.5*o.push-1.7*(o.lane-(i-1)*4.8));o.kick*=exp(-.85*h)
 if(abs(o.y-p.y)>1.3||abs(o.d-p.d)>6)continue
 for(const arm of [1.22,-1.22,0])for(const end of [-1.2,1.2,0]){
 const dx=p.X+arm*s-path(o.d)-o.lane-end*sin(heading),dd=p.d+arm*c-o.d-end*cos(heading)
 const r=hypot(dx,dd)
 if(r<2.04&&r>0)contact(p,dx/r,dd/r,2.04-r,arm,o)
 }}
 for(const arm of [1.22,-1.22,0]){
 const z=p.d+arm*c,X=p.X+arm*s,angle=-yaw(z),offset=X-path(z),depth=(abs(offset)-7.58)*cos(angle)+1.02
 if(depth>0){
  contact(p,-sign(offset)*cos(angle),sign(offset)*sin(angle),depth,arm)
  if(offset*(p.angle-p.slip)>0){
   p.angle=p.slip+(p.angle-p.slip)*exp(-h*19)
   if(p.turn*offset>0)p.turn*=exp(-h*10)
  }
 }
 if(z< -14)contact(p,0,1,-14-z,arm)
 }
 p.x=p.X-path(p.d);p.v=hypot(p.vx,p.vd);p.lat=p.vx*cos(road)-p.vd*sin(road)
 p.lat=clamp(p.lat,-11,11)
}

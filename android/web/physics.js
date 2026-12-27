import {core} from './wasm.js'
const state=new Float64Array(core.memory.buffer,core.buffer(),40)
// SI world axes: X right, D forward. Heading increases clockwise.
const {sin,cos,hypot,abs,atan2,exp,min,max,sign,tanh}=Math
const clamp=(x,l,h)=>max(l,min(h,x))
const mass=1888,inertia=3220,a=1.53,b=1.18
export function reset(p,path,yaw,d=0,x=0){
 Object.assign(p,{trail:[],reverse:false,brakeHeld:false,pressure:new Float32Array(4),wheelSpeed:new Float32Array(4),brakeSlip:new Float32Array(4),absTime:0,centerHold:0,slideDir:0,left:0,right:0,turn:0,y:0,air:false,up:0,pitch:0,landed:0,ramp:null,X:path(d)+x,x,d,v:0,vx:0,vd:0,angle:-yaw(d),rate:0,delta:0,lat:0,slip:0,slideRate:0,arc:0,drift:false,tire:0,accel:0,shake:0,flash:0,hit:0,cross:0,cool:0})
}
function clearBody(world,x,d,s,c){
 return !world||!world.collide(x,d)&&!world.collide(x+1.04*s,d+1.04*c)&&!world.collide(x-1.04*s,d-1.04*c)
}
export function step(p,h,input,brake,hand,boost,yaw,path,rivals=[],gas=false,world=null){
 p.t+=h;p.shake*=exp(-7*h);p.flash=max(0,p.flash-h);p.cool-=h
 const oldAngle=p.angle,old=p.d,road=-yaw(p.d),cross=5*sin(.53*p.t)+3*sin(1.3*p.t+.6)+2*sin(.014*p.d)
 if(world&&brake&&!p.brakeHeld&&p.v<.01&&!gas)p.reverse=true
 if(p.reverse&&p.v<.3&&(!brake||gas))p.reverse=false
 p.brakeHeld=!!brake

 if(h<=0)return
 state[0]=p.v;state[1]=p.angle;state[2]=p.delta;state[3]=p.turn;state[4]=p.slip;state[5]=p.slideRate;state[6]=p.slideDir;state[7]=p.centerHold;state[8]=+p.drift;state[9]=p.absTime;state[10]=p.damage
 state.set(p.pressure,12)
 state.set(p.wheelSpeed,16)
 core.drive(h,input,(gas?1:0)|(brake?2:0)|(hand?4:0)|(p.reverse?8:0),boost)
 const speed=state[0],accel=state[28]
 p.angle=state[1];p.delta=state[2];p.turn=state[3];p.slip=state[4]
 p.slideRate=state[5];p.slideDir=state[6];p.centerHold=state[7];p.absTime=state[9]
 for(let i=0;i<4;i++){p.pressure[i]=state[12+i];p.wheelSpeed[i]=state[16+i];p.brakeSlip[i]=state[20+i]}
 p.left=state[24];p.right=state[25];p.vx=state[26];p.vd=state[27]
 if(!p.drift)p.arc=0
 if(p.drift||abs(p.slip)>.075)p.arc+=p.turn*h
 p.drift=abs(p.slip)>.075
 p.d+=h*p.vd;p.X=path(p.d)+p.x+h*p.vx
 p.tire+=(clamp(p.turn*speed,-16,16)-p.tire)*(1-exp(-h*7))
 p.accel=accel;p.cross=cross
 const s=sin(p.angle),c=cos(p.angle)
 {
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
}

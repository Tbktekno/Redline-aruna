import {lap} from "./track.js"
export const jumps=[[92,0],[1000,-4.5],[1540,4.5],[2300,0],[2580,-4.5],[3200,4.5],[3760,0],[4120,-4.5],[4650,4.5],[5210,0],[5640,4.5]]
export const ramps=[...jumps,...jumps.map(([d,x])=>[d+lap,x])]
export const length=14,height=2.1,width=4.55
export function jump(o,oldD,lane,h){
 o.y??=0;o.pitch??=0;o.landed=Math.max(0,(o.landed||0)-h)
 if(o.air){
  o.up-=9.81*h;o.y+=o.up*h
  o.pitch+=(Math.atan2(o.up,Math.max(15,o.vd))-o.pitch)*(1-Math.exp(-7*h))
  if(o.y<=0){o.y=o.up=0;o.air=false;o.landed=.38;o.pitch=-.055}
  return
 }
 if(!o.ramp)o.ramp=ramps.find(([d,x])=>oldD<=d&&o.d>d&&Math.abs(lane-x)<width/2)
 if(o.ramp){
  const [d,x]=o.ramp
  o.y=Math.min(1,(o.d-d)/length)*height
  o.pitch+=(.149-o.pitch)*(1-Math.exp(-24*h))
  if(o.d>=d+length||Math.abs(lane-x)>width*.6){
   o.air=true;o.up=Math.min(10,o.vd*height/length);o.ramp=null
  }
 }else o.pitch*=Math.exp(-10*h)
}

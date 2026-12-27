const clips={idle:'SFX_IDLE',power:'SFX_POWER',wind:'SFX_WIND',skid:'SFX_SKID',city:'SFX_CITY',track:'SFX_TRACK',crash:'SFX_CRASH',nitro:'SFX_NITRO'}
export const engine={gear:1,rpm:800,power:0}
const limits=[0,21,35,50,67,84,102,123]
let ctx,master,bus,gear=1,shiftEnd=0,boosting=false,landing=false,lastBoost=-1,lastHit=-1
const buffers={},loops={}
function smooth(param,value,tau=.055){
 param.setTargetAtTime(value,ctx.currentTime,tau)
}
function source(name,volume,rate){
 const src=ctx.createBufferSource(),gain=ctx.createGain()
 src.buffer=buffers[name]
 src.playbackRate.value=rate
 gain.gain.value=volume
 src.connect(gain).connect(bus)
 return {src,gain}
}
export function start(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext({latencyHint:'interactive'})
  master=ctx.createGain()
  master.gain.value=0
  bus=ctx.createDynamicsCompressor()
  bus.threshold.value=-11
  bus.knee.value=8
  bus.ratio.value=5
  bus.connect(master).connect(ctx.destination)
  for(const [name,data] of Object.entries(clips)){
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   ctx.decodeAudioData(bytes.buffer).then(buffer=>{
    buffers[name]=buffer
    if(name==='crash'||name==='nitro')return
    const voice=loops[name]=source(name,0,1)
    voice.src.loop=true
    voice.src.start()
   }).catch(console.warn)
  }
 }
 ctx.resume().catch(console.warn)
}
export function audible(on){
 if(master)smooth(master.gain,on?.85:0,.018)
}
function mix(name,level,pitch=1){
 const voice=loops[name]
 if(!voice)return
 smooth(voice.gain.gain,level)
 if(name!=='city'&&name!=='track')smooth(voice.src.playbackRate,pitch,.072)
}
function shot(name,level,pitch,thud=false){
 if(!buffers[name])return
 const {src,gain}=source(name,level,pitch)
 if(thud){
  const low=ctx.createBiquadFilter()
  low.frequency.value=330
  gain.disconnect()
  gain.connect(low).connect(bus)
  gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.33)
 }
 src.start()
 if(thud)src.stop(ctx.currentTime+.35)
}
export function update(p,gas,brake,boost,free){
 const now=performance.now()/1000,v=Math.abs(p.v),speed=Math.min(1,v/85)
 if(v<2)gear=1
 if(now>shiftEnd){
  if(gear<7&&v>limits[gear]){gear++;shiftEnd=now+.13}
  else if(gear>1&&v<limits[gear-1]*.85){gear--;shiftEnd=now+.09}
 }
 const load=(gas&&!brake)||p.reverse&&brake
 const rpm=Math.min(1,v/limits[gear]+(load?.08:0)+(p.air&&load?.2:0))
 const pull=Math.min(1,v/12+(load?.21:0))
 engine.gear=p.reverse?'R':v<.2?'N':gear
 engine.rpm=800+rpm*5800
 engine.power=load?Math.min(1000,Math.max(0,p.accel)*1888*v/.7355/1000+boost*180):0
 if(!ctx)return
 mix('idle',.48-.38*pull,.96+.54*rpm)
 mix('power',pull*(load?.67:.31)*(now<shiftEnd?.52:1),.47+.78*rpm)
 mix('wind',.32*speed+.23*boost,.68+.57*speed+.2*boost)
 const slip=p.drift?Math.min(1,Math.abs(p.slip)*3):0
 mix('skid',p.air?0:Math.min(1,v/12)*Math.max(.52*slip,brake&&!p.reverse?.21*speed:0),.88+.24*speed)
 mix('city',free?.095:0)
 mix('track',free?0:.12)
 if(boost>.22&&!boosting&&now-lastBoost>.85){
  shot('nitro',.78,1)
  lastBoost=now
 }
 boosting=boost>.22
 if(p.hit&&now-lastHit>.17){
  shot('crash',Math.min(1,.26+p.hit*.045),.9+Math.random()*.19)
  lastHit=now
 }
 if(p.landed>0&&!landing)shot('crash',.58,.65,true)
 landing=p.landed>0
}

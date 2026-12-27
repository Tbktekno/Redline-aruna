import {liveCoat} from "./coat.js"
import {weather} from "./rain.js"
import {cycle} from './cycle.js'
import {showroom} from './garage.js'
import {mclaren} from './p1.js'
import {cabin} from './cockpit.js'
import * as soundFX from './sound.js'
import {point,heading,lap,finish,mapHUD,curve} from './track.js'
import {ramps} from './ramps.js'
import {veyron} from './veyron.js'
import {upgrades} from './wheels.js'
import {world} from './nyview.js'
import {nydata} from './ny.js'
import {places,atlas} from './nyatlas.js'
import {step,reset} from './physics.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=x=>document.getElementById(x),sin=Math.sin,clamp=T.MathUtils.clamp
async function run(){
let r=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance",preserveDrawingBuffer:false}),s=new T.Scene,c=new T.PerspectiveCamera(48,1,.08,850),loader=new T.TextureLoader
document.body.append(r.domElement)
const gl=r.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
const software=dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
let baseRatio=1,scale=software?.7:1,frames=0,windowStart=0,slow=0,good=0,auto=true
function resizeBuffer(){
 const ratio=baseRatio*scale
 r.setDrawingBufferSize(innerWidth,innerHeight,ratio)
 r.domElement.style.width=innerWidth+'px';r.domElement.style.height=innerHeight+'px'
}
onresize=()=>{c.aspect=innerWidth/innerHeight;baseRatio=Math.min(devicePixelRatio,1.5,Math.sqrt(2200000/innerWidth/innerHeight));resizeBuffer();c.updateProjectionMatrix()};onresize()
function tune(now){
 if(!windowStart){windowStart=now;frames=0;return}
 frames++
 let elapsed=now-windowStart
 if(elapsed<850)return
 const hz=frames*1000/elapsed
 $('fps').textContent=(hz<10?hz.toFixed(1):Math.round(hz))+' FPS · '+(auto?'AUTO':'HD')
 if(auto){
 slow=hz<58?slow+1:0;good=hz>=59?good+1:0
 let next=scale
 const floor=Math.min(1,Math.max(software?.58:.64,220/(Math.min(innerWidth,innerHeight)*baseRatio)))
 if(slow>=2||hz<46){next=Math.max(floor,scale-(hz<40?.14:.07));slow=0}
 else if(good>=6){next=Math.min(1,scale+.05);good=0}
 if(Math.abs(next-scale)>.001){scale=next;resizeBuffer()}
 }
 frames=0;windowStart=now
}
$('fps').onclick=()=>{auto=!auto;scale=auto&&software?.7:1;r.shadowMap.enabled=!software||!auto;slow=good=windowStart=0;resizeBuffer();$('fps').textContent=auto?'FPS · AUTO':'FPS · HD';$('fps').blur()}
let sky=await loader.loadAsync('data:image/jpeg;base64,SKYDATA'),road=await loader.loadAsync('data:image/jpeg;base64,ROADDATA')
sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=road.colorSpace=T.SRGBColorSpace;s.background=sky;let refl=document.createElement("canvas");refl.width=1024;refl.height=512;refl.getContext("2d").drawImage(sky.image,0,0,1024,512);s.environment=new T.CanvasTexture(refl);s.environment.mapping=sky.mapping;s.environment.colorSpace=sky.colorSpace;s.backgroundRotation.y=s.environmentRotation.y=2.15;s.environmentIntensity=1.45
s.fog=new T.FogExp2(0xf9cfb5,.0056)
road.wrapS=road.wrapT=T.RepeatWrapping;road.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
let sun=new T.DirectionalLight(0xffc68a,4.1);sun.position.set(-20,9,-28);s.add(sun,new T.HemisphereLight(0xe4ebff,0x655650,.85))
function add(g,m,parent=s){let o=new T.Mesh(g,m);parent.add(o);return o}
let basic=color=>new T.MeshBasicMaterial({color}),metal=color=>new T.MeshStandardMaterial({color,metalness:.6,roughness:.36})
const path=()=>0,yaw=()=>0
const circuit=new T.Group(),land=new T.Group();s.add(circuit,land)
const free=true;let camYaw=0
circuit.visible=false
const ny=await nydata(),cityMap=world(land,road,ny,software),drawMap=atlas($('map'),$('chart'),ny)
const roadSpawn=(x,d,a)=>{
 let [X,D,A]=ny.closest(x,d,1,a)||[465,1852,.24]
 for(let i=0;i<=60;i+=3){
 const xx=X+sin(A)*i,dd=D+Math.cos(A)*i
 if([-2,-1.04,0,1.04,2].every(k=>!ny.collide(xx+sin(A)*k,dd+Math.cos(A)*k)))return [xx,dd,A]
 }
 return [465,1852,.24]
}
const startNY=roadSpawn(...places[0].slice(1))
function zone(x,d){if(d>5720)return "Jalur Desa";if(d>5110)return "Taman Elm";let a=ny.closest(x,d,5);return a&&a[4]<45?a[3].slice(0,23):'New York'}
cityMap.stream(...startNY)
s.fog.density=.0036
const map=mapHUD($('map'))
let camOffset=0
async function loadCar(str){let data=await new Response(new Blob([Uint8Array.from(atob(str),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
return (await new GLTFLoader().parseAsync(data,'')).scene}
let original=await veyron(),small=await loadCar('SMALLDATA')
let tex=document.createElement('canvas');tex.width=tex.height=256;let ctx=tex.getContext('2d');let pixels=ctx.createImageData(256,256)
for(let i=0;i<65536;i++){
 let xx=(i%256-127.5)/128,zz=(Math.floor(i/256)-127.5)/128
 const r=Math.pow((xx/.61)**4+(zz/.66)**4,.25)
 const tire=Math.exp(-(((Math.abs(xx)-.54)/.13)**2+((zz-(zz<0?-.39:.49))/.146)**2))
 pixels.data[i*4+3]=Math.min(188,116*Math.exp(-1.7*r**4)+100*tire)
}
ctx.putImageData(pixels,0,0)
let cars=[0xff2106,0xffba00,0x116aff,0xffffff,0xff2106].map((color,i)=>{
let o=(i&&i!==4?small:original).clone();s.add(o);if(!o.userData.veyron)o.getObjectByName('body').material=new T.MeshPhysicalMaterial({color,metalness:.62,roughness:.22,clearcoat:1})
o.getObjectByName('glass').material=metal(0x101828);o.getObjectByName('lights_red').material=new T.MeshStandardMaterial({color:0xe10400,emissive:0xb00000})
let sh=add(new T.PlaneGeometry(3.25,6.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false}),o);sh.name='contactShadow';sh.rotation.x=-Math.PI/2;sh.position.y=.019;return o})
let heroCar=cars.shift();cars.unshift(cars.pop());let keys={},state=0,d=0,v=0,x=0,time=0,n=100,ai=[],rank,boost=0,muted=false,best=0
const vehicles=[heroCar,...cars],floorRotation=new T.Quaternion(),floorEuler=new T.Euler()
const shadows=vehicles.map(o=>o.getObjectByName('contactShadow')),tailLight=cars[0].getObjectByName('lights_red'),sunVec=new T.Vector3(-19,11,-28)
const updateDay=cycle(s,sun,sunVec,sky,$("daytime"))
let hours=5.7
let p={},dustIndex=0,emit=0
r.shadowMap.enabled=!software;r.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.setScalar(software?512:1024)
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:90})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.bias=-.00025;s.add(sun.target)
for(let car of [heroCar,...cars]){
 car.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.renderOrder=-2;o.castShadow=!car.userData.veyron||['body','side','glass'].includes(o.name);o.receiveShadow=true}})
 let lamp=car.getObjectByName('lights_red');lamp.material=lamp.material.clone()
}
let halo=document.createElement('canvas');halo.width=halo.height=128
let brush=halo.getContext('2d'),gradient=brush.createRadialGradient(64,64,0,64,64,64)
gradient.addColorStop(0,'#ffffffde');gradient.addColorStop(.54,'#ffffff55');gradient.addColorStop(1,'#ffffff00')
brush.fillStyle=gradient;brush.fillRect(0,0,128,128)
let plume=new T.CanvasTexture(halo)
const fx=upgrades(s,cars,heroCar,plume)
let dust=Array.from({length:48},()=>{
 let o=new T.Sprite(new T.SpriteMaterial({map:plume,transparent:true,depthWrite:false,color:0xe7e1da}))
 o.visible=false;s.add(o);return o
})
function tireSmoke(dt){
 emit+=dt
 while(emit>.032){
 emit-=.032
 if(!p.drift)continue
 for(let side of [-1,1]){
 let o=dust[dustIndex++%dust.length];o.visible=true;o.life=.66
 o.position.set(side*.875,.18,1.53).applyQuaternion(cars[0].quaternion).add(cars[0].position)
 }}
 for(let o of dust)if(o.visible){
 o.life-=dt;o.visible=o.life>0;o.position.x+=p.cross*dt*.29;o.position.y+=dt*.73
 o.scale.setScalar(.55+(.66-o.life)*2.5);o.material.opacity=o.life*.65
 }
}

const p1=mclaren(),player=cars[0],stock=[...player.children].filter(o=>o.name!=='contactShadow'&&!o.isSprite)
player.add(p1)
sceneRainSetup()
function sceneRainSetup(){s.traverse(o=>{if(o.isLight)o.layers.enable(1)});player.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.layers.enable(1)})}
const renderRain=weather(r,s,cityMap.asphalt,software)
const studio=showroom(r,s.environment,p1,heroCar)
const updateCoat=liveCoat(r,s,player,software)
let selected=0
function selectCar(i){
 studio.choose(i)
 selected=i
 p1.visible=!i
 stock.forEach(o=>o.visible=!!i)
 for(const sprite of player.children)if(sprite.isSprite)sprite.position.y=i?.346:.565
 $('menu').classList.toggle('eb',!!i)
 $('orange').setAttribute('aria-pressed',!i)
 $('blue').setAttribute('aria-pressed',!!i)
 $('num').textContent=i?'02':'01'
 $('title').textContent=i?'VEYRON':'P1'
 $('tag').textContent=i?'BUGATTI':'McLAREN'
 $('spec').textContent=i?'8.0 L W16 QUAD TURBO':'3.8 L V8 HYBRID'
 $('drive').textContent=i?'AWD':'RWD'
 $('hp').textContent=i?'1001':'916'
 $('cabin').classList.toggle('p1',!i)
 $('modelName').textContent=i?'VEYRON 16.4':'McLAREN P1'
 $('badge').style.display=i?'':'none'
 $('pBadge').style.display=i?'none':''
 try{localStorage.redlineCar=String(i)}catch{}
}
$('orange').onclick=()=>selectCar(0)
$('blue').onclick=()=>selectCar(1)
function show(play){$('menu').hidden=play;$('race').hidden=!play;soundFX.audible(play&&!muted);if(!play){keys={};studio.reset()}}
function relocate(x,d,angle){
 reset(p,path,yaw,d,x);p.angle=camYaw=angle;p.reverse=false;keys={};boost=0
 cityMap.stream(x,d);fx.reset();dust.forEach(o=>o.visible=false)
}
function seeMap(){
 if(!free||state!==1)return
 if($('atlas').open){$('atlas').close();return}
 keys={};soundFX.audible(false);drawMap(p,true);$('atlas').showModal()
}
$('atlas').onclose=()=>{soundFX.audible(state===1&&!muted);prev=performance.now();windowStart=0;keys={}}
$('map').onclick=$('openMap').onclick=seeMap
$('closeMap').onclick=()=>$('atlas').close()
for(let [name,x,z,a] of places){
 let button=document.createElement('button');button.textContent=name
 button.onclick=()=>{relocate(...roadSpawn(x,z,a));$('atlas').close()}
 $('places').append(button)
}
function pause(){if(state!==1)return;state=2;show(false);$('start').textContent='LANJUT  »'}
$('pause').onclick=pause;onblur=pause
$('sound').onclick=()=>{$('sound').textContent=(muted=!muted)?'SUARA OFF':'SUARA ON';soundFX.audible(!muted&&state===1&&!$('atlas').open)}
$('info').onclick=()=>$('help').showModal()
$('start').onclick=()=>{
soundFX.start()
if(state!==2){camOffset=0;$('direction').hidden=true;fx.reset();boost=0;p={lat:0,slip:0,lock:0,t:0};dust.forEach(o=>o.visible=false);d=v=x=time=0;n=100;ai=[10,23,36];p.damage=0;reset(p,path,yaw);rivals=ai.map((d,i)=>({d,lane:(i-1)*4.8,kick:0,push:0}))}
if(free&&state!==2){rivals=[];relocate(...startNY)}
document.body.classList.toggle('free',free);$('openMap').hidden=!free
windowStart=0;hudTime=-100;state=1;show(true)}
cabin($("cabin"))
try{selected=Number(localStorage.redlineCar==='1')}catch{}
selectCar(selected)
let lastGauges=-100,cockpit=false
let orbit=false,az=0,height=2.1,dragging=null
function orbitMode(on){
 orbit=on;az=0;height=2.1;dragging=null
 $('orbit').classList.toggle('active',on)
}
$('orbit').onclick=()=>{if(cockpit)$('camera').click();orbitMode(!orbit);$('orbit').blur()}
addEventListener('pointerdown',e=>{
 if(!orbit||state!==1||$('atlas').open||e.target.closest('button,a,#map'))return
 dragging={id:e.pointerId,x:e.clientX,y:e.clientY}
})
addEventListener('pointermove',e=>{
 if(dragging?.id!==e.pointerId)return
 az+=(e.clientX-dragging.x)*Math.PI*2/innerWidth
 height=clamp(height+(e.clientY-dragging.y)*8/innerHeight,.55,6)
 dragging.x=e.clientX;dragging.y=e.clientY
})
for(const name of ['pointerup','pointercancel'])addEventListener(name,e=>{if(dragging?.id===e.pointerId)dragging=null})
$('camera').onclick=()=>{
 orbitMode(false)
 cockpit=!cockpit
 $('camera').textContent=cockpit?'LUAR':'KOKPIT'
 $('camera').setAttribute('aria-pressed',String(cockpit))
 $('cabin').hidden=!cockpit
 $('camera').blur()
}
const controlCode=e=>e.key==='Shift'?(e.code==='ShiftRight'||e.location===2?'ShiftRight':'ShiftLeft'):e.code
onkeydown=e=>{if(state===1&&!$("atlas").open&&!e.repeat&&["KeyT","KeyO"].includes(e.code)){$(e.code==="KeyT"?"daytime":"orbit").click();return}if(state!==1&&!$('help').open){if(['ArrowLeft','ArrowRight'].includes(e.code)){selectCar(1-selected);return}if(e.code==='Enter'&&document.activeElement===document.body){$('start').click();return}}if(e.code==="KeyC"&&!e.repeat&&state===1&&!$("atlas").open){$("camera").click();return}if(e.code==="KeyV"&&!e.repeat){$("sound").click();return}if(e.code==="KeyM"&&!e.repeat){seeMap();return}if($("atlas").open)return;keys[controlCode(e)]=1;if(e.code==='KeyR'&&!e.repeat)recover();if(e.code==='KeyP'&&!e.repeat)state===2?$('start').click():pause()}
onkeyup=e=>keys[controlCode(e)]=0
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1};b.onlostpointercapture=()=>keys[b.dataset.k]=0})
let rivals=[]
function recover(){
 if(state!==1)return
 $('direction').hidden=true;keys={};$('slide').textContent=''
 if(free){relocate(...roadSpawn(p.x,p.d,p.angle));return}
 let at=Math.max(0,d-2)
 while(rivals.some(o=>Math.abs(o.d-at)<6&&Math.abs(o.lane-x)<2.8))at-=6
 reset(p,path,yaw,at,clamp(x,-5,5))
 boost=0;fx.reset();dust.forEach(o=>o.visible=false)
}
$('direction').onclick=recover
$('recover').onclick=()=>{recover();$('recover').blur()}
let hudTime=-100,prev=performance.now()
function frame(now){
let dt=clamp((now-prev)/1000,0,.12);prev=now
if($('atlas').open){requestAnimationFrame(frame);return}
if(state!==1){studio.draw(now);prev=now;requestAnimationFrame(frame);return}
let portrait=c.aspect<1,hero=false
if(state===1){
tune(now)
let steer=+(!!(keys.ArrowRight||keys.KeyD))-(!!(keys.ArrowLeft||keys.KeyA)),brake=keys.ArrowDown||keys.KeyS
const handbrake=!!(keys.ShiftLeft||keys.ShiftRight)
$('driftKey').classList.toggle('held',handbrake)
let gas=!!(keys.ArrowUp||keys.KeyW)
$('gas').classList.toggle('held',gas&&!brake)
$('brake').classList.toggle('held',!!brake)
if(!free&&time===0&&(!gas||brake))dt=0
if(!free||time||gas||brake)time+=dt;let active=!p.reverse&&gas&&keys.Space&&n>0&&!brake
boost+=((active?1:0)-boost)*(1-Math.exp(-dt*(active?6:brake?16:4.8)))
n=clamp(n+dt*(active?-23:keys.Space?0:6),0,100)

let count=Math.max(1,Math.ceil(dt*120))
for(let i=0;i<count;i++)step(p,dt/count,steer,brake,handbrake,boost,yaw,path,rivals,gas,free?cityMap:null)
d=p.d;x=p.x;v=p.v
soundFX.update(p,gas,brake,boost,free)
if(p.hit){p.hit=0;hudTime=-100}
if(free)cityMap.stream(x,d)
const hud=now-hudTime>=66||state!==last
if(hud){
hudTime=now
$('crash').style.opacity=p.shake
$('damage').textContent=(p.absTime>0?'ABS • ':'')+'KERUSAKAN '+Math.round(p.damage)+'%'
$('damage').style.color=p.damage>50?'#ff8a62':'white'
if(free){
 drawMap(p)
 $('wind').textContent=p.reverse?'MUNDUR':(Math.hypot(x,d)>0?'NYC  /  '+['U','TL','T','TG','S','BD','B','BL'][(Math.round(p.angle*4/Math.PI)%8+8)%8]:'')
}else{
map(d,ai)
$('laps').textContent='LAP '+Math.min(2,1+Math.floor(d/lap))+' / 2'
let next=ramps.find(([at])=>at>d)
$('wind').textContent=next&&next[0]-d<130?'RAMP '+(next[1]<0?'KIRI':next[1]>0?'KANAN':'TENGAH')+' · '+Math.ceil(next[0]-d)+' M':''
const bend=curve(d+Math.min(74,22+v*.85))
if(Math.abs(bend)>.007&&!p.air)$('wind').textContent=(Math.abs(bend)>.012?'TAJAM ':'BELOK ')+(bend>0?'KANAN →':'← KIRI')
}
$('rack').textContent='BAN '+(p.delta<0?'← ':p.delta>0?'→ ':'')+(Math.abs(p.delta)*180/Math.PI).toFixed(1)+'°'+(p.drift&&p.delta*p.slip<0?' · KONTRA':'')
const wrongWay=!free&&Math.cos(p.angle-p.slip+yaw(d))<0
$('direction').hidden=!wrongWay
$('slide').textContent=wrongWay?'SALAH ARAH':time===0?'TAHAN GAS':p.flash>0?'BENTURAN':p.air?'LOMPAT  '+p.y.toFixed(1)+' M':p.drift?'DRIFT  '+Math.round(Math.abs(p.slip)*57.3)+'°':handbrake?(v<=10?'GAS > 36 KM/J':'BELOK UNTUK DRIFT'):''
}
p1.userData.lamps.emissiveIntensity=tailLight.material.emissiveIntensity=brake||p.drift?4:.65
rivals.forEach(({d:z,lane},i)=>{
ai[i]=z;let o=cars[i+1];o.visible=Math.abs(z-d)<370;o.position.copy(point(z,lane,rivals[i].y));o.rotation.set(rivals[i].pitch,-heading(z),0,'YXZ');shadows[i+2].visible=!rivals[i].air})
rank=1+ai.filter(a=>a>d).length
if(hud||d>=finish){$('pos').textContent=rank+' / 4';$('speed').textContent=Math.round(v*3.6);$('bar').value=n;$('dist').innerHTML=free?zone(x,d).toUpperCase():'<b>'+Math.max(0,Math.ceil(finish-d))+' M</b><br>'+time.toFixed(2)+' S'}
cars[0].rotation.set(p.pitch+p.accel*.0015,-(free?0:heading(d))-p.angle,p.tire*.002,'YXZ')
}
heroCar.visible=hero;cars[0].visible=!hero&&!cockpit;let car=hero?heroCar:cars[0]
if(hero){
cars.slice(1).forEach(o=>o.visible=false);car.position.set(free?startNY[0]:0,0,free?-startNY[1]:0);car.rotation.y=free?-startNY[2]:0
c.position.set(-5,1.45,portrait?7:4.65).applyQuaternion(car.quaternion).add(car.position);c.lookAt(car.position.x,portrait?1.55:.8,car.position.z);c.fov=portrait?58:42;c.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.176,portrait?-innerHeight*.12:-innerHeight*.056,innerWidth,innerHeight)
}else{
if(free)car.position.set(x,0,-d);else car.position.copy(point(d,x,p.y));shadows[1].visible=!p.air;if(state===1){fx.show();fx.update(dt,p,boost,[p.reverse?-v:v,...rivals.map(o=>o.speed)]);tireSmoke(dt)};c.clearViewOffset()
if(!selected&&!cockpit)for(const {pivot,w,rear,side,radius} of p1.userData.axles){
 w.rotation.order='YXZ'
 pivot.rotation.y=rear?0:-(side<0?p.left:p.right)
 w.rotation.x-=(p.reverse?-v:v)*dt/radius
}
if(cockpit){
 c.position.set(-.34,1.06+p.shake*.032*sin(now*.079),.08).applyQuaternion(car.quaternion).add(car.position)
 c.rotation.set(p.pitch*.76-.119,car.rotation.y+p.slip*.52,-p.tire*.001,'YXZ')
 camYaw=p.angle-p.slip*.78
 $('rim').setAttribute('transform','rotate('+p.delta*420+')')
 if(now-lastGauges>=50){
 lastGauges=now
 const engine=soundFX.engine
 const rotateDial=(id,f)=>$(id).setAttribute('transform','rotate('+(-135+270*clamp(f,0,1))+')')
 rotateDial('rev',engine.rpm/8000)
 rotateDial('speedDial',v*3.6/420)
 rotateDial('powerDial',engine.power/1000)
 rotateDial('boostDial',n/100)
 rotateDial('healthDial',1-p.damage/100)
 $('dial').textContent=Math.round(v*3.6)
 $('gearBox').textContent=engine.gear
 const clock=new Date(2000,0,1,Math.floor(hours),Math.floor(hours*60)%60)
 $('hours').setAttribute('transform','rotate('+(clock.getHours()*30+clock.getMinutes()/2)+' 0 49)')
 $('minutes').setAttribute('transform','rotate('+clock.getMinutes()*6+' 0 49)')
 }
}else if(orbit){
 az+=dt*1.8*((keys.KeyE||0)-(keys.KeyQ||0))
 const a=p.angle+az,sx=sin(a),cz=Math.cos(a)
 let back=portrait?7:5.35
 while(back>1.5&&cityMap.collide(x-sx*back,d-cz*back))back-=.3
 c.position.set(x-sx*back,height,-d+cz*back)
 c.lookAt(x,.61,-d)
 camYaw=p.angle
}else if(free){
 camYaw+=(p.angle-p.slip*.78-camYaw)*(1-Math.exp(-dt*7))
 const sx=sin(camYaw),cz=Math.cos(camYaw)
 let back=6.35
 while(back>1.5&&cityMap.collide(x-sx*back,d-cz*back))back-=.35
 c.position.set(x-sx*back,2.35+p.shake*.14*sin(now*.08),-d+cz*back)
 c.lookAt(x+sx*8,.45,-d-cz*8)
}else{
camOffset+=(clamp((p.angle-p.slip)*2.6+p.slip*.48,-1.1,1.1)-camOffset)*(1-Math.exp(-dt*5))
c.position.copy(point(d-6.25,x*.97-camOffset+p.shake*.22*sin(now*.1),2.5+p.y*.85+p.shake*.2*sin(now*.074)))
c.lookAt(point(d+12,x*.8+camOffset*.28,.47+p.y*.7))
}
c.rotateZ(-p.tire*.0025+p.shake*.04*sin(now*.056));c.fov+=((cockpit?64:54)+v*.09+boost*6+(portrait?17:0)-c.fov)*(1-Math.exp(-dt*8))}
if(hero)fx.hide();if(hero)dust.forEach(o=>o.visible=false)
for(let i=0;i<vehicles.length;i++)if(vehicles[i].visible){
 let vehicle=vehicles[i],sh=shadows[i]
 sh.quaternion.copy(vehicle.quaternion).invert().multiply(floorRotation.setFromEuler(floorEuler.set(-Math.PI/2,vehicle.rotation.y,0,'YXZ')))
}
hours=updateDay(dt,car,c)
sun.target.position.copy(car.position);sun.position.copy(car.position).add(sunVec)
c.updateProjectionMatrix()
if(state===1||dirty||state!==last){
 const quality=auto&&free?Math.max(.58,scale):1
 if(!hero&&!cockpit)updateCoat(now,free?cityMap:null)
 if(free){
  s.fog.density=.0036/Math.sqrt(quality)
  cityMap.prepare(c,state===1,quality,r.shadowMap.enabled)
 }
 r.shadowMap.autoUpdate=false
 r.shadowMap.needsUpdate=state!==1||!free||quality>.87||now-lastShadow>=32
 if(r.shadowMap.needsUpdate)lastShadow=now
 renderRain(c,p,dt,now,cockpit,orbit)
}
dirty=false;last=state;requestAnimationFrame(frame)}
let lastShadow=-100,dirty=true,last=-1;addEventListener('resize',()=>dirty=true);frame(performance.now());$('start').disabled=false;$('start').textContent='MULAI JELAJAH　 »'
}
run().catch(e=>{console.error(e);$('start').textContent='PERIKSA WEBGL 2'})
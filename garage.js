import {lounge} from "./lounge.js"
import * as T from 'three'
export function showroom(renderer,env,p1,bugatti){
 const menu=document.getElementById('menu'),photos=[...menu.querySelectorAll('.photo')]
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,100)
 const softbox=document.createElement('canvas')
 softbox.width=1024;softbox.height=512
 const ctx=softbox.getContext('2d')
 ctx.drawImage(env.image,0,0,1024,512)
 ctx.fillStyle='#080e18a8';ctx.fillRect(0,0,1024,512)
 for(let i=0;i<8;i++){
  ctx.fillStyle=i%3?'#ecf7ff':'#fff2d5'
  ctx.fillRect(i*128+12,106,98,22)
  ctx.fillRect(i*128+18,172,9,78)
  ctx.fillRect(i*128+10,138,103,5)
 }
 scene.environment=new T.CanvasTexture(softbox)
 scene.environment.mapping=T.EquirectangularReflectionMapping
 scene.environment.colorSpace=T.SRGBColorSpace
 scene.environmentIntensity=1.25
 scene.background=new T.Color(0x121117)
 const cars=[p1.clone(),bugatti.clone()]
 for(const o of cars){o.position.set(0,0,0);scene.add(o);o.traverse(m=>{m.castShadow=false;m.receiveShadow=false})}
 const floor=new T.Mesh(new T.CylinderGeometry(3.37,3.42,.11,100),new T.MeshStandardMaterial({color:0x222734,metalness:.65,roughness:.36}))
 floor.position.y=-.06;scene.add(floor)
 lounge(scene,floor)
 const rim=new T.Mesh(new T.TorusGeometry(3.36,.016,6,120),new T.MeshBasicMaterial({color:0xffdfa4}))
 rim.rotation.x=Math.PI/2;rim.position.y=-.009;scene.add(rim)
 const shade=bugatti.getObjectByName('contactShadow').clone();cars[0].add(shade)
 scene.add(new T.HemisphereLight(0xffffff,0x636778,1.35))
 for(const [x,y,z,color] of [[4,5,3,0xeefaff],[-3,3,-4,0xffddad]]){
  const key=new T.DirectionalLight(color,3);key.position.set(x,y,z);scene.add(key)
 }
 let active=-1,start=0,last=-1,elapsed=0
 const file=document.getElementById('photoInput'),button=document.getElementById('usePhoto')
 let original=''
 button.onclick=()=>{
  if(original){
   URL.revokeObjectURL(original);original=''
   photos[0].style.backgroundImage=''
   menu.classList.remove('custom')
   button.textContent='FOTO P1'
   file.value=''
   reset()
  }else file.click()
 }
 file.onchange=async()=>{
  if(!file.files.length)return
  const url=URL.createObjectURL(file.files[0]),img=new Image()
  img.src=url
  try{await img.decode()}catch{URL.revokeObjectURL(url);button.textContent='COBA LAGI';return}
  original=url
  photos[0].style.backgroundImage='url("'+url+'")'
  menu.classList.add('custom')
  button.textContent='3D P1'
  reset()
 }
 function reset(){
  start=performance.now();elapsed=0;last=-1;menu.classList.remove('orbit')
 }
 function choose(i){
  if(i===active)return
  const prev=active
  active=i
  reset()
  for(const [k,node] of photos.entries()){
   node.getAnimations().forEach(a=>a.cancel())
   node.style.transform=k===i?'translateX(0)':'translateX(-100%)'
   if(prev!==-1)node.animate([{transform:k===i?'translateX(100%)':'translateX(0)'},{transform:node.style.transform}],{duration:820,easing:'cubic-bezier(.65,0,.35,1)'})
  }
  if(prev!==-1)menu.querySelector('main').animate([{opacity:0,transform:'translate(55px,-50%)'},{opacity:1,transform:'translate(0,-50%)'}],{duration:720,easing:'ease-in-out'})
 }
 function draw(now){
  if((original&&active===0)||now-start<3300||document.hidden||document.getElementById('help').open){last=-1;return}
  if(last>=0)elapsed+=Math.min(1000,now-last)
  last=now
  const wide=innerWidth/innerHeight>1.25
  cam.aspect=innerWidth/innerHeight
  cam.fov=active?32:20
  const dist=Math.max(8.4,(wide?13.8:9.8)/cam.aspect)*(active?1:1.59)
  cam.position.set(0,(active?1.95:1.11)+.24*Math.sin(elapsed*.00032),dist)
  cam.lookAt(0,.64,0)
  cam.setViewOffset(innerWidth,innerHeight,wide?-innerWidth*.145:0,0,innerWidth,innerHeight)
  scene.environmentIntensity=active?1.25:1.85
  cars[0].visible=!active;cars[1].visible=!!active
  const angle=(active?Math.PI*.7:2.48)+elapsed*Math.PI/12000
  cars[active].rotation.set(0,angle,0)
  renderer.render(scene,cam)
  menu.classList.add('orbit')
 }
 return {choose,draw,reset}
}

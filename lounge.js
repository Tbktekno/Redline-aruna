import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Periodic height field drives both the grain and the polished finish.
function surface(wood,repeat){
 const n=512,N=n*n,h=new Float32Array(N)
 const [base,norm,rough]=Array.from({length:3},()=>new Uint8Array(N*4))
 const {sin,cos,PI}=Math
 for(let i=0;i<N;i++){
  const x=i%n*2*PI/n,y=(i>>9)*2*PI/n
  const u=x+.035*sin(y+sin(x*7))+.012*sin(3*y+x*9)
  const vein=x*2+y+sin(x+y*2)+.31*sin(x*6-y*4)+.09*sin(x*19+y*15)+.036*sin(x*37-y*61)
  const v=wood?.48+.19*sin(u*24)+.1*sin(u*117)+.07*sin(u*75+y):
   .32+.12*sin(vein)+.07*cos(3*vein)+.48*Math.exp(-32*Math.abs(sin(vein)))
  h[i]=v+.12*(Math.random()-.5)
  const c=wood?[44+94*v,21+59*v,11+37*v]:[13+60*v,16+61*v,20+62*v]
  base.set([...c,255],4*i)
  rough.set([255,140+95*h[i],255,255],4*i)
 }
 for(let i=0;i<N;i++){
  const dx=h[i]-h[i%512===511?i-511:i+1],dy=h[i]-h[(i+n)%N]
  norm.set([128+dx*65,128+dy*65,254,255],4*i)
 }
 function texture(bytes){
  const t=new T.DataTexture(bytes,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat)
  t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter
  t.anisotropy=4;t.needsUpdate=true
  return t
 }
 const map=texture(base);map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,normalMap:texture(norm),roughnessMap:texture(rough),roughness:wood?.68:.43,metalness:wood?.06:.24})
}

export function lounge(scene,floor){
 const stone=surface(false,[2,1]),wood=surface(true,[1,1])
 floor.material=stone
 const brass=new T.MeshStandardMaterial({color:0xbb8548,metalness:.86,roughness:.24})
 const ink=new T.MeshStandardMaterial({color:0x09090e,roughness:.48})
 const light=new T.MeshBasicMaterial({color:0xffe2ad,toneMapped:false})
 function add(geometry,m,x,y,z){
  const o=new T.Mesh(geometry,m);o.position.set(x,y,z);scene.add(o);return o
 }
 function box(m,x,y,z,w,h,d){return add(new T.BoxGeometry(w,h,d),m,x,y,z)}
 box(stone,0,-.19,0,32,.14,32)
 box(ink,0,2,-5.3,32,4.4,.22)
 box(stone,0,2,-5,7,4.2,.32)
 box(ink,0,4.05,0,32,.1,22)
 for(const side of [-1,1]){
  box(wood,side*7.6,2,-5.08,8,4.2,.2)
  const slats=new T.InstancedMesh(new T.BoxGeometry(.067,4.2,.16),ink,51)
  for(let i=0;i<51;i++)slats.setMatrixAt(i,new T.Matrix4().makeTranslation(side*(3.69+i*.155),2,-4.93))
  scene.add(slats)
  box(brass,side*3.5,2,-4.81,.075,4.2,.09)
  box(light,side*3.57,2,-4.86,.035,4.2,.06)
  for(const x of [3.62,6.5]){
   const glow=new T.PointLight(0xffae56,4,3)
   glow.position.set(side*x,1.9,-4.35);scene.add(glow)
  }
  box(ink,side*10,2,0,.2,4.3,15)
 }
 box(brass,0,.02,-4.75,20,.22,.16)
 box(light,0,.15,-4.75,20,.025,.1)
 for(const [radius,y,mat,width] of [[3.4,-.065,brass,.05],[3.65,-.115,brass,.018],[3.93,3.18,brass,.09],[3.9,3.1,light,.055],[3.62,3.1,light,.018]]){
  add(new T.TorusGeometry(radius,width,10,160),mat,0,y,0).rotation.x=Math.PI/2
 }
 const sign=document.createElement('canvas');sign.width=1024;sign.height=192
 const ctx=sign.getContext('2d')
 ctx.fillStyle='#ffe2af';ctx.textAlign='center';ctx.font='italic 900 112px sans-serif'
 ctx.shadowColor='#ffab42';ctx.shadowBlur=12
 ctx.fillText('/// REDLINE',512,113)
 ctx.font='28px sans-serif';ctx.fillText('P R I V A T E    C O L L E C T I O N',512,167)
 const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
 add(new T.PlaneGeometry(4.4,.825),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}),0,2.06,-4.82)
 const mirror=new Reflector(new T.CircleGeometry(3.34,128),{textureWidth:512,textureHeight:320,multisample:0,color:0x999999})
 mirror.rotation.x=-Math.PI/2;mirror.position.y=-.003
 mirror.material.transparent=true;mirror.material.depthWrite=false
 mirror.material.fragmentShader=mirror.material.fragmentShader.replace('color ), 1.0 );','color ), 0.25 );')
 scene.add(mirror)
}

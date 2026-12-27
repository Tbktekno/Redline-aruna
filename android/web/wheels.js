import * as T from 'three'
function texture(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function upgrades(scene,cars,hero,plume){
 const tread=texture(2048,512,c=>{
 c.fillStyle='#212126';c.fillRect(0,0,2048,512)
 for(let y of [32,61,100,161,223,289,351,412,451,480]){
 c.fillStyle='#37373a';c.fillRect(0,y-2,2048,2)
 c.fillStyle='#08090b';c.fillRect(0,y,2048,y>115&&y<400?10:4)}
 for(let i=-32;i<2080;i+=32)for(let a of [-1,1]){
 c.strokeStyle='#09090c';c.lineWidth=5;c.beginPath();c.moveTo(i,256+a*42);c.lineTo(i+16,256+a*90);c.lineTo(i+19,256+a*153);c.stroke()}
 for(let x=40;x<2048;x+=512){c.fillStyle='#47474b';c.font='bold 23px Arial';c.fillText('ARUNA   •   SPORT   305/30 R20',x,91)}
 })
 const rubber=new T.MeshStandardMaterial({map:tread,roughness:.77,bumpMap:tread,bumpScale:.0025})
 const profile=[[.267,-.113],[.281,-.121],[.294,-.125],[.316,-.126],[.336,-.122],[.349,-.114],[.355,-.103],[.357,-.091],[.358,-.07],[.358,-.042],[.358,0]]
 const tire=new T.LatheGeometry([...profile,...profile.slice(0,-1).reverse().map(([r,x])=>[r,-x])].map(v=>new T.Vector2(...v)),96)
 tire.rotateZ(-Math.PI/2)
 let sets=[...cars,hero].map(car=>['fl','fr','rl','rr'].map((id,i)=>{
 let wheel=car.getObjectByName('wheel_'+id),pivot=new T.Group()
 pivot.position.copy(wheel.getWorldPosition(new T.Vector3()));car.add(pivot);pivot.attach(wheel)
 wheel.traverse(o=>{if(o.name.startsWith('tire'))o.visible=false})
 let ring=new T.Mesh(tire,rubber);if(car.userData.veyron){let radius=i<2?.366:.384;ring.scale.set(i<2?1.1:1.45,radius/.358,radius/.358)}else ring.scale.x=i<2?.91:1;ring.castShadow=ring.receiveShadow=true;wheel.add(ring)
 let rim=wheel.getObjectByName('rim_'+id)
 rim.material=new T.MeshStandardMaterial({color:0xb9bcc1,metalness:.84,roughness:.24})
 return {pivot,wheel,base:pivot.position.clone(),phase:0}
 }))
 const active=sets.slice(0,4);let player=cars[0],jets=[]
 for(let i=-1;i<=1;i++)for(let k=0;k<9;k++){
 let glow=new T.Sprite(new T.SpriteMaterial({map:plume,color:k<2?0x9cefff:0x187aff,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 glow.position.set(.074*i,.346,2.24);player.add(glow);jets.push({glow,k,i})}
 let pool=new T.Mesh(new T.PlaneGeometry(1.95,3),new T.MeshBasicMaterial({map:plume,color:0x007aff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 pool.rotation.x=-Math.PI/2;scene.add(pool)
 let ink=texture(128,128,c=>{
 for(let i=0;i<128;i++){
 let a=Math.min(1,i/12,(127-i)/12)*(.75+.25*Math.random())
 if([21,49,78,106].some(n=>Math.abs(i-n)<3))a*=.32
 c.fillStyle='rgba(9,8,10,'+a+')';c.fillRect(i,0,1,128)}
 })
 let geo=new T.BufferGeometry(),capacity=1800,xyz=new T.BufferAttribute(new Float32Array(capacity*18),3),uv=new T.BufferAttribute(new Float32Array(capacity*12),2)
 geo.setAttribute('position',xyz);geo.setAttribute('uv',uv)
 for(let i=0;i<capacity;i++)uv.array.set([0,0,1,0,0,1,0,1,1,0,1,1],i*12)
 let marks=new T.Mesh(geo,new T.MeshBasicMaterial({map:ink,opacity:.83,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
 marks.frustumCulled=false;scene.add(marks);geo.setDrawRange(0,0)
 let prev=null,idx=0
 function reset(){prev=null;idx=0;geo.setDrawRange(0,0);pool.visible=false}
 function update(dt,p,boost,speeds){
 active.forEach((set,j)=>cars[j].visible&&set.forEach(({pivot,wheel,base},i)=>{
 let steer=!j&&i<2?-(i===0?p.left:p.right):0
 pivot.rotation.y=steer
 let speed=speeds[j]
 if(!j){
 pivot.position.y=base.y-base.x*player.rotation.z+base.z*(player.rotation.x-p.pitch)
 speed=(speed-base.x*p.turn)/Math.cos(steer)
 if(p.brakeSlip[i])speed*=1-p.brakeSlip[i];else if(i>=2&&p.drift)speed*=1+Math.abs(p.slip)*.7}
 wheel.rotation.x-=speed*dt/(j?.358:base.y)
 }))
 for(let {glow,k,i} of jets){
 let f=k/9
 glow.visible=boost>.01;glow.position.z=2.24+f*boost*(.98+.08*Math.sin(p.t*28+i))
 glow.material.opacity=boost*(1-f)**1.4;glow.scale.setScalar((.21+.17*f)*(.6+.4*boost))}
 pool.visible=boost>.01&&!p.air;pool.position.set(0,0,2.8).applyQuaternion(player.quaternion).add(player.position);pool.position.y=.032;pool.rotation.z=player.rotation.y;pool.material.opacity=.62*boost
 if(!p.drift){prev=null;return}
 let ends=sets[0].slice(2).map(({pivot})=>[-.177,.177].map(dx=>{
 let a=pivot.position.clone();a.x+=dx;a.y=0;a.applyQuaternion(player.quaternion).add(player.position);a.y=.03;return a}))
 if(prev)for(let j=0;j<2;j++){
 let [a,b]=prev[j],[c,d]=ends[j]
 if(a.distanceTo(c)>13)continue
 let start=(idx++%capacity)*6
 ;[a,b,c,c,b,d].forEach((pt,i)=>xyz.setXYZ(start+i,pt.x,pt.y,pt.z))
 xyz.needsUpdate=true;geo.setDrawRange(0,Math.min(capacity,idx)*6)}
 prev=ends
 }
 return {reset,update,hide(){pool.visible=false;marks.visible=false},show(){marks.visible=true}}
}

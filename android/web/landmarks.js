import * as T from 'three'
export function landmarks(scene){
 const bridge=new T.Group();scene.add(bridge)
 bridge.position.set(-730.25,0,3324.75);bridge.rotation.y=-Math.atan2(727,-762.5)
 const box=new T.BoxGeometry(),t=new T.Object3D(),pieces=[]
 function beam(x,y,z,w,h,l,color,rx=0,rz=0){
 t.position.set(x,y,-z);t.rotation.set(rx,0,rz);t.scale.set(w,h,l);t.updateMatrix()
 pieces.push([t.matrix.clone(),new T.Color(color)])}
 beam(0,.006,526,32,.016,1052,0x474955)
 for(let side of [-1,1]){
 for(let x of [1,15.6])beam(side*x,.015,526,.16,.002,1052,0xf5edde)
 for(let z=5;z<1050;z+=12)for(let x of [5.8,10.7])beam(side*x,.015,z,.18,.002,5,0xffffff)
 }
 const rock=0xab8b6b,dark=0x494742,rust=0x776054
 for(let z of [284.5,770.5]){
 for(let x of [-18,0,18]){
 beam(x,21,z,4,46,11,rock);beam(x,43,z,5,4,12,0xc4a887)
 for(let i=1;i<45;i+=3)beam(x,i,z,4.12,.15,11.2,0x716151)}
 beam(0,38,z,39,9,11,rock);beam(0,43,z,41,1.1,12,0xdcc0a2)
 for(let sign of [-1,1]){
 for(let a of [-1,1])beam(sign*9+4*a,29,z,3,14,10,rock,0,a*.53)
 beam(sign*9,40,z,11,2,11.1,rust)}
 }
 for(let x of [-16.8,0,16.8]){
 beam(x,.59,526,1.3,1.25,1052,dark);beam(x,1.3,526,1.4,.18,1052,0xf6d7ac)
 function line(z,h,end,y,width){
 let d=end-z,v=y-h
 beam(x,(h+y)/2,(z+end)/2,width,width,Math.hypot(d,v),rust,Math.atan2(v,d))}
 const top=z=>z<284.5?3+40*(z/284.5)**2:z>770.5?3+40*((1056-z)/285.5)**2:5+38*((z-527.5)/243)**2
 for(let z=0;z<1056;z+=12){line(z,top(z),z+12,top(z+12),.58);beam(x,(top(z)+1)/2,z,.105,top(z)-1,.105,dark)}
 for(let z of [284.5,770.5])for(let a of [-1,1])for(let i=1;i<=8;i++)line(z,40,z+a*i*16,1.2,.12)
 }
 let o=new T.InstancedMesh(box,new T.MeshStandardMaterial(),pieces.length);pieces.forEach(([matrix,color],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,color)});o.castShadow=true;bridge.add(o)
 const ads=[['NYC','#ff2349','MIDTOWN'],['WAVE','#204cdf','FM   98.6'],['RL','#13131b','REDLINE'],['SHOW','#9b1ace','BROADWAY'],['24/7','#008c83','CITY LIGHTS']]
 for(let [i,[title,color,sub]] of ads.entries()){
 let canv=document.createElement('canvas');canv.width=512;canv.height=768
 let ctx=canv.getContext('2d'),g=ctx.createLinearGradient(0,0,512,768)
 g.addColorStop(0,color);g.addColorStop(1,'#110926');ctx.fillStyle=g;ctx.fillRect(0,0,512,768)
 ctx.strokeStyle=i===2?'#dcff31':'#fff5';ctx.lineWidth=12
 for(let k=0;k<11;k++){ctx.beginPath();ctx.arc(340,55,38*k+12,0,7);ctx.stroke()}
 ctx.fillStyle='white';ctx.textAlign='center';ctx.font='italic bold 170px Arial';ctx.fillText(title,256,525,478);ctx.font='bold 51px Arial';ctx.fillText(sub,256,624,476)
 let map=new T.CanvasTexture(canv);map.colorSpace=T.SRGBColorSpace
 let sign=new T.Mesh(new T.PlaneGeometry(11,16),new T.MeshBasicMaterial({map}))
 let a=.505,side=i%2?1:-1,z=[-11,4,15,27,33][i]
 sign.position.set(426+z*Math.sin(a)+side*11*Math.cos(a),13+(i%3)*3,-1896.5-z*Math.cos(a)+side*11*Math.sin(a))
 sign.rotation.y=-a-side*1.18;scene.add(sign)
 }
}

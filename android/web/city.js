import * as T from 'three'
export function city(scene,path,yaw,road){
 let seed=4829
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const blocks=[],cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.6,1,1,7),obj=new T.Object3D()
 function paint(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'))
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const facade=paint(2048,1024,c=>{
 for(let k=0;k<4;k++){
 c.save();c.translate(k*512,0)
 for(let y=0;y<16;y++)for(let x=0;x<8;x++){
 const X=x*64,Y=y*64
 c.fillStyle=['#374456','#ebe0d1','#a86b54','#7d989f'][k];c.fillRect(X,Y,64,64)
 c.fillStyle='#18202c';c.fillRect(X,Y,64,k===0?6:3)
 let m=[2,7,10,3][k],h=[51,43,45,56][k]
 let g=c.createLinearGradient(0,Y,0,Y+h)
 let lit=rand()<.18
 g.addColorStop(0,lit?'#f1a55d':'#203044');g.addColorStop(1,lit?'#ffefbe':['#7296aa','#577586','#9c8890','#72999e'][k])
 c.fillStyle=g;c.fillRect(X+m,Y+5,64-2*m,h)
 c.fillStyle='rgba(3,14,30,'+rand()*.66+')';c.fillRect(X+m,Y+5,64-2*m,h)
 c.fillStyle='#172537';c.fillRect(X+31,Y+5,2,h)
 c.fillStyle='#fff4cb42';c.fillRect(X+m,Y+5,2,h);c.fillRect(X,Y+61,64,2)
 if(rand()<.53){c.fillStyle='#0a122357';c.fillRect(X+m,Y+5,64-2*m,rand()*25)}
 }c.restore()}
 })
 const towers=new T.MeshStandardMaterial({map:facade,roughness:.35,metalness:.28,emissiveMap:facade,emissive:0x888888})
 const signs=paint(1024,1024,c=>{
 ;['NUSA  HOTEL','KOPI  PAGI','ARUNA','MOTORA','PASAR  KOTA','LUMEN','SAMUDRA','KINO  24'].forEach((name,i)=>{
 c.fillStyle=['#056065','#9c341c','#202134','#d93721','#295441','#281642','#1a3a5a','#b64452'][i];c.fillRect(0,i*128,1024,128)
 c.textAlign='center';c.font='bold 85px sans-serif';c.fillStyle='#fff1c8';c.shadowBlur=14;c.shadowColor='#ff9a56';c.fillText(name,512,i*128+94);c.shadowBlur=0
 })})
 const signage=new T.MeshBasicMaterial({map:signs}),solid=new T.MeshStandardMaterial({roughness:.72}),lights=new T.MeshBasicMaterial(),glazing=new T.MeshStandardMaterial({roughness:.19,metalness:.7})
 const ground=new T.Mesh(new T.PlaneGeometry(650,3800),new T.MeshStandardMaterial({color:0x373840}))
 ground.rotation.x=-Math.PI/2;ground.position.set(0,-.04,-1700);scene.add(ground)
 const leaf=new T.PlaneGeometry(1,1,2,9),p=leaf.attributes.position
 for(let i=0;i<p.count;i++){
 let t=.5-p.getY(i);p.setXYZ(i,t*3.9,Math.sin(t*3.05)*1.25-t*t,Math.sin(t*3.14)*p.getX(i)*1.22)}
 leaf.computeVertexNormals()
 const frond=paint(128,512,c=>{
 c.fillStyle='#ded994';c.fillRect(61,0,6,512)
 for(let i=-16;i<512;i+=10)for(let a of [-1,1]){
 let end=64+a*(47+14*Math.sin(i*37))
 c.beginPath();c.moveTo(64,i);c.lineTo(end,i+35);c.lineTo(end,i+38);c.lineTo(64,i+13)
 c.fillStyle=i%20===4?'#fffde5':'#dde6bc';c.fill()
 }})
 const foliage=new T.MeshStandardMaterial({map:frond,alphaTest:.43,side:T.DoubleSide,roughness:.76})
 const white=0xece6d5,coal=0x222b35
 for(let start=-80;start<3450;start+=120){
 const group=new T.Group(),near=new T.Group(),batches=new Map(),faces=[[],[]],uv=[[],[]]
 scene.add(group);group.add(near);blocks.push({start,group,near})
 function part(x,y,d,w,h,l,color,mat=solid,geo=cube,rot=yaw(d),detail=true,tilt=0){
 let key=[mat.id,geo.id,detail].join('/')
 if(!batches.has(key))batches.set(key,{mat,geo,detail,list:[]})
 obj.position.set(path(d)+x,y,-d);obj.rotation.set(0,rot,tilt,'YXZ');obj.scale.set(w,h,l);obj.updateMatrix()
 batches.get(key).list.push([obj.matrix.clone(),color])}
 function wall(x,y,d,w,h,rot,k,ad=0){
 const a=w*.5*Math.cos(rot),b=w*.5*Math.sin(rot),X=path(d)+x
 let pts=[[X-a,y,-d+b],[X+a,y,-d-b],[X+a,y+h,-d-b],[X-a,y+h,-d+b]]
 let u=ad?0:k/4,v=ad?1-(k+1)/8:0,du=ad?1:.25,dv=ad?.125:Math.min(1,h/52)
 for(let i of [0,1,2,0,2,3]){faces[ad].push(...pts[i]);uv[ad].push(u+.001+((i===1||i===2)?du-.002:0),v+.001+(i>1?dv-.002:0))}
 }
 let zone=Math.floor(Math.max(0,start+80)/840)%4
 for(let side of [-1,1]){
 for(let j=0;j<4;j++){
 let d=start+12+j*25,rot=yaw(d),k=zone===1?2:zone===2?3:Math.floor(rand()*4)
 let H=3.25*Math.floor(3+rand()*[12,5,15,8][zone]),W=21+rand()*3,L=16
 let x=side*(14+rand()*2+L/2),dx=Math.cos(rot)*L/2,dz=Math.sin(rot)*L/2
 let front=x-side*dx,fd=d-side*dz
 // Local facade normal points into the boulevard.
 const fx=path(d)+front-path(fd)
 part(x,2,d,L,4,W,0x293444,glazing,cube,rot,false)
 part(x,4.2,d,L+1,.42,W+.35,0xded6c9,solid,cube,rot,false)
 part(x,H+4.5,d,L+.35,.5,W+.35,0x737887,solid,cube,rot,false)
 part(x,H+5.6,d,8,2.3,9,0x69717b,solid,cube,rot,false)
 wall(fx,4.4,fd,W,H,rot-side*Math.PI/2,k)
 for(let q of [-1,1]){
 let D=d-q*W/2*Math.cos(rot)
 wall(path(d)+x+q*W/2*Math.sin(rot)-path(D),4.4,D,L,H,rot+(q<0?Math.PI:0),k)}
 wall(fx-side*.45,3,fd,11,1.35,rot-side*Math.PI/2,Math.floor(rand()*8),1)
 for(let i=-10;i<=10;i+=2){
 let D=fd+i*Math.cos(rot)
 part(path(fd)+fx-i*Math.sin(rot)-path(D),1.6,D,.45,3.2,.16,0xb8b4ac)}
 let back=side*(45+rand()*13),bh=25+rand()*78
 part(back,bh/2,d,22,bh,22,0x526477,solid,cube,rot,false)
 wall(back-side*11.8,0,d,25,bh,rot-side*Math.PI/2,j)
 }
 for(let i=0;i<25;i++){
 let d=start+2+i*4
 part(side*11.9,.06,d,8,.23,4.4,0xb5aca1,solid,cube,yaw(d),false)
 part(side*7.99,.105,d,.32,.29,4.4,i%2?0xd2c9b9:0x343641)
 if(i%4===1){
 let X=side*10.4,H=5+rand()*3
 part(X,H/2,d,.21,H,.21,0x69513e,solid,pole)
 for(let q=0;q<15;q++)part(X,H,d,.68+rand()*.42,.8,1,q%3===0?0x647b34:0x294d31,foliage,leaf,q*2.4,true,rand()*1.13-.4)
 part(X,.32,d,1.5,.4,1.5,coal)
 }
 if(i%8===0){
 let X=side*8.56
 part(X,4,d,.11,8,.11,coal,solid,pole)
 part(side*7.54,8,d,2.15,.13,.16,coal)
 part(side*6.8,7.9,d,.92,.09,.35,0xffdfac,lights)
 }
 }
 for(let j=0;j<10;j++){
 let offset=side*(9.3+j*.86)
 part(offset,.006,start+110,.42,.01,7.7,white,solid,cube,0)
 }
 for(let j=0;j<6;j++)part(side*(21+j*7),.006,start+110,3.6,.012,.13,white,solid,cube,0)
 let D=start+99
 part(side*8.4,3.1,D,.14,6.2,.14,coal,solid,pole)
 part(side*5.75,6,D,5.55,.13,.13,coal)
 part(side*3.2,5.46,D,.55,1.44,.35,coal)
 for(let i=0;i<3;i++)part(side*3.2,5.92-i*.46,D-.19,.3,.31,.09,i===2?0x28ff94:0x44262a,lights)
 for(let i=0;i<9;i++)part(side*2.47,.014,start+4+i*11,.13,.008,4,white)
 for(let i=0;i<6;i++)part(side*(.64+1.24*i),.018,D,.62,.012,2.8,white)
 }
 part(0,.018,start+96.4,14.8,.012,.34,white)
 for(let a=0;a<2;a++){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(faces[a],3));g.setAttribute('uv',new T.Float32BufferAttribute(uv[a],2));g.computeVertexNormals()
 let m=new T.Mesh(g,a?signage:towers);m.castShadow=!a;m.receiveShadow=true;(a?near:group).add(m)}
 for(let {mat,geo,detail,list} of batches.values()){
 let mesh=new T.InstancedMesh(geo,mat,list.length)
 list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
 mesh.castShadow=mat!==lights&&geo!==leaf;mesh.receiveShadow=true;(detail?near:group).add(mesh)}
 }
 return d=>{for(let {start,group,near} of blocks){group.visible=start+120>d-30&&start<d+435;near.visible=start<d+195}}
}

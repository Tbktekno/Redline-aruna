import {pavement} from "./pavement.js"
import {farm} from './farm.js'
import {clearRoad} from './green.js'
import {landmarks} from './landmarks.js'
import * as T from 'three'
export function world(scene,road,data,software=false){
 let seed=4829
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const blocks=[],cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.6,1,1,7),obj=new T.Object3D()
 function paint(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'))
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const {clay,corn}=farm(paint)
 const facade=paint(2048,1024,c=>{
 for(let k=0;k<4;k++){
 c.save();c.translate(k*512,0)
 for(let y=0;y<16;y++)for(let x=0;x<8;x++){
 const X=x*64,Y=y*64
 c.fillStyle=['#374456','#ebe0d1','#a86b54','#7d989f'][k];c.fillRect(X,Y,64,64)
 c.fillStyle='#18202c';c.fillRect(X,Y,64,k===0?6:3)
 let m=[2,7,10,3][k],h=[51,43,45,56][k]
 let g=c.createLinearGradient(0,Y,0,Y+h)
 let lit=rand()<.09
 g.addColorStop(0,lit?'#f1a55d':'#203044');g.addColorStop(1,lit?'#ffefbe':['#7296aa','#577586','#9c8890','#72999e'][k])
 c.fillStyle=g;c.fillRect(X+m,Y+5,64-2*m,h)
 c.fillStyle='rgba(3,14,30,'+rand()*.66+')';c.fillRect(X+m,Y+5,64-2*m,h)
 c.fillStyle='#172537';c.fillRect(X+31,Y+5,2,h)
 c.fillStyle='#fff4cb42';c.fillRect(X+m,Y+5,2,h);c.fillRect(X,Y+61,64,2)
 if(rand()<.53){c.fillStyle='#0a122357';c.fillRect(X+m,Y+5,64-2*m,rand()*25)}
 }c.restore()}
 })
 const towers=software?new T.MeshLambertMaterial({map:facade,emissiveMap:facade,emissive:0x888888}):new T.MeshStandardMaterial({map:facade,roughness:.35,metalness:.28,emissiveMap:facade,emissive:0x888888})
 const signs=paint(1024,1024,c=>{
 ;['HOTEL  NYC','DELI  24H','BROADWAY','MOTORA','NEW YORK','LUMEN','MANHATTAN','CINEMA'].forEach((name,i)=>{
 c.fillStyle=['#056065','#9c341c','#202134','#d93721','#295441','#281642','#1a3a5a','#b64452'][i];c.fillRect(0,i*128,1024,128)
 c.textAlign='center';c.font='bold 85px sans-serif';c.fillStyle='#fff1c8';c.shadowBlur=14;c.shadowColor='#ff9a56';c.fillText(name,512,i*128+94);c.shadowBlur=0
 })})
 const signage=new T.MeshBasicMaterial({map:signs}),solid=new T.MeshLambertMaterial(),lights=new T.MeshBasicMaterial(),glazing=new T.MeshStandardMaterial({roughness:.19,metalness:.7})
 const {sin,cos,hypot,abs,min,max,floor}=Math
 const {asphalt,groundMaterial}=pavement()
 const sea=new T.MeshStandardMaterial({color:0x236586,metalness:.43,roughness:.23,bumpMap:road,bumpScale:.09,side:T.DoubleSide})
 const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 towers.side=signage.side=T.DoubleSide;towers.vertexColors=true
 landmarks(scene);const ground=new T.Mesh(new T.PlaneGeometry(10400,10400,80,100),groundMaterial)
 ground.renderOrder=4;ground.rotation.x=-Math.PI/2;ground.position.y=-.105;ground.scale.y=1.5;ground.receiveShadow=true;scene.add(ground)
 const tile=new Map(),loaded=new Map()
 const far=new Map()
 function addTile(r,tx,tz){
 const key=tx*100+tz
 if(!tile.has(key))tile.set(key,[])
 tile.get(key).push(r)
 }
 for(let r of data.json){
 if(r[0]===5)continue
 let [a,b,c,d]=r.bounds
 if(r[0]===1&&max(c-a,d-b)>180){
 // Split long streets at feature boundaries, preserving intersection markings.
 for(let j=4;j<r.length;j+=2){
 const x=r[j-2],z=r[j-1],dx=r[j]-x,dz=r[j+1]-z
 const n=Math.ceil(hypot(dx,dz)/180)
 for(let m=0;m<n;m++){
 let part=[1,r[1],x+dx*m/n,z+dz*m/n,x+dx*(m+1)/n,z+dz*(m+1)/n]
 part.continuation=m!==0||j!==4;part.bridge=n>=3
 addTile(part,floor((part[2]+part[4])/400),floor((part[3]+part[5])/400))
 }}
 }else if(r[0]===4||max(c-a,d-b)>360){
 let key=floor((a+c)/1600)*100+floor((b+d)/1600)
 if(!far.has(key))far.set(key,[])
 far.get(key).push(r)
 }else addTile(r,floor((a+c)/400),floor((b+d)/400))
 }
 function* build(list,id){
 const group=new T.Group(),bins=new Map(),color=new T.Color(),boxes=[],trees=[]
 let seed=id*73+3521;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let work=0
 function tri(mat,a,b,c,tint=0xffffff){
 if(!bins.has(mat))bins.set(mat,{v:[],u:[],col:[]})
 const {v,u,col}=bins.get(mat);color.set(tint)
 for(let pt of [a,b,c]){
 v.push(pt[0],pt[2],-pt[1]);u.push(pt[3]??pt[0]/7,pt[4]??pt[1]/7);col.push(color.r,color.g,color.b)}
 }
 function quad(m,a,b,c,d,t){tri(m,a,b,c,t);tri(m,a,c,d,t)}
 function box(x,d,y,w,l,h,c,angle=0){obj.position.set(x,y,-d);obj.rotation.set(0,-angle,0);obj.scale.set(w,h,l);obj.updateMatrix();boxes.push([obj.matrix.clone(),new T.Color(c)])}
 function tree(x,d){
 if(!clearRoad(data,x,d,5)||data.collide(x,d))return
 const h=7+rand()*4.5,angle=rand()*6.28
 box(x,d,h*.25,.41,.41,h*.53,0x544133,angle)
 const tone=[0x477334,0x557935,0x719640,0x3b6b39,0x678634][floor(rand()*5)]
 for(let i=0;i<5;i++){
 const a=angle+i*1.571,r=i===4?0:1.56+rand()*.55
 if(i<4){
 obj.position.set(x+cos(a)*.83,h*.48,-d+sin(a)*.83)
 obj.rotation.set(0,-a,-.59,'YXZ');obj.scale.set(.21,3.38,.21);obj.updateMatrix()
 boxes.push([obj.matrix.clone(),new T.Color(0x544232)])
 }
 obj.position.set(x+r*cos(a),h*(i===4?.86:.62+rand()*.12),-d+r*sin(a))
 obj.rotation.set(rand()*.35,a,rand()*.4);obj.scale.set(2.3+rand()*.45,2+rand(),2.1);obj.updateMatrix()
 trees.push([obj.matrix.clone(),new T.Color(tone).multiplyScalar(i===4?1.32:.76+rand()*.38)])
 }}
 for(let r of list){
 if(++work%4===0)yield;let [kind,val]=r
 if(kind>=6){
 const x=r[2],d=r[3]
 if(kind===6){if(abs(x-2350)>24||d>5700)tree(x,d);continue}
 if(kind===7){
 tree(x,d)
 const u=x-val*4.2
 box(u,d,.006,3,14,.025,0xc7b598)
 if(d%28===12){
 for(const y of [.48,.71,.9])box(u+val*.96,d,y,y===.48?.54:.1,2.55,.12,0x935632)
 for(const t of [-.95,.95])box(u+val*.96,d+t,.4,.12,.12,.86,0x252a25)
 box(u-val*1.22,d,1.84,.105,.105,3.8,0x203028)
 box(u-val*1.22,d,3.88,.45,.45,.55,0xffebbd)
 box(u-val*1.22,d,4.2,.6,.6,.1,0x232329)
 }
 continue}
 if(!clearRoad(data,x,d,14))continue
 box(x,d,2.4,10,14,4.9,val%2?0x9a3428:0xe3d4ab)
 for(let a of [-1,1]){
 obj.position.set(x+a*2.56,5.95,-d);obj.rotation.set(0,0,-a*.45)
 obj.scale.set(6.1,.35,15);obj.updateMatrix();boxes.push([obj.matrix.clone(),new T.Color(0x3c4449)])
 box(x,d+a*7.04,1.88,3.8,.15,3.8,0x4d382e)
 for(let b of [-1,1])box(x+b*3.55,d+a*7.05,2.55,1.55,.18,1.44,0x91b0bd)
 }
 continue}
 if(kind===1){
 for(let j=4;j<r.length;j+=2){
 const x=r[j-2],d=r[j-1],dx=r[j]-x,dd=r[j+1]-d,l=hypot(dx,dd)
 if(!l)continue
 const sx=dx/l,sz=dd/l,w=val
 function at(offset,t,z){return [x+sx*t+sz*offset,d+sz*t-sx*offset,z]}
 function ribbon(m,a,b,u,v,z,col){quad(m,at(a,u,z),at(b,u,z),at(b,v,z),at(a,v,z),col)}
 const village=r.country&&w<6
 if(village){
 const v=(q,t)=>[...at(q,t,.004),(q+w)/(2*w),t/10]
 quad(clay,v(-w,-.5),v(w,-.5),v(w,l+.5),v(-w,l+.5))
 for(const side of [-1,1])for(const row of [10,11.6,13.5,16,20,25,32,40,51,65]){
 const offset=row*side
 for(let t=0;t<l;t+=5){
  let end=min(t+5,l),h=2.1+rand()*.49
  const [X,D]=at(offset,(t+end)/2,0)
  if(!clearRoad(data,X,D,1.5))continue
  const leaf=(u,y)=>[...at(offset,u,y),u/5,y>0?1:0]
  quad(corn,leaf(t,-.12),leaf(end,-.12),leaf(end,h),leaf(t,h))
  if(row<20){
   const cross=(q,y)=>[...at(offset+q,t,y),q/5,y>0?1:0]
   quad(corn,cross(0,-.12),cross(side*2,-.12),cross(side*2,h),cross(0,h))
  }
 }}
 }else ribbon(asphalt,-w,w,-.36,min(1.2,w/5)+l,0,0xffffff)
 if(r.country){
 for(const a of [-1,1]){
 if(!village)ribbon(ink,a*(w-.26),a*(w-.13),0,l,.01,0xfff1d3)
 if(!village)ribbon(ink,a*.05,a*.16,0,l,.012,0xf7bd4a)
 if(d>5780&&hypot(x-2290,d-5770)>40){
 const offset=a*(w+3)
 const [X,D]=at(offset,l*.5,0)
 if(clearRoad(data,X,D,1)){
 for(let t=0;t<l;t+=l/4){const [tx,td]=at(offset,t,0);if(clearRoad(data,tx,td,.6))box(tx,td,.59,.16,.16,1.28,0x91653c)}
 if(clearRoad(data,...at(offset,0,0).slice(0,2),.6)&&clearRoad(data,...at(offset,l,0).slice(0,2),.6))
 for(const y of [.55,1.02])box(X,D,y,.13,l,.13,0xb78754,Math.atan2(dx,dd))
 }}}
 continue}
 if(l<9||w<4)continue
 for(let a of [-1,1]){
 ribbon(ink,w*a-.29*a,w*a-.18*a,1,l-1,.009,0xe6dfcc)
 if(w>=7)ribbon(ink,.06*a,.18*a,3,l-3,.011,0xf6b52e)
 for(let t=6;t<l-7;t+=10)ribbon(ink,w*.51*a,w*.51*a+.13,t,t+3,.012,0xeee6d4)
 }
 if(l>36){
 if(j===4&&!r.continuation)for(let t=-w+.55;t<w-.4;t+=.95)ribbon(ink,t,t+.42,7,10,.013,0xe9e3da)
 for(let t=20;t<l-12;t+=37){
 let a=rand()>.5?-1:1
 let [X,D]=at((w+1)*a,t,0)
 box(X,D,3.5,.12,.12,7,0x26303a)
 let angle=Math.atan2(dx,dd)
 box(X-sz*a,D+sx*a,7,2.2,.19,.16,0x35424d,angle)
 box(X-sz*a*1.7,D+sx*a*1.7,6.9,.88,.36,.12,0xffe1aa,angle)
 
 }
 }
 }
 continue}
 let points=[]
 for(let j=2;j<r.length;j+=2)points.push(new T.Vector2(r[j],r[j+1]))
 if(points.length<3)continue
 let h=kind===2?val:kind===4?-.055:r.field?-.036:-.065
 const top=points.map(v=>[v.x,v.y,h])
 for(let [a,b,c] of T.ShapeUtils.triangulateShape(points,[]))tri(kind===4?sea:stone,top[a],top[b],top[c],kind===3?(r.field||0x5b823d):kind===4?0xffffff:0x74767b)
 if(kind===3&&!r.field){
 for(let j=0;j<points.length;j+=3)tree(points[j].x,points[j].y)
 }
 if(kind!==2)continue
 let k=h>66?(rand()<.6?0:3):(rand()<.54?2:1),tint=[0xd5e3ee,0xf9e6cf,0xe5c3b1,0xfaf7ef][floor(rand()*4)]
 let ad=floor(rand()*8)
 for(let j=0;j<points.length;j++){
 let v=points[j],n=points[(j+1)%points.length],l=v.distanceTo(n)
 if(l<.1)continue
 function face(m,t,b,u,U,y,Y,col,pad=0){
 let dx=(n.x-v.x)/l,dd=(n.y-v.y)/l
 const pt=(q,z,A,B)=>[v.x+q*dx-dd*pad,v.y+q*dd+dx*pad,z,A,B]
 quad(m,pt(t,y,u,b[0]),pt(U,y,b[1],b[0]),pt(U,Y,b[1],b[2]),pt(t,Y,u,b[2]),col)}
 for(let t=0;t<l;t+=23)for(let z=3.8;z<h;z+=52){
 let end=min(t+23,l),up=min(z+52,h)
 face(towers,t,[.001,k/4+.248*max(1,Math.round((end-t)/2.9))/8,min(.999,(up-z)/52)],k/4+.001,end,z,up,tint)}
 face(stone,0,[0,1,1],0,l,-.2,3.84,0x283341)
 face(stone,0,[0,1,1],0,l,3.62,3.94,0x817872,.05)
 if(l>7&&rand()<.45){
 for(let a of [-1,1])face(signage,1,[ad/8+.001,a>0?0:1,(ad+1)/8-.001],a>0?1:0,min(13,l-1),2.42,3.6,0xffffff,.08*a)}
 if(l>6&&l<50)for(let t=.2;t<l;t+=3)box(v.x+t*(n.x-v.x)/l,v.y+t*(n.y-v.y)/l,1.85,.28,.28,3.7,0x96928c)
 }
 }
 for(let [m,b] of bins){
 yield;let g=new T.BufferGeometry()
 for(let [name,arr,width] of [['position',b.v,3],['uv',b.u,2],['color',b.col,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,width))
 if(m!==ink&&m!==signage){yield;g.computeVertexNormals()}
 yield;g.computeBoundingBox()
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 let o=new T.Mesh(g,m);if(m===towers||m===stone||m===signage)o.layers.enable(1);if(m===corn)o.userData.detail=220;if(m===ink)o.userData.detail=205;if(m===signage)o.userData.detail=160;o.renderOrder=m===sea?3:m===asphalt?2:m===ink?1:0;o.receiveShadow=true;o.castShadow=m===towers||m===stone;group.add(o)}
 for(let [geo,items] of [[cube,boxes],[crown,trees]]){
 let cells=new Map()
 for(let item of items){
 let e=item[0].elements,id=floor(e[12]/56)*256+floor(e[14]/56)
 if(!cells.has(id))cells.set(id,[])
 cells.get(id).push(item)
 }
 for(let batch of cells.values()){
 if(++work%3===0)yield
 let mesh=new T.InstancedMesh(geo,geo===crown?leaf:solid,batch.length)
 batch.forEach(([mat,col],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,col)})
 mesh.layers.enable(1);mesh.receiveShadow=mesh.castShadow=true;mesh.computeBoundingBox();mesh.computeBoundingSphere()
 mesh.userData.detail=geo===cube?190:190;group.add(mesh)
 }}
 group.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false})
 scene.add(group);return group
 }
 const crown=new T.IcosahedronGeometry(1,2)
 const foliage=crown.attributes.position,colors=[]
 for(let i=0;i<foliage.count;i++){
 const x=foliage.getX(i),y=foliage.getY(i),z=foliage.getZ(i)
 const r=.98+.23*sin(18*x+11*z)*cos(15*y+10*z)
 foliage.setXYZ(i,x*r,y*r,z*r)
 const shade=.89+.29*y+.24*sin(23*x+7*z)
 colors.push(shade,shade,shade*.89)
 }
 crown.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const leaf=new T.MeshLambertMaterial({vertexColors:true})
 function complete(task){let result;do{result=task.next()}while(!result.done);return result.value}
 const distant=[]
 for(let [id,list] of far)distant.push(complete(build(list,id)))
 let prev='',jobs=[],pending,desired=new Set(),lastX,lastD
 function stream(x,d){
 const a=floor(x/200),b=floor(d/200),key=a*100+b
 if(prev===key)return
 const teleport=prev===''||abs(a-lastX)>1||abs(b-lastD)>1
 lastX=a;lastD=b;prev=key
 desired.clear();jobs=[];pending=null
 for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){
 let id=i*100+j;desired.add(id)
 if(!loaded.has(id)&&tile.has(id))jobs.push([id,(i*200+100-x)**2+(j*200+100-d)**2])}
 jobs.sort((a,b)=>a[1]-b[1])
 if(teleport)while(jobs.length&&jobs[0][1]<330**2){let [id]=jobs.shift();loaded.set(id,complete(build(tile.get(id),id)))}
 for(let [id,g] of loaded)if(!desired.has(id)){
 scene.remove(g);for(let m of g.children)if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()
 loaded.delete(id)}
 }
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),shadowPoint=new T.Vector3()
 function prepare(camera,drive=true,quality=1,shadows=true){
 let end=performance.now()+(drive?.65:3)
 while((jobs.length||pending)&&performance.now()<end){
 if(!pending){let [id]=jobs.shift();pending={id,task:build(tile.get(id),id)}}
 let result=pending.task.next()
 if(result.done){loaded.set(pending.id,result.value);pending=null;break}
 }
 camera.updateMatrixWorld()
 frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 shadowPoint.copy(camera.position);shadowPoint.y=2
 function visit(group){
 for(let m of group.children){
 const box=m.boundingBox||m.geometry.boundingBox
 const dist=box.distanceToPoint(shadowPoint)
 const caster=shadows&&m.castShadow&&dist<48
 m.visible=caster||(dist<(m.userData.detail||475)*quality&&frustum.intersectsBox(box))
 }}
 for(let group of loaded.values())visit(group)
 for(let group of distant)visit(group)
 }
 function prepareReflections(position){
  // Main camera prepare restores normal frustum culling immediately afterwards.
  function visit(group){
   for(const m of group.children){
    const box=m.boundingBox||m.geometry.boundingBox
    m.visible=box.distanceToPoint(position)<Math.min(145,m.userData.detail||475)
   }
  }
  for(const group of loaded.values())visit(group)
  for(const group of distant)visit(group)
 }
 return {asphalt,stream,prepare,prepareReflections,collide:data.collide}
}

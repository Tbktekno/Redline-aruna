import * as T from 'three'
export function world(scene,road){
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
 const {abs,round,min,max,sin,cos}=Math
 const cylinder=new T.CylinderGeometry(.5,.5,1,20),pine=new T.ConeGeometry(.55,1,8)
 const floor=new T.PlaneGeometry(1,1);floor.rotateX(-Math.PI/2)
 const asphalt=new T.MeshStandardMaterial({map:road,roughness:.63,color:0x9aa1aa})
 function surface(w,l){
 let g=floor.clone(),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/7,uv.getY(i)*l/7)
 return g}
 const avenue=surface(22,250),lane=surface(250,22)
 const facades=Array.from({length:4},(_,i)=>{
 let g=cube.clone(),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setX(j,(i+.005+.99*uv.getX(j))/4)
 return g})
 const ads=Array.from({length:8},(_,i)=>{
 let g=cube.clone(),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setY(j,(i+.01+.98*uv.getY(j))/8)
 return g})
 const water=new T.MeshStandardMaterial({color:0x1b8c9c,metalness:.46,roughness:.24,bumpMap:road,bumpScale:.07})
 const river=surface(215,250)
 const loaded=new Map()
 function build(i,j){
  const X=i*250,D=j*250+125,group=new T.Group(),bins=new Map(),walls=[]
  seed=(i*134947+j*345791+5347)>>>0
  function put(x,d,y,w,l,h,color,geo=cube,mat=solid,rot=0,tilt=0){
   const key=geo.id+'-'+mat.id
   if(!bins.has(key))bins.set(key,{geo,mat,items:[]})
   obj.position.set(X+x,y,-D-d);obj.rotation.set(0,rot,tilt,'YXZ');obj.scale.set(w,h,l);obj.updateMatrix()
   bins.get(key).items.push([obj.matrix.clone(),new T.Color(color)])
  }
  function block(x,d,w,l,h,color,geo=cube,mat=solid){
   put(x,d,h/2,w,l,h,color,geo,mat);walls.push([X+x,D+d,w/2,l/2])}
  function palm(x,d){
   let H=6+rand()*4;put(x,d,H/2,.24,.24,H,0x805c40,pole)
   for(let n=0;n<12;n++)put(x,d,H,.72+rand()*.3,1,.82,n%2?0x60833c:0x305935,leaf,foliage,n*2.4,rand()-.36)
   walls.push([X+x,D+d,.24,.24])
  }
  const park=abs(D)>3250||abs(X)>4000,port=X>250&&D<2100&&D>-3000
  const bridge=j%4===0
  if(i===0){
   put(0,0,-1.25,215,250,1,0xffffff,river,water)
   for(let a of [-1,1]){
    put(113*a,0,-.7,27,250,1.38,0xc9b79a)
    put(100*a,0,.18,.5,250,.45,0xb5ad99)
    for(let k=-100;k<=100;k+=40)palm(a*105,k)
   }
   if(bridge){
    put(0,-125,-.5,210,24,.98,0x69707a)
    for(let a of [-1,1]){
     put(0,-125+a*11,.45,202,.4,.9,0x84909b)
     for(let b of [-1,1]){
      put(b*51,-125+a*11,14,2,2,28,0xe67443)
      put(b*51,-125,26,2,24,1.3,0xec7951)
      for(let t=1;t<7;t++)for(let q of [-1,1]){
       let span=t*7,dy=24-t
       put(b*51+q*span/2,-125+a*11,dy/2+.65,.14,.14,Math.hypot(span,dy),0xfbe8cb,cube,solid,0,q*Math.atan2(span,dy))
      }
     }
    }
   }
  }else{
   put(0,0,-.22,250,250,.36,park?0x729058:port?0x888b88:0xaca79d)
   if(park){
    for(let t=0;t<82;t++){
     let x=rand()*206-103,d=rand()*206-103,h=5+rand()*14
     put(x,d,h*.42,.7,.7,h*.84,0x624231)
     for(let k=0;k<3;k++)put(x,d,h*(.37+k*.16),h*.46,h*.46,h*.58,0x245939+k*0x070901,pine)
     walls.push([X+x,D+d,.42,.42])}
   }else if(port){
    for(let a of [-1,1]){
     block(a*57,52,81,88,13,0x6f8796)
     put(a*57,52,13,84,91,1,0xe3e4de)
     for(let q=-3;q<=3;q++)put(a*57+q*10,7.8,4,8,.6,8,coal)
     for(let k=0;k<3;k++){
      let x=a*(25+32*k);block(x,-24,22,22,17,0xccc7bc,cylinder)
      put(x,-24,13,22.4,22.4,1.5,0xd45b32,cylinder)
     }
     for(let k=0;k<12;k++){
      let x=a*(16+16*(k%6)),d=-88+Math.floor(k/6)*17
      block(x,d,12,5,3+3*(k%3),[0x963828,0x225d82,0xdda337,0x277466][k%4])}
     block(a*103,-55,6,6,60,0xd85e36,cylinder)
     for(let k=0;k<4;k++)put(a*103,-55,55-k*8,6.1,6.1,3.6,white,cylinder)
    }
   }else{
    for(let a of [-1,1])for(let t=-2;t<=2;t++)for(let axis=0;axis<2;axis++){
     if(axis&&abs(t)===2)continue
     let x=axis?t*43:a*90,d=axis?a*90:t*43
     let h=12+Math.floor(rand()*(X<0&&X>-2050&&abs(D)<1900?26:8))*3.5
     let w=29+rand()*5,l=29+rand()*5
     block(x,d,w,l,4,0x29415a,cube,glazing)
     put(x,d,4,w+1,l+1,.5,0xe8daca)
     put(x,d,4+h/2,w,l,h,0xffffff,facades[Math.floor(rand()*4)],towers)
     put(x,d,h+4,w+.6,l+.6,.7,0xa3a9ae);put(x,d,h+5,12,10,2,0x687580)
     put(x+(axis?0:a*w/2),d+(axis?a*l/2:0),3,16,.75,1.9,0xffffff,ads[Math.floor(rand()*8)],signage,axis?Math.PI:Math.PI/2)
    }
    for(let t=-96;t<102;t+=32)for(let a of [-1,1]){palm(a*110,t);palm(t,a*110)}
   }
  }
  // Shared eastern boulevard and southern cross street.
  put(125,0,0,22,250,1,0xffffff,avenue,asphalt)
  if(i!==0||bridge)put(0,-125,.004,250,22,1,0xffffff,lane,asphalt)
  for(let a of [-1,1]){
   for(let t=-105;t<111;t+=14){
    put(125+a*5,t,.015,.15,5,.01,white)
    if(i!==0||bridge)put(t,-125+a*5,.018,5,.15,.01,white)
   }
   put(125+a*.16,0,.016,.12,227,.01,0xffb42a)
   if(i!==0||bridge)put(0,-125+a*.16,.016,227,.12,.01,0xffb42a)
   put(125+a*10.35,0,.016,.17,227,.01,white)
   if(i!==0||bridge)put(0,-125+a*10.35,.016,227,.17,.01,white)
   for(let t=-90;t<=90;t+=45){
    put(125+a*11.5,t,4,.13,.13,8,coal)
    put(125+a*10.1,t,8,3,.24,.2,coal);put(125+a*9.3,t,7.86,1.2,.3,.08,0xffedb0,cube,lights)
   }
   if(i!==0||bridge)for(let k=0;k<8;k++)put(125+a*(k*1.23+.65),-111,.022,.62,3,.012,white)
  }
  for(let {mat,geo,items} of bins.values()){
   let m=new T.InstancedMesh(geo,mat,items.length)
   items.forEach(([matrix,color],k)=>{m.setMatrixAt(k,matrix);m.setColorAt(k,color)})
   m.castShadow=geo!==leaf&&geo!==lane&&geo!==avenue&&geo!==river;m.receiveShadow=true;group.add(m)
  }
  scene.add(group);return {group,walls,i,j}
 }
 let last=''
 function stream(x,d){
  let I=round(x/250),J=Math.floor(d/250),id=I+','+J
  if(last===id)return
  last=id
  for(let [key,b] of loaded)if(abs(b.i-I)>2||abs(b.j-J)>2){scene.remove(b.group);b.group.children.forEach(m=>m.dispose());loaded.delete(key)}
  for(let i=I-2;i<=I+2;i++)for(let j=J-2;j<=J+2;j++){
   let key=i+','+j;if(!loaded.has(key))loaded.set(key,build(i,j))}
 }
 function collide(x,d){
  if(abs(x)>4998||abs(d)>4998||abs(x)<101&&abs(d-1000*round(d/1000))>9.5)return true
  for(let b of loaded.values()){
   if(abs(x-b.i*250)>130||abs(d-b.j*250-125)>130)continue
   for(let [X,D,w,l] of b.walls)if(abs(x-X)<w+1.2&&abs(d-D)<l+1.2)return true
  }
  return false
 }
 return {stream,collide}
}

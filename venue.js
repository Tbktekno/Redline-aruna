import * as T from 'three'
import {lap,curve,point,heading} from './track.js'
export function venue(s,road){
const plain=color=>new T.MeshStandardMaterial({color,roughness:.8}),solid=color=>new T.MeshBasicMaterial({color})
function ribbon(a,b,y,z,mat){
 for(let begin=0;begin<lap;begin+=196){
 let g=new T.PlaneGeometry(1,1,1,98),{position:p,uv}=g.attributes
 for(let i=0;i<=98;i++)for(let j=0;j<2;j++){
 let d=lap-begin-2*i,v=point(d,j?b:a,j?z:y)
 p.setXYZ(2*i+j,v.x,v.y,v.z);uv.setXY(2*i+j,j*(b-a)/6,d/6)}
 g.computeVertexNormals();mat.side=T.DoubleSide;let o=new T.Mesh(g,mat);o.receiveShadow=true;s.add(o)}}
ribbon(-9,9,0,0,new T.MeshStandardMaterial({map:road,color:0x999da5,bumpMap:road,bumpScale:.012,roughness:.68}))
let ground=new T.Mesh(new T.PlaneGeometry(4000,4000),plain(0x77834c));ground.renderOrder=4;ground.rotation.x=-Math.PI/2;ground.position.y=-.08;s.add(ground)
const box=new T.BoxGeometry(),tree=new T.ConeGeometry(1,1,7),batches=new Map(),dummy=new T.Object3D()
function part(d,x,y,w,h,l,col,geo=box,angle=0){
 if(!batches.has(geo))batches.set(geo,[])
 dummy.position.copy(point(d,x,y));dummy.rotation.y=-heading(d)+angle;dummy.scale.set(w,h,l);dummy.updateMatrix()
 batches.get(geo).push([dummy.matrix.clone(),new T.Color(col)])}
function banner(text,color,ink='#fff'){
 let canvas=document.createElement('canvas');canvas.width=1024;canvas.height=144
 let c=canvas.getContext('2d');c.fillStyle=color;c.fillRect(0,0,1024,144);c.font='italic 900 99px Arial';c.fillStyle=ink;c.textAlign='center';c.fillText(text,512,106)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshBasicMaterial({map,side:T.DoubleSide})}
const brand=banner('///   REDLINE   ///','#101b2a','#dfff32'),start=banner('ARUNA    GP','#dbff32','#111928')
const left=banner('❮  ❮  ❮  ❮  ❮  ❮','#141922','#ffda13'),right=banner('❯  ❯  ❯  ❯  ❯  ❯','#141922','#ffda13')
function sign(d,x,y,w,h,mat,rot=0){
 let o=new T.Mesh(new T.PlaneGeometry(w,h),mat);o.position.copy(point(d,x,y));o.rotation.y=-heading(d)+rot;s.add(o)}
let seed=781;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let side of [-1,1]){
 ribbon(7.01*side,7.18*side,.016,.016,solid(0xfff9ee))
 ribbon(7.7*side,7.7*side,0,.77,plain(0x87909b))
 ribbon(7.7*side,8.1*side,.77,.77,plain(0xe5e5dd))
 ribbon(8*side,14*side,-.02,-.02,plain(0x908777))
 for(let i=0;i<lap;i+=4){
 part(i,side*7.43,.011,.49,.033,4.21,i%8?0xf02d2a:0xfff8e8)
 if(i%12===0)part(i,side*7.66,.49,.12,.32,6,0xd92825)
 if(i%16===0&&curve(i)*side<-.006)sign(i,side*7.98,1.5,6,1.36,side===1?left:right,-side*1.12)
 if(i%48===0){
 part(i,side*10,5,.15,10,.15,0x414954);part(i,side*10,10,2.7,.85,.3,0x222834)
 for(let j=-1;j<=1;j++)part(i,side*10+j*.84,10,.68,.56,.36,0xfff4da)}
 if(i>180&&i<lap-160&&i%8===0){let h=6+rand()*14,off=side*(21+rand()*23);part(i,off,h*.25,.6,h*.5,.6,0x473e34);for(let a=0;a<3;a++)part(i,off,h*(.39+.15*a),h*(.29-.045*a),h*.59,h*(.29-.045*a),[0x17392b,0x214734,0x315939][a],tree)}
 }
 for(let base of [0,1050,1620,2480,3290,4700,5340]){
 for(let i=-64;i<72;i+=8){
 let d=base+i
 part(d,side*20,2,15,4,8.4,0x454d5b)
 for(let j=0;j<7;j++){
 part(d,side*(14+j*1.6),4+j*.8,1.65,.85,8.3,j%2?0x233856:0x728196)
 for(let k=0;k<9;k++)part(d+k*.82-3.5,side*(14+j*1.6),4.85+j*.8,.45,.86,.45,[0x233247,0xe37342,0xa19e92,0x3276ae,0xc92d22][Math.floor(rand()*5)])}
 part(d,side*26,7,.38,14,.38,0xe2ebed)
 part(d,side*20,14,17,.5,8.6,0x283343)
 part(d,side*11.6,14,.35,.68,8.6,0xe34333)
 if(i%16===0)sign(d,side*12,2.15,14,2,brand,-side*Math.PI/2)
 }}
}
for(let d of [0,960,2260,3440,4610]){
 for(let side of [-1,1])part(d,side*8.3,4,.64,8,.64,0x283140)
 part(d,0,7.2,17,2.7,.7,0x202b38);sign(d-.38,0,7.2,16.8,2.5,d?brand:start)}
for(let i=0;i<28;i++)for(let j=0;j<3;j++)part(-j*.5,i*.5-6.75,.024,.5,.02,.5,(i+j)%2?0xffffff:0x151519)
for(let i=-72;i<100;i+=12)for(let x of [-4.8,0,4.8]){part(i,x,.014,2.6,.018,.15,0xffffff);for(let side of [-1,1])part(i-.6,x+side*1.25,.014,.1,.014,1.2,0xffffff)}
const hardware=plain(0xffffff)
for(let [geo,list] of batches){
 for(let i=0;i<list.length;i+=300){
 let batch=list.slice(i,i+300),m=new T.InstancedMesh(geo,hardware,batch.length)
 batch.forEach(([a,c],j)=>{m.setMatrixAt(j,a);m.setColorAt(j,c)});m.receiveShadow=true;s.add(m)}}
}

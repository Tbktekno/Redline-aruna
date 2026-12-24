import * as T from 'three'
import {jumps as ramps,length,height,width} from './ramps.js'
export function drawRamps(scene,path){
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024
 let c=canvas.getContext('2d')
 c.fillStyle='#222830';c.fillRect(0,0,512,1024)
 for(let y=0;y<1024;y+=14){c.fillStyle='#37424d';c.fillRect(0,y,512,4)}
 for(let x of [0,464]){
 c.fillStyle='#ff6924';c.fillRect(x,0,48,1024)
 for(let y=0;y<1024;y+=80){c.fillStyle='#171d28';c.fillRect(x+6,y,36,36)}}
 for(let y=50;y<900;y+=220){
 c.fillStyle='#dfff38';c.beginPath()
 for(let [x,t] of [[68,125],[256,0],[444,125],[444,208],[256,83],[68,208]])c.lineTo(x,y+t)
 c.fill()}
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const top=new T.MeshBasicMaterial({map,side:T.DoubleSide}),edge=new T.MeshStandardMaterial({color:0xff6320,side:T.DoubleSide})
 for(let [d,x] of ramps){
 let g=new T.PlaneGeometry(width,length,1,14),pos=g.attributes.position,side=[]
 function point(i,j){return path(d+i,x+j*width/2,.04+height*i/length).toArray()}
 for(let i=0;i<=14;i++)for(let j of [-1,1]){
 let a=point(i,j);pos.setXYZ((14-i)*2+(j+1)/2,...a)
 if(i){let b=point(i-1,j),A=[a[0],0,a[2]],B=[b[0],0,b[2]];side.push(...a,...b,...A,...A,...B,...b)}}
 let wall=new T.BufferGeometry();wall.setAttribute('position',new T.Float32BufferAttribute(side,3));wall.computeVertexNormals()
 let mesh=new T.Mesh(wall,edge);mesh.castShadow=true;scene.add(mesh,new T.Mesh(g,top))
 }
}

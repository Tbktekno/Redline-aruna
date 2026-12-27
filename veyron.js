import {refine} from './finish.js'
import * as T from 'three'
export async function veyron(){
 const buf=await new Response(new Blob([Uint8Array.from(atob('VEYRONDATA'),x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 let pos=0,car=new T.Group(),ids=['fl','fr','rl','rr']
 const names=['grille','chrome','body','glass','side','engine','lights_red','signals']
 const paint=(color,metalness,roughness,clearcoat=0)=>new T.MeshPhysicalMaterial({color,metalness,roughness:clearcoat?roughness*.72:roughness,clearcoat,clearcoatRoughness:.057,side:T.DoubleSide})
 const materials=[paint(0x101116,.12,.69),paint(0xdfe6f4,.92,.21),paint(0x080f22,.58,.22,1),paint(0x0c1726,.54,.1,1),paint(0x006aff,.5,.19,1),paint(0x798291,.8,.27),paint(0xe81810,.22,.18),paint(0xff7020,.25,.24)]
 for(let i=0;i<12;i++){
 let [count,indices]=new Uint32Array(buf,pos,2);pos+=8
 let g=new T.BufferGeometry()
 for(let field of ['position','normal']){
 g.setAttribute(field,new T.BufferAttribute(new Float32Array(buf,pos,count*3),3));pos+=count*12}
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf,pos,indices),1));pos+=2*(indices+indices%2)
 if(i>=2&&i<=4)refine(g)
 if(i<8){let part=new T.Mesh(g,materials[i]);part.name=names[i];car.add(part)}
 else{
 let id=ids[i-8],wheel=new T.Group(),rear=i>9
 wheel.name='wheel_'+id;wheel.position.set((rear?.875:.912)*(i%2?1:-1),rear?.384:.366,rear?1.507:-1.295)
 g.translate(-wheel.position.x,-wheel.position.y,-wheel.position.z)
 let rim=new T.Mesh(g,materials[1]);rim.name='rim_'+id;wheel.add(rim);car.add(wheel)
 }}
 car.userData.veyron=true
 return car
}

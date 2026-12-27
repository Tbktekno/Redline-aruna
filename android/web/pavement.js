import * as T from 'three'

// Bake periodic value noise once. All road tiles use the same world-space UVs.
export function pavement(){
 const size=512,n=size*size
 let seed=481
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const smooth=t=>t*t*(3-2*t)
 function octave(freq){
  const grid=Float32Array.from({length:freq*freq},random)
  return (x,y)=>{
   const a=x*freq/size,b=y*freq/size,i=Math.floor(a),j=Math.floor(b)
   const u=smooth(a-i),v=smooth(b-j),k=(i+1)%freq
   const row=r=>grid[r*freq+i]*(1-u)+grid[r*freq+k]*u
   return row(j)*(1-v)+row((j+1)%freq)*v
  }
 }
 const [large,medium,fine,chip]=[5,17,65,208].map(octave)
 const h=new Float32Array(n),normal=new Uint8Array(n*4),albedo=new Uint8Array(n*4),rough=new Uint8Array(n*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,j=i*4
  const base=large(x,y),rock=chip(x,y),dust=random()
  const aggregate=.41*rock+.33*dust+.26*fine(x,y)
  h[i]=aggregate
  const tone=Math.round(48+aggregate*111+(base-.5)*19+(dust>.965?35:0))
  albedo.set([tone,tone+2,tone+5,255],j)
  const level=.54*base+.25*medium(x,y)+.14*fine(x,y)+.07*dust
  const wet=smooth(T.MathUtils.clamp((level-.374)/.21,0,1))
  rough.set([0,Math.round(226-202*wet),0,255],j)
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const at=(a,b)=>h[((y+b+size)%size)*size+(x+a+size)%size]
  const dx=at(-1,0)-at(1,0),dy=at(0,-1)-at(0,1),s=127/Math.hypot(dx,dy,1)
  normal.set([128+dx*s,128+dy*s,128+s,255],4*(y*size+x))
 }
 function tex(data,u,v=u){
  const t=new T.DataTexture(data,size,size)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v)
  t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter
  t.anisotropy=4;t.needsUpdate=true
  return t
 }
 const map=tex(albedo,2);map.colorSpace=T.SRGBColorSpace
 const asphalt=new T.MeshStandardMaterial({map,normalMap:tex(normal,2),normalScale:new T.Vector2(.54,.54),roughnessMap:tex(rough,.39),roughness:1,side:T.DoubleSide})
 const concrete=tex(albedo,2600,3900);concrete.colorSpace=T.SRGBColorSpace
 const groundMaterial=new T.MeshStandardMaterial({map:concrete,color:0xfff7eb,normalMap:tex(normal,2600,3900),normalScale:new T.Vector2(.92,.92),roughness:.84})
 return {asphalt,groundMaterial}
}

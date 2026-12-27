import * as T from 'three'

// Sample the raw local cube for the sharp coat only. Keep the prefiltered
// environment for the rough metallic base and studio lighting.
export function liveCoat(renderer,scene,player,software){
 const target=new T.WebGLCubeRenderTarget(software?64:128,{generateMipmaps:false,minFilter:T.LinearFilter})
 const probe=new T.CubeCamera(.15,145,target)
 probe.coordinateSystem=renderer.coordinateSystem
 probe.updateCoordinateSystem()
 const paints=new Map()
 player.traverse(mesh=>{
  const m=mesh.material
  if(m?.clearcoat!==1)return
  if(!paints.has(m)){
   const paint=m.clone()
   paint.onBeforeCompile=shader=>{
    shader.uniforms.localCoat={value:target.texture}
    shader.fragmentShader='uniform samplerCube localCoat;\n'+shader.fragmentShader.replace('#include <lights_fragment_maps>',`
     #include <lights_fragment_maps>
     #if defined(USE_CLEARCOAT) && defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
      vec3 coatDir=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix);
      vec3 localLight=textureCube(localCoat,coatDir).rgb;
      clearcoatRadiance=mix(clearcoatRadiance,localLight*2.3,0.84);
     #endif
    `)
   }
   paints.set(m,paint)
  }
  mesh.material=paints.get(m)
 })
 let face=0,last=-Infinity
 return (now,city)=>{
  if(!player.visible)return
  const reset=now-last>1200||probe.position.distanceToSquared(player.position)>900
  if(!reset&&now-last<(software?65:14))return
  last=now
  probe.position.copy(player.position)
  probe.position.y+=1.05
  probe.updateMatrixWorld()
  const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
  player.visible=false
  renderer.shadowMap.needsUpdate=false
  try{
   city?.prepareReflections(probe.position)
   for(let i=0;i<(reset?6:1);i++){
    renderer.setRenderTarget(target,face)
    renderer.render(scene,probe.children[face])
    face=(face+1)%6
   }
  }finally{
   renderer.setRenderTarget(previous)
   renderer.shadowMap.needsUpdate=shadow
   player.visible=true
  }
 }
}

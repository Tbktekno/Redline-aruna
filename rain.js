import {impacts} from "./impacts.js"
import {air} from './air.js'
import * as T from 'three'
export function weather(renderer,scene,road,low){
 const reflection=new T.WebGLRenderTarget(384,216)
 const mirror=new T.PerspectiveCamera(),matrix=new T.Matrix4(),clock={value:0}
 const uniform={wetMap:{value:reflection.texture},wetMatrix:{value:matrix},rainTime:clock}

 road.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniform)
  shader.vertexShader='varying vec3 asphaltPos;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n asphaltPos=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader=`varying vec3 asphaltPos;
  uniform sampler2D wetMap;
  uniform mat4 wetMatrix;
  uniform float rainTime;
  `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float pools=1.-smoothstep(.105,.86,roughnessFactor);
   diffuseColor.rgb*=mix(.84,.32,pools);
  `).replace('#include <normal_fragment_maps>',`
   vec3 baseNormal=normal;
   #include <normal_fragment_maps>
   normal=normalize(mix(normal,baseNormal,pools*.88));
  `).replace('#include <opaque_fragment>',`
   vec4 proj=wetMatrix*vec4(asphaltPos,1.);
   vec2 st=proj.xy/proj.w*.5+.5;
   vec2 p=asphaltPos.xz;
   vec2 cell=floor(p*2.);
   float seed=fract(sin(dot(mod(cell,100.),vec2(42.17,75.31)))*3719.31);
   float age=fract(seed+rainTime*1.55);
   vec2 delta=fract(p*2.)-.25-.5*vec2(seed,fract(seed*7.));
   float radius=length(delta);
   float ripple=sin((radius-age*.33)*55.)*(1.-age)*(1.-smoothstep(.02,.095,abs(radius-age*.33)));
   vec2 grain=texture2D(normalMap,vNormalMapUv).xy-.5;
   st+=vec2(.08,.17)*grain*(1.-.76*pools)+delta*ripple*.032*pools;
   vec3 reflected=texture2D(wetMap,clamp(st,.001,.999)).rgb;
   float fresnel=pow(1.-abs(normalize(cameraPosition-asphaltPos).y),3.);
   float amount=pools*(.29+.52*fresnel)*smoothstep(.0,.065,min(st.y,1.-st.y));
   outgoingLight=mix(outgoingLight,reflected*vec3(.79,.85,.95),amount);
   #include <opaque_fragment>`)
 }
 const splash=impacts(renderer,scene,clock,low)
 const frame=new T.WebGLRenderTarget(1,1,{samples:low?0:2})
 const post=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,2)
 frame.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const blur=new T.ShaderMaterial({
  defines:{TAPS:low?6:10,STEPS:low?5:9},
  uniforms:{depthImage:{value:frame.depthTexture},inverseProjection:{value:null},cameraWorld:{value:null},haze:{value:scene.fog.color},seconds:clock,sunRay:{value:new T.Vector3()},source:{value:frame.texture},power:{value:0},center:{value:new T.Vector2()}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D source;uniform float power;uniform vec2 center;varying vec2 v;
  ${air}
  void main(){
   vec3 eye=viewPoint(v);
   vec3 normal=normalize(cross(dFdx(eye),dFdy(eye))+vec3(0.,0.,.0000001));
   vec2 q=v-center;
   float mask=smoothstep(.18,.58,length(q*vec2(1.36,1.)));
   vec2 stepUV=q*mask*power/6.;
   vec3 sum=texture2D(source,v).rgb;
   if(power>0.)for(int i=1;i<=6;i++)sum+=texture2D(source,v-stepUV*float(i)).rgb;
   gl_FragColor=vec4(airLight(sum/(power>0.?7.:1.)*occlusion(eye,normal),eye),1.);
   #include <colorspace_fragment>
  }`
 })
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),blur))
 const size=new T.Vector2()
 let last=-1000
 return (camera,p,dt,now,cockpit,orbit)=>{
  clock.value+=dt
  const refresh=renderer.shadowMap.needsUpdate
  if(p.d<6050&&(now-last>=(low?110:42)||orbit)){
   last=now
   mirror.copy(camera);mirror.position.y*=-1
   mirror.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,camera.rotation.order)
   mirror.layers.set(1);mirror.updateMatrixWorld()
   matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(reflection);renderer.render(scene,mirror);renderer.setRenderTarget(null)
   renderer.shadowMap.needsUpdate=refresh
  }
  const amount=T.MathUtils.smoothstep(p.v,25,76)*.095
  blur.uniforms.inverseProjection.value=camera.projectionMatrixInverse
  blur.uniforms.cameraWorld.value=camera.matrixWorld
  const sun=scene.children.find(o=>o.isDirectionalLight)
  blur.uniforms.sunRay.value.subVectors(sun.position,sun.target.position).normalize()
  renderer.getDrawingBufferSize(size);frame.setSize(size.x,size.y)
  splash(camera,p,size.y)
  blur.uniforms.power.value=orbit?0:amount
  blur.uniforms.center.value.set(.5,cockpit?.57:.47)
  renderer.setRenderTarget(frame);renderer.render(scene,camera);renderer.setRenderTarget(null)
  renderer.render(post,screen)
 }
}

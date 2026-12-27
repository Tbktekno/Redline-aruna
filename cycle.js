import * as T from 'three'
export function cycle(scene,sun,dir,sky,clock){
 const hemi=scene.children.find(o=>o.isHemisphereLight)
 const tex=sky.clone();tex.mapping=T.UVMapping;tex.needsUpdate=true
 const uniforms={sky:{value:tex},day:{value:0},gold:{value:0},lightDir:{value:new T.Vector3()}}
 const dome=new T.Mesh(new T.SphereGeometry(700,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray;uniform sampler2D sky;uniform vec3 lightDir;uniform float day,gold;
  void main(){
    vec3 v=normalize(ray);
    vec2 uv=vec2(atan(v.z,v.x)/6.283185+.5,asin(v.y)/3.14159+.5);
    vec3 cloud=texture2D(sky,uv).rgb;
    float h=clamp(v.y*3.,0.,1.);
    vec3 noon=mix(vec3(.76,.86,.95),vec3(.13,.39,.75),h)*(.74+.4*cloud.b);
    vec3 dark=mix(vec3(.028,.047,.1),vec3(.002,.005,.018),h);
    float sun=max(dot(v,lightDir),0.);
    vec3 col=mix(dark,noon,day);
    col=mix(col,mix(vec3(1.,.33,.09),vec3(.2,.13,.3),h),gold*(.36+.6*sun));
    col+=vec3(1.,.6,.23)*gold*pow(sun,42.)+vec3(2.,1.7,1.)*smoothstep(.99965,.9999,sun);
    col+=vec3(.55,.7,1.)*smoothstep(.9997,.99985,dot(v,-lightDir))*(1.-day);
    col=mix(col,vec3(dot(col,vec3(.3,.6,.1)))*vec3(.68,.78,.92),.61);gl_FragColor=vec4(col*.77,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
 }))
 dome.layers.enable(1);dome.frustumCulled=false;scene.background=null;scene.add(dome)
 const beam=new T.SpotLight(0xfff2d2,0,85,.49,.62,1.35)
 scene.add(beam,beam.target)
 let hour=5.7
 const presets=[5.7,12,17.8,22]
 clock.onclick=()=>{hour=presets.find(t=>t>hour+.25)??5.7;clock.blur()}
 const tint=new T.Color()
 return (dt,car,camera)=>{
  hour=(hour+dt/30)%24
  const angle=(hour-6)*Math.PI/12,y=Math.sin(angle)
  const day=T.MathUtils.smoothstep(y,-.19,.3),gold=1-T.MathUtils.smoothstep(Math.abs(y),0,.33)
  dir.set(-.58*Math.cos(angle),y,-.815*Math.cos(angle)).normalize().multiplyScalar(35)
  uniforms.lightDir.value.copy(dir).normalize();uniforms.day.value=day;uniforms.gold.value=gold
  dome.position.copy(camera.position)
  dir.y=Math.max(3,dir.y);if(Math.abs(dir.x)+Math.abs(dir.z)<.01)dir.x=.01
  sun.intensity=.12+day*2.4;sun.color.setHex(0xfff3dc).lerp(tint.setHex(0xff914d),gold)
  hemi.intensity=.3+day*.71;scene.environmentIntensity=.16+1.23*day
  scene.fog.color.setHex(0x283855).lerp(tint.setHex(0xdceafa),day).lerp(tint.setHex(0xfa9b62),gold*.71)
  beam.position.set(0,.74,-2.34).applyQuaternion(car.quaternion).add(car.position)
  beam.target.position.set(0,-.6,-17).applyQuaternion(car.quaternion).add(car.position)
  beam.intensity=(1-day)*410+48
  const stamp=[Math.floor(hour),Math.floor(hour*60)%60].map(v=>String(v).padStart(2,'0')).join(':')
  if(clock.textContent!==stamp)clock.textContent=stamp
  return hour
 }
}

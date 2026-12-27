import * as T from 'three'

// A depth-only view of nearby surfaces. The texture stays on the GPU.
export function impacts(renderer,scene,clock,low){
 const n=low?192:384
 const target=new T.WebGLRenderTarget(n,n)
 target.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType)
 const top=new T.OrthographicCamera(-20,20,20,-20,0,84)
 top.rotation.x=-Math.PI/2
 const depth=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
 const uniforms={t:clock,surface:{value:target.depthTexture},origin:{value:top.position},velocity:{value:new T.Vector3()},height:{value:1}}
 // Both passes derive the same trajectory from the drop index.
 const shared=`
 uniform sampler2D surface;
 uniform float t,height;
 uniform vec3 origin,velocity;
 varying float alpha;
 float hash(float x){
  float v=fract(x*.1031);
  v*=v+33.33;
  return fract(v*(v+v));
 }
 void drop(float id,out vec3 hit,out float age,out float size,out float speed){
  size=hash(id+753.7);
  size*=size;
  speed=mix(10.,23.,sqrt(size));
  float travel=t*speed+15.*hash(id+57.1);
  vec2 xz=38.*vec2(hash(id+1.3),hash(id+322.9));
  xz=mod(xz-cameraPosition.xz+19.,38.)-19.+cameraPosition.xz;
  vec2 uv=.5+(xz-origin.xz)*vec2(1.,-1.)/40.;
  float d=texture2D(surface,uv).r;
  float y=d<1.?80.-84.*d:0.;
  hit=vec3(xz.x,y+.009,xz.y);
  age=mod(travel+y,15.)/speed;
 }
 `
 const count=low?2300:4000
 function add(geometry,vertex,fragment,points){
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
   vertexShader:shared+vertex,fragmentShader:'varying float alpha;'+fragment})
  const mesh=points?new T.Points(geometry,mat):new T.Mesh(geometry,mat)
  mesh.layers.set(2);mesh.frustumCulled=false;mesh.renderOrder=12;scene.add(mesh)
 }
 const streak=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 streak.instanceCount=count
 add(streak,`
 void main(){
  vec3 hit;float age,size,speed;
  drop(float(gl_InstanceID),hit,age,size,speed);
  float y=15.-age*speed;
  float k=position.y+.5;
  vec3 rel=vec3(1.6,-speed,.4)-velocity;
  vec3 p=hit+vec3(-1.6,speed,-.4)*(y/speed);
  vec4 eye=viewMatrix*vec4(p,1.);
  vec3 axis=mat3(viewMatrix)*rel;
  vec2 side=normalize(vec2(-axis.y,axis.x)+vec2(.00001));
  float width=max(.004+.014*size,-eye.z*2./(height*projectionMatrix[1][1]));
  eye.xy+=side*width*position.x;
  eye.xyz-=axis*k*(.009+.014*size);
  gl_Position=projectionMatrix*eye;
  alpha=(.18+.45*size)*(1.-.86*k)*smoothstep(.45,1.7,length(eye.xyz))*(1.-smoothstep(11.,19.,length(eye.xyz)));
 }`,`void main(){gl_FragColor=vec4(.72,.83,.98,alpha);}`,false)
 const splash=new T.BufferGeometry()
 splash.setAttribute('position',new T.BufferAttribute(new Float32Array(count*4*3),3))
 add(splash,`
 void main(){
  float id=float(gl_VertexID);
  vec3 hit;float age,size,speed;
  drop(floor(id/4.),hit,age,size,speed);
  float angle=id*2.4+hash(id+17.)*1.3;
  float lift=(.42+.94*size)*(.68+.52*hash(id+81.));
  float life=age*4.905/lift;
  vec3 p=hit;
  p.y+=age*(lift-4.905*age);
  p.xz+=age*(vec2(cos(angle),sin(angle))*(.19+.72*size)+vec2(.12,.03));
  vec4 eye=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp((.012+.031*size)*height*projectionMatrix[1][1]*.5/max(.2,-eye.z),1.4,5.);
  alpha=(.36+.42*size)*(1.-smoothstep(.18,1.,life))*(1.-smoothstep(10.,18.,length(eye.xyz)));
  if(life>=1.||mod(id,4.)>1.+size*2.5)gl_Position=vec4(2.,2.,2.,1.);
 }`,`void main(){gl_FragColor=vec4(.77,.9,1.,alpha*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}`,true)
 return (camera,p,h)=>{
  camera.layers.enable(2)
  uniforms.height.value=h
  uniforms.velocity.value.set(p.vx,0,-p.vd)
  const step=40/n
  top.position.set(Math.round(camera.position.x/step)*step,80,Math.round(camera.position.z/step)*step)
  const old=scene.overrideMaterial,bg=scene.background,rt=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
  try{
   scene.overrideMaterial=depth;scene.background=null
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(target);renderer.render(scene,top)
  }finally{
   renderer.setRenderTarget(rt);scene.overrideMaterial=old;scene.background=bg
   renderer.shadowMap.needsUpdate=shadow
  }
 }
}

// View-space contact shading and a world-anchored, height-dependent fog volume.
export const air=`
uniform sampler2D depthImage;
uniform mat4 inverseProjection;
uniform mat4 cameraWorld;
uniform vec3 haze;
uniform float seconds;
uniform vec3 sunRay;
vec3 viewPoint(vec2 uv){
 vec4 p=inverseProjection*vec4(uv*2.-1.,texture2D(depthImage,uv).x*2.-1.,1.);
 return p.xyz/p.w;
}
float occlusion(vec3 p,vec3 normal){
 if(-p.z>62.)return 1.;
 float sum=0.;
 vec2 dir=vec2(.866,.5);
 vec2 radius=vec2(inverseProjection[1][1]/inverseProjection[0][0],1.)*min(.079,.36/max(-p.z,.1));
 for(int i=0;i<TAPS;i++){
  vec3 delta=viewPoint(clamp(v+dir*radius*(float(i)+1.)/float(TAPS),.001,.999))-p;
  float len=length(delta);
  sum+=max(0.,dot(normal,delta)/max(.0001,len)-.085)*(1.-smoothstep(.06,.92,len));
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 return clamp(1.-sum*2.6/float(TAPS)*(1.-smoothstep(33.,62.,-p.z)),.48,1.);
}
vec3 airLight(vec3 rgb,vec3 eye){
 vec3 dir=normalize(mat3(cameraWorld)*eye);
 float dist=min(length(eye),280.);
 float stepSize=dist/float(STEPS);
 vec3 origin=cameraWorld[3].xyz;
 float density=0.;
 for(int i=0;i<STEPS;i++){
  vec3 p=origin+dir*((float(i)+.5)*stepSize);
  float mist=sin(.062*p.x+.037*p.z+seconds*.19)*cos(.065*p.z-.12*p.y+seconds*.11);
  density+=max(0.,.78+.48*mist)*exp(-max(0.,p.y)*.105);
 }
 float scatter=(1.-exp(-density*stepSize*.0048))*smoothstep(4.,29.,dist);
 float glow=pow(max(0.,dot(dir,sunRay)),12.);
 return mix(rgb,haze*(.79+.43*glow),scatter);
}
`

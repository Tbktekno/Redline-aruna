import * as T from 'three'
// Project each shared midpoint onto its endpoint tangent planes, preserving sharp seams.
export function refine(g){
 const p=g.attributes.position,n=g.attributes.normal,index=g.index.array
 const vertices=Array.from(p.array),normals=Array.from(n.array),faces=[],edges=new Map()
 const a=new T.Vector3(),b=a.clone(),u=a.clone(),v=a.clone(),ab=a.clone()
 function mid(i,j){
  const id=Math.min(i,j)*p.count+Math.max(i,j)
  if(edges.has(id))return edges.get(id)
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j)
  u.fromBufferAttribute(n,i).normalize();v.fromBufferAttribute(n,j).normalize()
  ab.subVectors(b,a)
  const t=vertices.length/3
  a.lerp(b,.5)
  if(u.dot(v)>.82&&ab.lengthSq()<.1)
   a.addScaledVector(u,-.125*ab.dot(u)).addScaledVector(v,.125*ab.dot(v))
  u.add(v).normalize()
  vertices.push(a.x,a.y,a.z);normals.push(u.x,u.y,u.z)
  edges.set(id,t);return t
 }
 for(let i=0;i<index.length;i+=3){
  const x=index[i],y=index[i+1],z=index[i+2],l=mid(x,y),m=mid(y,z),r=mid(z,x)
  faces.push(x,l,r,l,y,m,r,m,z,l,m,r)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setIndex(faces)
}

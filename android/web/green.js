import * as T from 'three'
export const stops=[['Taman Elm',2350,5440,0],['Jalur Desa',2070,6260,-.8]]
export function countryside(json){
 // Clip the original map overscan at its northern playable edge.
 const clipped=[]
 for(const r of json){
  let outside=false
  for(let i=3;i<r.length;i+=2)if(r[i]>5000){outside=true;break}
  if(!outside){clipped.push(r);continue}
  const poly=r[0]!==1&&r[0]!==5
  let out=r.slice(0,2)
  for(let i=2;i<r.length;i+=2){
   const j=i===2?r.length-2:i-2
   const x=r[i],z=r[i+1],a=r[j],b=r[j+1]
   if((poly||i>2)&&(z>5000)!==(b>5000)){
    out.push(a+(x-a)*(5000-b)/(z-b),5000)
    if(!poly&&z>5000){if(out.length>=6)clipped.push(out);out=r.slice(0,2)}
   }
   if(z<=5000)out.push(x,z)
  }
  if(out.length>=(poly?8:6))clipped.push(out)
 }
 json.length=0
 for(const r of clipped)json.push(r)
 let seed=873
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function road(points,n,w,closed=false){
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),closed)
  const pts=path.getSpacedPoints(n)
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],r=[1,w,a.x,a.z,b.x,b.z]
   r.country=true;json.push(r)
  }
 }
 road([[2340,4948],[2342,5040],[2350,5210],[2350,5470],[2340,5680],[2290,5770]],49,6)
 road([[2290,5770],[2090,5990],[2070,6260],[1640,6500],[1450,6760],[1620,7010],[1930,6870],[2200,6700],[2550,6860],[2950,6970],[3230,6620],[2870,6200],[2790,5910],[2500,5770]],263,5.2,true)
 for(let x=800;x<3800;x+=200)for(let d=5000;d<7600;d+=200){
  const park=d<5800&&x>=2000&&x<2600
  const r=[3,0,x,d,x+200,d,x+200,d+200,x,d+200]
  r.field=park?0x679443:[0x849547,0x719044,0x979849,0x6a853d][Math.floor(random()*4)]
  json.push(r)
  for(let j=0;j<(park?18:10);j++)json.push([6,0,x+random()*200,d+random()*200])
 }
 for(let d=5220;d<5660;d+=14)for(const side of [-1,1])json.push([7,side,2350+side*14,d])
 for(const [x,d] of [[2064,6325],[1984,6283],[2040,6380]])json.push([8,1,x,d])
 for(let i=0;i<24;i++)json.push([6,0,1970+random()*158,6290+random()*107])
 for(let i=0;i<55;i++)json.push([8,i,1240+random()*2150,5900+random()*1200])
}
// Account for the width of every nearby road, including intersections.
export function clearRoad(data,x,z,pad){
 for(const r of data.near(x,z)){
  if(r[0]!==1)continue
  const radius=r[1]+pad+1.6
  for(let j=4;j<r.length;j+=2){
   const a=r[j-2],b=r[j-1],dx=r[j]-a,dz=r[j+1]-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   if((x-a-t*dx)**2+(z-b-t*dz)**2<radius*radius)return false
  }
 }
 return true
}

import {countryside} from './green.js'
import * as T from 'three'
export async function nydata(){
 const json=await new Response(new Blob([Uint8Array.from(atob('NYCDATA'),v=>v.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 // Buildings under the elevated Brooklyn Bridge and the two masonry piers
 // must not occlude the carriageway. The towers are drawn with open arches.
 for(let i=json.length-1;i>=0;i--){
 let r=json[i];if(r[0]!==2)continue
 let lo=Infinity,hi=-Infinity,W=Infinity,E=-Infinity
 for(let j=2;j<r.length;j+=2){
 let x=r[j]+730.25,z=r[j+1]+3324.75,u=x*.69-z*.724,v=-x*.724-z*.69
 lo=Math.min(lo,u);hi=Math.max(hi,u);W=Math.min(W,v);E=Math.max(E,v)}
 if(lo> -85&&lo<1056&&W<16&&E>-16)json.splice(i,1)
 }
 countryside(json)
 const bins=new Map(),size=200,key=(i,j)=>i*100+j,idx=x=>Math.floor(x/size)
 function register(r,x,d,X,D,pad){
 for(let i=idx(x-pad);i<=idx(X+pad);i++)for(let j=idx(d-pad);j<=idx(D+pad);j++){
 let id=key(i,j);if(!bins.has(id))bins.set(id,[]);bins.get(id).push(r)}}
 for(let r of json){
 let x=1e6,d=1e6,X=-1e6,D=-1e6
 for(let j=2;j<r.length;j+=2){
 x=Math.min(x,r[j]);X=Math.max(X,r[j]);d=Math.min(d,r[j+1]);D=Math.max(D,r[j+1])}
 r.bounds=[x,d,X,D]
 register(r,x,d,X,D,r[0]===5?60:15)
 }
 const near=(x,d)=>bins.get(key(idx(x),idx(d)))||[]
 function closest(x,d,kind=1,angle=0){
 let dist=Infinity,result
 for(let r of near(x,d))if(r[0]===kind){
 for(let j=4;j<r.length;j+=2){
 let dx=r[j]-r[j-2],dd=r[j+1]-r[j-1],len=dx*dx+dd*dd
 if(!len)continue
 let t=T.MathUtils.clamp(((x-r[j-2])*dx+(d-r[j-1])*dd)/len,0,1)
 let X=r[j-2]+dx*t,D=r[j-1]+dd*t,q=(X-x)**2+(D-d)**2
 if(q<dist){dist=q;let a=Math.atan2(dx,dd);if(Math.cos(a-angle)<0)a+=Math.PI;result=[X,D,a,r[1],Math.sqrt(dist)]}
 }}
 return result}
 // Cache a conservative candidate list for each visited 32 m cell.
 const cells=new Map()
 function candidates(x,d){
 const i=Math.floor(x/32),j=Math.floor(d/32),id=i*512+j
 let list=cells.get(id)
 if(list)return list
 list=[]
 const X=i*32,D=j*32
 for(let a=idx(X);a<=idx(X+32);a++)for(let b=idx(D);b<=idx(D+32);b++){
 for(const r of bins.get(key(a,b))||[]){
 if(r[0]!==2&&r[0]!==4)continue
 const bounds=r.bounds
 if(bounds[0]>X+33||bounds[2]<X-1||bounds[1]>D+33||bounds[3]<D-1)continue
 if(!list.includes(r))list.push(r)
 }}
 if(cells.size>=512)cells.delete(cells.keys().next().value)
 cells.set(id,list)
 return list
 }
 function collide(x,d){
 if(Math.abs(x)>4998||d< -4998||d>7495||(d>4998&&(x<900||x>3700)))return true
 let wet=false
 for(let r of candidates(x,d)){
 let [a,b,c,e]=r.bounds
 if(x<a-1||x>c+1||d<b-1||d>e+1)continue
 let inside=false
 for(let i=2,j=r.length-2;i<r.length;j=i,i+=2){
 let X=r[i],D=r[i+1],dx=r[j]-X,dd=r[j+1]-D
 if((D>d)!=(r[j+1]>d)&&x<X+dx*(d-D)/dd)inside=!inside
 if(r[0]===2){
 let t=T.MathUtils.clamp(((x-X)*dx+(d-D)*dd)/(dx*dx+dd*dd||1),0,1)
 if((X+t*dx-x)**2+(D+t*dd-d)**2<1.14)return true}
 }
 if(inside){if(r[0]===2)return true;wet=true}
 }
 if(wet){let rd=closest(x,d);return !rd||rd[4]>rd[3]-.8}
 return false}
 return {json,bins,near,closest,collide}
}

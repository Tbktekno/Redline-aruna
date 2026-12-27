import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Road P1, metres. Nose along -Z. Separate steering carriers and rotating wheels.
export function mclaren(){
 const car=new T.Group(),axles=[]
 const {sin,cos,PI,sqrt,abs,max,min,exp}=Math
 function finish(color,metalness=.45,roughness=.26,clearcoat=.4){
  return new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat,clearcoatRoughness:clearcoat===1?.055:.16,side:T.DoubleSide})
 }
 const paint=finish(0xf26912,.53,.146,1),glass=finish(0x0b141c,.83,.086,1)
 const carbon=finish(0x101115,.44,.36),black=finish(0x040406,.18,.61),rubber=finish(0x101013,.03,.81,0)
 const rim=finish(0x212327,.74,.25),steel=finish(0x94979c,.84,.29),rotor=finish(0x252528,.63,.47)
 const red=new T.MeshStandardMaterial({color:0xf01602,emissive:0xff0900,emissiveIntensity:1.15})
 const led=new T.MeshBasicMaterial({color:0xe6f6ff}),amber=new T.MeshBasicMaterial({color:0xff8018})
 function part(g,m,parent=car){const o=new T.Mesh(g,m);parent.add(o);return o}
 function oval(m,x,y,z,a,b,c,parent){const o=part(new T.SphereGeometry(1,20,12),m,parent);o.position.set(x,y,z);o.scale.set(a,b,c);return o}
 function box(m,x,y,z,a,b,c,parent){const o=part(new T.BoxGeometry(a,b,c),m,parent);o.position.set(x,y,z);return o}
 const curve=(points,closed=false)=>new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),closed)
 function line(m,r,pts,closed=false,parent){
  return part(new T.TubeGeometry(curve(pts,closed),max(12,pts.length*4),r,8,closed),m,parent)
 }
 function surface(m,n,k,fn){
  const pos=[],indices=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
   pos.push(...fn(i/n,j/k))
   const a=i*(k+1)+j
   if(i&&j)indices.push(a-k-2,a-k-1,a,a-k-2,a,a-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals()
  return part(geo,m)
 }
 function sheet(m,rows){
  const rails=rows[0].map((_,i)=>curve(rows.map(row=>row[i])))
  surface(m,rows.length*4,rails.length-1,(t,u)=>rails[Math.round(u*(rails.length-1))].getPoint(t).toArray())
 }
 function patch(m,pts,depth=0){
  const path=curve(pts,true),center=pts.reduce((a,b)=>a.map((x,i)=>x+b[i]/pts.length),[0,0,0])
  center[2]+=depth
  surface(m,pts.length*5,2,(t,u)=>path.getPoint(t).toArray().map((x,i)=>x+(center[i]-x)*u))
 }
 const list=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)))
 const sidePts=(s,pts)=>pts.map(([x,y,z])=>[s*x,y,z])
 // Body stations: longitudinal position, half width, center height, fender crest.
 const stations=[[-2.26,.605,.353,.39],[-2.19,.782,.401,.451],[-2.04,.865,.475,.568],[-1.82,.936,.509,.64],[-1.53,.969,.548,.751],[-1.30,.972,.562,.781],[-1.02,.949,.598,.732],[-.76,.907,.645,.689],[-.38,.893,.648,.636],[.05,.894,.622,.644],[.49,.926,.647,.719],[.92,.959,.697,.79],[1.22,.973,.747,.833],[1.47,.973,.745,.839],[1.78,.959,.706,.798],[1.995,.916,.674,.747],[2.145,.811,.627,.687],[2.21,.57,.621,.64]]
 function sample(z,c){
  let i=0;while(i<stations.length-2&&z>stations[i+1][0])i++
  const a=stations[max(0,i-1)],b=stations[i],d=stations[i+1],e=stations[min(stations.length-1,i+2)]
  const l=d[0]-b[0],t=(z-b[0])/l
  return b[c]+(d[c]-b[c])*t*t*(3-2*t)+l*t*(1-t)*((1-t)*(d[c]-a[c])/(d[0]-a[0])-t*(e[c]-b[c])/(e[0]-b[0]))
 }
 function arch(z){
  let y=.143
  for(const [center,r] of [[-1.315,.364],[1.355,.388]]){
   const q=abs(z-center)
   if(q<r)y=max(y,r-.026+sqrt(r*r-q*q))
   else if(q<r+.035)y=max(y,.143+(r-.169)*(1-(q-r)/.035))
  }
  return y
 }
 const blend=(a,b,t)=>a+(b-a)*t
 const smooth=t=>t*t*(3-2*t)
 function deck(z,q){
  const a=abs(q),w=sample(z,1),mid=sample(z,2),top=sample(z,3)
  const h=blend(mid,top,smooth(min(1,a/.84))**1.7)-.065*max(0,(a-.84)/.16)**2
  return [q*w,h-.032*exp(-(((a-.39)/.136)**2+((z+1.29)/.44)**2)),z]
 }
 surface(paint,192,80,(t,u)=>deck(-2.26+4.47*t,2*u-1))
 const spine=[[-1.12,.715,.568],[-.86,.741,.722],[-.54,.747,.918],[-.26,.731,1.058],[-.04,.696,1.143],[.32,.653,1.162],[.61,.634,1.131],[.951,.597,1.018],[1.316,.53,.862],[1.71,.418,.699]]
 const roof=curve(spine)
 function canopy(t,q){
  const {x:z,y:w,z:h}=roof.getPoint(t),a=abs(q)
  return [w*q,h-(h-.606)*(.115*a*a+.885*a**11),z+.165*a*a*(1-t)**3]
 }
 surface(glass,92,52,(t,u)=>canopy(t,u*2-1))
 oval(carbon,0,1.154,.42,.16,.034,.415)
 oval(black,0,1.164,.117,.126,.019,.042)
 for(const side of [-1,1]){
  const pts=a=>sidePts(side,a)
  function flank(z,t){
   const low=arch(z),[w,h]=deck(z,1),y=blend(h,low,t)
   const waist=exp(-(((z-.23)/.642)**4))*sin(t*PI)
   return [side*(w+.006*sin(PI*t)-.128*waist-.033*t**5),y,z]
  }
  surface(paint,416,16,(t,u)=>flank(-2.26+t*4.47,u))
  surface(carbon,320,1,(t,u)=>{
   const [x,y,z]=flank(-2.26+t*4.47,1)
   return [x*(1-u*.42),y-.008*u,z]
  })
  for(const [cz,r] of [[-1.315,.364],[1.355,.388]]){
   line(paint,.011,list(31,t=>{
    const z=cz-r*cos(t*PI);return [side*(sample(z,1)-.021),r-.018+r*sin(t*PI),z]
   }))
  }
  sheet(paint,list(17,t=>[canopy(.058+.87*t,side*.834),canopy(.058+.87*t,side*.855),canopy(.058+.87*t,side*.879)].map(([x,y,z],j)=>[x+side*(.019+j*.005),y+.012,z])))
  // A-pillar sweeps down to the windshield corners.
  sheet(paint,list(22,t=>[.762,.795,.847].map(q=>{
   const [x,y,z]=canopy(.08+.812*t,q*side)
   return [x+side*.007,y+.009,z]
  })))
  line(carbon,.012,pts([[.751,.68,-.74],[.77,.656,-.37],[.749,.665,.19],[.696,.72,.72],[.622,.787,1.074]]))
  line(carbon,.013,list(14,t=>canopy(.43+t*.42,side*.98)))
  line(rim,.01,list(9,t=>canopy(.522,side*(.87+.13*t))))
  line(carbon,.027,pts([[.756,.65,-.574],[.85,.743,-.564],[.984,.774,-.55]]))
  oval(carbon,side*.982,.793,-.566,.135,.064,.113)
  oval(steel,side*.985,.792,-.483,.11,.048,.018)
  // Concave carbon door blade and rising air intake.
  const blade=[[-.82,.446,.46,.933],[-.67,.413,.495,.92],[-.48,.235,.539,.918],[-.154,.214,.585,.91],[.33,.268,.652,.925],[.693,.408,.713,.948],[.84,.596,.731,.961],[.89,.733,.742,.963]]
  sheet(carbon,blade.map(([z,y,h,w])=>pts([[w,y,z],[w+.003,blend(y,h,.37),z],[w+.007,blend(y,h,.67),z],[w,h,z]])))
  patch(black,pts([[.932,.53,-.45],[.958,.674,.48],[.965,.718,.815],[.962,.465,.672],[.95,.386,.441],[.941,.476,.23]]))
  line(rim,.009,pts([[.93,.537,-.41],[.947,.498,.183],[.956,.409,.414],[.943,.312,.291]]))
  line(paint,.024,blade.map(([z,y,h,w])=>[side*(w+.005),h+.007,z]))
  line(rim,.009,blade.map(([z,y,h,w])=>[side*w,y,z]))
  line(carbon,.032,pts([[.92,.128,-.954],[.93,.119,-.35],[.934,.121,.58],[.958,.145,.977]]))
  line(paint,.021,pts([[.916,.166,-.92],[.917,.15,-.29],[.921,.16,.48],[.944,.2,.906]]))
  line(black,.005,pts([[.905,.635,-.711],[.91,.507,-.746],[.909,.319,-.69],[.907,.18,-.55]]))
  line(black,.006,pts([[.945,.719,.51],[.929,.673,.503],[.914,.385,.446],[.929,.208,.379]]))
  const vent=list(13,t=>{
   const z=-1.74+.762*t
   return [.406-.088*sin(PI*t),.407+.09*sin(PI*t)].map(q=>{const [x,y]=deck(z,q);return [side*x,y+.005,z]})
  })
  sheet(carbon,vent)
  line(paint,.011,vent.map(r=>r[1]))
  // Curved headlamp housings and light guides.
  line(black,.004,list(18,t=>{
   const z=-2.235+t*1.37
   const [x,y]=deck(z,.479+.183*t)
   return [side*x,y+.003,z]
  }))
  const head=pts([[.363,.426,-2.245],[.561,.505,-2.172],[.824,.605,-1.981],[.886,.549,-1.985],[.817,.423,-2.118],[.633,.325,-2.237],[.716,.427,-2.194],[.549,.433,-2.219]])
  patch(glass,head,-.026)
  line(black,.012,head,true)
  line(led,.009,pts([[.39,.44,-2.253],[.615,.531,-2.155],[.815,.59,-2.022],[.869,.545,-2.032],[.817,.447,-2.135]]))
  for(const x of [.717,.788])oval(steel,x*side,.503+(x-.717)*.29,-2.146+(x-.717)*.87,.037,.027,.023)
  line(amber,.009,pts([[.476,.41,-2.239],[.629,.419,-2.217],[.734,.427,-2.191]]))
  patch(carbon,pts([[.962,.13,-1.666],[.953,.481,-1.71],[.931,.414,-1.805],[.899,.235,-1.881],[.903,.132,-1.834]]))
  line(carbon,.016,pts([[.954,.146,-1.659],[.941,.155,-1.86],[.854,.139,-2.066],[.721,.119,-2.211]]))
  line(carbon,.008,pts([[0,.361,-2.271],[.372,.369,-2.272],[.582,.395,-2.241],[.699,.424,-2.219]]))
  sheet(carbon,[[.025,.136,.335,-2.279],[.406,.132,.351,-2.277],[.481,.142,.37,-2.274],[.611,.273,.381,-2.257],[.718,.411,.425,-2.212]].map(([x,y,h,z])=>pts([[x,y,z],[x,h,z]])))
  line(carbon,.026,pts([[0,.116,-2.301],[.47,.118,-2.282],[.755,.113,-2.193],[.888,.131,-1.977]]))
  // Thin red ribbons surrounding the rear mesh.
  const tail=pts([[0,.642,2.236],[.42,.658,2.235],[.675,.733,2.196],[.812,.741,2.141],[.929,.672,2.025],[.94,.571,2.016],[.881,.513,2.115],[.764,.445,2.185],[.712,.382,2.218]])
  const back=tail.map(([x,y,z])=>[x,y,z-.013])
  sheet(black,tail.slice(0,6).map(([x,y,z],j)=>[[x,y,z-.004],[x,.552,z+.003],[x*.94,.425,z+.006]]))
  patch(black,pts([[.472,.632,2.235],[.756,.716,2.187],[.881,.656,2.136],[.917,.577,2.124],[.775,.44,2.187],[.477,.434,2.24]]),.05)
  line(rim,.005,pts([[.315,.45,2.252],[.453,.454,2.249],[.51,.501,2.24]]))
  line(carbon,.024,back)
  line(red,.011,tail.map(([x,y,z])=>[x,y,z+.019]))
  for(let j=0;j<2;j++){
   const x=side*(.596+j*.132),z=2.219-j*.036
   oval(black,x,.572,z,.054,.054,.016)
   oval(rim,x,.572,z+.013,.049,.049,.013)
   oval(black,x,.572,z+.019,.036,.037,.012)
  }
  line(paint,.038,pts([[.931,.642,1.99],[.925,.48,2.053],[.833,.381,2.146],[.775,.221,2.145]]))
  line(carbon,.027,pts([[.397,.684,1.872],[.422,.808,1.922],[.52,1.008,1.98]]))
  line(steel,.013,pts([[.494,.703,1.852],[.481,.812,1.897],[.521,1.008,1.968]]))
 }
 box(black,0,.536,2.204,1.04,.209,.054)
 box(black,0,.171,0,1.51,.095,4.13)
 box(black,0,.249,-2.268,.104,.171,.021)
 for(let j=0;j<5;j++)box(rim,0,.16+.014*j,-2.286,.85-j*.022,.005,.009)
 line(carbon,.017,[[-.57,.139,-2.253],[-.453,.23,-2.298],[0,.247,-2.301],[.453,.23,-2.298],[.57,.139,-2.253]])
 oval(rim,0,.376,-2.224,.045,.009,.035)
 for(let j=0;j<8;j++)box(carbon,0,.839-j*.024,1.34+j*.066,.66,.024,.063).rotation.x=.32
 sheet(paint,list(25,t=>{
  const x=2*t-1,y=1.007+.055*x**6,z=1.976+.082*x*x
  return [[x*.902,y,z-.155],[x*.918,y+.021,z-.081],[x*.932,y+.051,z+.091],[x*.938,y+.073,z+.14],[x*.939,y+.005,z+.143],[x*.924,y-.017,z+.062],[x*.901,y-.035,z-.155]]
 }))
 // Waist and diffuser
 sheet(carbon,list(21,t=>{
  const x=t*2-1,z=2.245-.175*x**4
  return [[x*.887,.427,z],[x*.877,.381,z+.013],[x*.819,.232,z-.025],[x*.769,.143,z-.013]]
 }))
 for(let j=-4;j<=4;j++){
  const x=j*.176
  box(carbon,x,.162,2.088-.08*(j/4)**4,.017,.178,.336).rotation.x=-.16
 }
 const outlet=[[-.228,.588],[-.181,.502],[0,.488],[.181,.502],[.228,.588],[.199,.605],[-.199,.605]].map(([x,y])=>[x,y,2.267])
 patch(black,outlet);line(steel,.014,outlet,true)
 line(rim,.012,outlet.map(([x,y,z])=>[x*.895,.55+(y-.55)*.82,z+.001]),true)
 const label=document.createElement('canvas');label.width=512;label.height=112
 const ctx=label.getContext('2d')
 ctx.fillStyle='#181a20';ctx.fillRect(0,0,512,112);ctx.fillStyle='#eee';ctx.textAlign='center';ctx.font='italic bold 80px Arial';ctx.fillText('McLaren',247,87)
 ctx.fillStyle='#ff5900';ctx.beginPath();ctx.moveTo(391,34);ctx.quadraticCurveTo(484,-19,438,51);ctx.quadraticCurveTo(455,9,391,34);ctx.fill()
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace
 part(new T.PlaneGeometry(.376,.082),new T.MeshBasicMaterial({map})).position.set(0,.336,2.266)
 function pack(root){
  const groups=new Map()
  for(const obj of [...root.children]){
   if(!obj.isMesh)continue
   obj.updateMatrix()
   if(obj.material.map)continue
   const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry
   geo.deleteAttribute('uv')
   geo.applyMatrix4(obj.matrix)
   const mat=obj.material
   if(mat.map)continue
   if(!groups.has(mat))groups.set(mat,[])
   groups.get(mat).push(geo)
   root.remove(obj)
  }
  for(const [mat,geos] of groups){
   const merged=part(mergeGeometries(geos),mat,root)
   merged.castShadow=mat===paint||mat===carbon||mat===glass||mat===rubber
   merged.receiveShadow=true
  }
 }
 pack(car)
 for(const side of [-1,1])for(const rear of [false,true]){
  const pivot=new T.Group(),w=new T.Group(),r=rear?.358:.335,b=rear?.157:.122
  pivot.position.set(side*(.968-b),r,rear?1.355:-1.315)
  car.add(pivot);pivot.add(w)
  axles.push({pivot,w,side,rear,radius:r})
  const profile=[[.73,-1],[.88,-1],[.964,-.92],[.999,-.77],[1,.77],[.964,.92],[.88,1],[.73,1]]
  part(new T.LatheGeometry(profile.map(([q,x])=>new T.Vector2(r*q,x*b)),64).rotateZ(-PI/2),rubber,w)
  function ring(m,radius,width,offset){
   const o=part(new T.TorusGeometry(radius,width,6,56),m,w)
   o.rotation.y=PI/2;o.position.x=side*offset
  }
  const lip=r*.796
  ring(rim,lip,.012,b);ring(rotor,lip+.013,.004,b+.002)
  ring(rubber,r*.903,.003,b)
  for(const t of [-.51,-.15,.15,.51])ring(black,r-.002,.003,t*b)
  function disk(m,rad,len,x){
   const o=part(new T.CylinderGeometry(rad,rad,len,48),m,w)
   o.rotation.z=PI/2;o.position.x=side*x
  }
  disk(black,lip,.025,b-.084)
  disk(rotor,.205,.028,b-.057)
  disk(rim,.093,.04,b-.048)
  disk(rim,.059,.057,b-.016)
  disk(steel,.027,.009,b+.014)
  box(paint,side*(b-.031),0,.173,.038,.208,.075,pivot)
  for(let j=0;j<5;j++){
   const a=j*2*PI/5
   for(const d of [-1,1]){
    const verts=[]
    for(const [q,spread,width,depth] of [[.033,0,.02,-.008],[.088,.152,.018,.009],[lip,.315,.012,0]]){
     const ang=a+spread*d
     for(const sign of [-1,1])verts.push(side*(b+depth),q*cos(ang)-width*sign*sin(ang),q*sin(ang)+width*sign*cos(ang))
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    g.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);g.computeVertexNormals()
    part(g,rim,w)
   }
   oval(steel,side*(b+.014),.042*cos(a),.042*sin(a),.006,.006,.006,w)
  }
  for(let j=0;j<40;j++){
   const a=j*PI/20,rad=j%2?.175:.149
   part(new T.CircleGeometry(.005,5).rotateY(PI/2),black,w).position.set(side*(b-.041),rad*cos(a),rad*sin(a))
  }
  pack(w)
 }
 Object.defineProperty(car.userData,'axles',{value:axles})
 car.userData.lamps=red
 return car
}

import * as T from 'three'
const points=[[0,0],[0,135],[26,215],[120,295],[148,380],[106,474],[-42,557],[-77,652],[-30,735],[90,758],[284,753],[354,783],[379,849],[348,912],[280,933],[-36,929],[-186,965],[-262,1050],[-220,1145],[-95,1182],[390,1182],[540,1143],[612,1042],[609,845],[566,720],[475,582],[486,494],[610,370],[629,263],[544,167],[333,100],[274,30],[280,-36],[350,-86],[540,-91],[634,-147],[624,-232],[507,-303],[268,-304],[80,-287],[8,-213],[0,-120]]
const spline=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,-z)),true)
spline.arcLengthDivisions=16000
export const lap=Math.round(spline.getLength()),finish=lap*2
const wrap=d=>((d%lap)+lap)%lap
const line=Array.from({length:lap},(_,i)=>spline.getPointAt(i/lap))
const at=d=>line[wrap(Math.round(d))]
export function heading(d){
 const a=wrap(d),i=Math.floor(a),f=a-i
 let v=at(i+3).clone().sub(at(i-3)).lerp(at(i+4).clone().sub(at(i-2)),f)
 return Math.atan2(v.x,-v.z)
}
export function point(d,x=0,y=0){
 const a=wrap(d),i=Math.floor(a),ang=heading(d)
 const v=at(i).clone().lerp(at(i+1),a-i)
 return v.set(v.x+x*Math.cos(ang),y,v.z+x*Math.sin(ang))
}
const angles=line.map((_,i)=>heading(i))
const curves=angles.map((_,i)=>{let t=angles[wrap(i+15)]-angles[wrap(i-15)];return Math.atan2(Math.sin(t),Math.cos(t))/30})
export const curve=d=>curves[wrap(Math.round(d))]
export function mapHUD(el){
 const ctx=el.getContext('2d'),xy=v=>[105+v.x*.171,220+v.z*.171]
 let linePath=new Path2D()
 for(let i=0;i<=lap;i+=4)linePath.lineTo(...xy(at(i)))
 linePath.closePath()
 return (d,bots)=>{
 ctx.clearRect(0,0,288,288)
 for(let [color,w] of [['#081322bb',13],['#fff',5]]){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(linePath)}
 for(let pos of [...bots,d]){ctx.fillStyle=pos===d?'#dcff31':'#ff6341';ctx.beginPath();ctx.arc(...xy(at(pos)),pos===d?11:7,0,Math.PI*2);ctx.strokeStyle='#182333';ctx.lineWidth=3;ctx.stroke();ctx.fill()}
 }}

import {stops} from './green.js'
export const places=[
 ['Times Square',-73.98736,40.7555,.52],['Central Park',-73.973,40.7645,.5],['Flatiron',-73.9898,40.7402,.45],['Brooklyn Bridge',-73.9997,40.7083,2.1],['Hudson River',-74.008,40.744,.1],['Wall Street',-74.0084,40.70584,1.9],['Williamsburg',-73.9603,40.7163,.7]
].map(([n,x,d,a])=>[n,(x+73.992)*84340,(d-40.739)*111320,a])
places.push(...stops)
export function atlas(mini,full,data){
 const tile=document.createElement('canvas');tile.width=tile.height=3200
 const g=tile.getContext('2d');g.fillStyle='#303842';g.fillRect(0,0,2500,2500);g.translate(1600,1920);g.scale(.25,-.25)
 for(let k of [3,4,1])for(let r of data.json)if(r[0]===k){
 g.beginPath();for(let i=2;i<r.length;i+=2)g.lineTo(r[i],r[i+1])
 if(k===1){g.strokeStyle=r[1]>6?'#d3ceb9':'#778393';g.lineWidth=r[1]*1.4;g.stroke()}
 else{g.fillStyle=k===4?'#136287':'#427757';g.fill()}}
 function draw(el,p,big){
 let c=el.getContext('2d'),w=el.width
 c.save();c.clearRect(0,0,w,w)
 if(!big){c.beginPath();c.arc(w/2,w/2,w/2-4,0,Math.PI*2);c.clip()}
 c.fillStyle='#0d1b26';c.fillRect(0,0,w,w)
 let scale=big?w/12800:w/780
 let X=x=>w/2+(x-(big?0:p.x))*scale,Y=d=>w/2-(d-(big?1280:p.d))*scale
 c.drawImage(tile,X(-6400),Y(7680),scale*12800,scale*12800)
 if(big){
 c.font='bold 21px Arial';c.textAlign='center';c.fillStyle='white';c.shadowColor='black';c.shadowBlur=6
 for(let [x,d,name] of [[2350,5430,'TAMAN ELM'],[2350,6590,'JALUR DESA'],[0,1950,'MIDTOWN'],[-2700,300,'HUDSON'],[0,-2300,'EAST RIVER'],[3400,-3800,'BROOKLYN'],[3900,2100,'QUEENS'],[-3700,2900,'NEW JERSEY']])c.fillText(name,X(x),Y(d))
 }
 c.translate(X(p.x),Y(p.d));c.rotate(p.angle);c.beginPath();c.moveTo(0,-21);c.lineTo(14,15);c.lineTo(0,9);c.lineTo(-14,15);c.closePath();c.fillStyle='#dcff31';c.lineWidth=4;c.strokeStyle='#111';c.stroke();c.fill();c.restore()
 }
 return (p,big=false)=>draw(big?full:mini,p,big)
}

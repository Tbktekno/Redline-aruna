export const places=[['Pusat Aruna',-625,-190,0],['Tepi Sungai',-125,-180,0],['Jembatan Fajar',-159,0,Math.PI/2],['Pelabuhan Baja',1125,-178,0],['Hutan Utara',-875,3670,0]]
export function zone(x,d){return Math.abs(x)<185?'Sungai Aruna':Math.abs(d)>3250||Math.abs(x)>4125?'Hutan Pinus':x>375&&d<2000&&d>=-3000?'Pelabuhan Baja':x<0?'Pusat Aruna':'Aruna Timur'}
export function atlas(mini,full){
 let tile=document.createElement('canvas');tile.width=tile.height=1600
 let g=tile.getContext('2d')
 g.translate(800,800);g.scale(.16,-.16)
 g.fillStyle='#22493e';g.fillRect(-5000,-5000,10000,10000)
 g.fillStyle='#253241';g.fillRect(-4125,-3250,8250,6500)
 g.fillStyle='#665143';g.fillRect(375,-3000,3750,5000)
 g.fillStyle='#1689ad';g.fillRect(-100,-5000,200,10000)
 g.fillStyle='#8fa2a8'
 for(let i=-5000;i<5000;i+=250){
  g.fillRect(i+118,-5000,14,10000)
  if(i%1000===0)g.fillRect(-5000,i-13,10000,26)
  else{g.fillRect(-5000,i-7,4875,14);g.fillRect(125,i-7,4875,14)}
 }
 function draw(el,p,big){
 let c=el.getContext('2d'),w=el.width
 c.save();c.clearRect(0,0,w,w)
 if(!big){c.beginPath();c.arc(w/2,w/2,w/2-4,0,Math.PI*2);c.clip()}
 c.fillStyle='#0d1b26';c.fillRect(0,0,w,w)
 let scale=big?w/10000:w/780
 let X=x=>w/2+(x-(big?0:p.x))*scale,Y=d=>w/2-(d-(big?0:p.d))*scale
 c.drawImage(tile,X(-5000),Y(5000),scale*10000,scale*10000)
 if(big){
 c.font='bold 21px Arial';c.textAlign='center';c.fillStyle='white';c.shadowColor='black';c.shadowBlur=6
 for(let [x,d,name] of [[-2200,600,'PUSAT ARUNA'],[2300,-1200,'PELABUHAN BAJA'],[0,3960,'HUTAN UTARA'],[2300,2540,'ARUNA TIMUR'],[0,-4040,'SUNGAI ARUNA']])c.fillText(name,X(x),Y(d))
 }
 c.translate(X(p.x),Y(p.d));c.rotate(p.angle);c.beginPath();c.moveTo(0,-21);c.lineTo(14,15);c.lineTo(0,9);c.lineTo(-14,15);c.closePath();c.fillStyle='#dcff31';c.lineWidth=4;c.strokeStyle='#111';c.stroke();c.fill();c.restore()
 }
 return (p,big=false)=>draw(big?full:mini,p,big)
}

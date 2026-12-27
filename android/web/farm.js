import * as T from 'three'
export function farm(paint){
 let seed=136
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const dirt=paint(512,512,c=>{
  c.fillStyle='#b26b43';c.fillRect(0,0,512,512)
  for(let i=0;i<50000;i++){
   c.fillStyle=rnd()<.5?'#52230b30':'#fdd8a637'
   c.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*5)
  }
  for(const x of [90,175,337,422]){
   const g=c.createLinearGradient(x-25,0,x+25,0)
   g.addColorStop(0,'#512c1600');g.addColorStop(.5,'#68341788');g.addColorStop(1,'#512c1600')
   c.fillStyle=g;c.fillRect(x-25,0,50,512)
   for(let j=0;j<512;j+=8)c.fillRect(x-9,j,18,2)
  }
 })
 dirt.wrapT=T.RepeatWrapping
 const clay=new T.MeshStandardMaterial({map:dirt,bumpMap:dirt,bumpScale:.055,roughness:.71,side:T.DoubleSide})
 const leaves=paint(1024,512,c=>{
  for(let i=0;i<12;i++){
   let x=45+85*i+12*rnd(),y=55+rnd()*107
   c.lineWidth=8;c.strokeStyle='#879037';c.beginPath();c.moveTo(x,512);c.lineTo(x,y);c.stroke()
   for(let j=0;j<12;j++){
    const a=j%2?1:-1,h=500-j*(490-y)/12,w=a*(46+56*rnd())
    c.fillStyle=['#5d8224','#879a35','#486a20','#a4af48'][Math.floor(rnd()*4)]
    c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+w*.38,h-108,x+w,h-55);c.quadraticCurveTo(x+w*.5,h-80,x,h+25);c.fill()
   }
   c.fillStyle='#f3ba39';c.beginPath();c.ellipse(x+13,y+138,10,37,.31,0,Math.PI*2);c.fill()
   c.strokeStyle='#e3c37b';c.lineWidth=4
   for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(x,y+21);c.lineTo(x+j*9,y-43+rnd()*23);c.stroke()}
  }
 })
 leaves.wrapS=T.RepeatWrapping
 return {clay,corn:new T.MeshLambertMaterial({map:leaves,alphaTest:.42,side:T.DoubleSide})}
}

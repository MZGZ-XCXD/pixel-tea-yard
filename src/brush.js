
// Shared low resolution drawing primitives for the four scenic backdrops.
const systemQuiet=matchMedia('(prefers-reduced-motion: reduce)')
function animated(){return s.options.motion&&!systemQuiet.matches}
function sceneBox(id,tile,desc){
 return `<canvas class="vista ${tile}" width="400" height="225" id="${id}" role="img" aria-label="${desc}"></canvas>`
}
function inkTools(canvas){
 const ctx=canvas.getContext('2d')
 ctx.imageSmoothingEnabled=false
 const {sin,cos,PI,round}=Math
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),w,h)}
 function oval(x,y,rx,ry,c){
  ctx.fillStyle=c
  if(ry<=1)return box(x-rx,y,Math.max(1,round(rx*2)),1,c)
  for(let n=-Math.floor(ry);n<=ry;n++){
   const w=round(rx*Math.sqrt(1-n*n/(ry+.2)**2))
   ctx.fillRect(round(x)-w,round(y)+n,w*2+1,1)
  }
 }
 function line(x,y,X,Y,width,c){
  const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y),1))
  for(let i=0;i<=n;i++)box(x+(X-x)*i/n-(width>>1),y+(Y-y)*i/n-(width>>1),width,width,c)
 }
 function shape(c,...pts){
  ctx.fillStyle=c;ctx.beginPath()
  for(let i=0;i<pts.length;i+=2)ctx.lineTo(round(pts[i]),round(pts[i+1]))
  ctx.closePath();ctx.fill()
 }
 function ring(x,y,rx,ry,c,phase=0){
  const n=Math.ceil(rx*5)
  for(let i=0;i<n;i++){
   const a=i*2*PI/n
   if(sin(a*5+phase)<-.66)continue
   box(x+cos(a)*rx,y+sin(a)*ry,2,1,c)
  }
 }
 function at(x,y,f,ang=0,scale=1,sy=scale){
  ctx.save();ctx.translate(round(x),round(y));ctx.rotate(ang);ctx.scale(scale,sy);f();ctx.restore()
 }
 return {ctx,box,oval,line,shape,ring,at,sin,cos,PI}
}
function drifting(g,t,n,kind=0){
 const {sin,box}=g
 for(let i=0;i<n;i++){
  const a=i*113.7+t*(6+i%4),x=(a+sin(t+i)*4)%404,y=(i*53+t*(9+i%8)+9*sin(a/10))%231
  if(kind===2){box(x,y,1,2,'#fff5b8bb');continue}
  const w=2+Math.round(2*Math.sin(a*.3))
  box(x,y,w,2,kind?'#a0b14a':'#f29493');box(x+1,y-1,2,1,kind?'#efd372':'#ffd0c4')
 }
}
// Short non-musical contact sounds. Reuse a single context and cap the life of every sound.
let foley=null
function touchSound(kind){
 if(!s.options.sound||document.hidden||!window.AudioContext)return
 try{
  foley??=new AudioContext()
  if(foley.state==='suspended')foley.resume().catch(()=>{})
  const audio=foley,time=audio.currentTime
  const splash=kind==='splash',drop=kind==='drop'
  const len=splash?.38:drop?.14:.07
  const count=Math.ceil(audio.sampleRate*len)
  const data=audio.createBuffer(1,count,audio.sampleRate),v=data.getChannelData(0)
  let filtered=0
  for(let n=0;n<count;n++){
   const t=n/audio.sampleRate,u=t/len
   filtered=filtered*.75+(Math.random()-.5)
   v[n]=Math.exp(-u*5)*(splash?.22*Math.min(1,t*100)*filtered+.06*Math.sin(t*(2500+4400*u)):drop?.085*Math.sin(t*(3200+3100*u)):.26*filtered+.18*Math.sin(t*5800))
  }
  const player=audio.createBufferSource();player.buffer=data;player.connect(audio.destination);player.start(time)
 }catch{}
}

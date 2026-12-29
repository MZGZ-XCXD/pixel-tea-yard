
// A 24-second demonstration. Both feet stay planted through the two transfers of weight.
function cloudPose(time){
 const t=time%24,open=Math.min(1,t/4,(24-t)/4)
 const a=open*open*(3-2*open)
 const phase=(Math.max(4,Math.min(20,t))-4)*Math.PI/8
 return {a,t,phase,shift:-Math.sin(phase)*a,sweep:Math.cos(phase)*a,
  label:t<4?'松肩，抬手':t<12?'向画面左边云手':t<20?'慢慢换到右边':'下按，收势'}
}
function tai(){
 const g=inkTools($('tai')),{ctx,oval,box,shape,at,line,cos,sin,PI}=g
 ctx.clearRect(0,0,400,225)
 const {a,t,phase,shift,sweep,label}=cloudPose(tmp.phase)
 const moving=animated(),wind=moving?sin(t*2):0
 const ink='#292237',light='#fff6d3',blue='#244154',deep='#123d40',sea='#287067',jade='#47a889',foam='#93d7aa'
 const skin='#ffcc94',shade='#d88359',ribbon='#963d29',thread='#f8c769'
 if(moving)drifting(g,t,15,1)
 const x=200+shift*22,hip=110+12*a+Math.abs(shift)*4
 oval(201,197,51+a*22,7,'#49343d44')
 // Layered tapered cloth between two joints, with a darker folded underside.
 function sleeve(ax,ay,bx,by,w,v,col,highlight,edge,trim=false){
  const len=Math.hypot(ax-bx,ay-by)
  at(ax,ay,()=>{
   shape(ink,-w,0,-w+4,-5,w-4,-5,w,0,v,len-4,v-2,len,-v+2,len,-v,len-4)
   shape(col,-w+2,1,-w+5,-4,w-4,-3,w-2,1,v-2,len-5,v-4,len-1,-v+2,len-2)
   shape(edge,-w+1,1,-w+5,4,-v+6,len*.5,2,len*.75,-v+5,len-7,-v+1,len-3)
   shape(highlight,w-3,1,w-3,len*.3,v-3,len-7,v-6,len-10,w-8,7)
   shape(edge,v-4,len-13,0,len-6,v-2,len-10)
   if(trim){
    box(-v+1,len-6,2*v-2,6,deep);box(-v+1,len-5,2*v-2,2,thread);box(-v+2,len-2,v,1,jade)
   }
  },Math.atan2(ay-by,ax-bx)+PI/2)
 }
 for(const d of [-1,1]){
  const ankle=200+d*(22+25*a),kx=200+d*(23+20*a)+shift*14
  oval(ankle+d*4,196,16,3,'#35263699')
  at(ankle,189,()=>{
   shape(ink,-9,6,-8,-5,6,-7,12,-2,20,1,21,7,-9,7)
   box(-7,4,26,2,'#ffda9d');box(9,0,6,2,'#605059')
   box(-7,-8,14,9,light);box(-7,-6,14,2,'#c08a5e')
  },0,d,1)
  sleeve(x+d*11,hip-3,kx,153,15,13,blue,'#476875','#1d293f')
  sleeve(kx,150,ankle,185,13,11,blue,'#4c7176','#192c43')
 }
 const shoulder=hip-47,neck=shoulder-9
 const arm=d=>{
  const h=shift*d
  const wx=x+d*(28+4*a)+sweep*27+shift*10,wy=shoulder+47-35*a-h*32
  const ex=x+d*(30+9*a)+sweep*12,ey=shoulder+26-h*16
  sleeve(x+16*d,shoulder+2,ex,ey,11,14,sea,jade,deep)
  sleeve(ex,ey,wx,wy,14,10,jade,foam,sea,true)
  // The upper hand leads with the fingertips. A small turn reveals the palm.
  const tilt=(.13+d*(.27+.42*a))*a
  at(wx,wy,()=>{
   shape(ink,-6,1,-5,-10,-4,-15,1,-17,4,-12,5,-7,8,-9,8,-4,4,2)
   shape(shade,-5,0,-4,-11,0,-16,3,-11,4,-4,7,-8,7,-4,3,1)
   shape(skin,-4,-1,-3,-10,0,-15,2,-11,3,-4,6,-6,2,-1)
   box(-3,-10,1,6,light)
  },a>0?tilt+(1-a)*Math.PI:Math.PI,d,1)
 }
 const high=shift>0?1:-1
 arm(-high)
 at(x,hip,()=>{
  const hem=wind*2+shift*5
  shape(ink,-25,-46,-13,-53,10,-53,24,-47,20,-12,29+hem,15,1,20,-30+hem,15,-21,-13)
  shape(sea,-23,-45,-11,-51,10,-51,22,-46,18,-12,26+hem,14,1,17,-27+hem,14,-19,-12)
  shape(jade,-17,-45,9,-46,12,-12,19+hem,13,3,16,-18+hem,14,-12,-14)
  shape(foam,-15,-44,-6,-41,-11,-23,-12,-16,-16,-17)
  shape(deep,11,-49,20,-40,15,-15,24+hem,13,17+hem,13,12,-9,3,-23)
  line(-24+hem,12,1,15,2,thread);line(2,15,22+hem,12,2,thread)
  box(-7,-60,14,13,shade)
  shape(deep,-14,-53,0,-42,12,-53,16,-48,-11,-15,-17,-19,-6,-36,-18,-47)
  line(-14,-51,-2,-40,4,light);line(12,-51,-13,-20,4,light);line(14,-49,-11,-18,2,thread)
  box(-20,-14,40,10,ink);box(-19,-13,38,7,ribbon);box(-18,-12,36,2,'#f4844d')
  shape(ink,8,-10,15,-8,18+hem,9,26+hem,19,17+hem,20)
  shape(ribbon,9,-10,14,-8,17+hem,8,24+hem,18,18+hem,18)
  oval(9,-10,5,5,ink);oval(9,-10,4,4,thread);box(8,-11,3,3,ribbon)
  for(let i=0;i<3;i++)box(2-i*4,-35+i*6,7,2,light)
 })
 at(x+shift*3,neck-10,()=>{
  // Topknot, hairpin, ears and a small turn of the face.
  oval(-2,-18,10,9,ink);oval(-4,-20,7,5,'#514045')
  line(-8,-20,1,-24,2,'#79514c')
  box(-10,-16,18,4,ribbon);box(-11,-16,19,1,thread)
  line(-14,-12,13,-19,2,ink);line(-13,-13,14,-20,1,thread)
  oval(14,-20,3,3,ribbon);box(13,-22,2,2,light)
  oval(0,-1,17,18,ink);oval(0,-6,15,12,'#49363e')
  for(const d of [-1,1]){oval(15*d,6,4,5,ink);oval(15*d,6,3,4,shade)}
  at(shift*2,0,()=>{
   oval(0,3,14,15,shade);oval(-1,3,13,14,skin)
   shape(ink,-15,4,-16,-7,-10,-14,2,-17,12,-12,15,-4,14,4,6,-6,-1,-5,-5,-7)
   shape('#4e383b',-13,-6,-6,-14,5,-15,-3,-10)
   line(-11,-10,-6,-14,2,'#996447')
   for(const d of [-1,1]){
    const u=6*d
    line(u-3,0,u+2,-1,1,'#7d402c')
    box(u-2,4,4,2,ink);box(u,5,2,1,ink)
    box(u-2,8,5,2,'#f69b6f')
   }
   box(-1,8,2,2,'#d98552');box(-2,12,5,1,'#9e5339')
  })
 },shift*.04)
 arm(high)
 $('pose').textContent=label
 $('posture').style.width=t/24*100+'%'
 $('poseClock').textContent=Math.floor(t)+' / 24 秒'
}
if(typeof module!=='undefined')module.exports={cloudPose}

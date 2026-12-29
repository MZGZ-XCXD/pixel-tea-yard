
// All coordinates are on the same water surface, including ripples and the line end.
function littleFish(g,k,x,y,t,scale,angle,front=1,shade=false){
 const {ctx,shape,oval,box,at,sin,cos,line}=g
 const [,edge,back,scaleColor,belly,fin]=riverFish[k]
 const wag=sin(t*9)*4
 at(x,y,()=>{
  if(shade){
   shape('#06383f',-8,-3,-24,-7+wag,-21,wag,-25,7+wag,-8,3)
   oval(0,0,16,5,'#06383f')
   shape('#06383f',2,1,-6,9,-5,1,1,-1,-7,-9,-3,-1)
   return
  }
  at(-11,0,()=>{
   shape(edge,0,-2,-15,-10,-10,0,-15,9,1,3)
   shape(fin,0,-1,-13,-8,-9,0,-13,7,0,2)
   line(-3,0,-11,-5,1,belly);line(-3,1,-9,4,1,back)
  },sin(t*12)*.32)
  shape(edge,-8,-6,-3,-13,5,-7);shape(fin,-7,-6,-3,-11,3,-7)
  oval(1,0,16,9,edge);oval(1,0,15,8,back);oval(1,2,14,6,scaleColor)
  oval(3,5,11,3,belly);oval(7,5,6,1,'#fffae5')
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   box(-11+4*i+2*(j%2),-4+j*3,2,1,j===0?scaleColor:belly)
   box(-11+4*i+2*(j%2),-3+j*3,1,1,back)
  }
  shape(fin,5,1,-2,3,-5,9,1,7);line(6,-4,5,2,1,edge)
  oval(11,-2,3,3,edge);box(10,-4,3,4,'#ffe893');box(11,-3,2,3,edge);box(10,-3,1,1,'white')
  box(15,2,3,1,edge);box(16,0,2,1,belly)
  box(-4,-7,8,1,scaleColor);box(0,-7,3,1,'#ffffdc')
 },angle,scale*front,scale)
}
function drawRiver(w,moving){
 const g=inkTools($('river')),{ctx,oval,line,shape,box,ring,at,sin,cos,PI}=g
 ctx.clearRect(0,0,400,225)
 const t=moving?w.clock:0,age=w.age,phase=age%12.5
 const cast=tmp.cast,aim=w.aim,hook=tmp.bite
 const held=s.harvest?.net>=0
 const pull=moving?w.pull:held?1.05:-1,jumping=held||pull>=0&&pull<2.4
 const spotX=aim?.x??w.x,spotY=aim?.y??w.y
 const cream='#fffed5',foam='#c5ffe7',shadow='#083f42',edge='#492319'
 const blend=ctx.createLinearGradient(0,45,0,225)
 blend.addColorStop(0,'#06484400');blend.addColorStop(1,'#083a5366')
 box(0,45,400,180,blend)
 if(s.sky===1)box(0,0,400,225,'#264d715e')
 if(s.sky===2)box(0,0,400,225,'#bd481d42')
 function wake(x,y,r,f){
  if(f<0||f>=1)return
  ctx.save()
  ctx.globalAlpha=.93*(1-f)
  ring(x,y,2+f*r,1+f*r*.33,foam,f*4)
  ring(x,y+1,2+f*r,1+f*r*.33,shadow,f*4)
  ctx.restore()
 }
 function spray(x,y,f,h){
  if(f<0||f>=1)return
  for(let i=0;i<21;i++){
   const a=i*2.4,d=(.6+.4*sin(i*3.7))*h
   const px=x+cos(a)*d*f,py=y+sin(a)*d*f*.28-4*d*f*(1-f)
   line(px,py,px-2*cos(a),py+(1-f)*4,1,foam)
   box(px,py,2,2,i%3?cream:'#67cdb1')
  }
 }
 // Shadows below the specular highlights, then the bobber and disturbed surface.
 for(let i=0;i<7;i++){
  const d=i%2?1:-1,x=((70+i*137+t*(7+i%4*2))%500)-50
  ctx.globalAlpha=.22+.12*cos(t*1.1+i)
  littleFish(g,0,d===1?x:400-x,88+i*19+6*sin(t+i),t+i,.46+.08*(i%5),.12*cos(t+i),d,true)
 }
 ctx.globalAlpha=1
 for(let i=0;i<105;i++){
  const x=(i*157+t*(2+i%3))%400,y=52+(i*61)%173,f=sin(t*1.8+i*1.88)
  box(x,y+sin(t+i),2+Math.round((f+1)*3),1,i%3?'#b8fbc740':'#baeebe61')
  if(f>.92){box(x+4,y-1,4,1,cream);box(x+6,y-3,1,4,cream)}
 }
 for(let i=0;i<6;i++)wake(32+i*67,77+(i*81)%115,18,(t*.44+i*.16)%1)
 if(s.sky===1&&moving){
  for(let i=0;i<42;i++){
   const x=(113*i)%400,y=64+(i*41)%160,f=(t*1.5+i*.29)%1
   if(f<.62)line(x-7+11*f,y-190+306*f,x-6+11*f,y-181+306*f,1,'#d4efffa1')
   else wake(x,y,9,(f-.62)/.38)
  }
 }
 if(s.sky===2)for(let i=0;i<24;i++)box(214+(i*89)%62+sin(i+t)*5,52+7*i,4+i%9,1,'#ffde89b5')
 // An amber dragonfly on the far side of the lilies.
 const fx=336+sin(t*.54)*24,fy=112+cos(t*.73)*8
 oval(fx+3,fy+13,7,2,'#11372b44')
 at(fx,fy,()=>{
  for(let d of [-1,1]){
   const a=d*(4+2*cos(t*34))
   shape('#e6ffdfda',0,0,6,a,9,a,5,a*.4)
   shape('#d4ffefb5',0,0,-8,a,-10,a,-5,a*.3)
  }
  box(-8,-1,14,2,'#713823');box(-8,-1,12,1,'#ffbb42');box(4,-1,3,3,'#572b21')
 },.41*cos(t*.75))
 // Near edge of the jetty, sunlit planks, rope and bamboo pole.
 for(let i=0;i<5;i++){
  const x=32*i,y=189+i*8
  box(x,y,33,42,'#502c23');box(x+2,y+1,30,42,i%2?'#ae6132':'#c37642')
  box(x+3,y+1,29,2,'#ffc87f');box(x+3,y+4,1,33,'#ffe391')
  for(let j=0;j<5;j++)box(x+7+j*5,y+3+j%3*3,1,10+(j*7)%13,'#78351d99')
  oval(x+19,y+6,2,2,'#592d1d');box(x+19,y+5,1,1,cream)
 }
 for(let y=173;y<225;y+=2){box(5,y,29,2,'#4a2318');box(8,y,23,2,'#93481f');box(10,y,5,2,'#d98b48')}
 for(let i=2;i>=0;i--){oval(19,191+i*5,17,6,edge);oval(19,190+i*5,16,5,'#dfaa58');box(14,192+i*5,12,1,'#fff0ae');box(8,194+i*5,18,1,'#83422b')}
 oval(19,174,16,8,edge);oval(19,173,14,6,'#de8f42');oval(19,173,9,4,'#974b25');oval(19,172,7,3,'#ffc26c')
 const progress=cast&&moving?Math.min(1,age/.74):1
 const bob=hook?4+sin(phase*12)*1.7:w.stage==='nibble'?6*Math.max(0,sin(phase*12)):0
 let x=spotX+(hook?sin(t*6)*3:0),y=spotY+sin(t*2.2)*1.1
 const flex=hook?12+3*cos(t*8):cast?3:0
 const flick=progress<1?sin(progress*PI*2)*22:jumping?(1-Math.min(pull,1))*24:0
 const sx=60,sy=230,bx=(cast||jumping||aim?58+spotX*.33:128)-flick,by=cast||jumping||aim?41+flex-flick*.44:74+sin(t*1.2)*2
 for(let pass=0;pass<3;pass++){
 let oldX=sx,oldY=sy
 for(let i=1;i<=55;i++){
  const u=i/55,X=sx+(bx-sx)*u+u*(u-1)*(19+flex),Y=sy+(by-sy)*u-4*u*(1-u)*(8+flex)
  const width=Math.round(8-6*u)
  if(!pass)line(oldX,oldY,X,Y,width+2,edge)
  if(pass===1)line(oldX,oldY,X,Y,width,i<10?'#764125':'#ce7e26')
  if(pass===2){
  line(oldX-1,oldY,X-1,Y,1,'#ffda81')
  if(i%10===0||i<9&&i%2===1||i===55){
   line(X-width/2,Y-1,X+width/2,Y+1,3,'#55241c')
   line(X-width/2,Y-2,X+width/2,Y,1,'#ffdb79')
  }
  }
  oldX=X;oldY=Y
 }
 }
 function thread(ex,ey,sag){
  let ox=bx,oy=by
  for(let i=1;i<=30;i++){
   const u=i/30,X=bx+(ex-bx)*u,Y=by+(ey-by)*u+sag*4*u*(1-u)
   line(ox,oy+1,X,Y+1,1,'#11474365');line(ox,oy,X,Y,1,'#fff7c9ed')
   ox=X;oy=Y
  }
 }
 function float(x,y,depth,angle){
  ctx.save()
  ctx.beginPath();ctx.rect(x-19,y-50,38,53);ctx.clip()
  at(x,y+depth,()=>{
   box(-2,-33,5,35,'#452119');box(-1,-32,3,27,'#fffcc9')
   box(-1,-32,3,8,'#fb3829');box(-1,-20,3,4,'#ef4224')
   oval(0,-4,5,10,edge);oval(0,-4,4,8,'#d94022');box(-3,-6,7,4,'#ffdc76');box(-2,-10,1,4,cream)
  },angle)
  ctx.restore()
 }
 if(aim){
  for(let k=0;k<10;k++){
   let u=k/10;box(bx+(x-bx)*u,by+(y-by)*u-19*sin(PI*u),3,2,cream)
  }
  ring(x,y,20+sin(t*6)*3,7,'#fff6b2');oval(x,y,4,2,cream);return
 }
 if(cast){
  if(progress<1){
   const ax=bx+8+(x-bx-8)*progress,ay=by+30+(y-by-30)*progress-40*sin(PI*progress)
   thread(ax,ay-12,8);float(ax,ay,0,.55*progress);return
  }
  const depth=(hook?32:0)+bob-(w.clock-w.miss<.47?Math.sin((w.clock-w.miss)*6.6)*8:0)
  if(phase>1.15){
   const approach=Math.min(1,(phase-1.15)/3.3),leave=Math.max(0,(phase-10.5)/2)
   ctx.globalAlpha=.46
   littleFish(g,w.kind,x+78*(1-approach)+95*leave-12*sin(t*2.6),y+4+sin(t*3)*3,t,1.05,.25*cos(t*3),leave?1:-1,true)
   ctx.globalAlpha=1
  }
  thread(x,y+Math.min(-1,depth-31),hook?1:12+sin(t)*1.6)
  if(!hook){
   for(let j=0;j<9;j++)box(x+2*sin(j+t),y+4+j*2,3,1,j%2?'#ffeab775':'#fc523c88')
   float(x,y,depth,sin(t*3)*.06)
  }
  if(moving){
   wake(x,y,44,(age-.74)*.98);spray(x,y,(age-.74)*2,15)
   if(hook)spray(x,y,(phase-4.5)*2,18)
   for(let i=0;i<3;i++)wake(x,y,hook?46:23,(t*(hook?1.06:.5)+i/3)%1)
  }
  ring(x,y+2,hook?15:9,hook?5:3,foam)
  if(hook){
   ring(x,y+1,31,11,cream,t)
   for(let i=0;i<8;i++)box(x+16*sin(i*6.8+t*8),y-3-8*cos(i+t*3),2,2,foam)
  }
 }else if(jumping){
  const f=Math.min(1,pull/1.05),dx=spotX>215?-75:75,dir=Math.sign(dx)
  const px=x+dx*f,py=y+13*f
  wake(x,y,54,pull);spray(x,y,pull*1.44,32)
  if(f<1){
   const jump=sin(f*PI)*Math.min(70,spotY-31)
   oval(px,py+2,23,5,'#09283a55')
   if(f<.28)thread(px,py-jump,5)
   littleFish(g,w.kind,px,py-jump,pull*2,1.58+.46*sin(f*PI),dir*(f-.5)*2.45,dir)
   for(let j=0;j<6;j++)box(px-24*dir+sin(4*j)*19,py-jump*.83+12*cos(j*3.4+t*5),2,3,foam)
  }else if(held){
   const cy=py+2*sin(t*2)
   line(px+32,cy+12,px+102,cy+83,9,edge);line(px+32,cy+12,px+102,cy+83,5,'#e59836')
   oval(px,cy+3,52,22,edge);oval(px,cy,51,21,'#ffc963');oval(px,cy,47,18,'#1f6868')
   ctx.save();ctx.beginPath();ctx.ellipse(px,cy,46,17,0,0,Math.PI*2);ctx.clip()
   for(let j=-60;j<=60;j+=8)for(const dir of [-1,1])line(px+j,cy-20,px+j+dir*28,cy+20,1,'#bde8bf99')
   ctx.restore()
   littleFish(g,w.kind,px+dir*6,cy-7,t,1.78,.12*sin(t*5),dir)
   if(moving)spray(px,py,(pull-1.05)*1.8,19)
  }else{
   ctx.globalAlpha=.54*(1-(pull-1.05)/1.35)
   littleFish(g,w.kind,px+dir*(pull-1.05)*70,py-(pull-1.05)*24,t,1.23,-dir*.35,dir,true)
   ctx.globalAlpha=1
   spray(px,py,(pull-1.05)*1.8,27);wake(px,py,58,(pull-1.05)*.78)
  }
 }else{
  const ax=bx+7*sin(t*1.25)
  thread(ax,by+23,0);float(ax,by+54,0,sin(t*1.25)*.08)
 }
}

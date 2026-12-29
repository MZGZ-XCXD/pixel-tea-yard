
// The canvas uses the same 320 × 180 grid as the pointer controls.
// Render type at triple resolution so it stays sharp on a small screen.
function drawTable(m){
 const canvas=$('table'),out=canvas.getContext('2d')
 if(!m.layer){
  m.layer=document.createElement('canvas');m.layer.width=320;m.layer.height=180
 }
 const p=m.layer.getContext('2d'),labels=[]
 const t=animated()?performance.now()/1000:0
 p.clearRect(0,0,320,180)
 const dark='#41251a',gold='#ffdb77',white='#fff6d3',edge='#193c37'
 function box(x,y,w,h,color){p.fillStyle=color;p.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function oval(x,y,w,h,c){
  p.fillStyle=c
  for(let i=-h;i<=h;i++){
   let a=Math.round(w*Math.sqrt(1-i*i/(h+.25)**2))
   p.fillRect(Math.round(x)-a,Math.round(y)+i,2*a+1,1)
  }
 }
 function stroke(x,y,u,v,w,c){
  let len=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  for(let i=0;i<=len;i++)box(x+(u-x)*i/len-w/2,y+(v-y)*i/len-w/2,w,w,c)
 }
 function path(color,...points){
  p.fillStyle=color;p.beginPath()
  for(let i=0;i<points.length;i+=2)p.lineTo(points[i],points[i+1])
  p.closePath();p.fill()
 }
 function label(x,y,str,ok=false,w=42){
  box(x-w/2,y-8,w,17,dark);box(x-w/2+1,y-7,w-2,15,ok?'#176454':'#68351c')
  box(x-w/2+2,y-7,w-4,1,ok?'#9bd899':'#c57b39')
  labels.push([x,y+.5,str])
 }
 function flower(x,y,f=false){
  for(let i=0;i<5;i++)oval(x+Math.sin(i*1.257)*3,y+Math.cos(i*1.257)*3,2,2,f?'#ffb79c':'#fff6ce')
  box(x-1,y-1,3,3,'#d8831c');box(x,y-1,1,1,white)
 }
 function steam(x,y){
  for(let k=-1;k<=1;k++)for(let i=0;i<12;i++){
   let a=(i*2+t*11+k*4+24)%24
   p.globalAlpha=(1-a/24)*.83
   box(x+k*11+Math.sin(a/4+t+k)*2,y-a,2,2,'#fffde2')
  }
  p.globalAlpha=1
 }
 function leaf(x,y,g,i){
  const c=g?['#d9751d','#ffaf24','#ffe477','#fff5b0']:['#285b2c','#578632','#94bc44','#deec81']
  if(g){box(x-2,y,5,2,c[i%3]);box(x,y-1,2,4,c[1+i%3]);box(x,y,1,1,'#df6c0c')}
  else{stroke(x-2,y+i%4-2,x+2,y-i%4+2,2,c[i%3]);box(x,y,2,1,c[1+i%3])}
 }
 function scatter(x,y,g,n,r){
  for(let i=0;i<n;i++){
   let rad=r*Math.sqrt(1-i/n)
   leaf(x+rad*Math.cos(i*2.4),y+rad*.39*Math.sin(i*2.4),g,i)
  }
 }
 function tray(y){
  box(0,y,320,180,dark)
  box(0,y+2,320,4,'#a25326');box(0,y+2,320,1,'#ffc779')
  box(3,y+7,314,170-y,'#e09042')
  box(5,y+10,310,164-y,'#63301c')
  for(let i=0;i<27;i++){
   let x=i*11+12
   box(x,y+14,10,155-y,['#b96a33','#c97b3b','#b86630','#c07636'][i%4])
   box(x,y+14,1,155-y,'#ec9c50');box(x+9,y+14,1,155-y,'#98502b')
   for(let j=1;j<4;j++)box(x+2+(i+j*2)%6,y+14+(i*31+j*47)%(141-y),1,8+(i*13+j*5)%9,'#923d1a44')
  }
  box(12,y+14,296,3,'#4b1f1466');box(6,172,308,1,'#ffcc74')
  for(let x of [6,313])for(let q of [y+10,173]){
   box(x-2,q-2,5,5,dark);box(x-1,q-1,3,3,'#f9b85a');box(x-1,q-1,1,1,white)
  }
  for(let j=0;j<2;j++){
   p.save()
   if(j){p.translate(320,0);p.scale(-1,1)}
   stroke(0,160,21,144,3,'#4d3020');stroke(20,144,28,126,2,'#4d3020')
   for(let i=0;i<3;i++){
    let x=13+4*i,q=149-i*9
    path('#234c31',x,q,x-7,q-5,x-8,q-12,x-2,q-8)
    path('#539044',x,q,x+4,q-5,x+12,q-7,x+8,q-1)
   }
   flower(17,144);flower(25,132,true);flower(11,152,true)
   p.restore()
  }
 }

 function pot(x,y,open,angle){
  p.save();p.translate(Math.round(x-51),Math.round(y-14));p.rotate(angle);p.translate(51,14)
  oval(30,-1,17,18,edge);oval(30,-2,15,15,'#458676')
  oval(30,-3,14,13,'#9bcc9a');oval(30,-2,12,12,edge)
  p.save();p.globalCompositeOperation='destination-out';oval(30,-2,10,10,'black');p.restore()
  for(let i=0;i<5;i++)box(40+i%3,-8+i*3,6,2,'#bc8034')
  path(edge,-18,13,-36,8,-48,-9,-54,-12,-56,-16,-43,-16,-37,-10,-32,-5,-16,-8)
  path('#529680',-20,10,-35,6,-47,-11,-51,-14,-44,-14,-38,-8,-34,-4,-20,-6)
  stroke(-45,-12,-36,0,3,'#acd6a4');box(-54,-15,11,2,gold)
  oval(0,23,19,4,edge);oval(0,22,17,3,'#b88538');box(-16,22,32,2,gold)
  oval(0,0,32,24,edge);oval(0,-1,30,22,'#23574e');oval(-1,-4,29,20,'#428675')
  oval(-4,-6,26,17,'#69b69b');oval(-7,-10,20,11,'#8fd2ac')
  box(-24,-8,4,6,'#bce6be');box(-20,-12,5,4,'#fff4bf')
  stroke(-18,9,12,-1,2,'#286853');stroke(-3,4,0,-4,1,edge)
  flower(-10,6);flower(0,-3,true);flower(9,1)
  box(14,6,2,2,gold);box(17,3,2,2,gold)
  oval(0,-18,23,8,edge);oval(0,-19,21,7,gold)
  if(open){
   oval(0,-19,19,6,'#4c2816');oval(0,-17,16,4,'#a76626')
   oval(-4,-18,10,2,'#efb050')
  }else{
   oval(0,-21,20,7,edge);oval(0,-22,18,6,'#46856d')
   oval(-2,-24,14,4,'#91c99f');oval(0,-28,6,4,edge);oval(0,-29,4,3,'#e6ab45');box(-2,-31,3,2,white)
  }
  p.restore()
 }
 function teaDish(x,g){
  oval(x+2,135,37,15,'#58251588')
  oval(x,129,36,17,dark);oval(x,127,35,16,'#975833')
  oval(x,124,35,16,'#e39545');oval(x,122,36,15,dark)
  oval(x,122,34,14,'#ffce78');oval(x,122,31,12,'#70331a')
  scatter(x,121,g,87,27)
  label(x,155,g?'桂 花':'嫩 叶',!g)
 }
 function loadTea(){
  const a=m.hold,hit=a&&Math.abs(a.x-160)<=52&&a.y<=95
  oval(163,92,47,10,'#42261688')
  pot(160,65,true,0)
  steam(160,41)
  for(let i=0;i<28;i++){
   let u=i*Math.PI/14+t*.3
   box(159+Math.cos(u)*(hit?31:28),45+Math.sin(u)*(hit?13:11),hit?4:2,2,hit?white:gold)
  }
  for(let f of [-1,1]){
   let x=160+f*59
   for(let i=0;i<10;i++){
    let v=(t*.45+i*.1)%1
    box(x+f*32*(1-v)-f*28*v,96-45*v,2,2,'#fff2a7')
   }
   let r=x-28*f
   stroke(r,51,r+f*11,52,2,gold);stroke(r,51,r+f*4,60,2,gold)
  }
  teaDish(68,0);teaDish(252,1)
  if(a){scatter(a.x,a.y,a.leaf,32,14);leaf(a.x+4,a.y+9,a.leaf,1)}
 }
 function cup(c){
  const x=c.x,ok=inBand(c),deep=c.level,water=Math.round(137-46*deep)
  oval(x+3,144,40,10,'#3d1b1799');oval(x,142,40,9,edge);oval(x,141,38,8,'#91c7b2')
  oval(x,141,34,6,white);oval(x,141,27,4,'#57897b')
  box(x-20,136,40,8,edge);box(x-18,136,36,6,'#83b6a4')
  for(let i=0;i<=51;i++){
   let ww=37-Math.round(i*i/165)
   box(x-ww,89+i,2*ww+1,1,edge)
   if(i>=50)continue
   box(x-ww+2,89+i,2*ww-3,1,'#77a79b')
   box(x-ww+4,89+i,2*ww-9,1,'#fff9d9')
   if(i>=48)continue
   box(x-ww+7,89+i,2*ww-14,1,89+i<water?'#dfefcf':m.ticket?blends[m.leaf][3]:m.leaf?'#e99128':'#94b341')
   box(x-ww+10,89+i,3,1,'#fffde67a')
  }
  oval(x,90,38,7,edge);oval(x,90,36,5,white);oval(x,90,32,4,'#96b7a9')
  if(deep>0){
   const a=30-Math.round((water-89)**2/165)
   oval(x,water,a,3,m.ticket?blends[m.leaf][2]:m.leaf?'#ffca48':'#c9db69')
   box(x-a+5,water-1,9,1,white)
   if(m.hold&&c===underSpout(m)){
    const ripple=animated()?(t*3)%1:.5
    for(let j=0;j<24;j++)box(x+Math.cos(j*.26)*a*ripple,water+Math.sin(j*.26)*3*ripple,2,1,'#fffad6cc')
   }
   leaf(x+6+Math.cos(t*2)*3,water,m.leaf,0)
   steam(x,84)
  }
  if(c.target){
   const y=Math.round(137-c.target*46),color=ok?'#178054':'#ffcd4d'
   for(let i of [-1,1]){
    const h=x+i*41
    path(dark,h+6*i,y-7,h-6*i,y,h+6*i,y+7)
    path(color,h+5*i,y-5,h-3*i,y,h+5*i,y+5)
   }
   for(let i=-30;i<31;i+=8){box(x+i,y-1,6,3,'#59391e');box(x+i,y,6,1,color)}
  }
  const text=m.ticket?Math.round(deep*10)+' 分':!c.target?(deep<.26?'添 茶':teaName(m)):ok?'正 好':deep>c.target?'偏 多':(c.target*10)+' 分'
  label(x,159,text,!m.ticket&&(ok||(!c.target&&deep>=.26)),!c.target?64:44)
 }
 function serveTea(){
  const c=underSpout(m),x=m.spout
  for(let a of m.cups)cup(a)
  const y=m.hold?52+m.lift*10:39
  if(m.hold){
   let end=c?Math.max(91,137-c.level*46):139
   if(!c){oval(x,140,10,3,'#703b2388');oval(x,139,8,2,'#ffd96e')}
   const w=m.lift>.5?5:m.lift<-.5?3:4
   box(x-w/2,y,w,end-y+1,m.ticket?blends[m.leaf][3]:'#cd7921')
   box(x-w/2+1,y,w-1,end-y+1,m.ticket?blends[m.leaf][2]:m.leaf?'#ffcf4a':'#d8de68')
   for(let i=0;i<5;i++){
    box(x,y+((t*120+i*15)%(end-y)),1,4,white)
    const f=(t*3+i*.2)%1
    box(x+(i%2?1:-1)*f*12,end-18*f*(1-f),2,2,white)
   }
  }else for(let i=0;i<7;i++)box(x,44+i*5,2,2,white)
  pot(x+51,y+14,false,m.hold?-.39-m.lift*.1:0)
 }

 function cookPan(){
  const cold=m.cold
  oval(163,103,113,75,'#45201088')
  for(let i of [-1,1]){
   let x=160+i*115
   oval(x,91,24,19,dark);oval(x,91,21,16,'#c3813a')
   oval(x,91,15,11,dark);oval(x,91,12,9,'#9b5324')
   for(let j=-4;j<5;j++)box(x+i*17-4,89+j*3,9,2,'#eebb6b')
  }
  oval(160,92,114,83,'#291c19');oval(160,90,112,80,cold?'#fffdcf':'#85888b')
  oval(160,91,109,78,cold?'#88b4a1':'#333340');oval(160,92,105,75,cold?'#deeace':'#262327')
  oval(160,95,96,68,cold?'#fef1c9':'#433638')
  if(m.fishKind!=null){
   oval(160,92,97,68,['#d4b070','#7b872d','#973c23'][m.recipe])
   oval(160,92,90,62,['#f1d893','#a3ac39','#c95528'][m.recipe])
   for(let i=0;i<52;i++)box(160+Math.sin(i*7)*84,92+Math.cos(i*5)*36,3,2,'#ffe7ab')
  }
  const foodColors=m.fishKind!=null?[['#dd963e','#ffdc7a','#fff0b0'],['#397539','#8dd642','#fff19b'],['#af4128','#f88a3e','#ffcd55']][m.recipe]:m.i===9||m.i===11?['#407e48','#d7eda0','#93c14d']:m.i===10?['#a54422','#d87724','#ffca75']:['#d7892c','#ffca50','#fff3b5']
  if(m.fishKind==null)for(let i=0;i<154;i++){
   let a=i*2.4,r=Math.sqrt(i/154)
   box(160+Math.cos(a)*89*r,94+Math.sin(a)*62*r,3,2,foodColors[i%3])
  }
  m.food.forEach((a,k)=>{
   let x=a.x,y=a.y,done=a.mix===1
   if(!done){
    for(let j=0;j<36;j++){
     const u=j*Math.PI/18-Math.PI/2
     box(x+Math.cos(u)*26-1,y+Math.sin(u)*22-1,3,3,j<36*a.mix?'#71e399':'#ffdb69')
    }
   }
   if(m.fishKind!=null){
    const count=Math.ceil(13*(1-a.mix))
    for(let n=0;n<count;n++){
     const u=n*2.4+k,r=3+n*.95
     const sx=x+Math.sin(u)*r+a.dx*.6,sy=y+Math.cos(u)*r+a.dy*.6
     if(m.recipe===2){oval(sx,sy,5,4,'#742412');oval(sx-1,sy-1,4,3,'#ad321b');box(sx-2,sy-3,3,1,'#ffbe56')}
     else{
      const ex=sx+Math.cos(n)*9,ey=sy+Math.sin(n)*6
      stroke(sx,sy,ex,ey,4,m.recipe?'#305131':'#874521')
      stroke(sx,sy-1,ex,ey-1,2,foodColors[1]);box(ex,ey-2,2,1,foodColors[2])
     }
    }
   }else for(let i=0;i<60;i++){
    let r=Math.sqrt(1-i/60),v=i*2.4+a.mix*2
    const q=done?0:1-a.mix
    let dx=x+(r*19+8*a.mix)*Math.sin(v)+a.dx*q
    let dy=y+(r*14+4*a.mix)*Math.cos(v)+a.dy*q
    if(i%3===0&&animated()&&m.hold&&Math.hypot(x-m.spoon[0],y-m.spoon[1])<50){
     const air=(t*3+i*.17)%1
     dy-=4*air*(1-air)*(9+i%14);dx+=(air-.5)*(i%2?21:-21)
    }
    let b=i%7===1?['#37632e','#76c13c']:i%9===1?['#a63313','#f67530']:i/60<a.mix?foodColors:['#d1aa72','#fff2ca']
    box(dx-2,dy+1,6,4,b[0]);box(dx-2,dy,5,3,b[1]);box(dx,dy,2,1,'#fff4db')
   }
   if(done){
    oval(x,y,8,8,edge);oval(x,y-1,7,7,'#378568')
    stroke(x-4,y-1,x-1,y+2,2,white);stroke(x-1,y+2,x+4,y-4,2,white)
   }
  })
  if(m.fishKind!=null){
   const x=166+Math.sin(t*2)*1.7
   oval(x,98,39,13,'#502e2073')
   littleFish(inkTools(m.layer),m.fishKind,x,92,0,1.72,-.04,1)
   for(let j=0;j<mixed(m);j++){
    const u=x-17+j*5
    stroke(u-1,101,u+5,83,3,foodColors[0])
    stroke(u,99,u+5,83,1,foodColors[2])
    box(u-1,82+j%3*5,6,3,'#46732c')
   }
  }
  if(!cold&&animated())for(let i=0;i<17;i++){
   const a=i*2.4+Math.sin(i+t)*.06,f=(i*.37+t*.98)%1
   const x=160+Math.cos(a)*96,y=89+Math.sin(a)*68
   oval(x,y,1+f*2,1,'#fee589b0')
   box(x,y-1,2,1,white)
  }
  if(!cold){steam(93,60);steam(197,42);steam(130,145)}
  const [x,y]=m.spoon
  p.save();p.translate(Math.round(x),Math.round(y));p.rotate(.72)
  oval(0,3,14,17,'#33201599')
  box(-5,-72,10,65,dark);box(-3,-70,6,61,'#be6a29');box(-2,-70,2,60,'#ffca68')
  oval(0,-2,14,16,dark);oval(0,-3,12,14,'#b36829');oval(0,-5,11,12,'#fcbd60');oval(0,-5,9,10,'#d58136')
  box(-6,-8,2,8,'#ffcf72')
  p.restore()
 }
 if(m.kind==='tea'){
  tray(m.leaf<0?68:73)
  if(m.leaf<0)loadTea()
  else serveTea()
 }else{tray(0);cookPan()}
 out.clearRect(0,0,960,540)
 out.imageSmoothingEnabled=false
 out.drawImage(m.layer,0,0,960,540)
 out.fillStyle=white;out.font='bold 34px "Microsoft YaHei",sans-serif';out.textBaseline='middle';out.textAlign='center'
 for(let [x,y,str] of labels)out.fillText(str,x*3,y*3)
}

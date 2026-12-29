
// Ink washes on a fibrous sheet. Keep the same 360 × 225 export size as older paintings.
function riceSheet(c,scene=false){
 const g=inkTools(c),{ctx,box,line,oval,shape,sin,cos}=g
 box(0,0,360,225,'#fff3cd')
 for(let i=0;i<1280;i++)box((i*137.13)%360,(i*i*81.37)%225,2+i%4,1,i%2?'#a9834923':'#ffffff7a')
 if(!scene)return
 oval(272,51,18,18,'#dc673fd4')
 function ridge(level,w,h,color){
  for(let x=0;x<360;x++){
   const y=level-h*(.83*Math.abs(sin(x/w+level))+.11*sin(x/15)+.08*sin(x/4)+.07*cos(x/6))
   box(x,y,1,Math.ceil(level-y+14),color)
   if(x%4===0)box(x,y+1,1,x%10+4,'#fff8e45c')
  }
 }
 ridge(113,82,56,'#759e982f');ridge(122,57,54,'#547d7f42');ridge(131,73,42,'#345d664d')
 box(0,137,360,88,'#aac5b0')
 for(let i=0;i<170;i++)box(347*i%360,137+(i*71)%89,3+i%18,1,i%2?'#749d9864':'#f6f4d991')
 for(let i=0;i<18;i++)box(261+sin(i*7)*12,138+i*3,6+i%17,1,'#ffcb8585')
 for(let i=0;i<16;i++){
  const x=i*7,y=118+i%4*2
  line(x,y-3,x,145,1,'#203e40')
  for(let j=0;j<8;j++)oval(x+sin(j)*3,y-5+j*2,3,3,'#40665beb')
 }
 shape('#385654',0,138,102,138,123,146,0,152)
 shape('#243637',229,183,276,183,269,188,236,188)
 line(245,182,245,151,1,'#434b40')
 shape('#fff5cc',246,152,266,180,246,180);shape('#d6aa6a',244,158,244,179,233,179)
 for(let i=0;i<3;i++){
  let x=172+i*12,y=61-(i%2)*8
  line(x-4,y-3,x,y,1,'#333e3c');line(x,y,x+4,y-4,1,'#333e3c')
 }
}
function initPaint(i){
 const c=$('paint'),ctx=c.getContext('2d')
 riceSheet(c,i===13)
 tmp.ink='#382418';tmp.press=0;tmp.inked=false;paintPen=null
 function pos(e){
  const b=c.getBoundingClientRect()
  return [(e.clientX-b.left-c.clientLeft)*c.width/c.clientWidth,(e.clientY-b.top-c.clientTop)*c.height/c.clientHeight]
 }
 function dab(x,y,r){
  ctx.fillStyle=tmp.ink
  ctx.globalAlpha=.2
  ctx.beginPath();ctx.arc(x,y,r+1.4,0,Math.PI*2);ctx.fill()
  ctx.globalAlpha=.95
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  ctx.globalAlpha=1
 }
 c.onpointerdown=e=>{
  if(!e.isPrimary||e.button)return
  c.setPointerCapture(e.pointerId);paintPen=pos(e);tmp.inked=true;tmp.press=i===6?3:1.7
  tmp.strokeTime=e.timeStamp
  dab(...paintPen,tmp.press)
 }
 c.onpointermove=e=>{
  if(!paintPen||!e.isPrimary)return
  const [ax,ay]=paintPen,[x,y]=pos(e),d=Math.hypot(ax-x,ay-y)
  const speed=d/Math.max(5,e.timeStamp-tmp.strokeTime)
  tmp.strokeTime=e.timeStamp
  const w=e.pointerType==='pen'?.4+e.pressure*1.4:1/(1+speed*1.1)
  const target=tmp.press*.54+(.83+(i===6?4.3:2.25)*w)*.46
  const steps=Math.ceil(d)
  for(let j=1;j<=steps;j++){
   const u=j/steps
   dab(ax+(x-ax)*u,ay+(y-ay)*u,tmp.press+(target-tmp.press)*u)
  }
  paintPen=[x,y];tmp.press=target
 }
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(e.isPrimary)paintPen=null}
}
function versePreview(){
 const c=$('verseSheet'),t=$('verse').value.trim()
 const g=inkTools(c),{ctx,box,oval,line}=g
 riceSheet(c)
 for(let i=0;i<2;i++){
  ctx.strokeStyle='#9b582a';ctx.lineWidth=1;ctx.strokeRect(6+i*3+.5,6+i*3+.5,347-i*6,212-i*6)
 }
 oval(301,48,18,18,'#efad6c')
 for(let i=0;i<108;i++)box(11+Math.round(i*65.7)%305,188+(i*97)%25,3+i%15,1,'#6386875c')
 for(let i=0;i<7;i++){
  const x=17+i*14,y=158+(i*19)%23
  line(x,y,x-2,196,2,'#55755f')
  for(let j=0;j<5;j++)oval(x+Math.sin(i*j)*4,y+5*j,5,4,'#487364b3')
 }
 const chars=Array.from(t),size=chars.length>9?21:27
 ctx.fillStyle='#372b24';ctx.font='bold '+size+'px STKaiti,KaiTi,serif';ctx.textAlign='center'
 ctx.fillText(chars.slice(0,12).join(''),180,chars.length>12?87:112,315)
 if(chars.length>12)ctx.fillText(chars.slice(12).join(''),180,138,315)
 ctx.fillStyle='#aa3526';ctx.fillRect(288,156,29,29);ctx.fillStyle='#fff4c9'
 ctx.font='bold 20px KaiTi,serif';ctx.fillText('闲',302,177)
 c.classList.remove('inkIn');void c.offsetWidth;c.classList.add('inkIn')
}

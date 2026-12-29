
function stringAt(y){return Math.max(0,Math.min(6,Math.round((y-63)/17)))}
function touchString(w,i){
 w.keys??=new Set()
 if(!w.keys.has(i)&&w.keys.size===3)rememberVisitor(1)
 w.keys.add(i)
 w.notes[i]=w.age
}
function strikeString(i,x=200){
 if(view!=='qin')return
 const w=tmp.scene
 touchString(w,i)
 w.lit=i;w.version++;w.hit=x
 const names=['一','二','三','四','五','六','七']
 $('resonance').textContent='第'+names[i]+'弦'
 const audio=$('qin')
 // A single recorded pluck follows the string under the finger. There is no sequencer.
 audio.pause();audio.currentTime=0;audio.preservesPitch=false
 audio.playbackRate=[.75,.84,.94,1,1.125,1.26,1.5][i]
 audio.play().catch(()=>alertMsg('声音没能播放。'))
 playScene()
}
function wireInstrument(){
 const area=$('strings')
 let drag=null,suppress=false
 function pick(e){
  const b=area.getBoundingClientRect()
  const i=stringAt((e.clientY-b.top)*225/b.height)
  if(i!==drag){
   // A fast swipe may span several strings between two pointer events.
   if(drag!==null){
    const direction=Math.sign(i-drag)
    for(let j=drag+direction;j!==i;j+=direction)touchString(tmp.scene,j)
   }
   drag=i;strikeString(i,Math.max(46,Math.min(351,(e.clientX-b.left)*400/b.width)))
  }
 }
 area.onpointerdown=e=>{
  if(!e.isPrimary||e.button)return
  area.setPointerCapture(e.pointerId)
  suppress=true;pick(e)
 }
 area.onpointermove=e=>{if(e.isPrimary&&drag!==null)pick(e)}
 area.onlostpointercapture=area.onpointerup=area.onpointercancel=()=>{drag=null}
 area.onclick=e=>{
  if(suppress&&e.detail){e.stopPropagation();if(lesson)lesson.action='pluck'}
  suppress=false
 }
 area.onkeydown=e=>{
  if(e.key>='1'&&e.key<='7'&&e.key.length===1){
   e.preventDefault()
   if(lesson)lesson.action='pluck'
   strikeString(+e.key-1)
  }
 }
}
function paintStrings(g,w,t,moving){
 const {at,box,line,shape,oval,ring,sin,cos,PI}=g
 const edge='#2f181d',gold='#fbc275',red='#ac4834'
 if(moving)drifting(g,t,14,2)
 box(0,0,400,225,'#31171739')
 // Lacquer, carved shoulders, bridge, thirteen mother-of-pearl studs.
 const body=[8,44,27,36,81,36,91,42,118,42,128,35,260,34,279,24,365,22,382,27,393,44,393,182,382,199,336,203,278,200,259,189,125,188,115,180,91,180,81,187,21,187,8,179]
 at(3,7,()=>shape('#30141ad9',...body))
 shape(edge,...body)
 at(200,113,()=>{
  shape('#803728',...body.map((x,i)=>x-(i%2?113:200)))
 },0,.982,.96)
 const lacquer=g.ctx.createLinearGradient(0,29,0,202)
 ;['#631b1c','#ad4630','#7e2921','#612023','#462025','#331c20','#6f2920'].forEach((c,i)=>lacquer.addColorStop(i/6,c))
 at(200,113,()=>shape(lacquer,...body.map((x,i)=>x-(i%2?113:200))),0,.965,.91)
 for(let i=0;i<102;i++){
  const x=39+(i*79)%285,y=50+i*43%125
  box(x,y,i*31%36+3,1,i%3?'#f39d4b14':'#1a0b151c')
 }
 for(let i=0;i<13;i++){
  const x=65+22*i
  oval(x,51,3,3,edge);oval(x,50,i===6?4:2,i===6?4:2,'#ecd4a4')
  box(x-1,49,2,2,'#ffffe9')
 }
 for(let side of [0,1]){
  const x=side?356:42
  box(x-5,49,10,126,edge);box(x-4,49,6,125,red)
  box(x-2,49,2,125,gold);box(x-2,50,1,124,'#fff2c3')
 }
 for(let j=0;j<7;j++){
  const y=63+17*j,age=t-w.notes[j],vibration=moving&&age>=0&&age<1.8
  const selected=w.lit===j
  oval(375,y,6,6,edge);oval(375,y-1,4,4,'#bf7241');box(373,y-3,3,2,gold)
  line(356,y,374,y,1,gold);line(19,y,42,y,1,gold)
  const h=vibration?Math.exp(-age*2.6)*7:0
  for(let i=0;i<315;i++){
   const wave=sin(i/314*PI)
   const dy=h*wave*(sin(age*53)*.72+.35*sin(i/314*PI*4+age*74))
   box(42+i,y+dy+2,1,2,'#180c1280')
   if(h>.45)box(42+i,y-h*wave,1,Math.ceil(h*wave*2),'#ffdb762e')
   box(42+i,y+dy,1,j<3||selected?2:1,selected?'#ffdf79':'#e6c49b')
   if(selected)box(42+i,y+dy,1,1,'#fffbed')
  }
  if(selected&&vibration&&age<.82){
   ring(w.hit,y,age*37+1,age*13+1,'#ffeb9b9e',age)
   for(let i=0;i<7;i++)box(w.hit+age*46*cos(i*3.66),y-age*18*(1+sin(i)),2,2,gold)
  }
 }
 for(let i=0;i<4;i++)blossom(g,285+i*12,181+sin(i*1.3)*4,0,.31)
}
if(typeof module!=='undefined')module.exports={stringAt}


// A real opening spends the player's first 16 coins. A rehearsal uses a separate yard.
let guiding=false,rehearsal=null,guidePlan=null,guideLayout='',guideTargets=[]
const chapterNames=['迎客','斟茶','留人','修院','闲趣']
function resumePoint(a){
 if(a.tutorial!=='active'||a.seats>1||a.paused||a.street||a.stores[0].auto)return null
 if(!a.seats)return ''
 if(!a.members[0].stage)return 'story'
 if(a.stores[0].staff!==0)return 'person'
 if(!a.built.length&&a.coins<16)return null
 return ''
}
function openingLine(a){
 if(!a.seats)return ['welcome',0,'我叫阿禾，打小就在隔壁帮娘摆摊。刚才瞧见您生火，我就过来了。您外婆留了四罐茶，各有两包。您招呼那两位，我去舀水。','order:0']
 if(!a.built.length)return ['yard',3,'我去擦桌子。您瞧瞧底下的「营造」，这十六文正好够修一处。','build']
 return ['rest',4,`${a.sign===1?'木台修好啦，再接一桌就能见到船夫':'茶棚搭好啦，再接一桌就能见到棋友'}。忙了半天，您也歇歇。点开「闲趣」吧。`,'arts']
}
function guideCup(m){return m.cups.findIndex(c=>c.level<c.target-.115)}
function teaLesson(m){
 if(m.leaf<0){
  const h=m.hold
  if(h)return ['drop',1,Math.abs(h.x-160)<=52&&h.y<=95?'就这儿，松手吧。':'手别松，把这撮茶送到壶口的金圈里。']
  return ['leaves',1,m.notice?'还差一点。捏住左边的嫩叶，拖到壶口的金圈里再松手。':'这两位要嫩叶茶。按住左边那碟嫩叶，拖进壶口再松手。']
 }
 const need=guideCup(m)
 if(m.hold){
  const c=underSpout(m)
  const line=c!==m.cups[m.hold.aim]?'壶嘴往亮着的杯子上挪，让茶水落进杯口。':
   inBand(c)?'到金线了，松手！':c.level>c.target?'收壶吧，多一点也不打紧。':'看着杯里的水，升到金线就松手。'
  return ['pour',1,line]
 }
 if(need>=0){
  const side=need?'右':'左'
  const tip=m.cups[need].level>0?`${side}边还差一点。按住这只杯子，再添到金线就好。`:
   need?'右边也斟七分。按住杯子，或者拖壶对准它。到金线就松手。':'给左边这位斟七分。按住亮着的杯子，茶到金线就松手。'
  return [need?'right':'left',1,tip]
 }
 return teaGood(m)?['serve',1,'正好！杯沿留这一截，端着不烫手。点「上茶」吧。','deliver']:
  ['serve',1,'多斟了一点，照样能收十六文。直接上茶，或回壶再练一遍。','deliver','drain']
}
function guideStep(){
 if(lesson)return planLesson()
 if(!view)return openingLine(s)
 switch(view){
 case 'order':return teaLesson(hand)
 case 'result':return ['paid',2,'两位客官一共给了十六文，我数过了。东家，能不能借一步，跟您聊两句？','story:0']
 case 'story':return ['invite',2,'刚才那位进门就揉膝盖，我给他换了张高凳。这凳子腿上的布，还是您外婆缠的。往后要是缺人搭手，您看我成吗？','reply:0:0','reply:0:1']
 case 'reply':return ['join',2,`${folks[0].replies[s.members[0].history[0]]}东家，点「安排去处」，让我知道该去哪儿帮忙。`,'person:0']
 case 'person':return ['dispatch',2,'我记茶客的口味最拿手。把我派到茶摊，每桌能多收三文。','ask:0:0']
 case 'ask':return ['confirm',2,'您确认了我就去茶摊。先带我接两桌，回头咱们再聊聊。','move:0']
 case 'build':return ['choose',3,'茶棚能招来棋友，木台能等到船夫。各要十六文，您挑一处。另一处以后还能修。','buildit:0','buildit:1']
 case 'arts':return ['finish',4,rehearsal?'点「品茶」就能给自己泡一盏。咱们练到这儿，点亮处就回原来的小院。':'您斟了两盏，一口都没喝呢。点「品茶」给自己泡一盏吧，浓淡随您。','brew']
 }
}
function startGuide(practice=false){
 if(practice){
  rehearsal={yard:s,scratch:tmp}
  s=fresh();s.options={...rehearsal.yard.options};tmp={}
 }
 s.tutorial='active'
 guiding=true
 document.body.classList.add('learning')
 $('coach').hidden=false
 $('speaker').textContent=folks[0].name
 $('teacherFace').innerHTML=face(0)
 $('guideMode').textContent=practice?'练习 · 不存档':'新手引导'
 go(resumePoint(s)||'')
}
function restoreGuide(){
 if(saving&&voyage(s).length===0)return go('chapter',0)
 if(resumePoint(s)!==null)startGuide()
}
function endGuide(skip=true,brew=false){
 if(lesson)return closeLesson()
 const back=rehearsal
 for(const el of guideTargets)el.classList.remove('litTarget')
 guiding=false;rehearsal=null;guidePlan=null;guideTargets=[];guideLayout=''
 delete document.body.dataset.lesson
 document.body.classList.remove('learning')
 $('coach').hidden=true
 if(back){
  s=back.yard;tmp=back.scratch;go('settings')
  return
 }
 s.tutorial=skip?'skipped':'done';save()
 if(skip){
  if(hand)releaseHand(hand)
  alertMsg('已退出引导。想再练习，打开设置里的「新手教程」。')
 }else if(brew)go('brew')
}
if(typeof module!=='undefined')module.exports={resumePoint,guideCup,openingLine}

function focusBoxes(step){
 const table=$('table')
 if(!guideTargets.length&&table){
  const r=table.getBoundingClientRect(),z=r.width/320
  const box=(x,y,w,h)=>({x:r.x+x*z,y:r.y+y*z,w:w*z,h:h*z})
  if(hand.leaf<0){
   const bowl=box(23,99,90,68),pot=box(102,21,111,73)
   if(!hand.hold)return [bowl,pot]
   return [pot,box(hand.hold.x-18,hand.hold.y-18,36,36)]
  }
  const key=hand.hold?.aim??guideCup(hand)
  const cup=hand.cups[Math.max(0,key)]
  const regions=[box(cup.x-50,79,100,89),box(hand.spout-9,0,109,86)]
  if(hand.hold)regions.push(box(hand.spout-6,40,12,57))
  return regions
 }
 return guideTargets.map(el=>{
  const r=el.getBoundingClientRect(),b=step==='welcome'?9:4
  return {x:r.x-b,y:r.y-b,w:r.width+2*b,h:r.height+2*b}
 })
}
function drawSpots(boxes,step){
 const layer=$('dimmer'),d=Math.min(2,devicePixelRatio||1)
 const w=innerWidth,h=innerHeight
 if(layer.width!==Math.round(w*d)||layer.height!==Math.round(h*d)){
  layer.width=Math.round(w*d);layer.height=Math.round(h*d)
 }
 const ctx=layer.getContext('2d')
 ctx.setTransform(d,0,0,d,0,0)
 ctx.clearRect(0,0,w,h)
 ctx.fillStyle='rgba(17,18,18,.72)'
 ctx.fillRect(0,0,w,h)
 function rect({x,y,w,h}){
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,Math.min(13,w/3,h/3))
 }
 ctx.save()
 ctx.shadowColor='#ffb52e';ctx.shadowBlur=13*d
 ctx.strokeStyle='#ffad35';ctx.lineWidth=5
 for(const b of boxes){rect(b);ctx.stroke()}
 ctx.restore()
 ctx.strokeStyle='#fff2aa';ctx.lineWidth=2.5
 for(const b of boxes){rect(b);ctx.stroke()}
 ctx.globalCompositeOperation='destination-out'
 for(const b of boxes){
  ctx.fillStyle='#000';rect({x:b.x+1,y:b.y+1,w:b.w-2,h:b.h-2});ctx.fill()
 }
 ctx.globalCompositeOperation='source-over'
 if(step==='leaves'){
  const [a,b]=boxes,x=a.x+a.w*.64,y=a.y+a.h*.21,q=b.x+b.w*.45,v=b.y+b.h*.4
  ctx.save()
  ctx.strokeStyle='#fff7b2';ctx.lineWidth=3;ctx.shadowColor='#753707';ctx.shadowBlur=3
  ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-3,v,q,v);ctx.stroke()
  ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(q-10,v-6);ctx.lineTo(q,v);ctx.lineTo(q-10,v+6);ctx.stroke()
  ctx.restore()
 }
}
function placeTeacher(boxes,step){
 const box=$('teacher'),w=innerWidth,h=innerHeight
 const x1=Math.min(...boxes.map(b=>b.x)),x2=Math.max(...boxes.map(b=>b.x+b.w))
 const y1=Math.min(...boxes.map(b=>b.y)),y2=Math.max(...boxes.map(b=>b.y+b.h))
 const tea=!guideTargets.length&&$('table')
 const side=tea&&h<=674&&w>=581
 const gap=12
 box.style.width=''
 if(side)box.style.width=Math.max(195,w-tea.getBoundingClientRect().right-17)+'px'
 box.classList.toggle('aside',!!side)
 const a=box.offsetWidth,b=box.offsetHeight
 const cx=(x1+x2)/2,cy=(y1+y2)/2
 const clamp=(n,max)=>Math.max(8,Math.min(n,max-8))
 let left=clamp((tea?w/2:cx)-a/2,w-a),top
 if(side){
  left=w-a-8;top=(h-b)/2
 }else if(tea){
  const r=tea.getBoundingClientRect()
  top=r.top>b+gap+7?r.top-b-gap:r.bottom+gap
 }else if(y2+b+36<h&&['welcome','paid','choose'].includes(step)){
  top=y2+32
 }else if(y1>=b+36){top=y1-b-30}
 else if(y2+b+18<h){top=y2+10}
 else if(x2+a+24<w||x1>a+24){
  left=x1>a+24?x1-a-14:x2+14;top=cy-b/2
 }else top=y1>h-y2?y1-b-5:y2+5
 box.style.left=Math.round(left)+'px';box.style.top=Math.round(clamp(top,h-b))+'px'
 const marker=$('hintArrow')
 marker.hidden=boxes.length>1||!!tea||y1<0
 if(!marker.hidden){
  const up=top>=y2
  marker.style.left=cx+'px';marker.style.top=(up?y2+14:y1-14)+'px'
  marker.classList.toggle('up',up)
 }
}
function guideSync(reset=false){
 if(!guiding)return
 const plan=guideStep()
 if(!plan)return endGuide()
 const [step,chapter,line,...actions]=plan
 const scope=view?$('paper'):step==='welcome'?$('points'):$('dock')
 const targets=actions.map(a=>a.startsWith('@')?scope.querySelector(a.slice(1)):scope.querySelector(`[data-do="${a}"]`))
 if(targets.some(el=>!el))return endGuide()
 const changed=reset||!guidePlan||step!==guidePlan[0]||targets.length!==guideTargets.length||targets.some((el,i)=>el!==guideTargets[i])
 if(changed){
  for(const el of guideTargets)el.classList.remove('litTarget')
  for(const el of targets)el.classList.add('litTarget')
  document.body.dataset.lesson=step
  $('guideChapter').textContent=chapterNames[chapter]
  $('guideDots').innerHTML=chapterNames.map((_,i)=>`<i class="${i<=chapter?'lit':''}"></i>`).join('')
  $('exitGuide').textContent=step==='finish'?(rehearsal?'回原小院':'结束引导'):rehearsal?'退出练习':'跳过教程'
  if(lesson)styleLesson(step,chapter)
  if(targets.length&&view){
   const area=$('paper').querySelector('.content')
   const top=Math.min(...targets.map(el=>el.getBoundingClientRect().top)),bot=Math.max(...targets.map(el=>el.getBoundingClientRect().bottom))
   const r=area.getBoundingClientRect()
   if(top<r.top+4||bot>r.bottom-4)area.scrollTop+=(top+bot-r.top-r.bottom)/2
  }
 }
 guidePlan=plan;guideTargets=targets
 if($('guideLine').textContent!==line)$('guideLine').textContent=line
 const boxes=lesson&&!targets.length?[]:focusBoxes(step)
 const signature=[step,line,innerWidth,innerHeight,...boxes.flatMap(b=>[b.x,b.y,b.w,b.h].map(Math.round))].join('|')
 if(changed||signature!==guideLayout){
  drawSpots(boxes,step)
  if(lesson)$('hintArrow').hidden=true
  else placeTeacher(boxes,step)
  guideLayout=signature
 }
}

// The mask is visual. Events still reach the actual highlighted controls.
function guideAllows(e){
 if(!guiding||$('openBook')?.open||$('teacher').contains(e.target))return true
 if(lesson&&guidePlan?.[0]==='learned')return false
 if(guideTargets.some(b=>b.contains(e.target)))return true
 if(!guideTargets.length&&e.target===$('table')){
  if(e.type==='click'||hand?.hold)return true
  const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*180/r.height
  if(hand.leaf<0)return x>20&&x<117&&y>=93
  const next=hand.cups[guideCup(hand)]
  return y<84?Math.abs(x-hand.spout-51)<57:y<172&&next&&Math.abs(x-next.x)<50
 }
 return false
}
function guideGuard(e){
 if(guideAllows(e))return
 e.preventDefault()
 e.stopImmediatePropagation()
}
function bindGuide(){
 // Some touch browsers suppress the first tap just after a circular drag.
 // Recover taps on the serving button or notebook only if no click was dispatched.
 document.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch'||!hand||!e.isPrimary)return
  const button=e.target.closest('button[data-do="deliver"],button[data-do="peek"]')
  if(!button||button.disabled||document.elementFromPoint(e.clientX,e.clientY)!==button)return
  const round=hand,guard=()=>clearTimeout(timer)
  const timer=setTimeout(()=>{
   button.removeEventListener('click',guard)
   if(hand===round&&button.isConnected&&!$('openBook')?.open&&(!guiding||guideTargets.includes(button))&&!button.disabled)button.click()
  },280)
  button.addEventListener('click',guard,{once:true})
 })
for(const type of ['pointerdown','click','contextmenu'])document.addEventListener(type,guideGuard,true)
document.addEventListener('keydown',e=>{
 if($('openBook')?.open)return
 if(!guiding)return
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();endGuide();return}
 if(e.key==='Tab'){
  e.preventDefault();e.stopImmediatePropagation()
  const buttons=lesson&&guidePlan[0]==='learned'?[$('lessonOK')]:[...guideTargets.filter(b=>b.matches('button,input')),$('exitGuide')]
  const i=buttons.indexOf(document.activeElement)
  buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus({preventScroll:true})
 }
},true)
$('exitGuide').onclick=()=>endGuide(guidePlan[0]!=='finish'||!!rehearsal)
$('lessonOK').onclick=()=>{if(lesson)closeLesson()}
}

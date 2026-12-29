
const riverFish=[
 ['小鲫鱼','#183e46','#769d95','#e0e2bf','#ffe5b6','#e39740','一甩尾，钻回了芦根底下。'],
 ['鳑鲏','#264766','#5d88ac','#e3a6b0','#fbe2bf','#eb856f','在掌心闪着一线紫，转眼就藏进荷梗里。'],
 ['红鲤','#692e29','#dc4722','#ff9341','#ffe8b7','#f05a28','拿大尾巴泼了你一袖子水。'],
 ['翘嘴鲌','#0d3848','#568f98','#b8dcce','#ebffdf','#89c2b8','贴着水皮滑出去老远。'],
 ['青鱼','#162f47','#385a6c','#689691','#daecd3','#447990','慢悠悠摆了摆尾，沉到深水里去了。']
]
function fishStage(t){
 if(t<0)return 'idle'
 if(t<.74)return 'flying'
 const f=t%12.5
 return f>=10.5?'left':f>=4.5?'bite':f>=3?'nibble':'wait'
}
function spot(x,y){
 return {x:Math.round(Math.max(64,Math.min(x,335))),y:Math.round(Math.max(83,Math.min(y,169)))}
}
function fishType(n,y){
 if(!n)return 0
 return y>=126?[1,0,2,1,2][(n-1)%5]:[3,4,0,4,3][(n-1)%5]
}
function fishChoice(){
 const h=s.harvest,pending=h?.net>=0
 $('castTools').hidden=pending
 $('netTools').hidden=!pending
 $('pond').setAttribute('aria-label',pending?'鱼在抄网里，请选放生或带回':'点水面抛竿，漂沉后再点提竿')
 $('fishBox').innerHTML='放生 <b id="count">'+s.fish+'</b> 尾 · 鱼篓 <b>'+ (h?.fish.reduce((a,b)=>a+b,0)||0)+'</b> 尾'
 if(pending){
  $('fishLine').textContent=market.fish[h.net]+'在抄网里。要带回去做菜吗？'
  $('takeFish').textContent='带回鱼篓'
 }
}
function chooseFish(keep){
 if(view!=='fish'||!market.decide(s,keep))return
 const w=tmp.water,f=riverFish[w.kind]
 w.release=!keep;w.kept=keep;w.pull=keep?-1:1.05;w.painted=''
 if(lesson)lesson.keep=keep
 if(!keep)touchSound('splash')
 save();fishChoice()
 $('fishLine').textContent=keep?f[0]+'装进了鱼篓。'+(skill(s,5)?'到鱼篓里挑做法。':'学会煮饭就能做鱼。'):f[0]+f[6]
 advanceRiver(0);guideSync()
}
function fishPanel(){
 tmp.water={clock:0,age:-1,stage:'idle',x:262,y:145,kind:0,aim:null,pull:-1,miss:-2,painted:''}
 tmp.cast=false;tmp.bite=false
 dialog('木台 · 看漂',`<button id="pond" class="vista shore" data-do="catch" aria-label="点水面抛竿，漂沉后再点提竿"><canvas id="river" width="400" height="225"></canvas><span id="fishHint" aria-live="polite">挑个落点吧</span></button>
 <div class="riverInfo"><span id="fishLine">按住水面选落点，松手抛竿。等红尖沉下去，再点水面。</span><small id="fishBox"></small></div>
 <div id="netTools" hidden><div class="acts">${button('放回溪里','letGo')}<button class="btn go" id="takeFish" data-do="keepFish">带回鱼篓</button></div></div>
 <div id="castTools">${acts(button('抛向荷叶','cast:0'),button('抛到远处','cast:1'),goBtn('提竿','catch'))}</div>
 <div class="haulLinks">${button('查看鱼篓 · 做鱼','creel','mini')}<span>记下钓点，竿铺下一单多收 4 文。多钓几尾也只算一次。</span></div>`,'arts')
 const el=$('pond'),w=tmp.water
 if(s.harvest?.net>=0){w.kind=s.harvest.net;w.pull=1.05}
 fishChoice()
 function point(e){
  const r=el.getBoundingClientRect()
  return spot((e.clientX-r.left)*400/r.width,(e.clientY-r.top)*225/r.height)
 }
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button||tmp.cast||guiding||s.harvest?.net>=0)return
  el.setPointerCapture(e.pointerId)
  w.aim=point(e);w.aimId=e.pointerId;w.pull=-1;w.painted=''
  advanceRiver(0)
 }
 el.onpointermove=e=>{
  if(!w.aim||w.aimId!==e.pointerId)return
  w.aim=point(e);w.painted='';advanceRiver(0)
 }
 el.onpointerup=e=>{
  if(!w.aim||w.aimId!==e.pointerId)return
  castLine(point(e))
  w.ignoreTap=true
 }
 el.onpointercancel=()=>{w.aim=null;w.painted=''}
 el.addEventListener('click',e=>{
  if(e.detail&&w.ignoreTap)e.stopPropagation()
  w.ignoreTap=false
 })
 el.addEventListener('pointerdown',()=>{w.ignoreTap=false},true)
 advanceRiver(0)
}
function castLine(p){
 if(view!=='fish'||s.harvest?.net>=0)return
 const w=tmp.water
 Object.assign(w,p,{aim:null,age:0,miss:-2,pull:-1,kept:false,release:false,kind:lesson?0:fishType(s.fish+(s.harvest?.kept||0),p.y),painted:''})
 tmp.cast=true;tmp.bite=false
 $('fishLine').textContent='先看着红尖儿。轻轻晃一下别急着提，等它沉。'
 touchSound('drop')
 advanceRiver(0)
}
function liftLine(){
 if(view!=='fish'||s.harvest?.net>=0)return
 const w=tmp.water
 if(!tmp.cast){
  if(w.pull>=0&&w.pull<1.65)return
  if(document.activeElement===$('pond')&&!guiding)return castLine(spot(265,148))
  return alertMsg('先挑个落点，或在水面上按住再松手。')
 }
 if(!tmp.bite){
  if(w.age<.74)return
  w.miss=w.clock;w.painted=''
  $('fishLine').textContent='还没咬牢，饵还在。留在这儿等一等。'
  return advanceRiver(0)
 }
 w.age=-1;w.pull=0;w.painted=''
 tmp.cast=false;tmp.bite=false
 if(!market.land(s,w.kind))return
 save();fishChoice()
 touchSound('splash')
 advanceRiver(0)
}
function advanceRiver(dt){
 const w=tmp.water
 if(!w)return
 w.clock+=dt
 if(w.age>=0)w.age+=dt
 if(w.pull>=0)w.pull+=dt
 const stage=fishStage(w.age),moving=animated()
 if(w.stage!==stage){
  if(stage==='bite'||w.stage==='flying'&&stage==='wait')touchSound('drop')
  if(stage==='left')$('fishLine').textContent='它绕了一圈游开了。饵还在水里，不用再抛。'
  if(stage==='nibble')$('fishLine').textContent='有鱼在蹭线，留意漂尖。'
  if(stage==='bite')$('fishLine').textContent='咬住了！点水面或「提竿」，错过还能再等。'
  w.stage=stage
 }
 tmp.bite=stage==='bite'
 const el=$('pond'),caught=s.harvest?.net>=0,miss=w.clock-w.miss<.9
 const status=w.aim?'松手抛竿':caught?(w.pull<1&&moving?'上钩了 · ':'抄网里 · ')+riverFish[w.kind][0]:w.kept?'已装篓 · '+riverFish[w.kind][0]:w.release?'已放生 · '+riverFish[w.kind][0]:
  tmp.bite?'沉漂了，提竿！':miss?'别急，再等等':({idle:'按住水面选落点',flying:'抛竿',wait:'静候鱼来',nibble:'漂尖动了',left:'鱼还会来'})[stage]
 if($('fishHint').textContent!==status)$('fishHint').textContent=status
 el.classList.toggle('bite',tmp.bite)
 const state=status+stage
 if(!moving&&w.painted===state)return
 w.painted=state
 drawRiver(w,moving)
}
if(typeof module!=='undefined')module.exports={fishStage,spot,fishType,riverFish}

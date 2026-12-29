
// A round lives only while its table is open. Economy changes happen on serving.
const teaOrders=[
 ['赶集的两人放下扁担。“来两盏嫩叶茶，七分满就好。”',0,7,7],
 ['老先生把棋子收进袖里。“想闻闻桂花香，半盏就够。”',1,5],
 ['船夫扶着斗笠。“嫩叶茶，给我斟到八分吧。船上风大。”',0,8],
 ['卖花娘子拉了个同伴来。“两杯桂花茶，她要半盏，我要八分。”',1,5,8],
 ['一老一小共看一本书。“嫩叶茶，左边六分，右边四分。”',0,6,4],
 ['伞匠把伞搁在门边。“先来七分满的桂花茶，再说修伞的事。”',1,7]
]
function teaRound(n,personal=false){
 const [line,want,...levels]=personal?['留一杯给自己。嫩叶少添水，味浓。多添点，茶味就清了。',-1,0]:teaOrders[n%teaOrders.length]
 return {kind:'tea',line,want,personal,leaf:-1,spout:levels.length===1?82:149,lift:0,hold:null,
  cups:levels.map((v,i)=>({x:levels.length===1?157:i?212:86,target:v/10,level:0}))}
}
function teaReady(m){return m.cups.every(c=>c.level>=.26)}
function inBand(c){return c.target>0&&Math.abs(c.level-c.target)<=.115}
function teaGood(m){return m.leaf===m.want&&m.cups.every(inBand)}
function teaName(m){return m.leaf?'桂花茶':m.cups[0].level<.57?'浓茶':'嫩叶清茶'}
function underSpout(m){return m.cups.find(c=>Math.abs(c.x-m.spout)<=32)}
function pour(m,dt){
 const c=underSpout(m)
 if(!m.hold||m.leaf<0||!c)return
 if(m.hold.aim!==undefined&&c!==m.cups[m.hold.aim])return
 // The narrower stream near the requested line gives time to lift one's hand.
 const rate=(.4+.12*m.lift)*(m.ticket?.q? .8:inBand(c) ? .54 : 1)
 c.level=Math.min(1,c.level+rate*Math.min(.08,dt))
}
function stirRound(name,personal=false,cold=false){
 return {kind:'pan',name,personal,cold,hold:null,spoon:[184,84],
  food:Array.from({length:6},(_,i)=>{
   let a=i*Math.PI/3
   return {x:160+Math.cos(a)*63,y:91+Math.sin(a)*49,mix:0,dx:0,dy:0}
  })}
}
function mixed(m){return m.food.filter(a=>a.mix===1).length}
function stir(m,x,y){
 let [u,v]=m.spoon
 m.spoon=[x,y]
 const len=Math.hypot(x-u,y-v),steps=Math.ceil(len/3)
 // Sample the swept path, including between sparse touch events.
 for(let j=1;j<=steps;j++){
  const px=u+(x-u)*j/steps,py=v+(y-v)*j/steps
  for(let a of m.food){
   if(Math.hypot(px-a.x,py-a.y)>30)continue
   a.mix=Math.min(1,a.mix+len/steps/64)
   a.dx=Math.max(-13,Math.min(13,a.dx+(x-u)/steps*.62))
   a.dy=Math.max(-10,Math.min(10,a.dy+(y-v)/steps*.62))
  }
 }
}
if(typeof module!=='undefined')module.exports={teaRound,pour,teaReady,inBand,teaGood,teaName,stirRound,stir,mixed}

let hand=null
function openTable(m,back){
 hand=m
 const tea=m.kind==='tea',k=tea?0:3
 const effect=$(tea?'pour':'wok')
 if(s.options.sound&&!m.cold)effect.preload='auto'
 const title=m.personal?(tea?'檐下品茶':m.name):(tea?'青溪茶摊':'灶边饭铺')+' · '+(s.stores[k].orders+1)+(tea?'席':'单')
 const line=m.batch?m.ingredients+'。按住锅铲划过六个亮圈，分成 '+m.batch.n+' 份。收好才扣料。':m.fishKind!=null?'按住勺子，沿鱼身四周划，把六处'+['姜丝拌进汤里','葱油淋匀','酱汁浇匀'][m.recipe]+'。装盘用一尾鱼和 1 文调料。':m.ticket?m.line:tea?m.line:m.personal?`做一份${m.name}。拌匀六处，留菜时付 2 文买料。`:
  (s.stores[3].orders%2?'“锅底那层最香，劳烦把葱花也拌进饭里。”':'“赶船带一份炒饭，鸡蛋和菜都帮我拌匀。”')
 const action=m.batch?'收好 '+m.batch.n+' 份':m.fishKind!=null?'装盘':tea?m.personal?'尝一口':'上茶':m.personal?'留一份':'上菜'
 const base=m.ticket?`底钱 ${startPrice(s,k)} 文，合意加 0 到 ${m.ticket.pair?7:6} 文。`:'开张第一桌收 16 文，重来不扣钱。'
 dialog(title,`<div class="request">${tea?icon(0):icon(8)}<div>${line}${m.ticket&&!m.ticket.plan.walk?' <button class="peekHand" data-do="peek">翻街坊簿</button>':''}</div></div>
 <div class="surface"><canvas width="960" height="540" id="table" aria-label="${tea?'拖茶叶进壶，再移动茶壶给杯子倒茶':'按住，在锅里来回翻拌'}"></canvas></div>
 <div class="cue"><b id="phase"></b><span id="tip" aria-live="polite"></span></div>
 <div class="serve">${button('重来','redoHands')}${tea?button('回壶重斟','drain','',true):''}${goBtn(action,'deliver',true)}</div>
 ${m.personal?'':`<div class="ordinary"><span>${base}</span><button data-do="finish:${k}:0">${tea?'照常泡一壶':'照常做一份'} ›</button></div>`}`,back)
 $('paper').classList.add('hands')
 const c=$('table')
 function pt(e){
  const b=c.getBoundingClientRect()
  return [(e.clientX-b.left)*320/b.width,(e.clientY-b.top)*180/b.height]
 }
 function move(e){
  if(!m.hold||m.hold.id!==e.pointerId)return
  const [x,y]=pt(e)
  if(!tea)stir(m,x,y)
  else if(m.leaf<0){m.hold.x=x;m.hold.y=y}
  else{
   m.spout=Math.min(221,Math.max(33,x-m.hold.offset))
   m.lift=Math.max(-1,Math.min(1,(y-m.hold.start)/48))
  }
  showTable(m)
 }
 c.onpointerdown=e=>{
  if(m!==hand||m.hold||e.button!==0)return
  const [x,y]=pt(e)
  m.notice=''
  if(!tea){m.spoon=[x,y];m.hold={id:e.pointerId}}
  else if(m.leaf<0){
   if(y<90||Math.abs(x-160)<34){m.notice='从下方的茶碟里抓一撮，拖到壶口再松开。';showTable(m);return}
   m.hold={id:e.pointerId,leaf:x<160?0:1,x,y}
  }else{
   // Drag the handle without a jump, or point directly at a cup for a steady hand.
   m.hold={id:e.pointerId,offset:y<92&&Math.abs(x-m.spout-51)<57?x-m.spout:0,start:y}
   if(guiding&&!lesson){
    m.hold.aim=guideCup(m)
    if(m.hold.aim<0){m.hold=null;return}
    if(y>=84)m.hold.offset=x-m.cups[m.hold.aim].x
   }
  }
  if(s.options.sound&&!m.cold&&(!tea||m.leaf>=0)){
   effect.volume=tea ? .72 : .28
   effect.currentTime=0
   effect.play().catch(()=>{})
   m.sound=effect
  }
  c.setPointerCapture(e.pointerId)
  move(e)
 }
 c.onpointermove=move
 c.onpointerup=e=>{
  if(!m.hold||m.hold.id!==e.pointerId)return
  move(e)
  if(tea&&m.leaf<0){
   const a=m.hold
   if(Math.abs(a.x-160)<=52&&a.y<=95){
    if(!m.personal&&m.want!==a.leaf)m.notice=`这桌想喝${m.want?'桂花':'嫩叶'}茶。换一撮吧。`
    else m.leaf=a.leaf
   }else m.notice='茶叶没落进去。拖到壶口，金圈亮起时松手。'
  }
  releaseHand(m)
 }
 c.onpointercancel=c.onlostpointercapture=e=>{if(m.hold?.id===e.pointerId)releaseHand(m)}
 showTable(m)
}
function releaseHand(m){
 if(!m||m!==hand)return
 m.sound?.pause()
 m.hold=null;m.lift=0
 showTable(m)
}
function showTable(m){
 if(hand!==m)return
 let phase,tip,ready
 if(m.kind==='tea'){
  phase=m.leaf<0?'一 · 投茶':'二 · 斟茶'
  const c=underSpout(m),over=m.cups.some(a=>a.target&&a.level>a.target+.115)
  ready=teaReady(m)
  $('paper').querySelector('[data-do="drain"]').disabled=m.cups.every(a=>a.level===0)
  if(m.ticket){
   phase=blends[m.leaf][0]
   tip=ready?'松手停水，分量由你定。斟多了可回壶。':'按住杯口斟茶，松手停。至少斟三分。'
  }
  else if(m.leaf<0)tip=m.notice||(m.hold?'对准壶口的金圈，松手放茶。':`把${m.personal?'喜欢的':m.want?'桂花':'嫩叶'}茶从碟里拖进壶口。`)
  else if(m.hold)tip=!c?'左右挪一挪，让水落进杯口。':m.personal?'松手就停，水量会改变茶味。':inBand(c)?'到线了，松手！':c.level>c.target?'多了些，可以回壶重斟。':'低一点倒得快，抬高些就慢，松手停。'
  else if(m.personal&&ready)tip=`这杯${teaName(m)}可以喝了。想再添水，按住杯口就行。`
  else if(teaGood(m))tip='刚刚好，趁热送到桌上吧。'
  else if(over)tip=ready?'多了点，可以直接上茶，也能回壶重斟。':'斟多了一杯。可以回壶重斟，也能接着倒。'
  else tip=m.personal?'拖壶对准杯口，松手停。斟过三分就能尝。':ready?'还差一点。添到金线就合适了，也可以先上茶。':`拖壶对准${m.cups.length>1?'各杯':'杯口'}，到金线松手。也能按住杯子斟。`
 }else{
  const n=mixed(m)
  phase=(m.fishKind!=null?'浇汁':m.cold?'拌匀':'翻拌')+' '+n+'/6'
  ready=n>=(m.personal?6:4)
  tip=m.fishKind!=null?(n===6?'好了！松手就能装盘。':'沿亮圈划，把没浇到的地方补齐。'):n===6?(m.cold?'味道拌匀了。':'锅里的香气飘到门外了。'):(ready?'能上菜了。把锅边几处也拌匀，口感会更好。':'按住拖动铲子，沿亮圈来回划，把六处都拌匀。')
 }
 if($('phase').textContent!==phase)$('phase').textContent=phase
 if($('tip').textContent!==tip)$('tip').textContent=tip
 $('paper').querySelector('[data-do="deliver"]').disabled=!ready||!!m.hold
 drawTable(m)
}
function handTick(dt){
 if(!hand)return
 if(hand.kind==='tea'&&hand.hold&&hand.leaf>=0){pour(hand,dt);showTable(hand)}
 else if(animated())drawTable(hand)
}
function handAction(action){
 let m=hand
 if(!m||m.hold)return
 if(action==='redoHands'){
  if(m.batch)return go('workGame',3)
  if(m.ticket){
   if(m.ticket.id>=0)tmp.invitee=m.ticket.id;tmp.pair=m.ticket.pairId
   go(view,arg)
   delete tmp.invitee;delete tmp.pair
   return
  }
  if(view==='cookGame')return startDish(m.i,m.j)
  return go(view,arg)
 }
 if(action==='drain'&&m.kind==='tea'){
  m.cups.forEach(c=>c.level=0);m.spout=m.cups.length===1?82:149;showTable(m);return
 }
 if(action!=='deliver')return
 if(m.kind==='tea'){
  if(!teaReady(m))return
  if(m.personal){s.tea=teaName(m);return change('sip')}
  if(m.ticket){
   const o=m.ticket
   return payTicket(o,teaTip(o.q,m.leaf,o.brew,...m.cups.map(c=>c.level)),[m.leaf,o.brew,...m.cups.map(c=>Math.round(c.level*10))])
  }
  let report=(m.leaf?'桂花':'嫩叶')+'茶，'+m.cups.map(c=>(inBand(c)?c.target*10:Math.round(c.level*10))+'分').join('、')+'满。'
  const good=teaGood(m)
  if(good)report+=['“不烫手，走，喝完赶集去。”','“这香气，跟我家窗外那棵一样。”','“好嘞，这下有劲撑船喽。”','“你还记得谁喝哪盏呀！”','“小的那盏给我，我自己端。”','“借你这张凳子，伞我这就修。”'][s.stores[0].orders%teaOrders.length]
  return finishOrder(0,good,report)
 }
 if(mixed(m)<(m.personal?6:4))return
 if(m.batch)return storeBatch(m.batch)
 if(m.fishKind!=null){
  if(!market.canCook(s,m.fishKind,m.recipe))return go('creel')
  if(!payForGoods(3,m.name+' · 调料',1))return
  const i=market.cook(s,m.fishKind,m.recipe)
  if(i<0)return go('creel')
  if(lesson)lesson.dish=i
  change('goods');alertMsg(m.name+'装好盘了。');return
 }
 if(m.personal){
  if(!payForGoods(3,m.name+' · 灶房用料',2))return
  return makeDish(m.name,m.i===9?0:m.i===10?1:m.i===11?3:4)
 }
 if(m.ticket){
  const o=m.ticket;o.stirred=mixed(m)===6
  return payTicket(o,checkJob(o),[...o.choice,Number(o.stirred)])
 }
 return finishOrder(3,mixed(m)===6,mixed(m)===6?'葱花、蛋和饭拌得正匀。':'还有几口白饭没拌开。')
}
function startDish(i,j){
 const m=stirRound(choices[i][j],true,i>=9)
 m.i=i;m.j=j
 openTable(m,'cook:'+i)
}

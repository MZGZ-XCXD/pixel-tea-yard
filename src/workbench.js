
const workshopNames=['焙茶间','扎竿台','棋谱案','后厨','裁纸案','花案','酒窖']
const workHints=['茶青受热，推一推火门，火候落在金线里就能起锅。','线得绷紧。顺着记号绕过去，最后在竿尾打结。','把棋子的位置记在心里，再照样摆回谱上。','用铲子把锅里六处都翻匀，再分到碗里。','一边压住纸，一边顺着折痕走，别漏了四个角。','先拢住花枝，再绕两个圈，扎紧这根绸带。','慢慢倾斜酒勺。酒到金线就封口，倒多了往回收一点。']
const pantryArt=[[5,7,0,5,7,12,12,4],[4,11,4],[6,9,10],[0,1,2,3,4],[6,10,7,9],[7,7,7,7],[8,7,12]]
function itemArt(k,j){
 return '<i class="pantryItem" aria-hidden="true" style="--track:'+(pantryArt[k][j]*100/12)+'%"></i>'
}
function storeroom(k){
 const b=workshop.bin(s,k)
 const rows=b.raw.map((v,j)=>v?'<span>'+itemArt(k,j)+workshop.catalog[k][0][j]+' × '+v+'</span>':'').join('')
 return rows?'<div class="pantry"><b>库里还剩</b>'+rows+'</div>':''
}
function staffSupply(k){
 const p=s.stores[k],active=p.supply?.assist,r=menu.ready(s,k),b=workshop.bin(s,k)
 const who=r?folks[p.staff].name:''
 return `<section class="supplyHelp"><div>${r?face(p.staff):pixel(7)}<div><b>${active?who+'当值':r?who+'能帮忙了':'伙计也能备货'}</b>
 <p>${r?'在下面逐样点「托做」。挂着牌、只剩一份或卖光的，伙计才做。':'和伙计谈过心，再让他在这家跟过一单，就能托他备货。'}</p></div></div>${r?shiftButton(k):button('安排伙计','staff:'+k,'mini')}</section>`+
 (active?`<section class="shiftBox"><div><b id="jobNow"></b><div class="meter"><i id="jobTime"></i></div></div>
 <div class="budgetLine">${button(b.budget?'收回额度':'准许采买 · 30 文','budget:'+k,'mini')}<small>${b.budget?'还可花 '+b.budget+' 文，买料时扣钱。':'没拨钱就只用现有的料。'}停工、换岗都收回额度。</small></div></section>`:'')
}
function showShift(k){
 const label=$('jobNow')
 if(!label)return
 const job=workshop.next(s,k)
 const elapsed=s.stores[k].supply.seconds
 const title=s.paused?'歇业中，等开门再忙。':job?.blocked||(job?job.label+' · 还需 '+Math.ceil(job.seconds-elapsed)+' 秒':'')
 if(label.textContent!==title)label.textContent=title
 $('jobTime').style.width=(job?.kind?elapsed/job.seconds*100:0)+'%'
}
function recipeView(k){
 const a=tmp.work
 if(!a||a.k!==k)return go('rack',k)
 const q=workshop.quote(s,k,a.i,a.n)
 if(!q)return go('rack',k)
 const {x,n,cost,rows,value}=q,price=startPrice(s,k)
 const choice=[1,2,3].map(v=>button(v+' 份','batchSize:'+v,v===n?'go mini':'mini',x.count+v>9)).join('')
 const ingredients=rows.map(row=>`<div class="ingredient">${itemArt(k,row.j)}<b>${row.name}</b><span>库里 ${row.have} / 要用 ${row.used}</span>${row.need?button('买 '+row.need+' 份 · '+row.need+' 文','buyPart:'+row.j,'mini',row.need>s.coins):tag('备齐',true)}</div>`).join('')
 const need=cost>s.coins
 const shop=cost?goBtn('买齐缺料 · '+cost+' 文','shopBuy',need):goBtn('开始'+workshop.actions[k]+' · '+n+' 份','workStart')
 const picking=!k&&a.i===0&&workshop.canPick(s)
 dialog(shopWords[k]+' · '+workshopNames[k],`<div class="workHead">${portraitOf(x,k)}<div><h3>${x.name}</h3><p>${x.on?'架上':'已撤牌，店里'} ${x.count} 份 · 每份卖 ${price} 文起</p></div></div>
 <div class="batchChoice"><b>做几份</b>${choice}</div>
 <div class="recipeRows">${ingredients}</div>
 <div class="costLine">每份料 1 文。这批用料值 ${value} 文，按底价卖完赚 ${price*n-value} 文。</div>
 <div class="workBuy">${shop}${picking?button('到后山采青叶','leafHunt'):''}</div>`+
 (need?note(picking?'钱匣空了。自己采一份青叶，先焙一份茶。':'钱还差 '+(cost-s.coins)+' 文。少做几份，或先去茶摊赚点钱。'):'')+
 `<p class="trayHint">${workHints[k]} 买到的料会留在店里，做好才扣料。你在这儿忙的时候，这家店等你回来再接单。</p>`+
 acts(button('回'+rackTitles[k],'rack:'+k),need&&!picking?button('去茶摊','rack:0'):''),'rack:'+k)
}
panels.materials=recipeView
function workClick(action,i,j){
 const a=tmp.work
 if(action==='budget'){
  if(view==='rack'&&arg===i&&workshop.grant(s,i))sync()
  return
 }
 if(action==='prep'){
  if(view!=='rack'||arg!==i||!workshop.quote(s,i,j,1))return
  tmp.work={k:i,i:j,n:1}
  return go('materials',i)
 }
 if(!a||a.k!==arg)return
 const k=a.k
 if(view==='workGame'){
  if(action==='workBack')return go('materials',k)
  if(action!=='finishWork'||!a.ok||hand)return
  if(a.hunt){
   if(workshop.pick(s))alertMsg('采到一份青叶，趁鲜焙茶吧。')
   a.n=1;a.hunt=false
   return change('materials',k)
  }
  return storeBatch(a)
 }
 if(view!=='materials')return
 if(action==='batchSize'&&workshop.quote(s,k,a.i,i)){a.n=i;return go('materials',k,true)}
 if(action==='shopBuy'||action==='buyPart'){
  if(workshop.buy(s,k,a.i,a.n,log,action==='shopBuy'?-1:i)){touchSound('stone');sync()}
  else alertMsg('钱不够了。看看库里还差什么。')
  return
 }
 a.hunt=action==='leafHunt'&&!k&&!a.i&&workshop.canPick(s)
 if(a.hunt||action==='workStart'&&workshop.quote(s,k,a.i,a.n)?.cost===0)go('workGame',k)
}
function storeBatch(a){
 if(view!=='workGame'||a!==tmp.work)return
 const {k,i,n}=a,x=workshop.quote(s,k,i,n)?.x
 if(!x||!workshop.finish(s,k,i,n))return go('materials',k)
 workshop.reset(s,k)
 if(lesson)lesson.stocked=true
 tmp.work=null
 touchSound('stone')
 change('rack',k)
 const card=document.querySelector(`[data-sku="b${i}"]`)
 card?.classList.add('packed')
 if(!lesson)card?.scrollIntoView({block:'nearest'})
 alertMsg(x.name+'做好了，共 '+n+' 份。'+(x.on?'':'记得挂牌才卖。'))
}
panels.workGame=function(k){
 const a=tmp.work
 if(!a||k!==a.k)return go('rack',k)
 const q=workshop.quote(s,k,a.i,a.n)
 if(!q||q.cost&&!a.hunt)return go('materials',k)
 a.ok=false
 if(k===3){
  const m=stirRound(q.x.name,true,false)
  m.batch=a;m.ingredients=q.rows.map(v=>v.name+'×'+v.used).join('、')
  return openTable(m,'materials:'+k)
 }
 const title=a.hunt?'后山 · 采青叶':workshopNames[k]+' · '+q.x.name
 dialog(title,`<section id="handsOn"><div id="workField"></div><div id="workTip" aria-live="polite"></div></section>`+
 acts(button('重来','workGame:'+k),goBtn(a.hunt?'带回一份青叶':'收好 '+a.n+' 份','finishWork',true)),'materials:'+k)
 function updateWork(ok,line){
  a.ok=ok;$('workTip').textContent=line
  document.querySelector('[data-do="finishWork"]').disabled=!ok
 }
 if(a.hunt)return huntLeaves(updateWork)
 if(k===2)return copyBoard(a,updateWork)
 if(k===0||k===6)return meterGame(k,a,updateWork)
 threadGame(k,updateWork)
}
function huntLeaves(paint){
 const field=$('workField')
 let got=0
 field.innerHTML='<div class="teaBush">'+Array.from({length:8},(_,i)=>`<button class="${[0,2,5,6].includes(i)?'tender':''}" aria-label="${[0,2,5,6].includes(i)?'嫩芽':'老叶'}"><i></i></button>`).join('')+'</div>'
 paint(false,'摘四丛浅绿的嫩芽。深色的叶子留在枝头。')
 for(const el of field.querySelectorAll('button'))el.onclick=()=>{
  if(el.disabled||got===4)return
  if(!el.classList.contains('tender'))return paint(false,'这片叶子有些老了，挑嫩黄的那一对。')
  el.disabled=true;touchSound('leaf');got++
  paint(got===4,got===4?'够焙一壶茶了。':'采了 '+got+' 丛，还差 '+(4-got)+' 丛。')
 }
}
function meterGame(k,a,paint){
 const field=$('workField'),wine=k===6,tar=(wine?52:32)+((a.i*13+a.n*7)%37)
 const label=wine?'酒量':'炉火'
 field.innerHTML=`<div class="fireWork">${pixel(k)}<div class="roast"><b>${label}</b><strong id="heat"></strong></div>
 <div class="workSlider"><span style="left:${tar-6}%;width:12%"></span><input type="range" aria-label="${label}" min="0" max="100" value="0"></div></div>`
 const bar=field.querySelector('input')
 bar.oninput=()=>{
  const v=+bar.value,ok=Math.abs(v-tar)<=6
  $('heat').textContent=v+'%'
  field.style.setProperty('--level',v+'%')
  if(ok&&!a.ok)touchSound(wine?'drop':'leaf')
  paint(ok,ok?(wine?'酒齐坛肩，正好封口。':'叶边卷起来了，起锅吧！'):v>tar?(wine?'倒多了，往回收些。':'叶尖要焦了，往左收一点。'):'拖动滑块，让'+label+'落在金色这一段。')
 }
 bar.oninput()
}
function copyBoard(a,paint){
 const field=$('workField'),pattern=a.i?[4,7,12,17,20]:[2,6,12,16,22],placed=new Set()
 field.innerHTML='<div class="copyBoard">'+Array.from({length:25},(_,i)=>`<button aria-label="第${Math.floor(i/5)+1}行第${i%5+1}列"></button>`).join('')+'</div><button class="btn mini" id="flip">合上原谱</button>'
 const cells=[...field.querySelectorAll('.copyBoard button')]
 let peek=true
 function draw(){
  cells.forEach((el,i)=>{el.className=(peek?pattern.includes(i):placed.has(i))?'inkDot':'';el.disabled=peek})
  $('flip').textContent=peek?'合上原谱':'再看原谱'
  const done=placed.size===5&&pattern.every(i=>placed.has(i))
  paint(done,done?'五颗棋子都对上了，收好这叠谱吧。':peek?'记住五颗黑子的位置。合上原谱，再照着摆。':placed.size===5?'有几颗没对上，点错处取下再试。':'凭记忆摆回去。忘了就翻开原谱。')
 }
 $('flip').onclick=()=>{peek=!peek;draw()}
 cells.forEach((el,i)=>el.onclick=()=>{
  if(placed.has(i))placed.delete(i);else if(placed.size<5)placed.add(i)
  touchSound('stone');draw()
 })
 draw()
}
function threadGame(k,paint){
 const field=$('workField')
 const pts=k===1?[[10,72],[26,28],[42,72],[58,28],[74,72],[90,28]]:k===4?[[15,24],[85,24],[85,76],[15,76],[15,48]]:[[40,76],[12,22],[12,78],[87,21],[87,78],[57,48]]
 const line=k===1?'绕线':k===4?'压出折痕':'系好花带'
 let reached=0,pointer=null
 field.innerHTML=`<div class="threadPath path${k}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}"/><polyline id="traced"/></svg>`+
 pts.map(([x,y],i)=>`<button style="left:${x}%;top:${y}%">${i+1}</button>`).join('')+'</div>'
 const path=field.firstChild,knots=[...path.querySelectorAll('button')]
 function hit(i){
  if(reached!==i||aDone())return
  knots[i].className='hit';touchSound(k===4?'seal':'leaf')
  reached++
  $('traced').setAttribute('points',pts.slice(0,reached).join(' '))
  if(!aDone())knots[reached].className='next'
  paint(aDone(),aDone()?'齐了，收好吧。':'按顺序划过记号'+line+'，或逐个点。下一处是 '+(reached+1)+'。')
 }
 function aDone(){return reached===pts.length}
 function trace(e){
  if(e.pointerId!==pointer||aDone())return
  const r=knots[reached].getBoundingClientRect()
  if(Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<26)hit(reached)
 }
 path.onpointerdown=e=>{if(!e.isPrimary||e.button)return;pointer=e.pointerId;path.setPointerCapture(pointer);trace(e)}
 path.onpointermove=trace
 path.onpointercancel=path.onpointerup=()=>pointer=null
 knots.forEach((el,i)=>el.onclick=()=>hit(i))
 knots[0].className='next'
 paint(false,'从 1 开始，顺着记号'+line+'。可以拖动，也可以逐个点。')
}

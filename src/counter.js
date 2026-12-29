
// Transient state. Closing a ticket never spends money or changes anyone's story.
let ticket=null
const strengthNames=['清淡','适中','浓酽']
function neighborFace(id){
 return `<span class="neighbor" aria-hidden="true" style="background-position:${id%4*100/3}% ${id>=4?100:0}%"></span>`
}
function townStage(r){return !r.visits?'未相识':r.job===0?'有事相托':r.job===1?'有回信':'已听过下文'}
function invitationFor(k){
 if(!s.town||!s.stores[k].open||!s.stores[k].orders)return ''
 const i=nextGuest(s,k)
 return i<0?'':acts(button(neighborFace(i)+neighbors[i].name+' · '+(recordOf(s,i).job===2?'又来光顾':neighbors[i].title),'neighbor:'+i,'mini'))
}
function invite(id,k){
 const r=recordOf(s,id),f=neighbors[id]
 if(s.paused)return go('tea')
 if(!r.visits||k&&(!s.stores[k].open||!s.stores[k].orders||k!==f.shop||r.job===1))return
 tmp.invitee=id
 click('order',k)
 delete tmp.invitee
}
Object.assign(panels,{
 town(){
  dialog('街坊簿',note('点熟人的名字，坐下聊聊，看看他喝过什么。亲手做的单子留最近三回，客人认过的老样子另外记。')+
   acts(button('街铺旧单','slips:1'))+
   `<div class="townList">${neighbors.map((f,i)=>{
    const r=recordOf(s,i)
    return `<button class="row card" data-do="neighbor:${i}" ${!r.visits?'disabled':''}>${neighborFace(i)}<div class="grow"><b>${f.name}</b> · ${f.trade}<p>${r.visits?townStage(r)+' · '+f.title:'亲手招待，听听来意'}</p></div></button>`
   }).join('')}</div><h4>拼桌喝茶</h4>`+note('把两人的托付办完，分别请回来听过下文，就能约他们同桌。一壶分两盏，照顾好两个人，听个新故事。')+
   sharedTables.map(({ids,title,end},j)=>{
    const ready=tableReady(s,j),done=(s.pairs||0)&1<<j
    return `<div class="card"><b>${title}</b><p>${ids.map(i=>neighbors[i].name+(recordOf(s,i).job===2?' ✓':'')).join(' · ')}</p>`+
    (done?'<p>'+end+'</p>':'')+(ready?(s.paused?button('重新开张','pause'):goBtn('约来拼桌','shareTable:'+j)):'')+'</div>'
   }).join('')+acts(goBtn('去茶摊','tea'),button('逛街铺','shops')),'tea')
 },
 neighbor(i){
  const f=neighbors[i],r=recordOf(s,i),k=f.shop,p=s.stores[k]
  if(!r.visits)return go('town')
  const av=s.paused?goBtn('重新开张','pause'):goBtn('请来喝茶','visit:'+i+':0')
  const jobButton=r.job===1?'':r.job===2&&!s.paused&&p.orders?goBtn('约到'+places[k][0]+'再做一单','visit:'+i+':'+k):r.job===2?'':p.orders&&!s.paused?goBtn('去'+places[k][0]+'帮忙','visit:'+i+':'+k):button('去'+places[k][0]+'看看','shop:'+k)
  dialog(f.name,`<div class="row">${neighborFace(i)}<div><h3>${f.trade} · 喝过 ${r.visits} 回茶</h3><p>${townStage(r)}</p></div></div>
  ${acts(av,jobButton,button('街坊簿','town'))}
  ${note('亲自接单会收回这家店的自动接班。')}
  <h4>坐下来聊聊</h4><section class="littleTalk">${chatsHeard(i)}${pageChat(i)>=0?button('和'+f.name+'聊两句','chat:'+i,'mini'):r.job===2?'':'<small>再见面，或等托付有了下文，还能听到新鲜事。</small>'}</section>
  ${!r.job&&!p.orders?note('等'+places[k][0]+'接过第一单，再去帮忙。'):''}
  <h4>青溪茶摊</h4>${previousTea(i)}${pagesFor(i,0)}
  <h4>${f.title} · ${townStage(r)}</h4><p>“${f.tale}”</p>`+
  (r.job?`<p>在${places[k][0]}帮过忙。${f.favor}</p>`:'')+
  (r.job===2?conversation([[f.name,f.done]]):note(r.job===1?'再亲手招待一杯茶，听听后来的事。':!p.open?'等'+places[k][0]+'开张、接完头一单，就能去帮忙。':!p.orders?'先把店里开张的头一单做完。':'照常接单不办托付，亲手办妥能听到下文。'))+
  acts(button('翻回街坊簿','town')),'town')
 }
})
function ticketResult(t){
 if(!t)return ''
 const {id,who,text,tip,chapter,what,pair}=t
 return `<div class="receipt">${id>=0?neighborFace(id):''}<div><b>${who} · ${tip===(pair?7:6)?'正合心意':tip?'多给了 '+tip+' 文':'照价付钱'}</b><p>${what}</p><p>${text}</p></div></div>`+
 (t.approved?note('“'+t.approved+'”<br>街坊簿里记下了这一回。'):'')+
 (pair?note(tip===7?pair.end:'没关系，两位下回还来。到街坊簿里可以再约。')+acts(button('街坊簿','town')):'')+
 (chapter?conversation([t.retry?chapter:[who,chapter]]):'')+(id>=0?acts(button(neighbors[id].title+' ›','neighbor:'+id,'mini')):'')
}
function openTicket(k){
 const pair=!k&&sharedTables[tmp.pair]
 const plan=menu.select(s,k,{pair,personal:true,invite:tmp.invitee})
 if(!plan)return outOfStock(k,!!pair||tmp.invitee!=null)
 if(!plan.basic)return handOver(k,plan)
 const id=plan.id??-1,f=neighbors[id]
 if(plan.walk){
  const q=['给我沏壶'+plan.name+'，清清淡淡的。半盏就好。','船还没靠岸。我先在这儿透口气。',plan.i,0,5]
  ticket={k,id,who:plan.who,line:q[0],ask:q[1],q,leaf:-1,seconds:0}
 }else if(pair){
  ticket={k,id:-1,who:pair.title,pair,pairId:tmp.pair,line:pair.chat.map((line,i)=>(i?'右边':'左边')+neighbors[pair.ids[i]].name+'说，'+line).join('　'),ask:neighbors[pair.ids[tmp.pair<2?1:0]].name+'说，'+pair.q[1],q:pair.q,leaf:-1,seconds:0}
 }else if(!k){
  const q=teaRequest(s,id),kind=teaKind(s,id),stage=chatStage(recordOf(s,id))
  ticket={k,id,who:f.name,kind,line:q[0],ask:kind===2?q[1]:teaTalk(id,stage),chatStage:kind===2?undefined:stage,q,leaf:-1,seconds:0}
 }else ticket=jobSpec(k,plan.seq,id,f,id>=0&&recordOf(s,id).job===2)
 const o=ticket
 o.plan={...plan,who:o.who}
 o.options=menu.list(s,k).filter(x=>x.basic&&menu.available(x))
 if(!plan.walk&&oldOrder(s,o)){
  if(!k)o.line=usualTeaLines[id]
  else if(id>=0)o.line=familiarLines[id]
  else [o.line,o.ask]=backAtCounter[k][o.row]
 }
 dialog(k?places[k][0]:'青溪茶摊',`<section id="bench">
 <div class="walkIn">${pair?'':id>=0?neighborFace(id):pixel(k)}<div><div class="client"><b>${o.who}${!pair&&f?' · '+f.trade:''}</b><span class="leafLinks"><button data-do="query">聊两句</button>${plan.walk?'':'<button data-do="peek">翻街坊簿</button>'}</span></div>${pair?pair.ids.map((v,i)=>'<div class="words pairLine">'+neighborFace(v)+'<span>'+neighbors[v].name+'　“'+pair.chat[i]+'”</span></div>').join(''):'<div class="words">“'+o.line+'”</div>'}</div></div>

 <div id="asked" hidden></div>
 <div id="craft"></div>
 </section>
 <div class="ordinary"><span>底钱 ${startPrice(s,k)} 文，合意加 0 到 ${pair?7:6} 文。</span><button data-do="finish:${k}:0">${k?'照常接单':'照常泡一壶'} ›</button></div>`,k?'shop:'+k:'tea')
 $('paper').classList.add('counter')
 drawCraft()
}
function checkTicket(){
 return view==='order'&&ticket&&ticket.k===arg&&s.stores[arg].open&&!s.paused
}
function payTicket(o,report,made){
 if(!checkTicket()||ticket!==o)return
 const {id,who,k}=o,tip=report.tip
 const x=[0,1,3,4].includes(k)?o.options.find(x=>x.i===made[0]):o.plan
 if(!x)return outOfStock(k)
 const r=serve(s,k,false,tip,{...o.plan,...x})
 if(!r)return
 const chapter=remember(s,id,k,tip,o.leaf)
 const agreed=!o.plan.walk&&jotDown(s,o,made,tip)
 const approved=agreed?(k?regularSign[k]:teaNods[id]):''
 const what=k===2?'黑棋落在第'+(Math.floor(o.choice[0]/7)+1)+'行、第'+(o.choice[0]%7+1)+'列。':madeText(k,made)
 if(o.pair&&tip===7)s.pairs=(s.pairs||0)|(1<<o.pairId)
 tmp.result={k,r,worker:s.stores[k].staff,name:places[k][0]+' · '+(tip?'含赏钱 '+tip+' 文':'已结账'),
  ticket:{id,who,text:report.text,tip,chapter,what,approved,pair:o.pair,retry:k&&tip<6}}
 change('result')
}
function chooseTea(i){
 const o=ticket
 if(!checkTicket()||o.k||i<0||i>=leafCount(s)||!o.options.some(x=>x.i===i))return
 o.leaf=i;o.seconds=0;o.pressing=false
 drawCraft()
}
function teaChooser(o){
 const count=leafCount(s)
 if(o.leaf<0)return `<div class="craftLabel">选一罐茶 <small>${count===4?'满五席添两罐':count===6?'满七席再添两罐':'八味齐了'}</small></div>
 <div class="caddy">${o.options.map(({i,count})=>{const [name,desc,a,b]=blends[i];return `<button type="button" data-do="tin:${i}" style="--leaf:${a};--tin:${b}"><i></i><b>${name}</b><small>${desc} · 余${count}</small></button>`}).join('')}</div>
 <div id="kettle" class="dropTea">${icon(0)} 拖一罐到这里，也可以直接点茶罐</div>`
 return `<div class="craftLabel">${blends[o.leaf][0]} <small>${blends[o.leaf][1]}</small></div>
 <div class="brewTime"><div id="teaBowl" style="--tint:${blends[o.leaf][3]}"><i></i><em></em><em></em><em></em><u></u></div>
 <div class="steepBar"><i id="liquor"></i><b>清淡</b><b>适中</b><b>浓酽</b></div>
 <div class="brewHold"><button type="button" id="soak" class="btn">按住浸茶</button><span id="brewRead">松手出汤，轻点也能续泡</span></div></div>
 ${acts(button('换茶叶','unpick'),button('重新泡','tin:'+o.leaf),goBtn('提壶斟茶','plate',!o.seconds))}`
}
function steepPaint(o){
 if(ticket!==o||!$('liquor'))return
 $('teaBowl').classList.toggle('hot',!!o.pressing)
 o.brew=Math.min(2,Math.floor(o.seconds/1.1))
 $('liquor').style.width=o.seconds/3.3*100+'%'
 $('teaBowl').style.setProperty('--steep',.14+o.seconds*.25)
 $('brewRead').textContent=strengthNames[o.brew]+' · '+o.seconds.toFixed(1)+' 息'+(o.pressing?'，松手停':'')
 $('craft').querySelector('[data-do=plate]').disabled=o.pressing||!o.seconds
}
function steepTick(dt){
 const o=ticket
 if(o?.pressing&&$('liquor')){
  o.seconds=Math.min(3.3,o.seconds+dt)
  steepPaint(o)
 }
}
function bindCaddy(o){
 const hold=$('soak')
 if(hold){
  hold.onpointerdown=e=>{
   if(e.button||o.pressing)return
   hold.setPointerCapture(e.pointerId);o.before=o.seconds;o.pressing=true;steepPaint(o)
  }
  hold.onpointerup=hold.onlostpointercapture=hold.onpointercancel=()=>{
   if(!o.pressing)return
   o.pressing=false;o.seconds=Math.min(3.3,Math.max(o.seconds,o.before+.25));steepPaint(o)
  }
  hold.onclick=e=>{if(e.detail===0){o.seconds=Math.min(3.3,o.seconds+.4);steepPaint(o)}}
  return
 }
 const tray=$('kettle')
 for(const tin of document.querySelectorAll('.caddy button')){
  let dragged=false,start
  tin.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return
   tin.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];dragged=false
  }
  const over=e=>{const r=tray.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}
  tin.onpointermove=e=>{
   if(!start)return
   const dx=e.clientX-start[0],dy=e.clientY-start[1]
   if(Math.hypot(dx,dy)<8&&!dragged)return
   dragged=true;tray.classList.toggle('over',over(e))
   tin.style.transform='translate('+dx+'px,'+dy+'px)';tin.style.zIndex=2
  }
  tin.onpointercancel=tin.onpointerup=e=>{
   if(!start)return
   start=null;tray.classList.remove('over')
   tin.style.transform='';tin.style.zIndex=''
   if(dragged&&over(e)&&e.type==='pointerup')chooseTea(+tin.dataset.do.split(':')[1])
  }
  tin.onclick=e=>{if(dragged&&e.detail){e.stopPropagation();dragged=false}}
 }
}
function optionRow(titles,row,o){
 return `<div class="pickRow">${titles.map((v,i)=>row===0&&!o.options.some(x=>x.i===i)?'':button(v,`pick:${row}:${i}`,o.choice[row]===i?'sel':'')).join('')}</div>`
}
function rodWork(o){
 const [rod,depth]=o.choice
 return optionRow(menuNames[1],0,o)+`<div class="fishDepth" style="--reach:${[20,48,82][rod]||20}%;--depth:${(depth||1)*12}%">
 <span class="depthSchool" aria-hidden="true"></span><span class="fLine"></span><span class="waterline">水面</span><span class="riverbed">河底</span>
 ${[1,2,3,4,5].map(d=>`<small style="top:${12+d*12}%">${d}尺</small>`).join('')}
 </div><label class="castDepth">调深浅 <input aria-label="鱼钩深度" id="setDepth" type="range" min="1" max="5" value="${depth||1}"><b id="depthRead">${depth||1} 尺</b></label>`
}
function sealWork(o){
 return optionRow(menuNames[4],0,o)+`<div class="printGrid" aria-label="选择印章位置">${Array.from({length:9},(_,i)=>
 `<button aria-label="${Math.floor(i/3)+1}行${i%3+1}列" data-do="pick:1:${i}">${o.choice[1]===i?sealMark(o.choice[0]):'＋'}</button>`).join('')}</div>`
}
function arrangeWork(o){
 const wine=o.k===6
 return `<div class="bouquet ${wine?'flask':''}">${Array.from({length:3},(_,i)=>{
  const v=o.choice[i]
  return `<button data-do="take:${i}" ${v===undefined?'disabled':''} class="${i===o.lastPlaced?'placeNew':''}"><canvas data-slot="${i}" width="92" height="80"></canvas><b>${v===undefined?'空位':menuNames[o.k][v]}</b></button>`
 }).join('')}</div><div class="pickRow">${menuNames[o.k].map((v,i)=>button(v,'add:'+i,'',o.choice.length===3)).join('')}</div>`
}
function chessWork(o){
 return `<div class="puzzle">${o.board.pieces.map((v,i)=>`<button type="button" aria-label="${Math.floor(i/7)+1}行${i%7+1}列" ${v?'disabled':''} data-do="mark:${i}">${v?'<i class="stone'+v+'"></i>':o.choice[0]===i?'<i class="marked"></i>':''}</button>`).join('')}</div>`
}
function drawCraft(){
 const o=ticket,k=o.k
 const zone=$('craft')
 if(!k){zone.innerHTML=teaChooser(o);bindCaddy(o);return}
 if(k===1&&!o.choice[1])o.choice[1]=1
 if(k===4&&o.choice[0]===undefined)o.choice[0]=o.options[0].i
 const content=[null,rodWork,chessWork,t=>optionRow(menuNames[3],0,t)+optionRow(seasonings,1,t),sealWork,arrangeWork,arrangeWork][k](o)
 const guide=['','拖动滑杆调钩子入水几尺','你执黑，横竖斜连五都算','按点单盛饭，添一碟小料','选印章，点纸面落印','从左到右依次扎，点花可取下','三勺调一壶，点杯可取回'][k]
 const incomplete=k===2?o.choice[0]===undefined:k>=5?o.choice.length!==3:o.choice[0]===undefined||o.choice[1]===undefined
 zone.innerHTML=`<div class="craftLabel">${toolsByShop[k]} <small>${guide}</small></div>`+content+
  acts(button('重来','wipe'),goBtn(['','交竿','落子','端上桌','交笺','扎好','封坛'][k],'plate',incomplete))
 if(k>=5){craftFlowers(o);delete o.lastPlaced}
 if(k===1)$('setDepth').oninput=e=>{
  const depth=o.choice[1]=Number(e.target.value)
  zone.querySelector('.fishDepth').style.setProperty('--depth',depth*12+'%')
  $('depthRead').textContent=depth+' 尺'
 }
}
function deskAction(act,i,j){
 if(!checkTicket()||hand)return
 const o=ticket,{k,choice:c}=o
 if(act==='query'){
  const asked=$('asked')
  asked.hidden=!asked.hidden
  if(!asked.hidden)o.spoke=true
  asked.textContent='“'+o.ask+'”'
  return
 }
 if(act==='tin')return chooseTea(i)
 if(act==='unpick'){o.leaf=-1;o.pressing=false}
 if(act==='wipe')o.choice=[]
 if(act==='pick'){if(i===0&&!o.options.some(x=>x.i===j))return;c[i]=j;if(k===4&&i===1)touchSound('seal')}
 if(act==='mark'&&!o.board.pieces[i]){c[0]=i;touchSound('stone')}
 if(act==='add'&&c.length<3){o.lastPlaced=c.length;c.push(i);touchSound(k===6?'drop':'leaf')}
 if(act==='take')c.splice(i,1)
 if(act==='plate'){
  if($('craft').querySelector('[data-do=plate]').disabled)return
  if(k===3&&c[0]!==o.target[0])return alertMsg('“等等，我点的可不是这道。”再看看客人怎么说的。')
  if(k===3){
   o.stirred=true
   return payTicket(o,checkJob(o),[...o.choice,1])
  }
  if(k===0){
   const m=teaRound(0)
   m.ticket=o
   if(!k){
    m.cups=(o.pair?[86,212]:[157]).map(x=>({x,target:0,level:0}))
    m.spout=o.pair?149:82;m.leaf=o.leaf
   }
   m.line=(k?m.name+' · '+seasonings[c[1]]:blends[o.leaf][0]+' · '+strengthNames[o.brew])+'　'+o.who+'　“'+o.line+'”'
   openTable(m,k?'shop:3':'tea')
   guideSync(true)
   return
  }
  return payTicket(o,checkJob(o),k===2?[o.target[0],c[0]]:c)
 }
 drawCraft()
}

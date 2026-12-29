
// The notebook is a separate sheet over the live workbench. Nothing on it selects an answer.
const sentTo=['给孙女','给爹','给蒸糕大娘','给收伞的客人','给先生','给徒弟','给妹妹','给收信的婆婆']
const regularSign=['','就这副竿，下回照着配。','往后我再来，咱还这么下。','合口！下回还吃这个。','这枚印落得好。下次照这张来。','就喜欢这束的样子。下回还这么扎。','这个味儿好。下次我还打这壶酒。']
function madeText(k,a){
 if(!k)return blends[a[0]][0]+' · '+strengthNames[a[1]]+' · '+(a.length===4?'左'+a[2]+'分，右'+a[3]+'分':a[2]+'分满')
 if(k===1)return menuNames[1][a[0]]+' · 钩入水'+a[1]+'尺'
 if(k===2)return (a[0]?'执黑拦白棋':'执黑抢先连五')+(a.length===1?'':' · 第'+(Math.floor(a[1]/7)+1)+'行第'+(a[1]%7+1)+'列')
 if(k===3)return menuNames[3][a[0]]+' · '+seasonings[a[1]]+(a[2]?' · 翻匀了':' · 没拌匀')
 if(k===4)return menuNames[4][a[0]]+'印 · '+['左上','正上','右上','左边居中','正中','右边居中','左下','正下','右下'][a[1]]
 return a.map(i=>menuNames[k][i]).join(k===5?' → ':'、')
}
function visitorName(k,c){
 if(c<8)return neighbors[c].name
 return k?jobList[k][c-8][0]:sharedTables[c-8].title
}
function whereFor(k,c,kind){
 if(k)return places[k][0]
 if(kind===3)return '两人同桌'
 if(kind===2)return sentTo[c]
 if(kind===1)return ['等孙女','带上船','收了针线','等伞晾干','给娘','歇工时','尝桃脯','歇脚时'][c]
 return '自己喝'
}
function pastOrders(p){
 if(!p)return note('这页还空着。亲手把这单做完，才有东西可记。')
 const {k,c,usual,recent}=p
 const pin=usual?`<div class="kept"><b>客人认过的老样子</b><p>${madeText(k,usual)}</p></div>`:''
 const entries=recent.map(({made,tip,kind},i)=>{
  const good=tip===(kind===3?7:6)
  return `<div class="pastOrder"><small>${['上回','上上回','再往前'][i]} · ${whereFor(k,c,kind)}</small><strong>${good?'正合心意':tip?'多给了 '+tip+' 文':'只付底钱'}</strong><p>${madeText(k,made)}</p></div>`
 }).join('')
 return pin+entries
}
function teaTalk(i,stage){
 const f=neighbors[i]
 return stage===2?f.memory:f.tea[stage][1]
}
function chatsHeard(i){
 const r=recordOf(s,i)
 return [0,1,2].filter(n=>r.chats&1<<n).map(n=>`<p class="oldWords"><small>${['初次见面','渐渐熟了','托付有了下文'][n]}</small>“${teaTalk(i,n)}”</p>`).join('')
}
function pageChat(i){
 const r=recordOf(s,i)
 if(!r.visits)return -1
 return [0,1,2].find(n=>!(r.chats&1<<n)&&(n===0||n===1&&r.visits>=2||n===2&&r.job===2))??-1
}
function hearChat(i){
 if(view!=='neighbor'||arg!==i)return
 const stage=pageChat(i)
 if(stage<0)return
 const r=s.town[i]
 r.chats=(r.chats||0)|(1<<stage)
 sync()
 const line=$('paper').querySelector('.oldWords:last-of-type')
 if(line)line.scrollIntoView({block:'nearest'})
}
function previousTea(i){
 const page=pageOf(s,0,i),r=recordOf(s,i)
 if(page)return pastOrders(page)
 if(r.visits)return note('旧簿上只写了'+blends[r.tea][0]+'，多给了 '+r.last+' 文。浓淡、分量还没记。')
 return pastOrders()
}
function pagesFor(i,skip=-1){
 const other=(s.book||[]).filter(p=>p.c===i&&p.k!==skip)
 return other.map(p=>`<h4>${places[p.k][0]}</h4>${pastOrders(p)}`).join('')
}
function bookForOrder(o){
 const k=o.k,c=guestKey(o)
 const title=`<h3>${visitorName(k,c)} · ${places[k][0]}</h3>`
 let html=title+(!k&&c<8?previousTea(c):pastOrders(pageOf(s,k,c)))
 for(const id of o.pair?o.pair.ids:c<8?[c]:[]){
  if(o.pair)html+='<h4>'+neighbors[id].name+'</h4>'+previousTea(id)
  if(!o.pair)html+=pagesFor(id,k)
  const r=recordOf(s,id)
  html+=chatsHeard(id)
  if(r.visits)html+=`<details><summary>${neighbors[id].title}</summary><p>${neighbors[id].tale}</p>${r.job===2?'<p>'+neighbors[id].done+'</p>':''}</details>`
 }
 return html
}
function shopPages(k){
 const entries=(s.book||[]).filter(p=>p.k===k)
 if(!entries.length)return note('还没有亲手做完的单子。')
 return entries.map(p=>`<details class="shopSlip"><summary>${visitorName(k,p.c)} <small>· 来过 ${p.n} 回${p.usual?' · 记了老样子':''}</small></summary>${pastOrders(p)}</details>`).join('')
}
panels.slips=function(k){
 dialog('街坊簿 · 街铺旧单',`<div class="shopTabs">${places.slice(1).map(([name],i)=>button(name,'slips:'+(i+1),k===i+1?'mini go':'mini')).join('')}</div>
 <h4>${places[k][0]}</h4>${receipts(k)}${shopPages(k)}${acts(button('看茶摊街坊','town'))}`,'town')
}
function lookUp(){
 if(!checkTicket()||hand?.hold||ticket.pressing||$('openBook'))return
 const el=document.createElement('dialog')
 el.id='openBook'
 el.setAttribute('aria-label','街坊簿')
 el.innerHTML=`<header><b>街坊簿</b><button type="button" autofocus>合上簿子</button></header><article>${bookForOrder(ticket)}</article>`
 el.querySelector('button').onclick=()=>el.close()
 el.addEventListener('close',()=>el.remove(),{once:true})
 el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el)el.close()})
 $('paper').appendChild(el)
 el.showModal()
}

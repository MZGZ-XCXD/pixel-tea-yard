
const chapterNumbers=['一','二','三','四','五','六','七','八']
function riverGoal(){
 const n=voyage(s).length
 if(!saving)return ['未能存档','请导出备份','settings']
 if(n===chapters.length)return ['青溪渡','陪外婆喝茶','crossing']
 return ['主线 · '+chapterNumbers[n],(tasks(s).length?'':'新 · ')+chapters[n].title,'crossing']
}
function conversation(lines){
 return '<div class="script">'+lines.map(line=>{
  if(typeof line==='string')return '<p>'+esc(line)+'</p>'
  const [speaker,words]=line,f=folks[speaker]
  return `<div class="saying ${speaker==='你'?'mine':''}">${f?face(speaker):''}<div><b style="color:${f?.color||'#8b441f'}">${f?.name||speaker}</b><div>${esc(words)}</div></div></div>`
 }).join('')+'</div>'
}
// A small woodcut of the landing. The steps, lamps and ferry follow the live yard.
function landing(n){
 const light=s.stores.slice(1).map((p,i)=>`<g transform="translate(${16+i*17} 13)"><path fill="#563634" d="M0 0h13v1H0zM6 0h1v8H6z"/><path fill="${p.open?'#fa763d':'#8d7060'}" d="M4 1h5v1h1v4H9v1H4V6H3V2h1Z"/><path fill="${p.open?'#ffdf82':'#ba9972'}" d="M5 2h3v4H5z"/></g>`).join('')
 return `<div class="riverHead"><svg viewBox="0 0 168 42" shape-rendering="crispEdges" aria-hidden="true">
 <rect width="168" height="42" fill="#efb77f"/><path fill="#ffedaa" d="M125 4h9v2h2v8h-2v2h-9v-2h-2V6h2z"/>
 <path fill="#b98a67" d="M0 27V9h8V6h9v4h10v4h8v3h12v-5h9v3h32v2h23v-4h9v5h22v-7h8V8h6V5h12v22z"/>
 <path fill="#446969" d="M0 27V16h18v4h43v-3h16v3h16v3h27v-3h19v-3h8v-3h9v-4h12v17z"/>
 <path fill="#286465" d="M0 27h168v15H0z"/><path fill="#90b3a0" d="M89 27h79v1H89zm-1 6h25v1H88zm-34 6h34v1H54zm78-8h28v1h-28zm-24 6h53v1h-53z"/>
 <path fill="#673e33" d="M0 9h12V6h2v19h65v-4h4v4h8v3H57v7H53v-7H14v6h-4v-6H0z"/>
 <path fill="#d99859" d="M0 24h92v2H0z"/>
 ${n>=3?'<path fill="#c69e72" d="M63 26h14v3h4v3h5v3H68v-3h-5z"/><path fill="#745148" d="M63 28h14v1H63zm4 3h14v1H67zm1 3h18v1H68z"/>':''}
 ${light}
 ${n>=6?'<g class="returnBoat"><path fill="#392932" d="M99 30h6v2h34v-2h9v2h-3v2h-4v2h-36v-2h-4v-2h-2zm14-11h2v13h-2zm20 0h2v13h-2z"/><path fill="#9b4630" d="M108 22h30v-2h-3v-2h-4v-1h-16v1h-4v2h-3z"/><path fill="#ffcd72" d="M112 20h23v1h-23zm5 3h4v7h-4zm9 0h4v7h-4zm-19 9h30v1h-30z"/></g>':''}
 </svg></div>`
}
function wayHome(){
 const n=voyage(s).length
 return `<div class="acts">${goBtn(n<8?'回主线 · '+chapters[n].title:'回渡口坐坐','crossing')}${button('翻看往事','memories')}</div>`
}
function nextChapterLink(){
 const n=voyage(s).length
 return !guiding&&n>0&&n<8&&!tasks(s).length?acts(goBtn('主线 · '+chapters[n].title,'chapter:'+n)):''
}
function quay(){
 const n=voyage(s).length
 const hooks=[
 '', '给头一桌上了茶，先问问阿禾。她认得河上跑船的人。','船得有客人才肯停。让两边的熟客都来坐坐，先做成一桩街上的生意。','石阶铺好了。赶集的人想知道，带孩子来能吃上什么，从码头怎么走到棋桌边。','备好热饭和街图，办场小聚，听听四个伙计各自发愁的事。','谢婶在等消息。花要怎么带，酒坛搁哪儿？各接一单，拿货到船边试试。','你去镇上接外婆，得有人撑得住这半天。带四人各做满五单，聊过心事，再把钥匙交给他们。想自己接单也行。',
 '赶集船要开了。'
 ]
 const todo=tasks(s)
 if(n<8&&!todo.length)return go('chapter',n)
 const booths=s.stores.slice(1).filter(p=>p.open).length
 const reach=n>=6?'赶集船有了往返的时辰':n>=3?'两级石阶已经铺好':'大船暂靠上游'
 const errandsList=todo.map(([text,link])=>button(text+' ›',link)).join('')
 const current=n===8?`<h3>今天谁来斟茶</h3>${conversation([['外婆','热水有，凳子也有。你还杵在那儿做什么？过来坐。'],[0,s.sky===1?'外头的雨一时停不了，您坐里头。我把窗推开一道缝，听得清。':'水刚开。我替您斟七分，剩下的您慢慢添。']])}${acts(goBtn('坐下看雨，听溪水','rainTea'),button('去街上走走','visitStreet'))}`:
 `<h3>第${chapterNumbers[n]}回　${chapters[n].title}</h3><p>${hooks[n]}</p><div class="toDo">${errandsList}</div>`
 dialog('青溪渡 · 主线',landing(n)+`<div class="riverPlace">${reach}　·　街铺 ${booths}/6</div>`+current+
 acts(button('翻看往事','memories'),button('逛街铺','shops'),button('回茶摊','tea'))+(s.paused?acts(goBtn('全院重新开张','pause')):''),'')
}
function readChapter(n){
 const path=voyage(s),now=path.length,review=n<now,c=chapters[n]
 if(!c||n>now||!review&&tasks(s).length)return go('crossing')
 clearTimeout(toastTimer);$('toast').className=''
 const details=conversation(sceneLines(n,path,s.members,s.feastTea))
 const choose=c.actions.map((label,i)=>button(label,'resolve:'+n+':'+i,i?'':'go'))
 dialog(review?'往事 · 第'+chapterNumbers[n]+'回':'青溪渡 · 第'+chapterNumbers[n]+'回',landing(n)+`<div class="riverPlace">${c.where}　·　往下读 ↓</div><h3>${c.title}</h3>`+details+
 (review?note('当时你选了「'+c.actions[path[n]]+'」')+`<p>${c.after[path[n]]}</p>`+wayHome():acts(...choose)+(n?acts(button('晚点再来','close'),button('翻看往事','memories')):'')),review?'memories':'')
}
function resolveChapter(n,c){
 if(view!=='chapter'||n!==arg||!moveStory(s,n,c))return
 if(n===0){s.tutorial='active';save();return startGuide()}
 log(s,'青溪渡 · '+chapters[n].title,0)
 if(n===7)s.sky=2
 change('aftermath',n)
}
function shopClue(k){
 const f=sponsor[k],fee=places[k][4],gap=Math.max(5,s.lastOpen+3)-s.seats
 const hints=[]
 if(voyage(s).length<shopChapter[k])hints.push(['主线读完第'+chapterNumbers[shopChapter[k]-1]+'回','crossing'])
 if(!s.members[f].stage)hints.push(['请'+folks[f].name+'入伙',enter(s)[f]?'story:'+f:'team'])
 if(gap>0)hints.push(['再接 '+gap+' 席茶','tea'])
 if(k<=2&&s.visited[2-k]<2)hints.push(['挂「'+builds[2-k][4]+'」给熟客留两次桌',has(s,2-k)?'tea':'build'])
 if(k===3&&!s.shopSales||k===6&&!s.soldDrink){
  const wine=k===6
  const d=s.dishes.find(d=>!d.tea&&!!d.drink===wine&&d.num>0)
  if(d)hints.push([d.on||d.trial?'到小菜牌点「请他来」，再接一席'+(d.on?'卖出'+d.name:'试味，尝过再挂牌'):'在小菜牌请客试味，挂上菜牌，再留桌卖出'+d.name,'goods'])
  else if(!has(s,4))hints.push(['先修灶房','build'])
  else if(!skill(s,wine?12:5))hints.push(['挂早市茶留桌，'+(wine?'第八席学酿酒':'第一席学煮饭'),'tea'])
  else hints.push(wine?['酿一坛酒，过两席开坛，试味后挂牌卖出一壶','wine']:['自己做份饭，试味后挂牌卖出一份','cook:5'])
 }
 if(k===4&&!s.paintings.some(a=>a.seen)){
  if(s.paintings.length)hints.push(['挂一幅作品，请喜欢它的客人来问价，无需卖出','gallery'])
  else if(!has(s,5))hints.push(['修书屋，挂书会茶留桌','build'])
  else hints.push(skill(s,6)?['写一幅字，题签后挂在院里，请熟客来看','draw:6']:['挂书会茶留桌学写字','tea'])
 }
 if(k>=5&&!s.party)hints.push(['办一场开院小聚','party'])
 if(k===5&&!s.garden)hints.push(!has(s,3)?['修花圃','build']:skill(s,4)?['在窗下种一盆花','flower']:['挂花市茶留桌','tea'])
 if(s.coins<fee)hints.push(['开铺还差 '+(fee-s.coins)+' 文，去接客','tea'])
 return hints
}
function shopOffer(k){
 const p=s.stores[k],e=errands[k],fee=places[k][4]
 if(p.open)return `<p>${p.orders?'开张那天，'+e.first:'街坊在等头一单。'}</p>`+button('开店缘由 · '+e.title,'petition:'+k,'mini')
 const hints=shopClue(k)
 if(hints.length)return note('开张要 '+fee+' 文，还有这几件事。')+`<div class="toDo">${hints.map(([t,l])=>button(t+' ›',l)).join('')}</div>`
 return `<h3>${e.title}</h3>`+conversation(e.lines)+acts(goBtn('花 '+fee+' 文开张','buy:'+k),button('再想想','shops'))
}
Object.assign(panels,{
 crossing:quay,chapter:readChapter,
 aftermath(n){
  const p=voyage(s)
  dialog(n===7?'青溪渡 · 船回来了':'青溪渡 · '+chapterNumbers[n],landing(n+1)+`<h3>${chapters[n].title}</h3><p>${chapters[n].after[p[n]]}</p>`+
  (n===7?note('主线已完。茶摊照旧开，店里的事照旧由你安排。想回来坐坐，点左上角的「青溪渡」。'):'')+wayHome()+acts(button('回小院','home')))
 },
 petition(k){
  if(!s.stores[k]?.open||!k)return go('shops')
  const e=errands[k]
  dialog(places[k][0],`<h3>${e.title}</h3>`+conversation(e.lines)+(s.stores[k].orders?note(e.first):'')+acts(button('进店','shop:'+k),button('翻看往事','memories')),'memories')
 },
 memories(){
  const path=voyage(s)
  const list=path.map((c,i)=>button(chapterNumbers[i]+'　'+chapters[i].title,'chapter:'+i)).join('')
  const shops=errands.map((e,k)=>k&&s.stores[k].open?button(places[k][0]+' · '+e.title,'petition:'+k):'').join('')
  dialog('青溪渡 · 往事',note('翻看时不改当初的选择，也不会再付钱。')+`<h4>赶集船</h4><div class="toDo">${list}</div><h4>街坊的托付</h4><div class="toDo">${shops||'有铺子开张，就把来龙去脉记在这里。'}</div><h4>一起开店的人</h4>`+acts(...s.members.map((m,i)=>m.stage?button(folks[i].name,'person:'+i):''),button('回主线','crossing')),'crossing')
 }
})

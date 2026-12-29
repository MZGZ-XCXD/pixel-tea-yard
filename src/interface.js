
const $=id=>document.getElementById(id),esc=str=>String(str??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let ownSnapshot=null
let s=fresh(),view='',arg=0,tmp={},toastTimer,ready=true,saving=true,deferred,paintPen=null
function readSave(){
 try{const raw=localStorage.getItem(KEY);ownSnapshot=raw;if(raw){let a=JSON.parse(raw);if(!valid(a))throw Error('corrupt');s=a}}
 catch{saving=false}
}
function save(){
 if(!saving||rehearsal)return
 try{
  if(localStorage.getItem(KEY)!==ownSnapshot)throw Error('stale')
  const data=JSON.stringify(s)
  localStorage.setItem(KEY,data);ownSnapshot=data
 }catch{saving=false;alertMsg('本页未能保存，其他页面可能已更新。请导出备份后刷新。')}
}
function icon(i){return `<i aria-hidden="true" class="icon" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></i>`}
function face(i){return `<i aria-hidden="true" class="face" style="background-position:${i%2*100}% ${Math.floor(i/2)*100}%"></i>`}
function avatar(i){return `<span class="avatar">${face(i)}</span>`}
function button(title,a,style='',disabled=false){return `<button type="button" class="btn ${style}" data-do="${a}"${disabled?' disabled':''}>${title}</button>`}
function goBtn(title,a,disabled){return button(title,a,'go',disabled)}
function tag(t,on){return `<span class="tag ${on?'ok':''}">${t}</span>`}
function note(t){return `<div class="desc">${t}</div>`}
function acts(...x){return `<div class="acts">${x.join('')}</div>`}
function alertMsg(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').className='on';toastTimer=setTimeout(()=>$('toast').className='',2500)}
function dialog(title,body,back='',wide=false){
 $('shade').hidden=false
 $('paper').className=wide?'wide':''
 $('paper').innerHTML=`<div class="bar">${back?`<button aria-label="返回" data-do="${back}">‹</button>`:''}<h2 id="ptitle">${title}</h2><span class="balance">${icon(6)} <span id="purse">${s.coins}</span> 文</span><button data-do="close" aria-label="关闭">×</button></div><div class="content">${body}</div>`
}
function go(v='',a=0,keep=false){
 if(!v&&view==='chapter'&&!arg&&!voyage(s).length)return resolveChapter(0,0)
 hand?.sound?.pause()
 hand=null;ticket=null
 if(view==='draw'&&v!=='draw'){paintPen=null}
 if(view==='qin'&&v!=='qin')$('qin').pause()
 if(view==='rack'&&v!==view&&saving){clearTimeout(toastTimer);$('toast').className=''}
 let pos=keep?document.querySelector('.content')?.scrollTop:0
 view=v;arg=+a||0;update()
 if(!view){$('shade').hidden=true;$('paper').innerHTML='';guideSync(true);return}
 const f=panels[view]||rests[view]
 if(!f)throw Error('missing view '+view)
 f(arg)
 if(pos)document.querySelector('.content').scrollTop=pos
 detectLesson()
 guideSync(true)
}
function sync(){save();go(view,arg,true)}
function change(v='',a=0){save();go(v,a)}
function pending(){return folks.findIndex((_,i)=>nextStory(s,i)>=0)}
const paths={
 help:'M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
 hide:'M2 12Q12-4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 settings:'M9 3l.5-1h5l.5 3 2 1 3-1 2 4-2 2v2l2 2-2 4-3-1-2 1-.5 3h-5L9 19l-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1 2-1Z M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0'
}
function tool(a,t,d=a){return `<button title="${t}" aria-label="${t}" data-do="${a}"><svg viewBox="0 0 24 24"><path d="${paths[d]}"/></svg></button>`}
function pin(title,x,y,action,kind='sign'){return `<button class="pin ${kind}" data-do="${action}" style="left:${x}%;top:${y}%">${title}</button>`}
function update(){
 document.body.classList.toggle('street',s.street)
 document.body.classList.toggle('reduce',!s.options.motion)
 document.body.classList.toggle('sky1',s.sky===1);document.body.classList.toggle('sky2',s.sky===2)
 $('money').innerHTML=`${icon(6)}${s.coins} 文`
 $('time').innerHTML=`<b>${['☀','☂','◐'][s.sky]}</b> 春日 · ${['晴','雨','暮'][s.sky]}`
 $('tools').innerHTML=tool('sound',s.options.sound?'关闭环境声和操作声':'听流水和操作声',s.options.sound?'sound':'mute')+tool('hide','静静看景')+tool('settings','存档与设置')
 let [chapter,msg,link]=riverGoal()
 $('objective').innerHTML=`<button data-do="${link}"><strong>${chapter}</strong>${msg} ›</button>`
 let id=pending(),portrait=innerWidth<innerHeight,short=innerHeight<570
 let left=portrait?17:16,right=portrait?83:75
 let menu=['茶摊',s.street?'回院':'街市','伙计','营造','闲趣','账本']
 $('dock').innerHTML=menu.map((name,i)=>`<button data-do="${['tea','street','team','build','arts','ledger'][i]}" class="${(i===2&&id>=0)||(i===4&&s.known.some(n=>lessonDue(n)))?'dot':''}">${icon(i)}${name}</button>`).join('')
 let points=''
 if(s.street){
  points=pin('渡口 · 竿铺',portrait?20:17,portrait?43:35,'shop:1')+pin('灶边饭铺',50,portrait?60:32,'shop:3')+pin('棋铺 · 笺画',portrait?80:83,portrait?43:35,'shops')+pin(icon(1)+'逛逛小街',50,short?72:77,'shops','main')
 }else{
  let chosen=s.stores[0], who=chosen.staff
  points=pin(s.paused?'重新开张':(who>=0?face(who):icon(0))+(chosen.auto?'掌柜看店':s.seats?'招呼下一桌':'招呼第一桌'),portrait?50:43,short?42:portrait?45:35,s.paused?'pause':chosen.auto?'tea':'order:0','main')
  points+=pin('逛小街 ›',left,portrait?64:short?49:48,'street')
  points+=pin(skill(s,2)?'去钓鱼':has(s,1)?'等船来':'修木台',right,portrait?64:short?52:55,skill(s,2)?'fish':has(s,1)?'tea':'build')
  if(id>=0)points+=pin(face(id)+'聊一聊',portrait?49:58,portrait?76:74,'story:'+id,'main')
  const hanging=s.paintings.find(a=>a.hung&&!a.sold)
  $('decor').innerHTML=(hanging?`<img class="hung" style="left:${portrait?72:62}%;top:52%" src="${hanging.pic}">`:'')+(s.garden?`<b class="yardPlant" style="left:25%;top:69%">${s.seats>=s.garden.seat+2?sprite(s.garden.type+2):pixel(11)}</b>`:'')
 }
 if(!s.street&&s.seats)$('decor').innerHTML+='<span class="yardCat">'+pixel(8)+'</span>'
 if(s.street)$('decor').innerHTML='<span class="yardCat streetCat">'+pixel(8)+'</span><div class="shopLights">'+s.stores.slice(1).map((p,i)=>'<span class="'+(p.open?'lit':'')+'">'+['竿','棋','饭','笺','花','酒'][i]+'</span>').join('')+'</div>'
 $('points').innerHTML=points
 if($('purse'))$('purse').textContent=s.coins
}
const panels={
 help(){
 dialog('青溪渡 · 闲来小院',`<div class="banner">${icon(0)}</div><h4>赶集船何时回来</h4><p>点左上角「主线」，看看谢婶还缺什么，或翻看走过的故事。读主线时掌柜会等你，关掉对话再接单。</p>${acts(goBtn("去青溪渡","crossing"))}<h4>先请人喝杯茶</h4><p>把嫩叶从左边碟里拖进壶口，再按住壶身左右挪。看杯里的茶升到金线，松手停下。两杯都斟好，点「上茶」收钱，和阿禾聊聊，请她留下来帮忙。茶棚能请来棋友，木台能等到船夫。钱花在哪边，故事就从哪边开始。</p><h4>听听客人的话</h4><p>开张后自己挑茶，按住浸茶，松手停。轻点也能多泡一会儿。杯下刻度只报分量，客人喝过才评。点「聊两句」听听家常。熟人说「老样子」，翻街坊簿看他认过哪一回。合上簿子继续做，手上的活还在。</p><h4>记住街坊的喜好</h4><p>在「街坊簿」点熟人的名字，再见面、听过托付的下文，都有新话可聊。街铺的旧单按店分开记。亲手做对客人自己常点的那一份，他才会说下回照旧。临时换口味、替人捎带和拼桌都另记。照常接单和掌柜代办只记生意。</p>${acts(button('街坊簿','town'))}<h4>带一位掌柜</h4><p>在「伙计」里请人入伙，安排去茶摊或街铺。带着做两单，听听心事。五单后，亲手交钥匙。换店保留经历，新店跟做一单就能接班。</p><h4>把小院的东西拿去卖</h4><p>钓到鱼可以放生，也可以装篓。学会煮饭后，从鱼篓里挑鱼下锅。花开了能剪一枝，两席茶后再开。饭菜、酒、花和字画，送到对应的铺子，让客人自己挑。原作卖出后留一份在画册里。</p><h4>今天卖什么</h4><p>进店点「备货」，撤牌就能留着不卖。客人照口味挑有货的，结一单只卖一份。常备货得先进货，做完再卖。茶摊开张时，外婆留了四种茶，每种两包。若钱和茶都用尽了，就去雨前嫩叶的焙茶间，到后山采青叶。茶摊接到熟客预订，这一席只卖他订的那份。</p><p>和伙计谈过心事，在这家店带着做过一单，就能让他补货。点「代工」，再给常备货点「托做」。只剩一份或卖光了，有料就做，缺料得先准许采买。一次给 30 文额度，按实扣钱。点「准许代补」才能从你手里取现成的货。原作只由你送去。</p><h4>留些时间给自己</h4><p>营造新地方，再给相应的熟客留桌。玩累了点眼睛收起界面。点天气换晴雨，点喇叭听流水、斟茶和翻锅的声音。离开页面自动暂停。</p>${acts(goBtn('回小院','home'),button('存档与设置','settings'))}`)
 },
 tea(){
 let p=s.stores[0]
 dialog('青溪茶摊',`<div class="row">${icon(0)}<div class="grow"><h3>${s.sign<0?'歇脚茶':builds[s.sign][4]} · ${s.scatter?'摆散座':'留桌'}</h3><span class="muted">已接 ${s.seats} 席 · 每席收 ${startPrice(s,0)} 文起</span></div>${tag(p.auto?'掌柜照看':'自己招呼',p.auto)}</div>
 ${acts(s.paused?goBtn('重新开张','pause'):goBtn('亲自接一席','order:0'),button(p.staff<0?'安排伙计':folks[p.staff].name+' · 看店','staff:0'),button('开院小聚','party'),button('渡口主线','crossing'),button('街坊簿','town'))}
 ${shopShelf(0)}
 <h4>挂哪块招牌</h4>${s.built.length?`<div class="acts">${s.built.map(n=>button(builds[n][4]+' '+s.visited[n]+'席','sign:'+n,n===s.sign?'go':'')).join('')}</div><p>留桌能等来${['棋友','船夫','晨练师傅','花贩','米铺掌柜','写字先生'][s.sign]||'熟客'}，散座每席多 4 文，熟客下次再来。</p>`:`<p>攒 16 文就能搭茶棚或修木台，添一块新招牌。</p>`}
 ${acts(button('修整小院','build'),s.built.length?button(s.scatter?'切回留桌':'摆散座 +4 文','scatter'):'',button('小菜牌','goods'))}
 <h4>院里的生意</h4>${autoBox(0)}${acts(button(s.paused?'全院开张':'今日留给自己','pause'),button('我想静静坐会儿','hide'))}`)
 },
 order(k){
 if(!s.stores[k]?.open||s.paused){go('tea');return}
 if(!k&&!s.seats&&!menu.select(s,0))return outOfStock(k)
 if(k===0&&!s.seats)return openTable(teaRound(0),'tea')
 return openTicket(k)
 },
 result(){
 let {k,r,name,worker}=tmp.result
 const id=pending()
 dialog('这一单收好啦',`<div class="row">${icon(6)}<div><h3>收到 ${r.amt} 文</h3><p>${name}${esc(r.note)}</p></div></div>
 ${saleCopy(r.sale,k)}
 ${ticketResult(tmp.result.ticket)}
  ${k&&r.sale.basic&&s.stores[k].orders===1&&r.sale.who===jobList[k][0][0]?note(errands[k].first):''}
 ${worker>=0?`<div class="card row">${avatar(worker)}<div><b>${folks[worker].name}</b> · 跟做了 ${s.members[worker].work[k]} 单<p>${progress(worker)}</p></div></div>`:''}
 ${r.freshArt?`<h4>新学会了 · ${r.freshArt}</h4>${r.learned>0?goBtn('跟'+folks[mentorFor(r.learned)].name+'学'+r.freshArt,hobbyPath[r.learned]):''}`:''}
 ${id>=0?`<div class="card row">${avatar(id)}<div class="grow"><b>${folks[id].name}在等你</b><p>${folks[id].title[s.members[id].stage]}</p></div>${goBtn('聊一聊','story:'+id)}</div>`:''}
 ${nextChapterLink()}${acts(!s.built.length?goBtn('花 16 文修小院','build'):'',sideWork(k),goBtn('再接一单','order:'+k),button('安排伙计','staff:'+k),button('先歇一会儿','close'))}`)
 },
 build(){
 dialog('营造 · 修整小院',note('修好后自动挂上新招牌。给熟客留一桌，散席时学一门闲趣。')+`<div class="cards">${builds.map(([name,cost,ic,desc,sign],i)=>{
 let lock=canBuild(s,i),own=has(s,i)
 return `<div class="card"><div class="row">${icon(ic)}<h3>${name}</h3>${tag(own?'已修好':cost+' 文',own)}</div><p>${desc}</p>${acts(own?button(`挂「${sign}」`,'sign:'+i,'go'):goBtn(lock|| (s.coins<cost?`还差 ${cost-s.coins} 文`:`花 ${cost} 文修${name}`),'buildit:'+i,!!lock||s.coins<cost))}</div>`
 }).join('')}</div>`+acts(button('去接客','tea'),button('看街边铺子','shops')),'',true)
 },
 shops(){
 dialog('青溪街 · 铺子',note('街铺的单子不算茶席。开第一家前，茶摊要接满五席。每新开一家，下家开张前再接三席茶。')+`<div class="cards">${places.map(([name,ic,desc,story,cost],i)=>{
 let p=s.stores[i]
 return `<button class="card" data-do="${i?'shop:'+i:'tea'}"><div class="row">${pixel(i)}<h3>${name}</h3></div><p>${p.open?staffName(i)+' · '+(p.auto?'掌柜照看':p.orders+' 单已结'):shopLock(s,i)||'有开店的消息了'}</p>${tag(p.open?'进店看看 ›':cost+' 文 · 看详情',p.open)}</button>`
 }).join('')}</div>`+acts(button('渡口主线','crossing'),button('伙计分工','team'),button('回到院里','home')),'',true)
 },
 shop(k){
 const [name,ic,desc]=places[k],p=s.stores[k]
 dialog(name,`<div class="banner streetArt">${pixel(k)}</div><h4>${desc}</h4>`+shopOffer(k)+(p.open?`<p>${staffName(k)} · 做过 ${p.orders} 单 · 已收 ${p.net} 文</p>${shopShelf(k)}${autoBox(k)}${invitationFor(k)}${acts(s.paused?goBtn('全院开张','pause'):goBtn(lessonDue(16+k)?'跟师傅学接单':'亲自接单','order:'+k),button('安排伙计','staff:'+k),button('店里的账','ledger'),button('街坊簿','town'))}${nextChapterLink()}`:''),'shops')
 },
 party(){
 let lock=partyLock(s)
 dialog('小院第一场茶会',`<div class="banner">${icon(4)}</div><h4>${s.party?'宾朋满座':'留两张椅子给老朋友'}</h4><p>接过 ${s.seats} 席茶，修好 ${s.built.length} 处，有 ${s.visited.filter(x=>x>=2).length} 位来过两次的熟客。</p><p>${s.party?'大伙儿合送了一块手写的匾。阿禾扶着梯子，你把「闲来小院」挂上了门。':lock||'阿禾把桌子挪到了花树底下。你挑一壶茶给大伙儿吧。'}</p>${s.party?note('从此每席留桌多收 4 文。新铺子也有了消息。'):lock?'':acts(goBtn('带桂花茶赴约','feast:0'),button('给大家泡嫩叶','feast:1'))}${nextChapterLink()}${acts(button('看看茶摊','tea'),button('营造','build'))}`,'tea')
 }
}

function staffName(k){let i=s.stores[k].staff;return i===-1?'自己照料':folks[i].name+' · '+role(s.members[i])}
function best(i,k){return folks[i].shops.includes(k)}
function progress(i){
 let m=s.members[i],next=nextStory(s,i)
 if(!m.stage)return next<0?folks[i].why:'有缘相遇 · 等你搭话'
 if(m.stage===3)return '可独立看店 · 换到新店先带一单'
 return next>=0?(next===1?'聊聊最近的心事':'可以交钥匙了'):`已经学了 ${m.xp} / ${m.stage===1?2:5} 单`
}
function sideWork(k){
 const p=s.stores[k],m=s.members[p.staff]
 if(!m||m.stage!==2||s.paused||!m.work[k])return ''
 return goBtn('让'+folks[p.staff].name+'独立做一单','helpOne:'+k)
}
function autoBox(k){
 let p=s.stores[k],m=s.members[p.staff]
 return `<div class="block" style="margin-top:10px">${!m?'暂时由你自己照料。请伙计来，就能带着他学做生意。':`<div class="row">${avatar(p.staff)}<div class="grow"><b>${staffName(k)}</b> ${expBonus(s,k)?tag('拿手 +'+expBonus(s,k)+' 文',true):''}<p>${m.stage<3?progress(p.staff):!canAuto(s,k)?'在这家新店里，先跟着做一单。':p.auto?'照常接客，离开页面暂停。':'做过这里的活，能独立当班。'}</p></div></div>${p.auto?`<div class="meter"><i id="clock${k}" style="width:${p.elapsed/(k?18:14)*100}%"></i></div>`:''}${acts(sideWork(k),shiftButton(k),canAuto(s,k)?goBtn(p.auto?'下一单我来':'交给掌柜','auto:'+k):'',button(nextStory(s,p.staff)>=0?'聊一聊':'看看经历',(nextStory(s,p.staff)>=0?'story:':'person:')+p.staff))}`}</div>`
}
Object.assign(panels,{
 team(){
 dialog('院里的伙计',note('店铺随你安排。拿手的活每单多收 3 文，升掌柜后多收 5 文。换店保留经历。')+`<div class="cards">${folks.map((f,i)=>{
 let m=s.members[i],j=job(s,i),n=nextStory(s,i)
 return `<div class="card"><div class="row">${avatar(i)}<div><h3 style="color:${f.color}">${f.name} ${tag(enter(s)[i]?role(m):'未遇见',m.stage>=2)}</h3><p>${m.stage?j<0?'院里歇着':places[j][0]+(s.stores[j].auto?' · 当班':''):f.where}</p><b style="font-size:14px">${f.talent}</b></div></div><p>${f.shops.map(k=>places[k][0]).join('、')}</p><div class="muted">${progress(i)}</div>${m.stage?`<div class="meter"><i style="width:${m.xp*20}%"></i></div>`:''}${acts(n>=0?goBtn(f.title[n],'story:'+i):'',m.stage?button('安排去处','person:'+i,n<0?'go':''):!enter(s)[i]?button('去看看',i===1||i===2?'build':'tea','mini'):'')}</div>`
 }).join('')}</div>`+acts(button('各店分工','roster'),button('回茶摊','tea')),'',true)
 },
 roster(){
 dialog('各店分工',s.stores.map((p,k)=>p.open?`<div class="card"><div class="row">${icon(places[k][1])}<div class="grow"><h3>${places[k][0]}</h3><p>${staffName(k)} · ${p.auto?'自动接客':'亲自照看'}</p></div>${button('派人','staff:'+k)}</div>${acts(button('自己接单','order:'+k),button(rackTitles[k]+'与备货','rack:'+k),shiftButton(k),canAuto(s,k)?goBtn(p.auto?'收回钥匙':'交班','auto:'+k):p.staff>=0?button('看看经历','person:'+p.staff):'')}</div>`:'').join('')+acts(goBtn('所有能交班的照旧开','all'),button('各店停止接客','stop')),'team')
 },
 person(i){
 let f=folks[i],m=s.members[i],k=job(s,i),n=nextStory(s,i)
 dialog(f.name+' · '+role(m),`<div class="talk">${face(i)}<div><h3 style="color:${f.color}">${f.talent}</h3><p>${f.trait}。</p><p>“${m.stage===3?f.master:f.idle}”</p><b>${progress(i)}</b>${m.stage===2?`<p class="ok">做过的店，能让${f.name}独立接一单。</p>`:""}</div></div>
 ${n>=0?goBtn(f.title[n],'story:'+i):''}
 <h4>去哪家店 · 选择后可确认换岗</h4>
 ${s.stores.map((p,j)=>!p.open?'':`<div class="card"><div class="row">${icon(places[j][1])}<div class="grow"><b>${places[j][0]}</b> ${best(i,j)?tag('拿手 +'+(m.stage===3?5:3)+' 文',true):''}<p>${staffName(j)} · 做过 ${m.work[j]} 单</p></div>${k===j?button('进店',j?'shop:'+j:'tea'):goBtn(p.staff>=0?'换岗':'派去','ask:'+i+':'+j)}</div>${k===j&&canAuto(s,k)?acts(goBtn(p.auto?'改为亲自照看':'交给掌柜','auto:'+k)):k===j&&m.stage===2?acts(sideWork(k)):''}</div>`).join('')}
 ${k>=0?acts(button('回院歇息','ask:'+i+':-1')):''}
 ${sharedMemories(i)}<h4>相识以来</h4>${m.history.map((c,n)=>`<div class="card"><b>${f.title[n]}</b><p>${f.lines[n][0]}</p><p>“${f.lines[n][1]}”</p><p>你选了「${f.lines[n][2+c]}」</p><p>“${f.replies[n*2+c]}”</p></div>`).join('')}`,'team')
 },
 staff(k){
 dialog('安排到'+places[k][0],note('同一时间每人只照看一家店。未入伙的朋友可以在「伙计」里认识。')+folks.map((f,i)=>{
 let m=s.members[i],prev=job(s,i)
 return !m.stage?'':`<div class="card row">${avatar(i)}<div class="grow"><b>${f.name}</b> ${tag(role(m))}<p>${prev<0?'歇息中':places[prev][0]} · ${best(i,k)?'擅长这家店':'可以跟做'}</p></div>${prev===k?button('在这里','person:'+i):goBtn('安排','ask:'+i+':'+k)}</div>`
 }).join('')+acts(button('去见伙计','team')),k?'shop:'+k:'tea')
 },
 ask(i){
 let k=tmp.to,j=job(s,i),other=s.stores[k]?.staff??-1,dest=k<0?'回院歇息':'去'+places[k][0]
 dialog('确认分工',`<div class="talk">${face(i)}<div><h3>${folks[i].name}${dest}</h3><p>${other>=0?folks[other].name+(j>=0?'换到'+places[j][0]:'回院歇息')+'。':j>=0?'原来的店由你照料。':'这家店就有人帮忙了。'}</p>${k>=0&&best(i,k)?tag('拿手活，每单多收 '+(s.members[i].stage===3?5:3)+' 文',true):''}</div></div>${note('保留两人的学艺进度。换岗后相关店铺先停下自动接客和补货，未结的自动单不计钱。做过这家店的掌柜可以直接重新交班。')}${acts(goBtn('确认安排','move:'+i),button('取消','person:'+i))}`,'team')
 },
 story(i){
 let n=nextStory(s,i);if(n<0){go('team');return}
 let f=folks[i],l=n===0?firstMemory(i,f.lines[0]):f.lines[n]
 dialog(f.title[n],`<p class="desc">${l[0]}</p><div class="talk">${face(i)}<div><h3 style="color:${f.color}">${f.name}</h3><div class="speech">“${l[1]}”</div></div></div>${acts(goBtn(l[2],'reply:'+i+':0'),button(l[3],'reply:'+i+':1'))}<p class="muted">${['选一句回应，请人入伙。','谈过心事，便能独立帮忙做单。','交钥匙后可以安排自动看店。'][n]}</p>`,'team')
 },
 reply(i){
 let f=folks[i],m=s.members[i],j=job(s,i)
 dialog(['','新伙计入院','一起做事','掌柜上任'][m.stage],`<div class="talk">${face(i)}<div><h3>${f.name} · ${role(m)}</h3><div class="speech">“${f.replies[(m.stage-1)*2+m.history.at(-1)]}”</div></div></div>${note(progress(i))}${nextChapterLink()}${acts(goBtn('安排去处','person:'+i),j>=0?sideWork(j):'',j>=0&&canAuto(s,j)?button('交给掌柜','auto:'+j):'',j>=0?button('再带一单','order:'+j):'',button('回小院','home'))}`)
 },
 ledger(){
 dialog('收支账簿',`<div class="row">${icon(6)}<div><h3>钱匣 · ${s.coins} 文</h3><p>共收 ${s.moneyIn} 文，已花 ${s.moneyIn-s.coins} 文</p></div></div><p>各店结余按营业收入减采买算，不含营造和开店钱。院里的用料也记在对应店里。</p>${s.stores.map((p,k)=>p.open||p.bin?.spent?`<div class="log"><span>${places[k][0]}</span><small>收 ${p.net} · 采买 ${p.bin?.spent||0}</small><b>${p.net-(p.bin?.spent||0)} 文</b></div>`:'').join('')}<h4>最近的流水</h4>${s.ledger.map(x=>`<div class="log"><small>${x.seat}席</small>${esc(x.text)}<b class="${x.money<0?'warn':'ok'}">${x.money?(x.money>0?'+':'')+x.money+' 文':'·'}</b></div>`).join('')||'还没开张，第一桌正在等茶。'}${acts(button('去接客','tea'),button('看看伙计','team'))}`)
 },
 settings(){
 dialog('小院手记 · 设置',`<div class="card"><h3 style="user-select:text;color:#99451f">玩家 QQ 群　1126911018</h3><p>群里有游戏攻略和存档分享。我是游戏作者，会在群里答疑，也负责更新游戏。</p>${button('复制群号','copy','mini')}</div>
 <h4>当前版本 v${VERSION}</h4>${acts(button('更新日志','changes'),button('玩法说明','help'),goBtn('新手教程','practice'),goBtn('师友传习','classes'),button(s.options.motion?'减少动态':'恢复动态','motion'),button(s.options.sound?'关闭环境声和操作声':'开启环境声和操作声','sound'))}
 <p class="muted">想再跟阿禾学一遍？点「新手教程」。学过的闲趣、开铺和交班，在「师友传习」里练习。练习不改存档。</p>
 <h4>${saving?'本机存档':'当前只能临时保存，请导出备份'}</h4><p>关页后生意暂停。更换浏览器、移动离线文件或更新版本前，请先导出备份。</p>
 ${acts(goBtn('导出存档','export'),button('导入存档','import'))}<hr style="margin:22px 0 15px;border:1px solid #deb678">${button('清空存档','clear','red')}`)
 },
 clear(){
 dialog('要清空这座小院吗？',`<p>${saving?'这会删除当前浏览器在此处保存的':'这会清空当前页面里的'}《闲来小院》全部进度，包括钱匣、店铺、伙计、作品和设置。已导出的备份和其他游戏会保留。清空不能撤销，有备份才能导回。</p>${acts(goBtn('取消','settings'),button('先导出备份','export'),button('确认清空','reset','red'))}`,'settings')
 },
 load(){
 dialog('覆盖当前存档？',`<p>将导入接待过 ${deferred.seats} 席、还有 ${deferred.coins} 文的存档。当前小院的进度和设置会被替换，未导出的内容无法恢复。</p>${acts(goBtn('取消','settings'),button('先导出备份','export'),button('覆盖当前存档','replace','red'))}`,'settings')
 },
 changes(){
 dialog('更新日志',`<h3>v${VERSION} · 2026 年 12 月 29 日</h3><p>先买米，再开火。七家店有了各自的库房，三十种常备货都要买料、动手做。每批一到三份，收好才扣料。饭铺把饭做好再接客，盛饭配小料就能端上桌。</p><p>找伙计代工，逐样点「托做」。用现成的料不花钱。想让他去买料，给三十文额度，买多少花多少。账簿能查各店的采买和结余。</p><p>添了进货制作和采买额度两堂课。院里做菜、酿酒、剪花和卖画也有花销。若断了茶又没钱，可以自己上山采青叶。旧档留着原来的货和钱，伙计不会擅自花钱。改进 PTY-012。</p><h3>v0.10.0 · 2026 年 12 月 29 日</h3><p>今日菜牌。七家店都能自己挂牌、撤牌和补货。客人挑有货的点，一回只卖一份。茶摊的熟客来取预订，单独结账。店里能看最近三单。</p><p>伙计谈过心、在这家做过一单，就能替你备常备货。自制酒菜和花枝得先准许代补，手里有才补。原作只由你送。阿禾添了两堂传习。</p><p>新增十七组像素动画。改进 PTY-011，修正小屏横放时竿铺引导挡住操作区的问题。旧档保留店里的货，每款常备茶先备六份，街铺常备货各三份。</p><h3>v0.9.0 · 2026 年 12 月 29 日</h3><p>鱼篓和花篮。提竿后自己选放生或带回。鱼在抄网里等你。学会煮饭，到鱼篓挑一尾，让老陆带你下锅。淋油和调酱各添一种做法。窗下的花能剪一枝，过两席再开。</p><p>饭菜、花、字画和酒能送到各自的铺里。下一单卖一件，掌柜也能代卖。没开店时，鱼菜可以先在茶摊试味、挂牌。钓点给竿铺招客，下完棋留张棋谱，云手和琴声也能招来茶客。</p><p>改进 PTY-010。新增烹鱼和剪花两堂传习。旧档放生数保留，鱼篓从空篓开始。</p><h3>v0.8.0 · 2026 年 12 月 29 日</h3><p>一池春水。按住水面挑落点，松手抛竿。红尖儿刚动，先别提。等它沉下去，再点水面。近处和远处能遇见不同的鱼，错过一回，饵还在。</p><p>去石坪跟着练云手，想看清哪一步就停在哪儿。窗边的花会发芽、打苞，浇水随意。琴有七根弦，手指可以从弦上扫过去。</p><p>泡茶、掌勺、落子、写画、题诗、盖印、扎花和调酒都添了细节。修复远抛时水纹偏离浮漂的问题 PTY-009。在设置里能减少动态。旧存档可接着玩。</p><h3>v0.7.0 · 2026 年 12 月 29 日</h3><p>“老样子。”八位街坊各有三段闲话，初次见面、再来喝茶、听完托付的下文，慢慢聊熟。六间街铺的老客也会再来，讲讲上回的事。</p><p>点「翻街坊簿」看眼前这位客人亲口认过的做法和最近三笔。合上还能接着斟茶、翻锅。没做对、替人捎带、临时换口味都不会改掉老样子。点「街坊簿 → 街铺旧单」按店查。</p><p>改进 PTY-008，修复 PTY-005。旧档保留原来的茶名和赏钱，没记过的浓淡和分量，下回亲手招待再记。</p><h3>v0.6.0 · 2026 年 12 月 29 日</h3><p>街坊来喝茶。第一桌跟阿禾学，往后自己选茶、浸茶、斟茶。茶罐先摆四种，满五席和七席各添两种。听不准可以多问一句，口味不合也有底钱。</p><p>亲手招待八位街坊，翻开茶摊的「街坊簿」，去街上帮他们办事，再约回来听下文。两个人的事都办妥了，试试请他们拼桌，一壶分两盏。照常接单和掌柜代办会把故事留给你。</p><p>六间街铺能配竿调漂、解残局、配菜掌勺、给花笺落印、扎花束、调酒。改进 PTY-007，修复触屏翻拌后点上菜偶尔没反应的问题 PTY-005。旧档可以接着玩。</p><h3>v0.5.0 · 2026 年 12 月 29 日</h3><p>主线「赶集船回来了」。回乡替外婆搬张凳子，开起老茶摊。和四位伙计修石阶、开六间铺子，想法子把镇上的赶集船请回来。</p><p>点左上角「主线」找下一件事，或翻看往事。新开的铺子要先听街坊的托付，读到相应的章节并请伙计入院。已开的店照常营业，结局后还能接着玩。</p><p>改进 PTY-006。沿用格式 1，兼容 v0.1.0 至 v0.4.0。旧档的茶席、街铺订单和掌柜都算数。</p><h3>v0.4.0 · 2026 年 12 月 24 日</h3><p>小满在渡口教您看漂，兰芷陪您落笔，老陆守着锅，阿禾给您留杯茶。16 项闲趣、6 间街铺、开院小聚和掌柜接班都有引导。您在故事里说过的话，师傅还记得。</p><p>亲自接客时可以稍后再学。掌柜解锁的闲趣会等您点开。想重练，去「闲趣」或设置找「师友传习」。练习不改原档。</p><p>改进 PTY-004、PTY-005。小屏对话让开操作区，翻锅后点「留一份」更稳。沿用格式 1，兼容 v0.1.0 至 v0.3.0，旧档已会的玩法不补弹。</p><h3>v0.3.0 · 2026 年 12 月 24 日</h3><p>阿禾来帮忙开张了。她会指给您看该点哪里、把茶叶拖到哪里，还会在茶水到金线时提醒您松手。收了十六文，留她帮忙，选茶棚或木台，再去「闲趣」给自己泡一盏。</p><p>改进 PTY-003。新档自动引导，随时能跳过，已经做完的事照算。老档从设置进「新手教程」练习，练习不改原档。沿用存档格式 1，兼容 v0.1.0 和 v0.2.0。</p><h3>v0.2.0 · 2026 年 12 月 24 日</h3><p>把茶叶拖进壶口，挪动茶壶给客人斟茶。六种茶单轮流来。第一桌照收 16 文，往后分量合适，客人多付 2 文。自己喝茶时，水添得少，嫩叶茶就浓。</p><p>到灶边饭铺拖动铲子翻炒。六处都拌匀，多收 2 文。自家灶房选好做法后也能亲手翻拌。打开喇叭，可以听见倒茶和热锅的声音。</p><p>改进 PTY-002。茶摊和饭铺仍能照常做一单，也可以交给掌柜。沿用存档格式 1，旧进度可接着玩。退出操作台不保留手上没做完的茶和菜。</p><h3>v0.1.0 · 2026 年 12 月 24 日</h3><p>青溪渡开张。接待茶客、修整小院，在四段相遇里结识阿禾、小满、兰芷和老陆。带他们学做生意，交钥匙、换店，亲自接单或让掌柜自动看店。</p><p>六间街铺随故事陆续开放。闲时可钓鱼、打太极、品茶、下棋、种花、写画和做饭酿酒。熟客会为喜欢的菜和字画付钱。</p><p>修复 PTY-001，其他标签页已更新进度时，旧页面不会在退出时把新存档覆盖。</p><p>首版存档格式 1。网页版、离线版可用导出的 JSON 文件互相接续。</p>`,'settings')
 }
})


function sprite(row){return `<i class="goodsSprite" aria-hidden="true" style="--track:${row*20}%"></i>`}
function cargoCard(icon,title,copy,buttons=''){
 return `<div class="cargo"><div class="row">${icon}<div class="grow"><h3>${title}</h3><span>${copy}</span></div></div>${buttons}</div>`
}
const shopWords=['茶摊','竿铺','棋铺','饭铺','笺画铺','花铺','酒坊']
function shelfButtons(k,i,n,listed){
 if(!k||!s.stores[k].open)return ''
 const wrap=k===4&&!s.paintings[i].wrapped?' · 裱画 2 文':''
 if(view==='rack')return (n?button('送一份'+wrap,'sendStock:'+k+':'+i,'mini go'):'')+(listed?button('取回','recall:'+k+':'+i,'mini'):'')
 const unit=k===5?'一枝':k===6?'一壶':k===4?'原作':'一份'
 return (n?goBtn('送'+unit+'去'+shopWords[k]+wrap,'sendStock:'+k+':'+i):'')+
  (listed?button('从'+shopWords[k]+'取回'+unit,'recall:'+k+':'+i):'')
}

const rackTitles=['茶单','竿架','棋谱架','菜牌','画架','花架','酒牌']
function pixel(row){return `<i aria-hidden="true" class="shopPixel" style="--track:${row*6.25}%"></i>`}
function portraitOf(x,k){
 if(x.pic)return `<img class="miniart" src="${x.pic}" alt="待售原作">`
 if(x.recipe===0)return pixel(16)
 if(k===3&&x.basic)return pixel(12+x.i)
 if(x.icon||x.recipe!=null)return sprite(x.icon||1)
 return pixel(x.pickup?k||3:k)
}
function guestsWaiting(k){
 return market.leads.map(([shop,text,fee],i)=>shop===k&&s.harvest?.leads[i]?['晨练师傅留了座','听琴的茶客留了座','有人打听钓点','有人想借棋谱'][i]+'，下一单多收 '+fee+' 文。':'').join('')
}
function stockBrief(rows){
 const selling=rows.filter(menu.available),gone=rows.filter(x=>x.on&&!x.count&&(x.basic||x.allow||!x.left&&!x.pic&&x.key[0]!=='f')).length
 return (selling.length?selling.length+' 样在卖':'暂时没货可卖')+(gone?' · '+gone+' 样售罄':'')
}
function shopShelf(k){
 const p=s.stores[k],ready=!k&&menu.pickup(s),extra=guestsWaiting(k)
 return `<button type="button" class="rackLink" data-do="rack:${k}">${pixel(k)}<span><b>${rackTitles[k]}与备货</b><small>${stockBrief(menu.list(s,k))}${p.supply?.assist?' · 有人补货':''}</small></span><strong>›</strong></button>`+
 (ready?`<p class="tradeNote">${ready.who}来取${esc(ready.name)}，这一席只收这份的钱。想先沏茶，可以摆散座。</p>`:extra?`<p class="tradeNote">${extra}</p>`:'')+
 (k===1&&skill(s,2)?button('去木台试竿','fish','mini'):k===2&&skill(s,1)?button('去树下留棋谱','chess','mini'):'')
}
function shiftButton(k){
 const p=s.stores[k]
 return menu.ready(s,k)?button(p.supply?.assist?'停下代工':'让'+folks[p.staff].name+'代工','assist:'+k,p.supply?.assist?'onDuty':''):''
}
function receipts(k){
 const h=s.stores[k].supply?.history
 return h?.length?`<div class="ordersLog"><b>近三单</b>${h.map(x=>`<span>${esc(x.who)} · ${esc(x.name)}</span>`).join('')}</div>`:''
}
function rackCard(x,k){
 const b=x.basic,qty=x.count,ready=menu.ready(s,k),price=b?startPrice(s,k):x.price+expBonus(s,k)
 const state=!x.on?'已撤下':qty?'在售':!b&&x.left&&!x.allow?'待上架':'售罄'
 const choices=!b&&!qty&&!x.left?button(k===5?'去种花':k===6?'去酿酒':x.recipe!=null?'去鱼篓':'去灶房',k===5?'flower':k===6?'wine':x.recipe!=null?'creel':'cook:5','mini'):b?button(qty===9?'已备足':workshop.actions[k]+'备货','prep:'+k+':'+x.i,'mini go',qty>=9):shelfButtons(k,x.i,x.left,qty)
 const toggler=x.pic?'':button(x.on?'撤牌':'挂牌',(b?'baseOff:':'itemOff:')+k+':'+x.i,x.on?'mini':'go mini')
 const help=x.pic||!ready?'':button(b?(x.allow?'取消托做':'托做'):x.allow?'取消代补':'准许代补',(b?'trust:':'allow:')+k+':'+x.i,x.allow?'onDuty mini':'mini')
 return `<article class="stockCard ${!x.on?'off':!qty?'empty':''}" data-sku="${x.key}">
 <header>${b&&k!==3?`<i class="labelDot" style="--ink:${!k?blends[x.i][3]:['#9f4128','#48836c','#5d6487','#b17828','#9e5160'][x.i]}">${x.name[0]}</i>`:portraitOf(x,k)}
 <div><h3>${esc(x.name)}</h3><small>${price} 文${b?'起 · 料 '+workshop.catalog[k][1][x.i].length+' 文':''}${!b?' · 手里 '+x.left:''}</small></div>
 <span>${state}<strong>${qty}</strong></span></header>
 ${x.hold&&x.allow?'<small>等茶摊的试味或预订结束再补。</small>':''}
 <footer>${choices}${toggler}${help}</footer></article>`
}
function fillRack(k){
 const p=s.stores[k],r=menu.ready(s,k),on=p.supply?.assist
 const rows=menu.list(s,k),basics=rows.filter(x=>x.basic),made=rows.filter(x=>!x.basic&&(k!==5||x.count||x.left||x.allow||!x.on))
 const offered=basics.some(x=>x.on),ok=rows.some(menu.available)||(!k&&menu.pickup(s))
 const action=s.paused?goBtn('全院开张','pause'):goBtn(p.auto?'接手这一单':'亲自接一单','order:'+k,!ok)
 const top=`<div class="rackTop">${pixel(!ok?9:k)}<div><b>${stockBrief(rows)}</b><p>先备货，挂了牌才卖。撤牌留货。</p></div>${action}</div>`
 const helper=staffSupply(k)
 const personal=k<3?'':`<h4>小院出品</h4><p class="trayHint">${k===4?'头回卖这张画花 2 文装裱，取回再挂不重收。':'送来才能卖。开代工并准许代补，卖光后伙计从你手里拿一份。'}</p>`+
  (made.length?`<div class="stockGrid">${made.map(x=>rackCard(x,k)).join('')}</div>`:'')+
  acts(shelfExtras(k),k===3||k===6?button('小菜牌','goods'):'')
 const stock=`<div class="stockTitle"><h4>常备货</h4>${button(offered?'撤下全部常备货':'常备货全部挂牌','batch:'+k,'mini')}</div>
 <p class="trayHint">先买料，再动手做。每样最多放九份。${!k&&s.seats<7?'满五席、七席各添两罐。':''}</p>
 <div class="stockGrid">${basics.map(x=>rackCard(x,k)).join('')}</div>`
 const jump=made.length>2?'<div class="stockJump"><span>翻到</span>'+button('常备货','jumpStock:1','mini')+button('小院出品','jumpStock:0','mini')+'</div>':''
 dialog(shopWords[k]+' · '+rackTitles[k],top+jump+helper+storeroom(k)+personal+stock+receipts(k),k?'shop:'+k:'tea',true)
}
function deskStock(action,k,i){
 const p=s.stores[k]
 if(!p?.open)return
 if(action==='assist'){
  if(!menu.shift(s,k))return
  sync();alertMsg(p.supply.assist?'代工开了。没给采买额度，伙计就只用现有的料。':'代工已停，余下的采买额度也收回了。')
  return
 }
 if(view!=='rack'||arg!==k)return
 if(action==='batch'){
  const rows=menu.list(s,k).filter(x=>x.basic),off=rows.some(x=>x.on)
  for(const x of rows)if(x.on===off)menu.alter(s,k,x.key,'off')
 }else{
  const key=(action==='baseOff'||action==='trust'?'b':k===5?'f':'d')+i
  if(!menu.alter(s,k,key,action.endsWith('Off')?'off':'allow'))return
 }
 workshop.reset(s,k)
 touchSound('stone')
 sync()
 if(action==='trust'&&!p.supply?.assist)alertMsg('记下了。点上面的「代工」，伙计才动手。')
}
function basketCount(){return s.harvest?.fish.reduce((a,b)=>a+b,0)||0}
function kitchenLink(){
 if(!has(s,4))return button('先修灶房','build')
 if(!skill(s,5))return button('挂早市茶，接一席学煮饭','sign:4')
 return button('去灶房做饭','cook:5')
}
function shelfExtras(k){
 if(k===5)return skill(s,4)?button('去窗边种花','flower'):button('去看看花圃','build')
 if(k===3)return (skill(s,2)?button('鱼篓 · '+basketCount()+' 尾','creel'):'')+kitchenLink()
 if(k===6)return skill(s,12)?button('去封坛','wine'):button('挂早市茶学酿酒','tea')
 return button('去画匣看看','gallery')
}
Object.assign(panels,{
 creel(){
  const h=s.harvest,n=basketCount(),ok=skill(s,5)
  let body=cargoCard(sprite(0),'鱼篓里有 '+n+' 尾鱼',ok?'装盘用一尾鱼和 1 文调料。做好的菜在小菜牌上。':'鱼养在水里，等学会煮饭再下锅。')
  if(h?.net>=0)body+=note('还有一尾'+market.fish[h.net]+'在抄网里。回木台选放生或带回。')
  for(let i=0;i<5;i++)if(h?.fish[i])body+=`<div class="card"><h3>${market.fish[i]} × ${h.fish[i]}</h3>`+
   (ok?acts(...market.recipe.map((_,r)=>market.canCook(s,i,r)?button(market.dishName(i,r)+' · '+market.prices[r]+' 文','recipeFish:'+i+':'+r,r?'':'go'):'')):'')+'</div>'
  if(ok&&n&&(!skill(s,8)||!skill(s,10)))body+='<p>在灶房学会淋油、调酱，还能做葱油鱼和酱烧鱼。</p>'
  dialog('木台 · 鱼篓',body+acts(button(h?.net>=0?'回抄网看看':'去钓鱼','fish'),!ok?kitchenLink():'',button('小菜牌','goods'),s.stores[3].open?button('饭铺菜牌','rack:3'):''),'arts')
 },
 fishPrep(k){
  const r=tmp.fishRecipe
  if(!market.canCook(s,k,r))return go('creel')
  const m=stirRound(market.dishName(k,r),true,false)
  m.fishKind=k;m.recipe=r
  openTable(m,'creel')
 },
 rack(k){
  if(!s.stores[k])return go('arts')
  if(s.stores[k].open){fillRack(k);showShift(k);return}
  dialog(shopWords[k]+' · '+rackTitles[k],cargoCard(pixel(k),'还没开张',k===5?'剪下的花留在花篮里，开了花铺再送来也行。':'东西先放在小院，开张后挑喜欢的挂牌。')+acts(goBtn('看看开店条件','shop:'+k),k>=3?shelfExtras(k):''),'arts')
 }
})
function marketClick(action,i,j){
 switch(action){
 case 'keepFish':case 'letGo':return chooseFish(action==='keepFish')
 case 'recipeFish':
  if(view!=='creel'||!market.canCook(s,i,j))return
  tmp.fishRecipe=j
  return go('fishPrep',i)
 case 'cutStem':
  if(view!=='flower'||!s.garden||s.seats<s.garden.seat+2||!payForGoods(5,'剪花 · 包花纸',1)||!market.cut(s))return
  touchSound('stone');change('rack',5)
  return
 case 'keepBloom':
  if(!lesson){$('cutBox').hidden=true;return alertMsg('花留在窗边了。下回来还能剪。')}
  lesson.watch=true;guideSync()
  return
 case 'sendStock':case 'recall':{
  const put=action==='sendStock'
  if(put&&i===4&&!frameForSale(j))return
  if(!market.stock(s,i,j,put))return
  if(put){
   const key=(i===5?'f':'d')+j
   if(i!==4&&s.stores[i].supply?.off.includes(key))menu.alter(s,i,key,'off')
   touchSound('stone')
   if(view==='rack')sync();else change('rack',i)
   alertMsg('已在'+shopWords[i]+'挂牌，等客人来挑。')
  }
  else {sync();alertMsg('取回来了。')}
  return
 }
 }
}

function outOfStock(k,special=false){
 const text=special?'约好的那样今天没摆出来。看看牌子，补好货再去街坊簿请人吧。':'客人看了一圈，架上没东西点。进货做一批，或把撤下的牌子挂回来。'
 dialog(places[k][0],cargoCard(pixel(9),'歇一歇，理理货',text,acts(goBtn('去'+rackTitles[k]+'备货','rack:'+k))),k?'shop:'+k:'tea')
}
function requestLine(x,k){
 if(x.pickup)return '上回尝的那份还有吧？给我包一份，今儿就不坐下喝茶了。'
 if(k===3&&x.recipe!=null)return ['这汤给我盛满点儿，我带了个大碗。','葱花一浇热油，隔着窗户都闻得着。就要这盘！','这酱汁别倒，留着我拌饭。'][x.recipe]
 return k===3?['我扛了一早上米袋子。快，先给我垫垫肚子。','牙松了，今儿就想吃口软和的。','我就歇这一会儿，劳驾替我包好。','回去得走一段山路，我拿块布把它裹上。','这味儿够足。筷子借我一双，我就在这儿吃。'][x.row]:
  k===4?'窗边一直空着呢。这张我看了好几回，劳驾卷松些，我带走。':
  k===5?['摘一枝就好，我回家插在小瓶里。','她把花别在头发上准好看。劳驾帮我挑一枝。','糕篮上插一枝，过桥就能认出我来。','我把攒的铜钱都带来了。买一枝送给娘！','这颜色配我那块布正合适。就这枝吧。'][x.row]:
  x.name.includes('桂')?'这壶隔着封纸都闻得着桂花香，给我留着。':'给我一壶米酒。晚上弄碟花生，跟街坊分着喝。'
}
function handOver(k,x){
 ticket={k,id:-1,who:x.who,plan:x}
 const label=k===5?'包花':k===6?'递酒':k===4?'卷画':'递给客人'
 dialog(places[k][0],`<section id="bench" class="pickup"><div class="walkIn">${pixel(k)}<div><b>${x.who}</b><div class="words">“${requestLine(x,k)}”</div></div></div>
 <div class="passBar"><div>${portraitOf(x,k)}<h3>${esc(x.name)}</h3><p>${x.pickup?'预订':'现货'} ${x.count} 份</p></div>
 <b aria-hidden="true">› › ›</b><span>${pixel(10)}<strong>${x.price+expBonus(s,k)} 文</strong></span></div>
 ${acts(goBtn(label+' · 收钱','finish:'+k+':0'),button('先放回去','rack:'+k))}</section>`,k?'shop:'+k:'tea')
}
function saleCopy(sale,k){
 const left=sale.count?'还剩 '+sale.count+' 份':k===4&&!sale.basic?'原作已售，画册还在。':'已售罄'
 return `<div class="paid">${sprite(5)}<div><b>${esc(sale.name)}</b><p>${left}</p></div>${sale.pickup?button('小菜牌','goods','mini'):button('去'+rackTitles[k]+'备货','rack:'+k,'mini')}</div>`
}
function rememberVisitor(i){
 if(!market.lead(s,i))return
 save()
 alertMsg(['晨练师傅约了茶，下一席多收 5 文。','有人听琴留了座，下一席多收 5 文。','','老先生借去一张棋谱，棋铺下一单多收 8 文。'][i])
}

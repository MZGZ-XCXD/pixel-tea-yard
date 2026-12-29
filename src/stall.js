
function sprite(row){return `<i class="goodsSprite" aria-hidden="true" style="--track:${row*20}%"></i>`}
function cargoCard(icon,title,copy,buttons=''){
 return `<div class="cargo"><div class="row">${icon}<div class="grow"><h3>${title}</h3><span>${copy}</span></div></div>${buttons}</div>`
}
const shopWords=['茶摊','竿铺','棋铺','饭铺','笺画铺','花铺','酒坊']
function shelfButtons(k,i,n,listed){
 if(!s.stores[k].open)return ''
 const unit=k===5?'一枝':k===6?'一壶':k===4?'原作':'一份'
 return (n?goBtn('送'+unit+'去'+shopWords[k],'sendStock:'+k+':'+i):'')+
  (listed?button('从'+shopWords[k]+'取回'+unit,'recall:'+k+':'+i):'')
}
function saleHint(k){
 const sale=market.next(s,k)
 return sale?'下一单先卖'+esc(sale.name)+'，另收 '+sale.price+' 文。':''
}
function guestsWaiting(k){
 return market.leads.map(([shop,text,fee],i)=>shop===k&&s.harvest?.leads[i]?['晨练师傅留了座','听琴的茶客留了座','有人打听钓点','有人想借棋谱'][i]+'，下一单多收 '+fee+' 文。':'').join('')
}
function shopShelf(k){
 const extra=guestsWaiting(k)+saleHint(k)
 return (extra?`<p class="tradeNote">${extra}</p>`:'')+(
  k>=3?button(['','','','饭铺菜牌','铺里挂画','花架','酒架'][k]+' ›','rack:'+k,'mini'):
  k===1&&skill(s,2)?button('去木台试竿','fish','mini'):
  k===2&&skill(s,1)?button('去树下留棋谱','chess','mini'):'')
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
  let body=cargoCard(sprite(0),'鱼篓里有 '+n+' 尾鱼',ok?'装盘才用掉一尾。做好的菜在小菜牌上。':'鱼养在水里，等学会煮饭再下锅。')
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
  if(k<3||k>6)return go('arts')
  const open=s.stores[k].open,rows=[]
  if(k===5)market.flowers.forEach((name,i)=>{
   const n=s.harvest?.cut[i]||0,v=s.harvest?.shop[i]||0
   if(n+v)rows.push(cargoCard(sprite(i+2),name+' · 9 文一枝','手里 '+n+' 枝 · 花架上 '+v+' 枝',acts(shelfButtons(k,i,n,v))))
  })
  else if(k===4)s.paintings.forEach((a,i)=>{
   if(!a.sold)rows.push(cargoCard(`<img class="miniart" src="${a.pic}">`,'《'+esc(a.name)+'》 · 24 文',a.listed?'原作已送到店里，卖完只留画册。':a.hung?'送去铺里会从院子摘下。':'原作在画匣。',acts(shelfButtons(k,i,!a.listed,a.listed))))
  })
  else s.dishes.forEach((d,i)=>{
   if(market.atShop(d)!==k||!d.num&&!d.stock)return
   rows.push(cargoCard(d.recipe!=null?sprite(1):icon(k===3?8:1),esc(d.name)+' · '+d.price+' 文','手里 '+d.num+' · 店里 '+(d.stock||0)+' · 卖过 '+d.sold,acts(shelfButtons(k,i,d.num,d.stock))))
  })
  const action=!open?goBtn('看看开店条件','shop:'+k):s.paused?goBtn('全院开张','pause'):s.stores[k].auto?button('掌柜正在卖 · 回店看看','shop:'+k):goBtn('亲自接一单','order:'+k)
  dialog(shopWords[k]+' · 小院出品',note(open?(saleHint(k)||'把想卖的送来吧。')+'每单能多卖一件，掌柜当班也会卖。没卖掉的随时能取回。':'这家铺子还没开。'+(k===3||k===6?'先在小菜牌请熟客尝，挂牌卖出。':'手里的东西可以先留着。'))+
   acts(action,shelfExtras(k),k===3||k===6?button('小菜牌','goods'):'')+(rows.join('')||'<p>架子还空着。'+['','','','到灶房做份菜，或从鱼篓里挑条鱼。','写字、画画、题诗，落款后就能拿来。','花开后，去窗下剪一枝。','开坛后留下待售的酒。'][k]+'</p>'),'arts')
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
  if(view!=='flower'||!market.cut(s))return
  touchSound('stone');change('rack',5)
  return
 case 'keepBloom':
  if(!lesson){$('cutBox').hidden=true;return alertMsg('花留在窗边了。下回来还能剪。')}
  lesson.watch=true;guideSync()
  return
 case 'sendStock':case 'recall':{
  const put=action==='sendStock'
  if(!market.stock(s,i,j,put))return
  if(put){touchSound('stone');change('rack',i);alertMsg('已送到'+shopWords[i]+'，等下一笔生意。')}
  else {sync();alertMsg('取回来了。')}
  return
 }
 }
}
function buyer(k,sale){
 return k===4?'过桥的书生':k===5?'挑花担的姑娘':k===6?'卖花生的老伯':sale.icon===1?'来取鱼的船工':'等船的客人'
}
function sideOrder(k){
 const sale=market.next(s,k)
 if(!sale)return ''
 return '<div class="sideOrder">另有'+buyer(k,sale)+'要买'+esc(sale.name)+'，结账另收 '+sale.price+' 文。</div>'
}
function saleCopy(sale,k){
 const line=k===5?'“剪下的这枝我拿走了。窗台那盆，替我留个种吧。”':k===4?'“劳驾，卷松些。我过了桥就把它挂起来。”':k===6?'“今儿收摊早，带壶酒回去配我那碟花生。”':sale.icon===1?sale.name.endsWith('汤')?'“我娘就爱拿这汤泡饭。麻烦盖严实点，别洒了。”':sale.name.startsWith('葱油')?'“听见热油呲啦一响，我筷子都备好了。”':'“这酱汁可别倒了，给我浇在饭上！”':'“再包一份吧，回程船上还有个人没吃。”'
 return cargoCard(sprite(sale.icon),esc(sale.name)+' · 另收 '+sale.price+' 文',buyer(k,sale)+'说，'+line)
}
function rememberVisitor(i){
 if(!market.lead(s,i))return
 save()
 alertMsg(['晨练师傅约了茶，下一席多收 5 文。','有人听琴留了座，下一席多收 5 文。','','老先生借去一张棋谱，棋铺下一单多收 8 文。'][i])
}

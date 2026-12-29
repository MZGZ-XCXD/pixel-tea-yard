
// A catch stays in the landing net until the player chooses. Old saves only count releases.
const market=(()=>{
 const fish=['小鲫鱼','鳑鲏','红鲤','翘嘴鲌','青鱼'], flowers=['桃花','葵花','郁金香']
 const recipe=['姜丝','葱油','酱烧'],need=[5,8,10],prices=[12,14,16]
 const leads=[
  [0,'晨练的客人添了壶茶',5],[0,'听琴的客人续了茶',5],
  [1,'客人照着钓点租了竿',4],[2,'棋友借了棋谱打谱',8]]
 function bag(s){
  return s.harvest??={net:-1,kept:0,fish:[0,0,0,0,0],cut:[0,0,0],shop:[0,0,0],leads:[0,0,0,0]}
 }
 function lead(s,i){
  if(bag(s).leads[i])return false
  s.harvest.leads[i]=1;return true
 }
 function land(s,k){
  if(!fish[k]||bag(s).net>=0)return false
  s.harvest.net=k
  return true
 }
 function decide(s,keep){
  const h=bag(s),k=h.net
  if(k<0)return false
  if(keep){h.kept++;h.fish[k]++}else s.fish++
  h.net=-1
  lead(s,2)
  return true
 }
 function cut(s){
  const g=s.garden
  if(!g||s.seats<g.seat+2)return false
  bag(s).cut[g.type]++
  g.seat=s.seats
  return true
 }
 function dishName(k,r){return recipe[r]+fish[k]+(r===0?'汤':'')}
 function canCook(s,k,r){
  return !!s.harvest?.fish[k]&&!!recipe[r]&&s.known.includes(5)&&s.known.includes(need[r])
 }
 function cook(s,k,r){
  if(!canCook(s,k,r))return -1
  const name=dishName(k,r)
  let i=s.dishes.findIndex(d=>d.name===name&&d.recipe===r)
  if(i<0)i=s.dishes.push({name,recipe:r,sign:4,on:false,tasted:false,trial:false,num:0,price:prices[r],sold:0,drink:false,tea:false})-1
  s.harvest.fish[k]--;s.dishes[i].num++
  return i
 }
 function atShop(d){return d.tea?0:d.drink?6:3}
 // A unit moves physically to the shelf. It cannot also be sold at the courtyard.
 function stock(s,k,i,put){
  if(!s.stores[k]?.open)return false
  if(k===5){
   const h=bag(s),a=put?h.cut:h.shop,b=put?h.shop:h.cut
   if(!a[i])return false
   a[i]--;b[i]++
  }else if(k===4){
   const a=s.paintings[i]
   if(!a||a.sold||!!a.listed===put)return false
   a.listed=put
   if(put)a.hung=false
  }else{
   const d=s.dishes[i]
   if(!d||atShop(d)!==k||!k||!(put?d.num:d.stock))return false
   d.num+=put?-1:1
   d.stock=(d.stock||0)+(put?1:-1)
   if(!d.num)d.on=d.trial=false
  }
  return true
 }
 function next(s,k){
  if(k===5){
   const i=s.harvest?.shop.findIndex(n=>n>0)
   if(i>=0)return {i,name:flowers[i]+'一枝',price:9,icon:i+2}
  }else if(k===4){
   const i=s.paintings.findIndex(a=>a.listed&&!a.sold)
   if(i>=0)return {i,name:'《'+s.paintings[i].name+'》',price:24,icon:5}
  }else if(k===3||k===6){
   const i=s.dishes.findIndex(d=>d.stock&&atShop(d)===k)
   if(i>=0)return {i,name:s.dishes[i].name,price:s.dishes[i].price,icon:s.dishes[i].recipe!=null?1:5}
  }
  return null
 }
 function settle(s,k){
  let money=0,text=''
  const sale=next(s,k)
  if(sale){
   const i=sale.i
   if(k===5)s.harvest.shop[i]--
   if(k===4)Object.assign(s.paintings[i],{listed:false,sold:true,hung:false})
   if(k===3||k===6){
    const d=s.dishes[i];d.stock--;d.sold++
    if(k===3)s.shopSales++
    else s.soldDrink=true
   }
   money+=sale.price;text+=' · 卖出'+sale.name+' +'+sale.price+' 文'
  }
  leads.forEach(([shop,label,fee],i)=>{
   if(k!==shop||!s.harvest?.leads[i])return
   s.harvest.leads[i]=0
   money+=fee;text+=' · '+label+' +'+fee+' 文'
  })
  return {money,text,sale}
 }
 function validStock(s){
  const num=n=>Number.isSafeInteger(n)&&n>=0
  const vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(num)
  const h=s.harvest
  if(h!==undefined){
   if(!h||!Number.isInteger(h.net)||h.net< -1||h.net>=5||!num(h.kept)||!vec(h.fish,5)||h.fish.reduce((a,b)=>a+b,0)>h.kept||
    !vec(h.cut,3)||!vec(h.shop,3)||!vec(h.leads,4)||h.leads.some(x=>x>1)||(!s.stores[5].open&&h.shop.some(Boolean)))return false
  }
  if(s.paintings.some(a=>a.listed!==undefined&&(typeof a.listed!=='boolean'||a.listed&&(!s.stores[4].open||a.sold||a.hung))))return false
  return s.dishes.every(d=>{
   if(d.stock!==undefined&&(!num(d.stock)||d.stock&&(d.tea||!s.stores[atShop(d)].open)||!Number.isSafeInteger(d.num+d.stock)))return false
   if(d.recipe===undefined)return [4,6,10].includes(d.price)
   return num(d.recipe)&&prices[d.recipe]===d.price&&!d.tea&&!d.drink&&d.sign===4&&fish.some((_,i)=>d.name===dishName(i,d.recipe))
  })
 }
 return {fish,flowers,recipe,prices,leads,bag,lead,land,decide,cut,dishName,canCook,cook,atShop,stock,next,settle,validStock}
})()
if(typeof module!=='undefined')module.exports=market

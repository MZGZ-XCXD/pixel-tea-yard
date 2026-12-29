
const test=require('node:test'),eq=require('node:assert/strict')
const {fresh,valid,markLesson,serve,advance,startPrice,shopLock}=require('../src/world')
const market=require('../src/market')
const {riverFish}=require('../src/river')
const menu=require('../src/menu')
function onlyCrafts(s,k){for(const x of menu.list(s,k))if(x.basic)menu.alter(s,k,x.key,'off')}
function yard(){
 const s=fresh()
 s.seats=30;s.ferry=[0,0,0,0,0];s.built=[0,1,2,3,4,5];s.known=Array.from({length:16},(_,i)=>i)
 s.stores.forEach(v=>v.open=true)
 return s
}
test('旧档的放归数不换成鱼，抄网跨刷新只做一次决定',()=>{
 const s=yard();s.fish=7
 eq.ok(valid(s));eq.equal(s.harvest,undefined)
 eq.deepEqual(market.fish,riverFish.map(f=>f[0]))
 eq.ok(market.land(s,2));eq.equal(market.land(s,0),false)
 const t=JSON.parse(JSON.stringify(s))
 eq.ok(valid(t));eq.equal(t.harvest.net,2)
 eq.ok(market.decide(t,true));eq.equal(market.decide(t,true),false)
 eq.equal(t.harvest.fish[2],1);eq.equal(t.fish,7)
 market.land(t,0);eq.ok(market.decide(t,false));eq.equal(t.fish,8)
 eq.equal(t.harvest.kept,1);eq.equal(t.harvest.fish[0],0)
 eq.equal(serve(t,1).extra.money,4);eq.equal(serve(t,1).extra.money,0)
})
test('五种鱼各有三种做法，跟随煮饭、淋油、调酱逐项开放，装盘用一尾',()=>{
 for(let k=0;k<5;k++)for(let r=0;r<3;r++){
  const s=yard();s.known=[2]
  market.land(s,k);market.decide(s,true)
  eq.equal(market.cook(s,k,r),-1);s.known.push(5)
  if(r){eq.equal(market.cook(s,k,r),-1);s.known.push([5,8,10][r])}
  eq.ok(market.canCook(s,k,r));eq.equal(s.harvest.fish[k],1)
  eq.equal(market.cook(s,k,r),0);eq.equal(market.cook(s,k,r),-1)
  eq.equal(s.dishes[0].price,[12,14,16][r])
  eq.equal(s.harvest.fish[k],0);eq.ok(valid(s))
 }
})
test('饭铺开门前，茶摊先请客尝鱼再卖出，能满足开饭铺的条件',()=>{
 const s=yard();s.stores[3].open=false;s.sign=4
 Object.assign(s.members[3],{stage:1,history:[0]})
 market.land(s,1);market.decide(s,true);market.cook(s,1,0)
 eq.ok(!market.stock(s,3,0,true))
 eq.equal(shopLock(s,3),'卖出一份饭菜')
 const d=s.dishes[0];d.trial=true;serve(s,0)
 eq.ok(d.tasted);eq.equal(d.num,1)
 d.on=true
 eq.match(serve(s,0).note,/姜丝鳑鲏汤/)
 eq.equal(shopLock(s,3),'');eq.equal(s.shopSales,1);eq.ok(valid(s))
})
test('送去饭铺的鱼不再挂在茶摊，取回、暂停与卖出都只动一份库存',()=>{
 const s=yard();s.sign=4
 market.land(s,2);market.decide(s,true);market.cook(s,2,2)
 const d=s.dishes[0];d.tasted=true;d.on=true
 eq.ok(!market.stock(s,6,0,true))
 eq.ok(market.stock(s,3,0,true));eq.ok(!market.stock(s,3,0,true))
 eq.equal(d.on,false);eq.equal(d.num,0);serve(s,0);eq.equal(d.sold,0)
 eq.ok(market.stock(s,3,0,false));eq.equal(d.num,1)
 market.stock(s,3,0,true);s.paused=true;eq.equal(serve(s,3),null);eq.equal(d.stock,1)
 s.paused=false;onlyCrafts(s,3)
 const before=s.coins,r=serve(s,3,false,6)
 eq.equal(r.amt,16);eq.equal(s.coins,before+16);eq.equal(s.stores[3].net,16)
 eq.equal(s.ledger[0].money,16);eq.match(s.ledger[0].text,/酱烧红鲤/)
 eq.equal(serve(s,3),null);eq.equal(d.sold,1);eq.equal(d.stock,0);eq.ok(valid(s))
})
test('剪花保留根，两席后再开，花铺只挂单枝时掌柜卖光停单',()=>{
 for(let type=0;type<3;type++){
  const s=yard();s.garden={type,seat:s.seats}
  for(let n=0;n<2;n++){
   serve(s,0);eq.ok(!market.cut(s));serve(s,0)
   eq.ok(market.cut(s));eq.ok(!market.cut(s));eq.equal(s.garden.type,type)
   eq.ok(market.stock(s,5,type,true))
  }
  eq.equal(s.harvest.shop[type],2);onlyCrafts(s,5)
  Object.assign(s.members[1],{stage:3,history:[1,0,0]});s.members[1].work[5]=1
  Object.assign(s.stores[5],{staff:1,auto:true})
  eq.equal(advance(s,17).length,0)
  eq.equal(advance(s,1)[0].amt,9+5)
  eq.equal(s.harvest.shop[type],1);eq.equal(advance(s,18)[0].sale.price,9)
  eq.equal(advance(s,18).length,0);eq.ok(valid(s))
 }
})
test('饭、酒、装裱原作分店卖，原作不能同时挂院里或卖两次',()=>{
 const s=yard()
 const a={pic:'data:image/png;base64,AA==',name:'留白',seen:true,hung:true,sold:false,sign:0}
 s.paintings.push(a)
 const food={name:'米糕',drink:false,num:2,sold:0,sign:4,price:6}
 s.dishes.push(food,{...food,drink:true,price:10,name:'桂花酒'})
 eq.ok(market.stock(s,3,0,true));eq.ok(market.stock(s,6,1,true))
 eq.ok(market.stock(s,4,0,true));eq.ok(!a.hung);eq.ok(valid(s))
 eq.ok(market.stock(s,4,0,false));eq.equal(serve(s,4).extra.money,0)
 market.stock(s,4,0,true);[3,4,6].forEach(k=>onlyCrafts(s,k));eq.equal(serve(s,4).amt,24);eq.ok(a.sold)
 eq.ok(!market.stock(s,4,0,true));eq.equal(serve(s,4),null)
 eq.equal(serve(s,6).amt,10);eq.ok(s.soldDrink);eq.equal(s.shopSales,0)
 eq.equal(serve(s,3).amt,6);eq.equal(food.num,1);eq.equal(s.shopSales,1);eq.ok(valid(s))
})
test('留座、钓点与棋谱只在对应店铺结账，重复玩不重复叠加',()=>{
 const s=yard()
 for(let i=0;i<4;i++){eq.ok(market.lead(s,i));eq.ok(!market.lead(s,i))}
 for(const [k,amt] of [[3,0],[1,4],[2,8],[0,10]]){
  eq.equal(serve(s,k).extra.money,amt);eq.equal(serve(s,k).extra.money,0)
 }
 eq.ok(valid(s))
})
test('兼容旧传习，拒收越界鱼种、负库存、重复挂牌的画',()=>{
 const s=yard();markLesson(s,2,2);eq.equal(s.lessons.length,24);eq.ok(valid(s))
 markLesson(s,25,2);eq.equal(s.lessons.length,26);eq.equal(s.lessons[2],2);eq.ok(valid(s))
 const h=market.bag(s);h.net=5;eq.ok(!valid(s));h.net=-1;h.cut[1]=-1;eq.ok(!valid(s))
 h.cut[1]=0;s.paintings.push({name:'笺',pic:'data:image/png;base64,A',sign:1,hung:true,listed:true})
 eq.ok(!valid(s))
})

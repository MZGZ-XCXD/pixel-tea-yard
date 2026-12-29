
const test=require('node:test'),assert=require('node:assert/strict')
const shop=require('../src/workshop')
const game=require('../src/world'),menu=require('../src/menu'),market=require('../src/market')
const yard=()=>{
 const s=game.fresh()
 s.stores.forEach(p=>p.open=true)
 s.seats=12;s.known=[0,2,5,8,10];s.built=[4]
 return s
}
function removeBasics(s,k){
 for(const x of menu.list(s,k))if(x.basic&&x.on)assert.ok(menu.alter(s,k,x.key,'off'))
}
function staff(s,k,stage=2){
 const m=s.members[0]
 Object.assign(m,{stage,history:Array(stage).fill(0)})
 m.work[k]=2
 game.assign(s,0,k)
}
function plate(s,r){
 market.land(s,2);market.decide(s,true)
 return market.cook(s,2,r)
}
test('七家店从老存档开张，预览无扣减，撤牌后不接单。补三份再挂牌，只卖这三份',()=>{
 for(let k=0;k<7;k++){
  const s=yard(),before=structuredClone(s)
  const x=menu.select(s,k)
  assert.ok(x.basic);assert.deepEqual(s,before)
  removeBasics(s,k)
  const stopped=structuredClone(s)
  assert.equal(game.serve(s,k,false,0,x),null)
  assert.equal(game.serve(s,k),null);assert.deepEqual(s,stopped)
  menu.alter(s,k,x.key,'off')
  for(let i=0;i<x.count;i++)assert.equal(game.serve(s,k).sale.key,x.key)
  assert.equal(game.serve(s,k),null)
  assert.equal(menu.alter(s,k,x.key,'prep'),false)
  assert.ok(shop.buy(s,k,x.i,3,game.log))
  assert.ok(shop.finish(s,k,x.i,3))
  for(let i=0;i<3;i++)assert.equal(game.serve(s,k).sale.key,x.key)
  assert.equal(game.serve(s,k),null)
  assert.ok(game.valid(JSON.parse(JSON.stringify(s))))
 }
})
test('婆婆先点鱼汤，小二点酱烧鱼，先送到的菜未必先卖。只扣一份，不再多收一单',()=>{
 for(const order of [[2,0],[0,2]]){
  const s=yard();s.stores[3].orders=1
  for(const r of order)market.stock(s,3,plate(s,r),true)
  const before=structuredClone(s),plan=menu.select(s,3)
  assert.equal(plan.who,'门口的婆婆');assert.equal(plan.recipe,0)
  assert.deepEqual(s,before)
  assert.equal(game.serve(s,3,false,0,plan).amt,12)
  assert.equal(game.serve(s,3,false,0,plan),null)
  const r=game.serve(s,3)
  assert.equal(r.sale.who,'跑堂的小二');assert.equal(r.sale.recipe,2);assert.equal(r.amt,16)
  assert.equal(s.stores[3].net,28);assert.equal(s.shopSales,2)
  assert.ok(menu.list(s,3).filter(x=>x.basic).every(x=>x.count===3))
  assert.ok(game.valid(s))
 }
})
test('遇到不爱吃这道菜的客人，继续卖普通饭。茶摊的取货单不扣茶、不收茶钱',()=>{
 const s=yard(),d=s.dishes[plate(s,0)];market.stock(s,3,0,true)
 assert.equal(game.serve(s,3).sale.name,'蛋炒饭');assert.equal(d.stock,1)
 market.stock(s,3,0,false);s.sign=4;d.on=true
 const tea=menu.list(s,0)
 assert.equal(game.serve(s,0).amt,12);assert.equal(d.num,0)
 assert.deepEqual(menu.list(s,0),tea)
})
test('伙计能单独备货，优先补空，歇业和换岗停手，不能补未挂牌的货',()=>{
 const s=yard()
 assert.equal(menu.shift(s,3),false);staff(s,3)
 assert.equal(game.toggleAuto(s,3),false)
 removeBasics(s,3);menu.alter(s,3,'b1','off')
 for(let i=0;i<3;i++)game.serve(s,3)
 assert.ok(menu.alter(s,3,'b1','allow'));assert.ok(shop.buy(s,3,1,3,game.log))
 assert.ok(menu.shift(s,3));game.advance(s,11)
 s.paused=true;game.advance(s,90);s.paused=false
 assert.equal(menu.select(s,3),null)
 const coins=s.coins,xp=s.members[0].xp
 game.advance(s,1)
 assert.equal(s.stores[3].supply.qty[1],3)
 assert.equal(s.coins,coins);assert.equal(s.members[0].xp,xp)
 game.serve(s,3);game.serve(s,3);removeBasics(s,3);game.advance(s,10)
 assert.equal(s.stores[3].supply.qty[1],1)
 game.assign(s,0,1);assert.equal(s.stores[3].supply.assist,false)
 assert.ok(game.valid(s))
})
test('代补只拿同意的存货，茶摊预订和试味优先。卖光后掌柜停单，没货不算工钱和经验',()=>{
 const s=yard(),k=3,d=s.dishes[plate(s,2)]
 staff(s,k,3);removeBasics(s,k);game.toggleAuto(s,k);menu.shift(s,k)
 game.advance(s,18);assert.equal(d.num,1)
 menu.alter(s,k,'d0','allow')
 d.trial=true;game.advance(s,18);d.trial=false
 d.on=true;game.advance(s,18);d.on=false
 menu.alter(s,k,'d0','off');game.advance(s,18)
 assert.equal(d.num,1);assert.equal(s.coins,0)
 menu.alter(s,k,'d0','off')
 game.advance(s,10)
 assert.equal(d.num,0);assert.equal(d.stock,1)
 assert.equal(game.advance(s,8)[0].amt,21)
 assert.equal(game.advance(s,18).length,0)
 assert.equal(s.members[0].work[k],3);assert.equal(s.stores[k].orders,1)
 assert.equal(d.sold,1);assert.ok(game.valid(s))
})
test('原作和花都用实物，售罄后不会凭空生成',()=>{
 for(const k of [4,5]){
  const s=yard()
  staff(s,k,3);removeBasics(s,k);menu.shift(s,k)
  s.paintings.push({pic:'data:image/png;base64,AA==',name:'竹外',sign:5})
  market.bag(s).cut[0]=2
  if(k===5)menu.alter(s,k,'f0','allow')
  else assert.ok(!menu.alter(s,k,'a0','allow'))
  market.stock(s,k,0,true);assert.ok(game.serve(s,k));game.advance(s,10)
  if(k===5){assert.ok(game.serve(s,k));assert.equal(s.harvest.cut[0],0)}
  game.advance(s,10);assert.equal(game.serve(s,k),null)
  assert.ok(game.valid(s))
 }
})
test('存档检查拒绝负数、假货、越权补货、重复条目，传习可以从旧版补到 28 堂',()=>{
 const s=yard()
 game.markLesson(s,27,2);assert.equal(s.lessons.length,28)
 menu.alter(s,1,'b0','off')
 assert.ok(game.valid(s))
 for(const bad of [{qty:[3,-1,3]},{qty:[10,1,2]},{off:['d1']},{allow:['a0']},{off:['b1','b1']},{assist:true},{history:[{}]},{seconds:10}]){
  const v=structuredClone(s);Object.assign(v.stores[1].supply,bad);assert.ok(!game.valid(v))
 }
})

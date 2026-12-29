
const test=require('node:test'),assert=require('node:assert/strict')
const game=require('../src/world'),menu=require('../src/menu'),w=require('../src/workshop')
function stores(cash=100){
 const s=game.fresh()
 s.seats=9;s.moneyIn=s.coins=cash
 s.stores.forEach((p,k)=>{p.open=true;p.supply=menu.initial(k);p.supply.qty.fill(0)})
 return s
}
function worker(s,k=3,i=0){
 Object.assign(s.members[0],{stage:2,history:[1,0],xp:2})
 s.members[0].work[k]=2
 assert.ok(game.assign(s,0,k))
 assert.ok(menu.shift(s,k))
 assert.ok(menu.alter(s,k,'b'+i,'allow'))
}
test('七店三十种常备货，缺料做不出，买料和做好分开入账，售罄不补不再卖',()=>{
 let count=0
 for(let k=0;k<7;k++)for(let i=0;i<w.catalog[k][1].length;i++){
  const s=stores(),p=s.stores[k]
  assert.equal(game.serve(s,k),null)
  const original=structuredClone(s)
  assert.equal(menu.alter(s,k,'b'+i,'prep'),false)
  assert.equal(w.finish(s,k,i,1),false)
  assert.deepEqual(s,original)
  const quote=w.quote(s,k,i,3)
  assert.ok(quote.cost>=3&&quote.cost<=9)
  assert.ok(w.buy(s,k,i,3,game.log))
  assert.equal(s.coins,100-quote.cost);assert.equal(p.bin.spent,quote.cost)
  assert.equal(s.moneyIn,100);assert.equal(s.ledger[0].money,-quote.cost)
  assert.equal(w.buy(s,k,i,3,game.log),false)
  assert.equal(game.serve(s,k),null)
  assert.ok(game.valid(JSON.parse(JSON.stringify(s))))
  assert.ok(w.finish(s,k,i,3));assert.equal(p.supply.qty[i],3)
  assert.equal(w.finish(s,k,i,3),false)
  assert.ok(p.bin.raw.every(v=>v===0))
  for(let n=0;n<3;n++)assert.equal(game.serve(s,k).sale.i,i)
  assert.equal(p.net,game.startPrice(s,k)*3)
  assert.equal(s.coins,100+p.net-quote.cost);assert.equal(game.serve(s,k),null)
  assert.ok(game.valid(s));count++
 }
 assert.equal(count,30)
})
test('大米能拿去熬粥，青菜也能下面。只买缺的，没做完留库，没钱不欠账',()=>{
 const s=stores(4)
 assert.equal(w.buy(s,3,0,2,game.log),false)
 assert.equal(w.buy(s,3,0,1,game.log,3),false)
 assert.ok(w.buy(s,3,0,1,game.log,0))
 assert.equal(w.quote(s,3,1,1).cost,1)
 assert.ok(w.buy(s,3,0,1,game.log))
 const t=JSON.parse(JSON.stringify(s))
 assert.deepEqual(t.stores[3].bin.raw,[1,1,1,0,0])
 assert.equal(w.quote(t,3,2,1).cost,1)
 assert.ok(w.buy(t,3,2,1,game.log));assert.ok(w.finish(t,3,2,1))
 assert.equal(t.coins,0);assert.equal(w.finish(t,3,0,1),false)
 assert.deepEqual(t.stores[3].bin.raw,[1,1,0,0,0]);assert.equal(t.stores[3].supply.qty[2],1)
})
test('单开代工不花钱。获准后八秒采购，十二秒做菜。换岗收回额度，材料留下',()=>{
 const s=stores(),p=s.stores[3]
 worker(s)
 game.advance(s,60);assert.equal(s.coins,100);assert.equal(p.supply.qty[0],0)
 assert.ok(w.grant(s,3));assert.equal(s.coins,100)
 game.advance(s,7);assert.equal(s.coins,100)
 game.advance(s,80,3);s.paused=true;game.advance(s,120);s.paused=false
 assert.equal(s.coins,100)
 game.advance(s,1);assert.equal(s.coins,91);assert.equal(p.bin.budget,21)
 assert.equal(p.supply.qty[0],0)
 game.advance(s,11);assert.ok(game.valid(s))
 const v=JSON.parse(JSON.stringify(s))
 game.advance(v,1);assert.equal(v.stores[3].supply.qty[0],3)
 game.assign(s,0,0)
 assert.equal(p.bin.budget,0);assert.equal(p.supply.assist,false)
 game.advance(s,45)
 assert.deepEqual(p.bin.raw,[3,3,3,0,0]);assert.ok(w.finish(s,3,0,3));assert.ok(game.valid(s))
})
test('撤牌、取消托做或收回额度不再进货。钱少时能只备一份，额度用尽就停',()=>{
 const s=stores(3);worker(s);w.grant(s,3)
 const p=s.stores[3]
 menu.alter(s,3,'b0','off');game.advance(s,8);assert.equal(s.coins,3)
 menu.alter(s,3,'b0','off');menu.alter(s,3,'b0','allow');game.advance(s,8);assert.equal(s.coins,3)
 menu.alter(s,3,'b0','allow');w.grant(s,3);game.advance(s,8);assert.equal(s.coins,3)
 w.grant(s,3);game.advance(s,8)
 assert.equal(s.coins,0);game.advance(s,12);assert.equal(p.supply.qty[0],1)
 for(let n=0;n<60;n++){game.serve(s,3);game.advance(s,12)}
 assert.equal(p.bin.spent,30);assert.equal(p.bin.budget,0)
 assert.equal(p.orders,10);assert.equal(p.supply.qty[0],0);assert.ok(game.valid(s))
})
test('白手起家要亲手采青、焙茶，手里有茶或有钱不能反复领，库存上限和解锁照旧',()=>{
 const s=game.fresh()
 assert.deepEqual(s.stores[0].supply.qty,[2,2,2,2,0,0,0,0])
 assert.ok(!w.pick(s));assert.equal(w.quote(s,0,4,1),null)
 s.stores[0].supply.qty.fill(0)
 assert.ok(w.pick(s));assert.ok(!w.pick(s));assert.equal(game.serve(s,0),null)
 assert.ok(w.finish(s,0,0,1));assert.ok(!w.pick(s));assert.equal(game.serve(s,0).amt,16)
 assert.ok(!w.pick(s));s.stores[0].supply.qty[0]=8
 assert.equal(w.quote(s,0,0,2),null);assert.equal(w.buy(s,0,0,4,game.log),false)
})
test('旧档没有库房，也不会因开启过补货就自动扣钱。拒收坏原料、超支额度和非法进度',()=>{
 const s=stores();worker(s)
 s.stores[3].supply.allow=[]
 delete s.stores[3].bin;game.advance(s,100)
 assert.equal(s.coins,100);assert.equal(s.stores[3].supply.qty[0],0)
 for(const change of [{raw:[-1,0,0,0,0]},{raw:[7]},{budget:31},{spent:-1},{task:'x'}]){
  const a=structuredClone(s);Object.assign(a.stores[3].bin,change);assert.ok(!game.valid(a))
 }
 const t=stores();w.buy(t,3,0,1,game.log);t.stores[3].bin.budget=5;assert.ok(!game.valid(t))
})

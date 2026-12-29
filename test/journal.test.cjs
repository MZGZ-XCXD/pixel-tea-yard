
const test=require('node:test'),assert=require('node:assert/strict')
const {serveWithStock:serve}=require('./supply.cjs')
const {advance,fresh,valid}=require('../src/world.js')
const {neighbors,blends,awayOrders,teaTip,teaKind,teaRequest,remember,nextGuest,sharedTables}=require('../src/customers.js')
const {jobSpec,jobList,checkJob,backAtCounter,againAtShop}=require('../src/crafts.js')
const {pageOf,oldOrder,guestKey,jotDown,chatStage}=require('../src/journal.js')
function start(){
 const s=fresh()
 for(let i=0;i<8;i++)serve(s,0)
 for(let k=1;k<=6;k++){s.stores[k].open=true;serve(s,k)}
 return s
}
function order(s,id){
 const r=s.town?.[id]||{visits:0,job:0}
 const kind=teaKind(s,id)
 return {id,k:0,kind,q:teaRequest(s,id),chatStage:kind===2?undefined:chatStage(r)}
}
function cup(s,id,made,spoke=true){
 const o=order(s,id)
 o.spoke=spoke
 made??=o.q.slice(2)
 const tip=teaTip(o.q,made[0],made[1],made[2]/10).tip
 serve(s,0,false,tip)
 remember(s,id,0,tip,made[0])
 const approved=jotDown(s,o,made,tip)
 assert.ok(valid(s))
 return approved
}
function finish(s,o,miss=false){
 const {k,id}=o
 o.choice=k===2?[o.board.pos]:o.target.slice()
 o.stirred=true
 if(miss)o.choice[0]=k===2?(o.board.pos+1)%49:(o.choice[0]+1)%2
 const made=k===2?[o.target[0],o.choice[0]]:k===3?[...o.choice,1]:o.choice
 const {tip}=checkJob(o)
 serve(s,k,false,tip)
 remember(s,id,k,tip)
 const first=jotDown(s,o,made,tip)
 assert.ok(valid(s))
 return first
}
test('八人的老样子都要先喝对。换口味、代买、错单和三笔以外的老记录不会改掉它',()=>{
 const s=start()
 for(let i=0;i<8;i++){
  assert.ok(!oldOrder(s,order(s,i)))
  const expected=order(s,i).q.slice(2)
  assert.equal(cup(s,i),true)
  assert.ok(!oldOrder(s,order(s,i)))
  assert.equal(cup(s,i),false)
  assert.ok(oldOrder(s,order(s,i)))
  assert.equal(cup(s,i,[0,2,9]),false)
  assert.equal(teaKind(s,i),2)
  assert.ok(!oldOrder(s,order(s,i)))
  assert.equal(cup(s,i),false)
  assert.ok(oldOrder(s,order(s,i)))
  const p=pageOf(s,0,i)
  assert.deepEqual(p.usual,expected)
  assert.equal(p.recent.length,3)
  assert.deepEqual(p.recent.map(r=>r.kind),[2,0,1])
  assert.equal(s.town[i].chats,3)
 }
})
test('只有换口味、替人捎带或错单时仍需线索。旧档也不能凭上一次的赏钱猜常点',()=>{
 const s=start()
 remember(s,0,0,6,0)
 assert.ok(valid(s));assert.ok(!s.book)
 cup(s,0,undefined,false)
 cup(s,0,[3,2,10],false)
 cup(s,0)
 assert.ok(!pageOf(s,0,0).usual)
 assert.ok(!oldOrder(s,order(s,0)))
 assert.ok(!s.town[0].chats)
 assert.equal(cup(s,0),true)
})
test('聊天不会报整份配方，六铺的常客各有接着上次说的新话',()=>{
 const replies=[...neighbors.flatMap(f=>[f.ask,f.memory,...f.tea.map(q=>q[1])]),...awayOrders.map(q=>q[1]),...sharedTables.map(p=>p.q[1]),...againAtShop.map(a=>a[1])]
 for(let k=1;k<=6;k++){
  assert.equal(backAtCounter[k].length,jobList[k].length)
  jobList[k].forEach((row,n)=>{
   const [line,chat]=backAtCounter[k][n]
   assert.ok(line&&line!==row[1]&&chat&&chat!==row[2])
   replies.push(row[2],chat)
  })
 }
 for(const line of replies){
  assert.ok(!blends.some(b=>line.includes(b[0])))
  assert.doesNotMatch(line,/半盏|[四五六七八]分满|[一二三]勺|[左中右][上下]角|短竿|长竿|中竿/)
 }
})
test('六家街铺的29位买主分店记住做法，错单不覆盖，棋局只认下法',()=>{
 const s=start()
 for(let k=1;k<=6;k++){
  const list=jobList[k]
  for(let n=0;n<list.length;n++){
   const o=jobSpec(k,n,-1)
   assert.ok(!oldOrder(s,o));assert.ok(finish(s,o))
   const again=jobSpec(k,n+list.length,-1)
   assert.ok(oldOrder(s,again))
   const p=pageOf(s,k,guestKey(o))
   if(k===2)assert.deepEqual(p.usual,[o.target[0]])
   const first=p.usual.slice()
   assert.ok(!finish(s,again,true))
   assert.deepEqual(p.usual,first)
  }
 }
 assert.equal(s.book.length,29)
 assert.ok(valid(JSON.parse(JSON.stringify(s))))
})
test('八桩托付听过下文方能重约，闲聊分段，常点分店，拼桌另记。照常经营没有新记录',()=>{
 const s=start()
 for(let i=0;i<8;i++){
  const f=neighbors[i],k=f.shop
  cup(s,i)
  const fav=pageOf(s,0,i).usual.slice()
  assert.equal(s.town[i].chats,1)
  assert.ok(finish(s,jobSpec(k,1,i,f)))
  assert.equal(s.town[i].job,1)
  assert.notEqual(nextGuest(s,k,i),i)
  cup(s,i)
  assert.equal(nextGuest(s,k,i),i)
  const o=jobSpec(k,s.stores[k].orders,i,f,true)
  assert.ok(oldOrder(s,o))
  assert.notEqual(o.ask,f.ask)
  finish(s,o)
  assert.equal(s.town[i].job,2)
  cup(s,i)
  assert.equal(s.town[i].chats,7)
  assert.deepEqual(pageOf(s,0,i).usual,fav)
 }
 for(let i=0;i<4;i++){
  const pair=sharedTables[i]
  serve(s,0,false,7)
  jotDown(s,{k:0,id:-1,pair,pairId:i},pair.q.slice(2),7)
  assert.ok(!pageOf(s,0,8+i).usual)
 }
 const raw=JSON.stringify(s.book)
 serve(s,0);serve(s,1);advance(s,25)
 assert.equal(JSON.stringify(s.book),raw)
 assert.ok(valid(s))
})
test('不接受越界、重复、空白或夹带任意文字的旧单和闲聊记录',()=>{
 const s=start();cup(s,0)
 const p=s.book[0]
 for(const book of [null,{},[p,p],[{...p,k:9}],[{...p,c:-1}],[{...p,usual:[8,1,8]}],[{...p,n:88}],[{...p,recent:[]}],[{...p,recent:[{kind:0,made:['茶名',1,5],tip:3}]}]])assert.ok(!valid({...s,book}))
 s.town[0].chats=8
 assert.ok(!valid(s))
})

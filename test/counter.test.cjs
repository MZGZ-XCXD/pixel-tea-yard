
const test=require('node:test'),eq=require('node:assert/strict')
const {serveWithStock:serve}=require('./supply.cjs')
const {fresh,valid,advance}=require('../src/world.js')
const {neighbors,blends,teaTip,remember,nextGuest,leafCount,tableReady,sharedTables,teaRequest}=require('../src/customers.js')
const {checkJob,jobSpec,jobList,chessRiddle}=require('../src/crafts.js')
function tea(s){
 const id=nextGuest(s,0),q=teaRequest(s,id)
 eq.ok(q[2]<leafCount(s))
 const tip=teaTip(q,q[2],q[3],q[4]/10).tip
 eq.equal(tip,6)
 serve(s,0,false,tip)
 return {id,text:remember(s,id,0,tip,q[2])}
}
test('新档四罐起步，第五席和第七席各添两罐，所有茶单只要求现有茶叶',()=>{
 const s=fresh()
 serve(s,0)
 const seen=new Set()
 for(let i=1;i<=48;i++){
  eq.equal(leafCount(s),i>=7?8:i>=5?6:4)
  const {id,text}=tea(s)
  eq.equal(!seen.has(id),!!text)
  seen.add(id)
  eq.ok(valid(s))
 }
 eq.equal(seen.size,8)
 eq.equal(blends.length,8)
 eq.ok(s.town.every(x=>x.visits===6))
})
test('茶底、浓淡、左右杯分别计分，操作失误不影响底钱',()=>{
 const q=sharedTables[0].q
 eq.equal(teaTip(q,4,0,.5,.8).tip,7)
 eq.equal(teaTip(q,4,0,.8,.5).tip,5)
 eq.equal(teaTip(q,3,2,.8,.5).tip,0)
 const s=fresh()
 serve(s,0);eq.equal(serve(s,0,false,0).amt,16)
 eq.equal(serve(s,0,false,6).amt,22);eq.equal(s.stores[0].net,s.moneyIn)
})
test('六铺常单与八桩托付都有解，花分先后，调酒看份数，饭铺还要翻匀',()=>{
 for(let k=1;k<=6;k++){
  function pass(n,id){
   const o=jobSpec(k,n,id,neighbors[id])
   o.choice=k===2?[o.board.pos]:o.target.slice();o.stirred=true
   eq.equal(checkJob(o).tip,6)
   if(k===3){o.stirred=false;eq.equal(checkJob(o).tip,4)}
   if(k===6){o.choice.reverse();eq.equal(checkJob(o).tip,6)}
   if(k===5&&o.choice[0]!==o.choice[2]){o.choice.reverse();eq.equal(checkJob(o).tip,2)}
  }
  for(let j=0;j<jobList[k].length;j++)pass(j,-1)
  neighbors.forEach((f,id)=>{if(f.shop===k)pass(1,id)})
 }
})
test('每道残局都有且仅有一个可连五或须拦截的位置',()=>{
 for(let i=0;i<300;i++)for(const block of [0,1]){
  const {pieces,pos}=chessRiddle(i,block)
  eq.equal(pieces.filter(Boolean).length,8+Math.min(i,6)*2)
  eq.equal(pieces.filter(x=>x===1).length,pieces.filter(x=>x===2).length)
  const answers=new Set()
  for(let r=0;r<7;r++)for(let c=0;c<7;c++){
   for(let [dx,dy] of [[0,1],[1,0],[1,-1],[1,1]]){
    if(c+dx*4>=7||r+dy*4<0||r+dy*4>=7)continue
    const row=Array.from({length:5},(_,n)=>(r+dy*n)*7+c+dx*n)
    if(row.filter(j=>pieces[j]===1+block).length===4&&row.some(j=>pieces[j]===0))answers.add(row.find(j=>!pieces[j]))
   }
  }
  eq.deepEqual([...answers],[pos])
 }
})
test('手动做对才交托付，回茶摊听下文，两位都回来才有拼桌',()=>{
 const s=fresh();serve(s,0)
 for(let n=0;n<8;n++)tea(s)
 for(let i=0;i<neighbors.length;i++){
  const f=neighbors[i],k=f.shop
  s.stores[k].open=true
  if(!s.stores[k].orders){
   eq.equal(nextGuest(s,k),-1)
   serve(s,k)
  }
  eq.equal(nextGuest(s,k,i),i)
  remember(s,i,k,4)
  eq.equal(s.town[i].job,0)
  remember(s,i,k,6)
  eq.equal(s.town[i].job,1)
  const old=JSON.stringify(s.town)
  serve(s,k);serve(s,0);advance(s,40)
  eq.equal(JSON.stringify(s.town),old)
  eq.equal(nextGuest(s,0,i),i)
  eq.equal(remember(s,i,0,1,i),f.done)
  eq.equal(s.town[i].job,2)
  eq.ok(valid(s))
 }
 sharedTables.forEach((_,n)=>eq.ok(tableReady(s,n)))
 eq.ok(valid({...s,pairs:15}))
})
test('五版旧档不要求街坊簿，拒绝损坏的记录',()=>{
 const s=fresh();eq.ok(valid(s));serve(s,0);tea(s)
 for(const town of [0,{},null,[],s.town.slice(1)])eq.ok(!valid({...s,town}))
 for(const tweak of [{job:3},{last:7},{visits:-1},{tea:8}]){
  const data=JSON.parse(JSON.stringify(s))
  Object.assign(data.town[0],tweak)
  eq.ok(!valid(data))
 }
 eq.ok(!valid({...s,pairs:16}))
})

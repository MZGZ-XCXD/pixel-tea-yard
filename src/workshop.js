
// A shop shares its ingredients across recipes. Only a completed batch changes the shelf.
const workshop=((rack,marketApi)=>{
 const catalog=[
  [['青叶','桂花','炒米','乌龙叶','茉莉','陈皮','青梅','松木'],[[0],[0,1],[0,2],[3],[0,4],[0,5],[0,6],[3,7]]],
  [['细竹','丝线','老竹'],[[0,1],[0,0,1],[1,2,2]]],
  [['毛边纸','墨条','朱砂'],[[0,1],[0,1,2]]],
  [['大米','鸡蛋','青菜','面粉','竹筒'],[[0,1,2],[0,0],[2,3],[0,2,4]]],
  [['宣纸','印泥','花汁','青黛'],[[0,1,2],[0,1,3],[0,1]]],
  [['红山茶','白栀子','黄葵','紫堇'],[[1,1,1],[0,2,0],[1,2,0],[3,1,3],[2,3,2]]],
  [['米酒','桂花','青梅'],[[0,0,1],[2,2,0],[0,1,2],[0,0,0],[1,1,2]]]
 ]
 const actions=['焙茶','绕线','拓谱','下厨','裁笺','扎花','调酒']
 const freshBin=k=>({raw:catalog[k][0].map(()=>0),spent:0,budget:0,task:''})
 const bin=(s,k)=>s.stores[k].bin||freshBin(k)
 const edit=(s,k)=>s.stores[k].bin??=freshBin(k)
 function quote(s,k,i,n){
  if(!s.stores[k]?.open||!Number.isInteger(i)||!Number.isInteger(n)||n<1||n>3)return null
  const x=rack.list(s,k).find(x=>x.basic&&x.i===i)
  if(!x||x.count+n>9)return null
  const [goods,recipes]=catalog[k],recipe=recipes[i],b=bin(s,k)
  const rows=goods.map((name,j)=>{
   const used=n*recipe.filter(v=>v===j).length,have=b.raw[j]
   return {name,j,used,have,need:Math.max(0,used-have)}
  }).filter(x=>x.used)
  return {x,rows,n,cost:rows.reduce((a,v)=>a+v.need,0),value:recipe.length*n}
 }
 function charge(s,k,reason,price,record){
  if(!Number.isSafeInteger(price)||price<1||s.coins<price||typeof record!=='function')return false
  edit(s,k).spent+=price
  record(s,reason,-price)
  return true
 }
 function buy(s,k,i,n,record,j=-1,auto=false){
  const q=quote(s,k,i,n)
  if(!q)return false
  const rows=q.rows.filter(v=>v.need&&(j===-1||v.j===j)),price=rows.reduce((a,v)=>a+v.need,0)
  if(auto&&(!rack.ready(s,k)||!s.stores[k].supply?.assist||!q.x.on||!q.x.allow||s.paused||price>bin(s,k).budget))return false
  const note=(auto?'伙计采买':'赶集')+' · '+q.x.name+'用'+rows.map(v=>v.name+'×'+v.need).join('、')
  if(!charge(s,k,note,price,record))return false
  const b=edit(s,k)
  for(const r of rows)b.raw[r.j]+=r.need
  if(auto)b.budget-=price
  return true
 }
 function finish(s,k,i,n){
  const q=quote(s,k,i,n)
  if(!q||q.cost)return false
  const b=edit(s,k)
  for(const r of q.rows)b.raw[r.j]-=r.used
  rack.data(s,k).qty[i]+=n
  return true
 }
 function grant(s,k){
  if(!s.stores[k]?.supply?.assist||!rack.ready(s,k))return false
  const b=edit(s,k);b.budget=b.budget?0:30
  reset(s,k)
  return true
 }
 function reset(s,k,revoke=false){
  const p=s.stores[k]
  if(p.supply)p.supply.seconds=0
  if(p.bin){p.bin.task='';if(revoke)p.bin.budget=0}
 }
 // On a penniless day the player can pick a single handful of leaves by hand.
 function canPick(s){
  return s.coins===0&&!bin(s,0).raw[0]&&!rack.list(s,0).some(x=>x.count)
 }
 function pick(s){
  if(!canPick(s))return false
  edit(s,0).raw[0]++
  return true
 }
 function next(s,k){
  if(!s.stores[k]?.supply?.assist||!rack.ready(s,k))return null
  const b=bin(s,k)
  const waiting=rack.list(s,k).filter(x=>x.allow&&x.on&&x.count<2).sort((a,b)=>a.count-b.count)
  let blocked=''
  for(const x of waiting){
   if(!x.basic){
    if(!x.count&&x.left&&!x.hold)return {id:x.key,kind:'move',seconds:6,x,n:1,label:'送来'+x.name}
    continue
   }
   const make=quote(s,k,x.i,3)
   const cap=Math.min(b.budget,s.coins)
   const q=[make,quote(s,k,x.i,2),quote(s,k,x.i,1)].find(q=>!q.cost)
   if(q)return {id:'make'+x.i+'-'+q.n,kind:'make',seconds:12,x,n:q.n,label:actions[k]+' · '+x.name+' × '+q.n}
   const order=[make,quote(s,k,x.i,2),quote(s,k,x.i,1)].find(q=>q.cost<=cap)
   if(order)return {id:'buy'+x.i+'-'+order.n,kind:'buy',seconds:8,x,n:order.n,label:'采买 · '+x.name+'用料 '+order.cost+' 文'}
   const cost=quote(s,k,x.i,1).cost
   blocked||=x.name+'还缺 '+cost+' 文的料。'+(s.coins<cost?'钱匣里的钱不够了。':!b.budget?'请亲自进货，或给伙计采买钱。':'剩下的额度不够，请收回后再拨。')
  }
  return {blocked:blocked||(!s.stores[k].supply.allow.length?'在想交给伙计的货品上点「托做」或「准许代补」。':'正歇着，等架上的货少了再动手。')}
 }
 function advance(s,k,dt,record){
  const p=s.stores[k],a=p.supply
  if(!a?.assist||s.paused||!rack.ready(s,k))return
  const b=edit(s,k)
  const job=next(s,k)
  if(!job?.kind){if(b.task)reset(s,k);return}
  if(b.task!==job.id){reset(s,k);b.task=job.id}
  a.seconds+=dt
  if(a.seconds<job.seconds)return
  reset(s,k)
  const {x,n,kind}=job
  const ok=kind==='move'?marketApi.stock(s,k,x.i,true):kind==='buy'?buy(s,k,x.i,n,record,-1,true):finish(s,k,x.i,n)
  if(ok)return (kind==='buy'?'买齐了'+x.name+'的用料':'补好'+x.name+' × '+n)
 }
 function valid(s,k){
  const p=s.stores[k],b=p.bin
  if(b===undefined)return !p.supply||p.supply.seconds<10
  return !!b&&Number.isSafeInteger(b.spent)&&b.spent>=0&&Number.isInteger(b.budget)&&b.budget>=0&&b.budget<=30&&
   Array.isArray(b.raw)&&b.raw.length===catalog[k][0].length&&b.raw.every(v=>Number.isInteger(v)&&v>=0&&v<=9)&&
   typeof b.task==='string'&&(!b.task||/^(?:[df]\d+|(?:make|buy)\d-[123])$/.test(b.task))&&
   (!(b.task||b.budget)||p.supply?.assist&&rack.ready(s,k))&&(!p.supply||p.supply.seconds<12)
 }
 return {catalog,actions,bin,quote,charge,buy,finish,grant,reset,canPick,pick,next,advance,valid}
})(typeof module!=='undefined'?require('./menu.js'):menu,typeof module!=='undefined'?require('./market.js'):market)
if(typeof module!=='undefined')module.exports=workshop

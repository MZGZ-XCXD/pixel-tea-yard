
const test=require('node:test'),eq=require('node:assert/strict')
const {voyage,tasks,moveStory,fresh,nextStory,story,assign,canAuto,toggleAuto,startPrice,serve,advance,build,shopLock,openShop,partyLock,valid}=require('../src/world.js')
const menu=require('../src/menu')
const {supplyFor}=require('./supply.cjs')
const run=(s,n,k=0)=>{
 for(let i=0;i<n;i++){
  if(!menu.select(s,k))supplyFor(s,k)
  eq.ok(serve(s,k));eq.ok(valid(JSON.parse(JSON.stringify(s))))
 }
}
function getYard(first=1){
 let s=fresh()
 eq.equal(nextStory(s,0),-1);run(s,1)
 eq.equal(s.coins,16);eq.ok(build(s,first));eq.ok(!build(s,1-first));run(s,2)
 eq.ok(build(s,1-first));run(s,2);eq.ok(story(s,0,0));eq.ok(story(s,1,1));eq.ok(story(s,2,0));eq.ok(story(s,3,1));eq.ok(moveStory(s,1,0));return s
}
test('木台和茶棚都能先建，熟人都能在一档相遇',()=>{
 for(let f=0;f<2;f++){let s=getYard(f);eq.ok(s.members.every(m=>m.stage===1));eq.equal(s.seats,5);eq.equal(s.coins,96);eq.ok(!shopLock(s,1));eq.ok(openShop(s,1));eq.equal(s.coins,16);eq.ok(shopLock(s,2));run(s,3);eq.ok(openShop(s,2));eq.equal(s.seats,8)}
})
test('派店、带教、推迟升任、换岗及自动营业',()=>{
 let s=getYard();openShop(s,1)
 for(let i=0;i<4;i++){
  eq.ok(assign(s,i,0));eq.ok(!canAuto(s,0));eq.ok(!story(s,i,0))
  run(s,2);eq.equal(nextStory(s,i),1);eq.ok(story(s,i,1))
  run(s,3);eq.ok(!story(s,i,1));eq.ok(story(s,i,0));eq.ok(toggleAuto(s,0))
  if(!menu.select(s,0))supplyFor(s,0)
  let n=s.seats;advance(s,14);eq.equal(s.seats,n+1)
  eq.ok(assign(s,i,1));eq.ok(!canAuto(s,1));eq.ok(!s.stores[0].auto)
  if(!menu.select(s,1))supplyFor(s,1)
  let x=s.coins;run(s,1,1);eq.equal(s.coins,x+(i===1?11:6));eq.ok(canAuto(s,1))
  if(!menu.select(s,1))supplyFor(s,1)
  eq.ok(toggleAuto(s,1));s.paused=true;x=s.coins;advance(s,18);eq.equal(s.coins,x);s.paused=false
  advance(s,18);eq.equal(s.seats,n+1);eq.ok(s.coins>x);eq.ok(assign(s,i,-1))
 }
 eq.ok(assign(s,0,0));eq.ok(assign(s,1,1));eq.ok(assign(s,1,0));eq.equal(s.stores[1].staff,0);eq.equal(s.members[0].stage,3);eq.ok(valid(s))
})
test('全部手艺分批学会，饭菜试味、售酒、原作问价与六店可达',()=>{
 let s=getYard()
 for(let n of [2,3,4,5]){run(s,6);eq.ok(build(s,n));run(s,10)}
 eq.equal(s.known.length,16);eq.ok(!partyLock(s));s.party=true
 s.dishes=[{sign:5,name:'饭',num:1,price:6,tasted:false,on:false,trial:true,sold:0},{name:'酒',sign:5,on:true,num:2,price:10,sold:0,drink:true}]
 s.paintings=[{pic:'data:image/png;base64,AA==',name:'诗',sign:5,hung:true}]
 let price=startPrice(s,0),cash=s.coins
 run(s,1);eq.ok(s.paintings[0].seen);eq.equal(s.dishes[0].num,1);run(s,2);eq.equal(s.coins,cash+price+20)
 s.dishes[0].on=true;run(s,1);s.garden={seat:0,type:1}
 for(let j=1;j<7;j++){
  if(j===3)eq.ok(moveStory(s,2,0))
  if(j===5){
   eq.ok(moveStory(s,3,0))
   for(let i=0;i<4;i++){assign(s,i,0);run(s,2);eq.ok(story(s,i,0))}
   eq.ok(moveStory(s,4,0))
  }
  run(s,3);eq.ok(openShop(s,j),String(j));eq.equal(openShop(s,j),false);run(s,1,j)}
 eq.ok(valid(s))
})
test('拒绝损坏和重复派店存档',()=>{
 eq.ok(valid(fresh()))
 for(let corrupt of [null,{}, {format:2}, {...fresh(),coins:-1}, {...fresh(),known:['abc']}, {...fresh(),members:[]}])eq.ok(!valid(corrupt))
 let s=getYard();s.stores[1].open=true;s.stores[0].staff=1;s.stores[1].staff=1;eq.ok(!valid(s))
})

const {teaRound,pour,teaReady,inBand,teaGood,teaName,stirRound,stir,mixed}=require('../src/hands.js')
test('拖壶分杯，松手、移出杯口与投茶前都不注水',()=>{
 const m=teaRound(0),[a,b]=m.cups
 const wait=n=>{for(let i=0;i<n;i++)pour(m,.05)}
 m.spout=a.x;m.hold={};wait(60);eq.equal(a.level,0)
 m.leaf=0;m.spout=150;wait(60);eq.equal(a.level,0);eq.equal(b.level,0)
 m.spout=a.x;wait(34);eq.ok(!teaReady(m));eq.equal(b.level,0)
 const before=a.level;m.hold=null;wait(90);eq.equal(a.level,before)
 m.spout=b.x;m.hold={};wait(34)
 eq.ok(teaGood(m));eq.ok(teaReady(m))
 wait(120);eq.equal(a.level,before);eq.equal(b.level,1);eq.ok(!teaGood(m));eq.ok(teaReady(m))
})
test('六桌茶单可依次达成，分量不一时不能把两杯调换',()=>{
 for(let n=0;n<6;n++){
  let m=teaRound(n);m.leaf=m.want;m.hold={}
  for(let c of m.cups){m.spout=c.x;for(let i=0;i<80&&c.level<c.target;i++)pour(m,.04)}
  eq.ok(teaGood(m));eq.ok(teaReady(m))
  m.leaf=1-m.want;eq.ok(!teaGood(m))
 }
 const m=teaRound(3)
 m.leaf=m.want;m.cups[0].level=.8;m.cups[1].level=.5
 eq.ok(!teaGood(m))
})
test('留给自己的三种茶都能写入旧格式',()=>{
 const m=teaRound(0,true),s=fresh()
 for(let [leaf,level,name] of [[0,.32,'浓茶'],[0,.8,'嫩叶清茶'],[1,.7,'桂花茶']]){
  m.leaf=leaf;m.cups[0].level=level;s.tea=teaName(m);eq.equal(s.tea,name);eq.ok(valid(s))
 }
})
test('锅铲不动、只拌一边或在锅外划都不能完成，快速划动能拌到沿途的食材',()=>{
 const m=stirRound('饭')
 m.spoon=[0,0];stir(m,320,0);eq.equal(mixed(m),0)
 m.spoon=[223,91];for(let j=0;j<100;j++)stir(m,223,91)
 eq.equal(mixed(m),0)
 for(let j=0;j<4;j++)stir(m,j%2?265:180,91)
 eq.equal(mixed(m),1)
 for(let j=1;j<=52;j++)stir(m,160+Math.cos(j*Math.PI/12)*63,91+Math.sin(j*Math.PI/12)*49)
 eq.equal(mixed(m),6)
})

const {resumePoint,openingLine,guideCup}=require('../src/guide.js')
test('阿禾的引导按实际进度续接，两条路都只用一桌茶钱',()=>{
 for(let n of [0,1]){
  const s=fresh()
  eq.equal(resumePoint(s),null)
  s.tutorial='active'
  eq.equal(resumePoint(s),'')
  eq.equal(openingLine(s)[0],'welcome')
  serve(s,0,true)
  eq.equal(resumePoint(s),'story')
  eq.ok(story(s,0,n));eq.equal(resumePoint(s),'person')
  eq.ok(assign(s,0,0))
  eq.equal(resumePoint(s),'');eq.equal(openingLine(s)[0],'yard')
  eq.ok(build(s,n));eq.equal(s.coins,0);eq.equal(s.seats,1)
  eq.equal(openingLine(s)[0],'rest')
  eq.ok(openingLine(s)[2].includes(n?'船夫':'棋友'))
  eq.ok(valid(JSON.parse(JSON.stringify(s))))
  for(const mark of ['done','skipped',undefined]){
   s.tutorial=mark;eq.equal(resumePoint(s),null)
  }
 }
})
test('引导依次照亮两盏茶，挪壶时不会给上一杯添水',()=>{
 const m=teaRound(0),[a,b]=m.cups
 m.leaf=0;m.spout=b.x;m.hold={aim:guideCup(m)}
 eq.equal(m.hold.aim,0)
 pour(m,.05);eq.equal(b.level,0)
 m.spout=a.x
 for(let i=0;i<35;i++)pour(m,.05)
 eq.ok(inBand(a));eq.equal(guideCup(m),1)
 m.hold={aim:guideCup(m)}
 const level=a.level
 pour(m,.05);eq.equal(a.level,level)
 m.spout=b.x
 for(let i=0;i<60;i++)pour(m,.05)
 eq.equal(guideCup(m),-1);eq.ok(teaReady(m))
})

const {LESSON,markLesson,learn}=require('../src/world.js')
test('16 项闲趣分别记引导进度，旧档不会补弹已解锁的课',()=>{
 const s=fresh()
 s.known=[0,2]
 eq.ok(valid(s));eq.equal(s.lessons,undefined)
 eq.equal(learn(s,2),'');eq.equal(s.lessons,undefined)
 for(const i of [1,3,4,5,6,7,8,9,10,11,12,13,14,15]){
  eq.ok(learn(s,i));eq.equal(s.lessons[i],LESSON.NEW)
  const state=i%2?LESSON.SKIPPED:LESSON.DONE
  markLesson(s,i,state);eq.equal(learn(s,i),'');eq.equal(s.lessons[i],state)
 }
 eq.equal(s.lessons[2],0)
 const saved=JSON.parse(JSON.stringify(s))
 eq.ok(valid(saved));eq.deepEqual(s.lessons,saved.lessons)
 s.lessons[2]=-1;eq.equal(valid(s),false)
 s.lessons=[1,2];eq.equal(valid(s),false)
})
test('茶棚、木台、灶房和书屋的解锁会报出对应课程，自动接客也保留待学标记',()=>{
 const s=fresh()
 eq.equal(serve(s,0).learned,0);eq.equal(s.lessons[0],LESSON.NEW)
 s.built=[0,1,2,3,4,5]
 const lessons=[]
 for(const [sign,count] of [[0,1],[1,1],[2,1],[3,1],[4,8],[5,5]]){
  s.sign=sign
  for(let i=0;i<count;i++){if(!menu.select(s,0))supplyFor(s,0);lessons.push(serve(s,0).learned)}
 }
 eq.deepEqual(lessons,[1,2,3,4,5,-1,7,8,9,10,11,12,6,-1,13,14,15])
 eq.ok(s.lessons.slice(0,17).every(n=>n===LESSON.NEW))
 markLesson(s,12,LESSON.AGING);serve(s,0);eq.equal(s.lessons[12],LESSON.AGING)
 const a=fresh()
 serve(a,0);eq.ok(build(a,1));eq.ok(story(a,0,0));eq.ok(assign(a,0,0))
 a.members[0].xp=5;a.members[0].work[0]=5
 eq.ok(story(a,0,0));eq.ok(story(a,0,0));eq.equal(a.lessons[23],LESSON.NEW)
 eq.ok(toggleAuto(a,0));eq.equal(advance(a,14)[0].learned,2);eq.equal(a.lessons[2],LESSON.NEW)
 markLesson(a,2,LESSON.LATER);advance(a,14);eq.equal(a.lessons[2],LESSON.LATER)
})
test('街铺只有开张成功才登记课程，每间分开保存',()=>{
 const s=fresh()
 eq.equal(openShop(s,1),false);eq.equal(s.lessons,undefined)
 s.ferry=[0,1,0,1,0];s.members.forEach(m=>{m.stage=1;m.history=[0]})
 s.seats=18;s.coins=2000;s.visited.fill(3);s.shopSales=1;s.party=true;s.soldDrink=true;s.garden={type:1,seat:1};s.paintings=[{seen:true}]
 for(let k=1;k<=6;k++){
  s.seats+=3;eq.ok(openShop(s,k))
  eq.equal(s.lessons[k+16],LESSON.NEW)
  markLesson(s,k+16,LESSON.DONE)
  eq.equal(openShop(s,k),false);eq.equal(s.lessons[k+16],LESSON.DONE)
 }
})

const {chapters,errands,recollections,sceneLines}=require('../src/ferry.js')
test('旧档从第二回续接，已开的铺子、做过的单子和人物选择都保留',()=>{
 const s=getYard()
 openShop(s,1);run(s,1,1)
 delete s.ferry
 const before=JSON.stringify(s.stores)
 eq.ok(valid(s));eq.deepEqual(voyage(s),[0])
 eq.ok(!moveStory(s,2,0));eq.ok(moveStory(s,1,1));eq.ok(moveStory(s,2,0))
 eq.equal(JSON.stringify(s.stores),before)
 eq.ok(!openShop(s,1));eq.ok(!moveStory(s,2,0))
 for(const value of [null,'2',[1],[0,2],[0,1,1],Array(9).fill(0)])eq.ok(!valid({...s,ferry:value}))
})
test('两种开局都可走完八回，能回看自己选的答复，掌柜交钥匙后无须开启自动',()=>{
 for(const f of [0,1]){
  const s=fresh()
  function forward(n){
   const c=n===1||n===3?f:0
   eq.deepEqual(tasks(s),[]);eq.ok(moveStory(s,n,c));eq.ok(!moveStory(s,n,c))
   eq.deepEqual(voyage(JSON.parse(JSON.stringify(s))),s.ferry)
   eq.ok(valid(s))
  }
  forward(0);eq.ok(!moveStory(s,1,f));run(s,1);eq.ok(story(s,0,f));assign(s,0,0)
  eq.ok(build(s,f));run(s,2);eq.ok(story(s,2-f,f))
  eq.ok(build(s,1-f));run(s,2);eq.ok(story(s,1+f,f));eq.ok(story(s,3,f))
  eq.match(shopLock(s,1),/主线/);forward(1)
  const both=(k)=>f?[k,k+1]:[k+1,k]
  const trade=k=>{run(s,3);eq.ok(openShop(s,k));run(s,1,k)}
  trade(both(1)[0]);forward(2);trade(both(1)[1])
  for(const j of [3,4,5]){eq.ok(build(s,j));run(s,9)}
  s.dishes=[{name:'竹筒饭',on:true,price:6,sign:5,num:1,sold:0}]
  s.paintings=[{name:'书',pic:'data:image/png;base64,AA==',sign:5,hung:true}]
  run(s,1)
  trade(both(3)[0]);forward(3);trade(both(3)[1])
  eq.ok(!partyLock(s));s.party=true;s.feastTea=f
  eq.ok(!moveStory(s,4,0))
  for(let i=0;i<4;i++){assign(s,i,0);run(s,2);eq.ok(story(s,i,f))}
  forward(4)
  s.garden={type:1,seat:s.seats}
  s.dishes.push({name:'酒',drink:true,sign:5,num:1,sold:0,price:10,on:true})
  run(s,1);trade(both(5)[0]);eq.ok(!moveStory(s,5,0));trade(both(5)[1]);forward(5)
  eq.ok(!moveStory(s,6,0))
  for(let i=0;i<4;i++){assign(s,i,0);run(s,3);eq.ok(story(s,i,0))}
  forward(6);forward(7);eq.ok(!moveStory(s,8,0))
  eq.ok(!s.stores.some(p=>p.auto))
  const ending=sceneLines(6,s.ferry,s.members,f)
  for(const pair of recollections)eq.ok(ending.includes(pair[f]))
  eq.match(JSON.stringify(sceneLines(4,s.ferry,s.members,f)),f?/破壶/:/高凳/)
  eq.equal(chapters.length,8);eq.equal(errands.length,7)
  run(s,1);eq.ok(s.stores.every(p=>p.orders))
 }
})


const test=require('node:test'),assert=require('node:assert/strict')
const {fishStage,spot,fishType,riverFish}=require('../src/river.js')
const {stringAt}=require('../src/instrument.js')
const {winningStones}=require('../src/craftart.js')
const {cloudPose}=require('../src/cloudhands.js')

test('只抛一次，漂尖先动再沉，错过一轮还会咬',()=>{
 assert.equal(fishStage(-1),'idle')
 assert.equal(fishStage(0),'flying')
 assert.equal(fishStage(.739),'flying')
 for(const t of [0,12.5,25,1250]){
  if(t)assert.equal(fishStage(t),'wait')
  for(const [offset,phase] of [[.74,'wait'],[2.999,'wait'],[3,'nibble'],[4.499,'nibble'],[4.5,'bite'],[10.499,'bite'],[10.5,'left'],[12.499,'left']]){
   assert.equal(fishStage(t+offset),phase)
  }
 }
})
test('拖出画框也落在水里，近处和远处各有鱼可看',()=>{
 assert.deepEqual(spot(-2,-2),{x:64,y:83})
 assert.deepEqual(spot(410,300),{x:335,y:169})
 assert.deepEqual(spot(100.3,130.6),{x:100,y:131})
 assert.equal(fishType(0,83),0)
 assert.equal(fishType(0,169),0)
 const shoal=y=>new Set(Array.from({length:100},(_,n)=>riverFish[fishType(n,y)][0]))
 assert.deepEqual(shoal(125),new Set(['小鲫鱼','翘嘴鲌','青鱼']))
 assert.deepEqual(shoal(126),new Set(['小鲫鱼','鳑鲏','红鲤']))
})
test('云手一轮 24 秒，两侧同幅换重心，收势回到起点',()=>{
 assert.deepEqual(cloudPose(0),cloudPose(24))
 assert.equal(cloudPose(0).a,0)
 assert.equal(cloudPose(8).shift,-1)
 assert.equal(cloudPose(16).shift,1)
 for(let i=1;i<=240;i++){
  const p=cloudPose(i/10),prev=cloudPose((i-1)/10)
  for(const key of ['a','shift','sweep'])assert.ok(Math.abs(p[key]-prev[key])<.05)
 }
})
test('七根弦按最近位置选取，滑出琴面不越界',()=>{
 for(let i=0;i<7;i++)for(const d of [-8,0,8])assert.equal(stringAt(63+17*i+d),i)
 assert.equal(stringAt(-12),0)
 assert.equal(stringAt(260),6)
})
test('五子棋只圈出同色胜线，左右两端不能跨行相连',()=>{
 for(const row of [[0,1,2,3,4],[0,9,18,27,36],[0,10,20,30,40],[36,28,20,12,4]]){
  const moves=row.flatMap((c,i)=>[c,80-i*2])
  assert.deepEqual(winningStones(moves),row)
  assert.deepEqual(winningStones([60,...moves]),row)
 }
 assert.deepEqual(winningStones([6,30,7,31,8,32,9,33,10]),[])
 assert.deepEqual(winningStones([0,1,2,3,4]),[])
})

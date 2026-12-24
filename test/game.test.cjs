
const test=require('node:test'),eq=require('node:assert/strict')
const {fresh,nextStory,story,assign,canAuto,toggleAuto,startPrice,serve,advance,build,shopLock,openShop,partyLock,valid}=require('../src/world.js')
const run=(s,n,k=0)=>{for(let i=0;i<n;i++){eq.ok(serve(s,k));eq.ok(valid(JSON.parse(JSON.stringify(s))))}}
function getYard(first=1){
 let s=fresh()
 eq.equal(nextStory(s,0),-1);run(s,1)
 eq.equal(s.coins,16);eq.ok(build(s,first));eq.ok(!build(s,1-first));run(s,2)
 eq.ok(build(s,1-first));run(s,2);eq.ok(story(s,0,0));eq.ok(story(s,1,1));eq.ok(story(s,2,0));eq.ok(story(s,3,1));return s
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
  let n=s.seats;advance(s,14);eq.equal(s.seats,n+1)
  eq.ok(assign(s,i,1));eq.ok(!canAuto(s,1));eq.ok(!s.stores[0].auto)
  let x=s.coins;run(s,1,1);eq.equal(s.coins,x+(i===1?11:6));eq.ok(canAuto(s,1))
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
 run(s,1);eq.ok(s.paintings[0].seen);eq.equal(s.dishes[0].num,1);run(s,2);eq.equal(s.coins,cash+price*3+20)
 s.dishes[0].on=true;run(s,1);s.garden={seat:0,type:1}
 for(let j=1;j<7;j++){run(s,3);eq.ok(openShop(s,j),String(j));eq.equal(openShop(s,j),false);run(s,1,j)}
 eq.ok(valid(s))
})
test('拒绝损坏和重复派店存档',()=>{
 eq.ok(valid(fresh()))
 for(let corrupt of [null,{}, {format:2}, {...fresh(),coins:-1}, {...fresh(),known:['abc']}, {...fresh(),members:[]}])eq.ok(!valid(corrupt))
 let s=getYard();s.stores[1].open=true;s.stores[0].staff=1;s.stores[1].staff=1;eq.ok(!valid(s))
})

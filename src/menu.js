
// Menus are optional on old saves. Reads and previews must never restock a shelf.
const menu=((M)=>{
 const towns=()=>typeof module!=='undefined'?require('./customers'):{blends,leafCount,neighbors,teaRequest,nextGuest,recordOf}
 const jobs=()=>typeof module!=='undefined'?require('./crafts'):{jobList,jobSpec}
 const titles=[[],['短竿','中竿','长竿'],['连五棋谱','拦白棋谱'],['蛋炒饭','白粥','面条','竹筒饭'],['花枝笺','雨滴笺','小舟笺'],
  ['栀子花束','喜烛花束','三色花束','并蒂花束','锦缎花束'],['米香桂酿','青梅酿','三味酒','糯米清酿','桂花梅酿']]
 const size=k=>k?titles[k].length:8
 const ready=(s,k)=>{const p=s.stores[k],m=s.members[p.staff];return !!(p.open&&m?.stage>=2&&m.work[k])}
 function init(k){return {qty:Array(size(k)).fill(k?3:6),off:[],allow:[],assist:false,seconds:0,history:[]}}
 function data(s,k){return s.stores[k].supply??=init(k)}
 function list(s,k){
  const p=s.stores[k],a=p.supply||init(k),t=towns()
  const names=k?titles[k]:t.blends.slice(0,t.leafCount(s)).map(x=>x[0])
  const rows=names.map((name,i)=>({key:'b'+i,name,i,count:a.qty[i],basic:true}))
  if(k===5)M.flowers.forEach((name,i)=>{
   const h=s.harvest
   if(h)rows.push({key:'f'+i,i,name,icon:i+2,count:h.shop[i],left:h.cut[i],price:9})
  })
  if(k===4)s.paintings.forEach((a,i)=>{
   if(!a.sold)rows.push({key:'a'+i,i,name:'《'+a.name+'》',pic:a.pic,count:+!!a.listed,left:+!a.listed,price:24,sign:a.sign})
  })
  if(k===3||k===6)s.dishes.forEach((d,i)=>{
   if(M.atShop(d)===k)rows.push({key:'d'+i,i,name:d.name,count:d.stock||0,left:d.num,price:d.price,recipe:d.recipe,hold:!!(d.trial||d.on)})
  })
  return rows.map(x=>({...x,on:!a.off.includes(x.key),allow:a.allow.includes(x.key)}))
 }
 const available=x=>x.on&&x.count>0
 function alter(s,k,key,action){
  if(!s.stores[k]?.open)return false
  const x=list(s,k).find(v=>v.key===key)
  if(!x||x.pic)return false
  if(action==='prep'){
   if(!x.basic||x.count>=9)return false
   data(s,k).qty[x.i]=Math.min(x.count+3,9)
  }else{
   if(action!=='off'&&(action!=='allow'||x.basic||!ready(s,k)))return false
   const a=data(s,k)[action],j=a.indexOf(key)
   if(j<0)a.push(key);else a.splice(j,1)
  }
  return true
 }
 function shift(s,k){
  if(!ready(s,k))return false
  const a=data(s,k);a.assist=!a.assist;a.seconds=0
  return true
 }
 function restock(s,k,dt){
  const a=s.stores[k].supply
  if(s.paused||!a?.assist||!ready(s,k))return
  a.seconds+=dt
  if(a.seconds<10)return
  a.seconds%=10
  // A craft may be transferred, never recreated. A reserved dish stays in the yard.
  const x=list(s,k).filter(x=>x.on&&(x.basic?x.count<2:!x.count&&x.left&&x.allow&&!x.hold))
   .sort((a,b)=>a.count-b.count||Number(a.basic)-Number(b.basic))[0]
  if(!x)return
  if(x.basic)alter(s,k,x.key,'prep')
  else if(!M.stock(s,k,x.i,true))return
  return x.name
 }
 // A lunch ordered at the tea stall occupies its own seat, with its own bill.
 function pickup(s){
  if(s.scatter||s.sign<0)return
  const i=s.dishes.findIndex(d=>d.on&&d.sign===s.sign&&d.num>0)
  if(i<0)return
  const d=s.dishes[i]
  return {key:'p'+i,i,name:d.name,count:d.num,price:d.price,recipe:d.recipe,pickup:true,who:['老先生','船夫','晨练师傅','花贩','米铺掌柜','写字先生'][s.sign]}
 }
 // Match a visitor's taste to today's stock. Rotate ties rather than draining the first dish.
 function fit(k,row,x){
  if(k===3){
   const taste=x.recipe??(/葱油|淋油|葱香/.test(x.name)?1:/酱|醋|腌|酸|萝卜|笋片/.test(x.name)?2:/汤|粥|米糕/.test(x.name)?0:3)
   return [[1,3],[0],[2],[3],[2,1]][row].indexOf(taste)
  }
  if(k===5)return [[2],[0,1],[1,0],[2,0],[1,2]][row].indexOf(x.i)
  if(k===6)return [[1,0],[0],[1,0],[0],[1]][row].indexOf(+x.name.includes('桂'))
  if(k===4)return [[5,0],[1,5],[2,4],[3],[1,0]][row].indexOf(x.sign)
  return -1
 }
 function select(s,k,opts={}){
  const p=s.stores[k],n=p.orders,t=towns(),j=jobs()
  if(!p.open)return null
  const choices=list(s,k).filter(available)
  if(!k){
   if(!opts.pair&&opts.invite==null&&pickup(s))return pickup(s)
   if(!choices.length)return null
   if(!s.seats)return choices.find(x=>x.i===0)||null
   if(opts.pair)return choices.find(x=>x.i===opts.pair.q[2])||null
   const id=t.nextGuest(s,0,opts.invite)
   const ids=opts.invite!=null?[id]:[id,...t.neighbors.map((_,i)=>i).filter(i=>t.neighbors[i].tea[0][2]<t.leafCount(s))]
   for(const i of ids){
    const x=choices.find(x=>x.i===t.teaRequest(s,i)[2])
    if(x)return {...x,id:i,who:t.neighbors[i].name}
   }
   if(opts.invite!=null)return null
   return {...choices[n%choices.length],walk:true,id:-1,who:'赶船的茶客'}
  }
  if(!choices.length)return null
  if(opts.personal){
   const id=t.nextGuest(s,k,opts.invite)
   if(id>=0){
    const o=j.jobSpec(k,n,id,t.neighbors[id],t.recordOf(s,id).job===2)
    const b=choices.find(x=>x.key==='b'+(k>=5?+(k===6):o.target[0]))
    if(b)return {...b,id,who:o.who,seq:n}
    if(opts.invite!=null)return null
   }
  }
  const len=j.jobList[k].length,seq=p.supply?.next??n
  const custom=choices.filter(x=>!x.basic)
  for(let i=0;i<len;i++){
   const row=(seq+i)%len,req=j.jobList[k][row],wanted=k>=5?row:req[3]
   const base=choices.find(x=>x.key==='b'+wanted)
   const specials=custom.filter(x=>fit(k,row,x)>=0).sort((a,b)=>fit(k,row,a)-fit(k,row,b)||a.name.localeCompare(b.name,'zh'))
   const same=specials.filter(x=>fit(k,row,x)===fit(k,row,specials[0]))
   const item=same.length&&(!base||Math.floor(seq/len)%2===0)?same[Math.floor(seq/len/2)%same.length]:base
   if(item)return {...item,id:-1,who:req[0],seq:seq+i,row}
  }
  // A painting with an unusual dedication may have no regular buyer.
  return custom.length?{...custom[n%custom.length],id:-1,who:'过桥的客人',seq}:null
 }
 function sell(s,k,plan){
  if(!plan)return null
  const x=plan.pickup?pickup(s):list(s,k).find(x=>x.key===plan.key&&available(x))
  if(!x||x.key!==plan.key||x.name!==plan.name||x.pic!==plan.pic)return null
  const a=data(s,k),i=x.i
  if(x.basic)a.qty[i]--
  else if(k===4)Object.assign(s.paintings[i],{listed:false,sold:true,hung:false})
  else if(k===5)s.harvest.shop[i]--
  else{
   const d=s.dishes[i]
   if(x.pickup){d.num--;if(!d.num)d.on=false}
   else d.stock--
   d.sold++
   if(d.drink)s.soldDrink=true
   else if(!d.tea)s.shopSales++
  }
  if(k&&plan.id===-1)a.next=plan.seq+1
  const who=plan.who||'头一桌'
  a.history.unshift({who,name:x.name})
  a.history.length=Math.min(3,a.history.length)
  return {...x,who,count:x.count-1}
 }
 function valid(s,k){
  const p=s.stores[k],a=p.supply
  if(a===undefined)return true
  const vec=(v,fn)=>Array.isArray(v)&&v.every(fn)&&new Set(v).size===v.length
  const rows=key=>typeof key==='string'&&/^[bfd](0|[1-9]\d*)$/.test(key)&&
    (key[0]==='b'?+key.slice(1)<size(k):key[0]==='f'?k===5&&+key.slice(1)<3:[3,6].includes(k)&&s.dishes[+key.slice(1)]&&M.atShop(s.dishes[+key.slice(1)])===k)
  return !!a&&p.open&&typeof a.assist==='boolean'&&(!a.assist||ready(s,k))&&Number.isFinite(a.seconds)&&a.seconds>=0&&a.seconds<10&&
   (a.next===undefined||Number.isSafeInteger(a.next)&&a.next>=0&&a.next<Number.MAX_SAFE_INTEGER-10)&&
   Array.isArray(a.qty)&&a.qty.length===size(k)&&a.qty.every(q=>Number.isInteger(q)&&q>=0&&q<=9)&&
   vec(a.off,rows)&&vec(a.allow,key=>rows(key)&&key[0]!=='b')&&Array.isArray(a.history)&&a.history.length<=3&&a.history.every(x=>typeof x?.who==='string'&&typeof x.name==='string')
 }
 return {list,available,select,sell,alter,shift,ready,restock,valid,pickup}
})(typeof module!=='undefined'?require('./market.js'):market)
if(typeof module!=='undefined')module.exports=menu

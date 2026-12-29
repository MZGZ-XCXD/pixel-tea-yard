
const produceMarket=typeof module!=='undefined'?require('./market.js'):market
const trading=typeof module!=='undefined'?require('./menu.js'):menu
const supplies=typeof module!=='undefined'?require('./workshop.js'):workshop
const VERSION="0.11.0", KEY="pixel-tea-yard:save:1"
const folks=[
 {name:'阿禾',color:'#287365',trait:'心细，记得住客人的口味',talent:'认熟客',shops:[0,3,5],where:'茶摊前',why:'开张，接完第一席',title:['靠窗的位子','该不该记进账本','一页旧账'],
 lines:[
 ['有个姑娘常来茶摊搭手。她蹲在窗下，把高凳腿上缠的旧布紧了紧。','我叫阿禾。从前我娘在隔壁摆摊，您外婆常让我来灌水。开张那天揉膝盖的客人，坐了这张凳子才缓过来。您往后还开门吗？我想留下搭把手。','开。靠窗这桌交给你','留下来，跟我学做生意'],
 ['阿禾从袖里摸出两张折得小小的纸。','您瞧，左边记着谁爱喝淡茶，右边记着谁腿脚不便，要坐高凳。我歇着的时候，换个人也好招呼。可管钱的人都能翻账本，把这些写进去，合适么？','另缝一本，你替我收好','别写进账里，你当面教新人'],
 ['她摊开娘留给她的旧账。纸背上画着一张长凳。','头一回守摊，我数了五遍钱，客人还在门口站着。娘就给我画了这个。如今换我看店，您猜我头一个要请谁坐下？','请阿禾当掌柜','过会儿再交钥匙']],
 replies:['那我再缝个软垫。您外婆回来也用得上。','那我从认人开始学。','这本我自己收着，不叫旁人翻。','成。第一件，别急着往人家碗里添满。','您去坐会儿，靠窗那张我一直给您留着。'],idle:'壶里还有半盏。您要不要坐会儿？',master:'您要的那杯，温着呢。'},
 {name:'小满',color:'#365b8c',trait:'爱琢磨物件，记得个子矮的客人',talent:'巧手修整',shops:[1,2,5],where:'渡口',why:'修木台，挂渡口热茶留一桌',title:['够不着的竹竿','两道刻痕','没挂签的那一根'],
 lines:[
 ['一个束蓝头巾的少年在渡口补网。船夫家的兄弟俩踮脚够竹竿，他顺手把架子往下挪了挪。','小个子也能自己挑竿啦！东家，我叫小满。网眼我都补得齐，店里的细活也能试试吧？','帮孩子们挑一挑','先跟我学待客'],
 ['小满喊你去看渡口的竿架。两道新刻痕，一高一矮，是照船夫家两个孩子的肩头量的。','架子降到这道，弟弟也够得着。可我舅刚来拿竿，差点儿闪了腰。东家，锯到哪儿？','照弟弟的个头锯，长竿靠墙','别锯了，高低各钉一层'],
 ['小满替渡口的竹竿削了号签。你数了两回，总少一张。','没漏！这根是我新削的，给您的。您天天带我，自己有几回能坐下钓鱼？生意我看着，竿您拿走，成不成？','把钥匙递给小满','过会儿再交钥匙']],
 replies:['那根沉的别给弟弟，手腕得酸。','好嘞！先问人家想做什么。','明儿我再磨一磨边角。','对啊，大人也省得弯腰了。','成！这根我搁门后，谁来借也不给。'],idle:'这回试试短的？拿起来不累。',master:'东家，您的竿还在老地方。'},
 {name:'兰芷',color:'#88547d',trait:'话少，落笔前爱听完一段故事',talent:'识墨辨色',shops:[2,4,5],where:'茶棚',why:'搭茶棚，挂树下清谈留一桌',title:['借一方桌角','落款','留白的半扇门'],
 lines:[
 ['茶棚角落，姑娘把散落的棋子描在旧纸上。纸边露出半只偷棋的猫爪。','我替书局抄过六年书。难得今日能画只猫。掌柜的，若准我留下，我也想学着和人打交道。','拿张新纸给她','请她替客人记一盘棋'],
 ['兰芷在一张笺纸前停了许久。','有人订了张笺送给故友，说不出要什么花，只说从前一起避过雨。我想在纸边添一把伞。','伞下留两双鞋','只画雨滴，让他自己填'],
 ['兰芷在门上描了半幅花枝，另一半还空着。门外有人喊她的名字，她回了声“明早来取”。','抄了六年书，落款都是旁人的名字。头一回有人点名等我的画。掌柜的，这边的生意让我接吧。只求您把剩下半扇门留给我。','连钥匙一起交给她','过会儿再交钥匙']],
 replies:['那……我就不客气了。','这局我记得。第七手，他悔过一回。','一双向里，一双向外。刚好。','嗯。想说的话，得留给他。','等春天过去了，这里还会有一树花。'],idle:'那枝花，先别挪。影子正好。',master:'今儿有人问，那半扇门卖不卖。'},
 {name:'老陆',color:'#a1512e',trait:'爱说笑，掂得准火候和分量',talent:'掌火调味',shops:[0,3,6],where:'街口',why:'茶摊累计接待 5 席',title:['一只空饭篮','脆的那半边','灶头的旧勺'],
 lines:[
 ['来送饭的老船工天天打你门前过。今天他掀开空饭篮底下的荷叶，露出一个饭团。','大伙儿叫我老陆。跑了二十年船，谁没吃饭，一瞧就知道。东家，别拿茶顶着。您要管我一顿晚饭，往后灶上的活儿我包了，成吗？','成，先把饭团分了','留下吧，今晚我做顿热饭'],
 ['老陆端着两碗饭，一碗松软，一碗焦脆，笑眯眯地叫你猜哪碗先卖完。','赶早船的老两口都爱吃锅巴。老头说让给老太太，老太太又推回来。昨儿推着推着，凉了。您给出个主意？','多煎一片，一人一碗','分两碗，都藏在饭底'],
 ['老陆从行李里翻出一把弯了柄的木勺，递给你看。','我师父给的。头回上船，满勺热油全浇在鞋面上，打那儿起我就记住了，舀八分。老两口的小孙子想跟我学。东家，您交家店给我管，我也过回当师父的瘾？','挂好木勺，交出钥匙','过会儿再交钥匙']],
 replies:['这下好了，谁也别想独吞。','哈！这顿可轮着我坐下了。','有道理。好吃的哪能嫌多。','让他俩各自偷偷乐一回。','灶上有我守着，去吧！'],idle:'听，这响声。锅巴马上就好。',master:'今儿的饭，您爱吃的那口我留了。'}
]
const places=[
 ['茶摊',0,'歇脚茶','先为路过的客人沏壶热茶。',0],
 ['渡口竿铺',7,'租一根竹竿','两个孩子踮着脚轮着用一根竿。船夫说，岸边的棚子倒能挂七八根。',80],
 ['树下棋铺',4,'借一张棋桌','茶客拿黑豆白豆摆了一盘棋，老先生护住碟子不肯让人下锅。',80],
 ['灶边饭铺',8,'包一份热饭','米铺掌柜带来一张赶船人的饭单。灶房外开扇小窗，正好递饭。',144],
 ['笺画铺',5,'订一张花笺','写字先生在廊下看了许久，想给学生捎一叠这样的花笺。',144],
 ['篱边花铺',4,'扎一束鲜花','小聚散了，客人还不肯走。他想把桌上这束春色也带回家。',208],
 ['桂香酒坊',1,'替客人封坛','邻村捎来一船空坛子，托你替大伙照看新酒。',208]]
const builds=[
 ['茶棚',16,4,'老先生卷起棋谱，等着树荫下那张桌子。','树下清谈'],
 ['木台',16,7,'修好旧桩，船夫愿意把竹竿借你。','渡口热茶'],
 ['石坪',48,2,'整平后院，跟着晨练师傅打一段云手。','晨练茶'],
 ['花圃',48,4,'从花贩那里接过一小包种子。','花市茶'],
 ['灶房',96,8,'焖饭、拌小菜，慢慢学会酿酒。','早市茶'],
 ['书屋',96,5,'练字，画眼前的风景，听一段琴。','书会茶']]
const arts=['茶','棋','钓','拳','花','米','书','柴','油','盐','酱','醋','酒','画','诗','琴']
const artNames=['品茶','五子棋','看漂钓鱼','太极云手','种花','煮饭','写字','拨柴','淋油','腌菜','调酱','点醋','酿酒','画景','题诗','抚琴']
// Old yards keep their hires, shops and orders. Only the prologue is already behind them.
function voyage(s){return s.ferry??(s.seats||s.tutorial?[0]:[])}
const shopChapter=[0,2,2,3,3,5,5], sponsor=[0,1,2,3,2,2,3]
function tasks(s,n=voyage(s).length){
 const out=[], need=(text,link)=>out.push([text,link])
 function meet(i,rank=1){
  const m=s.members[i],f=folks[i]
  if(m.stage>=rank)return
  if(!enter(s)[i])return need(f.name+' · '+f.why,(i===1||i===2)&&!has(s,2-i)?'build':'tea')
  if(nextStory(s,i)>=0)return need('找'+f.name+'聊「'+f.title[m.stage]+'」','story:'+i)
  let k=job(s,i)
  need(k<0?'给'+f.name+'安排一家店':'带'+f.name+'再做 '+Math.max(0,(m.stage===1?2:5)-m.xp)+' 单，再聊聊',k<0?'person:'+i:k?'shop:'+k:'tea')
 }
 function order(k){
  const p=s.stores[k]
  if(!p.orders)need(places[k][0]+(p.open?' · 接第一单':' · 开张，接一单'),'shop:'+k)
 }
 if(n===1){
  if(!s.seats)need('在茶摊招呼第一桌','tea')
  else meet(0)
  if(!s.visited[0]&&!s.visited[1])need(has(s,0)||has(s,1)?'挂树下清谈或渡口热茶，留桌接一席':'先搭茶棚或修木台',has(s,0)||has(s,1)?'tea':'build')
 }
 if(n===2){
  for(const b of [0,1]){
   if(!has(s,b))need('修好'+builds[b][0],'build')
   else if(s.visited[b]<2)need('挂「'+builds[b][4]+'」留桌 · '+s.visited[b]+'/2','tea')
   if(s.visited[b])meet(2-b)
  }
  if(!s.stores[1].orders&&!s.stores[2].orders)need('竿铺或棋铺，任选一家开张并接一单','shops')
 }
 if(n===3){
  meet(3);order(1);order(2)
  if(!s.stores[3].orders&&!s.stores[4].orders)need('饭铺或笺画铺，任选一家开张并接一单','shops')
 }
 if(n===4){
  order(3);order(4)
  if(!s.party)need('在茶摊办一场开院小聚','party')
  folks.forEach((f,i)=>meet(i,2))
 }
 if(n===5){order(5);order(6)}
 if(n===6)folks.forEach((f,i)=>meet(i,3))
 return out
}
function moveStory(s,n,c){
 if(n!==voyage(s).length||n>=8||tasks(s,n).length||!(c===0||c===1&&(n===1||n===3)))return false
 s.ferry=[...voyage(s),c]
 return true
}
function fresh(){
 return {format:1,coins:0,seats:0,base:0,built:[],visited:[0,0,0,0,0,0],sign:-1,scatter:false,party:false,partyName:'闲来小院',paused:false,datetime:0,sky:0,
  members:folks.map(()=>({stage:0,xp:0,history:[],work:Array(7).fill(0)})),
  stores:places.map((p,i)=>({open:i===0,supply:i?undefined:trading.initial(0),staff:-1,auto:false,elapsed:0,orders:0,net:0})),lastOpen:-3,ledger:[],moneyIn:0,
  known:[],garden:null,dishes:[],brewing:null,paintings:[],tea:'',fish:0,wins:0,chess:[],redraw:0,shopSales:0,soldDrink:false,options:{motion:true,sound:false},street:false,stamp:0}
}
const includes=(a,k)=>a.includes(k)
const has=(s,k)=>includes(s.built,k),skill=(s,k)=>includes(s.known,k)
function enter(s){return [s.seats>=1,has(s,1)&&s.visited[1]>0,has(s,0)&&s.visited[0]>0,s.seats>=5]}
function role(m){return ['初识','学徒','伙计','掌柜'][m.stage]}
function nextStory(s,i){
 const m=s.members[i];if(!enter(s)[i])return -1
 return [0,2,5,Infinity][m.stage]<=m.xp?m.stage:-1
}
function story(s,i,choice){
 let step=nextStory(s,i),m=s.members[i]
 if(step<0||step===2&&choice===1)return false
 m.stage++; m.history.push(choice)
 if(m.stage===3&&!s.lessons?.[23])markLesson(s,23)
 log(s,folks[i].name+' · '+folks[i].title[step],0);return true
}
function log(s,text,money){
 s.coins+=money;if(money>0)s.moneyIn+=money
 s.ledger.unshift({text,money,seat:s.seats})
 if(s.ledger.length>55)s.ledger.pop()
}
function job(s,i){return s.stores.findIndex(p=>p.staff===i)}
function assign(s,i,k){
 if(!s.members[i]?.stage ||!Number.isInteger(k)||k< -1||k>=0&&!s.stores[k]?.open)return false
 const prev=job(s,i)
 if(prev===k)return false
 const other=k>=0?s.stores[k].staff:-1
 for(const [n,id] of [[prev,other],[k,i]])if(n>=0){
  Object.assign(s.stores[n],{staff:id,auto:false,elapsed:0})
  supplies.reset(s,n,true)
  if(s.stores[n].supply)Object.assign(s.stores[n].supply,{assist:false,seconds:0})
 }
 log(s,folks[i].name+(k===-1?'回院歇息':'去'+places[k][0])+(other<0?'':'，'+folks[other].name+(prev<0?'回院':'换去'+places[prev][0])),0)
 return true
}
function canAuto(s,k){let p=s.stores[k],m=s.members[p?.staff];return !!(p?.open&&m?.stage===3&&m.work[k]>0)}
function toggleAuto(s,k){
 if(!canAuto(s,k))return false
 const p=s.stores[k];p.auto=!p.auto;return true
}
function expBonus(s,k){
 let i=s.stores[k].staff
 return i<0?0:folks[i].shops.includes(k)?(s.members[i].stage===3?5:3):0
}
function startPrice(s,k){
 return (k===0?16+s.built.reduce((a,n)=>a+(n<2?8:4),0)+(s.scatter?4:0)+(s.party&&!s.scatter?4:0):6)+expBonus(s,k)
}
function canBuild(s,k){
 if(!builds[k]||has(s,k))return '已经修好'
 if(s.seats===0)return '先接一席茶'
 if(k===2||k===3){if(Math.max(s.visited[0],s.visited[1])<2)return '清谈或渡口，同一招牌留桌两次'}
 if(k>=4&&(s.seats<8||s.built.length<2||s.visited.filter(Boolean).length<2))return '接满8席，修两处，招待两类熟客'
 return ''
}
function build(s,k){
 if(canBuild(s,k)||s.coins<builds[k][1])return false
 s.built.push(k);checkPartyLesson(s);s.sign=k;s.scatter=false;log(s,'修好'+builds[k][0],-builds[k][1]);return true
}
function shopLock(s,k){
 if(!places[k]||s.stores[k].open)return '已开张'
 if(voyage(s).length<shopChapter[k])return '先读完主线第'+['','一','二','三','四','五'][shopChapter[k]]+'回'
 if(!s.members[sponsor[k]].stage)return '请'+folks[sponsor[k]].name+'入伙'
 if(s.seats<5)return '茶摊接满 5 席'
 if(s.seats<s.lastOpen+3)return `再接 ${s.lastOpen+3-s.seats} 席茶`
 return ['',s.visited[1]<2?'渡口热茶留桌两次':'',s.visited[0]<2?'树下清谈留桌两次':'',
 !s.shopSales?'卖出一份饭菜':'',!s.paintings.some(x=>x.seen)?'挂一幅作品，请熟客来看并问价':'',
 !(s.party&&s.garden)?'办过小聚并种花':'',!(s.party&&s.soldDrink)?'办过小聚并卖出自酿酒':''][k]
}
function openShop(s,k){
 if(shopLock(s,k)||s.coins<places[k][4])return false
 s.stores[k].open=true;s.stores[k].supply=trading.initial(k);markLesson(s,16+k);s.lastOpen=s.seats;log(s,places[k][0]+'开张',-places[k][4]);return true
}
function partyLock(s){
 if(s.party)return '已经办过开院小聚'
 if(s.seats<15||s.built.length<3||s.visited.filter(x=>x>=2).length<2)return '接满15席，修好三处，至少两位熟客各来两次'
 return ''
}
// 0–15 are the hobbies. 16 is the courtyard party, 17–22 shops, 23 the keys.
const LESSON={NEW:1,DONE:2,SKIPPED:3,AGING:4,LATER:5}
function markLesson(s,n,value=LESSON.NEW){
 if(!s.lessons)s.lessons=Array(24).fill(0)
 while(n>=s.lessons.length)s.lessons.push(0,0)
 s.lessons[n]=value
}
function learn(s,n){if(!skill(s,n)){s.known.push(n);markLesson(s,n);return artNames[n]}return ''}
function checkPartyLesson(s){if(!s.lessons?.[16]&&!partyLock(s))markLesson(s,16)}
function serve(s,k,good=false,bonus=0,plan=trading.select(s,k)){
 const p=s.stores[k]
 if(!p?.open||s.paused)return null
 const sale=trading.sell(s,k,plan)
 if(!sale)return null
 good=good&&s.seats>0&&sale.basic
 if(!sale.basic)bonus=0
 let amt=sale.basic?startPrice(s,k)+(good?2:bonus):sale.price+expBonus(s,k)
 let note=' · '+sale.who+'点了'+sale.name,freshArt='',vis=-1
 const before=s.members.map((m,i)=>nextStory(s,i))
 if(k===0){
  s.seats++
  if(s.seats===1)freshArt=learn(s,0)
  if(s.sign>=0&&!s.scatter){
   vis=s.sign;s.visited[vis]++
   freshArt=learn(s,vis+1)||freshArt
   let line=vis===4?[7,8,9,10,11,12]:vis===5?[13,14,15]:[]
   if(line.length&&s.visited[vis]>=3&&!freshArt){
    const pick=line.find(n=>!skill(s,n));if(pick)freshArt=learn(s,pick)
   }
   let sample=s.dishes.find(x=>x.sign===vis&&x.trial&&x.num>0)
   if(sample){sample.trial=false;sample.tasted=true;note+=' · 尝了'+sample.name}
   const art=s.paintings.find(x=>x.hung&&!x.seen&&!x.sold&&x.sign===vis)
   if(art){art.seen=true;note+=' · 有人问画价'}
  }
 }
 const extra=sale.pickup?{money:0,text:''}:produceMarket.settle(s,k)
 amt+=extra.money;note+=extra.text
 p.orders++;p.net+=amt;p.elapsed=0
 if(p.staff>=0){let m=s.members[p.staff];m.work[k]++;if(m.stage<3)m.xp++}
 const news=s.members.findIndex((m,i)=>nextStory(s,i)>=0&&before[i]<0)
 log(s,(k===0?(vis>=0?builds[vis][4]:s.scatter?'散座':'歇脚茶'):places[k][0])+(bonus?' · 赏钱 '+bonus+' 文':good?' · 合心意':'')+note,amt)
 if(k===0)checkPartyLesson(s)
 return {amt,note,extra,sale,freshArt,news,learned:freshArt?s.known.at(-1):-1}
}
function advance(s,dt,working=-1){
 if(s.paused)return []
 let events=[]
 s.datetime+=dt
 s.stores.forEach((p,k)=>{
  if(k===working)return
  const prepared=supplies.advance(s,k,dt,log)
  if(prepared)(events.prepared??=[]).push({k,prepared})
  if(!p.auto||!canAuto(s,k))return
  p.elapsed+=dt
  const duration=k===0?14:18
  if(p.elapsed>=duration){
   p.elapsed=0
   const sale=serve(s,k)
   if(sale)events.push(sale)
  }
 })
 return events
}
function valid(s){
 const num=x=>Number.isSafeInteger(x)&&x>=0
 if(!s||s.format!==1||s.privateWine!==undefined&&!num(s.privateWine)||typeof s.tea!=="string"||!["","桂花茶","浓茶","嫩叶清茶"].includes(s.tea)||![s.coins,s.seats,s.moneyIn,s.fish,s.wins,s.shopSales].every(num))return false
 if(s.ferry!==undefined&&(!Array.isArray(s.ferry)||s.ferry.length>8||s.ferry.some((c,n)=>c!==0&&!(c===1&&(n===1||n===3)))))return false
 if(s.town!==undefined&&(!Array.isArray(s.town)||s.town.length!==8||!s.town.every(r=>r&&num(r.visits)&&r.visits<=s.seats&&num(r.job)&&r.job<=2&&num(r.last)&&r.last<=6&&(r.visits?num(r.tea)&&r.tea<8:r.tea===-1&&!r.job&&!r.last))))return false
 if(s.pairs!==undefined&&(!num(s.pairs)||s.pairs>15))return false
 if(s.feastTea!==undefined&&s.feastTea!==0&&s.feastTea!==1)return false
 if(s.lessons!==undefined&&(!Array.isArray(s.lessons)||![24,26,28,30].includes(s.lessons.length)||!s.lessons.every(v=>num(v)&&v<=5)))return false
 if(!Array.isArray(s.built)||!Array.isArray(s.known)||!s.built.every(i=>num(i)&&i<6)||new Set(s.built).size!==s.built.length||!s.known.every(i=>num(i)&&i<arts.length)||!Array.isArray(s.visited)||s.visited.length!==6||!s.visited.every(num)||s.sign!==-1&&!has(s,s.sign))return false
 if(!Array.isArray(s.members)||s.members.length!==4||!s.members.every(m=>num(m.stage)&&m.stage<=3&&num(m.xp)&&Array.isArray(m.history)&&m.history.length===m.stage&&m.history.every(x=>x===0||x===1)&&Array.isArray(m.work)&&m.work.length===7&&m.work.every(num)))return false
 if(!Array.isArray(s.stores)||s.stores.length!==7||!s.stores[0].open||!s.stores.every((x,k)=>typeof x.open==='boolean'&&num(x.net)&&num(x.orders)&&Number.isFinite(x.elapsed)&&(x.staff===-1||num(x.staff)&&x.open&&s.members[x.staff]?.stage&&job(s,x.staff)===k)&&(!x.auto||canAuto(s,k))))return false
 if(!(typeof module!=='undefined'?require('./journal.js').validBook:validBook)(s))return false
 if(!s.options||typeof s.options.sound!=="boolean"||typeof s.options.motion!=="boolean"||!Number.isFinite(s.datetime)||!Number.isInteger(s.lastOpen)||!num(s.sky)||s.sky>2||!Array.isArray(s.ledger)||!s.ledger.every(x=>typeof x.text==='string'&&Number.isSafeInteger(x.money)&&num(x.seat)))return false
 if(!Array.isArray(s.dishes)||!s.dishes.every(d=>typeof d.name==='string'&&num(d.sign)&&d.sign<6&&num(d.num)&&num(d.sold)))return false
 if(!Array.isArray(s.paintings)||!s.paintings.every(a=>typeof a.name==='string'&&num(a.sign)&&a.sign<6&&typeof a.pic==='string'&&/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(a.pic)))return false
 if(!produceMarket.validStock(s)||!s.stores.every((_,k)=>trading.valid(s,k)&&supplies.valid(s,k))||s.notedGame!==undefined&&typeof s.notedGame!=='boolean')return false
 if(s.ledger.length>55||s.known.length>16||new Set(s.known).size!==s.known.length||s.dishes.some(d=>![0,1,2,3,4,5].includes(d.sign)))return false
 if(!Array.isArray(s.chess)||s.chess.length>81||!s.chess.every(n=>num(n)&&n<81)||s.garden&&(!num(s.garden.type)||s.garden.type>2||!num(s.garden.seat))||s.brewing&&(!num(s.brewing.seat)||typeof s.brewing.name!=='string'))return false
 return true
}
if(typeof module!=='undefined')module.exports={log,voyage,tasks,moveStory,sponsor,shopChapter,folks,places,builds,fresh,nextStory,story,assign,job,canAuto,toggleAuto,startPrice,serve,advance,build,shopLock,openShop,partyLock,valid,learn,markLesson,LESSON}

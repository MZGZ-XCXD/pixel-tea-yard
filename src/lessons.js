
// Each unlock has its own place in the save. The operating controls stay live under the spotlight.
let lesson=null
const mentors=[0,2,1,0,2,3,2,3,3,3,3,3,3,2,2,2,0,1,2,3,2,2,3,0,3,2,0,0,0,0]
const titles=['留一杯','猫爪棋谱','没挂签的竿','挪半尺','窗边的花','空饭篮','抄书六年','脆的那半边','一勺葱油','一碟脆菜','饭底藏酱','船上的醋','留三壶','半扇门','纸上的雨','弦外余音','开院小聚','低一格','两色棋子','灶边饭铺','替人留白','第一枝花','封坛过渡','交钥匙','灶上有鱼','留着根','今儿卖什么','搭把手','料从哪儿来','买多少算多少']
function mentorFor(n){return mentors[n]}
function lessonName(n){
 if(n>=24)return ['烹鱼','剪花','挂牌备货','伙计补货','进货制作','采买额度'][n-24]
 return n<16?artNames[n]:n===16?'开院小聚':n===23?'掌柜接班':places[n-16][0]
}
function lessonDue(n){
 const status=s.lessons?.[n]
 if(n>=24&&!status)return true
 return status===LESSON.NEW||status===LESSON.LATER||
  (status===LESSON.AGING&&s.brewing&&s.brewing.seat+2<=s.seats)
}
function canStudy(n){
 if(n===26||n===28)return !!s.seats
 if(n===27||n===29)return s.stores.some((_,k)=>menu.ready(s,k))
 if(n===24)return skill(s,2)&&skill(s,5)
 if(n===25)return skill(s,4)
 if(n<16)return skill(s,n)
 if(n===16)return s.party||!partyLock(s)
 if(n===23)return s.members.some(m=>m.stage===3)
 return !!s.stores[n-16]?.open
}
function detectLesson(){
 if(guiding)return
 const action=arg?`${view}:${arg}`:view
 let n=hobbyPath.indexOf(action)
 if(view==='result'){
  n=tmp.result?.r.learned
  if(!(n>0&&s.lessons?.[n]===LESSON.NEW))return
 }else if((view==='shop'||view==='order')&&arg>0&&!s.paused&&!s.stores[arg]?.auto)n=16+arg
 else if(view==='party'&&!s.party&&!partyLock(s))n=16
 else if(view==='reply'&&s.members[arg]?.stage===3&&job(s,arg)>=0&&canAuto(s,job(s,arg)))n=23
 else if(view==='person'&&s.members[arg]?.stage===3&&job(s,arg)>=0&&canAuto(s,job(s,arg))&&!s.stores[job(s,arg)].auto)n=23
 if(view==='rack'&&s.stores[arg].open){
  if(menu.ready(s,arg)&&s.stores[arg].supply?.assist&&lessonDue(29))n=29
  else if(lessonDue(26))n=26
  else if(menu.ready(s,arg)&&!s.stores[arg].supply?.assist)n=27
 }
 if(view==='materials')n=28
 if(view==='fishPrep')n=24
 if(view==='flower'&&s.garden&&s.seats-s.garden.seat>=2&&!lessonDue(4))n=25
 if(view==='order'&&!ticket&&!hand)return
 if(n>=0&&lessonDue(n)&&canStudy(n))beginLesson(n,false)
}
function beginLesson(n,practice){
 const who=n===23?arg:n===28?[0,1,2,3,2,2,3][arg]:mentorFor(n)
 lesson={n,who,action:'',fish:s.fish,stones:s.chess.length,waiting:false}
 guiding=true
 document.body.classList.add('learning','studying')
 $('coach').hidden=false
 $('teacherFace').innerHTML=face(who)
 $('speaker').textContent=folks[who].name
 $('guideMode').textContent=practice?'练习 · 不存档':lessonName(n)
 $('teacher').classList.remove('aside')
 $('teacher').style.cssText=''
 $('hintArrow').hidden=true
}
function styleLesson(step,chapter){
 $('guideChapter').textContent=lesson.n===2&&s.members[1].stage<3?'够得着的竿':titles[lesson.n]
 $('guideDots').innerHTML=[0,1,2].map(i=>`<i class="${i<=chapter?'lit':''}"></i>`).join('')
 const finish=step==='learned'
 $('exitGuide').hidden=finish
 $('exitGuide').textContent=rehearsal?'退出练习':step==='invitation'?'稍后学':'跳过本课'
 $('lessonOK').hidden=!finish
 $('lessonOK').textContent=rehearsal?'回原小院':'知道了'
 if(finish&&!lesson.recorded){
  lesson.recorded=true
  markLesson(s,lesson.n,lesson.waiting?LESSON.AGING:LESSON.DONE)
  save()
 }
}
function closeLesson(){
 const {n,recorded}=lesson,back=rehearsal
 if(!recorded&&!back){
  const later=view==='result'&&tmp.result?.r.learned===n
  markLesson(s,n,later?LESSON.LATER:LESSON.SKIPPED);save()
 }
 for(const el of guideTargets)el.classList.remove('litTarget')
 lesson=null;rehearsal=null;guiding=false;guidePlan=null;guideTargets=[];guideLayout=''
 delete document.body.dataset.lesson
 document.body.classList.remove('learning','studying')
 $('coach').hidden=true;$('lessonOK').hidden=true;$('exitGuide').hidden=false
 if(back){
  s=back.yard;tmp=back.scratch
  return go('classes',0)
 }
 if(hand)releaseHand(hand)
 if(!recorded)alertMsg(view==='result'?'想学时，打开「闲趣」就行。':'想再学一次，去「闲趣」找「师友传习」。')
}
function rehearseLesson(n){
 if(guiding||view!=='classes'||!canStudy(n))return
 rehearsal={yard:s,scratch:tmp}
 s=JSON.parse(JSON.stringify(s));tmp={}
 s.paused=false;s.coins=Math.max(60,s.coins)
 for(const p of s.stores)p.auto=false
 let target=hobbyPath[n]
 if(n===2)market.bag(s).net=-1
 if(n===1)s.chess=[]
 if(n===24){market.bag(s).fish[0]++;s.harvest.kept++;tmp.fishRecipe=0;target='fishPrep:0'}
 if(n===25){s.garden={type:0,seat:0};s.seats=Math.max(2,s.seats);target='flower'}
 if(n===4)s.garden=null
 if(n===12)s.brewing=null
 if(n===16){s.party=false;target='party'}
 if(n===26||n===28){
  s.stores[0].supply=menu.initial(0);delete s.stores[0].bin
  tmp.work={k:0,i:0,n:1}
  target=n===26?'rack:0':'materials:0'
 }
 if(n===27||n===29){
  const k=s.stores.findIndex((_,k)=>menu.ready(s,k))
  menu.data(s,k).assist=n===29
  workshop.reset(s,k,true)
  target='rack:'+k
 }
 if(n>16&&n<23){
  const k=n-16
  s.stores[k].supply=menu.initial(k);delete s.stores[k].bin
  s.stores[k].orders=0
  s.dishes.forEach(d=>d.stock=0)
  s.paintings.forEach(a=>a.listed=false)
  if(s.harvest)s.harvest.shop.fill(0)
  target='shop:'+(n-16)
 }
 if(n===23){
  const id=s.members.findIndex(m=>m.stage===3)
  assign(s,id,0);s.members[id].work[0]=Math.max(1,s.members[id].work[0])
  arg=id;target='person:'+id
 }
 beginLesson(n,true)
 const [v,i]=target.split(':')
 go(v,+i||0)
}
panels.classes=function(){
 const all=[...s.known].sort((a,b)=>a-b).concat([16,17,18,19,20,21,22,23,24,25,26,27,28,29].filter(canStudy))
 const rows=all.map(n=>{
  const teacher=n===23?s.members.findIndex(m=>m.stage===3):mentorFor(n)
  const line=lessonDue(n)?'待学':s.lessons?.[n]===LESSON.DONE?'已学':s.lessons?.[n]===LESSON.AGING?'等开坛':'练习'
  return button(face(teacher)+`<span>${lessonName(n)}<small>${folks[teacher].name} · ${titles[n]}</small></span><small>${line}</small>`,'study:'+n)
 })
 dialog('师友传习',note('挑一门练练手。练习时生意暂停，花的钱、做的菜和写的字都不带回原来的小院。')+(rows.length?`<div class="classes">${rows.join('')}</div>`:'<p>开张后，学过的手艺就会记在这儿。</p>')+acts(button('跟阿禾练开张','practice'),button('去闲趣','arts'),button('回到设置','settings')),'',true)
}

function invitation(n){
 const m=s.members[mentorFor(n)],past=m.history
 switch(n){
 case 1:return past[0]===1?'您让我替客人记棋。那盘棋第七手，他悔过一次。要试试前两手吗？':'我在茶棚描了一盘棋。纸角那半只猫爪，看见没？趁它没把棋子拨乱，咱们下一盘。'
 case 2:return m.stage===3?'没挂签的竿我一直替您留着。今儿我看铺子，您来试竿！':m.stage>=2?`竿架${past[1]?'照您说的分了高低两层':'往下挪了两道刻痕'}。那兄弟俩一人挑了一根。您也来试试？`:'我叫小满，在渡口补网。那兄弟俩踮着脚够竿，我把架子挪低了。东家，借您一根？'
 case 3:return '靠窗那位客官把高凳让给了我，自己倒去石坪练起了云手。东家，咱们也试试？'
 case 4:return m.stage||s.lessons?.[1]===LESSON.DONE?'上回画那只偷棋的猫，纸边还空着。窗前要是多一枝花，正好。您肯种一盆吗？':'我叫兰芷，常来这儿画猫。纸上还空着一块，想添朵花。您肯在窗下种一盆吗？'
 case 5:return m.stage?past[0]?'上回您留我吃热饭，这顿该我掌勺了。来，揭盖瞧瞧！':'那个荷叶饭团，一人半个哪够？今儿咱俩来做一整锅。':'我姓陆，跑了二十年船。饭篮空了？我教您做点热乎的。'
 case 6:return m.stage?'您还留着那张画了猫爪的棋谱吗？今儿换您落笔，字写得大些也好。':'我叫兰芷，在书局抄了六年书。今儿不用对着样本，借张纸，写个想写的字吧。'
 case 7:return m.stage>=2?past[1]?'您说把锅巴分两碗，都藏在饭底。早船上那老两口，谁也没落下。来，看看火！':'您叫我多煎一片锅巴，那老两口总算不抢了。今儿这片您来煎？':'赶早船的两位都惦记着脆的那半边。拨开柴火，咱们给他们留一层。'
 case 8:return '师父递给我这把木勺时，船正打晃。葱油舀得满，先香的是我的鞋。您来试试？'
 case 9:return '跑船时，舱里藏着一坛脆萝卜。吃完饭谁都不走，都想捞最后一片。来拌一碟？'
 case 10:return '我从前跑船，往饭篮里装饭团，总爱在当中藏一勺酱。掰开才闻得着。'
 case 11:return '船还没靠岸，码头上就有人喊着要醋拌藕。醋装小碟里，临上桌才拌。来试一份？'
 case 12:return '我师父那把勺，舀酒也好使。头一勺留半勺空，船晃也洒不出去。咱们封一坛？'
 case 13:return m.stage===3?'那半扇门还留着呢。您先替我试试，门上画一场雨，还是一树花？':m.stage>=2?past[1]?'那张避雨的笺，您让我只画雨滴。收笺的人，自己添了把伞。今儿您来画？':'您说伞下该有两双鞋，一双向里，一双向外。纸铺好了，您来添两笔？':'抄书时，字字要齐。可画山水，我倒想把河面空出来。您愿意添一笔吗？'
 case 14:return '有人想托我捎封信给老友。他们当年一块儿躲过雨。要是只留一句话，您写什么？'
 case 15:return '抄书的夜里，隔墙常传来一声琴响。我等它散了，才往下写。您也拨一声听听。'
 }
}
function lastLine(text,...focus){return ['learned',2,text,...focus]}

function preparationLesson(k){
 if(view==='materials'){
  const a=tmp.work,q=workshop.quote(s,k,a.i,a.n)
  if(q.cost>s.coins){
   if(!k&&!a.i&&workshop.canPick(s))return ['forage',0,'没钱也有法子。后山有丛老茶树，咱们去摘点嫩芽。','leafHunt']
   return lastLine('钱不够买齐这些料。先去茶摊卖两杯，回头再来。已经买好的料，我替您收着。','@.recipeRows')
  }
  if(q.cost)return ['payStock',0,['我买茶青总要先翻一翻罐底。','竹子我挑过了，节都长得匀。','纸先铺开，别沾上茶水。','炒饭的料我一样样写着呢。','铺子里裁笺，最费的是纸。','趁花还新鲜，挑几枝回来。','老陆帮咱们挑过酒了。'][k]+'还差'+q.rows.filter(v=>v.need).map(v=>v.name).join('、')+'，花 '+q.cost+' 文买齐。','shopBuy']
  return ['startStock',1,'料齐了。点「开始'+workshop.actions[k]+'」。中途要走，买的东西都留在店里。','workStart']
 }
 if(view==='workGame'){
  if(hand?.batch){
   if(hand.hold||mixed(hand)<6)return ['stirFood',1,'锅里的料都下齐了。按住铲子，把六处亮圈都翻到。','@#table']
   return ['plate',1,'匀了！点亮处把饭盛起来。有人点这道，配好小料就能端出去。','deliver']
  }
  if(tmp.work.ok)return ['putStock',2,tmp.work.hunt?'拿回去焙一壶。':'做好了。收进店里，挂牌才卖。','finishWork']
  return ['workTool',1,tmp.work.hunt?'挑四丛浅绿色的嫩芽，老叶留在枝头。':workHints[k],'@#handsOn']
 }
 if(view==='rack'){
  if(lesson.stocked){
   if(lesson.n===28)return lastLine('用掉的料已经划了账。想留着，就把牌子撤下来。','@.rackTop')
   return ['firstBuyer',2,'架上有货了。咱们招呼头一位客人吧。','order:'+k]
  }
  const i=k===2?1:0
  if(!menu.list(s,k).find(x=>x.key==='b'+i)?.on)return lastLine('您把牌子撤了。想好卖哪样，挂上牌再备货就成。','@.rackTop')
  return ['firstBatch',0,'先做一份'+menu.list(s,k)[i].name+'。要买什么料，咱们去里头看。','prep:'+k+':'+i]
 }
}
function planLesson(){
 const {n,action,who}=lesson
 if(view==='result'&&n<16)return ['invitation',0,invitation(n),hobbyPath[n]]
 if(n===28)return preparationLesson(arg)
 if(n===29)return lastLine('我娘出门前总把买菜钱单搁一边。您点这儿，就许当班的人最多花三十文。买多少扣多少，随时能收回。','budget:'+arg)
 if(n===26){
  if(view==='materials')return lastLine('右边写着还得买多少，库里有的就省下来。点「买齐缺料」再动手，没做完也不丢料。','@.recipeRows')
  const x=menu.list(s,arg).find(x=>x.basic&&x.on&&x.count<9)
  if(!x)return lastLine('想留给自己，就撤下牌子，货还在。客人来了，只挑挂着牌、有现货的。','@.rackTop')
  return ['showStock',1,'我娘从前总把剩几份写在牌子背面。您看，'+x.name+'还剩'+x.count+'份。点亮处，先备上一批。','prep:'+arg+':'+x.i]
 }
 if(n===27){
  const f=folks[s.stores[arg].staff].name
  if(s.stores[arg].supply?.assist)return lastLine('常备货点「托做」，我才动手。要我花钱买料，还得点「准许采买」。院里做好的，点「准许代补」我就去拿。','@.supplyHelp')
  return ['teachSupply',1,(f==='阿禾'?'我记着这家的货呢。':'这家店的活，'+f+'已经跟您学过了。')+'点亮处开代工。想自己来，跳过就好。','assist:'+arg]
 }
 if(n===24){
  if(view==='fishPrep'&&s.coins<1)return lastLine('鱼在篓里养着，还差一文买调料。等卖杯茶再来。')
  if(view==='goods')return lastLine(s.stores[3].open?'饭铺的窗子开着呢。往那边递一份，就有人能点这道菜了。想留给茶客尝，也成。':'铺子还没开？先请米铺掌柜尝一口，回来挂牌，再给他留桌。卖出一份菜，咱就能去张罗开铺的事了。','@#dish'+lesson.dish)
  if(hand.hold||mixed(hand)<6)return ['fishSpoon',1,'我跑船时，鱼刚离水就进锅了。拿勺绕着鱼划，把六个亮圈都浇到。没装盘就走，鱼给您留着。','@#table']
  return ['fishPlate',1,'闻见香了吧？点「装盘」，这一尾就从篓里拿出来了。','deliver']
 }
 if(n===25){
  if(view==='flower'&&s.coins<1)return lastLine('花先留着吧。改天带一文钱来买包花纸。')
  if(lesson.watch)return lastLine('那我把窗开着。等风一过，花影就落在我纸上了。','@#garden')
  if(view==='rack')return lastLine(s.stores[5].open?'剪下的花放在这儿。送一枝去花铺，喜欢这枝的客人就能买了。':'花铺没开，先养在水里。过两席茶，窗下那盆又能开。')
  return ['cutFlower',1,'我想拿一枝去配花束。剪下来，留着根，过两席茶还能开。您要留着看，我就画一枝。','@#garden','cutStem','keepBloom']
 }
 if(n>16)return businessLesson(n,who)
 if(n===16)return s.party?lastLine('桌子拼好了。往后给熟客留桌，每席多收四文。您也坐，今儿不用您跑堂。'):
  ['gather',0,'靠窗那张高凳还在。今儿把几桌熟客凑到一块吧。您挑壶茶，点了就开席。','feast:0','feast:1']
 if(n===0){
  if(view==='sip')return lastLine('这杯'+s.tea+'留给您。等有位熟客来了两回，就能照这方子另泡一壶，请他尝尝。')
  if(hand.leaf<0)return ['tasteLeaf',0,'两碟都能用。按住嫩叶或桂花，拖到壶口再松手。这杯随您自己的口味。','@#table']
  if(hand.hold||!teaReady(hand))return ['tastePour',1,'按住杯子斟过三分，松手就停。嫩叶少添水味浓，多添水就清。','@#table']
  return ['tasteSip',1,'您要的这杯温着呢。点「尝一口」，或按住杯口再添些水。','@#table','deliver']
 }
 if(n===1){
  const g=s.chess
  if(g.length>=lesson.stones+3||win(g)||g.length>=80)return lastLine('横、竖、斜，先连成五子就赢。悔棋会撤回一轮。下完了我替您抄张棋谱，拿到棋铺去。','@#board')
  if(g.length===lesson.stones){
   const first=[40,31,39,41,49,...Array.from({length:81},(_,i)=>i)].find(i=>!g.includes(i))
   return ['stoneOne',0,'瞧，猫爪把棋谱蹭花了。您执黑，先点亮着的格子。白子由老先生落。','stone:'+first]
  }
  const x=g.at(-2),free=[1,-1,9,-9,10,-10,8,-8].map(d=>x+d).find(i=>i>=0&&i<81&&Math.abs(i%9-x%9)<=1&&!g.includes(i))
  return ['stoneTwo',1,'看，他应了一手。紧挨着自己的黑子再落一颗，先连成一对。','stone:'+(free??Array.from({length:81},(_,i)=>i).find(i=>!g.includes(i)))]
 }
 if(n===2){
  if(s.harvest?.net>=0)return ['netChoice',1,'稳住，我拿网兜着呢！要做菜就装篓，不带走就放回去。两样都成。','@#pond','letGo','keepFish']
  if(lesson.keep===true)return lastLine('我给篓里添了水。想吃鱼了，点「查看鱼篓」，等学会煮饭就能下锅。','@#pond')
  if(s.fish>lesson.fish)return lastLine(s.members[1].stage===3?'这根没挂签的竿就搁老地方。鱼放回去了，您慢慢钓，铺子有我。':'小鲫鱼一甩尾巴，又钻回荷叶底下啦。竿放低一格，待会儿那兄弟俩自己就够得着。','@#pond')
  if(!tmp.cast)return ['casting',0,s.members[1].stage===3?'这根没挂签的就是您的。近处有荷叶，远处水深，您挑个落点。':'短竿搁在架子下层，孩子也够得着。您抛向荷叶，或试试远处？','cast:0','cast:1']
  const {stage,clock,miss}=tmp.water
  const line=tmp.bite?'沉了！点水面提竿。':stage==='left'?'它游开啦。饵还在，别急着换地方。':clock-miss<.9?'还早了点儿。竿放低些，再等等。':stage==='nibble'?'刚才那一下是蹭线。等红尖儿也沉下去再提。':'盯住水面那截红尖儿。只晃一晃先别提，等它沉。'
  return [tmp.bite?'bite':'watch',1,line,'@#pond']
 }
 if(n===3){
  if(action==='still'&&!tmp.still)return lastLine('就这样，照着画面慢慢换边。练完一轮，我给晨练的客人添壶茶。','@#tai')
  return tmp.still?['resumeTai',1,'看清手往哪边走了吧？点「继续云手」，咱们再跟一回。','@#tai','still']:
   ['pauseTai',0,'我把凳子挪远半尺。您照着画面舒展，想看清哪一招，就点「停在这儿」。','@#tai','still']
 }
 if(n===4){
  if(s.garden)return lastLine('过两席茶，窗边就开花了。到时候能剪一枝送去花铺，也能留着画。','@#garden')
  return ['seeds',0,'这张小猫图还缺枝花。您挑一包种子，种在窗下吧。','plant:0','plant:1','plant:2']
 }
 if([6,13,14,15].includes(n))return studioLesson(n,action)
 return kitchenLesson(n)
}

function studioLesson(n,action){
 const history=s.members[2].history
 if(view==='gallery'){
  const a=s.paintings[0]
  if(a.hung)return lastLine(`挂好了。给${guests[a.sign]}留桌，让他看一眼。等他开价，再决定收二十四文，还是留着。`,'@.miniart')
  return ['showArt',1,`收进画匣了。点「挂在院里」，${s.paintings.some(p=>p.hung)?'原先那幅会收回匣中。':'就能给熟客看。'}想先收着，跳过这一步就好。`,'hang:0']
 }
 if(n===14){
  const filled=$('verse').value.trim()
  return ['verse',0,filled?'写下您记得的那场雨，或换一句。点「落在纸上」，这张笺就归您了。':'纸还空着。写几个字，或点「换一句」借我的。','@#verse','randomVerse',...(filled?['write']:[])]
 }
 if(n===15){
  if(action==='hush')return lastLine('窗下那位听得入了神。试试拨四根不同的弦，他准要坐下续杯茶。')
  return action==='pluck'?['quiet',1,'这一声，像墨在纸上洇开。点「按弦止音」，让它停在这儿。','hush']:
   ['string',0,'在书局抄到深夜，我常听见墙外这一声。轻点琴弦，听它响一回。','pluck']
 }
 if(!tmp.inked){
  const line=action==='color'?'墨色选好了。按住纸面，拖着笔走，松手收笔。':
   n===6?history[0]===0?'您当初递给我的那张新纸，我还留着。按住纸面写一笔，想换墨色也行。':'我抄了六年书，头一笔总要慢些。按住纸面拖一笔，也可以先换墨色。':
   history[1]===0?'您说伞下留两双鞋。用青绿也好，朱砂也好，按住纸面添几笔吧。':
   history[1]===1?'您说只画雨滴就好。按住纸面，给山头添一线雨，留点空白。':'远山已经有了。您挑种颜色，在河面上拖一笔，给小船留个去处。'
  return ['brush',0,line,'@#paint','color:0','color:1','color:2']
 }
 if(paintPen)return ['brush',0,'慢慢来，松手就能收笔。','@#paint','color:0','color:1','color:2']
 return ['signArt',1,'还可以接着画。想收笔时，在下面挑个题签。写「渡口」，船夫一眼就认得。','@#paint','color:0','color:1','color:2','frame:1','frame:3','frame:0','frame:5']
}
const kitchenTips={
 5:'跑了二十年船，饭篮不能空。挑一种做法，我来给您看着灶。',
 7:'赶早船的老两口都爱锅巴。您挑个火候，瞧瞧一锅米能换几种吃法。',
 8:'葱油沿边淋，别像我头回上船那样淋到鞋上。您挑哪一份？',
 9:'船舱那坛脆萝卜，老先生惦记到现在。今儿挑样脆的，拌给他尝尝。',
 10:'饭团掰成两半，酱得藏在当中。船夫爱这一口。您挑个拌法。',
 11:'米铺掌柜说，早市散了还想吃点酸的。挑一样，咱们拌个凉菜。'
}
function panLesson(order){
 const count=mixed(hand)
 if(hand.hold||count<6)return ['stirFood',1,count===6?'齐了，松手，别把锅底也铲走喽！':`按住铲子，在亮圈里来回划。${count?'还差'+(6-count)+'处，别落下锅边。':'六处都拌匀，才有我师父那把勺的手艺。'}`,'@#table']
 return ['plate',1,order?'翻匀了，趁热端上去，听听客人怎么说。':'香味都跑到街上喽。点「留一份」，咱们去瞧瞧小菜牌。','deliver']
}
function kitchenLesson(n){
 if(view==='cook'&&s.coins<2||view==='wine'&&!s.brewing&&s.coins<6)return lastLine('灶房也得算料钱。先去卖壶茶，攒够钱咱再来。')
 if(view==='cook')return ['recipe',0,kitchenTips[n],...choices[n].map((_,i)=>`dish:${n}:${i}`)]
 if(view==='cookGame')return panLesson(false)
 if(view==='wine'){
  if(!s.brewing)return ['sealWine',0,'船上那把弯柄勺，舀酒也稳当。挑一坛封好，过两席茶再来开。','seal:0','seal:1']
  if(s.brewing.seat+2>s.seats){
   lesson.waiting=true
   return lastLine('坛口封严了。再接两席茶，从「闲趣」进「酿酒」，我陪您开坛。酒放得住，不赶时间。')
  }
  return ['decant',1,(rehearsal?'练习里快进两席。':'两席茶过去了。')+'这一坛正好三壶。留一壶自己喝，还是全留给客人？','uncork:2','uncork:3']
 }
 if(view==='tea')return lastLine('招牌也替您挂好啦。'+(lesson.tasted?'下次留桌，客人就肯掏钱了。':'接一席让他尝。回「小菜牌」挂牌，再留一桌就能卖。'))
 const i=lesson.dish,d=s.dishes[i]
 if(!d)return lastLine('做好的吃食都在小菜牌上，记得给熟客留一份。')
 if(!has(s,d.sign))return lastLine(`${guests[d.sign]}爱这口。先修${builds[d.sign][0]}，再到小菜牌请他尝，尝过就能挂牌卖。`)
 if(d.on||d.trial)return lastLine(d.on?'菜牌已经挂好了，给这位熟客留桌就能卖。':'已经请过了，给他留桌，尝过再回小菜牌挂牌。')
 lesson.tasted=d.tasted
 return ['sample',1,`${guests[d.sign]}爱这口。${d.tasted?'他尝过了，直接挂牌吧。':'点亮处请他尝一口。'}会换到他的招牌，替下同桌的旧菜。`,'offer:'+i]
}
function businessLesson(n,who){
 const k=n-16
 if(n===23){
  const id=job(s,who)
  if(s.stores[id]?.auto)return lastLine('钥匙我收下了。您留在这页，我就照常接客。想自己来，去「各店分工」收回钥匙。')
  return ['keys',0,['靠窗那张凳子，我给您留着。','没挂签的竿，您尽管拿去。','画那半扇门的工夫，我也能替您看铺子。','弯柄勺我收好了，灶台交给我。'][who]+'点「交给掌柜」我就接班。想自己管就跳过。','auto:'+id]
 }
 if(['rack','materials','workGame'].includes(view))return preparationLesson(k)
 if(view==='shop'){
  if(!menu.list(s,k).some(menu.available))return ['openStock',0,['','竿架空着呢。买段细竹，我教您缠线。','先替老先生拓一张谱，黑子归咱们。','空锅可端不出去。先上菜牌看看，咱得买点米。','我先把尺摆好，您去看纸。','剪刀我带了。挑几枝花，扎一束吧。','空坛子够了。看看还差哪几味酒料。'][k],'rack:'+k]
  const line=['','竿架挪低了，孩子还得挑得动。来，咱们接头一单。','老先生的茶碗总算挪开了。您接这一单，我替他摆棋。','饭做好了。有人赶早船，咱们听听他要哪样。','我替书局抄书时，头一件事是问清纸给谁用。接一单看看。','窗下那枝花有人认得。接一单，听听客人喜欢什么。','我跑船那会儿，最怕酒坛漏。接一单，瞧瞧这坛要送去哪儿。'][k]
  return ['openShop',0,line,'order:'+k]
 }
 if(view==='result')return lastLine(`这单收了${tmp.result.r.amt}文。街上的生意另记，不算茶席。客人的话留在底下了。`,'@.content>.row')
 if(ticket&&!ticket.plan.basic)return lastLine('客人挑中了你送来的现货。递到他手里再收钱，一单只卖一份。','@#bench')
 if(hand&&k===3)return panLesson(true)
 return ['shopSale',1,lessonsByShop[k],'@#bench']
}

// A teacher can meet the player at the lesson before the hiring conversation.
function firstMemory(i,line){
 const done=n=>s.lessons?.[n]===LESSON.DONE
 if(i===1&&done(2))return ['小满在渡口冲你招手，叫你看荷叶底下的动静。','东家，上回您提竿那一下，兄弟俩还在学呢！瞧，他俩自己就够得着竹竿了。网眼我都补得齐，店里的细活，也叫我试试吧？',...line.slice(2)]
 if(i===2&&[1,4,6,13,14,15].some(done))return ['兰芷从纸堆里抽出一张笺，纸角印着半只猫爪。','头回教您那天，我还怕多占您的地方。如今倒盼着天天来。掌柜的，您这儿能留我一张凳子吗？',...line.slice(2)]
 if(i===3&&[5,7,8,9,10,11,12].some(done))return ['老陆掀开空饭篮底下的荷叶，里面竟还藏了个饭团。','上回光顾着教您了，没问东家吃了没有。今儿我多包了一个。往后让我管饭，成吗？',...line.slice(2)]
 return line
}

function sharedMemories(i){
 const pages=[
  [[0,'您头一回给自己泡茶，我才有空坐在窗边喝一口。'],[3,'跟着石坪上那位学云手，我又把靠窗的凳子挪开半尺。'],[16,'头回开院小聚，靠窗那张桌子坐得最满。']],
  [[2,'上回那尾鱼刚出水，兄弟俩一人抢着递了一张抄网。'],[17,'跟您接完第一单，两个孩子自己就挑好了竿。']],
  [[18,'老先生的茶碗有了去处，我那棋谱也保住了。'],[1,'您走的那两手棋，我记在纸边。猫爪印在另一头。'],[6,'您肯在纸上落第一笔，我就舍得用那叠新纸了。'],[13,'您画的那张小景，我想拿来比一比那半扇门。'],[14,'雨停了。您写的那一句，还留在笺上。'],[15,'您按住弦的那一下，满屋子静得听得到翻书声。']],
  [[5,'上回教您做饭，空饭篮又有了用场。'],[7,'您拨柴那会儿，我替早船上的老两口留了锅巴。'],[12,'您开坛那一回，我隔着门都闻见酒香了。'],[19,'饭铺那扇小窗一开，我就听见有人在外头喊饿。']]
 ]
 const rows=pages[i].filter(([n])=>s.lessons?.[n]===LESSON.DONE)
 if(!rows.length)return ''
 return '<h4>一同做过的事</h4>'+rows.map(([n,line])=>`<div class="card"><b>${lessonName(n)}</b><p>“${line}”</p></div>`).join('')
}

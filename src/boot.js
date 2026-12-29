
function music(){
 let w=$('water');w.volume=.6
 if(s.options.sound&&!document.hidden)w.play().catch(()=>{s.options.sound=false;update();alertMsg('点喇叭再打开声音')})
 else w.pause()
}
function finishOrder(i,good,detail=''){
 if(view!=='order'||arg!==i)return
 const first=!s.seats,r=serve(s,i,good)
 if(!r)return go('tea')
 tmp.result={k:i,r,worker:s.stores[i].staff,name:detail+places[i][0]+(good&&!first?' · 客人很满意，多付了 2 文':' · 客人已结账')}
 return change('result')
}
function click(action,i,j,b){
 if(lesson)lesson.action=action
 if(guiding&&!lesson&&action==='brew')return endGuide(false,true)
 if(action==='study')return rehearseLesson(i)
 switch(action){
 case 'peek':return lookUp()
 case 'chat':return hearChat(i)
 case 'visit':return invite(i,j)
 case 'shareTable':if(view==='town'&&tableReady(s,i)&&!s.paused){
  tmp.pair=i;click('order',0);delete tmp.pair
 }return
 case 'tin':case 'pick':case 'add':case 'take':case 'mark':case 'query':case 'plate':case 'wipe':case 'unpick':return deskAction(action,i,j)
 case 'resolve':return resolveChapter(i,j)
 case 'visitStreet':s.street=true;return change()
 case 'rainTea':if(voyage(s).length===8){
  s.street=false;s.sky=1;s.options.sound=true;change();music()
  document.body.classList.add('hidden','atTea')
  alertMsg('阿禾递过来一盏热茶。点「显示界面」就能回来。')
 }return
 case 'practice':return startGuide(true)
 case 'close':return go()
 case 'home':s.street=false;return change()
 case 'street':s.street=!s.street;return change()
 case 'hide':go();document.body.classList.remove('atTea');document.body.classList.toggle('hidden');return
 case 'sky':s.sky=(s.sky+1)%3;return change()
 case 'motion':s.options.motion=!s.options.motion;return sync()
 case 'sound':s.options.sound=!s.options.sound;music();return sync()
 case 'pause':s.paused=!s.paused;change();return alertMsg(s.paused?'全院歇业，想做什么都行。':'开门迎客。')
 case 'move':{let k=tmp.to;if(!assign(s,i,k))return go('team')
 if(guiding)return change()
 change('person',i);alertMsg(folks[i].name+(k>=0?'已到'+places[k][0]:'在院里休息'));return}
 case 'ask':tmp.to=j;return go('ask',i)
 case 'reply':if(!story(s,i,j))return go('team');return change('reply',i)
 case 'auto':if(toggleAuto(s,i)){if(s.stores[i].auto)s.paused=false;save();alertMsg(s.stores[i].auto?'掌柜已经接手，页面隐藏时暂停。':'下一单由你来。');if(view==='reply')return go('roster');return sync()}return
 case 'all':case 'stop':{let on=action==='all',count=0;if(on)s.paused=false
 s.stores.forEach((p,k)=>{if(canAuto(s,k)){p.auto=on;count++}})
 sync();return alertMsg(count?(on?'已交班 '+count+' 家':'已停止自动接客'):'先带出一位掌柜吧。')}
 case 'helpOne':{
 const p=s.stores[i],worker=p.staff,m=s.members[worker]
 if(!m||m.stage!==2||!m.work[i]||s.paused)return
 let r=serve(s,i,best(worker,i))
 if(!r)return
 let line=[
 ['阿禾翻开小册子，给老客添了半盏茶。','阿禾先安顿好客人，才抬头朝你笑。'],
 ['小满把常用的物件又挪低了一格。','小满把柜台分了高低两层，取用很顺手。'],
 ['兰芷在包纸上留了两双小鞋印。','兰芷画了两滴檐雨，特意给客人留了空白。'],
 ['老陆笑眯眯的，连客人也跟着笑起来。','老陆把零钱放在包袱最上头，省得客人翻找。']]
 tmp.result={k:i,r,worker,name:line[worker][m.history[1]]}
 return change('result')
 }
 case 'deliver':case 'drain':case 'redoHands':return handAction(action)
 case 'finish':return finishOrder(i,false)
 case 'order':if(!s.stores[i]?.open)return go('shops')
 if(s.paused)return go('tea')
 if(s.stores[i].auto){s.stores[i].auto=false;save();alertMsg('已改为亲自接单。')}
 return go('order',i)
 case 'scatter':s.scatter=!s.scatter;return sync()
 case 'sign':if(has(s,i)){s.sign=i;s.scatter=false;change('tea');alertMsg('已挂「'+builds[i][4]+'」，给熟客留桌。')}return
 case 'buildit':if(build(s,i)){if(guiding)return change();change('tea');alertMsg('修好'+builds[i][0]+'，接一席就能见熟客。')}return
 case 'buy':if(openShop(s,i)){s.street=true;change('shop',i);alertMsg(places[i][0]+'开门了。')}return
 case 'feast':if(!partyLock(s)){s.party=true;s.feastTea=i;log(s,'满院灯火，共饮'+(i?'嫩叶茶':'桂花茶'),0);s.sky=2;change('party');alertMsg('客人送来一块手写的匾，写着「闲来小院」。')}return
 case 'copy':navigator.clipboard?.writeText('1126911018').then(()=>alertMsg('已复制群号')).catch(()=>alertMsg('长按群号可以复制'));return
 case 'export':{
 const url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
 let a=document.createElement('a');a.href=url;a.download='闲来小院-'+s.seats+'席.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);return}
 case 'import':$('file').value='';$('file').click();return
 case 'replace':if(!valid(deferred))return; s=deferred;deferred=null;saving=true;tmp={};change();restoreGuide();music();return alertMsg('存档已导入')
 case 'reset':if(view!=='clear')return
 s=fresh();tmp={};deferred=null;try{localStorage.removeItem(KEY);ownSnapshot=null;saving=true}catch{saving=false}
 go('chapter',0);music();return
 default:if(Object.hasOwn(panels,action)||Object.hasOwn(rests,action))return go(action,i)
 hobby(action,i,j,b)
 }
}
document.addEventListener('click',e=>{
 if(view&&!$('shade').contains(e.target))return
 const button=e.target.closest('button[data-do]');if(!button){if(e.target===$('shade'))go();return}
 let [act,i,j]=button.dataset.do.split(':');click(act,Number(i)||0,Number(j)||0,button)
})
document.addEventListener('keydown',e=>{
 if($('openBook')?.open)return
 if(e.key==='Escape'){if(view)go();else document.body.classList.remove('hidden','atTea')}
 if(e.key==='Tab'&&view){
 let list=$('paper').querySelectorAll('button:enabled,input')
 if(!list.length)return
 if(!$('paper').contains(document.activeElement)||document.activeElement===list[e.shiftKey?0:list.length-1]){
 e.preventDefault();list[e.shiftKey?list.length-1:0].focus()
 }
 }
})
$('file').addEventListener('change',async e=>{
 let file=e.target.files[0];if(!file)return
 try{if(file.size>8e6)throw Error()
 const data=JSON.parse(await file.text())
 if(!valid(data))throw Error()
 deferred=data;go('load')
 }catch{alertMsg('没读出这份存档。原进度还在，请选择本作导出的 JSON 文件。')}
})
function tai(){
 let t=tmp.phase%24,amp=Math.min(1,t/4,(24-t)/4)
 let r=-Math.sin((t-4)*Math.PI/8)*amp
 let a=$('tai').getContext('2d')
 a.clearRect(0,0,240,118)
 const box=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(Math.round(x),Math.round(y),w,h)}
 const stroke=(x,y,u,v,n,c)=>{let l=Math.hypot(u-x,v-y)
 for(let k=0;k<=l;k++)box(x+(u-x)*k/l-n/2,y+(v-y)*k/l-n/2,n,n,c)}
 const x=120+r*10,y=38+amp*5,blue='#233c49',cloth='#2b796c',light='#fae2b1',hair='#432e2b'
 box(84,103,72,4,'#3b2a2455')
 for(let i of [-1,1]){
 let foot=120+i*(10+amp*13),knee=foot+r*5
 stroke(x+i*6,y+30,knee,85,12,blue);stroke(knee,85,foot,99,10,blue);box(foot-7,100,15,5,hair)
 }
 box(x-13,y,26,31,cloth);box(x-13,y+22,26,5,'#6e3921');box(x-16,y+27,32,7,cloth)
 stroke(x-7,y,x+5,y+18,3,light);stroke(x+7,y,x-6,y+22,3,light)
 box(x-11,y-21,22,19,hair);box(x-9,y-15,18,14,'#ffcb92');box(x-5,y-27,10,7,hair);box(x-7,y-22,14,2,'#d78b44')
 box(x-6+r*2,y-10,2,3,hair);box(x+4+r*2,y-10,2,3,hair)
 for(let i of [-1,1]){
 let h=(i*r+1)/2,ex=x+i*(14+amp*12),ey=y+18-amp*(h*12),px=x+14*i+amp*(19*r-8*i),py=y+31-amp*(14+30*h)
 stroke(x+10*i,y+6,ex,ey,10,cloth);stroke(ex,ey,px,py,9,'#163f42');stroke(ex,ey,px,py,7,'#4e9a83');box(px-4,py-4,8,7,light)
 }
 $('pose').textContent=t<4?'松肩，抬手':t<12?'向画面左边云手':t<20?'慢慢换到右边':'下按，收势'
}
let lastFrame=0,prev=performance.now(),lastSave=0
const canvas=$('sky'),g=canvas.getContext('2d')
function resize(){canvas.width=Math.ceil(innerWidth/2);canvas.height=Math.ceil(innerHeight/2);update()}
function environment(t){
 let W=canvas.width,H=canvas.height
 g.clearRect(0,0,W,H)
 if(!s.options.motion)return
 for(let i=1;i<32;i++){
 const y=(i*137+t*(7+(i%5)))%(H+10),x=(i*333+Math.sin(i+t*.65)*19+t*6)%W
 g.fillStyle=i%3?'#ffc8bd':'#fff1c8'
 g.fillRect(x|0,y|0,i%3+1,2)
 if(!s.street&&i<20){
 g.fillStyle='rgba(255,255,225,'+(.4+.38*Math.sin(t*2+i))+')'
 g.fillRect((.68+(i*.191)%0.32)*W,(.68+(i*.233)%0.23)*H,3+(i%6),1)
 }
 }
 if(s.sky===1){g.fillStyle='#efffffa1';for(let i=1;i<160;i++)g.fillRect((i*89+W-(t*24)%W)%W,(i*313+t*240)%H,1,5+i%5)}
}
function tick(now){
 requestAnimationFrame(tick)
 if(document.hidden||now-lastFrame<40)return
 let dt=Math.min(.2,(now-prev)/1000);prev=lastFrame=now
 environment(now/1000)
 if(hand)handTick(dt)
 else if(ticket?.pressing)steepTick(dt)
 if(guiding)guideSync()
 if(view==='tai'){if(!tmp.still)tmp.phase+=dt;tai()}
 if(view==='fish'&&tmp.cast){
 let phase=(now-tmp.cast)%12500
 tmp.bite=phase>=4500&&phase<10500
 let p=$('pond');p.classList.toggle('bite',tmp.bite)
 p.querySelector('span').textContent=tmp.bite?'漂沉了，提竿':phase>3000&&phase<4500?'漂尖动了一下':'水波轻轻晃'
 }
 if(!lesson&&!$('openBook')?.open&&!['clear','load','ask','settings','classes','chapter','aftermath','memories','petition','crossing','town','neighbor','slips'].includes(view)){
 let events=advance(s,dt)
 if(events.length){save();update()
 if(view==='arts'&&events.some(e=>e.learned>=0))go(view,arg,true)
 if(['tea','shop','roster','team','ledger','goods','gallery','person','shops','party','build'].includes(view))go(view,arg,true)
 const unlocked=events.find(e=>e.learned>=0)
 if(!view)alertMsg(unlocked?'新学会了'+unlocked.freshArt+'，到「闲趣」跟'+folks[mentorFor(unlocked.learned)].name+'学。':'掌柜收账 +'+events.reduce((a,r)=>a+r.amt,0)+' 文')
 }
 s.stores.forEach((p,k)=>{let el=$('clock'+k);if(el&&p.auto)el.style.width=(100*p.elapsed/(k?18:14))+'%'})
 }
 if(now-lastSave>5000&&s.stores.some(p=>p.auto)){lastSave=now;save()}
}
addEventListener('resize',()=>{releaseHand(hand);resize();guideSync(true)})
addEventListener('blur',()=>releaseHand(hand))
function saveActive(){if(s.stores.some(p=>p.auto))save()}
addEventListener('pagehide',saveActive)
document.addEventListener('visibilitychange',()=>{prev=performance.now();if(document.hidden){releaseHand(hand);saveActive();$('qin').pause()}music()})
bindGuide();readSave();resize();restoreGuide();requestAnimationFrame(tick)
if(s.options.sound){document.addEventListener('pointerdown',()=>music(),{once:true})}

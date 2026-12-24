
function artIcon(i){return `<i class="icon hobby" aria-hidden="true" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`}
const choices={5:['清粥','竹筒饭','米糕'],7:['脆锅巴','焖饭','炭火米汤'],8:['葱油面','煎米饼','葱香锅巴'],9:['脆萝卜','腌小瓜','爽口笋片'],10:['芝麻米团','豆酱米团','双酱拌饭'],11:['醋拌脆藕','陈醋花生','酸香黄瓜']}
const labels={5:['多加水','一筒米一筒水','蒸到软糯'],7:['拢火煎底','旺火焖饭','拨开留炭'],8:['绕葱花','沿饼边','淋饭边'],9:['腌萝卜','翻拌小瓜','捞出笋片'],10:['多些芝麻','多些豆酱','两味调匀'],11:['拌进藕片','浸花生','点在瓜边']}
const guests=['老先生','船夫','晨练师傅','花贩','米铺掌柜','写字先生']
function makeDish(name,sign,drink=false,tea=false,num=1){
 let d=s.dishes.find(d=>d.name===name&&d.sign===sign)
 if(!d){d={name,sign,on:false,tasted:false,trial:false,num:0,price:tea?4:drink?10:6,sold:0,drink,tea};s.dishes.push(d)}
 d.num+=num;change('goods');alertMsg(name+'已留好')
}
const hobbyPath=['brew','chess','fish','tai','flower','cook:5','draw:6','cook:7','cook:8','cook:9','cook:10','cook:11','wine','draw:13','poem','qin']
function win(list){
 let cell=Array(81).fill(0)
 list.forEach((n,i)=>cell[n]=i%2+1)
 for(let n of list)for(let [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
 if(n%9+4*dx>=9||Math.floor(n/9)+4*dy<0||Math.floor(n/9)+4*dy>=9)continue
 if([1,2,3,4].every(t=>cell[n+t*(dy*9+dx)]===cell[n]))return cell[n]
 }
 return 0
}
function replyMove(list){
 let xs=Array.from({length:81},(_,i)=>i).filter(n=>!list.includes(n))
 for(let n of xs)if(win([...list,n])===2)return n
 for(let n of xs)if(win([...list,100,n])===1)return n
 const score=n=>list.reduce((p,c,i)=>p+(Math.max(Math.abs(n%9-c%9),Math.abs(Math.floor(n/9)-Math.floor(c/9)))===1?(i%2?4:3):0),0)-Math.abs(n%9-4)*.2-Math.abs(Math.floor(n/9)-4)*.2
 return xs.sort((a,b)=>score(b)-score(a))[0]
}
const rests={
 arts(){
 dialog('忙里偷闲',note('修好场地，挂上招牌，给熟客留桌。灶房和书屋从第三次留桌起，每次再学一门。')+`<div class="choices">${s.known.slice().sort((a,b)=>a-b).map(i=>button(artIcon(i)+artNames[i],hobbyPath[i])).join('')}</div>`+(s.known.length?'':'<p>檐下还有热水。招呼第一桌，留一杯茶给自己。</p>')+acts(goBtn('去接一桌','tea'),button('小菜牌','goods'),button('画匣','gallery'),button('看风景','hide')),'',true)
 },
 brew(){
 dialog('屋檐下 · 泡茶',`<div class="banner">${icon(0)}</div><h4>给自己留一杯</h4><p>揭盖放茶。嫩叶初泡清甜，桂花多焖片刻更香。</p>${acts(goBtn('添嫩叶','steep:0'),button('放桂花','steep:1'))}`,'arts')
 },
 steep(t){
 tmp.when=performance.now()
 dialog('看汤色 · 随时出汤',`<div style="background:#d7ad72;padding:22px;border-radius:10px"><div id="soup" style="margin:auto;border:12px double #fbf3d7;width:146px;height:146px;background:#ffe4a2;border-radius:50%;box-shadow:0 5px #704122,0 10px 12px #46241a88,inset 0 4px #9354234a;display:grid;place-items:center;color:#59491e">${t?'✿　✿':'❧　❧'}</div></div><p>看茶色慢慢转深，想喝就倒。放一整天也不会坏。</p>${acts(goBtn('出汤，抿一口','sip:'+t),button('重新添茶','brew'))}`,'brew')
 },
 sip(){
 dialog('一杯好茶',`<div class="banner">${icon(0)}</div><h4>${s.tea}</h4><p>${s.tea.includes('桂')?'闻着是花，喝完还想再闻一次。':s.tea.includes('浓')?'舌根稍有点涩，咽下去又甜了。':'像刚剥开的青豆。'}</p>${acts(goBtn('另泡一壶给客人','offerTea',Math.max(...s.visited)<2),button('再添一杯','brew'),button('放下茶杯','close'))}<p class="muted">有位熟客来过两回，就能拿这张茶方招待他。</p>`,'arts')
 },
 cook(i){
 dialog('灶房 · '+artNames[i],`<div class="banner streetArt">${artIcon(i)}</div><p>柴米调料都已备好，你想怎么做？</p>`+choices[i].map((n,c)=>`<button class="card" style="width:100%" data-do="dish:${i}:${c}">${labels[i][c]}　<span class="muted">做一份${n}</span></button>`).join(''),'arts')
 },
 wine(){
 let d=s.brewing,wait=d?d.seat+2-s.seats:0
 dialog('灶房 · 酿一坛酒',`<div class="banner streetArt">${artIcon(12)}</div>`+(s.privateWine?acts(button(`私藏 ${s.privateWine} 壶 · 温一壶自饮`,'drink')):'')+(d?`<h4>${esc(d.name)}</h4><p>${wait>0?'再过 '+wait+' 席就能开坛。':'酒香从坛口透出来了。你要留多少？'}</p>`+(wait>0?acts(goBtn('接一席茶','tea')):acts(goBtn('自留一壶，另两壶待售','uncork:2'),button('三壶都留给客人','uncork:3'))):`<p>挑一种酒封坛，过两席茶再揭盖。一坛分三壶，不会过期。</p>${acts(goBtn('封一坛米酒','seal:0'),button('封一坛桂花酒','seal:1'))}`), 'arts')
 },
 goods(){
 let rows=s.dishes.map((d,i)=>{
 const who=guests[d.sign],target=builds[d.sign][4]
 let buy=has(s,d.sign)?goBtn(d.on?'取下菜牌':d.trial?'请他来':d.tasted?'挂到'+target:'请'+who+'尝尝',d.trial?'sign:'+d.sign:'offer:'+i,d.num===0):button('修'+builds[d.sign][0],'build')
 return `<div class="card"><div class="row">${icon(d.tea?0:d.drink?1:8)}<div class="grow"><h3>${esc(d.name)} × ${d.num}</h3>${who}喜欢 · 每份 ${d.price} 文 · 卖过 ${d.sold} 份</div></div>
 <p>${d.on?'正在卖给'+who:d.trial?'下次留桌试味':d.tasted?'客人尝过，可以挂牌':'还没尝过'} · ${has(s,d.sign)?target:'先修'+builds[d.sign][0]}</p>${acts(buy,d.on?button('请他来','sign:'+d.sign):'')}</div>`
 }).join('')
 dialog('小菜牌 · 卖给熟客',note('先请客人尝一口，下一回再挂牌。每家招牌同时只卖一样。没挂牌就留在手里。')+(rows||'<p>先自己泡一杯茶，或去灶房做一碗饭吧。</p>')+acts(button('去做一份','arts'),button('接客','tea')))
 },
 chess(){
 const game=s.chess,v=win(game)
 dialog('树下 · 五子棋',`<div id="board">${Array.from({length:81},(_,n)=>`<button aria-label="落子 ${n+1}" data-do="stone:${n}" class="${!game.includes(n)?'':(game.indexOf(n)%2?'white':'black')+(game.at(-1)===n?' last':'')}"></button>`).join('')}</div><p>${v===1?'你赢了！老先生伸手要再来一盘。':v===2?'老先生赢了，笑着把棋盘转向你。':game.length>=81?'这一盘和了。':'你执黑，横竖斜连成五子就赢。可以随时封盘。'}</p>${acts(button('悔棋','undo','',!game.length),button('重开一盘','newChess'),goBtn('封盘回院','close'))}`,'arts')
 },
 fish(){
 tmp.cast=0
 dialog('木台 · 看漂',`<button id="pond" data-do="catch"><i hidden></i><span>挑个落点吧</span></button><p>漂沉下去、水纹散开时，点水面提竿。错过了鱼还会来。已放归 <b id="count">${s.fish}</b> 尾。</p>${acts(button('抛向荷叶','cast:0'),button('抛到远处','cast:1'),goBtn('提竿','catch'))}`,'arts')
 },
 tai(){
 tmp.phase=0;tmp.still=false
 dialog('石坪 · 二十四秒云手',`<canvas width="240" height="118" id="tai"></canvas><h4 id="pose">起势</h4><p>可以放下手机，跟着画面同侧舒展。随时停，无需摄像头。</p>${acts(goBtn('停在这儿','still'),button('收势回院','close'))}`,'arts')
 },
 flower(){
 let g=s.garden,ripe=g&&s.seats>=g.seat+2
 dialog('花圃 · 窗下花盆',`<div class="banner" style="font-size:74px">${g?ripe?['🌸','🌻','🌷'][g.type]:'🌱':icon(4)}</div><p>${g?ripe?'开花了。花会留在院里，也可以重新播种。':'还差 '+(g.seat+2-s.seats)+' 席就开花了。':'选一包种子，过两席再来。花不会枯。'}</p>`+acts(...['桃花','葵花','郁金香'].map((n,i)=>button(g?'改种'+n:n,'plant:'+i))), 'arts')
 }
}

Object.assign(rests,{
 draw(i){
 dialog(i===6?'笔墨 · 写字':'丹青 · 画眼前景',`<p class="muted">用鼠标或手指落笔。选一处取景，挂起后等喜欢它的客人上门。</p><canvas class="paint" id="paint" width="360" height="225"></canvas>${acts(button('墨黑','color:0'),button('朱砂','color:1'),button('青绿','color:2'),button('清纸','blank'))}<h4>落款题签</h4>${acts(goBtn('渡口','frame:1'),button('花信','frame:3'),button('棋趣','frame:0'),button('无题','frame:5'))}`,'arts')
 initPaint(i)
 },
 poem(){
 dialog('诗笺 · 留一句话',`<p>檐下滴着水，你想写点什么？</p><input id="verse" style="width:100%" maxlength="24" value="雨停还欠一颗白">${acts(button('换一句','randomVerse'),goBtn('落在纸上','write'))}`,'arts')
 },
 qin(){
 dialog('书屋 · 抚琴',`<p>指尖轻触，听一声余韵。再点一次可再拨一声。</p><button aria-label="轻拨琴弦" data-do="pluck" style="display:block;width:100%;padding:18px;border:5px double #d6924f;border-radius:28%;background:#50291d">${'<hr style="border:1px solid #f4ce9a;margin:10px 0">'.repeat(7)}</button>${acts(button('按弦止音','hush'))}`,'arts')
 },
 gallery(){
 dialog('画匣 · 廊下留影',note('挂一幅在院里。约喜欢它的客人来，对方会留下出价。原作只卖一次。')+s.paintings.map((a,i)=>`<div class="card"><div class="row"><img class="miniart" src="${a.pic}"><div><b>${esc(a.name)}</b><p>${a.sold?'原作已售，留影在此':a.seen?guests[a.sign]+' 愿出 24 文':a.hung?'挂在院里，等'+guests[a.sign]+'来':'收在画匣里'}</p></div></div>${a.sold?'':acts(button(a.hung?'摘下':'挂在院里','hang:'+i),a.seen?goBtn('看看出价','sale:'+i):a.hung?goBtn(has(s,a.sign)?'请'+guests[a.sign]+'来':'先修'+builds[a.sign][0],has(s,a.sign)?'sign:'+a.sign:'build'):'')}</div>`).join('')+(s.paintings.length?'':'<p>书屋开张后，可以把写好的字和小景挂在这里。</p>')+acts(button('回闲趣','arts')))
 },
 sale(i){
 let a=s.paintings[i]
 dialog('客人留了话',`<div class="row"><img class="miniart" src="${a.pic}"><div><b>${guests[a.sign]} · 出价 24 文</b><p>${['“这手棋我得带回去，摆给老友看看。”','“那根歪桩是我爹打的。我想拿给他瞧瞧。”','','“花谢得快，纸上这枝倒能一直开着。”','','“我想给学生看看这笔。”'][a.sign]}</p></div></div>${note('卖掉后只能在画匣看留影，不能再挂、再卖。留下来可以随时再考虑。')}${acts(goBtn('留在院里','gallery'),button('卖出原作，收 24 文','sell:'+i))}`,'gallery')
 }
})
function initPaint(i){
 const c=$('paint'),ctx=c.getContext('2d')
 ctx.fillStyle='#f8e8bb';ctx.fillRect(0,0,360,225)
 if(i===13){
  ctx.fillStyle='#7d9980';ctx.beginPath();ctx.moveTo(0,115);ctx.lineTo(75,50);ctx.lineTo(160,123);ctx.lineTo(231,65);ctx.lineTo(360,130);ctx.lineTo(360,140);ctx.lineTo(0,140);ctx.fill()
  ctx.fillStyle='#a3beb0';ctx.fillRect(0,140,360,85)
 }
 tmp.ink='#382418';tmp.inked=false
 function pos(e){let b=c.getBoundingClientRect();return [(e.clientX-b.x)*c.width/b.width,(e.clientY-b.y)*c.height/b.height]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);paintPen=pos(e);tmp.inked=true;ctx.fillStyle=tmp.ink;ctx.fillRect(...paintPen,4,4)}
 c.onpointermove=e=>{if(!paintPen)return;ctx.beginPath();ctx.moveTo(...paintPen);paintPen=pos(e);ctx.lineTo(...paintPen);ctx.lineWidth=i===6?7:3;ctx.lineCap='round';ctx.strokeStyle=tmp.ink;ctx.stroke()}
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>paintPen=null
}
function sealArt(c,name,sign){s.paintings.unshift({name,sign,pic:c.toDataURL(),hung:false,sold:false,seen:false});change('gallery')}
function hobby(action,i,j,b){
 switch(action){
 case 'offerTea':return makeDish(s.tea,s.visited.indexOf(Math.max(...s.visited)),false,true)
 case 'dish':return makeDish(choices[i][j],i===9?0:i===10?1:i===11?3:4)
 case 'drink':if(s.privateWine>0){s.privateWine--;sync();alertMsg('捧一小杯，坐在窗下看水。')}return
 case 'seal':s.brewing={seat:s.seats,name:i?'桂花酒':'米酒'};return sync()
 case 'uncork':{let d=s.brewing;if(!d||d.seat+2>s.seats)return;s.brewing=null;if(i===2){s.privateWine=(s.privateWine||0)+1;log(s,'自留一壶'+d.name,0)}return makeDish(d.name,d.name==='米酒'?4:3,true,false,i)}
 case 'offer':{let d=s.dishes[i]
 if(!d||!d.num)return
 if(d.on){d.on=false;return sync()}
 for(const e of s.dishes)if(e.sign===d.sign){e.on=false;e.trial=false}
 if(!d.tasted)d.trial=true;else d.on=true
 s.scatter=false;s.sign=d.sign;change('tea');alertMsg(d.trial?'下次留桌，先尝一口':'已经上牌，下次留桌就卖');return}
 case 'stone':{let g=s.chess;if(g.includes(i)||win(g)||g.length>=81)return
 g.push(i);if(!win(g)&&g.length<81)g.push(replyMove(g));if(win(g)===1)s.wins++;return sync()}
 case 'undo':s.chess.splice(-((s.chess.length%2)||2));return sync()
 case 'newChess':s.chess=[];return sync()
 case 'cast':tmp.cast=performance.now();tmp.bite=false;tmp.near=i;$('pond').querySelector('i').hidden=false;$('pond').querySelector('i').style.left=i?'30%':'65%';return
 case 'catch':if(tmp.bite&&tmp.cast){s.fish++;save();go('fish');alertMsg('掌心里一尾小鲫鱼，翻了个身又游走了。')}else alertMsg(tmp.cast?'只带起几滴水。再等等。':'先选个落点。');return
 case 'still':tmp.still=!tmp.still;b.textContent=tmp.still?'继续云手':'停在这儿';return
 case 'plant':s.garden={seat:s.seats,type:i};return sync()
 case 'color':tmp.ink=['#382418','#bd4329','#206552'][i];alertMsg('已换墨色');return
 case 'blank':return initPaint(6)
 case 'frame':if(!tmp.inked)return alertMsg('先在纸上落一笔。');return sealArt($('paint'),['棋趣','渡口','','花信','','无题'][i],i)
 case 'randomVerse':$('verse').value=['一壶春雨半溪云','桥头灯火等归人','满院落花茶未凉'][(tmp.verse=(tmp.verse||0)+1)%3];return
 case 'write':{let t=$('verse').value.trim();if(!t)return
 let c=document.createElement('canvas');c.width=360;c.height=225;let x=c.getContext('2d');x.fillStyle='#faeaba';x.fillRect(0,0,360,225);x.fillStyle='#372515';x.textAlign='center';x.font='bold 24px KaiTi,serif';x.fillText(t.slice(0,12),180,100,320);x.fillText(t.slice(12),180,145,320);sealArt(c,t,5);return}
 case 'hang':{let a=s.paintings[i],hung=a.hung;for(let w of s.paintings)w.hung=false;if(!a.sold)a.hung=!hung;return sync()}
 case 'sell':{let a=s.paintings[i];if(a.seen&&!a.sold){a.sold=true;a.hung=false;log(s,guests[a.sign]+'收下《'+a.name+'》',24);change('gallery')}return}
 case 'pluck':$('qin').currentTime=0;$('qin').play().catch(()=>alertMsg('声音没能播放。'));return
 case 'hush':$('qin').pause();return
 }
}

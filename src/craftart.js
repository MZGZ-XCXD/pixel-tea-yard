
function winningStones(game){
 for(let k=0;k<game.length;k++){
  const n=game[k]
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
   if(n%9+4*dx>=9||Math.floor(n/9)+4*dy<0||Math.floor(n/9)+4*dy>=9)continue
   const row=Array.from({length:5},(_,i)=>n+i*(dy*9+dx))
   if(row.every(cell=>game.indexOf(cell)>=0&&game.indexOf(cell)%2===k%2))return row
  }
 }
 return []
}
function boardArt(game){
 const marks=winningStones(game),fresh=tmp.stones||0
 tmp.stones=0
 return Array.from({length:81},(_,n)=>{
  const i=game.indexOf(n),state=i<0?'':i%2?'white':'black'
  const classes=[state,n===game.at(-1)?'last':'',marks.includes(n)?'aligned':'',i>=0&&i>=game.length-fresh?'falling':'',[20,24,40,56,60].includes(n)?'star':'']
  return `<button aria-label="${i<0?'落子':i%2?'白棋':'黑棋'} ${n+1}" data-do="stone:${n}" class="${classes.join(' ')}"></button>`
 }).join('')
}
function sealMark(i){
 const mask=[
  '<path d="M10 28Q17 23 20 11M14 23Q6 23 6 17Q13 16 14 23M18 19Q20 13 28 14Q27 20 18 19"/><circle cx="16" cy="10" r="4"/><circle cx="22" cy="8" r="4"/><circle cx="20" cy="13" r="4"/>',
  '<path d="M16 4Q22 14 22 17A6 6 0 1 1 10 17Q10 14 16 4ZM6 12L4 17M28 12L26 18M5 26Q11 24 16 26T27 26"/>',
  '<path d="M4 20H28L23 25H8ZM15 5V20M14 7L6 17H14ZM18 6L25 17H18ZM6 28H24"/>'
 ]
 return `<b><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M2 2H30V30H2Z"/>${mask[i]}</svg></b>`
}
function craftFlowers(o){
 for(const c of document.querySelectorAll('.bouquet canvas')){
  const g=inkTools(c),{box,oval,shape,line,at,sin,cos}=g,v=o.choice[+c.dataset.slot]
  if(v===undefined){
   oval(46,68,36,6,'#24342b6b');oval(46,67,33,5,'#b07d42');oval(46,66,31,4,'#72492d')
   line(38,37,54,37,2,'#ffebbb');line(46,29,46,45,2,'#ffebbb')
   continue
  }
  if(o.k===6){
   const color=['#f7e1a5','#f7a933','#8cbb4c'][v]
   oval(47,68,34,6,'#28181b88')
   oval(46,65,20,5,'#1e3933');box(27,60,39,5,'#50847f')
   shape('#173e43',9,26,82,26,73,51,60,63,31,63,17,51)
   shape('#7eb9a8',12,26,79,26,71,50,59,60,31,60,19,50)
   shape('#fff3cf',14,26,68,26,60,52,53,60,33,60,19,47)
   oval(46,26,37,13,'#36352b');oval(46,25,35,12,'#fff6df')
   oval(46,25,31,9,'#a67340');oval(46,26,30,8,color)
   for(let j=0;j<3;j++)box(23+j*5,23-j%2*2,5,2,'#ffffda')
   for(let i=-2;i<=2;i++)oval(43+i*9,49-i*i,3,3,'#437f78')
   if(v===1)for(let i=0;i<3;i++)blossom(g,51+i*3,24+i%2*3,0,.23)
   if(v===2){oval(54,25,8,6,'#679633');oval(52,24,6,4,'#d4e272');box(49,22,3,2,'#fffbcc')}
   continue
  }
  line(46,34,41,75,4,'#1a3929');line(45,33,40,75,2,'#a1bd54')
  greenLeaf(g,44,69,1.35,-1,.28);greenLeaf(g,45,68,1.42,1,-.15)
  if(v===2){blossom(g,45,33,1,1);continue}
  const tones=[['#802333','#ed4438','#ff9276'],['#9d7540','#ffe6ae','#fffddf'],null,['#512a67','#a665bc','#e5bbff']][v]
  for(let layer=0;layer<3;layer++){
   const n=v===3?5:8
   for(let i=0;i<n;i++)at(46,32,()=>{
    oval(0,-16,11,14,tones[0]);oval(0,-17,10,12,tones[1]);oval(1,-21,8,6,tones[2])
   },i*2*Math.PI/n+layer*.38,1-layer*.27)
  }
  oval(46,33,6,6,'#e77a26')
  for(let j=0;j<10;j++)box(45+sin(j*2.2)*5,32+cos(j*2.2)*5,3,3,'#ffe775')
 }
}
if(typeof module!=='undefined')module.exports={winningStones}

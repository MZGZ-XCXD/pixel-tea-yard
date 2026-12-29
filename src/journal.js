
// Separate pages for a guest's own tea, each workshop, and each shared table.
// Only save numbers describing the work the player actually handed over.
function pageOf(s,k,c){return s.book?.find(p=>p.k===k&&p.c===c)}
function guestKey(o){
 if(o.pair)return 8+o.pairId
 if(o.id>=0)return o.id
 // The wine buyer in the first row is also the ferryman.
 return o.k===6&&o.row===0?1:8+o.row
}
function oldOrder(s,o){
 const page=pageOf(s,o.k,guestKey(o))
 return !!(page?.usual&&!o.pair&&!o.kind&&(o.k||page.n>=2))
}
function chatStage(r){
 return r.job===2?2:r.visits>=1?1:0
}
function jotDown(s,o,made,tip){
 const k=o.k,c=guestKey(o)
 s.book??=[]
 let page=pageOf(s,k,c)
 if(!page){
  page={k,c,n:0,recent:[]}
  s.book.push(page)
 }
 const kind=o.pair?3:o.kind||0
 page.n++
 page.recent.unshift({made:made.slice(),tip,kind})
 page.recent.length=Math.min(page.recent.length,3)
 if(o.spoke&&o.chatStage!==undefined&&s.town?.[c]){
  s.town[c].chats=(s.town[c].chats||0)|(1<<o.chatStage)
 }
 if(tip===6&&kind===0&&!page.usual){
  page.usual=k===2?[made[0]]:made.slice()
  return true
 }
 return false
}
function validBook(s){
 if(s.town?.some(r=>r.chats!==undefined&&(!Number.isInteger(r.chats)||r.chats<0||r.chats>7)))return false
 if(s.book===undefined)return true
 if(!Array.isArray(s.book)||s.book.length>49)return false
 const pages=new Set(),int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
 for(const p of s.book){
  if(!p||!int(p.k,0,6)||!int(p.c,0,12))return false
  const {k,c,n,recent,usual}=p,key=k*16+c
  if(pages.has(key)||!int(n,1,s.stores[k].orders)||!Array.isArray(recent)||recent.length!==Math.min(3,n))return false
  pages.add(key)
  const pair=!k&&c>=8
  if(!k&&(c>11||!pair&&!(s.town?.[c]?.visits>=n)))return false
  if(k&&(c<8?[2,1,5,4,4,3,6,2][c]!==k&&!(k===6&&c===1):k===2&&c===12||k===6&&c===8))return false
  const limits=[pair?[7,2,10,10]:[7,2,10],[2,5],[1,48],[3,2,1],[2,8],[3,3,3],[2,2,2]][k]
  const validMade=a=>Array.isArray(a)&&a.length===limits.length&&a.every((v,j)=>int(v,!k&&j>=2?3:k===1&&j===1?1:0,limits[j]))
  if(usual!==undefined&&(pair||!(k===2?Array.isArray(usual)&&usual.length===1&&int(usual[0],0,1):validMade(usual))))return false
  if(!recent.every(r=>r&&validMade(r.made)&&int(r.tip,0,pair?7:6)&&(pair?r.kind===3:k?r.kind===0:int(r.kind,0,2))))return false
 }
 return true
}
if(typeof module!=='undefined')module.exports={pageOf,guestKey,oldOrder,chatStage,jotDown,validBook}

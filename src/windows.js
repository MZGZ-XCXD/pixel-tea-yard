
function playScene(dt=0){
 const moving=animated()
 if(view==='tai'){
  if(tmp.still&&dt)return
  const before=tmp.phase
  tmp.phase+=dt
  if(before<24&&tmp.phase>=24)rememberVisitor(0)
  if(!moving&&dt&&Math.floor(tmp.phase/4)===Math.floor(before/4))return
  return tai()
 }
 const garden=view==='flower',wine=view==='wine',music=view==='qin'
 if(!garden&&!wine&&!music)return
 const w=tmp.scene
 w.age+=dt
 if(garden){
  const plant=s.garden,stage=plant?Math.max(0,Math.min(2,s.seats-plant.seat)):-1
  if(w.stage!==stage){
   w.version++;w.stage=stage;w.age=0;w.water=-5
   $('cutBox').hidden=stage!==2
   $('cutBox').classList.toggle('ready',stage===2)
   if(dt&&stage===2&&!guiding&&lessonDue(25)){detectLesson();guideSync(true)}
   $('sprout').textContent=plant?['桃花','葵花','郁金香'][plant.type]+['冒了芽。再接两席茶，就能见花。','结花苞了。再接一席茶就开。','开了。剪一枝送去花铺，两席茶后还会开。改种会换掉这一盆。'][stage]:'挑一包种子，过两席再来看花。花不会枯。'
  }
 }
 if(!moving&&dt&&w.last===w.version)return
 w.last=w.version
 const age=w.age,g=inkTools($(garden?'garden':wine?'jar':'lute'))
 g.ctx.clearRect(0,0,400,225)
 if(garden)paintGarden(g,w,moving?age:10,moving)
 if(wine)paintWine(g,w,moving?age:10,moving)
 if(music)paintStrings(g,w,moving?age:0,moving)
}
function enterScene(){
 tmp.scene={age:0,version:0,water:-5,notes:Array(7).fill(-2),lit:-1}
 playScene()
}
function ceramic(g,x,y,scale=1){
 const {at,oval,box,shape,line}=g
 at(x,y,()=>{
  const ink='#172f39',sea='#26615c',green='#5baba0',glaze='#8ed8ae',edge='#ffe691'
  oval(3,3,63,9,'#29111180')
  oval(0,-1,38,6,ink);box(-37,-6,74,6,ink);oval(0,-4,36,5,edge)
  shape(ink,-57,-41,57,-41,47,-9,35,-3,-32,-3,-48,-10)
  shape(sea,-53,-39,54,-39,45,-11,34,-6,-32,-6,-45,-11)
  shape(green,-52,-37,40,-36,32,-9,-22,-8,-44,-13)
  shape(glaze,-48,-33,-5,-34,-14,-12,-39,-15)
  line(-43,-31,-39,-20,3,'#e7f5bb')
  oval(0,-42,61,11,ink);box(-61,-43,122,8,ink)
  oval(0,-36,61,9,ink);oval(0,-37,59,8,sea)
  oval(0,-40,59,8,edge);oval(0,-43,59,9,glaze)
  oval(0,-44,55,7,ink);oval(0,-42,53,6,'#7e422d')
  for(let i=0;i<34;i++)box(-47+i*37%92,-44+i*13%5,3,2,['#b47139','#503326','#d99649'][i%3])
  for(let i=-2;i<=2;i++){
   const x=i*15,y=-20-i*i*.5
   for(let j=0;j<5;j++)oval(x+Math.sin(j*1.257)*3,y+Math.cos(j*1.257)*3,2,2,'#fff6c9')
   box(x-1,y-1,3,3,'#eb8126')
  }
 },0,scale)
}
function greenLeaf(g,x,y,size,side,angle){
 const {at,shape,line}=g
 at(x,y,()=>{
  shape('#183c2d',0,0,4,-12,14,-17,29,-18,21,-6,10,0)
  shape('#488d38',2,-1,6,-11,14,-15,26,-17,20,-7,11,-2)
  shape('#a8cc49',4,-5,7,-11,16,-15,24,-16)
  line(0,0,19,-12,1,'#c7dc56')
 },angle,side*size,size)
}
function blossom(g,x,y,type,scale,tilt=0){
 const {at,oval,shape,box,cos,sin,PI}=g
 if(scale<.03)return
 at(x,y,()=>{
  if(type===2){
   shape('#681f32',0,4,-14,-3,-17,-36,-9,-30,0,-41,10,-30,18,-36,14,-6)
   shape('#bd293f',0,2,-12,-6,-15,-32,0,-20,15,-32,12,-7)
   shape('#fa6145',-9,-30,0,-38,10,-31,-3,-11)
   shape('#ffb367',-14,-31,0,-19,6,-9,-8,-7)
   shape('#ef3f40',-4,-3,-1,-18,15,-33,10,-7)
   return
  }
  const n=type?16:5
  for(let i=0;i<n;i++){
   at(0,0,()=>{
    if(type){
     shape('#a8541e',-5,-11,-6,-21,-1,-30,4,-24,6,-12)
     shape('#ffb024',-4,-9,-4,-21,-1,-28,4,-23,4,-11)
     shape('#ffeb60',0,-14,-1,-27,4,-23)
    }else{
     oval(0,-9,8,8,'#9b3548');oval(0,-10,7,6,'#ff8f9e')
     oval(-2,-12,4,4,'#ffc2b2');box(-3,-14,4,2,'#fff2cd')
    }
   },2*PI*i/n)
  }
  oval(0,0,type?13:6,type?13:6,type?'#682f26':'#cd3953')
  if(type)oval(-1,-2,10,10,'#9e4920')
  for(let i=0;i<(type?34:8);i++){
   const r=(type?11:6)*Math.sqrt(i/(type?34:8))
   box(r*sin(i*2.4),r*cos(i*2.4),2,2,i%3&&type?'#e98824':'#fff37d')
  }
 },tilt,scale)
}
function paintGarden(g,w,t,moving){
 const {at,oval,box,line,shape,cos,sin}=g
 const plant=s.garden,stage=plant?Math.max(0,Math.min(2,s.seats-plant.seat)):-1
 const type=plant?.type||0,bend=sin(t*1.65)*.07
 if(moving)drifting(g,t,14)
 ceramic(g,200,204)
 if(plant){
  const rise=Math.min(1,t*1.8),open=Math.max(0,Math.min(1,(t-.28)*1.8))
  const h=(stage===0?35:stage===1?66:91)*rise
  const bob=Math.max(0,1-(t-w.water)*.6)*sin((t-w.water)*10)
  at(200,162,()=>{
   const top=-h
   line(0,0,0,top,5,'#163829');line(-1,0,-1,top,2,'#92b642')
   for(const side of [-1,1]){
    greenLeaf(g,0,top*.48+side*4,rise*(stage?.97:.82),side,bend*2)
    if(!stage)continue
    greenLeaf(g,0,top*.22+side*2,1.25*rise,side,side*.18)
    const bx=side*(type===0?47:39),by=top*.72+side*6
    line(0,top*.25,bx,by,5,'#173725');line(-1,top*.25,bx,by,2,'#81a435')
    greenLeaf(g,bx*.62,by*.77,.8,side,side*.26)
    if(stage===1)oval(bx,by,6,9,'#9ebb39')
    else blossom(g,bx,by,type,open*(type===0?1.08:.73),side*.33)
   }
   if(stage===2){
    blossom(g,0,top,type,open*(type===0?1.35:1.08),bend)
    if(type===0)for(const d of [-1,1]){
     line(0,top*.6,22*d,top+9,3,'#6a4727')
     blossom(g,22*d,top+9,0,open*.73,bend)
    }
   }else{
    greenLeaf(g,0,top+7,.64*rise,1,-.35)
    if(stage===1){oval(0,top-5,8,11,'#445824');oval(0,top-9,7,9,['#ff8c8a','#f9ae33','#fa4956'][type])}
   }
  },bend+.05*bob)
 }
 const f=moving?t-w.water:-1
 if(f>=0&&f<1.9){
  for(let i=0;i<25;i++){
   const u=f*1.5-i/22
   if(u<0||u>1)continue
   const x=316-102*u+i%4*3,y=40+118*u*u
   line(x,y,x-3,y+5,3,'#318395');line(x,y,x-1,y+3,2,'#ddffff')
  }
  for(let i=0;i<10;i++){
   const u=(f-.63-i*.06)*2
   if(u>=0&&u<1)box(218+sin(i*2)*28*u,161-56*u*(1-u),3,3,'#d3fff6')
  }
 }
 if(moving){
  const bx=123+36*Math.sin(t*1.06),by=85+25*Math.cos(t*1.7)
  at(bx,by,()=>{
   for(let d of [-1,1]){const r=4+3*cos(t*16);oval(d*r,-3,r,6,'#552731');oval(d*r,-3,r-1,4,'#ffb544');box(d*r,-5,2,2,'#fffbd4');oval(d*3,3,3,3,'#f07b35')}
   box(-1,-5,2,11,'#46242c')
  },.4*sin(t*2))
 }
}
function paintWine(g,w,t,moving){
 const {at,shape,box,line,oval,sin,cos}=g
 const d=s.brewing,age=d?Math.min(2,s.seats-d.seat):0
 const ink='#381e24',gold='#ffd47f',rim='#a45d33'
 if(moving)drifting(g,t,13,2)
 oval(209,203,94,11,'#2a181ea1')
 for(const side of [-1,1]){
  at(200+side*88,189+side*3,()=>{
   oval(2,5,35,7,'#36192266')
   shape(ink,-31,-19,31,-19,17,3,-15,3)
   shape('#749793',-28,-18,28,-18,16,0,-14,0)
   shape('#fff8d5',-26,-15,20,-15,9,-2,-14,-2)
   oval(0,-19,30,6,ink);oval(0,-20,29,5,'#fff6c9');oval(0,-19,25,4,side>0?'#ac6c24':'#e3cc81')
   for(let i=0;i<15;i++){
    const x=sin(i*4)*21,y=-20-6*cos(i*2.35)-i%3*3
    if(side===1)blossom(g,x,y,1,.16)
    else oval(x,y,5,2,'#fff2cb')
   }
  },0,.92)
 }
 at(200,140,()=>{
  oval(0,4,63,64,ink);oval(0,4,59,61,'#56252a');oval(-4,0,54,60,rim)
  oval(-13,-3,43,51,'#c5793c');oval(-18,-21,32,28,'#eb9a50')
  oval(-36,-28,7,10,gold);box(-40,-34,4,6,'#ffeed1')
  box(-35,56,70,10,ink);box(-32,57,64,6,'#84412e')
  box(-34,-69,68,23,ink);box(-29,-66,58,22,rim)
  oval(0,-69,39,10,ink);oval(0,-70,37,7,gold);oval(0,-70,31,5,'#441d1a')
  if(d){
   const lift=Math.round(Math.max(0,1-t*2.6)**2*35)
   at(0,-70-lift,()=>{
    shape(ink,-38,-4,-7,-12,30,-9,52,28,31,25,17,39,-2,29,-18,38,-33,24,-53,30)
    shape('#b72c24',-36,-3,-7,-10,30,-6,49,25,31,23,17,35,-2,26,-18,35,-33,21,-48,26)
    shape('#f55a30',-38,0,-23,-6,14,-8,30,-5,-13,10,-41,22)
    for(let j=-2;j<=2;j++)line(j*12,5,j*20,22,3,'#8d1d1b')
    box(-39,8,79,6,ink);box(-38,9,76,3,gold)
    for(let side of [-1,1]){oval(side*8,13,8,4,'#f6a735');oval(side*8,13,5,2,'#8d2425');line(0,13,side*13,26,3,gold)}
   })
  }
  shape(ink,0,-27,30,6,0,39,-30,6)
  shape(gold,0,-24,27,6,0,36,-27,6)
  shape('#a7241e',0,-21,24,6,0,33,-24,6)
  if(d?.name==='桂花酒')blossom(g,0,6,1,.57)
  else for(let i=0;i<6;i++){
   line(-4,18,6,-6,2,gold);oval(-4+i*2,-3+3*i,5,2,'#ffe7a3')
  }
 })
 if(d&&age===2)for(let i=0;i<13;i++){
  const z=(i*7+t*13)%43
  const x=202+cos(i*3+t)*46,y=71-z
  box(x,y,3,2,gold);box(x+1,y-2,1,5,'#ffefc4')
 }
}

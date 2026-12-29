-- aseprite -b --script-param "root=$PWD" --script tools/storefront.lua
-- Eight looping frames, seventeen 80 x 56 cells per frame. Keep the source editable.
local root=app.params["root"] or "."
local function file(path) return app.fs.joinPath(root,path) end
app.fs.makeDirectory(file('art'))
local W,H,N=80,56,8
local sheet=Image(W*N,17*H,ColorMode.RGB)
local spr=Sprite(W,H*17,ColorMode.RGB)
local cel,base
local pal={d=0x352034,b=0x73412c,c=0xa25529,r=0xcf4227,o=0xea8837,t=0xffbe54,y=0xffe993,w=0xfff5d9,g=0x174437,m=0x248670,a=0x70c78a,l=0xbad957,i=0x29435a,s=0x447886,u=0x84cecb,v=0xcaffeb,p=0xe85972,h=0xffa692,e=0x982e47}
local colors={}
for k,n in pairs(pal) do colors[k]=app.pixelColor.rgba(n>>16,(n>>8)&255,n&255,255) end
local function round(v) return math.floor(v+.5) end
local function put(x,y,k)
 x,y=round(x),round(y)
 if x>=0 and x<W and y>=0 and y<H then cel:drawPixel(x,y+base,colors[k]) end
end
local function rect(x,y,w,h,k)
 for j=0,h-1 do for i=0,w-1 do put(x+i,y+j,k) end end
end
local function oval(x,y,rx,ry,k)
 for j=-ry,ry do
  local r=round(rx*math.sqrt(1-j*j/((ry+.2)^2)))
  rect(x-r,y+j,2*r+1,1,k)
 end
end
local function line(x,y,u,v,k,n)
 local len=math.max(math.abs(x-u),math.abs(y-v),1)
 for i=0,len do rect(x+(u-x)*i/len,y+(v-y)*i/len,n or 1,n or 1,k) end
end
local function glint(x,y,n)
 if n<1 then return end
 rect(x-n,y,2*n+1,1,'y');rect(x,y-n,1,2*n+1,'w');put(x,y,'w')
end

local function shade() oval(39,48,25,4,'b');oval(39,47,21,3,'d') end
local function steam(x,y,i)
 for j=0,2 do
  local a=(i*2+j*5)%16
  for z=0,4 do rect(x+j*7+2*math.cos((a+z)*.45+j),y-z-a,2,1,a<10 and 'w' or 'v') end
 end
end
local function cup(x,y)
 oval(x,y+9,9,2,'d');rect(x-9,y,19,6,'i');oval(x,y+4,9,5,'i');oval(x,y+4,7,4,'s')
 rect(x-8,y,17,5,'u');rect(x-5,y+3,3,3,'v');oval(x,y,9,3,'w');oval(x,y,7,2,'b');rect(x-5,y,9,1,'o')
end
local function tea(i,t)
 shade()
 oval(46,30,14,12,'d');oval(46,30,12,10,'o');oval(46,30,10,8,'d');oval(46,30,8,7,'w')
 line(31,37,15,26,'d',7);line(30,36,15,26,'r',5);line(30,35,15,26,'o',2)
 rect(12,24,10,4,'d');rect(12,24,9,2,'t')
 oval(36,33,18,15,'d');oval(36,32,16,14,'g');oval(35,30,15,13,'m');oval(30,29,7,9,'a')
 rect(24,26,4,4,'v');rect(27,24,5,2,'v');rect(23,39,27,2,'t');rect(25,41,23,1,'o')
 local y=19+round(math.sin(t))
 oval(36,y,13,5,'d');oval(36,y-1,12,4,'t');oval(36,y-2,10,3,'a')
 oval(36,y-5,4,3,'d');oval(36,y-6,3,2,'o');rect(34,y-7,3,1,'y')
 cup(57,40);steam(49,38,i);steam(9,24,i)
end
local function rod(i,t)
 local y=32+2*math.sin(t)
 for n=0,2 do
  local r=(i+n*3)%9
  oval(47,y+7+r,8+r*2,2,'s');oval(47,y+6+r,7+r*2,1,'u')
 end
 line(12,44,21,19,'d',5);line(13,44,22,19,'c',3);line(21,19,32,10,'d',4)
 line(22,19,33,10,'o',2);line(33,10,47,12+math.sin(t),'b',2);rect(46,11+math.sin(t),3,4,'r')
 for j=0,2 do line(14+j*3,40-8*j,17+j*3,41-8*j,'t',2) end
 line(47,14+math.sin(t),47,y,'i');rect(46,y-6,3,14,'d')
 oval(47,y,4,8,'d');oval(47,y,3,7,'w');oval(47,y-3,3,4,'r');rect(45,y-5,2,3,'h');rect(45,y+3,5,2,'o')
 glint(62,27,round(3*math.sin(t)));glint(32,36,round(3*math.cos(t)))
end
local function stone(x,y,k)
 oval(x,y+1,5,4,'b');oval(x,y,5,4,k and 'd' or 'i');oval(x,y-1,4,3,k and 'i' or 'w');rect(x-2,y-3,2,2,k and 'u' or 'v')
end
local function board(i,t)
 rect(13,12,54,37,'d');rect(17,47,8,5,'b');rect(55,47,8,5,'b')
 rect(15,14,50,33,'c');rect(15,14,50,29,'t');rect(15,14,50,2,'y')
 for a=0,4 do rect(20+a*10,17,1,25,'c') end
 for a=0,3 do rect(20,17+a*8,41,1,'c') end
 stone(30,17,false);stone(30,25,true);stone(40,25,false);stone(30,33,true);stone(50,33,false);stone(50,41,true)
 local drop=({12,21,29,33,31,33,33,33})[i+1]
 stone(40,drop,true)
 if i>2 then glint(46,25,7-i) end
end
local function stove(i,t)
 shade()
 for j=0,7 do
  local x=18+j*5
  oval(x,39,4,9+2*math.sin(t+j),'r');oval(x,40,3,6+2*math.sin(t+j),'t');oval(x,42,2,4,'y')
 end
 local y=26+3*math.sin(t)
 line(47,y+4,68,y-6,'d',6);line(49,y+4,68,y-5,'c',4);line(49,y+4,68,y-5,'t',1)
 oval(35,y+3,24,11,'d');oval(35,y+1,23,10,'i');oval(30,y+4,12,5,'s')
 oval(35,y,25,6,'d');oval(35,y,23,5,'u');oval(35,y,21,4,'i')
 for j=0,35 do
  local a=j*1.66
  local z=math.max(0,math.sin(t+math.sin(a)*.5))*(6+j%14)
  local x=33+math.cos(a)*16+math.sin(t)*2
  rect(x,y-z+j%4-2,3,2,({'w','t','l','r','w','o'})[j%6+1])
 end
 steam(28,y-4,i);glint(11,18,round(3*math.cos(t)))
end
local function paper(i,t)
 shade()
 rect(13,16,50,31,'b');rect(14,17,48,28,'y');rect(17,19,42,24,'w')
 for j=0,1 do local x=11+j*48;rect(x,12,8,38,'d');rect(x+1,14,6,34,'o');rect(x+2,16,3,30,'y');rect(x+2,18,1,27,'w') end
 for j=0,2 do line(21+j*10,39,28+j*9,28+(j%2)*3,'m',2);line(27+j*9,29+(j%2)*3,35+j*9,40,'a',2) end
 rect(23,21,6,7,'r');rect(24,23,2,3,'w')
 local x=32+2*i
 line(31,39,x,39,'i',1);line(x,39,x+6,29,'d',4);line(x+4,31,x+7,27,'w',3)
 line(x+5,27,x+17,5,'d',5);line(x+6,27,x+18,5,'o',3);line(x+6,27,x+18,5,'t')
 rect(x+6,26,6,3,'e');put(x-1,40,'i')
end

local function bouquet(i,t)
 local a=math.sin(t)*2
 shade()
 for j=0,4 do
  local x=20+10*j+a
  local y=14+2*(j-2)^2+2*math.sin(t+j)
  line(38,47,x,y,'g',4);line(39,47,x,y,'a',2)
  oval(x,29,6,4,'g');oval(x,28,5,3,'l');line(x-4,27,x+3,30,'m')
  for u=0,4 do
   local v=u*1.256+t*.04
   local xx,yy=x+math.cos(v)*5,y+math.sin(v)*5
   oval(xx,yy,5,5,'b');oval(xx,yy,4,4,({'r','h','w','p','o'})[1+j]);rect(xx-2,yy-2,2,1,'w')
  end
  oval(x,y,4,4,'c');oval(x,y,3,3,'t');rect(x-2,y-2,3,2,'y')
 end
 line(25,33,37,49,'b',4);line(51,33,39,49,'b',4)
 for n=0,15 do rect(26+n,33+n,27-n*1.5,1,'y') end
 line(27,34,39,47,'w',2);oval(33,40,6,4,'e');oval(46,40,6,4,'e')
 oval(33,39,4,2,'p');oval(46,39,4,2,'p');rect(37,37,6,6,'r');rect(38,38,4,3,'h')
end
local function wine(i,t)
 shade()
 oval(32,33,17,16,'d');oval(32,32,16,15,'b');oval(30,30,14,13,'c');oval(24,28,5,7,'o')
 rect(20,21,4,6,'t');rect(23,20,4,3,'y')
 rect(23,12,19,8,'d');rect(24,12,17,7,'r')
 oval(32,12,12,5,'e');oval(32,10,11,4,'r');oval(29,9,6,2,'h')
 rect(20,14,24,2,'t');line(41,16,54,21+2*math.sin(t),'r',3)
 for z=-9,9 do local x=9-math.abs(z);rect(32-x,31+z,1+2*x,1,'r') end
 rect(28,28,9,2,'y');rect(31,26,2,10,'y');rect(28,33,8,2,'y')
 cup(55,40);local y=11+(i%6)*5
 if y<36 then oval(55,y,2,3,'t');rect(54,y-1,1,2,'w') else glint(56,35,3) end
 glint(65,28,round(3*math.sin(t)))
end
local function pack(i,t)
 shade()
 rect(16,20,48,26,'d');rect(18,21,44,22,'b');rect(19,22,42,2,'o')
 for j=0,3 do
  local x=21+j*10
  local y=22+4*math.sin(j*3+t)
  if j==2 then y=10+2*i end
  rect(x-1,y-5,11,18,'d');rect(x,y-4,9,16,j%2==0 and 'm' or 'r')
  rect(x,y-3,9,2,'t');rect(x+2,y+1,5,6,'y');rect(x+3,y+2,2,4,'c')
 end
 rect(15,29,50,20,'d');rect(17,31,46,16,'c')
 for j=0,1 do rect(17,31+8*j,46,6,'o');rect(17,31+8*j,46,1,'t') end
 for j=0,1 do local x=20+j*34;rect(x,30,5,18,'b');rect(x+1,30,3,17,'t');rect(x+1,32,2,2,'d');rect(x+1,42,2,2,'d') end
 rect(33,33,14,12,'r');rect(35,34,10,9,'y');rect(39,35,2,7,'b');rect(36,37,8,2,'c')
 glint(12,19,round(3*math.cos(t)));glint(66,24,round(3*math.sin(t)))
end
local function cat(i,t)
 local y=22+round(math.sin(t))
 oval(39,50,23,3,'b')
 for j=0,13 do
  local x=49+1.4*j+3*math.sin(j*.3+t);local h=46-.1*j*j
  oval(x,h,5,5,'d');oval(x,h,4,4,j>=10 and 'w' or j==8 and 'c' or 'o')
 end
 oval(39,39,17,13,'d');oval(39,39,15,11,'o');oval(36,39,10,11,'w')
 for j=0,1 do
  local x=29+j*17;oval(x,47,6,4,'d');oval(x,46,5,4,'w');rect(x,47,1,3,'h')
  for z=0,13 do
   local a=21+33*j+(1-j*2)*z*.32
   rect(a-z*.5,y-19+z,z+2,1,'d')
   if z>=4 then rect(a-z*.5+2,y-19+z,z-2,1,z<8 and 'o' or 'h') end
  end
 end
 oval(37,y+11,16,6,'e');rect(23,y+11,27,3,'r');oval(37,y+16,4,4,'b');oval(37,y+15,3,3,'t');rect(35,y+13,3,2,'y')
 oval(37,y,19,14,'d');oval(37,y,17,12,'o');oval(37,y+5,16,7,'w')
 for z=0,4 do rect(35-z,y-3+z,z*2+4,3,'w') end
 for j=-1,1 do rect(36+j*5,y-11,3,5,'c') end
 for j=0,1 do
  local x=28+17*j
  if i==5 then rect(x-3,y,7,2,'d') else oval(x,y,3,4,'d');rect(x-2,y-2,2,2,'w') end
  rect(x-3,y+5,5,2,'h')
  for z=0,1 do line(24+j*26,y+3+z*3,14+j*46,y+1+z*7,'d') end
 end
 rect(35,y+2,4,2,'e');rect(36,y+4,2,2,'b');rect(33,y+6,3,1,'b');rect(38,y+6,3,1,'b')
end
local function sign(i,t)
 local x=39+round(math.sin(t)*4)
 line(39,7,x-16,20,'b',2);line(39,7,x+14,20,'b',2)
 oval(39,7,3,3,'d');rect(38,5,3,2,'t')
 rect(x-22,18,45,27,'d');rect(x-20,20,41,23,'c');rect(x-19,21,39,20,'o');rect(x-18,22,37,18,'y')
 rect(x-10,26,21,10,'e');rect(x-8,30,17,2,'w')
 for j=0,1 do rect(x-19+36*j,29,3,3,'b') end
end
local function money(i,t)
 shade()
 for j=0,2 do
  for n=0,j+1 do
   local x=20+j*16;local y=44-n*4
   oval(x,y,10,5,'d');oval(x,y-1,9,4,'o');oval(x,y-2,9,3,'t');rect(x-3,y-4,7,4,'b')
  end
 end
 local x,y=39,23-10*math.abs(math.sin(t))
 local r=3+7*math.abs(math.cos(t))
 oval(x,y,r+2,12,'b');oval(x,y,r+1,11,'y');oval(x,y,r,9,'o');oval(x,y,r-2,8,'t')
 rect(x-r*.3,y-3,r*.6+1,7,'b');rect(x-r*.3,y+4,r*.6+1,1,'y')
 glint(20,23,round(3*math.sin(t)));glint(57,15,round(3*math.cos(t)))
end

local function plant(i,t)
 oval(39,50,18,3,'b')
 line(39,36,39+math.sin(t)*2,17,'g',3)
 for n=0,1 do
  local x=28+23*n+math.sin(t)*2
  local y=21+n*4+2*math.sin(t+n*3)
  oval(x,y,10,6,'g');oval(x,y-1,9,5,'m');oval(x,y-2,7,4,'l')
  line(40,30,x,y,'g',2)
 end
 oval(39,39,15,12,'i');oval(39,38,13,10,'s');oval(36,38,9,8,'u')
 rect(26,32,26,4,'i');rect(26,32,26,2,'y');rect(30,37,4,6,'v')
 glint(50,11,round(3*math.cos(t)))
end
local function food(i,t,kind)
 shade()
 if kind==3 then
  for j=0,1 do
   local x=27+25*j
   local y=23-j*6
   rect(x-12,y,25,47-y,'d');rect(x-10,y,21,45-y,'g');rect(x-10,y,17,45-y,'m');rect(x-8,y,3,44-y,'a')
   rect(x-11,y+11,23,4,'l');rect(x-11,y+11,23,1,'y');rect(x-11,y+14,23,1,'g')
   oval(x,y,12,6,'d');oval(x,y,11,5,'l');oval(x,y-1,9,4,'w')
   for a=0,4 do rect(x-6+3*a,y-1+math.sin(a*2)*2,2,2,a%2==0 and 'r' or 'g') end
  end
  steam(31,18,i);return
 end
 local y=28
 rect(30,42,19,8,'i');rect(31,43,17,5,'u')
 oval(39,32,23,14,'i');oval(39,31,21,13,'s');oval(37,32,17,11,'v')
 for j=0,5 do rect(24+j*5,38,2,3,'s') end
 oval(39,y,26,10,'i');oval(39,y-1,25,9,'v')
 oval(39,y,22,7,kind==1 and 'w' or 'o')
 if kind==0 then
  oval(39,25,18,8,'t')
  for a=1,58 do rect(38+14*math.cos(a*4.7),26+6*math.sin(a*.51),3,2,({'y','o','t','w','r','l','m'})[1+a%7]) end
  oval(40,23,11,6,'w');oval(40,22,6,4,'o');oval(40,21,5,3,'t');rect(37,20,3,2,'y')
 elseif kind==1 then
  for n=0,8 do rect(22+n*4,28+math.sin(n*2+t)*3,4,2,'y') end
  oval(40,27,5,3,'r');rect(37,26,3,2,'h')
  line(51,29,68,14,'i',4);line(52,29,69,14,'u',2)
 elseif kind==2 then
  for j=0,3 do
   for n=0,35 do put(22+n,25+j*2+math.cos(n*.5+j+t),'y') end
  end
  local z=10+3*math.sin(t)
  for n=0,3 do line(37+n*3,z,37+n*3+math.cos(t+n)*2,28,'y',2) end
  for j=0,1 do line(32,z+j*4,68,z+j*2-6,'b',3);line(32,z+j*4,68,z+j*2-6,'t') end
 elseif kind==4 then
  oval(39,28,21,7,'y')
  for j=0,4 do rect(24+j*7,27+math.sin(t+j)*3,4,2,'m') end
  local z=26+math.sin(t)
  oval(41,z,11,5,'s');oval(42,z-1,10,4,'u')
  line(34,z,27,z-5,'s',3);line(34,z,27,z+3,'s',3)
  rect(46,z-2,2,2,'d');rect(39,z-2,2,5,'v')
 end
 steam(24,23,i);steam(43,21,i)
end
local function rice(i,t)food(i,t,0)end
local function gruel(i,t)food(i,t,1)end
local function noodle(i,t)food(i,t,2)end
local function bamboo(i,t)food(i,t,3)end
local function soup(i,t)food(i,t,4)end
local draw={tea,rod,board,stove,paper,bouquet,wine,pack,cat,sign,money,plant,rice,gruel,noodle,bamboo,soup}
for i=0,N-1 do
 local frame=i==0 and spr.frames[1] or spr:newEmptyFrame()
 frame.duration=.14
 cel=Image(W,17*H,ColorMode.RGB)
 local t=i*math.pi/4
 for j=0,16 do
  base=j*H
  draw[j+1](i,t)
 end
 spr:newCel(spr.layers[1],frame,cel,Point(0,0))
 sheet:drawImage(cel,Point(W*i,0))
end
spr:saveAs(file('art/storefront.aseprite'))
sheet:saveAs(file('assets/storefront.png'))
print('storefront: '..#spr.frames..' frames, '..sheet.width..' x '..sheet.height)

-- aseprite -b --script-param "root=$PWD" --script tools/harvest.lua
-- Eight looping frames, six 80 x 56 cells per frame. Keep the source editable.
local root=app.params["root"] or "."
local function file(path) return app.fs.joinPath(root,path) end
app.fs.makeDirectory(file('art'))
local W,H,N=80,56,8
local sheet=Image(W*N,6*H,ColorMode.RGB)
local spr=Sprite(W,H*6,ColorMode.RGB)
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
local function fish(x,y,bend,cooked)
 local a=cooked and 'r' or 's'
 local b=cooked and 'o' or 'u'
 for j=0,10 do
  local y1=y+j*bend/10
  rect(x-12-j,y1-j*.65-2,2,round(j*1.3)+5,'d')
  if j>0 and j<10 then rect(x-12-j,y1-j*.65-1,1,round(j*1.3)+3,a) end
 end
 line(x-20,y-4+bend,x-11,y,'t')
 for i=1,2 do line(x-7,y-6,x-3,y-11,'d',2);line(x-3,y-10,x+6,y-6,a,3) end
 oval(x,y,16,8,'d');oval(x,y,15,7,a);oval(x,y+1,14,5,b);oval(x,y+4,11,2,cooked and 't' or 'v')
 for j=0,2 do for i=0,3 do rect(x-11+4*i+j%2,y-3+j*2,2,1,cooked and 'y' or 'w') end end
 oval(x+10,y-2,2,2,'d');put(x+11,y-3,'w');line(x+6,y-4,x+5,y+2,'d');rect(x+13,y+1,3,1,'d')
end
local function basket(f,t)
 for j=-3,3 do
  local x=40+j
  for i=0,24 do
   local v=i*math.pi/24
   put(x+math.cos(v)*21,31-19*math.sin(v),j==-3 and 'd' or j==3 and 'd' or j<0 and 't' or 'c')
  end
 end
 oval(40,30,30,9,'d');oval(40,30,28,8,'o');oval(40,30,26,6,'b')
 fish(40,25-round(3*math.sin(t)),round(4*math.sin(t*2)),false)
 for i=0,16 do
  local w=29-round(i*.46)
  rect(40-w,30+i,w*2,1,'d');rect(42-w,30+i,w*2-4,1,i%4==0 and 'b' or 'c')
  for j=-3,3 do rect(38+round(j*(w-2)/4)+math.floor(i/4)%2,30+i,4,1,i%4==0 and 'b' or (j<1 and 't' or 'o')) end
 end
 oval(40,46,21,3,'d');oval(40,45,20,2,'c')
 rect(10,29,60,5,'d');rect(11,30,58,2,'t');rect(13,30,29,1,'y')
 for j=1,4 do rect(16+j*10,28,3,7,'b');rect(16+j*10,29,2,4,'o') end
 glint(65,17,round(3*math.sin(t)))
 for j=0,2 do local u=((f+3*j)%8)/8;oval(15-9*u,23-45*u*(1-u)+9*u,1,1,'u');put(15-9*u,22-45*u*(1-u)+9*u,'v') end
end
local function meal(f,t)
 oval(40,38,34,12,'i');oval(40,35,35,12,'d');oval(40,35,33,10,'v')
 oval(40,35,30,9,'m');oval(40,35,28,8,'w');oval(40,35,26,7,'c')
 for i=0,13 do local x,y=39+25*math.cos(i*2.4),32+8*math.sin(i*2.4)
  oval(x,y,3,2,'g');oval(x,y-1,2,1,i%3==0 and 'r' or 'l') end
 fish(42,31,-2,true)
 for i=1,3 do line(30+i*4,33,33+i*4,26,'b',2);line(30+i*4,33,33+i*4,26,'y') end
 for i=0,6 do rect(32+i*2,25+i%3,3,1,i%2==0 and 'l' or 'g') end
 for j=1,3 do for i=0,13 do
  local z=(i+f*2+j*3)%18
  if z<15 then rect(20+j*10+math.sin(t+j+z*.4)*2,21-z,z<7 and 2 or 1,1,'w') end
 end end
 glint(62,25,round(2*math.cos(t)))
end
local function flowers(f,t,kind)
 for j=-1,1 do
  local x,y=40+j*16+round(2*math.sin(t+j)),16+math.abs(j)*6+round(math.cos(t+j))
  line(39,48,x,y,'g',3);line(39,48,x,y,'a')
  for k=-1,1,2 do
   local u=40+j*9+k*7
   oval(u,32,6,3,'g');oval(u,31,5,2,'m');line(u,32,u+k*4,30,'l')
  end
  if kind==2 then
   for k=-1,1 do oval(x+k*5,y,5,10,'d');oval(x+k*5,y,4,9,k==0 and 'o' or 'r') end
   oval(x-2,y+3,5,6,'p');line(x-6,y-5,x+3,y+3,'h',2);line(x+2,y+3,x+7,y-6,'t',2)
  else
   local n=kind==1 and 13 or 5
   for pass=0,1 do for i=1,n do
    local a=i*math.pi*2/n+t*.04
    local r=kind==1 and 4 or 6
    local u,v=x+math.cos(a)*7,y+math.sin(a)*7
    oval(u,v,r-pass,r-pass,pass==0 and (kind==1 and 'b' or 'e') or (kind==1 and 't' or 'h'))
    if pass==1 then rect(u-2,v-2,3,2,kind==1 and 'y' or 'w') end
   end end
   oval(x,y,5,5,kind==1 and 'b' or 'p');oval(x,y,3,3,kind==1 and 'c' or 't')
   for i=1,5 do put(x+3*math.sin(2.5*i),y+3*math.cos(2.5*i),'y') end
  end
 end
 for j=-1,1,2 do
  oval(40+j*6,42,6,4,'e');oval(40+j*6,41,4,2,'p');line(39,43,38+9*j,49,'r',3)
 end
 oval(40,42,3,3,'b');oval(40,41,2,2,'t');glint(65,12,round(3*math.cos(t)))
end
local function coins(f,t)
 for j=1,3 do for i=0,({4,7,3})[j] do
  local x,y=7+j*16,39-i*3+(j%2==0 and 5 or 0)
  oval(x,y,12,5,'d');oval(x,y,11,4,'c');oval(x,y-2,11,4,'b');oval(x,y-2,10,3,'t');rect(x-3,y-3,6,2,'b');rect(x-7,y-4,6,1,'y')
 end end
 local y=10+round(3*math.sin(t))
 oval(39,y,8,8,'b');oval(39,y,7,7,'t');oval(39,y,6,6,'o');oval(39,y,5,5,'t')
 rect(37,y-2,5,5,'b');glint(57,20,round(3*math.cos(t)));glint(12,30,round(3*math.sin(t)))
end
for i=0,N-1 do
 local frame=i==0 and spr.frames[1] or spr:newEmptyFrame()
 frame.duration=.14
 cel=Image(W,6*H,ColorMode.RGB)
 local t=i*math.pi/4
 for j=0,5 do
  base=j*H
  if j==0 then basket(i,t) elseif j==1 then meal(i,t) elseif j==5 then coins(i,t) else flowers(i,t,j-2) end
 end
 spr:newCel(spr.layers[1],frame,cel,Point(0,0))
 sheet:drawImage(cel,Point(W*i,0))
end
spr:saveAs(file('art/harvest.aseprite'))
sheet:saveAs(file('assets/harvest.png'))
print('harvest: '..#spr.frames..' frames, '..sheet.width..' x '..sheet.height)

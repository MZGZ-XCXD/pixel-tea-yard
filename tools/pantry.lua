-- aseprite -b --script-param "root=$PWD" --script tools/pantry.lua
-- Eight looping frames, thirteen 32 x 32 cells per frame. Keep the source editable.
local root=app.params["root"] or "."
local function file(path) return app.fs.joinPath(root,path) end
app.fs.makeDirectory(file('art'))
local W,H,N=32,32,8
local sheet=Image(W*N,13*H,ColorMode.RGB)
local spr=Sprite(W,H*13,ColorMode.RGB)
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


local function paint(j,i,t)
 local a=math.sin(t)
 oval(16,28,12,2,'b')
 if j==0 or j==3 then
  oval(16,19,12,10,'d');oval(16,19,11,9,'c');oval(14,19,8,8,'o')
  rect(6,13,20,5,'t');rect(5,14,22,2,'b')
  oval(16,12,11,6,'d');oval(16,12,10,5,'t');oval(16,10,9,5,'w')
  for n=1,10 do rect(15+math.sin(4*n)*7,10+math.cos(5*n)*4,2,1,j==0 and 't' or 'y') end
  rect(11,17,10,9,j==0 and 'r' or 's');rect(12,18,8,7,'y')
  rect(15,19,2,5,'e');rect(13,21,6,1,'e')
 elseif j==1 then
  for n=0,2 do
   local x=({10,21,15})[n+1];local y=({16,14,19})[n+1]
   oval(x,y,7,10,'b');oval(x,y,6,9,n==2 and 'o' or 't');oval(x-1,y-1,5,7,n==2 and 't' or 'w');rect(x-3,y-5,3,3,'w')
  end
  oval(15,24,14,5,'d');oval(15,23,13,4,'c');rect(2,21,27,3,'o')
  for n=0,5 do rect(4+n*4,22,2,4,'t') end
 elseif j==2 or j==5 then
  for n=-1,1 do
   local x,y=16+n*8+2*a,11+math.abs(n)*5
   line(15,26,x,y,'g',3);oval(x,y,7,9,'g');oval(x,y,6,8,'m');oval(x-1,y-1,4,5,j==2 and 'l' or 'a')
   line(16,25,x,y,j==2 and 'v' or 'l',2)
  end
  rect(10,23,13,4,j==2 and 'w' or 'o');rect(12,26,9,3,'t')
 elseif j==4 then
  for n=0,1 do
   local x,y=5+n*11,11-n*6
   rect(x,y,12,28-y,'d');rect(x+1,y,10,26-y,'g');rect(x+2,y,6,26-y,'m');rect(x+3,y,3,26-y,'a')
   rect(x,y+7,12,2,'l');oval(x+5,y,6,3,'b');oval(x+5,y,5,2,'y');oval(x+5,y,3,1,'c')
  end
 elseif j==6 then
  rect(4,6,24,20,'b');rect(5,7,22,18,'w');rect(5,22,22,2,'y')
  for n=0,1 do local x=2+21*n;rect(x,3,6,26,'d');rect(x+1,5,4,22,'t');rect(x+2,6,1,18,'y') end
  line(9,19,13,12,'m',2);line(13,12,20,19,'a',2);rect(18,9,3,3,'r')
 elseif j==7 then
  local x=16+2*a
  line(14,26,x,13,'g',3);oval(10,23,6,3,'m');oval(23,22,6,3,'l')
  for n=0,4 do
   local u,v=x+math.cos(1.256*n)*7,12+math.sin(1.256*n)*7
   oval(u,v,5,5,'e');oval(u,v,4,4,'p');rect(u-2,v-2,3,2,'h')
  end
  oval(x,12,5,5,'b');oval(x,11,4,4,'t');rect(x-2,9,3,2,'y')
 elseif j==8 then
  oval(16,18,12,11,'d');oval(16,18,11,10,'b');oval(14,17,8,9,'c')
  rect(8,5,16,5,'e');oval(16,5,9,3,'r');rect(7,8,18,2,'t');rect(9,12,3,5,'o')
  rect(12,13,9,10,'r');rect(16,15,1,6,'y');rect(14,17,5,1,'y')
 elseif j==9 or j==10 then
  oval(16,20,14,9,'d');oval(16,18,13,9,'s');oval(16,17,12,8,'v')
  oval(16,16,10,6,j==9 and 'd' or 'e');oval(16,15,8,5,j==9 and 'i' or 'r')
  rect(10,13,4,2,j==9 and 's' or 'o')
  line(16,11,23,2,'b',5);line(16,11,23,2,'t',3)
 elseif j==11 then
  rect(8,7,16,20,'d');rect(9,7,14,18,'e');oval(16,25,12,4,'b');oval(16,24,11,3,'t')
  for n=0,5 do line(8,10+n*2,23,8+n*2,n%2==0 and 'r' or 'h',2) end
  oval(16,7,12,4,'b');oval(16,6,11,3,'t');oval(16,6,4,2,'c')
  line(21,19,29,23+a*3,'p',2)
 else
  for n=0,1 do
   local x=10+n*11
   oval(x,19-n*4,9,9,'g');oval(x,19-n*4,8,8,'m');oval(x-1,17-n*4,6,6,'l');rect(x-4,13-n*4,3,3,'y')
   line(x-1,11-n*4,x+2,7-n*4,'b',2)
  end
 end
 glint(26,6,round(a*2));glint(4,10,round(-a*2))
end
for i=0,7 do
 local f=i==0 and spr.frames[1] or spr:newEmptyFrame()
 f.duration=.16
 cel=Image(W,H*13,ColorMode.RGB)
 for j=0,12 do base=j*H;paint(j,i,i*math.pi/4) end
 spr:newCel(spr.layers[1],f,cel,Point(0,0))
 sheet:drawImage(cel,Point(i*W,0))
end
spr:saveAs(file('art/pantry.aseprite'))
sheet:saveAs(file('assets/pantry.png'))
print('pantry: '..#spr.frames..' frames')

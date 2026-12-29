
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=p=>fs.readFileSync(path.join(root,p),'utf8').trim()
let code=['journal','market','menu','workshop','world','customers','crafts','interface','brush','river','fishing','cloudhands','windows','instrument','paper','craftart','leisure','hands','table','guide','lessons','ferry','wharf','book','counter','stall','workbench','boot'].map(x=>read(`src/${x}.js`)).join('\n;\n')
const ver=code.match(/VERSION="(.*?)"/)[1]
let html=read('src/page.html').replace('/*STYLE*/',()=>read('src/main.css')+'\n'+read('src/counter.css')+'\n'+read('src/scene.css')+'\n'+read('src/stall.css')+'\n'+read('src/menu.css')+'\n'+read('src/workbench.css')).replace('/*GAME*/',()=>`"use strict";\n(()=>{\n${code}\n})();`)
const outputs=['index.html','dist/pixel-tea-yard.html']
fs.mkdirSync(path.join(root,'dist'),{recursive:true})
outputs.forEach((file,single)=>{
 let result=html.replace(/assets\/([a-z]+)\.(webp|png|mp3)/g,(src,_,ext)=>{
  const data=fs.readFileSync(path.join(root,src))
  return single?`data:${ext==="mp3"?"audio/mpeg":"image/"+ext};base64,${data.toString('base64')}`:src+'?v='+ver
 })
 fs.writeFileSync(path.join(root,file),result)
 console.log('v'+ver,file,result.length)
})

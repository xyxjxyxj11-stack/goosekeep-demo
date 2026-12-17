// Optional asset bake. The game ships with the atlas so players need neither
// a network connection nor a modelling application.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'))
const executablePath=[process.env.GOOSE_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe',
 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome',
 '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(s=>s&&existsSync(s))
if(!executablePath)throw Error('Set GOOSE_BROWSER to a WebGL browser')
const source=(await build({stdin:{contents:`
import {Theatre} from './src/art3d/renderer'
import {geometry,item,layout3D,project} from './src/art3d/scene'
import {icon,iconView} from './src/art3d/collectibles'
import {HOME} from './src/core/board'
const surface=document.createElement('canvas')
const parts=new Map()
const gl=new Theatre(surface,key=>parts.get(key)||geometry(key))
function bakeIcons(){
 const cell=224
 const atlas=document.createElement('canvas')
 atlas.width=cell*8;atlas.height=cell*7
 const ctx=atlas.getContext('2d')
 ctx.imageSmoothingQuality='high'
 for(let id=0;id<52;id++){
  const key='icon'+id
  const m=icon(id)
  if(!m.v.length||!m.v.every(Number.isFinite)||m.v.length/10>65535)throw Error('Bad geometry '+key)
  parts.set(key,m)
  const {pitch,yaw}=iconView(id)
  const v={w:cell,h:cell,px:1,x:0,y:0,pitch,yaw}
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  for(let i=0;i<m.v.length;i+=10){
   const {x,y}=project(v,m.v[i],m.v[i+1],m.v[i+2])
   left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)
  }
  const size=cell*.928/Math.max(right-left,bottom-top)
  v.x=cell*.5-(right+left)*.5*size
  v.y=cell*.5-(bottom+top)*.5*size;v.px=size
  gl.draw(v,{list:[item(key)],blobs:[],id:key},[],.74,2,true)
  parts.delete(key)
  ctx.drawImage(surface,id%8*cell,Math.floor(id/8)*cell,cell,cell)
 }
 return atlas.toDataURL()
}
function bakeTerrain(name){
 const floor=name==='terrace',w=floor?1512:1536,h=floor?1160:1536
 const px=floor?w*.85/9:61
 const pitch=floor?Math.asin(h*.715/(px*9)):.77
 const v={w,h,px,x:w/2,y:h*(floor?.4405:.5),pitch,yaw:0}
 const s=layout3D(HOME,'city',pitch)
 s.list=s.list.filter(p=>floor?p.key==='island':p.key==='lake'||p.key.startsWith('trees')||p.key==='lily')
 s.blobs=[];s.id=name
 gl.draw(v,s,[],1.94,1)
 return surface.toDataURL()
}
window.bake=name=>name==='miniatures'?bakeIcons():bakeTerrain(name)`,resolveDir:process.cwd()},bundle:true,format:'iife',write:false})).outputFiles[0].text
const browser=await chromium.launch({executablePath,headless:true})
try{
 const page=await browser.newPage()
 page.on('pageerror',err=>console.error(err.message))
 await page.addScriptTag({content:source})
 await mkdir('art/diorama',{recursive:true})
 for(const name of ['miniatures','lagoon','terrace']){
  const data=await page.evaluate(name=>window.bake(name),name)
  const bytes=Buffer.from(data.split(',')[1],'base64')
  if(bytes.length<40000)throw Error('Incomplete render '+name)
  await writeFile('art/diorama/'+name+'.png',bytes)
  console.log(name,Math.ceil(bytes.length/1024),'KiB')
 }
}finally{await browser.close()}

import {build} from 'esbuild'
import sharp from 'sharp'
import {mkdir,readFile,writeFile,copyFile,stat} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'))
const wx='dist/wechat'
const media=wx+'/assets'
await mkdir(media,{recursive:true})
const art=['lagoon.jpg','terrace.png','miniatures.png']
async function picture(file){
  const from='art/diorama/'+file.replace('.jpg','.png'),to=media+'/'+file
  let s=await stat(to).catch(()=>null)
  if(!s||s.mtimeMs<Math.max((await stat(from)).mtimeMs,(await stat('tools/build.mjs')).mtimeMs)){
    const job=sharp(from)
    if(file.endsWith('jpg'))await job.jpeg({quality:90,mozjpeg:true}).toFile(to)
    else await job.png({palette:true,colours:256,dither:0.42,effort:9}).toFile(to)
  }
  const b=await readFile(to)
  return 'data:image/'+(file.endsWith('jpg')?'jpeg':'png')+';base64,'+b.toString('base64')
}
function tone(notes){
  const rate=22050,len=Math.ceil(rate*(.14+notes.length*.075)),b=Buffer.alloc(44+2*len)
  b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16)
  b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28)
  b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2*len,40)
  for(let i=0;i<len;i++){
    let sample=0
    notes.forEach((f,n)=>{
      const t=i/rate-.075*n
      if(t>=0){const a=Math.PI*2*f*t;sample+=(Math.sin(a)+.2*Math.sin(2*a)+.05*Math.sin(3*a))*Math.min(1,220*t)*Math.exp(-23*t)}
    })
    b.writeInt16LE(Math.round(sample*6000),44+i*2)
  }
  return b
}
const sounds={tap:[554],place:[440,660],win:[523,659,784,1046],right:[784,988],wrong:[392,311],step:[330]}
const soundURL={}
for(const [k,v] of Object.entries(sounds)){
  const wav=tone(v);await writeFile(media+'/'+k+'.wav',wav)
  soundURL[k]='data:audio/wav;base64,'+wav.toString('base64')
}
const images=await Promise.all(art.map(picture))
const target={bundle:true,target:'es2018',minify:true,legalComments:'none',format:'iife',charset:'utf8'}
const web=await build({...target,entryPoints:['src/web.ts'],define:{PAGES_DEMO:'false'},write:false})
const shell=await readFile('src/web.html','utf8')
const data=JSON.stringify({images,sounds:soundURL})
await writeFile('dist/index.html',shell.replace('/*BUNDLE*/',()=>('var GAME_ASSETS='+data+';\n'+web.outputFiles[0].text).replace(/<\/script/gi,'<\\/script')))
await build({...target,entryPoints:['src/wx.ts'],outfile:wx+'/game.js',banner:{js:'var DEV_API=require("./config.js").api;'}})
await build({entryPoints:['server/main.ts'],bundle:true,platform:'node',target:'node22',format:'cjs',outfile:'dist/server.cjs',charset:'utf8'})
for(const file of ['project.config.json','game.json','config.js'])await copyFile('wechat/'+file,wx+'/'+file)
for(const file of ['start.cmd','lan.cmd','PLAY.txt','NOTICE.txt']){
  const content=await readFile('tools/'+file,'utf8')
  await writeFile('dist/'+file,(file==='PLAY.txt'?'\ufeff':'')+content.replace(/\r?\n/g,'\r\n'))
}
const total=async paths=>Math.round((await Promise.all(paths.map(async item=>(await stat(item)).size))).reduce((a,b)=>a+b,0)/1024)
console.log('离线页面',await total(['dist/index.html']),'KiB | 微信小游戏',await total([...art,...Object.keys(soundURL).map(k=>k+'.wav')].map(f=>media+'/'+f).concat(['game.js','game.json','config.js'].map(f=>wx+'/'+f))),'KiB')

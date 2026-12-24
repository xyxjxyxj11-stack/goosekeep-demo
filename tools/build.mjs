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
// Keep the original game audio unchanged across rebuilds.
const sounds=['tap','place','win','right','wrong','step']
const soundURL={}
for(const k of sounds){
  soundURL[k]='data:audio/wav;base64,'+(await readFile(media+'/'+k+'.wav')).toString('base64')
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
console.log('离线页面',await total(['dist/index.html']),'KiB | 微信小游戏',await total([...art,...sounds.map(k=>k+'.wav')].map(f=>media+'/'+f).concat(['game.js','game.json','config.js'].map(f=>wx+'/'+f))),'KiB')

import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'))
const target='release/pages'
await mkdir(target,{recursive:true})
const allowed=['.nojekyll','index.html']
const others=(await readdir(target)).filter(name=>!allowed.includes(name))
if(others.length)throw Error('发布目录有其他文件，保留现状并停止。')
const app=await build({entryPoints:['src/web.ts'],define:{PAGES_DEMO:'true'},bundle:true,target:'es2018',
  minify:true,legalComments:'none',format:'iife',charset:'utf8',write:false})
const shell=await readFile('src/web.html','utf8')
const media='dist/wechat/assets/'
const read=async(file,type)=>'data:'+type+';base64,'+(await readFile(media+file)).toString('base64')
const images=await Promise.all(['lagoon.jpg','terrace.png','miniatures.png'].map(name=>
  read(name,name.endsWith('.jpg')?'image/jpeg':'image/png')))
const sounds={}
for(const k of ['tap','place','win','right','wrong','step'])sounds[k]=await read(k+'.wav','audio/wav')
const js=app.outputFiles[0].text
const relay='https://al-study-rooms-xyxj.beautifullapis2.chatgpt.site'
if(!js.includes(relay+'/v1/room')||!js.includes('wss://0.peerjs.com/peerjs'))throw Error('联机入口缺失')
for(const k of ['/health','/api','Bearer ','goosekeep.v1.network','node:sqlite','process.env','C:\\Users\\','localhost','127.0.0.1','sourceMappingURL=']){
  if(js.includes(k))throw Error('试玩页含有意外的网络或环境代码 '+k)
}
const html=shell.replace('<title>鹅堡学院 · A Level 城堡冒险</title>',
  '<title>鹅堡学院 · 三人协作</title>\n<meta name="description" content="建造鹅堡，挑战人机群岛，边玩边练 A Level 六科。无需注册，进度保存在当前浏览器。">\n<meta name="referrer" content="no-referrer">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; connect-src '+relay+' wss://0.peerjs.com; base-uri \'none\'; form-action \'none\'">')
  .replace('正在铺好石板路…','鹅堡学院 · 进度保存在当前浏览器')
  .replace('/*BUNDLE*/',()=>('var GAME_ASSETS='+JSON.stringify({images,sounds})+';\n'+js).replace(/<\/script/gi,'<\\/script'))
if(!html.includes('var GAME_ASSETS=')||!html.includes('connect-src '+relay+' wss://0.peerjs.com;'))throw Error('页面模板已变化，请检查模板。')
await writeFile(target+'/index.html',html)
await writeFile(target+'/.nojekyll','')
console.log('Static demo built:',Buffer.byteLength(html),'bytes. SHA256',createHash('sha256').update(html).digest('hex'))

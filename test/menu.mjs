import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const executablePath=[
  process.env.GOOSE_BROWSER,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium','/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p=>p&&existsSync(p))
assert.ok(executablePath,'Set GOOSE_BROWSER to Chrome or Edge')
const url=pathToFileURL(resolve(process.argv[2]||'dist/index.html')).href
const browser=await chromium.launch({executablePath,headless:true})
const errors=[]
async function check(width,height){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(5500)
  const button=name=>page.getByRole('button',{name,exact:true}).first()
  const tap=async name=>{
    const btn=button(name)
    await btn.waitFor()
    const box=await btn.boundingBox()
    assert.ok(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1,
      name+' outside '+width+'×'+height)
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
  }
  const drag=async(from,to)=>{
    await page.mouse.move(width/2,from);await page.mouse.down()
    await page.mouse.move(width/2,to,{steps:12});await page.mouse.up()
  }
  const profile=()=>page.evaluate(()=>{
    const data=JSON.parse(localStorage.getItem('goosekeep.v1.local'))
    return data.db.players[data.active]
  })
  await page.goto(url)
  await button('设置').waitFor()
  const first=await profile()
  const live=await button('观景').count()
  await tap('星星');await tap('返回')
  await tap('金币');await tap('错题本');await tap('返回学院')
  await button('混合练习').waitFor();await tap('关闭')
  await tap('设置');await tap('音效 开');await button('音效 关').waitFor()
  await tap('任务提示 开');await button('任务提示 关').waitFor()
  await tap('继续游戏');await button('设置').waitFor()
  assert.equal(await button('查看目标').count(),0)
  await page.reload()
  await tap('设置');await button('音效 关').waitFor()
  await tap('任务提示 关');await button('任务提示 开').waitFor()
  if(width===844&&live){
    await drag(304,63);await tap('画面 · 实时 3D')
    await tap('画面 · 省电');await button('乘热气球').waitFor()
    await drag(65,309);await button('切换城主').waitFor()
  }
  await tap('读取存档');await page.waitForTimeout(160)
  await tap('切换城主');await button('新建本机城主').waitFor()
  await tap('关闭');await tap('继续游戏')
  await tap('查看目标');await button('出征早八面包镇').waitFor()
  if(height===345){
    await drag(251,55)
    await button('出征期末监考岛').waitFor()
  }
  await tap('玩家攻城');await tap('先不开放')
  await tap('查看战报');await button('刷新').waitFor();await tap('关闭')
  await button('查看战报').waitFor();await tap('关闭')
  await tap('更多');await tap('小队');await button('输入队伍码').waitFor()
  const end=await profile()
  for(const key of ['id','gold','units','open','raid','board','xp','best'])assert.deepEqual(end[key],first[key],key)
  await page.close()
  console.log('✓ '+width+'×'+height+' home shortcuts, preferences, save, raid list and team')
}
try{
  for(const [w,h] of [[390,844],[1024,768],[844,390],[320,345]])await check(w,h)
  assert.deepEqual(errors,[])
}finally{await browser.close()}

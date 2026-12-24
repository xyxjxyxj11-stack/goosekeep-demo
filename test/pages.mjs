import {strict as assert} from 'node:assert'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFile,readdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright-core'

const dir='release/pages'
assert.deepEqual((await readdir(dir)).sort(),['.nojekyll','index.html'])
const file=await readFile(dir+'/index.html')
// Optionally exercise the previous public HTML and replace it during an active raid.
const previous=process.env.GOOSE_OLD_DEMO?await readFile(process.env.GOOSE_OLD_DEMO):null
let served=file
const base='/goosekeep-demo/'
const server=createServer((req,res)=>{
  const valid=req.method==='GET'&&req.url===base
  res.writeHead(valid?200:404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(valid?served:'')
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+base
const browsers=[process.env.GOOSE_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(s=>s&&existsSync(s))
try{
  assert.ok(browsers.length)
  for(const executablePath of [...new Set(browsers)]){
    const browser=await chromium.launch({executablePath,headless:true})
    try{
      for(const [width,height] of [[390,844],[1024,768]]){
        const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<600})
        page.setDefaultTimeout(4500)
        const errors=[],requests=[]
        page.on('pageerror',e=>errors.push(e.message))
        page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
        await page.route('**/*',route=>{
          const r=route.request()
          if(r.url().startsWith('data:'))return route.continue()
          requests.push([r.method(),r.url()])
          if(r.url()!==url)return route.abort()
          return route.continue()
        })
        const btn=name=>page.getByRole('button',{name,exact:true}).first()
        const tap=async name=>{
          const el=btn(name)
          await el.waitFor()
          const box=await el.boundingBox()
          assert.ok(box&&box.width>0&&box.height>0)
          await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
          await page.waitForTimeout(95)
        }
        const profile=()=>page.evaluate(()=>{
          const s=JSON.parse(localStorage.getItem('goosekeep.pages.goosekeep.v1.local'))
          return s.db.players[s.active]
        })
        served=previous||file
        await page.goto(url)
        await btn('设置').waitFor()
        const first=await profile()
        assert.equal(first.attempted,0)
        assert.equal(first.open,false)
        assert.equal(first.raid,null)
        await tap('学院')
        await tap('混合练习')
        const firstQuiz=(await profile()).quiz.q
        await tap('选项 '+'ABCD'[previous?(firstQuiz.key+1)%4:firstQuiz.key]);await tap('提交答案')
        await btn('返回').waitFor()
        await page.reload()
        await btn('设置').waitFor()
        const saved=await profile()
        assert.equal(saved.id,first.id);assert.equal(saved.attempted,1)
        await tap('出征');await tap('出征早八面包镇')
        await tap('选金库');await tap('出发')
        await btn('去夺旗').waitFor()
        const beforeReload=await profile()
        assert.equal(beforeReload.raid.stars,1)
        served=file
        const response=await page.reload()
        assert.ok((await response.body()).equals(file))
        await btn('去夺旗').waitFor()
        const restored=await profile()
        for(const key of ['id','board','xp','gold','attempted','solved','wrong','unlocked','raid']){
          assert.deepEqual(restored[key],beforeReload[key],'reload '+key)
        }
        assert.deepEqual(requests,[['GET',url],['GET',url],['GET',url]])
        if(previous)assert.equal(restored.savedAt,beforeReload.lastSeen)
        const time=restored.savedAt
        await page.reload()
        await btn('去夺旗').waitFor()
        assert.equal((await profile()).savedAt,time)
        await tap('结算')
        await tap('确认结算')
        await tap('回到主城')
        await tap('学院');await tap('调整选科');await tap('清空选择')
        await tap('生物');await tap('AS 本组');await tap('保存 3 项')
        assert.deepEqual((await profile()).units,['bio-U1','bio-U2','bio-U3'])
        await tap('混合练习')
        await tap('中文翻译')
        const q=(await profile()).quiz.q
        assert.ok(q.zh&&q.stem&&q.zh!==q.stem)
        await tap('选项 '+'ABCD'[(q.key+1)%4]);await tap('提交答案');await tap('返回')
        await tap('错题本');await tap('重练第一题')
        const redo=(await profile()).quiz.q
        assert.equal(redo.stem,q.stem)
        await tap('选项 '+'ABCD'[redo.key]);await tap('提交答案');await tap('返回')
        assert.equal((await profile()).wrong.length,restored.wrong.length)
        await tap('关闭');await tap('关闭')
        await tap('更多');await tap('试防');await tap('防守分析')
        const report=(await profile()).reports[0]
        assert.equal(report.direction,'drill');assert.ok(report.advice)
        await tap('调整城防');await tap('保存')
        assert.equal(requests.length,4)
        assert.deepEqual(errors,[])
        console.log('✓',executablePath.split('/').at(-1),width+'×'+height,previous?'upgrade retained profile, practice and active raid + bilingual review & defence':'Pages resume, bilingual review & defence')
        await page.close()
      }
    }finally{await browser.close()}
  }
}finally{server.close()}

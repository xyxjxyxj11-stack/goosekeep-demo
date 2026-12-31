import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir,mkdtemp,readFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {build} from 'esbuild'
const executablePath=[
  process.env.GOOSE_BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(p=>p&&existsSync(p))
if(!executablePath)throw Error('请将 GOOSE_BROWSER 指向 Chrome 或 Edge 的可执行文件')
const browser=await chromium.launch({executablePath,headless:true})
const offline=pathToFileURL(resolve('dist/index.html')).href
const shots='.work/screens'
await mkdir(shots,{recursive:true})
let activeServer
const serverData=await mkdtemp(resolve('.work/smoke-'))
const errors=[]
async function server(){
  const s=activeServer=spawn(process.execPath,['dist/server.cjs'],{windowsHide:true,env:{...process.env,GOOSE_DATA:serverData,PORT:'0'},stdio:['ignore','pipe','pipe']})
  return new Promise((ok,no)=>{
    const fail=setTimeout(()=>no(Error('测试服没有启动')),6000)
    s.on('error',no)
    s.stdout.on('data',d=>{
      const m=String(d).match(/http:\/\/127\.0\.0\.1:(\d+)\//)
      if(m){clearTimeout(fail);ok(m[0])}
    })
  })
}
async function stop(){
  if(!activeServer||activeServer.exitCode!==null)return
  const ended=once(activeServer,'exit')
  activeServer.kill();await ended;activeServer=null
}
async function ui(width,height,mobile=false,url=offline,dpr=1){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:dpr})
  const page=await ctx.newPage()
  let current
  page.on('response',async r=>{
    if(r.url().endsWith('/api')&&r.ok()){
      try{const data=await r.json();current=data.view}catch{}
    }
  })
  page.setDefaultTimeout(4000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text())})
  const names=()=>page.locator('#access button').evaluateAll(list=>list.map(b=>b.ariaLabel))
  const at=(name)=>page.getByRole('button',{name,exact:true}).first()
  const wait=async(name,ms=4100)=>{
    try{await at(name).waitFor({state:'visible',timeout:ms})}
    catch(e){
      await shot('failure-'+width)
      throw Error('未找到 '+name+' 。可用按钮为 '+(await names()).join(' / ')+'。页面错误 '+errors.join(' '),{cause:e})
    }
  }
  const press=async(x,y)=>{
    if(mobile)await page.touchscreen.tap(x,y)
    else await page.mouse.click(x,y)
  }
  const tap=async(name,pause=95)=>{
    await wait(name)
    const b=await at(name).boundingBox()
    assert.ok(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,'按钮超出屏幕 '+name+' '+JSON.stringify(b))
    await press(b.x+b.width/2,b.y+b.height/2)
    if(pause)await page.waitForTimeout(pause)
  }
  const local=()=>page.evaluate(()=>{
    const data=JSON.parse(localStorage.getItem('goosekeep.v1.local'))
    return data.db.players[data.active]
  })
  const shot=async name=>{await page.screenshot({path:shots+'/'+name+'.png',scale:'css'})}
  const reload=async()=>{await page.reload();await page.waitForTimeout(290)}
  const answer=async(correct=true)=>{
    await wait('选项 A')
    const q=(await local()).quiz.q
    await tap('选项 '+'ABCD'[correct?q.key:(q.key+1)%4])
    await tap('提交答案')
  }
  await page.goto(url)
  await wait('设置')
  return {ctx,page,names,at,wait,tap,press,local,shot,reload,answer,state:()=>current}
}
async function play(){
  const {page,local,wait,tap,shot,ctx,reload,answer,press,names}=await ui(390,844,true,offline,2)
  await shot('phone-home')
  await tap('学院');await shot('phone-academy')
  await tap('调整选科');await tap('清空选择');await tap('经济');await tap('经济 U4 全球经济发展');await tap('保存 1 项')
  assert.deepEqual((await local()).units,['econ-U4'])
  await tap('混合练习');await wait('选项 A')
  await shot('phone-quiz')
  const q=(await local()).quiz.q
  await reload();assert.equal((await local()).quiz.q.id,q.id)
  await answer(false);await shot('phone-feedback')
  await tap('返回');await tap('错题本');await tap('重练第一题');await answer();await tap('返回')
  assert.equal((await local()).wrong.length,0)
  await tap('关闭');await tap('关闭')
  await tap('更多');await tap('图鉴');await shot('phone-blueprints')
  await tap('通胀市集');await tap('挑战进阶题')
  await answer();await tap('再来一题');await answer()
  await tap('查看图纸');await tap('去放置')
  await wait('保存');await shot('phone-build')
  // Touch the second tile on the grass using the visible editor's projection.
  await press(84,247)
  await page.waitForTimeout(70)
  if(!(await names()).includes('撤销')){
    await press(83,275);await page.waitForTimeout(70)
  }
  await tap('保存');await wait('建造')
  assert.ok((await local()).board.includes('E'))
  await tap('出征');await shot('phone-raids')
  await tap('出征早八面包镇');await wait('选金库')
  await tap('选金库');await shot('phone-raid-route')
  await tap('出发');await wait('去夺旗')
  assert.equal((await local()).raid.stars,1)
  await tap('去夺旗');await tap('出发')
  await wait('开始答题');await tap('开始答题');await answer()
  await tap('继续冒险');await tap('开始答题');await answer()
  await tap('继续冒险');await wait('回城门')
  await tap('回城门');await tap('出发')
  await tap('答题化解');await answer();await tap('继续冒险')
  await tap('回城门');await tap('出发')
  await tap('领取奖励');await tap('屋顶开花');await tap('确认结算')
  await wait('回放本局');await shot('phone-victory')
  assert.equal((await local()).reports[0].stars,3)
  assert.equal((await local()).reports[0].prank,2)
  await tap('回放本局');await tap('暂停');await tap('下一步');await shot('phone-replay')
  await tap('关闭回放');await tap('关闭')
  await tap('更多');await tap('小队');await tap('创建三人接力');await tap('创建队伍')
  await tap('近路 · 高难高奖');await shot('phone-relay')
  await tap('开始我的任务');await answer();await tap('回到小队')
  await tap('切换城主');await tap('新建本机城主')
  const newcomer=await local()
  assert.equal(newcomer.solved,0)
  await tap('更多');await tap('小队')
  const slot=(await names()).find(k=>k.startsWith('加入 '))
  assert.ok(slot)
  await tap(slot)
  await tap('开始我的任务')
  assert.equal((await local()).quiz.q.level,2)
  await answer();await tap('回到小队');await tap('切换城主');await tap('新建本机城主')
  await tap('更多');await tap('小队');await tap(slot);await tap('开始我的任务');await answer();await tap('回到小队')
  assert.ok((await local()).unlocked.includes('R'))
  await shot('phone-team-clear')
  console.log('✓ 手机触摸 · 选科、答题、断点恢复、错题、稀有、建造、三星、回放、三人接力')
  await ctx.close()
}
async function desktop(){
  const {page,tap,local,shot,wait,ctx}=await ui(1366,768)
  await shot('desktop-home');await tap('建造');await shot('desktop-build')
  const old=(await local()).board
  await tap('城墙')
  await page.mouse.move(482,174);await page.mouse.down();await page.mouse.move(643,174,{steps:14});await page.mouse.up()
  await wait('撤销')
  await tap('撤销');await tap('保存')
  assert.equal((await local()).board,old)
  await tap('出征');await tap('出征会计的两本账')
  await tap('侦察')
  await wait('选项 A');await shot('desktop-question')
  const q=(await local()).quiz.q
  await tap('选项 '+'ABCD'[q.key]);await tap('提交答案');await tap('继续冒险')
  await shot('desktop-scout')
  assert.ok((await local()).raid.reveal)
  await tap('撤退');await tap('确认撤退');await tap('回到主城')
  await tap('更多');await tap('试防');await wait('关闭回放')
  await tap('关闭回放');await shot('desktop-reports')
  console.log('✓ 桌面鼠标 · 连画、撤销、侦察、撤退、人机试防')
  await ctx.close()
  for(const [w,h] of [[320,568],[768,1024],[844,390],[1024,768]]){
    const {page,tap,wait,shot,ctx}=await ui(w,h,true)
    await shot(w+'x'+h+'-home')
    await tap('学院');await tap('混合练习');await wait('选项 A')
    await shot(w+'x'+h+'-question')
    await ctx.close()
  }
  console.log('✓ 小屏、平板、横竖屏尺寸')
}
async function main(){
  try{
    const list=process.argv.slice(2)
    for(const [key,fn] of Object.entries({play,desktop,multiplayer,wechat,small,detour,review,edit})){
      if(!list.length||list.includes(key))await fn()
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close();await stop()}
}

async function multiplayer(){
  const addr=await server()
  const [a,b,c]=await Promise.all([ui(390,844,true,addr),ui(768,1024,true,addr),ui(1366,768,false,addr)])
  const ids=[a,b,c].map(u=>u.state().me.id)
  assert.equal(new Set(ids).size,3)
  assert.ok(!a.state().offline)
  for(const u of [a,b]){
    await u.tap('出征');await u.tap('玩家攻城');await u.tap('同意并开放')
  }
  await a.tap('刷新列表')
  await a.tap('选择城主 '+ids[1]);await a.tap('开始攻城');await a.tap('选金库');await a.tap('出发')
  await a.tap('直接通过')
  await a.tap('选金库');await a.tap('出发')
  await a.tap('结算');await a.tap('插上鹅旗');await a.tap('确认结算')
  await a.wait('回到主城')
  assert.equal(a.state().me.gold,380)
  assert.ok(a.state().me.unlocked.includes('Q'))
  await a.tap('回到主城')
  await b.reload();await b.tap('更多');await b.wait('战报')
  assert.equal(b.state().me.gold,314)
  assert.equal(b.state().me.prank.kind,3)
  assert.equal(b.state().me.reports[0].direction,'in')
  await b.shot('tablet-prank')
  await b.tap('战报');await b.tap('战报 '+b.state().me.reports[0].id)
  await b.tap('回放');await b.wait('关闭回放')
  assert.equal(b.state().report.target.id,ids[0])
  await b.tap('关闭回放');await b.tap('关闭')
  await a.tap('更多');await a.tap('小队');await a.tap('创建三人分工')
  await a.tap('数学 · 莫比乌斯塔');await a.tap('创建队伍')
  const code=a.state().team.code
  await a.tap('邀请同学')
  const invite=a.page.getByLabel('小队邀请链接',{exact:true})
  await a.page.locator('#goose-invite button:first-child').waitFor()
  assert.equal(await invite.inputValue(),addr+'#team='+code)
  await b.tap('更多');await b.tap('小队');await b.tap('输入队伍码')
  for(const d of code)await b.tap(d)
  await b.tap('加入小队')
  assert.equal(b.state().team.code,code)
  await c.page.goto(await invite.inputValue())
  await c.wait('加入小队')
  assert.equal(c.state().team,null)
  const started=Date.now()
  await c.tap('加入小队')
  await a.page.locator('#goose-invite').waitFor({state:'detached'})
  for(const u of [a,b,c]){
    for(let i=0;i<75&&u.state().team?.members.filter(Boolean).length!==3;i++)await u.page.waitForTimeout(35)
    assert.equal(u.state().team?.members.filter(Boolean).length,3)
    assert.equal(u.state().team.code,code)
  }
  console.log('✓ 组队邀请、确认后加入、满员自动收起，三席同步',Date.now()-started,'ms')
  let dropped=0
  await c.page.route('**/api',async r=>{
    if(dropped||r.request().postDataJSON().cmd.k!=='answer')return r.continue()
    const accepted=await r.fetch()
    assert(accepted.ok());dropped++;await r.abort('connectionreset')
  })
  const bank=await build({entryPoints:['src/core/questions.ts'],format:'esm',bundle:true,write:false})
  const {entries}=await import('data:text/javascript;base64,'+Buffer.from(bank.outputFiles[0].contents).toString('base64'))
  const solve=q=>{
    for(const t of entries(q.unit)){
      for(let n=0;n<(typeof t==='function'?1000:1);n++){
        const text=typeof t==='string'?t:t(n)
        const [stem,correct]=text.split('|').map(x=>x.trim())
        if(stem.replace(/^!/,'')===q.stem&&q.options.includes(correct))return q.options.indexOf(correct)
      }
    }
    throw Error('新题未找到')
  }
  for(const u of [c,a,b]){
    await u.tap('开始我的任务');await u.wait('选项 A')
    const q=u.state().me.quiz.q
    assert.equal('key' in q,false)
    assert.equal('source' in q,false)
    if(u===c)assert.ok(q.level===2&&q.unit.startsWith('math-'))
    await u.tap('选项 '+'ABCD'[solve(q)])
    await u.tap('提交答案');await u.tap('回到小队')
  }
  assert.equal(dropped,1)
  for(const u of [a,b,c]){
    for(let i=0;i<75&&u.state().team;i++)await u.page.waitForTimeout(35)
    assert.equal(u.state().me.lastTeam?.code,code)
    const gold=u.state().me.gold
    await u.reload();await u.wait('设置')
    const data=u.state()
    assert.equal(data.me.gold,gold)
    assert.ok(data.me.unlocked.includes('M')&&data.me.unlocked.includes('D'))
    assert.equal(data.team,null)
    assert.equal(data.me.lastTeam.code,code)
    assert.ok(!JSON.stringify(data).includes('token'))
  }
  await Promise.all([a,b,c].map(u=>u.ctx.close()))
  console.log('✓ 本地 HTTP · 三个独立浏览器互攻、守方收信和回放、跨设备任意顺序分工、全员图纸')
  async function call(address,cmd,serial=-1,token=''){
    const r=await fetch(address+'api',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({cmd,serial})})
    const data=await r.json()
    return {status:r.status,...data}
  }
  const user=await call(addr,{k:'sync'}),key=user.token
  assert.equal(user.status,200)
  assert.equal((await call(addr,{k:'drill'},0)).status,400)
  const is=await Promise.all([1,2].map(()=>call(addr,{k:'drill'},0,key)))
  assert.deepEqual(is.map(r=>r.status).sort(),[200,400])
  assert.equal((await call(addr,{k:'layout',board:'_'.repeat(81),version:1},1,key)).status,400)
  assert.equal((await call(addr,{k:'sync'},1,key)).view.me.serial,1)
  assert.equal((await fetch(addr+'.local/goosekeep.sqlite')).status,404)
  assert.equal((await fetch(addr+'server.cjs')).status,404)
  await stop()
  const restarted=await server()
  const saved=(await call(restarted,{k:'sync'},-1,key)).view.me
  assert.equal(saved.id,user.view.me.id)
  assert.equal(saved.reports.length,1)
  await stop()
  console.log('✓ 本地服务 · 重复请求防重、非法布局回滚、重启后存档和会话恢复')
}
async function wechat(){
  await wxScenario(false)
  await wxScenario(true)
}
async function wxScenario(realtime){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  const page=await ctx.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  const base='https://wx.local.test/'
  await ctx.route(base+'**',async route=>{
    const path=route.request().url().slice(base.length)
    if(!path)return route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:'<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style><body></body>'})
    if(['game.js','config.js'].includes(path)||/^assets\/[a-z]+\.(png|jpg|wav)$/.test(path))
      return route.fulfill({path:resolve('dist/wechat',path)})
    return route.abort()
  })
  await page.goto(base)
  await page.evaluate(realtime=>{
    let bound=false
    const tv={},screen=document.createElement('canvas'),messages=[]
    document.body.appendChild(screen)
    screen.style.width='390px';screen.style.height='844px'
    const c=screen.getContext('2d'),text=c.fillText.bind(c),clear=c.clearRect.bind(c)
    c.clearRect=(...args)=>{messages.length=0;return clear(...args)}
    c.fillText=(str,x,y,...rest)=>{
      const m=c.getTransform()
      messages.push({str,x:(m.a*x+m.c*y+m.e)/2,y:(m.b*x+m.d*y+m.f)/2})
      return text(str,x,y,...rest)
    }
    window.sim={messages,tv}
    window.require=()=>({api:''})
    window.wx={
      createCanvas:()=>{
        if(realtime&&bound)return document.createElement('canvas')
        bound=true
        return screen
      },createImage:()=>new Image(),
      getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:2,safeArea:{top:47,bottom:810,left:0,right:390}}),
      getMenuButtonBoundingClientRect:()=>({top:51,bottom:83}),
      getStorageSync:k=>localStorage.getItem(k),setStorageSync:(k,v)=>localStorage.setItem(k,v),
      onWindowResize:f=>tv.resize=f,onTouchStart:f=>tv.start=f,onTouchMove:f=>tv.move=f,onTouchEnd:f=>tv.end=f,onTouchCancel:f=>tv.cancel=f,
      onShow:f=>tv.show=f,createInnerAudioContext:()=>({play(){},stop(){}}),
      showToast:o=>{throw Error(o.title)}
    }
  },realtime)
  await page.addScriptTag({url:base+'game.js'})
  const tap=async str=>{
    await page.waitForFunction(s=>window.sim.messages.some(t=>t.str===s),str,{timeout:4500})
    await page.evaluate(s=>{
      const {tv,messages}=window.sim
      const {x,y}=messages.filter(t=>t.str===s).at(-1)
      const point={clientX:x,clientY:y}
      tv.start({touches:[point]});tv.end({touches:[],changedTouches:[point]})
    },str)
    await page.waitForTimeout(115)
  }
  await page.waitForFunction(()=>!!localStorage.getItem('goosekeep.v1.local'))
  await page.waitForTimeout(180)
  await page.waitForFunction(()=>window.sim.messages.some(m=>m.str==='建造'))
  await page.screenshot({path:shots+(realtime?'/wx-adapter.png':'/wx-fallback.png'),scale:'css'})
  assert.equal(await page.evaluate(()=>window.sim.messages.some(m=>m.str==='观景')),realtime)
  if(realtime){
    await tap('观景');await tap('夜景')
    await page.waitForFunction(()=>window.sim.messages.some(m=>m.str==='日景'))
    await page.evaluate(()=>{
      const {tv}=window.sim
      const a={clientX:115,clientY:407},b={clientX:197,clientY:456}
      tv.start({touches:[a]});tv.move({touches:[b]});tv.end({touches:[],changedTouches:[b]})
      tv.show()
    })
    await tap('日景');await tap('回正')
    await page.evaluate(()=>{
      const {tv}=window.sim,point={clientX:360,clientY:115}
      tv.start({touches:[point]});tv.end({touches:[],changedTouches:[point]})
    })
  }
  await tap('建造');await tap('城墙')
  await page.evaluate(()=>{
    const {tv}=window.sim
    const a={clientX:152,clientY:307},b={clientX:214,clientY:355}
    tv.start({touches:[a]})
    tv.start({touches:[a,b]})
    tv.move({touches:[a,{clientX:290,clientY:411}]})
    tv.end({touches:[],changedTouches:[a,b]})
  })
  await page.waitForTimeout(150)
  assert.ok(await page.evaluate(()=>window.sim.messages.some(t=>t.str==='－')))
  await tap('保存')
  assert.ok(await page.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('goosekeep.v1.local'))
    return s.db.players[s.active].version===1
  }))
  await tap('学院');await tap('混合练习');await tap('A');await tap('提交答案');await tap('返回')
  const state=await page.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('goosekeep.v1.local'))
    return s.db.players[s.active].attempted
  })
  assert.equal(state,1)
  await ctx.close()
  console.log('✓ 微信构建包模拟 · '+(realtime?'双画布 3D 和昼夜':'单画布兼容模式')+'、胶囊安全区、资源路径、触摸、建造、学习、本地存档（非微信真机）')
}


async function small(){
  const {page,wait,tap,reload,shot,names,local,ctx}=await ui(320,345,true,offline,2)
  const bank=await build({entryPoints:['src/core/questions.ts'],format:'esm',bundle:true,write:false})
  const {generate,units,entries}=await import('data:text/javascript;base64,'+Buffer.from(bank.outputFiles[0].contents).toString('base64'))
  let q
  const weight=r=>r.stem.length+r.options.join('').length
  for(const u of units)entries(u.id).forEach((_,i)=>{
    const a=generate(u.id,i,1)
    if(!q||weight(q)<weight(a))q=a
  })
  await page.evaluate(q=>{
    const key='goosekeep.v1.local',s=JSON.parse(localStorage.getItem(key))
    s.db.players[s.active].quiz={purpose:'study',q}
    localStorage.setItem(key,JSON.stringify(s))
  },q)
  await reload()
  await wait('选项 A')
  await shot('tiny-long-top')
  assert.ok(!(await names()).includes('选项 D'))
  await page.mouse.move(186,249)
  await page.mouse.down()
  await page.mouse.move(181,94,{steps:12})
  await page.mouse.up()
  await wait('选项 D')
  await shot('tiny-long-bottom')
  await tap('选项 D');await tap('提交答案')
  await wait('返回')
  assert.equal((await local()).attempted,1)
  assert.equal((await local()).quiz,null)
  await ctx.close()
  console.log('✓ 320×345 最长题目测试存档 · 滚动前第四项不可见，拖动后可提交与查看解析')
}
async function detour(){
  const {page,wait,tap,local,answer,shot,ctx}=await ui(414,896,true)
  await tap('出征');await tap('出征早八面包镇')
  await tap('目标金库 25');await tap('出发')
  await tap('拾取校徽');await tap('出发')
  await wait('去夺旗')
  assert.equal((await local()).raid.carrying,true)
  await tap('目标夺旗 22');await tap('出发')
  for(let i=0;i<2;i++){
    await tap('开始答题');await answer();await tap('继续冒险')
  }
  await tap('目标撤离 76')
  await wait('切换路线')
  await page.waitForTimeout(200)
  await shot('phone-shortcut')
  await tap('切换路线')
  await shot('phone-detour')
  await tap('出发');await tap('领取奖励');await tap('确认结算')
  await wait('回放本局');await page.waitForTimeout(1900);await shot('phone-medal')
  const p=await local()
  assert.ok(p.medals.includes('npc1')&&p.unlocked.includes('A'))
  assert.equal(p.reports[0].delta,142)
  assert.equal(p.attempted,2)
  await ctx.close()
  console.log('✓ 手机版 · 点击地图标签、收集校徽、绕过收费站、仅答 2 题三星通关')
}


async function review(){
  const ctx=await browser.newContext({viewport:{width:1024,height:768}})
  const p=await ctx.newPage()
  p.setDefaultTimeout(3200)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(resolve('review/index.html')).href)
  await p.waitForSelector('article')
  assert.match(await p.locator('#count').innerText(),/(\d{3,}) \/ \1/)
  await p.locator('#course').selectOption('会计')
  await p.locator('#level').selectOption('进阶题')
  await p.locator('#unit').selectOption('A2 · U2 公司与管理会计')
  assert.equal(await p.locator('article').count(),4)
  await p.locator('summary').first().click()
  await p.locator('article select').first().selectOption('建议修订')
  await p.locator('textarea').first().fill('测试备注')
  await p.screenshot({path:shots+'/review.png'})
  await p.reload()
  await p.locator('#review').selectOption('建议修订')
  assert.equal(await p.locator('article').count(),1)
  assert.equal(await p.locator('textarea').first().inputValue(),'测试备注')
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#export').click()])
  const result=JSON.parse(await readFile(await download.path(),'utf8'))
  assert.equal(result.records[0].note,'测试备注')
  assert.equal(result.records[0].subject,'会计')
  await ctx.close()
  console.log('✓ 教师审校页 · 筛选、答案展开、保存备注、重载、导出审校记录')
}
async function edit(){
  const {page,wait,tap,local,shot,ctx,press}=await ui(390,844,true,offline,2)
  await tap('建造');await tap('预览开库路线')
  const start=await local()
  const side=390/400
  const top=70,bottom=844/side-140
  const h=418/.96
  const gridTop=((bottom+top)/2-h/2+h*.083)*side
  const gridLeft=(400-418*.85)/2*side
  const xy=(i)=>({x:gridLeft+(i%9+.5)*418*.85*side/9,y:gridTop+(Math.floor(i/9)+.5)*h*.715*side/9})
  const old=xy(start.board.indexOf('V')),next=xy(5)
  await page.mouse.move(old.x,old.y);await page.mouse.down()
  await page.mouse.move(next.x,next.y,{steps:12});await page.mouse.up()
  await wait('撤销');await shot('phone-layout')
  await tap('保存');await wait('建造')
  assert.equal((await local()).board[5],'V')
  await tap('建造');await tap('城墙')
  for(const i of [75,77,67]){
    const t=xy(i);await press(t.x,t.y)
  }
  await tap('保存')
  await wait('退出建造')
  assert.equal((await local()).version,2)
  await tap('退出建造');await tap('放弃改动')
  await wait('建造')
  assert.equal((await local()).board[5],'V')
  await ctx.close()
  console.log('✓ 建造实测 · 拖动金库、开库路线预览、持久保存、封路拒绝与取消恢复')
}
await main()


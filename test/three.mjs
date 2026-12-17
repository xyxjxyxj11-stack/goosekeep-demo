import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'

const compiled=await build({stdin:{contents:"export * from './src/art3d/scene';export * from './src/core/board'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false})
const {geometry,layout3D,animatedItems,pieces,HOME}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].contents).toString('base64'))
const town=layout3D(HOME,'city',.8)
const keys=new Set([...Object.keys(pieces).filter(t=>t!=='.'&&t!==':'),...[...town.list,...animatedItems(town,1,true)].map(i=>i.key),'flag','cloud','hill','visitor','guide','schoolFlag','fleck','loot',...Array.from({length:16},(_,k)=>'path'+k)])
for(const key of keys){
  const {v,i}=geometry(key)
  assert.ok(v.length&&v.length%10===0&&v.length/10<65536&&v.every(Number.isFinite),key+' vertex array')
  assert.ok(i.length&&i.length%3===0&&i.every(x=>Number.isInteger(x)&&x>=0&&x<v.length/10),key+' triangle indices')
}
console.log('Checked indexed 3D geometry for',keys.size,'objects including every playable piece')
const f0=animatedItems(town,0,true),f1=animatedItems(town,1,true)
for(const key of ['balloon','gull','wings','professor','duckling','mist','boat','drop']){
 const a=f0.find(x=>x.key===key),b=f1.find(x=>x.key===key)
 assert.ok(a&&b,key+' is present')
 assert.notDeepEqual(a,b,key+' animates')
}
for(let j=0;j<town.route.length;j++){
 const a=town.route[j],b=town.route[(j+1)%town.route.length]
 assert.ok(HOME[a]===':'&&[1,9].includes(Math.abs(b-a)),'course stays on paving')
}
const executablePath=[process.env.GOOSE_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(s=>s&&existsSync(s))
assert.ok(executablePath,'Set GOOSE_BROWSER to Chrome or Edge')
const url=pathToFileURL(resolve('release/pages/index.html')).href
const errors=[]
async function exercise(browser,width,height,live){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<600,deviceScaleFactor:width<600?2:1})
  p.setDefaultTimeout(8500)
  p.on('pageerror',err=>errors.push(err.message))
  await p.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(...args){
      const c=original.apply(this,args)
      if(args[0].includes('webgl')&&c)window.testGL=c
      return c
    }
  })
  await p.goto(url)
  const button=name=>p.getByRole('button',{name,exact:true}).first()
  const rect=async name=>{
    const btn=button(name)
    await btn.waitFor()
    const r=await btn.boundingBox()
    assert.ok(r,name+' missing')
    return {...r,cx:r.x+r.width/2,cy:r.y+r.height/2}
  }
  const tap=async name=>{
    const {cx,cy}=await rect(name)
    assert.ok(cx>0&&cy>0&&cx<width&&cy<height,'offscreen '+name)
    await p.touchscreen.tap(cx,cy)
  }
  const shot=async name=>{
    if(process.env.GOOSE_SHOTS)await p.screenshot({path:'.work/3d-'+width+'-'+name+'.png'})
  }
  const luminosity=()=>p.evaluate(()=>{
    const c=document.querySelector('canvas'),d=c.getContext('2d')
    const a=d.getImageData(0,0,c.width,Math.round(.8*c.height)).data
    let s=0
    for(let i=0;i<a.length;i+=40)s+=a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722
    return s/(a.length/40)
  })
  await button('建造').waitFor()
  if(live){
    await button('观景').waitFor()
    const initial=await rect('查看主堡')
    await shot('opening')
    await p.waitForTimeout(854)
    const shifted=await rect('查看主堡')
    assert.ok(Math.hypot(initial.cx-shifted.cx,initial.cy-shifted.cy)>5,'opening camera moves without a gesture')
    await tap('热气球巡游')
    await button('结束飞行').waitFor()
    await p.waitForTimeout(1380)
    await shot('balloon')
    await tap('切换夜景')
    await button('切换日景').waitFor()
    await p.waitForTimeout(1150)
    await shot('nightride')
    await tap('结束飞行')
    await button('乘热气球').waitFor()
    await tap('切换日景')
    await tap('退出观景')
    const base=await rect('查看主堡')
    await shot('day')
    await p.mouse.move(base.cx,base.cy)
    await p.mouse.down()
    await p.mouse.move(base.cx+.136*Math.min(width,height),base.cy+24,{steps:4})
    await p.mouse.up()
    await p.waitForTimeout(220)
    const moved=await rect('查看主堡')
    assert.ok(Math.abs(moved.cx-base.cx)>20,'castle picking should follow orbit')
    await tap('查看主堡')
    await button('冒险目标').waitFor()
    await tap('关闭')
    const fingers=await p.context().newCDPSession(p)
    const gesture=(type,d)=>fingers.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:width/2-d,y:height/2,id:1},{x:width/2+d,y:height/2,id:2}]:[]})
    await gesture('touchStart',44)
    await gesture('touchMove',67)
    await gesture('touchEnd')
    await p.waitForTimeout(250)
    assert.ok((await rect('查看主堡')).width>moved.width*1.36,'pinch to zoom')
    await tap('观景')
    await tap('回正视角')
    await button('查看主堡').waitFor({state:'detached'})
    await p.waitForTimeout(180)
    const day=await luminosity()
    await tap('切换夜景')
    await button('切换日景').waitFor()
    await p.waitForTimeout(1400)
    const night=await luminosity()
    assert.ok(night<day*.85,'night lights on, daylight off '+[night,day])
    await shot('night')
    await tap('自动环绕')
    await p.waitForTimeout(1820)
    await shot('tour')
    await tap('自动环绕')
    await tap('退出观景')
    await button('建造').waitFor()
    await shot('evening')
    assert.ok(Math.abs((await rect('查看主堡')).cx-base.cx)<1,'reset on exiting panorama')
    await p.reload()
    await tap('观景')
    await tap('切换日景')
    await tap('退出观景')
    await tap('设置')
    await shot('settings')
    await tap('动态镜头 开')
    await button('动态镜头 关').waitFor()
    await tap('画面 · 实时 3D')
    await button('画面 · 省电').waitFor()
    await tap('关闭')
    await button('建造').waitFor()
    assert.equal(await button('观景').count(),0)
    await p.goto(url+'?tour=1')
    await button('建造').waitFor()
    assert.equal(await button('观景').count(),0,'power preference after reload')
    await tap('设置')
    await tap('画面 · 省电')
    await button('动态镜头 关').waitFor()
    await tap('关闭')
    await p.reload()
    await button('结束飞行').waitFor()
    await tap('退出观景')
    await tap('观景')
    await tap('乘热气球')
    await button('结束飞行').waitFor()
    const lost=await p.evaluate(()=>{
      const x=window.testGL.getExtension('WEBGL_lose_context')
      if(!x)return false
      window.testLost=x
      x.loseContext()
      return true
    })
    if(lost){
      await button('退出观景').waitFor({state:'detached'})
      await button('建造').waitFor()
      assert.equal(await button('观景').count(),0)
      await p.waitForTimeout(320)
      await p.evaluate(()=>window.testLost.restoreContext())
      await button('观景').waitFor()
    }
    assert.equal(await p.evaluate(()=>window.testGL.getError()),0,'clean GL state')
    console.log(width+'px camera, touch, day/night '+[Math.round(day),Math.round(night)].join('→')+', preferences'+(lost?', GPU context restore':''))
  }else{
    assert.equal(await button('观景').count(),0)
    await shot('fallback')
    console.log(width+'px WebGL disabled, using baked art')
  }
  await tap('建造')
  await tap('退出建造')
  await tap('出征')
  await tap('出征早八面包镇')
  await tap('选金库')
  await button('出发').waitFor()
  await tap('出发')
  await button('去夺旗').waitFor()
  await p.goto(url+'?tour=1&resume=1')
  await button('去夺旗').waitFor()
  assert.equal(await button('结束飞行').count(),0,'tour link respects active raid')
  await p.close()
}
for(const live of [true,false]){
  const b=await chromium.launch({executablePath,headless:true,args:live?[]:['--disable-webgl']})
  try{
    await exercise(b,390,844,live)
    if(live)await exercise(b,1024,768,live)
  }finally{await b.close()}
}
assert.deepEqual(errors,[])
console.log('3D client checks passed')

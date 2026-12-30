import test from 'node:test'
import assert from 'node:assert/strict'
import {App,frame} from '../src/app'
import {emptyRealm,execute,register} from '../src/core/game'
import {generate} from '../src/core/questions'
import {Ink,type DrawCtx} from '../src/ui/paint'
import {feedback,question} from '../src/ui/quiz'

function session(width=390,height=844,reduceMotion=false){
  const db=emptyRealm(),ctx={now:1_800_000_000_000,seed:16},player=register(db,ctx)
  const solution=generate('physics-U1',0,47)
  player.quiz={purpose:'study',q:solution}
  const labels:string[]=[],fills:string[]=[]
  const context=new Proxy({
    globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),
    measureText:(text:string)=>({width:text.length*8}),
    fillText:(text:string,x:number,y:number)=>labels.push([text,x,y].join('|')),
    fill(){fills.push(String(context.fillStyle))},
    stroke(){fills.push(String(context.strokeStyle))}
  },{get:(o,k)=>Reflect.get(o,k)??(()=>{})}) as unknown as DrawCtx
  const g=new App(new Ink(context,[]),{
    reduceMotion,client:{mode:'offline',send:async cmd=>execute(db,player.id,cmd,ctx)},
    sound(){},announce(){},preference:()=>''
  })
  g.resize(frame(width,height))
  g.view=execute(db,player.id,{k:'sync'},ctx)
  g.restore()
  const draw=(t:number)=>{
    labels.length=fills.length=0
    g.dirty=false;g.t=t
    const panel=g.page==='quiz'?question(g):feedback(g)
    panel.draw(g.modal!)
    return {labels:labels.slice(),hits:g.p.hits.map(({label,x,y,w,h})=>[label,x,y,w,h]),size:panel.size}
  }
  const answer=(correct:boolean)=>g.send({k:'answer',question:solution.id,choice:(solution.key+Number(!correct))%4})
  return {g,draw,answer,fills}
}

test('改选时只有新选项起描边，键盘和点击一致，翻译不重启动画',()=>{
  const {g,draw,fills}=session()
  assert.ok(!('key' in g.me.quiz!.q)&&!('why' in g.me.quiz!.q))
  draw(0)
  assert.equal(g.dirty,false)
  assert.ok(!g.p.hits.some(h=>h.label==='提交答案'))
  g.p.hits.find(h=>h.label==='选项 A')!.on()
  draw(10)
  assert.equal(g.chosen,0)
  g.key('b')
  const during=draw(150)
  assert.equal(g.chosen,1)
  assert.equal(fills.filter(c=>c==='#35c6ac').length,1)
  assert.ok(g.p.hits.some(h=>h.label==='提交答案'))
  assert.equal(g.dirty,true)
  assert.deepEqual(draw(420),during)
  assert.equal(g.dirty,false)
  g.p.hits.find(h=>h.label==='中文翻译')!.on()
  draw(430)
  assert.ok(g.translate&&!g.dirty&&!fills.includes('#35c6ac'))
})

for(const correct of [true,false]){
  test((correct?'答对':'答错')+'时解析和按钮始终可用，动画停止后不再刷新',async()=>{
    const {g,draw,answer,fills}=session()
    await answer(correct)
    const first=draw(100)
    assert.ok(first.labels.some(l=>l.startsWith('正确答案')))
    assert.equal(first.labels.some(l=>l.startsWith('你的选择')),!correct)
    assert.ok(first.labels.some(l=>l.startsWith('解题思路')))
    assert.deepEqual(draw(250),first)
    assert.ok(fills.includes(correct?'#c9f2dc':'#ffd9c4'))
    assert.equal(fills.includes('#c9f2dc'),correct)
    assert.deepEqual(draw(480),first)
    assert.ok(g.dirty&&fills.includes('#c9f2dc'))
    assert.deepEqual(draw(1200),first)
    assert.ok(!g.dirty&&!fills.includes('#c9f2dc')&&!fills.includes('#ffd9c4'))
  })
}

test('横屏可在星光未结束时继续练习，下一题没有选中态或前一题的动效',async()=>{
  const {g,draw,answer,fills}=session(740,320)
  await answer(true)
  draw(0)
  draw(250)
  assert.ok(fills.includes('#abffe2'))
  g.p.hits.find(h=>h.label==='再来一题')!.on()
  await Promise.resolve()
  assert.equal(g.page,'quiz')
  assert.equal(g.chosen,-1)
  draw(260)
  assert.ok(!g.dirty&&!fills.includes('#abffe2')&&!fills.includes('#35c6ac'))
  for(const h of g.p.hits)assert.ok(h.x>=0&&h.y>=0&&h.x+h.w<=g.f.w&&h.y+h.h<=g.f.h)
})

test('减少动态效果保留选项、解析和滚动，不请求额外绘制',async()=>{
  const {g,draw,answer,fills}=session(320,345,true)
  g.key('3')
  draw(0)
  assert.ok(!g.dirty&&!fills.includes('#35c6ac'))
  await answer(false)
  const first=draw(10)
  assert.ok(!g.dirty)
  assert.deepEqual(draw(380),first)
  assert.ok(!g.dirty&&!fills.includes('#ffd9c4')&&!fills.includes('#c9f2dc'))
  g.wheel(1000)
  const end=draw(600)
  assert.ok(end.labels.some(l=>l.startsWith('解题思路')))
  assert.deepEqual(end.hits,first.hits)
})

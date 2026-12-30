import test from 'node:test'
import assert from 'node:assert/strict'
import {App,frame} from '../src/app'
import {GATE,HOME,forts,swap} from '../src/core/board'
import {emptyRealm,execute,register} from '../src/core/game'
import {createRaid,mask} from '../src/core/raid'
import {Ink,type DrawCtx} from '../src/ui/paint'
import {editFocus,pressedBuilding,restingGoose,routeLight} from '../src/ui/path-fx'
import {previewFor} from '../src/ui/routePreview'
import {mapLayout} from '../src/ui/world'

function scene(width=390,height=844,three=false){
  const db=emptyRealm(),env={now:1_800_000_000_000,seed:16},player=register(db,env)
  const marks:{color:string;xy:number[]}[]=[]
  let xy:number[]=[]
  const append=(...pt:number[])=>xy.push(...pt)
  const ctx={
    beginPath(){xy=[]},moveTo:append,lineTo:append,quadraticCurveTo:append,arc:append,
    save(){},restore(){},scale(){},translate(){},rect(){},clip(){},
    fill(){marks.push({color:String(ctx.fillStyle),xy})},
    stroke(){marks.push({color:String(ctx.strokeStyle),xy})}
  } as unknown as DrawCtx
  const p=new Ink(ctx,[]),g=new App(p,{
    client:{mode:'offline',send:async cmd=>execute(db,player.id,cmd,env)},
    sound(){},announce(){},preference:()=>''
  })
  if(three)p.landscape={active:true} as typeof p.landscape
  g.view=execute(db,player.id,{k:'sync'},env)
  g.me.raid=createRaid('route',forts[0],0)
  g.resize(frame(width,height));g.geo=mapLayout(g)
  g.target=g.raid!.board.indexOf('K')
  const draw=(t:number,render:()=>void)=>{
    marks.length=0;g.t=t;g.playTime=t*.001;render()
    assert.ok(marks.every(m=>m.xy.every(Number.isFinite)))
    return marks.slice()
  }
  return {p,g,draw}
}

test('追光在实线折角转向，止于收费站，切换路线和缩放后重新定位',()=>{
  const {g,p,draw}=scene()
  const [a,b]=previewFor(g.raid!,g.target)!
  assert.ok(a.steps<a.chosen.length&&b.steps===b.chosen.length)
  const before=structuredClone(g.raid)
  p.tap('原有按钮',10,10,30,30,()=>{})
  const hits=p.hits.slice(),samples=new Set<number>()
  for(let t=0;t<=850;t+=50){
    const frame=draw(t,()=>routeLight(g,a))
    const line=frame.find(m=>m.color==='#ffdf59')!.xy
    const [x,y]=frame.find(m=>m.color==='#fffef4')!.xy
    assert.equal(line.length,(a.steps+1)*2)
    assert.ok(frame.some(m=>m.color==='#ff9173'))
    assert.ok(frame.some(m=>m.color==='#fff4ce'))
    let onPath=false
    for(let i=2;i<line.length;i+=2){
      const u=line[i-2],v=line[i-1],s=line[i],r=line[i+1]
      if(Math.abs(Math.hypot(x-u,y-v)+Math.hypot(s-x,r-y)-Math.hypot(s-u,r-v))<.001)onPath=true
    }
    assert.ok(onPath);samples.add(x+y)
  }
  assert.ok(samples.size>10)
  const safe=draw(100,()=>routeLight(g,b))
  assert.ok(!safe.some(m=>m.color==='#ff9173'||m.color==='#fff4ce'))
  const line=safe.find(m=>m.color==='#6bffde')!.xy
  assert.equal(line.length,(b.steps+1)*2)
  g.camera.zoom=1.6;g.geo=mapLayout(g)
  assert.notDeepEqual(draw(100,()=>routeLight(g,b)).find(m=>m.color==='#6bffde')!.xy,line)
  assert.deepEqual(g.raid,before);assert.deepEqual(p.hits,hits)
})

test('行动力不足时相邻一格仍有虚线，无力走第一步时不绘制追光',()=>{
  const {g,draw}=scene(320,568),r=g.raid!
  const target=previewFor(r,g.target)![0].chosen[1]
  g.target=target
  for(const duck of [0,1]){
    g.me.raid={...r,ap:1,duck}
    const [a]=previewFor(g.raid!,target)!
    assert.equal(a.steps,1-duck)
    const f=draw(200,()=>routeLight(g,a))
    assert.equal(f.some(m=>m.color==='#fffef4'),!duck)
    if(!duck)assert.equal(f.filter(m=>m.color==='#fff4ce').length,1)
  }
})

test('真假库互换后，同一目的地在侦察前产生完全相同的光效',()=>{
  const {g,draw}=scene(844,390,true),r=createRaid('secret',forts[1],0)
  const real=r.board.indexOf('V'),fake=r.board.indexOf('F')
  for(const tile of [real,fake]){
    g.target=tile
    const render=(board:string)=>{
      g.me.raid=mask({...r,board})
      return draw(200,()=>routeLight(g,previewFor(g.raid!,tile)![0]))
    }
    const first=render(r.board)
    assert.ok(first.length>0)
    assert.deepEqual(render(swap(r.board,real,fake)),first)
  }
})

test('减动时保留方向、目的地和鹅脚下的静态标记，不刷新热区',()=>{
  const {g,p,draw}=scene(844,390,true)
  g.engine.reduceMotion=true
  const [a]=previewFor(g.raid!,g.target)!
  const paint=()=>{routeLight(g,a);restingGoose(g,g.geo.point(GATE),g.geo.dx)}
  const f=draw(150,paint)
  assert.deepEqual(draw(730,paint),f)
  assert.ok(!f.some(m=>m.color==='#fffef4'))
  assert.ok(f.some(m=>m.xy.length===6&&m.color==='#723b1a'))
  assert.ok(f.some(m=>m.color==='#6bffde')&&f.some(m=>m.color==='#ff9173'))
  assert.equal(p.hits.length,0)
})

test('拖动金库区分禁放城门和可交换建筑，原来的放置、撤销和点按仍有效',()=>{
  const {g,p,draw}=scene()
  g.me.raid=null;g.beginEdit();g.geo=mapLayout(g)
  const source=HOME.indexOf('V'),next=HOME.indexOf('L'),e=g.editor!
  for(const n of [GATE,next]){
    g.pointerDown(g.geo.point(source));g.pointerMove(g.geo.point(n))
    const marks=draw(250,()=>editFocus(g,n))
    assert.ok(marks.some(m=>m.color===(n===GATE?'#ff9173':'#6bffde')))
    assert.equal(e.b,HOME);assert.equal(p.hits.length,0)
    g.pointerUp(g.geo.point(n))
    assert.equal(e.b,n===GATE?HOME:swap(HOME,source,n))
  }
  g.undo();assert.equal(e.b,HOME)
  g.endEdit()
  p.tap('查看主堡',10,10,30,30,()=>{})
  g.pointerDown({x:20,y:20})
  assert.ok(draw(200,()=>pressedBuilding(g)).length>0)
  g.pointerMove({x:60,y:50})
  assert.equal(draw(210,()=>pressedBuilding(g)).length,0)
  assert.equal(p.hits.length,1)
})

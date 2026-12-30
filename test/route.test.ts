import test from 'node:test'
import assert from 'node:assert/strict'
import {forts,GATE,MAX_AP,N,pieces,place,swap} from '../src/core/board'
import {createRaid,event,mask,moveCost,passTrap,stepTo,type Raid} from '../src/core/raid'
import {previewFor,routeChoices,trapEffect} from '../src/ui/routePreview'

function stage(island=0,stars=0,ap=MAX_AP){
  const r=createRaid('preview',forts[island],0)
  r.pos=stars===2?r.board.indexOf('K'):stars===1?r.board.indexOf('V'):GATE
  r.ap=ap;r.stars=stars;r.reveal=stars>0
  r.events=[]
  event(r,'开始选路')
  return r
}
function duplicate(r:Raid):Raid{
  return {...r,seen:r.seen.slice(),events:r.events.slice()}
}

test('等长返程同时显示两条路线，先停收费站和直达城门的余量分别按实际步数计算',()=>{
  const r=stage(0,2,18),original=duplicate(r)
  const [a,b]=previewFor(r,GATE)!
  assert.deepEqual(r,original)
  assert.deepEqual([a.chosen.length,a.cost,a.hazards,a.steps,a.remaining],[10,10,1,6,12])
  assert.deepEqual([b.chosen.length,b.cost,b.hazards,b.steps,b.remaining],[10,10,0,10,8])
  assert.equal(a.stop,r.board.indexOf('T'))
  assert.match(a.note,/第 6 格.*收费站/)
  assert.match(b.note,/三星/)
  assert.doesNotMatch(a.note+b.note,/近路|绕行/)
  assert.equal(previewFor(r,GATE)![0],a)
  for(const plan of [a,b]){
    const moved=duplicate(r)
    stepTo(moved,GATE,plan.cautious)
    assert.equal(moved.ap,plan.remaining)
    assert.equal(moved.pos,plan.stop)
    assert.equal(moved.trap,plan.cautious?null:a.stop)
    assert.equal(moved.stars,plan.cautious?3:2)
  }
})

test('看不到真假库时，同一格的所有信息完全相同，走错的代价单列',()=>{
  for(const island of [1,4]){
    const r=stage(island),vault=r.board.indexOf('V'),fake=r.board.indexOf('F')
    const opposite={...r,board:swap(r.board,vault,fake)}
    for(let t=0;t<N;t++)assert.deepEqual(routeChoices(r,t),routeChoices(opposite,t))
    r.seen=Array.from({length:N},(_,i)=>i).filter(i=>pieces[r.board[i]].hazard)
    for(const t of [vault,fake]){
      const [visible]=routeChoices(mask(r),t)!
      assert.match(visible.note,/假库另扣 2 点/)
      assert.equal(visible.remaining,r.ap-visible.cost)
      const moved=duplicate(r)
      stepTo(moved,t)
      assert.equal(moved.ap,visible.remaining-(t===fake?2:0))
    }
  }
})

test('重力和小鸭叠加、已触发机关、次数用尽和通胀均取当前局状态',()=>{
  const r=stage(0,2,18)
  r.duck=2;r.slow=3
  const [a,b]=routeChoices(r,GATE)!
  assert.deepEqual([a.cost,b.cost,a.remaining,b.remaining],[15,15,7,3])
  r.inflation=true;r.side=2
  const [forced]=routeChoices(r,GATE)!
  assert.equal(forced.remaining,2)
  assert.match(forced.note,/自动触发/)
  r.seen=[a.stop]
  const options=routeChoices(r,GATE)!
  assert.equal(options.length,1)
  assert.equal(options[0].hazards,0)
  assert.equal(options[0].remaining,3)
  r.trap=a.stop
  assert.equal(routeChoices(r,GATE),null)
  assert.deepEqual(trapEffect(r),{effect:'涨价后另扣 5 点',charge:5,remaining:13})
})

test('提前耗尽会警告，最后一点开库或回城仍保留胜利',()=>{
  const low=stage(0,0,3),vault=low.board.indexOf('V')
  const [a]=routeChoices(low,vault)!
  assert.equal(a.exhausts,true)
  assert.equal(a.remaining,0)
  assert.equal(a.steps,3)
  assert.equal(routeChoices(low,low.pos),null)
  assert.equal(routeChoices(low,low.board.indexOf('#')),null)
  const [last]=routeChoices(stage(0,0,9),vault)!
  assert.equal(last.exhausts,false)
  assert.match(last.note,/一星/)
  const [first,second]=routeChoices(stage(0,2,10),GATE)!
  assert.equal(first.remaining,4)
  assert.equal(second.exhausts,false)
  assert.equal(second.remaining,0)
  assert.match(second.note,/三星/)
  const [slow]=routeChoices({...low,ap:1,slow:1},vault)!
  assert.equal(slow.steps,0)
  assert.equal(slow.exhausts,true)
})

test('所有机关的直接通过预览与实际扣点一致且不会提前结算',()=>{
  for(const [tile,piece] of Object.entries(pieces)){
    if(!piece.hazard)continue
    for(const ap of [1,12]){
      const r=stage(0,0,ap)
      r.pos=67;r.trap=r.pos;r.inflation=true;r.board=place(r.board,r.pos,tile)
      const unchanged=duplicate(r),view=trapEffect(r)
      assert.deepEqual(r,unchanged)
      passTrap(r,false)
      assert.equal(view.remaining,r.ap,tile)
    }
  }
})

test('五岛全图逐格比对路线预算、实际停步点、动作后余量和新机关',()=>{
  for(let i=0;i<forts.length;i++)for(const stars of [0,1,2]){
    const r=stage(i,stars)
    r.reveal=true
    for(let t=0;t<N;t++){
      const options=routeChoices(r,t)
      if(!options)continue
      for(const plan of options){
        const actual=duplicate(r)
        stepTo(actual,t,plan.cautious)
        assert.equal(plan.hazards,plan.danger.length)
        assert.equal(plan.cost,moveCost(r,plan.chosen.length))
        assert.equal(plan.remaining,actual.ap)
        assert.equal(plan.stop,actual.pos)
        assert.equal(plan.steps,actual.events.filter(e=>e.kind==='move').length)
        assert.equal(plan.exhausts,Boolean(actual.end&&actual.stars===stars))
      }
    }
  }
})

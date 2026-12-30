import test from 'node:test'
import assert from 'node:assert/strict'
import type {App} from '../src/app'
import {forts,GATE,place} from '../src/core/board'
import {answerRaid,createRaid,mask,passTrap,stepTo,type Raid} from '../src/core/raid'
import {layout3D,project} from '../src/art3d/scene'
import {Ink} from '../src/ui/paint'
import {lens} from '../src/ui/diorama'
import {buildingMotion,contact,followMarch,marchEvent,marchFoot,placementLift,procession,type March} from '../src/ui/motion'
import {flatPawnPose,raidFX} from '../src/ui/raid-fx'

const frame=(r:Raid,p=.45):March=>({from:r.events.at(-2)!,to:r.events.at(-1)!,progress:p})
const idle=(r:Raid):March=>({from:r.events.at(-1)!,to:r.events.at(-1)!,progress:1})
const castle=()=>createRaid('demo',forts[0],0)
function fixture(r=castle(),quiet=false){
 const marks:unknown[][]=[],stack:number[]=[]
 const c=new Proxy({globalAlpha:1,measureText:(s:string)=>({width:s.length*14})},{
  get(obj,key){
   if(key in obj)return Reflect.get(obj,key)
   if(key==='save')return ()=>stack.push(obj.globalAlpha)
   if(key==='restore')return ()=>{assert(stack.length);obj.globalAlpha=stack.pop()!}
   return (...args:unknown[])=>{
    for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),String(key))
    marks.push([key,...args])
   }
  }
 }) as unknown as CanvasRenderingContext2D
 const p=new Ink(c,[])
 const g={raid:r,me:{raid:r},p,t:400,playTime:1,reducedMotion:quiet,cinematic:true,
  f:{w:400,h:850,T:0,B:850,L:0,R:400,capsule:0,scale:.975},zoom:1,target:-1,
  placed:new Map<number,number>(),geo:{dx:40,dy:29,point:(n:number)=>({x:40+40*(n%9),y:240+Math.floor(n/9)*29})}
 } as unknown as App
 const draw=(step:March|null,live=false)=>{
  marks.length=0;raidFX(g,live,step);assert.equal(stack.length,0);assert.equal(p.hits.length,0)
  return marks.slice()
 }
 return {g,draw}
}

test('机关预警、扣点、答题化解和拾星只取当前已发生的事件',()=>{
 const r=castle()
 stepTo(r,r.board.indexOf('T'));assert.equal(marchEvent(frame(r)),'warn')
 const safe=structuredClone(r)
 answerRaid(safe,'trap',true);assert.equal(marchEvent(frame(safe)),'clear')
 passTrap(r,false);assert.equal(marchEvent(frame(r)),'hit')
 const before=structuredClone(r),{draw}=fixture(r)
 for(const live of [false,true]){
  assert(draw(frame(r),live).some(v=>v[0]==='fillText'&&v[1]==='−2'))
  assert.deepEqual(draw(idle(r),live),[])
 }
 assert.deepEqual(r,before)
 const opened=castle()
 stepTo(opened,opened.board.indexOf('V'));assert.equal(marchEvent(frame(opened)),'star')
 opened.medalTile=24;stepTo(opened,24);assert.equal(marchEvent(frame(opened)),'medal')
 stepTo(opened,opened.board.indexOf('K'));assert.equal(marchEvent(frame(opened)),'keep')
})

test('同一条可见路线上的真假金库在事件揭晓前给出相同的移动与画面',()=>{
 const seen=(tile:string)=>{
  const r=castle();r.board=place(r.board,GATE-9,tile)
  const old=mask(structuredClone(r))
  stepTo(r,GATE-9)
  const {g,draw}=fixture(r)
  g.motion={old,start:0,duration:1100}
  const step={from:r.events[0],to:r.events[1],progress:.5}
  assert.equal(marchEvent(step),'step')
  assert.equal(marchEvent(frame(r)),tile==='V'?'star':'hit')
  return [draw(step),draw(step,true),procession(g,lens(g,g.geo),step)]
 }
 assert.deepEqual(seen('F'),seen('V'))
})

test('动态镜头中的落脚点与模型底座一致，后退按已有路线还原，低动态时不移动镜头',()=>{
 const r=castle();r.board=place(r.board,69,'M')
 stepTo(r,69);const old=structuredClone(r)
 passTrap(r,false)
 assert.notEqual(old.pos,r.pos)
 for(const quiet of [true,false]){
  const {g,draw}=fixture(r,quiet),v=lens(g,g.geo)
  g.motion={old,start:0,duration:1000}
  for(const t of [0,.24,.5,.98,1]){
   const step=frame(r,t),shot=followMarch(g,v,step),actors=procession(g,v,step)
   const base=actors[0]
   assert.deepEqual(marchFoot(g,v,step),project(shot,base.x,.105,base.z))
   if(quiet){assert.equal(shot,v);assert.equal(actors.length,2)}
   if(t===1)assert.equal(flatPawnPose(g,step,41).x,g.geo.point(r.pos).x)
  }
  const marks=draw(frame(r),true)
  assert(marks.some(v=>v[0]==='fillText'&&v[1]==='!'))
  assert.equal(marks.some(v=>v[0]==='scale'),!quiet)
 }
})

test('答题弹窗关闭后只反馈一次，暂停回放和恢复旧进度不重复播放',()=>{
 const r=castle();stepTo(r,r.board.indexOf('T'))
 const {g,draw}=fixture(r)
 Object.assign(g,{modal:{},page:'quiz'});Object.assign(g.me,{quiz:{purpose:'trap'}})
 assert.deepEqual(draw(idle(r)),[])
 answerRaid(r,'trap',true)
 Object.assign(g,{page:'feedback'});g.me.quiz=null
 assert.deepEqual(draw(idle(r)),[])
 Object.assign(g,{page:undefined,modal:null})
 assert(draw(idle(r)).length>0)
 g.t+=500
 assert.deepEqual(draw(idle(r)),[])
 assert.deepEqual(fixture(r).draw(idle(r)),[])
 Object.assign(g,{replay:{paused:true}})
 assert.deepEqual(draw(frame(r)),[])
})

test('落地时同步建筑、扇叶与扬尘，连续铺墙限制为四处，低动态关闭位移与粒子',()=>{
 for(const quiet of [true,false]){
  const {g,draw}=fixture(castle(),quiet)
  const b='H'+'#'.repeat(80)
  Object.assign(g,{editor:{b}})
  g.placed.set(0,0);g.t=0
  const v=lens(g,g.geo),s=layout3D(b,'build',v.pitch),parts=s.moving.slice()
  const raised=buildingMotion(g,v,s,parts,[])
  const delta=placementLift(g,0),house=raised.list.find(v=>v.key==='H')!
  assert(Math.abs(house.y-delta-s.list.find(v=>v.key==='H')!.y)<1e-9)
  assert(Math.abs(parts[0].y-delta-s.moving[0].y)<1e-9)
  assert.equal(delta>0,!quiet)
  g.t=contact-1;assert.deepEqual(draw(null),[])
  g.t=contact;assert.equal(placementLift(g,0),0)
  for(let i=1;i<4;i++)g.placed.set(i,0)
  const four=draw(null)
  assert.equal(!!four.length,!quiet)
  for(let i=4;i<81;i++)g.placed.set(i,0)
  assert.equal(draw(null).length,four.length)
  g.t=625;assert.deepEqual(draw(null),[])
 }
})

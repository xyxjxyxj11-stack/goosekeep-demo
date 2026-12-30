import type {App} from '../app'
import {pieces,xOf} from '../core/board'
import {canScout,onKeep,type Raid} from '../core/raid'
import {cream,Ink,Skin} from './paint'
import {presentStep} from './world'
import {previewFor,type RouteChoice} from './routePreview'

type Plate=(p:Ink,x:number,y:number,w:number,h:number,r?:number)=>void
const mint='#a7f1dc',peach='#ffbc94',gold='#ffe397'

function summary(g:App,plate:Plate,x:number,y:number,w:number){
  const {p,raid:r,replay:rep}=g,step=presentStep(g)!.to
  const small=g.f.wide&&g.f.scale<.85
  const name=rep?'回放 · '+rep.r.target.name:r!.name
  const badge=!!(r?.carrying||rep?.r.medal)
  const goal=rep?'地图 v'+rep.r.version:step.stars===0?'开真金库得一星':
    step.stars===1?'答题夺旗得两星':step.stars===2?'带旗回城得三星':'三星撤离'
  plate(p,x,y,w,small?60:54,18)
  const left=w-(badge?243:217)
  p.label(name,x+16,y+18,small?20:16,cream,'left',true,left)
  if(badge)p.sprite(46,x+left+29,y+20,24)
  p.label(goal,x+16,y+(small?43:38),small?17:13,mint,'left',true,w-220)
  p.stars(x+w-165,y+(small?31:27),27,step.stars)
  p.box(x+w-119,y+6,67,small?48:42,12,'#092b42','#487885')
  p.label('行动力',x+w-85,y+(small?18:16),small?15:12,mint)
  p.sprite(26,x+w-103,y+(small?39:34),21)
  p.label(String(step.ap),x+w-78,y+(small?39:34),small?23:20,step.ap<=5?peach:cream)
  p.cross(x+w-25,y+(small?30:26),small?41:35,()=>{
    if(rep){g.replay=null;g.resetZoom();g.navigate('reports',false)}
    else if(!g.motion)g.finish()
  },rep?'关闭回放':'结束出征')
}

function routeCard(g:App,plan:RouteChoice,x:number,y:number,w:number,h:number,paired:boolean){
  const {p}=g,selected=g.cautious===plan.cautious
  const bg=selected?'#fff2ce':'#143b56',edge=selected?'#ffc353':'#91c3ce'
  const text=selected?'#573414':cream
  const risk=plan.hazards>0,large=g.f.wide&&g.f.scale<.85
  const accent=risk?(selected?'#9b351e':peach):(selected?'#176d61':mint)
  p.box(x,y,w,h,12,bg,edge,selected?2.4:1.25)
  const route=plan.cautious?'B':'A'
  const mid=y+h/2
  if(paired){
    p.disk(x+21,mid,13,selected?'#985515':'#245775',edge,1.3)
    p.label(route,x+21,mid,large?20:16,'#fff9db')
    if(selected){
      p.disk(x+w-15,y+13,8,'#16766a')
      p.line([x+w-19,y+13,x+w-16,y+16,x+w-11,y+10],'#fff9db',2)
    }
    p.tap(selected?'已选路线 '+route:'切换路线',x,y,w,h,()=>g.selectRoute(plan.cautious))
  }
  const distance=plan.chosen.length+' 格 · 步行 '+plan.cost+' 点'
  const count=risk?plan.hazards+' 处机关 · 另计':'无新机关'
  if(paired){
    p.label(distance,x+41,y+h*.32,large?20:15,text,'left',true,w-67)
    p.label(count,x+41,y+h*.73,large?18:13.5,accent,'left',true,w-46)
  }else{
    p.sprite(26,x+23,mid,28)
    p.label(distance,x+42,mid,large?21:17,text,'left',true,w*.6-46)
    p.label(count,x+w-15,mid,large?19:15,accent,'right',true,w*.4-12)
  }
}

function preview(g:App,plate:Plate,options:RouteChoice[]){
  const {p,f}=g,{L,R,B}=f,wide=f.wide&&f.scale<.9&&R-L>870
  const plan=options[Number(g.cautious)]||options[0]
  const w=Math.min(R-L-16,wide?1100:590),x=(R+L-w)/2
  const h=wide?108:148,y=B-h-9
  const paired=options.length===2,body=wide?w*.55:w-22
  const cardW=paired?(body-9)/2:body,cardH=wide?60:51
  plate(p,x,y,w,h,18)
  options.forEach((item,i)=>routeCard(g,item,x+11+i*(cardW+9),y+10,cardW,cardH,paired))
  const warning=plan.blocked||plan.exhausts
  const armed=g.confirmMove===plan
  const note=armed?'确认耗尽行动力？本局会立即结束':plan.note
  p.label(note,x+11+body/2,y+cardH+(wide?28:25),wide?18:14.5,warning?peach:cream,'center',true,body-4)
  const left=wide?x+body+28:x+11,bw=x+w-11-left
  const by=wide?y+23:y+h-57,bh=wide?62:46,a=bw*.235,b=bw*.34
  // The destructive confirmation never appears beneath the triggering tap.
  if(armed)p.btn(left,by,a,bh,'确认耗尽',()=>g.go(),'red')
  else p.btn(left,by,a,bh,'取消',()=>g.cancelRoute(),'blue')
  const mx=left+(a+bw-b)/2
  p.label(plan.before,mx,by+bh*.24,wide?16:12.5,mint,'center',true,bw-a-b-10)
  p.label(g.raid!.ap+' → '+plan.remaining+' 点',mx,by+bh*.68,wide?21:17,warning?peach:gold,'center',true,bw-a-b-10)
  const text=plan.exhausts?'仍要出发':paired?'按 '+(plan.cautious?'B':'A')+' 出发':'确认出发'
  if(armed)p.btn(x+w-11-b,by,b,bh,'返回选路',()=>g.selectRoute(plan.cautious),'blue')
  else p.btn(x+w-11-b,by,b,bh,text,()=>g.go(),'honey',-1,'出发')
}

function actions(g:App,r:Raid,x:number,by:number,w:number){
  const {p}=g,moving=!!g.motion,{from,to:step}=presentStep(g)!
  const small=g.f.wide&&g.f.scale<.85,bh=small?60:46
  const extra=r.duck||r.slow
  const first=r.board.indexOf('V'),last=r.board.lastIndexOf('V')
  const two=!moving&&!r.end&&r.trap===null&&r.stars===0&&first!==last
  const movement=step.kind==='move'?'前进 1 格 · 消耗 '+(from.ap-step.ap)+' 点':step.note
  const status=moving?movement:r.trap!==null?'遇到机关 · '+pieces[r.board[r.trap]].name:
    r.end?r.end:onKeep(r)?'夺旗已答对 '+r.right+' / 2 题 · 还可答 '+(3-r.attempts)+' 题':
    extra?'减速中 · 下一格消耗 '+(1+Number(!!r.slow)+Number(!!r.duck))+' 点':
    two?(canScout(r)?'两座金库选一座 · 侦察答对可验真':'两座金库选一座 · 假库另扣 2 点'):
    !r.stars?(canScout(r)?'每格 1 点 · 侦察答对补 2 点':'每格 1 点 · 点地图可分段选路'):
    r.stars===1?(r.medalTile!==undefined&&!r.carrying?'去蓝顶城堡夺旗，也可先捡校徽':'去蓝顶城堡答题 · 答对两题夺旗'):
    '回南岸城门拿三星'+(r.carrying?' · 带回校徽':'')
  p.label(status,x+w/2,by+20,small?19:15,extra&&!moving?peach:cream,'center',true,w-25)
  const side=w*(two?.21:.238),mid=w-34-2*side,y=by+38
  if(canScout(r))p.btn(x+10,y,side,bh,'侦察',moving?undefined:()=>g.send({k:'ask',purpose:'scout'}),'blue',28)
  else p.btn(x+10,y,side,bh,'战术',moving?undefined:()=>g.navigate('goal'),'blue')
  if(two){
    const same=xOf(first)===xOf(last)
    const order=xOf(first)<=xOf(last)?[first,last]:[last,first]
    const labels=same?['上方金库','下方金库']:['左侧金库','右侧金库']
    order.forEach((tile,i)=>p.btn(x+17+side+i*(mid+7)/2,y,(mid-7)/2,bh,labels[i],()=>g.destination(tile),'honey'))
  }else{
    const primary=r.end?'查看战果':r.trap!==null?'处理机关':onKeep(r)?'夺旗挑战':!r.stars?'选金库':r.stars===1?'去夺旗':'回城门'
    const label=primary==='选金库'?'选金库看路线':primary
    p.btn(x+17+side,y,mid,bh,moving?'行进中':label,moving?undefined:()=>g.go(),'honey',-1,primary)
  }
  p.btn(x+w-side-10,y,side,bh,r.stars?'结算':'撤退',moving?undefined:()=>g.finish(),r.stars?'teal':'navy')
}

export function raidHud(g:App,paintPlate:Plate,zoomHud:(g:App)=>void){
  // A zoomed map extends behind the controls. Do not pass taps on their
  // captions, gaps or disabled buttons through to an obscured tile.
  g.raidControls.length=0
  const plate:Plate=(p,x,y,w,h,r)=>{
    g.raidControls.push({x,y,w,h})
    paintPlate(p,x,y,w,h,r)
  }
  const {p,f,raid:r,replay:rep}=g
  const {T,B,L,R,capsule}=f
  const w=Math.min(R-L-16,590),x=(R+L-w)/2,y=T+capsule+8,cx=x+w/2
  summary(g,plate,x,y,w)
  const options=r&&!rep&&!g.motion&&previewFor(r,g.target)
  const extra=!rep&&f.wide&&f.scale<.85?14:0,by=B-104-extra
  if(options)preview(g,plate,options)
  else plate(p,x,by,w,94+extra,18)
  if(rep){
    const step=presentStep(g)!.to
    if(rep.r.direction==='drill'){
      p.btn(cx-78,by-50,156,40,'防守分析',()=>{
        g.pickedReport=rep.r;g.replay=null;g.resetZoom();g.navigate('reports',false);g.navigate('feedbackForm')
      },'honey',28)
    }
    const len=rep.r.events.length
    p.label(step.note||'继续前进',x+13,by+20,15,cream,'left',true,w-90)
    p.label((rep.idx+1)+' / '+len,x+w-13,by+20,13,'#99e7d8','right')
    p.box(x+14,by+35,w-28,4,2,'#0a2e3e')
    p.box(x+14,by+35,(w-28)*(rep.idx+1)/len,4,2,'#64e1c1')
    const t=(w-42)/4
    const arr:[string,()=>void,Skin][]=[
      ['上一步',()=>{rep.idx=Math.max(0,rep.idx-1);rep.paused=true},'blue'],
      [rep.idx===len-1?'重播':rep.paused?'播放':'暂停',()=>{
        if(rep.idx===len-1){rep.idx=0;rep.paused=false}else rep.paused=!rep.paused
        rep.time=g.t
      },'honey'],
      ['下一步',()=>{rep.idx=Math.min(len-1,rep.idx+1);rep.paused=true},'blue'],
      [rep.speed+' 倍速',()=>{rep.speed=rep.speed===1?2:rep.speed===2?4:1},'teal']
    ]
    arr.forEach(([str,fn,s],i)=>p.btn(x+10+i*(t+7),by+45,t,39,str,fn,s))
  }else if(r&&!options)actions(g,r,x,by,w)
  zoomHud(g)
}

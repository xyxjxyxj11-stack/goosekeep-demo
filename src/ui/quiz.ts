import type {App} from '../app'
import {pieces} from '../core/board'
import {subject,unit} from '../core/questions'
import {Mission} from '../core/model'
import {Action,TouchPanel} from './panel'
import {AnswerPanel,selectionOutline,selectionTime} from './answer-fx'
import {aqua,brown,ink,red,sub} from './paint'
import {trapEffect} from './routePreview'

const titles:Record<Mission,string>={study:'学院练习',review:'错题重练',challenge:'稀有图纸挑战',team:'三人协作',trap:'化解机关',scout:'侦察金库',flag:'夺旗挑战'}
function confirmSkip(g:App){
  const r=g.raid!,purpose=g.me.quiz!.purpose
  const resume=()=>{
    const modal=g.modal!
    modal.scroll=modal.confirmSkip!.scroll
    modal.confirmSkip=undefined;g.live()
  }
  const q=new TouchPanel(g.p,g.f,'放弃本题？',21,resume,415)
  if(purpose==='flag'){
    q.para(r.attempts>r.right?'这将是第二次失误。夺旗挑战结束，保留一星。':
      '少一次夺旗机会，还可答 '+(2-r.attempts)+' 题。',ink,16,true)
  }else if(purpose==='trap'){
    const effect=trapEffect(r)
    q.para('用掉 1 次应变，机关生效。'+effect.effect+'。',ink,16,true)
    if(!effect.remaining)q.para('行动力耗尽，本局将结束。',red,15,true)
  }else q.para('用掉 1 次应变，无法获得补给，本局不能再侦察。',ink,16,true)
  q.footer(['继续答题',resume,'teal'],['确认放弃',()=>g.send({k:'skip'}),'red'])
  return q
}

export function question(g:App){
  const {p,f}=g,{purpose,q:a,piece}=g.me.quiz!
  if(g.raid&&g.modal?.confirmSkip)return confirmSkip(g)
  const skip=()=>{
    if(!g.raid)return g.send({k:'skip'})
    g.modal!.confirmSkip={scroll:g.modal!.scroll};g.live()
  }
  const compact=f.wide&&f.scale<.85
  const q=new TouchPanel(p,f,titles[purpose],21,skip,compact?717:544)
  const u=unit(a.unit),c=subject(u.subject)
  q.head(c.name+' · '+u.name,u.stage+' · '+(g.chosen>=0?'已选 '+('ABCD'[g.chosen]):a.level===2?'进阶题':'短题'))
  const r=g.raid
  if(r&&purpose==='scout'){
    const verify=r.board.indexOf('V')===r.board.lastIndexOf('V')?'':'并验明真假'
    q.para('用 1 次应变 · 答对补 2 点行动力'+verify,aqua,14,true)
  }
  if(r&&purpose==='trap')q.para('答对免除机关 · 失误则'+trapEffect(r).effect,brown,14,true)
  if(r&&purpose==='flag')q.para('已答对 '+r.right+' / 2 题 · 还可答 '+(3-r.attempts)+' 题 · 不耗行动力',aqua,14,true)
  if(purpose==='challenge')q.para(pieces[piece!].name+' · 答对两道进阶题即可解锁。',aqua,14,true)
  q.para(g.translate&&a.zh?a.zh:a.stem,ink,17,true,false,compact?7:14)
  const t=selectionTime(g)
  a.options.forEach((txt,i)=>{
    const lines=p.wrap(txt,q.w-66,15,true)
    const h=Math.max(compact?44:47,lines.length*21+17)
    const yes=g.chosen===i,letter='ABCD'[i]
    q.row(h,(x,y,w)=>{
      p.box(x,y,w,h,12,yes?'#def4ed':'#fffaf0',yes?'#258e82':'#d6b378',yes?2.3:1.5)
      p.disk(x+24,y+h*.5,15,yes?'#23867c':'#efdfbb')
      if(yes)selectionOutline(p,t,x,y,w,h)
      p.label(letter,x+24,y+h*.5,15,yes?'#fff7d4':'#815530')
      lines.forEach((s,k)=>p.label(s,x+49,y+h*.5+(k-(lines.length-1)/2)*21,15,yes?'#154d4d':ink,'left',true,w-62))
      p.tap('选项 '+letter,x,y,w,h,()=>{g.chosen=i})
    },compact?5:8)
  })
  q.footer([r?'放弃本题':'跳过本题',skip,'paper',-1,r?'放弃本题':'稍后再做'],
    [g.translate?'英文原题':'中文翻译',a.zh?()=>{g.translate=!g.translate;g.modal!.scroll=0;g.live()}:undefined,'blue'],
    ['提交答案',g.chosen>=0?()=>g.send({k:'answer',question:a.id,choice:g.chosen}):undefined,'teal'])
  return q
}
export function feedback(g:App){
  const {v,q:asked}=g.verdict!
  const {good,chosen,key,why,quiz,reward}=v
  const q=new AnswerPanel(g,good)
  const u=unit(quiz.unit),r=g.raid
  let next='继续冒险',detail=reward
  if(r){
    const flag=asked.purpose==='flag'
    next=r.end?'查看战果':flag&&r.stars===1?'继续夺旗':r.stars===2&&flag?'回地图选路':'回到地图'
    const event=r.events[r.events.length-1].note
    const progress=flag&&r.stars===1?'已答对 '+r.right+' / 2 题 · 还可答 '+(3-r.attempts)+' 题':
      flag?'夺旗成功 · 回到城门得三星':'行动力 '+r.ap+' 点 · 应变余 '+(2-r.side)+' 次'
    q.para(r.end||progress,r.end||!good?brown:aqua,15,true)
    if(flag&&detail.endsWith(event))detail=detail.slice(0,-event.length).replace(/ · $/,'')
  }
  q.para(subject(u.subject).name+' · '+u.name+'  /  '+u.stage,sub,14)
  q.para(quiz.stem,ink,16,true)
  if(quiz.zh)q.para(quiz.zh,sub,14)
  if(!good)q.answer('你的选择  '+'ABCD'[chosen]+'   '+quiz.options[chosen],false)
  q.answer('正确答案  '+'ABCD'[key]+'   '+quiz.options[key],true)
  q.head('解题思路')
  q.para(why,ink,15)
  if(detail||!r)q.para(detail||'挑战进度已保存',good?aqua:brown,15,true)
  const again=asked.purpose==='study'||asked.purpose==='review'&&!!g.me.wrong.length||
    asked.purpose==='challenge'&&!g.me.unlocked.includes(asked.piece!)||asked.purpose==='team'&&!good&&!!g.view.team
  const action:Action=[r?next:asked.purpose==='team'?'回到小队':asked.purpose==='challenge'?'查看图纸':'返回',()=>g.afterAnswer(),again?'paper':'teal',-1,r?'继续冒险':undefined]
  if(again)q.footer(action,[good?'再来一题':'继续练习',()=>g.afterAnswer(true),'honey'])
  else q.footer(action)
  return q
}

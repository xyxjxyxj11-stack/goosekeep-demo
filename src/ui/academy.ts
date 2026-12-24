import type {App} from '../app'
import {basic,pieces,rares,studyPieces} from '../core/board'
import {courses,subject,unit} from '../core/questions'
import {Mission} from '../core/model'
import {Action,Panel} from './panel'
import {aqua,brown,cream,ink,red,sub} from './paint'
export function pickUnits(g:App){
  g.units=g.me.units.slice()
  g.subject=Math.max(0,courses.findIndex(c=>c.units.some(u=>g.units.includes(u.id))))
  g.navigate('units')
}
function academy(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'皇家学院',21,()=>g.close(),500)
  q.head('爱德思 IAL  ·  AS / A2','已选 '+me.units.length+' 个单元')
  q.row(70,(x,y,w,h)=>{
    p.box(x,y,w,h,14,p.grad(y,h,'#255c72','#123f58'),'#e2af59',1.6)
    const cells=[['累计答对',me.solved+' / '+me.attempted],['连对',String(me.streak)+' 题'],['待复习',String(me.wrong.length)+' 题']]
    cells.forEach(([a,b],i)=>{
      const tx=x+w/6+i*w/3
      p.label(b,tx,y+23,18,'#ffdc78','center',true,w/3-5)
      p.label(a,tx,y+48,13,cream)
      if(i)p.line([x+i*w/3,y+13,x+i*w/3,y+h-13],'#437789',1.5)
    })
  },12)
  q.actions([['调整选科',()=>pickUnits(g),'paper'],['错题本',()=>g.navigate('wrong'),'blue'],['稀有图鉴',()=>g.navigate('library'),'teal']])
  q.head('按单元练习','答对 +24 金币')
  for(const id of me.units){
    const u=unit(id),c=subject(u.subject),score=me.stats[id]
    q.row(51,(x,y,w,h)=>{
      p.box(x,y,w,h,11,'#fffaf0','#dec18b',1.5)
      p.sprite(c.art,x+26,y+25,41)
      p.label(c.name+' · '+u.name,x+52,y+16,15,ink,'left',true,w-121)
      p.label(u.stage+'   '+(score?'答对 '+score[0]+' / '+score[1]:'还没练习'),x+52,y+36,12.5,sub,'left',false,w-126)
      p.label('练习  ›',x+w-12,y+25,14,aqua,'right')
      p.tap('练习'+c.name+u.name,x,y,w,h,()=>{
        g.practiceUnit=id;g.send({k:'ask',purpose:'study',unit:id})
      })
    },6)
  }
  q.para('英文原创题，可看中文翻译和解析。请在「调整选科」中勾选你已学过的单元。攻城和练习共用这份范围。')
  q.footer(['混合练习',()=>{g.practiceUnit='';g.send({k:'ask',purpose:'study'})},'honey',21])
  return q
}
function unitPicker(g:App){
  const {p,f}=g,q=new Panel(p,f,'调整选科',21,()=>g.close(),516)
  const course=courses[g.subject]
  q.para('只勾选已经学过的单元。攻城时，即使对手布置了别科机关，也能用你的选科来解。',sub,14)
  const cats:Action[]=courses.map((c,i)=>[c.name,()=>{g.subject=i;g.modal!.scroll=0},i===g.subject?'honey':'paper'])
  if(q.w<360){q.actions(cats.slice(0,3),41,5);q.actions(cats.slice(3),41)}
  else q.actions(cats,41)
  const current=course.units.map(u=>u.id)
  q.head(course.name+' · 已选 '+current.filter(id=>g.units.includes(id)).length+' 项','合计 '+g.units.length+' 项')
  const toggle=(ids:string[])=>{
    if(ids.every(id=>g.units.includes(id)))g.units=g.units.filter(k=>!ids.includes(k))
    else g.units=Array.from(new Set(g.units.concat(ids)))
  }
  for(const stage of ['AS','A2']){
    const list=course.units.filter(a=>a.stage===stage)
    q.row(31,(x,y,w,h)=>{
      p.label(stage+' 阶段',x+4,y+h*.5,14,brown,'left')
      const ids=list.map(u=>u.id)
      p.label(ids.every(id=>g.units.includes(id))?'取消本组':'全选本组',x+w-4,y+h*.5,14,aqua,'right')
      p.tap(stage+' 本组',x,y,w,h,()=>toggle(ids))
    },4)
    for(const u of list){
      const yes=g.units.includes(u.id)
      q.row(40,(x,y,w,h)=>{
        p.box(x,y,w,h,9,yes?'#e0f5dc':'#fffae9',yes?'#679f77':'#d4b581',1.35)
        p.box(x+12,y+10,20,20,6,yes?'#288770':'#f8eccc',yes?'#1c6c4e':'#c09c60')
        if(yes)p.line([x+17,y+20,x+21,y+24,x+28,y+15],'#fff',2.4)
        p.label(u.name,x+43,y+20,15,yes?'#235747':ink,'left',true,w-65)
        p.tap(course.name+' '+u.name,x,y,w,h,()=>toggle([u.id]))
      },5)
    }
  }
  if(course.id==='math')q.para('M1、S1、D1、M2 和 S2 按自己的实际选修组合勾选。这里的分组只用于安排练习。')
  q.footer(['清空选择',()=>{g.units=[]},'paper'],['保存 '+g.units.length+' 项',g.units.length?()=>g.send({k:'setup',units:g.units},()=>g.close()):undefined,'teal'])
  return q
}
function wrong(g:App){
  const {p,me,f}=g,q=new Panel(p,f,'错题本',21,()=>g.close(),510)
  if(!me.wrong.length){
    q.row(117,(x,y,w,h)=>p.sprite(31,x+w/2,y+h/2,110))
    q.para('暂时没有错题。答错的知识点会留在这里，下次做对就能移出。',sub,15,false,true)
  }else{
    q.para('同一知识点可换数字重练。答对即可移出错题本，并领取 14 金币。')
    me.wrong.forEach((item,i)=>{
      const u=unit(item.unit),course=subject(u.subject)
      q.card(course.art,course.name+' · '+u.name,item.stem,()=>g.send({k:'ask',purpose:'review',index:i}),'错 '+item.count+' 次 ›','red',66,'重练错题 '+(i+1))
    })
  }
  q.footer(['返回学院',()=>g.close(),'blue'],['重练第一题',me.wrong.length?()=>g.send({k:'ask',purpose:'review',index:0}):undefined,'honey'])
  return q
}
const titles:Record<Mission,string>={study:'学院练习',review:'错题重练',challenge:'稀有图纸挑战',team:'三人协作',trap:'化解机关',scout:'侦察金库',flag:'夺旗挑战'}
function question(g:App){
  const {p,f}=g,{purpose,q:a,piece}=g.me.quiz!
  const q=new Panel(p,f,titles[purpose],21,()=>g.send({k:'skip'}),544)
  const u=unit(a.unit),c=subject(u.subject)
  q.head(c.name+' · '+u.name,u.stage+' · '+(a.level===2?'进阶题':'短题'))
  if(purpose==='scout')q.para('答对能辨别真假金库，并补充 2 点行动力。',aqua,14,true)
  if(purpose==='flag')q.para('夺旗进度 '+g.raid!.right+'/2，剩余 '+(3-g.raid!.attempts)+' 次机会。',aqua,14,true)
  if(purpose==='challenge')q.para(pieces[piece!].name+' · 答对两道进阶题即可解锁。',aqua,14,true)
  q.para(g.translate&&a.zh?a.zh:a.stem,ink,17,true,false,14)
  a.options.forEach((txt,i)=>{
    const lines=p.wrap(txt,q.w-66,15,true)
    const h=Math.max(47,lines.length*21+17)
    const yes=g.chosen===i,letter='ABCD'[i]
    q.row(h,(x,y,w)=>{
      p.box(x,y,w,h,12,yes?'#def4ed':'#fffaf0',yes?'#258e82':'#d6b378',yes?2.3:1.5)
      p.disk(x+24,y+h*.5,15,yes?'#23867c':'#efdfbb')
      p.label(letter,x+24,y+h*.5,15,yes?'#fff7d4':'#815530')
      lines.forEach((s,k)=>p.label(s,x+49,y+h*.5+(k-(lines.length-1)/2)*21,15,yes?'#154d4d':ink,'left',true,w-62))
      p.tap('选项 '+letter,x,y,w,h,()=>{g.chosen=i})
    },8)
  })
  if(g.raid)q.para('跳过会用掉这次机会，已获得的星级不受影响。',sub,13)
  q.footer([g.raid?'放弃本题':'稍后再做',()=>g.send({k:'skip'}),'paper'],
    [g.translate?'英文原题':'中文翻译',a.zh?()=>{g.translate=!g.translate;g.modal!.scroll=0;g.live()}:undefined,'blue'],
    ['提交答案',g.chosen>=0?()=>g.send({k:'answer',question:a.id,choice:g.chosen}):undefined,'teal'])
  return q
}
function feedback(g:App){
  const {p,f}=g,{v,q:asked}=g.verdict!
  const {good,chosen,key,why,quiz,reward}=v
  const q=new Panel(p,f,good?'答对了！':'再看一步',good?27:31,()=>g.afterAnswer(),540)
  const u=unit(quiz.unit)
  q.para(subject(u.subject).name+' · '+u.name+'  /  '+u.stage,sub,14)
  q.para(quiz.stem,ink,16,true)
  if(quiz.zh)q.para(quiz.zh,sub,14)
  if(!good)q.para('你的选择  '+'ABCD'[chosen]+'   '+quiz.options[chosen],red,15,true)
  q.para('正确答案  '+'ABCD'[key]+'   '+quiz.options[key],aqua,16,true)
  q.head('解题思路')
  q.para(why,ink,15)
  q.para(reward||'挑战进度已保存',good?aqua:brown,15,true)
  const again=asked.purpose==='study'||asked.purpose==='review'&&!!g.me.wrong.length||
    asked.purpose==='challenge'&&!g.me.unlocked.includes(asked.piece!)||asked.purpose==='team'&&!good&&!!g.view.team
  const action:Action=[g.raid?'继续冒险':asked.purpose==='team'?'回到小队':asked.purpose==='challenge'?'查看图纸':'返回',()=>g.afterAnswer(),again?'paper':'teal']
  if(again)q.footer(action,[good?'再来一题':'继续练习',()=>g.afterAnswer(true),'honey'])
  else q.footer(action)
  return q
}
export function unlockReason(t:string){
  const item=pieces[t]
  if(item.medals)return '带回 '+item.medals+' 枚人机群岛校徽'
  if(item.study)return '任意科答对 '+item.study+' 题'
  if(t==='Q')return '攻破一位玩家的城堡'
  if(t==='R')return '完成三人接力'
  if(t==='D')return '完成三人分工'
  if(!item.rare)return '通用'
  return subject(item.rare).name+'进阶题或组队'
}
export function choosePiece(g:App,t:string){g.piece=t;g.navigate('piece')}
function library(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'建筑图鉴',29,()=>g.close(),504)
  q.para('每座城堡最多放 3 座稀有建筑。点开图纸，查看效果和获取方式。')
  q.head('学科稀有建筑',rares.filter(x=>me.unlocked.includes(x)).length+' / '+rares.length+' 已获得')
  for(const t of [...rares,'B','J','A','U']){
    if(t==='D')q.head('同学限定')
    if(t==='B')q.head('通用学习奖励')
    if(t==='A')q.head('群岛纪念品')
    const piece=pieces[t],owned=me.unlocked.includes(t)
    const progress=piece.medals?Math.min(me.medals.length,piece.medals)+'/'+piece.medals:piece.study?Math.min(me.solved,piece.study)+'/'+piece.study:
      studyPieces.includes(t)?(me.progress[t]||0)+'/2':'未获得'
    q.card(piece.art,piece.name,owned?piece.help:unlockReason(t),()=>choosePiece(g,t),owned?'已拥有 ›':progress+' ›',owned?'teal':'honey')
  }
  q.footer(['返回',()=>g.close(),'paper'],['前往建造',()=>g.beginEdit(),'blue',20])
  return q
}
function pieceDetail(g:App){
  const {p,f,me,piece:t}=g,piece=pieces[t],owned=me.unlocked.includes(t)
  const q=new Panel(p,f,piece.name,piece.art,()=>g.close(),480)
  q.row(122,(x,y,w,h)=>p.sprite(piece.art,x+w/2,y+h/2,120))
  q.para(piece.help,ink,15,true,true)
  q.head('解锁条件',owned?'已获得':'造价 '+piece.price+' 金币')
  q.para(unlockReason(t))
  if(owned)q.footer(['返回图鉴',()=>g.close(),'paper'],['去放置',()=>g.beginEdit(t),'teal',20])
  else if(piece.study)q.footer(['去学院练习',()=>g.navigate('study'),'honey',21])
  else if(piece.medals)q.footer(['去人机群岛',()=>g.navigate('raidList'),'honey',23])
  else if(['R','D','Q'].includes(t)){
    q.footer([t==='Q'?'寻找对手':'三人小队',()=>g.navigate(t==='Q'?'opponents':'team'),'honey',t==='Q'?23:22])
  }else{
    const c=subject(piece.rare!),chosen=c.units.filter(u=>me.units.includes(u.id))
    q.para('进度 '+(me.progress[t]||0)+' / 2。答错不会扣进度。挑战范围为'+
      (chosen.length?chosen.map(u=>u.name.split(' ')[0]).join('、'):'未选该科时默认的 '+c.units[0].name)+'。',sub,14)
    q.para('也可在三人副本中选这张图纸，让第 3 位成员完成对应学科的进阶题。',aqua,14)
    q.footer(['找队友',()=>{g.bonus=t;g.navigate('team')},'blue',22],['挑战进阶题',()=>g.send({k:'ask',purpose:'challenge',piece:t}),'honey',21])
  }
  return q
}
function tools(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'建筑工坊',20,()=>g.close(),536)
  q.head('通用建筑','金币 '+me.gold)
  q.para('点选下方建筑后，在空格或石板路上放置。拆除会原价返还。')
  for(const t of [...basic,...rares]){
    if(t==='M')q.head('稀有建筑','每城限 3 座')
    const obj=pieces[t],available=!(obj.rare||obj.study||obj.medals)||me.unlocked.includes(t)
    q.card(obj.art,obj.name,available?obj.help:unlockReason(t),available?()=>{g.selectTool(t);g.close()}:undefined,
      available?obj.price+' 金币':'未解锁',available?'teal':'quiet',60,'建造'+obj.name)
  }
  q.footer(['返回地图',()=>g.close(),'teal'])
  return q
}
export const acad={study:academy,units:unitPicker,quiz:question,feedback,wrong,library,piece:pieceDetail,tools}

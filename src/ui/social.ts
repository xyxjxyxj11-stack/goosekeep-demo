import type {App} from '../app'
import {pieces} from '../core/board'
import {Mode,teamInfo,username} from '../core/model'
import {courses} from '../core/questions'
import {aqua,brown,cream,ink,navy} from './paint'
import {Action,TouchPanel} from './panel'
function team(g:App){
  const {p,f,me,view}=g,t=view.team,local=g.client.mode==='offline'
  const q=new TouchPanel(p,f,t?teamInfo[t.mode].title:'三人小队',22,()=>g.close(),516)
  const identity:Action=['切换城主',()=>g.navigate('profiles'),'paper']
  if(!t){
    if(g.friends)q.actions([['好友联机',()=>g.friends!.show(),'teal',22]])
    const last=me.lastTeam
    if(last){
      const done=teamInfo[last.mode]
      q.card(pieces[done.reward].art,'协作成功 · 每人 +'+(60+last.boost)+' 金币',
        '已解锁「'+pieces[done.reward].name+'」'+(last.bonus?'和「'+pieces[last.bonus].name+'」':'')+'，三人都能使用。',()=>g.send({k:'closeTeam'}),'收起','teal')
    }
    q.head('创建副本','无需同时在线')
    for(const mode of ['split','relay'] as Mode[]){
      const m=teamInfo[mode]
      q.card(pieces[m.reward].art,m.title+' · '+m.name,m.desc+'奖励「'+pieces[m.reward].name+'」。',
        ()=>{g.pickedTeam=mode;g.navigate('teamNew')},'创建 ›','honey',72,'创建'+m.title)
    }
    q.para(local?'本机模式可创建三位不同城主，切换存档轮流完成任务。':'邀请同一教室的两位同学扫码入队，进度自动保留。',navy,14,true)
    if(local&&view.availableTeams.length){
      q.head('本机可加入的小队')
      for(const a of view.availableTeams){
        q.card(22,teamInfo[a.mode].title+' · '+a.code,
          a.members.filter(Boolean).length+' / 3 人'+(a.bonus?' · 额外图纸 '+pieces[a.bonus].name:''),
          ()=>g.send({k:'joinTeam',code:a.code},()=>{g.modal!.scroll=0}),'加入 ›','teal',61,'加入 '+a.code)
      }
    }
    q.footer(local?identity:['刷新',()=>g.send({k:'sync'}),'paper'],
     ['输入队伍码',()=>{g.purpose='join';g.digits='';g.navigate('pad')},'blue',22])
    return q
  }
  const info=teamInfo[t.mode],i=t.members.findIndex(m=>m?.id===me.id)
  const wait=t.mode==='relay'&&i>0&&!t.done[i-1]
  const myDone=t.done[i]
  q.row(66,(x,y,w,h)=>{
    p.box(x,y,w,h,14,p.grad(y,h,'#326578','#1a4056'),'#d5a857',1.5)
    p.label('队伍码',x+15,y+18,13,'#ffe4a3','left')
    p.label(t.code.split('').join(' '),x+15,y+43,22,cream,'left',true,w-120)
    const share=g.client.invite&&t.members.includes(null)
    if(share)p.btn(x+w-104,y+12,92,41,'邀请同学',()=>g.client.invite!(t.code),'teal')
    else p.btn(x+w-91,y+12,79,41,'刷新',()=>g.send({k:'sync'}),'teal')
  })
  q.head(info.name,t.done.filter(Boolean).length+' / 3 完成')
  if(t.mode==='relay')q.para(t.route?(t.route==='short'?'近路 · 第二棒要答进阶题，通关每人 95 金币。':'绕路 · 第二棒答普通题，通关每人 75 金币。'):'第一棒选路线，第二棒解决通行问题，第三棒搬运宝藏。',aqua,14,true)
  for(let j=0;j<3;j++){
    const m=t.members[j],mine=i===j,locked=t.mode==='relay'&&j>0&&!t.done[j-1]
    const state=t.done[j]?'已完成':!m?'待加入':locked?'等待交棒':mine?'轮到你':'进行中'
    const canReplace=m&&!mine&&!t.done[j]
    const bonus=j===2&&t.bonus?' · '+pieces[t.bonus].name+'进阶题':''
    q.card(m?.icon??22,(j+1)+'  '+info.jobs[j]+(mine?' · 我':''),
      (m?username(m):'等待队友')+bonus+(canReplace?'  ·  可查看替补条件':''),
      canReplace?()=>{g.infoTile=j;g.navigate('teamLeave')}:undefined,state,t.done[j]?'teal':mine?'honey':'quiet',58,'队友 '+(j+1))
  }
  if(t.mode==='relay'&&i===0&&!myDone){
    q.head('选择你带队的路线')
    q.actions([['近路 · 高难高奖',()=>{g.teamRoute='short'},g.teamRoute==='short'?'honey':'paper'],
      ['绕路 · 稳妥',()=>{g.teamRoute='long'},g.teamRoute==='long'?'honey':'paper']])
    q.para('走近路第二棒需答进阶题，每人得 95 金币。绕路第二棒答普通题，每人得 75 金币。')
  }
  q.para('通关奖励「'+pieces[info.reward].name+'」'+(t.bonus?'和「'+pieces[t.bonus].name+'」':'')+'，三人各拿一份。',brown,14,true)
  if(local)q.actions([identity],37)
  q.actions([['离开小队',()=>{g.infoTile=-1;g.navigate('teamLeave')},'paper']],37)
  const noRoute=t.mode==='relay'&&i===0&&!g.teamRoute
  q.footer([myDone?'本棒已完成':wait?'等待交棒':noRoute?'请先选路线':'开始我的任务',myDone||wait||noRoute?undefined:
    ()=>g.send({k:'ask',purpose:'team',route:g.teamRoute}),'honey',21])
  return q
}
function teamNew(g:App){
  const m=teamInfo[g.pickedTeam]
  const q=new TouchPanel(g.p,g.f,m.title,22,()=>g.close(),500)
  q.card(pieces[m.reward].art,m.name,m.desc+'每人都能获得「'+pieces[m.reward].name+'」和 50 经验。')
  q.head('额外学科图纸','可不选')
  q.para('选中后，第 3 位入队的同学要答一道指定学科的进阶题。完成时全队都能解锁这张图纸。')
  const options=[['','不加图纸'],...courses.map(c=>[c.relic,c.name+' · '+pieces[c.relic].name])]
  for(const [t,title] of options)q.actions([[title,()=>{g.bonus=t},g.bonus===t?'honey':'paper',t?pieces[t].art:22]],40,6)
  q.footer(['创建队伍',()=>{g.teamRoute='';g.send({k:'createTeam',mode:g.pickedTeam,bonus:g.bonus},()=>g.navigate('team',false))},'teal',22])
  return q
}
function teamLeave(g:App){
  const other=g.infoTile>=0
  const q=new TouchPanel(g.p,g.f,other?'队员替补':'离开小队',22,()=>g.close(),460)
  const t=g.view.team
  if(!t){q.para('队伍状态已变化，返回查看最新进度。');return q}
  const mine=t.members.findIndex(m=>m?.id===g.me.id)
  const person=t.members[g.infoTile]
  if(other){
    if(!person){q.para('这位队员已经离队。');return q}
    q.para(person.name+' 可以主动让位。若这位队友还没有完成任务，并已离线至少 7 天，也能腾出位置。已完成的贡献不会被替换。',ink,15,true)
    q.footer(['返回',()=>g.close(),'paper'],['尝试替补',()=>g.send({k:'replace',seat:g.infoTile},()=>g.close()),'red'])
  }else{
    q.para(t.done[mine]?'你完成的任务会保留，其他队员仍能继续，通关时你也会收到奖励。离队后可以参加新队伍。':
      '你的空位可以由另一位同学接手。离开不会影响队友已经完成的任务。',ink,15,true)
    q.footer(['留在小队',()=>g.close(),'teal'],['确认离开',()=>g.send({k:'leaveTeam'},()=>g.navigate('team',false)),'red'])
  }
  return q
}
function pad(g:App){
  const {p,f}=g,join=g.purpose==='join'
  const q=new TouchPanel(p,f,join?'输入队伍码':'输入城主编号',join?22:28,()=>g.close(),390)
  q.row(58,(x,y,w,h)=>{
    p.box(x,y,w,h,12,'#f1dfb7','#c69b61',1.6)
    p.label(g.digits.padEnd(6,'–').split('').join('  '),x+w*.5,y+h*.5,25,navy)
  })
  const input=(s:string)=>{if(g.digits.length<6)g.digits+=s}
  for(let j=0;j<3;j++)q.actions([1,2,3].map(n=>[String(n+3*j),()=>input(String(n+3*j)),'paper']),45,7)
  q.actions([['清空',()=>{g.digits=''},'paper'],['0',()=>input('0'),'paper'],['退格',()=>{g.digits=g.digits.slice(0,-1)},'paper']],45)
  const submit=()=>{
    if(join)g.send({k:'joinTeam',code:g.digits},()=>{g.teamRoute='';g.navigate('team',false)})
    else g.send({k:'lookup',target:g.digits},()=>{g.query=g.digits;g.close()})
  }
  q.footer([join?'加入小队':'查找城主',g.digits.length===6?submit:undefined,'teal'])
  return q
}
export const social={team,teamNew,teamLeave,pad,friends:(g:App)=>g.friends!.draw()}

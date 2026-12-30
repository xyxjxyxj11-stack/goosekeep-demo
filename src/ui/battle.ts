import type {App} from '../app'
import {pieces} from '../core/board'
import {trapEffect} from './routePreview'
import {activePrank,ruleLabels,username} from '../core/model'
import {pranks,prankHelp} from '../core/raid'
import {Action,TouchPanel} from './panel'
import {raidList,camp,prank,result} from './expedition'
import {aqua,brown,ink,navy,red,sub} from './paint'
function opponents(g:App){
  const {p,f,me,view}=g,q=new TouchPanel(p,f,'玩家攻城',23,()=>g.close(),524)
  if(!me.open){
    q.card(1,'城堡正在保护中','未开放的城堡不会被其他城主攻打。双方都主动开启后才能异步攻防。')
    q.para('被攻破时，系统每次最多收回当日初始金币的 2%，每天合计不超过 5%。进攻奖励由系统另发。',brown,15,true)
    q.para('恶作剧每天最多中一次，持续 6 小时。可在设置中关闭。其他城主会看到你的游戏昵称、编号和城堡布局。')
    q.footer(['先不开放',()=>g.close(),'paper'],['同意并开放',()=>g.send({k:'protect',open:true,allowPrank:me.allowPrank}),'teal'])
    return q
  }
  q.head('城主编号  '+me.id,g.client.mode==='server'?'本地联机':'本机演练')
  q.actions([['按编号找人',()=>{g.purpose='search';g.digits='';g.navigate('pad')},'blue',28],
    [g.query?'全部玩家':'刷新列表',()=>g.send({k:'sync'}),'paper']])
  if(g.client.mode==='offline')q.para('这里显示本机的其他城主。去「切换城主」新建存档，分别开启攻防，即可轮流试玩。')
  else q.para('优先显示等级相近的城主。好友不必在线，进攻以出发时的地图为准。')
  if(!view.roster.length){
    q.card(1,'暂时没有开放的对手','邀请同学在同一测试服开启攻防，或先去人机群岛练练手。')
  }
  view.roster.forEach(o=>{
    q.card(o.icon,username(o)+'  Lv.'+o.level,'编号 '+o.id+'  ·  布局 v'+o.version+(o.stars?'  ·  最佳 '+o.stars+' 星':''),
      ()=>{g.pickedTarget=o.id;g.navigate('defender')},o.available?'出征 ›':'练习 ›',o.available?'red':'quiet',65,'选择城主 '+o.id)
  })
  q.para('对同一城主，每天只给第一次胜利发奖，后续练习不会再扣守方金币。')
  q.footer([g.client.mode==='offline'?'切换城主':'攻防设置',()=>g.navigate(g.client.mode==='offline'?'profiles':'privacy'),'paper'],
    ['人机群岛',()=>g.navigate('raidList',false),'blue'])
  return q
}
function defender(g:App){
  const o=g.view.roster.find(a=>a.id===g.pickedTarget)
  const q=new TouchPanel(g.p,g.f,'挑战城主',23,()=>g.close(),450)
  if(!o){q.para('该城主当前无法挑战，回到列表刷新看看。');return q}
  q.card(o.icon,o.name,'编号 '+o.id+'  ·  Lv.'+o.level+'  ·  布局 v'+o.version)
  q.para(o.available?'成功开库能取得「监考鹅」图纸。得星后可以选择恶作剧，也可以低调离开。':'今天已对他结算过奖励。本次仅供练习，不扣对方金币。',ink,15,true)
  q.footer(['屏蔽',()=>g.send({k:'block',yes:true,target:o.id},()=>g.close()),'paper'],['开始攻城',()=>g.send({k:'start',target:o.id}),'red',23])
  return q
}
function trap(g:App){
  const {p,f}=g,r=g.raid!,item=pieces[r.board[r.trap!]]
  const q=new TouchPanel(p,f,item.name,item.art,()=>g.close(),460)
  const {effect,remaining,charge}=trapEffect(r)
  q.head('行动力 '+r.ap+' 点','还可应变 '+(2-r.side)+' 次')
  const result=!remaining?'行动力耗尽，本局结束':charge?'剩 '+remaining+' 点行动力':'保留应变机会'
  q.card(item.art,'直接通过',effect+' · '+result,undefined,'不耗应变','quiet')
  q.card(21,'答题化解','答对免除影响。答错或放弃会触发机关。',undefined,'用 1 次应变','teal')
  const direct=charge?'通过 −'+charge+' 点':'直接通过'
  q.footer([direct,()=>g.send({k:'pass'}),'paper',-1,'直接通过'],['答题化解',()=>g.send({k:'ask',purpose:'trap'}),'teal',21])
  return q
}
function flag(g:App){
  const {p,f}=g,r=g.raid!
  const q=new TouchPanel(p,f,'夺取校旗',23,()=>{g.close();g.cancelRoute()},448)
  const needed=2-r.right,remaining=3-r.attempts
  q.row(77,(x,y,w)=>{
    p.box(x,y,w,77,13,p.grad(y,77,'#285a75','#12384f'),'#d8aa5e',1.4)
    p.sprite(23,x+40,y+38,62)
    p.label((r.right?'再':'')+'答对 '+needed+' 题得两星',x+80,y+24,18,'#fff2c1','left',true,w-89)
    p.label('已答对 '+r.right+' / 2 题 · 还有 '+remaining+' 次机会',x+80,y+52,14,'#aaefdc','left',true,w-89)
  },13)
  q.para('答题不耗行动力。失败保留一星，夺旗后回城可拿三星。',ink,15)
  q.footer(['一星结算',()=>g.finish(),'paper'],[r.attempts?'继续答题':'开始答题',()=>g.send({k:'ask',purpose:'flag'}),'honey',21,'开始答题'])
  return q
}
function withdraw(g:App){
  const q=new TouchPanel(g.p,g.f,'现在撤退？',30,()=>g.close(),430)
  q.para('还没有开启真金库。现在结束不发金币，也不影响城堡已有资源。',ink,16,true)
  q.footer(['继续探索',()=>g.close(),'teal'],['确认撤退',()=>g.send({k:'finish',prank:0}),'red'])
  return q
}
function goal(g:App){
  const r=g.raid!,q=new TouchPanel(g.p,g.f,'当前战术',28,()=>g.close(),485)
  q.head('行动力 '+r.ap+' 点','应变余 '+(2-r.side)+' 次')
  if(r.medalTile!==undefined)q.para(r.carrying?'已拿到校徽。夺旗后回到南岸城门，即可永久收藏。':'一星后可额外绕到校徽所在格。必须带着校徽三星撤离才能永久收藏。',aqua,14,true)
  q.para('通常每格 1 点。点空格可分段选路。实线走到下一站，虚线是后续路线，机关效果另计。')
  q.para('侦察和化解机关共用 2 次应变。用完后遇到机关会直接生效。')
  if(r.slow)q.para('重力翻倍 · 接下来 '+r.slow+' 步每步额外消耗 1 点。',red,14,true)
  if(r.duck)q.para('小黄鸭 · 接下来 '+r.duck+' 步每步额外消耗 1 点。',red,14,true)
  if(r.inflation)q.para('通胀市集 · 下一座收费站多收 3 点。',red,14,true)
  q.head('本局行动')
  for(const s of r.events.filter(e=>e.kind!=='move').reverse().slice(0,10))q.para('余 '+s.ap+' 点  ·  '+s.note,ink,14,false,false,6)
  q.footer(['继续探索',()=>g.close(),'teal'],['规则',()=>g.navigate('help'),'paper'])
  return q
}
function stamp(ms:number){
  const d=new Date(ms+28800000),str=d.toISOString()
  return str.slice(5,10)+' '+str.slice(11,16)
}
function reports(g:App){
  const {p,f,me}=g,q=new TouchPanel(p,f,'战报与来信',19,()=>g.close(),535)
  if(me.notices.length){
    q.head('城堡来信',me.notices.length+' 封')
    for(const msg of me.notices.slice(0,4))q.para('• '+msg,navy,14,true,false,5)
    q.actions([['标为已读',()=>g.send({k:'read'}),'paper']],35)
  }
  q.head('最近 20 局','点击查看详情')
  if(!me.reports.length)q.card(19,'还没有战报','去人机群岛试试，或让电脑来进攻你的城堡，看看哪条路最容易被突破。')
  for(const a of me.reports){
    const title=(a.direction==='in'?'防守':a.direction==='out'?'出征':'试防')+' · '+a.target.name
    q.card(a.target.icon,title,stamp(a.time)+'  ·  地图 v'+a.version+'  ·  '+(a.delta>0?'+':'')+a.delta+' 金币',
      ()=>{g.pickedReport=a;g.navigate('feedbackForm')},'★ '+a.stars+' / 3 ›',a.direction==='in'?'red':'teal',62,'战报 '+a.id)
  }
  q.footer(['刷新',()=>g.send({k:'sync'}),'paper'],['人机试防',()=>g.send({k:'drill'}),'teal',28])
  return q
}
function reportDetail(g:App){
  const {p,f,me}=g,r=g.pickedReport!,who=r.target
  const q=new TouchPanel(p,f,'战报详情',19,()=>g.close(),464)
  const inbound=r.direction==='in',human=/^\d{6}$/.test(who.id)
  q.card(who.icon,who.name,stamp(r.time)+'  ·  地图 v'+r.version+'  ·  攻方 '+r.stars+' 星')
  q.para(r.note,ink,16,true)
  if(r.advice){
    q.card(28,'本局突破路线',r.advice)
    if(r.version!==me.version)q.para('战报对应旧布局，建议重新试防。')
    q.actions([['调整城防',()=>{
      const s=r.version===me.version?r.suggestion:undefined
      g.beginEdit(s?.piece||'#')
      if(s)g.editor!.recommend=s.tile
    },'teal',20],['再试一次',()=>g.send({k:'drill'}),'blue',28]])
  }
  q.para('本次金币变化 '+(r.delta>0?'+':'')+r.delta+(r.prank?' · '+pranks[r.prank]:''),brown,15,true)
  if(inbound&&activePrank(me,g.t)&&me.prank?.from===who.id)q.para('向这位城主复仇成功，可提前解除当前恶作剧。',aqua,15,true)
  if(human){
    const yes=me.blocked.includes(who.id)
    q.head('互动管理')
    q.actions([[yes?'解除屏蔽':'屏蔽对方',()=>g.send({k:'block',target:who.id,yes:!yes}),'paper']])
    q.para('测试版反馈只保存在本机或测试服务。点选下方原因会留存这份战报并屏蔽对方。',sub,13)
    for(let i=0;i<4;i+=2)q.actions(ruleLabels.slice(i,i+2).map(reason=>[reason,()=>g.send({k:'report',target:who.id,reason,reportId:r.id},()=>g.close()),'paper']),36)
  }
  const again:Action=[inbound?'发起复仇':'再战一次',()=>g.send({k:'start',target:who.id}),'red',23]
  const play:Action=['回放',()=>g.send({k:'replay',id:r.id}),'blue',28]
  if(who.id==='practice')q.footer(play)
  else q.footer(play,again)
  return q
}
function prankView(g:App){
  const {p,f,me}=g,id=activePrank(me,g.t),a=me.prank
  const q=new TouchPanel(p,f,'城堡恶作剧',18,()=>g.close(),449)
  if(!a||!id){q.para('城堡已恢复正常。');return q}
  q.card([0,18,13,23][id],pranks[id],prankHelp[id]+'。到 '+stamp(a.time+6*3600000)+' 自动恢复。')
  q.para('复仇成功可提前解除，也可以直接恢复外观。恶作剧不会影响建筑属性。')
  q.footer(['恢复外观',()=>g.send({k:'clearPrank'},()=>g.close()),'paper'],
    ['发起复仇',()=>g.send({k:'start',target:a.from}),'red',23])
  return q
}
export const battle={raidList,opponents,defender,trap,flag,camp,withdraw,goal,prank,result,reports,feedbackForm:reportDetail,prankView}

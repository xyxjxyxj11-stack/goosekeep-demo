import type {App} from '../app'
import {forts,MAX_AP,pieces} from '../core/board'
import {activePrank,ruleLabels,username} from '../core/model'
import {pranks,prankHelp} from '../core/raid'
import {Action,Panel} from './panel'
import {pickUnits} from './academy'
import {aqua,brown,ink,navy,red,sub} from './paint'
function raidList(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'选择出征目标',23,()=>g.close(),520)
  q.actions([['玩家攻城',()=>{g.query='';g.navigate('opponents');g.send({k:'sync'},undefined,true)},'red',23],
    ['人机试防',()=>g.send({k:'drill'}),'blue',28]],45)
  if(!me.wins&&g.hint)q.para('推荐先去早八面包镇。拿到金库就能得金币，再答题夺旗，回家建城。',aqua,14,true)
  q.head('人机群岛 · 校徽 '+me.medals.length+'/5','每局 '+MAX_AP+' 点行动力')
  forts.forEach((dest,i)=>{
    const stars=me.best[dest.id]||0
    q.card(me.medals.includes(dest.id)?46:dest.icon,(i+1)+'  '+dest.name,dest.desc,()=>g.send({k:'start',target:dest.id}),
      stars?'★ '+stars+' / 3':'挑战 ›',stars?'teal':'honey',72,'出征'+dest.name)
  })
  q.para('开真金库即获胜，夺旗和撤离是额外挑战。首次获胜多得 24 金币。',sub,14)
  q.para('金库开启后可顺路取校徽。带着校徽三星撤离，每岛首次再得 30 金币。',aqua,14,true)
  q.footer(['攻城选科',()=>pickUnits(g),'paper'],['查看战报',()=>g.navigate('reports'),'blue',19])
  return q
}
function opponents(g:App){
  const {p,f,me,view}=g,q=new Panel(p,f,'玩家攻城',23,()=>g.close(),524)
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
  const q=new Panel(g.p,g.f,'挑战城主',23,()=>g.close(),450)
  if(!o){q.para('该城主当前无法挑战，回到列表刷新看看。');return q}
  q.card(o.icon,o.name,'编号 '+o.id+'  ·  Lv.'+o.level+'  ·  布局 v'+o.version)
  q.para(o.available?'成功开库能取得「监考鹅」图纸。得星后可以选择恶作剧，也可以低调离开。':'今天已对他结算过奖励。本次仅供练习，不扣对方金币。',ink,15,true)
  q.footer(['屏蔽',()=>g.send({k:'block',yes:true,target:o.id},()=>g.close()),'paper'],['开始攻城',()=>g.send({k:'start',target:o.id}),'red',23])
  return q
}
function trap(g:App){
  const {p,f}=g,r=g.raid!,t=r.board[r.trap!],item=pieces[t]
  const q=new Panel(p,f,'遇到机关',item.art,()=>g.close(),460)
  q.card(item.art,item.name,item.help)
  if(t==='T'&&r.inflation)q.para('市集涨价中！直接通过共需多付 5 点行动力。',red,15,true)
  q.para('剩余 '+r.ap+' 点行动力 · 本局还能用 '+(2-r.side)+' 次侦察或答题化解。',navy,15,true)
  q.para('选择答题，答对免除影响，答错则承受机关效果。')
  q.footer(['直接通过',()=>g.send({k:'pass'}),'paper'],['答题化解',()=>g.send({k:'ask',purpose:'trap'}),'teal',21])
  return q
}
function flag(g:App){
  const {p,f}=g,r=g.raid!
  const q=new Panel(p,f,'夺取校旗',23,()=>{g.close();g.target=-1},448)
  q.row(102,(x,y,w,h)=>p.sprite(23,x+w/2,y+h/2,93))
  q.para('三次机会内答对两题，就能保住两星。',ink,17,true,true)
  q.para('已答对 '+r.right+' / 2  ·  剩余 '+(3-r.attempts)+' 次机会',aqua,16,true,true)
  q.para('答题不消耗行动力。失败也能带走一星奖励。夺旗后用剩余的 '+r.ap+' 点行动力返回南岸城门，就能拿到三星。')
  q.footer(['一星结算',()=>g.finish(),'paper'],['开始答题',()=>g.send({k:'ask',purpose:'flag'}),'honey',21])
  return q
}
function camp(g:App){
  const {p,f}=g,r=g.raid!
  const q=new Panel(p,f,r.stars?'战果已保留':'冒险结束',r.stars?27:30,()=>g.close(),448)
  q.row(76,(x,y,w,h)=>p.stars(x+w/2,y+h/2,57,r.stars))
  q.para(r.end||'战果已记录',ink,17,true,true)
  q.para(r.stars?'选择结算后，本次路线会保存到战报。':'先拿金库，再做额外挑战。下次试试侦察，答对多 2 点行动力。',sub,15)
  q.footer([r.stars?'领取奖励':'返回主城',()=>r.stars?g.finish():g.send({k:'finish',prank:0}),'honey',29])
  return q
}
function withdraw(g:App){
  const q=new Panel(g.p,g.f,'现在撤退？',30,()=>g.close(),430)
  q.para('还没有开启真金库。现在结束不发金币，也不影响城堡已有资源。',ink,16,true)
  q.footer(['继续探索',()=>g.close(),'teal'],['确认撤退',()=>g.send({k:'finish',prank:0}),'red'])
  return q
}
function goal(g:App){
  const r=g.raid!,q=new Panel(g.p,g.f,'当前战术',28,()=>g.close(),485)
  q.head('行动力 '+r.ap+' / '+MAX_AP,'应变余 '+(2-r.side)+' 次')
  if(r.medalTile!==undefined)q.para(r.carrying?'已拿到校徽。夺旗后回到南岸城门，即可永久收藏。':'一星后可额外绕到校徽所在格。必须带着校徽三星撤离才能永久收藏。',aqua,14,true)
  q.para('每走一格消耗 1 点。点路径中的空格可以主动绕路。选择「直接通过」保留化解次数。')
  if(r.slow)q.para('重力翻倍 · 接下来 '+r.slow+' 步每步额外消耗 1 点。',red,14,true)
  if(r.duck)q.para('小黄鸭 · 接下来 '+r.duck+' 步每步额外消耗 1 点。',red,14,true)
  if(r.inflation)q.para('通胀市集 · 下一座收费站多收 3 点。',red,14,true)
  q.head('本局行动')
  for(const s of r.events.filter(e=>e.kind!=='move').reverse().slice(0,10))q.para(s.ap+' 点  ·  '+s.note,ink,14,false,false,6)
  q.footer(['继续探索',()=>g.close(),'teal'],['规则',()=>g.navigate('help'),'paper'])
  return q
}
function prank(g:App){
  const {p,f}=g,r=g.raid!
  const q=new Panel(p,f,r.stars+' 星结算',29,()=>g.close(),466)
  if(!r.end&&r.stars<3)q.para('现在收手会结束冒险。你也可以返回，试着再拿一星。',brown,14,true)
  q.head('留个小惊喜？',r.name)
  const art=[29,18,13,23]
  pranks.forEach((title,i)=>{
    q.card(art[i],title,prankHelp[i],()=>{g.praline=i},i===g.praline?'已选':'选择',i===g.praline?'teal':'quiet',59)
  })
  q.para(r.target.startsWith('npc')?'人机整蛊展示在结算页。':'守方可关闭恶作剧，每天最多生效一次。已结赏的对手不再受影响。')
  q.footer(['返回',()=>g.close(),'paper'],['确认结算',()=>g.send({k:'finish',prank:g.praline}),'honey',24])
  return q
}
function result(g:App){
  const {p,f}=g,r=g.result!
  const q=new Panel(p,f,r.stars===3?'满星凯旋！':r.stars?'攻城成功':'下次一定',r.stars?29:30,()=>g.clear(),464)
  q.row(85,(x,y,w,h)=>p.stars(x+w/2,y+h*.52,66,r.stars))
  q.para(r.target.name+'  ·  '+r.note,ink,16,true,true)
  q.card(24,'获得 '+r.delta+' 金币','现有 '+g.me.gold+' 金币 · 本局剩余 '+r.events[r.events.length-1].ap+' 点行动力')
  if(r.stars&&g.me.version===1&&g.hint)q.card(20,'用金币加固城堡','每格城墙花 4 金币。建好后保存，再让电脑试攻。',()=>g.beginEdit('#'),'去建造 ›','teal')
  if(r.medal)q.card(46,'群岛校徽  '+g.me.medals.length+' / 5','奖励含 30 枚额外金币。'+(g.me.medals.length===1?'已解锁逃课冠军旗！':g.me.medals.length===5?'已解锁校长荣誉章！':'去其他岛屿继续收集。'))
  if(r.prank)q.card([0,18,13,23][r.prank],pranks[r.prank],prankHelp[r.prank])
  else if(r.stars&&g.praline&&!r.target.id.startsWith('npc'))q.para('这次没有留下恶作剧，对方可能已关闭或达到今日上限。')
  if(!r.target.id.startsWith('npc')&&r.stars&&g.me.unlocked.includes('Q'))q.para('「监考鹅」图纸已在你的建筑工坊中。',aqua,14,true)
  q.footer(['回到主城',()=>g.clear(),'teal'],['回放本局',()=>g.send({k:'replay',id:r.id}),'blue',28])
  return q
}
function stamp(ms:number){
  const d=new Date(ms+28800000),str=d.toISOString()
  return str.slice(5,10)+' '+str.slice(11,16)
}
function reports(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'战报与来信',19,()=>g.close(),535)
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
  const q=new Panel(p,f,'战报详情',19,()=>g.close(),464)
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
  const q=new Panel(p,f,'城堡恶作剧',18,()=>g.close(),449)
  if(!a||!id){q.para('城堡已恢复正常。');return q}
  q.card([0,18,13,23][id],pranks[id],prankHelp[id]+'。到 '+stamp(a.time+6*3600000)+' 自动恢复。')
  q.para('复仇成功可提前解除，也可以直接恢复外观。恶作剧不会影响建筑属性。')
  q.footer(['恢复外观',()=>g.send({k:'clearPrank'},()=>g.close()),'paper'],
    ['发起复仇',()=>g.send({k:'start',target:a.from}),'red',23])
  return q
}
export const battle={raidList,opponents,defender,trap,flag,camp,withdraw,goal,prank,result,reports,feedbackForm:reportDetail,prankView}

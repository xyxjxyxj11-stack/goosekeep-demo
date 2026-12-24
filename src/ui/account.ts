import {version} from '../../package.json'
import type {App} from '../app'
import {pieces,rares,studyPieces} from '../core/board'
import {level,levelFloor,names,portraits,activePrank} from '../core/model'
import {Panel} from './panel'
import {ink,sub,navy,brown,aqua} from './paint'
import {pickUnits} from './academy'

function saved(g:App){
  const date=new Date(g.me.savedAt??g.me.since)
  const pad=(n:number)=>String(n).padStart(2,'0')
  return '本机已存 · '+(date.getMonth()+1)+' 月 '+date.getDate()+' 日 '+pad(date.getHours())+':'+pad(date.getMinutes())
}
function more(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'城堡事务',19,()=>g.close(),460)
  q.head('防守演练',me.daily.defended?'今日奖励已领':'首次守住 +12 金币')
  q.para('让电脑试攻你的城堡。拦下三星撤离就算守住，每天可领奖一次。试防不会损失金币。')
  q.actions([['试防',()=>g.send({k:'drill'}),'honey',28],['战报',()=>g.replace('reports'),'blue',19]])
  q.head('探索与成长')
  q.actions([['小队',()=>{g.replace('team');if(g.client.mode==='server')g.send({k:'sync'},undefined,true)},'blue',22],
    ['图鉴',()=>g.replace('library'),'blue',29]])
  q.actions([['目标',()=>g.replace('tasks'),'paper',46],['指南',()=>g.replace('help'),'paper',31]])
  if(activePrank(me))q.actions([['查看恶作剧',()=>g.replace('prankView'),'honey',18]])
  if(g.client.mode==='offline')q.para(saved(g),aqua,14,true,true)
  q.footer(['返回主城',()=>g.clear(),'teal'])
  return q
}
function profile(g:App){
  const {p,f,me}=g,l=level(me.xp)
  const q=new Panel(p,f,'城主资料',me.icon,()=>g.close(),472)
  q.card(me.icon,me.name,'编号 '+me.id+' · 城堡布局 v'+me.version,()=>{
    g.nick=names.indexOf(me.name);g.face=me.icon;g.navigate('appearance')
  },'换装 ›','honey')
  q.head('等级 '+l,'距升级 '+(levelFloor(l+1)-me.xp)+' 经验')
  q.para('累计经验 '+me.xp+'  ·  开库 '+me.wins+' 次  ·  三星 '+me.perfect+' 次',navy,15,true)
  q.para('学科答对 '+me.solved+' / '+me.attempted+'  ·  稀有建筑 '+rares.filter(t=>me.unlocked.includes(t)).length+'/'+rares.length)
  q.actions([['选修单元',()=>pickUnits(g),'paper',21],['冒险目标',()=>g.navigate('tasks'),'teal',27]])
  if(activePrank(me,g.t))q.actions([['查看恶作剧',()=>g.navigate('prankView'),'honey',18]])
  q.actions([['攻防与隐私',()=>g.navigate('privacy'),'blue',1],['战报',()=>g.navigate('reports'),'blue',19]])
  q.footer([g.client.mode==='offline'?'切换城主':'同步进度',()=>g.client.mode==='offline'?g.navigate('profiles'):g.send({k:'sync'}),'teal'])
  return q
}
function profiles(g:App){
  const {p,f,view,me}=g,q=new Panel(p,f,'切换城主',22,()=>g.close(),482)
  q.para('本机各城主有独立的城堡和学习记录。每位同学选自己的存档，轮流参与攻城和三人任务。',ink,14,true)
  const people=view.offline||[]
  for(const a of people){
    const mine=a.id===me.id
    q.card(a.icon,a.name,'编号 '+a.id,mine?undefined:()=>g.switch(a.id),mine?'当前':'切换 ›',mine?'quiet':'teal',61,'切换至 '+a.id)
  }
  q.para('同一浏览器最多 8 位城主。本地进度仅保存在当前设备，清理应用或浏览器数据后无法恢复。')
  q.footer(['新建本机城主',people.length<8?()=>g.switch():undefined,'honey',16])
  return q
}
function appearance(g:App){
  const {p,f}=g,q=new Panel(p,f,'选择头像和昵称',16,()=>g.close(),465)
  q.para('使用学院预设昵称，不填写真实姓名或学校。')
  q.row(85,(x,y,w,h)=>{
    const gap=7,sz=(w-gap*3)/4
    portraits.forEach((a,i)=>{
      const xx=x+(sz+gap)*i,yes=a===g.face
      p.box(xx,y,sz,h,16,yes?'#ffe094':'#fff7dd',yes?'#b16f28':'#d3af72',yes?2.5:1.2)
      p.sprite(a,xx+sz/2,y+h/2,Math.min(sz-10,h-9))
      p.tap('头像 '+(i+1),xx,y,sz,h,()=>{g.face=a})
    })
  })
  q.actions([['上一个',()=>{g.nick=(g.nick+names.length-1)%names.length},'paper'],
    [names[g.nick],()=>{g.nick=(g.nick+1)%names.length},'honey'],
    ['下一个',()=>{g.nick=(g.nick+1)%names.length},'paper']])
  q.footer(['保存形象',()=>g.send({k:'icon',icon:g.face,nick:g.nick},()=>g.close()),'teal'])
  return q
}
function settings(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'设置',20,()=>g.close(),470)
  const local=g.client.mode==='offline'
  q.card(me.icon,me.name+' · '+me.id,local?saved(g):'本地联机 · 独立测试身份',()=>g.navigate('profile'),'资料 ›')
  if(local)q.actions([['切换城主',()=>g.navigate('profiles'),'blue',22],['读取存档',()=>g.send({k:'sync'}),'paper']])
  else q.actions([['同步联机进度',()=>g.send({k:'sync'}),'blue']])
  q.actions([['音效 '+(g.music?'开':'关'),()=>{
    g.music=!g.music
    try{g.engine.preference('audio',g.music?'1':'0')}catch{}
    if(g.music)g.sound('right')
  },g.music?'teal':'paper'],['任务提示 '+(g.hint?'开':'关'),()=>{
    g.hint=!g.hint
    try{g.engine.preference('help',g.hint?'1':'0')}catch{}
  },g.hint?'teal':'paper']])
  q.actions([['选科范围',()=>pickUnits(g),'blue',21],['攻防与隐私',()=>g.navigate('privacy'),'blue',1]])
  q.actions([['玩法指南',()=>g.navigate('help'),'paper',31],['人机试防',()=>g.send({k:'drill'}),'paper',28]])
  if(g.p.landscape?.active){
    q.actions([[g.three?'画面 · 实时 3D':'画面 · 省电',()=>{
      g.staticView=!g.staticView;g.faceGate()
      try{g.engine.preference('static',g.staticView?'1':'0')}catch{}
    },g.three?'teal':'paper'],['主城观景',g.three&&g.home?()=>{g.clear();g.showVista(true)}:undefined,'blue',51]])
  }
  if(g.three)q.actions([['动态镜头 '+(g.cinematic?'开':'关'),()=>g.toggleCamera(),g.cinematic?'teal':'paper',51],
    ['乘热气球',g.home?()=>{g.clear();g.ride()}:undefined,'blue',49]])
  q.para('鹅堡学院 '+version+'  ·  免费试玩，无广告和内购。英文题目为原创练习，解题说明为中文，与考试局无关联。',sub,13)
  q.footer(['继续游戏',()=>g.close(),'teal'])
  return q
}
function privacy(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'攻防与隐私',1,()=>g.close(),488)
  q.head(me.open?'已开放异步攻防':'城堡已受保护','编号 '+me.id)
  q.para('开放后，其他已开启的城主可以看见你的昵称、编号和城堡布局并发起挑战。学习记录不向对手公开。')
  q.para('城堡被攻破时，系统单次最多收回当日初始金币的 2%，每日累计最多 5%。攻方按战绩获得系统另发的奖励。',brown,15,true)
  q.para('今日已损失 '+me.daily.loss+' / '+Math.floor(me.daily.opening*.05)+' 金币。每天最多中一次恶作剧，6 小时后恢复。关闭可立即清除。')
  q.actions([['恶作剧 '+(me.allowPrank?'已开启':'已关闭'),()=>g.send({k:'protect',open:me.open,allowPrank:!me.allowPrank}),me.allowPrank?'teal':'paper'],
    ['已屏蔽 '+me.blocked.length,()=>g.navigate('blocks'),'blue']])
  q.para(g.client.mode==='offline'?'本机存档仅在当前浏览器或微信游戏本地保存。测试反馈也只保存在本机。':'当前是测试服务。测试身份凭据存于设备，昵称、题目进度、攻防记录与反馈仅写入这台测试服务器。',sub,13)
  q.footer([me.open?'关闭玩家攻防':'同意并开放攻防',()=>g.send({k:'protect',open:!me.open,allowPrank:me.allowPrank}),me.open?'red':'teal'])
  return q
}
function blocks(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'已屏蔽城主',1,()=>g.close(),450)
  q.para('被屏蔽的玩家无法互相挑战，也无法新加入同一小队。可在玩家战报中屏蔽。')
  if(!me.blocked.length)q.para('当前没有已屏蔽的城主。',navy,15,true)
  for(const target of me.blocked)q.card(1,'编号 '+target,'点击解除屏蔽',()=>g.send({k:'block',target,yes:false}),'解除 ›','quiet')
  return q
}
function help(g:App){
  const {p,f}=g,q=new Panel(p,f,'校长的冒险手册',31,()=>g.close(),515)
  q.head('第一局可以这样玩')
  if(g.three)q.card(51,'观景 · 自己选个角度','点热气球跟着鹅飞一圈，也可点「观景 → 乘气球」。拖动屏幕接管镜头，左右旋转、上下俯仰，双指或滚轮缩放。可在设置里关闭动态镜头。')
  q.card(23,'出征 · 先找红顶金库','选早八面包镇，点红顶金库预览路线。每走一格花 1 点。能避开机关时，可以切换近路和绕行，再点「出发」。也可以自行点空地，分段绕路。')
  q.card(27,'一星开库，二星夺旗，三星撤离','真金库一开就赢，最后一点行动力也算。想再冒险就去蓝顶城堡，三题对两题拿校旗。带旗回南岸城门即三星。')
  q.card(28,'每局两次应变','出发前可花一次机会侦察，答对能辨真伪并加 2 点。机关可答题化解或承受效果，耗尽应变次数后自动承受。夺旗题另算。')
  q.card(21,'学院 · 按进度出题','选好自己学过的 AS 或 A2 单元，答对拿金币，答错会记入错题本。攻城用你的选科，图纸挑战才绑定学科。')
  q.card(20,'建造 · 让对手多走几步','拖动建筑或依次点选两格，划过草地能连画墙。双指缩放，放大后选择平移。主城门固定，每座城最多放 3 件稀有建筑。')
  q.card(29,'图鉴 · 解锁九种稀有建筑','学科建筑答对两道进阶题或组队获取。三人分工、三人接力、玩家胜利各有一件专属建筑。')
  q.card(22,'和同学一起玩','在同一测试服分享六位队伍码，三人按进度合作。本机也能在设置中切换城主。想互相挑战，双方都要主动开放攻防。')
  q.footer(['我知道了',()=>g.close(),'teal'])
  return q
}
function tasks(g:App){
  const {p,f,me}=g,q=new Panel(p,f,'冒险目标',27,()=>g.close(),491)
  const stars=Object.values(me.best).reduce((a,b)=>a+b,0)
  q.head('收集到 '+stars+' 颗星','按各城最佳战绩')
  q.para('每次开库、夺旗、带旗撤离分别结算 36、58、88 金币。首次攻破每座城再加 24 金币。')
  q.card(46,'群岛校徽  '+me.medals.length+' / 5','开库后可绕去捡校徽，三星撤离才能带回。拿到第一枚可领逃课冠军旗，集齐五枚解锁校长荣誉章。',()=>g.navigate('raidList'),'出征 ›','teal')
  const rows:[number,string,string,boolean,()=>void][]=[
    [23,'第一次开库','人机群岛的早八面包镇适合练手。',me.wins>0,()=>g.navigate('raidList')],
    [21,'解锁拖延沙漏','随便哪科，总共答对 5 题即可。',me.solved>=5,()=>g.navigate('study')],
    [27,'满星归来','开库后夺旗，返回起点。',me.perfect>0,()=>g.navigate('raidList')],
    [29,'学科建筑收藏家','解锁任意一件学科稀有建筑。',studyPieces.some(k=>me.unlocked.includes(k)),()=>g.navigate('library')],
    [22,'小组作业不鸽人','通关任一三人副本。',me.unlocked.some(k=>k==='D'||k==='R'),()=>g.navigate('team')],
    [31,'校长巡查','攻破一位真实玩家的城堡。',me.unlocked.includes('Q'),()=>g.navigate('opponents')]
  ]
  for(const [a,t,d,done,fn] of rows)q.card(a,t,d,fn,done?'已完成':'前往 ›',done?'teal':'honey')
  q.footer(['返回',()=>g.close(),'teal'])
  return q
}
function info(g:App){
  const {p,f,me}=g,n=g.infoTile,t=me.board[n],item=pieces[t]
  const q=new Panel(p,f,item.name,item.art,()=>g.close(),446)
  q.row(125,(x,y,w,h)=>p.tileArt(item.art,x+w/2,y+h/2,118))
  q.para(item.help,ink,16,true,true)
  if(t==='V')q.para('金库里有 '+me.gold+' 金币。到学院练习或出征可以补充建造费用。',aqua,15,true,true)
  q.footer(['搬移',()=>{g.beginEdit();g.editor!.sel=n},'blue',20],
    [t==='V'?'去学院':'人机试防',()=>t==='V'?g.navigate('study'):g.send({k:'drill'}),'teal',t==='V'?21:28])
  return q
}
function discard(g:App){
  const q=new Panel(g.p,g.f,'离开建造？',20,()=>g.close(),450)
  q.para('离开后将恢复到上一次保存的布局，金币不会改变。',ink,16,true)
  q.footer(['继续建造',()=>g.close(),'teal'],['放弃改动',()=>g.endEdit(),'red'])
  return q
}
export const account={more,profile,profiles,appearance,settings,privacy,blocks,help,tasks,info,discard}

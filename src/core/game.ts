import { HOME, boardCost, forts, pieces, studyPieces, validateBoard } from './board'
import { Cmd,Context,Mode,Player,Realm,Report,Session,Team,Verdict,View,dayKey,identity,level,names,portraits,ruleLabels,teamInfo } from './model'
import { Solution, mix, pick, publicQuestion, review, starterUnits, subject, unit, units } from './questions'
import { answerRaid,canQuiz,createRaid,drill,defenceAdvice,event,insist,mask,passTrap,pranks,stepTo } from './raid'

export function emptyRealm():Realm {
 return {schema:1,players:{},teams:{},flags:[]}
}
function nextCode(used:Record<string,unknown>,seed:number){
  let n=mix(seed)%900000+100000
  while(used[String(n)]) n=n===999999?100000:n+1
  return String(n)
}
export function register(db:Realm,ctx:Context):Player{
  const id=nextCode(db.players,ctx.seed)
  const p:Player={
    id,name:names[(Number(id)+4)%names.length],icon:16,since:ctx.now,lastSeen:ctx.now,serial:0,
    board:HOME,version:1,gold:320,xp:0,units:starterUnits.slice(),open:false,allowPrank:true,
    prank:null,blocked:[],wins:0,perfect:0,attempted:0,solved:0,streak:0,raids:0,best:{},
    daily:{day:dayKey(ctx.now),opening:320,loss:0,targets:[],pranked:false},
    raid:null,reports:[],team:null,lastTeam:null,unlocked:[],medals:[],progress:{},recent:[],wrong:[],
    stats:{},quiz:null,notices:[]
  }
  db.players[id]=p
  return p
}
function clock(p:Player,now:number){
  p.medals??=[]
  p.savedAt??=p.lastSeen||p.since
  if(p.daily.day!==dayKey(now))p.daily={day:dayKey(now),opening:p.gold,loss:0,targets:[],pranked:false}
  if(p.prank&&p.prank.time+6*3600000<=now)p.prank=null
}
function notify(p:Player,msg:string){p.notices.unshift(msg);p.notices.length=Math.min(p.notices.length,10)}
function reportTo(p:Player,r:Report){p.reports.unshift(r);p.reports.length=Math.min(20,p.reports.length)}
function award(p:Player,part:string){
  if(p.unlocked.includes(part))return false
  p.unlocked.push(part)
  return true
}
function pairOK(p:Player,other:Player){
 return other.id!==p.id&&!p.blocked.includes(other.id)&&!other.blocked.includes(p.id)
}
function teamOf(db:Realm,p:Player){
  const t=p.team&&db.teams[p.team]
  insist(t,'尚未加入小队')
  const i=t.members.findIndex(o=>o?.id===p.id)
  insist(i>=0,'小队状态已更新')
  return {t,i}
}
function abandon(db:Realm,t:Team,i:number){
  const owner=t.members[i]
  insist(owner&&!t.done[i],'已完成的贡献会永久保留')
  const mate=db.players[owner.id]
  mate.team=null
  if(mate.quiz?.purpose==='team')mate.quiz=null
  t.members[i]=null
  if(t.members.every(m=>!m))delete db.teams[t.code]
}
function createTeam(db:Realm,p:Player,mode:Mode,bonus:string,ctx:Context){
  insist(!p.team,'已有进行中的小队')
  insist(mode==='relay'||mode==='split','未知副本')
  insist(bonus===''||studyPieces.includes(bonus),'请选择学科图纸')
  const code=nextCode(db.teams,ctx.seed)
  db.teams[code]={code,mode,bonus,members:[identity(p),null,null],updated:ctx.now,
    done:[false,false,false],route:'',boost:0}
  p.team=code;p.lastTeam=null
}
function joinTeam(db:Realm,p:Player,code:string,ctx:Context){
  insist(!p.team,'已有进行中的小队')
  insist(typeof code==='string'&&/^\d{6}$/.test(code),'请输入六位队伍码')
  const t=db.teams[code]
  insist(t,'小队不存在或已经通关')
  insist(t.members.every(m=>!m||pairOK(p,db.players[m.id])),'无法加入该队')
  const seat=t.members.indexOf(null)
  insist(seat!==-1,'小队已满')
  t.members[seat]=identity(p)
  t.updated=ctx.now;p.team=t.code;p.lastTeam=null
}
function teamPass(db:Realm,p:Player,ctx:Context){
  const {t,i}=teamOf(db,p)
  insist(!t.done[i],'你的任务已经完成')
  t.done[i]=true;t.updated=ctx.now
  if(t.mode==='relay'){
    if(i===0)t.boost=t.route==='short'?15:5
    if(i===1)t.boost+=t.route==='long'?10:20
  }
  if(!t.done.every(Boolean)){
    for(const m of t.members)if(m&&m.id!==p.id)notify(db.players[m.id],p.name+' 已完成「'+teamInfo[t.mode].jobs[i]+'」')
    return '你的任务完成，贡献已保留'
  }
  const loot=[teamInfo[t.mode].reward,...(t.bonus?[t.bonus]:[])]
  for(const m of t.members){
    const mate=db.players[m!.id]
    for(const part of loot)award(mate,part)
    mate.gold+=60+t.boost;mate.xp+=50;mate.lastTeam=t
    if(mate.team===t.code)mate.team=null
    notify(mate,teamInfo[t.mode].title+'通关！已收到 '+loot.map(x=>pieces[x].name).join('、'))
  }
  delete db.teams[t.code]
  return '三人通关 · 每人 +'+(60+t.boost)+' 金币'
}

function openQuestion(db:Realm,p:Player,cmd:Extract<Cmd,{k:'ask'}>,ctx:Context){
  const purpose=cmd.purpose
  insist(!p.quiz,'先完成当前题目')
  let pool=p.units,hard=false,selected:Solution|undefined
  const extra:Partial<Session>={}
  if(purpose==='study'){
    insist(!p.raid,'请先结束攻城')
    if(cmd.unit){insist(p.units.includes(cmd.unit),'请在选科中勾选这个单元');pool=[cmd.unit]}
  }else if(purpose==='review'){
    insist(!p.raid && Number.isInteger(cmd.index),'请先选择错题')
    const item=p.wrong[cmd.index!]
    insist(item,'这道题已经掌握')
    selected=review(item.source,ctx.seed,item.saved)
    extra.ref=item.source
  }else if(purpose==='challenge'){
    insist(!p.raid,'请先结束攻城')
    const t=cmd.piece!
    insist(typeof t==='string'&&studyPieces.includes(t),'图纸不可挑战')
    insist(!p.unlocked.includes(t),'这项已经解锁')
    const course=subject(pieces[t].rare!)
    pool=p.units.filter(x=>unit(x).subject===course.id)
    if(!pool.length)pool=[course.units[0].id]
    hard=true;extra.piece=t
  }else if(purpose==='team'){
    insist(!p.raid,'请先结束攻城')
    const {t,i}=teamOf(db,p)
    insist(!t.done[i],'本棒已完成，等待同伴')
    if(t.mode==='relay'){
      insist(i===0||t.done[i-1],'上一位还没有交棒')
      if(i===0){
        insist(cmd.route==='long'||cmd.route==='short','先选接力路线')
        t.route=cmd.route
      }
      if(i===1&&t.route==='short')hard=true
    }
    if(i===2&&t.bonus){
      const course=subject(pieces[t.bonus].rare!)
      pool=p.units.filter(x=>unit(x).subject===course.id)
      if(!pool.length)pool=[course.units[0].id]
      hard=true
    }
    extra.room=t.code
  }else{
    insist(p.raid&&canQuiz(p.raid,purpose),'当前没有这个挑战')
  }
  const q=selected||pick(pool,purpose==='study'?'all':hard?2:1,ctx.seed,p.recent)
  q.id+='-'+p.serial
  p.recent.unshift(q.source.split(':').slice(0,2).join(':'))
  p.recent=p.recent.slice(0,48)
  p.quiz={purpose,q,...extra}
}

function respond(db:Realm,p:Player,question:string,choice:number,ctx:Context,live=false):Verdict{
  const session=p.quiz
  insist(session&&session.q.id===question,'题目已更新，请刷新')
  const {q,purpose}=session
  insist(Number.isInteger(choice)&&choice>=0&&choice<=3,'请选择有效选项')
  const good=choice===q.key
  p.quiz=null
  const stats=p.stats[q.unit]||(p.stats[q.unit]=[0,0])
  p.attempted++;stats[1]++
  const reward:string[]=[]
  if(good){
    stats[0]++;p.solved++;p.streak++
    for(const t of ['B','J'])if(p.solved>=pieces[t].study!&&award(p,t))reward.push('解锁'+pieces[t].name)
    const money=purpose==='study'?24:purpose==='review'?14:purpose==='challenge'?30:0
    p.xp+=q.level===2?24:10;p.gold+=money
    if(money)reward.push('+'+money+' 金币')
    if(purpose==='review'){
      p.wrong=p.wrong.filter(w=>w.source!==session.ref);reward.push('移出错题本')
    }else if(purpose==='challenge'){
      const t=session.piece!
      p.progress[t]=(p.progress[t]||0)+1
      if(p.progress[t]>=2){award(p,t);reward.push('解锁'+pieces[t].name)}
      else reward.push('图纸进度 1/2')
    }else if(purpose==='team'&&live){
      reward.push('已提交小队任务')
    }else if(purpose==='team'){
      insist(p.team===session.room,'队伍已经变化')
      reward.push(teamPass(db,p,ctx))
    }
  }else{
    p.streak=0
    const key=q.source.split(':').slice(0,2).join(':')
    const old=p.wrong.find(w=>w.source.startsWith(key+':'))
    if(old)old.count++
    else {p.wrong.unshift({source:q.source,count:1,saved:q.source.includes(':@')?q:undefined});p.wrong=p.wrong.slice(0,100)}
    reward.push('已记入错题本')
  }
  if(purpose==='trap'||purpose==='scout'||purpose==='flag'){
    insist(p.raid,'未在攻城中')
    answerRaid(p.raid,purpose,good)
    reward.push(p.raid.events[p.raid.events.length-1].note)
  }
  return {good,key:q.key,chosen:choice,why:q.why,quiz:publicQuestion(q),reward:reward.join(' · ')}
}
// Live rooms never introduce remote profiles into the local realm. Record
// this device's actual question through the same grading path as solo play.
// These helpers are not wire commands and cannot be invoked by LAN requests.
export function gradeLive(db:Realm,p:Player,q:Solution,choice:number,ctx:Context){
  insist(!p.quiz&&!p.raid,'请先结束当前任务')
  p.quiz={purpose:'team',q}
  const result=respond(db,p,q.id,choice,ctx,true)
  p.recent=[q.source.split(':').slice(0,2).join(':'),...p.recent].slice(0,48)
  return result
}
export function finishLive(p:Player,mode:Mode,route:Team['route']){
  insist(mode==='split'||mode==='relay'&&(route==='short'||route==='long'),'小队状态异常')
  const amount=mode==='relay'?(route==='short'?95:75):60
  p.gold+=amount;p.xp+=50
  const loot=teamInfo[mode].reward
  award(p,loot)
  notify(p,teamInfo[mode].title+'通关！已收到 '+pieces[loot].name)
}
function summary(p:Player,db:Realm,prank:number,now:number):Report{
  const r=p.raid
  insist(r,'当前没有待结算的冒险')
  insist(Number.isInteger(prank)&&prank>=0&&prank<pranks.length,'整蛊不存在')
  const opponent=db.players[r.target]
  const npc=forts.find(f=>f.id===r.target)
  insist(npc||opponent,'未找到目标')
  const allowed=opponent&&opponent.open&&p.open&&pairOK(p,opponent)
  const wins=r.stars>0
  const practice=!npc&&!allowed
  const repeated=!!opponent&&p.daily.targets.includes(opponent.id)
  const first=wins&&!p.best[r.target]
  const medal=!!(npc&&r.carrying&&r.stars===3&&!p.medals.includes(r.target))
  if(medal){
    p.medals.push(r.target)
    for(const t of ['A','U'])if(p.medals.length>=pieces[t].medals!&&award(p,t))notify(p,'校徽奖励 · 已解锁'+pieces[t].name)
  }
  const delta=(!wins||practice||repeated)?0:[0,36,58,88][r.stars]+(first?24:0)+(medal?30:0)
  const taken=()=>{p.gold+=delta;p.xp+=delta?10*r.stars:0;p.raids++
    if(wins&&!practice){p.wins++;if(r.stars===3)p.perfect++
      if(allowed)award(p,'Q')
      p.best[r.target]=Math.max(p.best[r.target]||0,r.stars)
      if(p.prank?.from===r.target){p.prank=null;notify(p,'复仇成功！城堡已恢复')}
    }}
  taken()
  let loss=0,actualPrank=wins&&npc?prank:0
  if(allowed){
    clock(opponent,now)
    if(wins&&!repeated){
      p.daily.targets.push(opponent.id)
      loss=Math.max(0,Math.min(Math.floor(opponent.daily.opening*0.02),
        Math.floor(opponent.daily.opening*0.05)-opponent.daily.loss,opponent.gold))
      opponent.daily.loss+=loss
      opponent.gold-=loss
      if(prank&&opponent.allowPrank&&!opponent.daily.pranked){
        opponent.prank={kind:prank,from:p.id,time:now}
        opponent.daily.pranked=true;actualPrank=prank
      }
    }
  }
  const note=practice?'对方已退出攻防，仅记演练':repeated?'今日交手已结赏，本次只记战绩':
    r.end||(wins?'见好就收，带着宝藏回家':'主动撤退，明天再来')
  event(r,note)
  const report:Report={id:r.id,time:now,direction:'out',target:{id:r.target,name:r.name,icon:r.icon},
    stars:r.stars,board:r.board,events:r.events,prank:actualPrank,delta,version:r.version,note,medal}
  reportTo(p,report)
  if(allowed){
    const recent=opponent.reports.some(a=>a.direction==='in'&&a.target.id===p.id&&dayKey(a.time)===dayKey(now))
    if(!recent||loss||actualPrank){
      reportTo(opponent,{...report,direction:'in',target:identity(p),delta:-loss})
      if(!recent)notify(opponent,p.name+(wins?' 闯入了你的金库':' 没能通过你的城堡'))
    }
  }
  p.raid=null
  return report
}

export const replaceAfter=7*86400000
function peer(db:Realm,id:string){
  const p=typeof id==='string' && /^\d{6}$/.test(id)&& db.players[id]
  insist(p,'未找到这位城主')
  return p
}
function snapshot(db:Realm,p:Player,find?:string):View{
  const {recent,quiz,reports,wrong,raid,...visible}=p
  const me:View['me']={...visible,raid:raid?mask(raid):null,
    quiz:quiz?{purpose:quiz.purpose,piece:quiz.piece,room:quiz.room,q:publicQuestion(quiz.q)}:null,
    reports:reports.map(({board,events,...info})=>info),
    wrong:wrong.map(w=>{const q=review(w.source,undefined,w.saved);return {unit:q.unit,stem:q.stem,count:w.count}})}
  const roster=p.open?Object.values(db.players).filter(o=>o.open && pairOK(p,o) && (!find||o.id===find))
    .map(o=>({...identity(o),level:level(o.xp),version:o.version,available:!p.daily.targets.includes(o.id),stars:p.best[o.id]||0}))
    .sort((a,b)=>Number(b.available)-Number(a.available)||Math.abs(a.level-level(p.xp))-Math.abs(b.level-level(p.xp))).slice(0,24):[]
  if(find)insist(roster.length,'对方未开放攻防或编号有误')
  return {me,roster,team:p.team?db.teams[p.team]:null,availableTeams:[]}
}
// A command and the resulting snapshot share a storage transaction. Internal
// boards and answer keys stay inside the realm until revealed by play.
export function execute(db:Realm,id:string,cmd:Cmd,ctx:Context):View{
  const p=peer(db,id)
  const now=ctx.now
  insist(cmd&&typeof cmd.k==='string','缺少有效指令')
  clock(p,now)
  p.lastSeen=now
  const info:Partial<View>={}
  let find:string|undefined
  if(p.quiz)insist(['sync','read','replay','answer','skip'].includes(cmd.k),'请先处理眼前的题目')
  switch(cmd.k){
    case 'sync': break
    case 'setup':{
      const a=cmd.units
      insist(Array.isArray(a)&&a.length>0&&a.length<=units.length&&a.every(x=>typeof x==='string'&&unit(x)),'至少勾选一个有效的单元')
      p.units=[...new Set(a)]
      info.notice='已选择 '+p.units.length+' 个单元'
      break
    }
    case 'icon':{
      insist(portraits.includes(cmd.icon)&&Number.isInteger(cmd.nick)&&names[cmd.nick],'请选择预设头像和昵称')
      p.icon=cmd.icon;p.name=names[cmd.nick]
      if(p.team){const {t,i}=teamOf(db,p);t.members[i]=identity(p)}
      break
    }
    case 'protect':{
      insist(typeof cmd.open==='boolean'&&typeof cmd.allowPrank==='boolean','请确认攻防选项')
      p.open=cmd.open;p.allowPrank=cmd.allowPrank
      if(!p.open||!p.allowPrank)p.prank=null
      info.notice=p.open?'已开放异步攻防':'城堡已开启保护'
      break
    }
    case 'clearPrank':p.prank=null;break
    case 'block':{
      const o=peer(db,cmd.target)
      insist(o.id!==p.id&&typeof cmd.yes==='boolean','请选择其他城主')
      p.blocked=p.blocked.filter(b=>b!==o.id)
      if(cmd.yes){
        p.blocked.push(o.id)
        if(p.prank?.from===o.id)p.prank=null
      }
      info.notice=cmd.yes?'已屏蔽该城主':'已解除屏蔽'
      break
    }
    case 'report':{
      const o=peer(db,cmd.target)
      insist(o.id!==p.id&&ruleLabels.includes(cmd.reason),'请选择反馈原因')
      const report=p.reports.find(a=>a.id===cmd.reportId&&a.target.id===o.id)
      insist(report,'请从该玩家的战报提交反馈')
      if(!db.flags.some(f=>f.by===p.id&&f.report?.id===report.id)){
        db.flags.unshift({owner:o.id,by:p.id,report,reason:cmd.reason,time:now})
        db.flags.length=Math.min(150,db.flags.length)
      }
      if(!p.blocked.includes(o.id))p.blocked.push(o.id)
      if(p.prank?.from===o.id)p.prank=null
      info.notice='已屏蔽并在测试存档内保留反馈'
      break
    }
    case 'layout':{
      insist(cmd.version===p.version,'地图版本已变化，请重新进入建造')
      const err=validateBoard(cmd.board,p.unlocked)
      insist(!err,err)
      const fee=boardCost(cmd.board)-boardCost(p.board)
      insist(fee<=p.gold,'金币不足，到学院答几题吧')
      p.gold-=fee;p.board=cmd.board;p.version++
      info.notice='布局已保存'+(fee?' · '+(fee<0?'返还 '+(-fee):'花费 '+fee)+' 金币':'')
      break
    }
    case 'start':{
      insist(!p.raid,'先完成当前冒险')
      const npc=forts.find(f=>f.id===cmd.target)
      const dest=npc||peer(db,cmd.target)
      if('open' in dest){
        insist(p.open&&dest.open&&pairOK(p,dest),'双方需要先开放攻防且未互相屏蔽')
      }
      p.raid=createRaid(p.id+'-'+p.serial+'-'+now,dest,now,'version' in dest?dest.version:1)
      if(npc&&!p.medals.includes(npc.id))p.raid.medalTile=npc.medal
      break
    }
    case 'move':
      insist(p.raid,'当前没有出征')
      stepTo(p.raid,cmd.tile,cmd.cautious===true)
      break
    case 'pass':
      insist(p.raid,'当前没有出征')
      passTrap(p.raid,false)
      break
    case 'ask':openQuestion(db,p,cmd,ctx);break
    case 'answer':info.verdict=respond(db,p,cmd.question,cmd.choice,ctx);break
    case 'skip':{
      const q=p.quiz
      insist(q,'没有正在作答的题目')
      if(q.purpose==='trap'||q.purpose==='scout'||q.purpose==='flag'){
        insist(p.raid,'没有正在进行的冒险')
        answerRaid(p.raid,q.purpose,false)
      }
      p.quiz=null
      break
    }
    case 'finish':info.result=summary(p,db,cmd.prank,now);break
    case 'drill':{
      insist(!p.raid,'请先结束攻城')
      const a=drill(p.board,ctx.seed,now)
      const held=a.stars<3
      const delta=held&&!p.daily.defended?12:0
      if(delta){p.gold+=delta;p.daily.defended=true}
      const result=['拦住了进攻','守住了校旗','阻止了撤离','对手带旗撤离'][a.stars]
      const report:Report={id:a.id+'-'+p.serial,direction:'drill',time:now,target:{id:'practice',name:a.name,icon:a.icon},
        stars:a.stars,board:p.board,events:a.events,version:p.version,delta,prank:0,...defenceAdvice(a),
        note:result+' · 攻方 '+a.stars+' 星'+(delta?' · 奖励 +12 金币':'')}
      event(a,report.note)
      reportTo(p,report);info.report=report
      break
    }
    case 'replay':{
      const r=p.reports.find(o=>o.id===cmd.id)
      insist(r,'没有找到这份战报')
      info.report=r;break
    }
    case 'read':p.notices=[];break
    case 'lookup':
      insist(typeof cmd.target==='string'&&/^\d{6}$/.test(cmd.target),'请输入六位城主编号')
      find=cmd.target;break
    case 'createTeam':createTeam(db,p,cmd.mode,cmd.bonus,ctx);break
    case 'joinTeam':joinTeam(db,p,cmd.code,ctx);break
    case 'leaveTeam':{
      const {t,i}=teamOf(db,p)
      // A finished seat can never be displaced or earn the reward twice.
      if(t.done[i]){
        p.team=null
      }else abandon(db,t,i)
      t.updated=now
      break
    }
    case 'replace':{
      const {t}=teamOf(db,p)
      const owner=t.members[cmd.seat]
      insist(Number.isInteger(cmd.seat)&&owner&&owner.id!==p.id&&!t.done[cmd.seat],'只能替换未完成任务的队友')
      const mate=db.players[owner.id]
      insist(now-mate.lastSeen>=replaceAfter,'队友可主动让位，离线 7 天后也可替补')
      abandon(db,t,cmd.seat);t.updated=now
      notify(mate,'你离开了过久，队伍已腾出位置')
      break
    }
    case 'closeTeam':p.lastTeam=null;break
    default:throw Error('未知操作')
  }
  if(!['sync','replay','lookup'].includes(cmd.k)){p.serial++;p.savedAt=now}
  return {...snapshot(db,p,find),...info}
}

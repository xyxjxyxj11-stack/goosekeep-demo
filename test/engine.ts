import './friends.test'
import './route.test'
import './path-fx.test'
import './raid-fx.test'
import './answer-fx.test'
import test from 'node:test'
import assert from 'node:assert/strict'
import {emptyRealm,execute,register} from '../src/core/game'
import {Cmd,Player,ruleLabels} from '../src/core/model'
import {forts,GATE,HOME,MAX_AP,N,path,pieces,place,rares,validateBoard} from '../src/core/board'
import {courses,entries,generate,pick,review,unit,units} from '../src/core/questions'
import {answerRaid,canScout,compareRoutes,createRaid,drill,mask,moveCost,onKeep,passTrap,route,stepTo} from '../src/core/raid'
import {offline} from '../src/client'
import {lobby} from '../server/lobby'

function world(){
  let seed=2142,now=Date.UTC(2026,11,12,9)
  const tick=(ms=20)=>{now+=ms;seed+=19;return {now,seed}}
  const db=emptyRealm()
  const player=()=>register(db,tick())
  const cmd=(p:Player,c:Cmd)=>execute(db,p.id,c,tick())
  const sync=(p:Player)=>cmd(p,{k:'sync'})
  const consent=(p:Player,yes=true,prank=true)=>cmd(p,{k:'protect',open:yes,allowPrank:prank})
  const answer=(p:Player,pass=true)=>{
    const q=p.quiz!.q
    return cmd(p,{k:'answer',question:q.id,choice:pass?q.key:(q.key+1)%4})
  }
  const travel=(p:Player,to:string,help=false)=>{
    const r=p.raid!
    for(let z=0;z<30&&!r.end;z++){
      if(r.trap!==null){
        if(help&&r.side<2){cmd(p,{k:'ask',purpose:'trap'});answer(p)}
        else cmd(p,{k:'pass'})
      }else if(r.board[r.pos]===to)break
      else cmd(p,{k:'move',tile:r.board.indexOf(to)})
    }
  }
  const win=(p:Player,id:string,prank=1)=>{
    cmd(p,{k:'start',target:id})
    travel(p,'V')
    assert.equal(p.raid?.stars,1)
    return cmd(p,{k:'finish',prank}).result!
  }
  const contribute=(p:Player,route:'short'|'long'='short')=>{
    cmd(p,{k:'ask',purpose:'team',route});return answer(p)
  }
  return {db,tick,cmd,player,sync,consent,answer,travel,win,contribute}
}
test('同网邀请 · 仅包含监听地址、不含身份凭据，本机服务不生成可扫描地址',()=>{
  const room=lobby(['192.168.1.20:8787'],8787,true)
  assert.match(room,/<svg/);assert.match(room,/192\.168\.1\.20:8787/)
  assert.doesNotMatch(room,/token|Bearer|playerId/)
  assert.doesNotMatch(lobby([],8787,false),/<svg/)
})
test('Edexcel IAL 六科 33 单元 · 每题 1,000 组参数和选项，题面无答案或重复选项',()=>{
  let n=0,hard=0,generated=0
  assert.equal(courses.length,6);assert.equal(units.length,33)
  for(const u of units){
    assert.equal(pick([u.id],1,6).level,1)
    assert.equal(pick([u.id],2,6).level,2)
    entries(u.id).forEach((entry,i)=>{
      n++
      if(generate(u.id,i,5).level===2)hard++
      for(let j=0;j<1000;j++){
        const q=generate(u.id,i,j)
        const source=typeof entry==='string'?entry:entry(j)
        const [text,ok,b,c,d,why,...others]=source.split('|').map(s=>s.trim())
        assert.ok(text&&why&&others.length===0&&ok&&b&&c&&d,u.id+' '+i+' '+j)
        assert.equal(new Set([ok,b,c,d]).size,4,source)
        assert.equal(new Set(q.options).size,4,q.stem+' '+j)
        assert.ok(q.options[q.key]&&q.stem&&q.zh&&q.why&&!/undefined|NaN|Infinity/.test(JSON.stringify(q)))
        generated++
      }
      const a=generate(u.id,i,42)
      assert.deepEqual(review(a.source),a)
    })
  }
  console.log({templates:n,expert:hard,cases:generated})
  assert.ok(n>=252&&hard>=83)
})
test('选路 · 绕行能避开机关，直走会暂停，预览与实际扣点一致且不会泄露假库',()=>{
  const initial=()=>createRaid('trips',forts[0],0)
  const fast=initial(),safe=initial()
  fast.pos=safe.pos=fast.board.indexOf('K')
  fast.stars=safe.stars=2
  const a=compareRoutes(fast,GATE,false)!,b=compareRoutes(safe,GATE,true)!
  assert.ok(a.canAvoid&&a.hazards===1&&b.hazards===0)
  stepTo(fast,GATE,false);assert.ok(fast.trap!==null)
  stepTo(safe,GATE,true);assert.equal(safe.stars,3)
  assert.equal(safe.ap,MAX_AP-b.cost)
  assert.equal(safe.events.filter(s=>s.kind==='move').length,b.chosen.length)
  for(const d of forts){
    const r=createRaid(d.id,d,0)
    for(let to=0;to<N;to++){
      assert.deepEqual(route(r,to,true),route(mask(r),to,true))
      if(pieces[r.board[to]].block)assert.equal(route(r,to,true),null)
    }
  }
})
test('建造 · 核心格、城门、封路、错误字符、稀有上限与造价',()=>{
  for(const b of [HOME,...forts.map(f=>f.board)])assert.equal(validateBoard(b),'')
  for(const b of ['#',HOME+'X',place(HOME,GATE,'.'),place(HOME,2,'L'),place(HOME,1,'X')])assert.ok(validateBoard(b))
  const closed=[GATE-1,GATE+1,GATE-9].reduce((b,i)=>place(b,i,'#'),HOME)
  assert.match(validateBoard(closed),/走通/)
  assert.match(validateBoard(place(HOME,1,'M'),[]),/解锁/)
  assert.match(validateBoard(rares.slice(0,4).reduce((b,t,i)=>place(b,1+i,t),HOME)),/最多装备/)
  assert.deepEqual(path(HOME,0,2),[1,2])
  assert.equal(path(HOME,0,0),null)
  assert.equal(path(HOME,GATE,GATE-1)?.length,1)
  const {player,cmd}=world(),p=player()
  const b=place(HOME,1,'W')
  cmd(p,{k:'layout',board:b,version:1})
  assert.equal(p.version,2);assert.equal(p.gold,320-16)
  assert.throws(()=>cmd(p,{k:'layout',board:HOME,version:1}),/版本/)
  cmd(p,{k:'layout',board:HOME,version:2})
  assert.equal(p.gold,320)
  assert.throws(()=>cmd(p,{k:'layout',board:place(HOME,1,'J'),version:3}),/解锁/)
  p.gold=0
  assert.throws(()=>cmd(p,{k:'layout',board:b,version:3}),/金币/)
  assert.equal(p.board,HOME)
})
test('每个人机城堡都存在无答题一星和 2 至 5 题三星路线，电脑多种走法可结束',()=>{
  for(const dest of forts){
    const {player,cmd,travel,answer,win}=world(),p=player()
    const r=win(p,dest.id,0)
    assert.equal(r.delta,60)
    assert.equal(r.events.filter(e=>e.kind==='quiz').length,0)
    cmd(p,{k:'start',target:dest.id})
    travel(p,'V',true);travel(p,'K',true)
    assert.ok(onKeep(p.raid!),dest.name)
    for(const ok of [true,false,true]){
      cmd(p,{k:'ask',purpose:'flag'});answer(p,ok)
    }
    assert.equal(p.raid!.stars,2)
    travel(p,'G',true)
    assert.equal(p.raid!.stars,3,dest.name)
    assert.ok(p.raid!.ap>=0)
    const result=cmd(p,{k:'finish',prank:2}).result!
    assert.equal(result.stars,3);assert.equal(result.delta,result.medal?118:88)
    assert.equal(result.prank,2)
    assert.ok(p.attempted<=5)
    for(let i=1;i<201;i++){
      const ai=drill(dest.board,i,Date.now())
      assert.ok(ai.end,dest.name+' #'+i)
      assert.ok(ai.ap>=0&&ai.side<=2&&ai.attempts<=3)
    }
  }
})
test('群岛支线 · 五枚校徽都能在 30 点内带回，无强制加题，首次解锁装饰且不能重复获奖',()=>{
  const {player,cmd,travel,answer}=world(),p=player()
  for(const f of forts){
    const start=p.attempted
    cmd(p,{k:'start',target:f.id})
    const r=p.raid!
    const visit=()=>{
      for(let i=0;i<15&&!r.end&&!r.carrying;i++){
        if(r.trap!==null){cmd(p,{k:'ask',purpose:'trap'});answer(p)}
        else cmd(p,{k:'move',tile:f.medal})
      }
    }
    travel(p,'V',true)
    if(f.id!=='npc5')visit()
    travel(p,'K',true)
    for(let i=0;i<2;i++){cmd(p,{k:'ask',purpose:'flag'});answer(p)}
    if(f.id==='npc5')visit()
    travel(p,'G',true)
    assert.ok(r.carrying&&r.stars===3,f.name+' '+r.pos+' '+r.ap+' '+r.events.map(e=>e.note).join('/'))
    const result=cmd(p,{k:'finish',prank:0}).result!
    assert.ok(result.medal);assert.equal(result.delta,142)
    assert.ok(p.attempted-start<=4)
    cmd(p,{k:'start',target:f.id})
    assert.equal(p.raid!.medalTile,undefined)
    cmd(p,{k:'finish',prank:0})
  }
  assert.equal(p.medals.length,forts.length);assert.ok(p.unlocked.includes('A')&&p.unlocked.includes('U'))
})
test('胜负边界 · 开库优先判星，答错两次仍一星，撤离失败仍两星，最后一步到城门三星',()=>{
  const mock=()=>createRaid('r',forts[0],0)
  const r=mock()
  r.pos=r.board.indexOf('V')-1;r.ap=1
  stepTo(r,r.pos+1);assert.equal(r.ap,0);assert.equal(r.stars,1)
  const fail=mock();fail.ap=1
  stepTo(fail,GATE-1);assert.equal(fail.stars,0);assert.ok(fail.end)
  const bad=mock();bad.stars=1;bad.pos=bad.board.indexOf('K')
  answerRaid(bad,'flag',false);answerRaid(bad,'flag',false)
  assert.equal(bad.stars,1);assert.ok(bad.end)
  const two=mock();two.stars=2;two.ap=1;two.pos=GATE-1
  stepTo(two,GATE-2);assert.equal(two.stars,2);assert.ok(two.end)
  const three=mock();three.stars=2;three.ap=1;three.pos=GATE-1
  stepTo(three,GATE);assert.equal(three.stars,3);assert.ok(three.end)
})
test('机关与侦察 · 假库隐藏、侦察失误、变鸭、重力、退格、延迟和通胀可正确反制',()=>{
  const r=createRaid('r',forts[1],1)
  assert.equal(mask(r).board.includes('F'),false)
  assert.ok(canScout(r))
  answerRaid(r,'scout',false)
  assert.ok(!canScout(r)&&!r.reveal)
  r.pos=r.board.indexOf('F')-1;stepTo(r,r.pos+1)
  assert.ok(r.reveal&&r.stars===0&&r.ap===MAX_AP-3)
  const s=createRaid('s',forts[1],1)
  answerRaid(s,'scout',true);assert.equal(s.ap,MAX_AP+2)
  for(const key of ['T','R','J','M','P','C','E','D','N','Q']){
    const n=GATE-1
    const make=()=>createRaid('a',{...forts[0],board:place(forts[0].board,n,key)},0)
    const a=make();stepTo(a,n);assert.equal(a.trap,n)
    passTrap(a,false)
    if(key==='M'||key==='R')assert.equal(a.pos,GATE)
    if(key==='C'||key==='P')assert.equal(moveCost(a,2),4)
    if(key==='J')assert.equal(a.ap,MAX_AP-2)
    if(key==='E'){
      a.board=place(a.board,n-1,'T')
      stepTo(a,n-1);passTrap(a,false)
      assert.equal(a.ap,MAX_AP-7);assert.equal(a.inflation,false)
    }
    const b=make();stepTo(b,n);answerRaid(b,'trap',true)
    assert.equal(b.pos,n);assert.equal(b.ap,MAX_AP-1);assert.equal(b.side,1);assert.equal(b.trap,null)
  }
})
test('题库与复习 · 只出所选单元，答案保密，不能重复交卷，答对移出，六学科图纸各两道进阶题',()=>{
  const {player,cmd,answer,sync}=world(),p=player()
  assert.throws(()=>cmd(p,{k:'setup',units:[]}))
  cmd(p,{k:'setup',units:['econ-U4']})
  const v=cmd(p,{k:'ask',purpose:'study'})
  const a=v.me.quiz!.q
  assert.equal(a.unit,'econ-U4')
  assert.ok(!('key' in a)&&!('source' in a)&&!('why' in a))
  assert.equal(sync(p).me.quiz?.q.id,a.id)
  assert.throws(()=>cmd(p,{k:'answer',question:a.id,choice:8}))
  const wrong=answer(p,false);assert.ok(!wrong.verdict?.good)
  assert.equal(p.wrong.length,1)
  assert.throws(()=>cmd(p,{k:'answer',question:a.id,choice:1}))
  cmd(p,{k:'ask',purpose:'review',index:0});answer(p)
  assert.equal(p.wrong.length,0);assert.ok(p.unlocked.includes('B'))
  for(const c of courses){
    for(let i=0;i<2;i++){
      const v=cmd(p,{k:'ask',purpose:'challenge',piece:c.relic})
      const q=v.me.quiz!.q
      assert.equal(q.level,2);assert.equal(unit(q.unit).subject,c.id)
      answer(p)
    }
    assert.ok(p.unlocked.includes(c.relic))
  }
  assert.ok(p.unlocked.includes('J'))
  assert.equal(p.stats['econ-U4'][1],4)
  cmd(p,{k:'start',target:'npc2'})
  const q=cmd(p,{k:'ask',purpose:'scout'}).me.quiz!.q
  assert.equal(q.unit,'econ-U4')
  cmd(p,{k:'skip'})
  assert.ok(!canScout(p.raid!))
})
test('玩家异步攻城 · 双方同意、快照不受改建影响、战报复仇、每日同人不重复领奖、屏蔽与退出',()=>{
  const {player,cmd,consent,travel,sync,win,db}=world(),a=player(),b=player()
  assert.throws(()=>cmd(a,{k:'start',target:b.id}),/开启|开放/)
  consent(b);consent(a)
  const roster=sync(a).roster
  assert.equal(roster.length,1);assert.ok(!('board' in roster[0]))
  assert.throws(()=>cmd(a,{k:'start',target:a.id}))
  cmd(a,{k:'start',target:b.id})
  const newb=place(HOME,1,'W')
  cmd(b,{k:'layout',board:newb,version:b.version})
  travel(a,'V')
  const v=cmd(a,{k:'finish',prank:2}),r=v.result!
  assert.equal(r.board,HOME);assert.equal(r.delta,60)
  assert.equal(b.gold,320-16-6)
  assert.equal(b.prank!.kind,2);assert.ok(a.unlocked.includes('Q'))
  assert.equal(cmd(b,{k:'replay',id:r.id}).report!.board,HOME)
  assert.equal(sync(b).me.reports[0].direction,'in')
  assert.throws(()=>cmd(a,{k:'finish',prank:2}))
  const again=win(a,b.id);assert.equal(again.delta,0)
  assert.equal(b.daily.loss,6)
  win(b,a.id,0);assert.equal(b.prank,null)
  cmd(a,{k:'start',target:b.id});consent(b,false)
  travel(a,'V');assert.equal(cmd(a,{k:'finish',prank:2}).result?.delta,0)
  consent(b)
  cmd(b,{k:'report',target:a.id,reason:ruleLabels[0],reportId:r.id})
  assert.equal(db.flags.length,1);assert.equal(sync(a).roster.length,0)
  assert.throws(()=>cmd(a,{k:'start',target:b.id}))
  cmd(b,{k:'block',target:a.id,yes:false})
  assert.equal(sync(a).roster.length,1)
})
test('守方按北京时间累计损失封顶 · 日初 10,000，依次损失 200、200、100、0',()=>{
  const {player,consent,tick,win,sync}=world(),b=player()
  b.gold=10000;tick(86400000);consent(b)
  let limit=10000
  for(const cost of [200,200,100,0]){
    const a=player();consent(a)
    const report=win(a,b.id)
    assert.equal(report.delta,60)
    limit-=cost;assert.equal(b.gold,limit)
    assert.equal(report.prank,limit===9800?1:0)
  }
  tick(6*3600000);assert.equal(sync(b).me.prank,null)
  tick(86400000);assert.equal(sync(b).me.daily.loss,0)
  consent(b,true,false)
  const a=player();consent(a);assert.equal(win(a,b.id).prank,0)
})
test('三人分工 · 顺序不限、不同城主、未过关者让位、离队贡献保留、额外学科图纸给三人',()=>{
  const {player,cmd,answer,contribute,sync}=world(),a=player(),b=player(),c=player(),d=player()
  const room=cmd(a,{k:'createTeam',mode:'split',bonus:'F'}).team!
  const join=(p:Player)=>cmd(p,{k:'joinTeam',code:room.code})
  assert.throws(()=>join(a));join(b);join(c);assert.throws(()=>join(d))
  const q=cmd(c,{k:'ask',purpose:'team'}).me.quiz!.q
  assert.equal(q.level,2);assert.equal(unit(q.unit).subject,'acc')
  answer(c);cmd(c,{k:'leaveTeam'})
  assert.throws(()=>join(c))
  const other=cmd(c,{k:'createTeam',mode:'relay',bonus:''}).team!.code
  cmd(b,{k:'leaveTeam'});join(d)
  contribute(a)
  assert.deepEqual(sync(a).team!.done,[true,false,true])
  contribute(d)
  assert.equal(c.team,other)
  for(const p of [a,c,d]){
    assert.ok(p.unlocked.includes('D')&&p.unlocked.includes('F'))
    assert.equal(p.gold,380)
    assert.equal(p.lastTeam!.code,room.code)
  }
  assert.equal(b.gold,320)
})
test('接力 · 按顺序过关、可跨日、保留已完成棒次、7 天后未完成者可替补、路线改变难度和收益',()=>{
  for(const route of ['short','long'] as const){
    const {player,cmd,tick,answer,contribute,sync}=world(),a=player(),b=player(),c=player(),d=player()
    const code=cmd(a,{k:'createTeam',mode:'relay',bonus:''}).team!.code
    for(const p of [b,c])cmd(p,{k:'joinTeam',code})
    assert.throws(()=>contribute(c));assert.throws(()=>contribute(b))
    contribute(a,route)
    assert.throws(()=>cmd(c,{k:'replace',seat:0}))
    assert.throws(()=>cmd(c,{k:'replace',seat:1}))
    tick(8*86400000);cmd(c,{k:'replace',seat:1})
    cmd(d,{k:'joinTeam',code})
    assert.equal(sync(d).team!.route,route)
    const quiz=cmd(d,{k:'ask',purpose:'team'}).me.quiz!.q
    assert.equal(quiz.level,route==='short'?2:1)
    answer(d,false);assert.throws(()=>contribute(c))
    contribute(d);tick(86400000);contribute(c)
    for(const p of [a,d,c]){
      assert.ok(p.unlocked.includes('R'))
      assert.equal(p.gold,320+(route==='short'?95:75))
      assert.equal(p.team,null)
    }
  }
})
test('本机存档 · 多人切换、重开恢复、旧窗口写入被拒、无效操作不落盘',async()=>{
  let file=''
  const store={read:()=>file,write:(_:string,v:string)=>{file=v}}
  const client=offline(store),other=offline(store)
  const a=await client.send({k:'sync'})
  const b=await client.switch!()
  assert.notEqual(a.me.id,b.me.id)
  assert.equal((await other.send({k:'sync'})).me.id,b.me.id)
  await other.send({k:'start',target:'npc1'})
  await assert.rejects(client.send({k:'drill'}),/窗口/)
  const resume=await client.send({k:'sync'})
  assert.equal(resume.me.raid?.target,'npc1')
  const before=file
  await assert.rejects(client.send({k:'move',tile:999}))
  assert.equal(file,before)
  assert.equal((await client.switch!(a.me.id)).me.raid,null)
})
test('生物 6 单元 · 整轮不重复，按稳定题号重练，原题下架仍可复习',()=>{
  const {player,cmd,answer,sync}=world(),p=player()
  for(let n=1;n<=6;n++){
    const id='bio-U'+n
    cmd(p,{k:'setup',units:[id]})
    const refs=new Set<string>()
    for(let t=0;t<entries(id).length;t++){
      const q=cmd(p,{k:'ask',purpose:'study'}).me.quiz!.q
      assert.equal(q.unit,id);assert.ok(q.zh)
      refs.add(q.stem);answer(p,t>0)
    }
    assert.equal(refs.size,entries(id).length)
  }
  const w=p.wrong[0]
  assert.ok(w.saved&&w.source.includes(':@'))
  w.source='bio-U6:@withdrawn:42'
  assert.equal(sync(p).me.wrong[0].stem,w.saved.stem)
  cmd(p,{k:'ask',purpose:'review',index:0})
  answer(p)
  assert.equal(p.wrong.length,5)
})
test('防守演练 · 不扣钱、首次守住奖励、统计路线与不同日期复领',()=>{
  const {player,cmd,tick,sync}=world(),p=player()
  const before=p.gold
  for(let day=0;day<2;day++){
    for(let i=0;i<35;i++){
      const r=cmd(p,{k:'drill'}).report!
      assert.ok(r.advice?.includes('步'));assert.ok(r.advice?.includes('机关'))
      assert.equal(r.events.at(-1)?.note,r.note)
      assert.equal(r.board,p.board)
      if(r.suggestion)assert.equal(validateBoard(place(r.board,r.suggestion.tile,r.suggestion.piece),p.unlocked),'')
      assert.ok(r.delta===0||r.delta===12&&r.stars<3)
      assert.equal(cmd(p,{k:'replay',id:r.id}).report?.advice,r.advice)
    }
    assert.equal(p.gold,before+(day+1)*12)
    assert.equal(p.reports.length,20)
    tick(86400000)
    assert.ok(!sync(p).me.daily.defended)
  }
})
test('兼容 0.3 存档 · 恢复上次保存时间和旧题翻译，只读请求不篡改保存时间',()=>{
  const {player,cmd,tick,sync}=world(),p=player()
  const old=p.lastSeen
  delete p.savedAt
  tick(4200)
  assert.equal(sync(p).me.savedAt,old)
  cmd(p,{k:'setup',units:['math-P1']})
  const recent=p.savedAt!
  assert.ok(recent>old)
  const legacy=generate('math-P1',0,123)
  delete legacy.zh
  p.quiz={q:legacy,purpose:'study'}
  const resumed=sync(p)
  assert.ok(resumed.me.quiz?.q.zh)
  assert.equal(resumed.me.quiz.q.id,legacy.id)
  assert.equal(resumed.me.savedAt,recent)
  assert.deepEqual(resumed.me.units,['math-P1'])
})

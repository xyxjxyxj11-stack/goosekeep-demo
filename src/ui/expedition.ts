import type {App} from '../app'
import {forts,MAX_AP,pieces} from '../core/board'
import {pranks,prankHelp} from '../core/raid'
import {TouchPanel,type Action} from './panel'
import {pickUnits} from './academy'
import {menuRow} from './menuRows'
import {aqua,brown,ink,navy,sub} from './paint'

export function raidList(g:App){
  const {p,f,me}=g
  const short=f.wide&&f.scale<.85
  const q=new TouchPanel(p,f,'选择出征目标',23,()=>g.close(),short?750:520)
  const next=g.hint?forts.find(d=>!me.best[d.id]):undefined
  const compact=q.f.B-q.f.T<650,inline=short&&q.w>=574
  q.head('人机群岛  ·  校徽 '+me.medals.length+' / '+forts.length,'行动力 '+MAX_AP+' 点')
  forts.forEach((dest,i)=>{
    const name='出征'+dest.name,stars=me.best[dest.id]||0
    const featured=dest===next
    const lines=p.wrap(dest.desc,q.w-(inline?294:72),14)
    const rowHeight=inline?26:compact?38:46
    q.row(rowHeight+lines.length*20,(x,y,w,h)=>{
      const pressed=p.pressed===name,cy=y+h*.5,ty=inline?cy:y+(compact?17:20)
      if(featured||pressed)p.box(x,y,w,h,14,pressed?'#f8d890':'#fff0b8','#d79332',1.6)
      else if(i&&forts[i-1]!==next)p.line([x+7,y-2,x+w-7,y-2],'#e5cda4',1)
      p.sprite(dest.icon,x+29,cy,inline?42:47)
      if(me.medals.includes(dest.id))p.sprite(46,x+44,cy+10,24)
      p.label((i+1)+'  '+dest.name,x+59,ty,17,navy,'left',true,inline?135:w-151)
      const descY=inline?cy-(lines.length-1)*10:ty+23
      lines.forEach((line,j)=>p.label(line,x+(inline?202:59),descY+20*j,14,sub,'left',false,w-(inline?292:70)))
      if(featured){
        p.box(x+w-78,ty-14,68,28,14,'#ffc452')
        p.label('出征  ›',x+w-44,ty,15,'#623318')
      }else if(stars)p.stars(x+w-47,ty,19,stars)
      else p.label('›',x+w-20,ty,23,'#896344')
      p.tap(name,x,y,w,h,()=>g.send({k:'start',target:dest.id}))
    },inline?3:compact?4:5)
  })
  const players=()=>{g.query='';g.navigate('opponents');g.send({k:'sync'},undefined,true)}
  const drill=()=>g.send({k:'drill'})
  const extra:Action[]=[]
  if(inline)extra.push(['玩家攻城',players,'paper',23],['人机试防',drill,'paper',28])
  else{
    q.space(4)
    menuRow(q,[['玩家攻城',players,23],['人机试防',drill,28]])
  }
  q.para('开启真金库即获胜，每岛首胜多得 24 金币。开库后可捡校徽，带着校徽三星撤离，首次再得 30 金币。')
  q.footer(...extra,['攻城选科',()=>pickUnits(g),'paper',21],['查看战报',()=>g.navigate('reports'),'paper',19])
  return q
}

export function camp(g:App){
  const {p,f}=g,r=g.raid!
  const q=new TouchPanel(p,f,r.stars?'战果已保留':'冒险结束',r.stars?27:30,()=>g.close(),448)
  q.row(71,(x,y,w,h)=>p.stars(x+w/2,y+h/2,57,r.stars))
  q.para(r.end||'战果已记录',ink,17,true,true)
  q.para(g.friends?.attacking?'本局切磋不扣金币。':r.stars?'结算后可在战报中回放路线。':'下次先侦察，答对可多得 2 点行动力。',sub,15,false,true)
  q.footer([g.friends?.attacking?'查看比分':r.stars?'领取奖励':'返回主城',()=>r.stars?g.finish():g.send({k:'finish',prank:0}),'honey',29])
  return q
}

const prankArt=[29,18,13,23]
export function prank(g:App){
  const {p,f}=g,r=g.raid!
  const q=new TouchPanel(p,f,r.stars+' 星结算',29,()=>g.close(),466)
  if(!r.end&&r.stars<3)q.para('结算会结束本局。想再拿一星，可返回继续冒险。',brown,14,true)
  q.head('留个小惊喜？',r.name)
  pranks.forEach((title,i)=>{
    q.row(q.f.B-q.f.T<520?49:59,(x,y,w,h)=>{
      const selected=i===g.praline,cy=y+h/2
      if(selected)p.box(x,y,w,h,12,'#dff4e8','#379080',1.4)
      else if(i&&i-1!==g.praline)p.line([x+8,y-2,x+w-8,y-2],'#e5cda4',1)
      p.sprite(prankArt[i],x+30,cy,46)
      p.label(title,x+61,cy-10,16,selected?'#13584d':ink,'left',true,w-106)
      p.label(prankHelp[i],x+61,cy+11,14,sub,'left',false,w-106)
      p.disk(x+w-23,cy,10,'#fffaf0',selected?aqua:'#bba378',1.7)
      if(selected)p.disk(x+w-23,cy,6,aqua)
      p.tap(title,x,y,w,h,()=>{g.praline=i})
    },5)
  })
  q.para(r.target.startsWith('npc')?'人机整蛊只展示在结算页。':'守方可关闭恶作剧，每天最多生效一次。已结赏的对手不再受影响。')
  q.footer(['返回',()=>g.close(),'paper'],['确认结算',()=>g.send({k:'finish',prank:g.praline}),'honey',24])
  return q
}

export function result(g:App){
  const {p,f,me}=g,r=g.result!
  const q=new TouchPanel(p,f,r.stars===3?'满星凯旋！':r.stars?'攻城成功':'冒险结束',r.stars?29:30,()=>g.clear(),464)
  q.row(q.f.B-q.f.T<510?53:78,(x,y,w,h)=>p.stars(x+w/2,y+h*.54,h*.8,r.stars),6)
  q.para(r.target.name+'  ·  '+r.note,ink,16,true,true)
  q.row(72,(x,y,w,h)=>{
    p.box(x,y,w,h,14,'#ffe9b2')
    p.sprite(24,x+31,y+h/2,44)
    p.label('获得 '+r.delta+' 金币',x+61,y+24,19,brown,'left',true,w-75)
    p.label('现有 '+me.gold+' 金币  ·  剩余 '+r.events[r.events.length-1].ap+' 点行动力',x+61,y+49,14,sub,'left',false,w-75)
  })
  if(r.medal)q.card(46,'群岛校徽  '+me.medals.length+' / '+forts.length,'奖励含 30 枚额外金币。'+(me.medals.length===1?'已解锁逃课冠军旗！':me.medals.length===forts.length?'已解锁校长荣誉章！':'去其他岛屿继续收集。'))
  if(r.prank)q.row(43,(x,y,w,h)=>{
    const cy=y+h/2
    p.sprite(prankArt[r.prank],x+31,cy,41)
    p.label(pranks[r.prank],x+61,cy,15,ink,'left')
    p.label(prankHelp[r.prank],x+w-12,cy,14,sub,'right',false,w-157)
  })
  else if(r.stars&&g.praline&&!r.target.id.startsWith('npc'))q.para('这次没有留下恶作剧，对方可能已关闭或达到今日上限。')
  if(!r.target.id.startsWith('npc')&&r.stars&&me.unlocked.includes('Q'))q.para('「监考鹅」图纸已在你的建筑工坊中。',aqua,14,true)
  if(r.stars&&me.version===1&&g.hint)q.card(20,'用金币加固城堡','城墙每格 '+pieces['#'].price+' 金币，保存后可试防。',()=>g.beginEdit('#'),'去建造 ›','teal')
  q.footer(['回到主城',()=>g.clear(),'honey'],['回放本局',()=>g.send({k:'replay',id:r.id}),'paper',28])
  return q
}

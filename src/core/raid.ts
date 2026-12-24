import {Board,GATE,MAX_AP,isTile,path,pieces,N,neighbours,counts,place,validateBoard,xOf,yOf} from './board'

export function insist(ok:unknown,msg:string):asserts ok { if(!ok)throw new Error(msg) }
export type Step={pos:number; ap:number; stars:number; note:string; kind:'move'|'event'|'quiz'|'star'; duck?:boolean}
export type Raid={
 id:string;target:string;name:string;icon:number;board:Board;pos:number
 ap:number;stars:number;slow:number;duck:number;inflation:boolean;seen:number[]
 scout:boolean; reveal:boolean;trap:number|null;side:number;right:number;attempts:number
 events:Step[];end:string; started:number;version:number
 medalTile?:number;carrying?:boolean
}
export const pranks=['不整蛊','鹅王变小鸭','屋顶开花','插上鹅旗']
export const prankHelp=['低调带走战利品','国王今天只会嘎嘎叫','让整座主堡开出花来','蓝顶城堡换上你的旗帜']
export function createRaid(id:string,castle:{id:string;name:string;icon:number;board:Board},now:number,version=0):Raid{
  const r:Raid={id,target:castle.id,name:castle.name,icon:castle.icon,board:castle.board,pos:GATE,
    ap:MAX_AP,stars:0,slow:0,duck:0,inflation:false,seen:[],scout:false,reveal:false,
    trap:null,side:0,right:0,attempts:0,events:[],end:'',started:now,version}
  event(r,'从城门出发，先找真金库')
  return r
}
export function mask(r:Raid):Raid {
  return r.reveal||r.end? r : {...r,board:r.board.replace('F','V')}
}
export function event(r:Raid,note:string,kind:Step['kind']='event'){
  r.events.push({pos:r.pos,ap:r.ap,stars:r.stars,note,kind,duck:r.duck>0})
}
export function checkEnd(r:Raid){
  if (r.stars>=3)r.end='成功带旗撤离'
  else if(r.stars===1&&r.attempts-r.right>=2)r.end='挑战结束，一星已保留'
  else if(r.ap<=0)r.end=r.stars?'行动力耗尽，已得星级保留':'行动力耗尽，未能开库'
  if(r.end)r.trap=null
}
export function onKeep(r:Raid){return r.stars===1&&r.board[r.pos]==='K'&&!r.end}
export function canScout(r:Raid){
  return !r.end&&r.stars===0&&r.trap===null&&!r.scout&&r.side<2
}
export function passTrap(r:Raid,cleared:boolean){
  insist(r.trap!==null && !r.end,'这里没有待处理的机关')
  const tile=r.board[r.trap];r.trap=null
  if(cleared){event(r,'识破 '+pieces[tile].name+'，免受影响','quiz');return}
  const msg:Record<string,string>={
    T:'过桥费里还含了校长的下午茶',M:'走回了两格，熟悉的风景',P:'重力翻倍，之后 3 步各多耗 1 点',
    C:'嘎！变成小黄鸭，之后 2 步各多耗 1 点',E:'通胀生效，下一座收费站涨价 3 点',
    N:'绕过花粉迷宫',D:'替组员补写了两页报告',R:'队友说马上到，倒退一格',Q:'监考鹅没收了小纸条',J:'说好只睡一分钟的'
  }
  const cost=tile==='T'?2+(r.inflation?3:0):['J','R'].includes(tile)?1:['D','Q','N'].includes(tile)?2:0
  if(tile==='T')r.inflation=false
  if(tile==='E')r.inflation=true
  if(tile==='P')r.slow=3
  if(tile==='C')r.duck=2
  if(tile==='M'||tile==='R'){
    const trail=r.events.filter(s=>s.kind==='move')
    const n=tile==='M'?2:1,back=trail[trail.length-n-1]?.pos??GATE
    r.pos=back
  }
  r.ap=Math.max(0,r.ap-cost)
  event(r,msg[tile]+(cost?'  −'+cost:''))
  checkEnd(r)
}

export function moveCost(r:Raid,length:number){return length+Math.min(r.duck,length)+Math.min(r.slow,length)}
// A detour avoids visible, unspent hazards first. Undiscovered vaults must be
// equally weighted, otherwise the auto-route itself would reveal a fake.
function danger(r:Raid,i:number){
  return !!pieces[r.board[i]].hazard&&!r.seen.includes(i)
}
export function route(r:Raid,target:number,cautious=false){
  if(!cautious)return path(r.board,r.pos,target)
  if(!isTile(target)||pieces[r.board[target]].block)return null
  const score=Array<number>(N).fill(Infinity),closed=new Set<number>(),prev=Array<number>(N).fill(-1)
  score[r.pos]=0
  for(let count=0;count<N;count++){
    let n=-1
    for(let i=0;i<N;i++)if(!closed.has(i)&&(n<0||score[i]<score[n]))n=i
    if(!Number.isFinite(score[n]))return null
    if(n===target){
      const result:number[]=[]
      for(let i=n;i!==r.pos;i=prev[i])result.push(i)
      return result.reverse()
    }
    closed.add(n)
    for(const j of neighbours(n)){
      if(closed.has(j)||pieces[r.board[j]].block)continue
      const through=score[n]+1+(danger(r,j)?N:0)
      if(through<score[j]){prev[j]=n;score[j]=through}
    }
  }
  return null
}
export function compareRoutes(r:Raid,target:number,cautious:boolean){
  if(target<0||target===r.pos)return null
  const fast=route(r,target)
  if(!fast)return null
  const count=(way:number[])=>way.filter(i=>danger(r,i)).length
  const dangerCount=count(fast)
  const safer=(dangerCount&&route(r,target,true))||fast
  const canAvoid=count(safer)<dangerCount
  const chosen=cautious&&canAvoid?safer:fast
  return {chosen,cost:moveCost(r,chosen.length),hazards:count(chosen),canAvoid,extra:safer.length-fast.length}
}
export function stepTo(r:Raid,target:number,cautious=false){
  insist(!r.end && r.trap===null,'请先处理当前事件')
  insist(isTile(target)&&target!==r.pos,'点选另一个目标')
  const steps=route(r,target,cautious)
  insist(steps,'这里无法通行，请换一个目标')
  if(cautious)event(r,'选择了避开机关的路线')
  for(const n of steps) {
    const cost=moveCost(r,1)
    if(cost>r.ap){r.ap=0;event(r,'剩余行动力不足以移动');checkEnd(r);return}
    r.pos=n;r.ap-=cost
    if(r.duck)r.duck--
    if(r.slow)r.slow--
    const tile=r.board[n]
    event(r,'前进 '+(cost>1?'−'+cost:''),'move')
    if(r.stars>=1&&r.medalTile===n&&!r.carrying){
      r.carrying=true;event(r,'捡到了校徽，三星撤离即可带回！','star')
    }
    if(tile==='V'&&!r.stars){
      r.stars=1;r.reveal=true;event(r,'真金库开启！已保住一星','star');checkEnd(r);return
    }
    if(tile==='F'&&!r.seen.includes(n)){
      r.seen.push(n)
      if(r.reveal){event(r,'看穿了假金库，平安通过')}
      else{
        r.reveal=true;r.ap=Math.max(0,r.ap-2)
        event(r,'假金库！只收到一张食堂欠条  −2');checkEnd(r);return
      }
    }
    if(tile==='K'&&r.stars===1){event(r,'抵达鹅王城堡，开始夺旗挑战');checkEnd(r);return}
    if(tile==='G'&&r.stars===2){
      r.stars=3;event(r,'带旗返回城门，三星！','star');checkEnd(r);return
    }
    if(pieces[tile].hazard&&!r.seen.includes(n)&&r.ap>0){
      r.seen.push(n);r.trap=n
      event(r,'遇到'+pieces[tile].name)
      if(r.side>=2)passTrap(r,false)
      return
    }
    checkEnd(r);if(r.end)return
  }
}
export function answerRaid(r:Raid,purpose:'flag'|'scout'|'trap',good:boolean) {
  insist(!r.end,'本次冒险已结束')
  if(purpose==='flag'){
    insist(onKeep(r),'到城堡再夺旗')
    r.attempts++
    if(good)r.right++
    event(r,good?'夺旗答对一题':'鹅王摇了摇头，检查一下思路','quiz')
    if(r.right>=2){r.stars=2;event(r,'成功夺旗！两星已保留','star')}
  }else if(purpose==='scout'){
    insist(canScout(r),'本局暂时无法侦察')
    r.scout=true;r.side++
    if(good){r.reveal=true;r.ap+=2}
    event(r,good?'侦察成功，标记金库并补给 2 点':'没有发现线索，仍可选路','quiz')
  }else{
    insist(r.side<2 && r.trap!==null,'已用完应变次数')
    r.side++;passTrap(r,good)
  }
  checkEnd(r)
}
export function canQuiz(r:Raid,purpose:string){
  return !r.end&&((purpose==='flag'&&onKeep(r))||(purpose==='scout'&&canScout(r))||
          (purpose==='trap'&&r.trap!==null&&r.side<2))
}
// Computer opponent used for defensive drills. It sees identical vault exteriors.
export function drill(board:Board,seed:number,now:number) {
  const ai=createRaid('drill'+now,{id:'practice',name:'鹅队试防',icon:17,board},now)
  let rand=seed>>>0
  const chance=(n:number)=>{rand=(Math.imul(rand,1664525)+1013904223)>>>0;return rand%100<n}
  let target=-1
  for(let turns=0;turns<100&&!ai.end;turns++){
    if(ai.trap!==null){
      if(ai.side<2)answerRaid(ai,'trap',chance(66));else passTrap(ai,false)
      continue
    }
    if(onKeep(ai)){answerRaid(ai,'flag',chance(66));continue}
    if(canScout(ai)&&board.includes('F')&&chance(55)){answerRaid(ai,'scout',chance(58));continue}
    if(ai.stars===1)target=board.indexOf('K')
    else if(ai.stars===2)target=GATE
    else if(target===-1||ai.reveal||ai.pos===target){
      const visible=mask(ai).board
      const options=[visible.indexOf('V'),visible.lastIndexOf('V')]
      target=options.sort((a,b)=>path(visible,ai.pos,a)!.length-path(visible,ai.pos,b)!.length)[chance(70)?0:1]
    }
    const options=compareRoutes(ai,target,false)
    const detour=!!(options?.canAvoid&&options.extra<=2*options.hazards&&options.cost+options.extra<=ai.ap)
    stepTo(ai,target,detour)
  }
  return ai
}

// Analyse the actual visited tiles, not just the nominal shortest route.
// A proposed bottleneck must still leave a legal, winnable three-star route.
export function defenceAdvice(r:Raid){
  const opened=r.events.findIndex(s=>s.stars>0)
  const walked=r.events.slice(0,opened<0?undefined:opened).filter(s=>s.kind==='move')
  const triggers=new Set(walked.filter(s=>pieces[r.board[s.pos]].hazard).map(s=>s.pos))
  const intro=(opened<0?'攻方未开库，已走 ':'攻方开库用 ')+walked.length+' 步，途经 '+triggers.size+' 处机关。'
  const vault=r.board.indexOf('V'),dist=path(r.board,GATE,vault)!.length
  const coord=(p:number)=>'从左上数第 '+(yOf(p)+1)+' 行第 '+(xOf(p)+1)+' 列'
  const cells=[...new Set(walked.map(s=>s.pos))].filter(n=>r.board[n]==='.'||r.board[n]===':')
  let best=-1,extra=0
  if(counts(r.board,'#')<pieces['#'].max){
    for(const n of cells){
      const edited=place(r.board,n,'#'),route=path(edited,GATE,vault)
      if(route&&route.length-dist>extra&&!validateBoard(edited)){
        best=n;extra=route.length-dist
      }
    }
  }
  if(best>=0)return {suggestion:{tile:best,piece:'#'},advice:intro+'在'+coord(best)+'加一格城墙，可让开库最短路线增加 '+extra+' 步。'}
  if(counts(r.board,'T')<pieces.T.max){
    const n=cells.find(n=>!validateBoard(place(r.board,n,'T')))
    if(n!==undefined)return {suggestion:{tile:n,piece:'T'},advice:intro+'可在'+coord(n)+'放收费站，迫使走这条路的对手绕行或答题。'}
  }
  return {advice:intro+'现有最短开库路线为 '+dist+' 步。试着移远红顶金库，保存后再比较路线。'}
}

import {MAX_AP,pieces} from '../core/board'
import {compareRoutes,mask,passTrap,stepTo,type Raid} from '../core/raid'

// Only run the game rules on a private copy of the visible raid. In particular,
// a hidden vault must have the same preview whichever vault is actually real.
function copyRaid(r:Raid):Raid{
  return {...r,seen:r.seen.slice(),events:r.events.slice()}
}

export function trapEffect(r:Raid){
  const tile=r.board[r.trap!],trial=copyRaid(r)
  // Read the full charge even when the player has less than the required AP.
  trial.ap=MAX_AP
  passTrap(trial,false)
  const charge=MAX_AP-trial.ap
  const remaining=Math.max(0,r.ap-charge)
  const effect=tile==='P'?'之后 '+trial.slow+' 格每格多耗 1 点':
    tile==='C'?'变小鸭，之后 '+trial.duck+' 格每格多耗 1 点':
    tile==='E'?'下一座收费站多收 3 点':
    tile==='M'?'退回前两步的位置':
    tile==='R'?'退回上一步，另扣 '+charge+' 点':
    (tile==='T'&&r.inflation?'涨价后':'')+'另扣 '+charge+' 点'
  return {effect,charge,remaining}
}

type Plan=NonNullable<ReturnType<typeof compareRoutes>>
function preview(r:Raid,target:number,plan:Plan,cautious:boolean){
  const {chosen,cost,hazards}=plan
  const danger=chosen.filter(i=>pieces[r.board[i]].hazard&&!r.seen.includes(i))
  const trial=copyRaid(r)
  stepTo(trial,target,cautious)
  const walked=trial.events.slice(r.events.length).filter(e=>e.kind==='move')
  const last=walked[walked.length-1],stop=last?.pos??r.pos
  const tile=r.board[stop]
  const unknown=tile==='V'&&!r.stars&&r.board.indexOf('V')!==r.board.lastIndexOf('V')
  const metTrap=last?.ap>0&&danger.includes(stop)
  const exhausts=!!trial.end&&trial.stars===r.stars
  const blocked=cost>r.ap
  const remaining=trial.ap
  const before=unknown?'到库时':trial.trap!==null?'遇机关时':exhausts?'结束时':'本次剩余'
  let note:string
  if(exhausts)note=metTrap?'机关自动生效，行动力将耗尽':
    !walked.length?'不足以走下一格，行动力将耗尽':
    blocked?'行动力不足，只能走 '+walked.length+' 格，本局结束':'行动力耗尽，本局结束'
  else if(metTrap){
    const name=tile==='T'?'收费站':pieces[tile].name
    const automatic=trial.trap===null
    const effect=trapEffect({...trial,trap:stop,ap:last.ap,inflation:r.inflation}).effect
    const warning=blocked?'全程点数不足':(automatic?'':'直接通过')+effect
    note='第 '+walked.length+' 格'+(automatic?'自动触发':'停在')+name+' · '+warning
  }else if(unknown)note=(stop===target?'':'先到另一座金库 · ')+(remaining<=2?'真库得一星，假库扣 2 点后结束':'真库得一星，假库另扣 2 点')
  else if(trial.stars>r.stars)note=trial.stars===3?(trial.carrying?'三星撤离，带回校徽':'带旗回到城门，三星撤离'):(stop===target?'':'途中')+'开库得一星'+(trial.end?'，本局结束':'')
  else if(tile==='K'&&r.stars===1)note='到城堡答题夺旗 · 答对两题得两星'
  else if(trial.carrying&&!r.carrying)note='拾取校徽 · 三星撤离才能带回'
  else if(tile==='F')note='已识破假库，可以安全通过'
  else note='到达选中的格子后停下'
  return {chosen,cost,hazards,danger,steps:walked.length,stop,remaining,before,note,exhausts,blocked,cautious,unknown}
}

export function routeChoices(input:Raid,target:number){
  if(input.trap!==null||input.end||target<0)return null
  const r=mask(input),a=compareRoutes(r,target,false)
  if(!a)return null
  const options=[preview(r,target,a,false)]
  if(a.canAvoid)options.push(preview(r,target,compareRoutes(r,target,true)!,true))
  return options
}
export type RouteChoice=NonNullable<ReturnType<typeof routeChoices>>[number]

// The client replaces its view on each command. Do the path searches once per
// snapshot and target, sharing their result between the map and the controls.
const cache=new WeakMap<Raid,{target:number;options:ReturnType<typeof routeChoices>}>()
export function previewFor(r:Raid,target:number){
  if(target<0)return null
  let found=cache.get(r)
  if(!found||found.target!==target){
    found={target,options:routeChoices(r,target)}
    cache.set(r,found)
  }
  return found.options
}

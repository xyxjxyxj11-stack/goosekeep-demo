import type {App} from '../app'
import type {Step} from '../core/raid'
import {xOf,yOf} from '../core/board'
import {Item,Scene,View3D,dimension,item,project} from '../art3d/scene'
import {clamp} from './paint'

export type March={from:Step;to:Step;progress:number}
const {sin,cos,PI}=Math

// Classify exclusively from the two events already on screen. A future
// stop, the final board, or an unvisited vault must not affect the animation.
export function marchEvent({from,to}:March){
 if(from===to)return
 if(to.kind==='move')return 'step'
 if(to.kind==='star')return to.stars>from.stars?'star':'medal'
 if(from.note.startsWith('遇到'))return to.kind==='quiz'?'clear':'hit'
 if(to.note.startsWith('遇到'))return 'warn'
 if(to.note.startsWith('假金库'))return 'hit'
 if(to.note.startsWith('抵达鹅王城堡'))return 'keep'
}

export function recoil(g:App,frame:March){
 if(g.reducedMotion||marchEvent(frame)!=='hit')return 0
 const t=frame.progress
 return sin(t*PI*2)*(1-t)**2
}

function position({from,to,progress}:March){
 const dx=xOf(to.pos)-xOf(from.pos),dz=yOf(to.pos)-yOf(from.pos)
 const k=clamp(progress*1.087,0,1)
 return {dx,dz,k,x:xOf(from.pos)-4+dx*k,z:yOf(from.pos)-4+dz*k+.193}
}

export function marchFoot(g:App,v:View3D,frame:March){
 const shot=g.motion&&g.cinematic&&g.zoom===1?followMarch(g,v,frame):v
 const {x,z}=position(frame)
 return project(shot,x,.105,z)
}

// Animate exactly the committed steps, including an involuntary backwards
// jump. Recoil tilts the pawn, never its base, destination, or hit area.
export function procession(g:App,v:View3D,frame:March){
 const {to,progress}=frame,clock=g.reducedMotion?0:g.playTime
 const {dx,dz,k,x,z}=position(frame)
 const moving=dx!==0||dz!==0
 const s=clamp(sin(v.pitch)*1.28,.645,.951)
 const stride=moving&&!g.reducedMotion?sin(k*PI):0
 const bump=recoil(g,frame)
 const hop=stride*(Math.abs(dx)+Math.abs(dz)>1?.47:.184)+.028*Math.abs(sin(7*clock))+.18*Math.max(0,bump)
 const yaw=moving?Math.atan2(dx,dz):-.31+.289*sin(clock*1.969)
 const out=[
  item('guide',x,.066,z,0,.966),
  item(to.duck?'duckling':'visitor',x,.157+hop,z,yaw,s,.089*sin(clock*9.1)-.46*bump)
 ]
 if(to.stars===2)out.push(item('schoolFlag',x-.259*s,.413+hop,z-.264,0,s,.092))
 if(g.reducedMotion||progress>=1)return out
 if(moving){
  // Two low puffs kick out from the foot that pushed off, even at 4x replay.
  for(const leg of [-1,1]){
   const f=progress*.38+.09
   out.push(item('mist',x-dx*k+dz*leg*f,.11+.16*sin(progress*PI),z-dz*k-dx*leg*f,progress,.126*(1-progress)))
  }
 }
 if(marchEvent(frame)==='star'){
  for(let j=0;j<4;j++){
   const a=j*PI*.5+.42,r=.23+progress*.67
   out.push(item('loot',x+sin(a)*r,.28+4*progress*(1-progress)*(1.09+j%2*.25),z+cos(a)*r,clock*6+a,1-progress*progress))
  }
 }
 return out
}

// Both renderers use this contact time for the drop, bounce, dust and ring.
export const contact=304
export function placementLift(g:App,n:number){
 const at=g.placed.get(n)
 if(at===undefined||g.reducedMotion)return 0
 const age=clamp(g.t-at,0,534)
 if(age<contact)return (1-(age/contact)**2)*.781
 const t=(age-contact)/(534-contact)
 return Math.abs(sin(PI*t*2))*.104*(1-t)
}

export function buildingMotion(g:App,v:View3D,scene:Scene,movers:Item[],front:Item[]){
 const map=g.editor
 if(!map)return scene
 const p=g.dragPos,n=g.drag?.tile
 if(p&&n!=null&&n>=0&&map.b[n]!=='.'&&map.b[n]!==':'){
  const key=map.b[n],s=dimension(key,'build',v.pitch)*1.244
  const x=(p.x-v.x)/v.px,z=(p.y-v.y)/(v.px*Math.sin(v.pitch))
  const clock=g.reducedMotion?0:g.playTime
  const y=.467+.071*sin(clock*6.82)
  front.push(item(key,x,y,z,.114*sin(3.45*clock),s))
  if(key==='H')front.push(item('wings',x,y+s*.949,z+s*.66,0,s,clock*1.47))
 }
 if(!g.placed.size||g.reducedMotion)return scene
 const lift=(a:Item):Item=>{
  const stamp=g.placed.get(a.tile)
  if(stamp===undefined||g.t-stamp>=534)return a
  const t=clamp((g.t-stamp)/534,0,1)
  return {...a,y:a.y+placementLift(g,a.tile),yaw:a.yaw+.188*(1-t)*cos(8.4*t)}
 }
 const list=scene.list.map(lift)
 for(let j=0;j<movers.length;j++)if(movers[j].key==='wings')movers[j]=lift(movers[j])
 return {...scene,list}
}

// Move only while the player has committed to a route. At either endpoint
// this returns the exact original map projection, including its hit boxes.
export function followMarch(g:App,v:View3D,frame:March):View3D{
 const event=g.motion
 if(!event||g.reducedMotion)return v
 const p=clamp((g.t-event.start)/event.duration,0,1)
 if(p===0||p===1)return v
 const edge=clamp(Math.min(p,1-p)*3.38,0,1)
 const u=edge*edge*(3-2*edge)*Math.min(1,event.duration/1210)
 const {from,to,progress}=frame
 const x=xOf(from.pos)-4+(xOf(to.pos)-xOf(from.pos))*progress
 const z=yOf(from.pos)-4+(yOf(to.pos)-yOf(from.pos))*progress
 const shot={...v,px:v.px*(1+u*(g.f.wide?.451:.694)),pitch:v.pitch+(.664-v.pitch)*u,yaw:-.167*u,
  distance:24/Math.max(.001,u)}
 const lead=project(shot,x,.177,z)
 shot.x+=(v.x-lead.x)*u*.772;shot.y+=(v.y-lead.y)*u*.792
 return shot
}

import type {App} from '../app'
import type {Step} from '../core/raid'
import {xOf,yOf} from '../core/board'
import {Item,Scene,View3D,dimension,item,project} from '../art3d/scene'
import {clamp} from './paint'

export type March={from:Step;to:Step;progress:number}
const {sin,cos,PI}=Math

// Keep the tactical board flat for aiming. Animate the pawn along the
// exact list of server events, including an involuntary backwards jump.
export function procession(g:App,v:View3D,frame:March){
 const {from,to,progress}=frame,clock=g.playTime
 const dx=xOf(to.pos)-xOf(from.pos),dz=yOf(to.pos)-yOf(from.pos)
 const moving=dx!==0||dz!==0
 const k=clamp(progress*1.087,0,1)
 const x=xOf(from.pos)-4+dx*k,z=yOf(from.pos)-4+dz*k+.193
 const s=clamp(Math.sin(v.pitch)*1.28,.645,.951)
 const stride=moving?sin(k*PI):0
 const hop=stride*(Math.abs(dx)+Math.abs(dz)>1?.47:.184)+.028*Math.abs(sin(7*clock))
 const yaw=moving?Math.atan2(dx,dz):-.31+.289*sin(clock*1.969)
 const out=[
  item('guide',x,.066,z,0,.966),
  item(to.duck?'duckling':'visitor',x,.157+hop,z,yaw,s,.089*sin(clock*9.1))
 ]
 if(to.stars===2)out.push(item('schoolFlag',x-.259*s,.413+hop,z-.264,0,s,.092))
 if(moving){
  for(let j=0;j<3;j++){
   const f=(clock*3.482+j/3)%1
   const leg=(j%2?.1:-.1)
   out.push(item('mist',x-dx*f*.411+dz*leg,.098+f*.124,z-dz*f*.411-dx*leg,f,.109*(1-f)))
  }
 }
 if(to.kind==='star'&&progress<1){
  for(let j=0;j<8;j++){
   const a=j*PI*.25,r=.173+progress*.746
   out.push(item('loot',x+sin(a)*r,.279+sin(PI*progress)*(1.314+j%3*.136),z+cos(a)*r,clock*6+a,1-progress*.56))
  }
 }
 return out
}

export function buildingMotion(g:App,v:View3D,scene:Scene,movers:Item[],front:Item[]){
 const map=g.editor
 if(!map)return scene
 const p=g.dragPos,n=g.drag?.tile
 if(p&&n!=null&&n>=0&&map.b[n]!=='.'&&map.b[n]!==':'){
  const key=map.b[n],s=dimension(key,'build',v.pitch)*1.244
  const x=(p.x-v.x)/v.px,z=(p.y-v.y)/(v.px*Math.sin(v.pitch))
  const y=.467+.071*sin(g.playTime*6.82)
  front.push(item(key,x,y,z,.114*sin(3.45*g.playTime),s))
  if(key==='H')front.push(item('wings',x,y+s*.949,z+s*.66,0,s,g.playTime*1.47))
 }
 if(!g.placed.size)return scene
 const lift=(a:Item):Item=>{
  const stamp=g.placed.get(a.tile)
  if(stamp===undefined)return a
  const t=clamp((g.t-stamp)/534,0,1)
  const y=t<.57?(1-(t/.57)**2)*.781:Math.abs(sin((t-.57)*PI*4.65))*.237*(1-t)
  return {...a,y:a.y+y,yaw:a.yaw+.188*(1-t)*cos(8.4*t)}
 }
 const list=scene.list.map(lift)
 for(let j=0;j<movers.length;j++)if(movers[j].key==='wings')movers[j]=lift(movers[j])
 for(const [tile,start] of g.placed){
  const t=(g.t-start-251)/371
  if(t<0||t>=1)continue
  const remove=map.b[tile]==='.'
  for(let j=0;j<6;j++){
   const a=j*PI/3+tile,r=.197+.507*t
   const key=j%2||remove?'mist':'fleck'
   movers.push(item(key,xOf(tile)-4+sin(a)*r,.142+sin(PI*t)*(.214+j%3*.078),yOf(tile)-4+cos(a)*r,a+t*8,(1-t)*.155,t*4.25))
  }
 }
 return {...scene,list}
}

// Move only while the player has committed to a route. At either endpoint
// this returns the exact original map projection, including its hit boxes.
export function followMarch(g:App,v:View3D,frame:March):View3D{
 const event=g.motion!
 const p=clamp((g.t-event.start)/event.duration,0,1)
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

import type {App} from '../app'
import {GATE,path} from '../core/board'
import {clamp,type Ink,type Pt} from './paint'
import type {RouteChoice} from './routePreview'

const honey={edge:'#723b1a',light:'#ffdf59',glow:'#ffdc62'}
const mint={edge:'#104d59',light:'#6bffde',glow:'#57ffe0'}
const coral={edge:'#742533',light:'#ff9173',glow:'#ff8254'}
type Tint=typeof honey

// A small wash of reflected light. Never darken the rest of the board or
// allocate a second surface, even on a high-DPI screen.
function spot(p:Ink,x:number,y:number,r:number,tint:Tint){
  const c=p.c
  if(!c.createRadialGradient||r<=0)return
  const light=c.createRadialGradient(x,y,0,x,y,r)
  if(!light?.addColorStop)return
  light.addColorStop(0,tint.glow+'12')
  light.addColorStop(.49,tint.glow+'52')
  light.addColorStop(1,tint.glow+'00')
  p.disk(x,y,r,light)
}
function outline(p:Ink,tint:Tint,width:number){
  const c=p.c
  c.strokeStyle=tint.edge;c.lineWidth=width*1.9;c.stroke()
  c.strokeStyle=tint.light;c.lineWidth=width;c.stroke()
}

// Four short, rounded corners leave the roof or the draggable piece visible.
function corners(g:App,x:number,y:number,w:number,h:number,tint:Tint){
  const {p}=g,c=p.c,s=Math.min(w,h),r=s*.15
  const swell=g.reducedMotion?0:.018*Math.sin(g.playTime*3.7)
  const a=w*(.47+swell),b=h*(.47+swell),length=s*.285
  spot(p,x,y,s*.83,tint)
  c.beginPath()
  for(let i=0;i<4;i++){
    const sx=i%2?1:-1,sy=i<2?-1:1,u=x+sx*a,v=y+sy*b
    c.moveTo(u-sx*length,v);c.lineTo(u-sx*r,v)
    c.quadraticCurveTo(u,v,u,v-sy*r);c.lineTo(u,v-sy*length)
  }
  outline(p,tint,clamp(s*.082,2.1,3.7))
}

export function pressedBuilding(g:App){
  const {drag,p}=g
  if(g.modal||g.panorama||!p.pressed||drag?.kind!=='tap')return
  // At this point only the scene's original touch areas have been registered.
  // Picking the actual hit also disambiguates buildings with identical names.
  const hit=p.hit(drag.start)
  if(hit?.label===p.pressed)corners(g,hit.x+hit.w/2,hit.y+hit.h/2,hit.w+6,hit.h+6,honey)
}

function ringTile(g:App,n:number,tint:Tint){
  const m=g.geo,{x,y}=m.point(n)
  corners(g,x,y,m.dx,m.dy,tint)
}
export function editFocus(g:App,landing:number){
  const {editor:e,drag:d,geo:m,p}=g
  if(!e)return
  const editing=d?.kind==='edit'
  if(e.tool!=='move'){
    if(editing&&d.last>=0)ringTile(g,d.last,e.b[d.last]===e.tool?mint:coral)
    return
  }
  const source=g.dragPos&&d?d.tile:e.sel
  if(source>=0)ringTile(g,source,honey)
  if(!editing)return
  const dest=g.dragPos?landing:d.tile
  if(dest<0||source===dest)return
  if(source<0){
    if(dest===GATE)ringTile(g,dest,coral)
    else if(!'.:'.includes(e.b[dest]))ringTile(g,dest,honey)
    return
  }
  // Occupied squares may be exchanged. Only the fixed gate rejects a move.
  const invalid=dest===GATE,tint=invalid?coral:mint,tile=m.point(dest)
  ringTile(g,dest,tint)
  const x=tile.x+m.dx*.33,y=tile.y+m.dy*.32,r=clamp(Math.min(m.dx,m.dy)*.24,7,13)
  p.disk(x,y,r,tint.edge,tint.light,1.7)
  const c=p.c
  c.beginPath()
  c.moveTo(x-.45*r,y-(invalid?.44:0)*r)
  if(invalid){
    c.lineTo(x+.45*r,y+.44*r);c.moveTo(x+.45*r,y-.44*r);c.lineTo(x-.45*r,y+.44*r)
  }else{c.lineTo(x-.11*r,y+.36*r);c.lineTo(x+.51*r,y-.41*r)}
  c.lineWidth=r*.28;c.strokeStyle='#fff9df';c.stroke()
}

// The stationary player's base uses the same ground projection as the piece.
// The committed walk, including camera motion and recoil, belongs to raid-fx.
export function restingGoose(g:App,foot:Pt,size:number){
  const {p,geo:m}=g,c=p.c
  const s=Math.min(size,m.dy*1.55)
  if(s<8)return
  const r=s*(g.reducedMotion?.56:.56+.025*Math.sin(g.playTime*3.2))
  c.save();c.translate(foot.x,foot.y);c.scale(1,clamp(m.dy/m.dx*.6,.31,.57))
  c.beginPath();c.arc(0,0,r,-.34,Math.PI+.34)
  outline(p,mint,clamp(s*.087,2.6,4.3));c.restore()
}

// Keep only the current projection per game. Routes come from the visible
// preview, never a fresh search through a defender's undisclosed map.
type Projection={
  plan?:RouteChoice;board?:string;origin:number;x:number;y:number;dx:number;dy:number;three:boolean
  line:number[];dots:number[];distance:number[];steps:number
}
const routes=new WeakMap<App,Projection>()
function projected(g:App,plan?:RouteChoice){
  const m=g.geo,board=plan?undefined:g.editor!.b,origin=plan?g.raid!.pos:GATE
  const {x,y}=m.grid,{dx,dy}=m,three=g.three,prev=routes.get(g)
  if(prev&&prev.plan===plan&&prev.board===board&&prev.origin===origin&&prev.x===x&&prev.y===y&&
    prev.dx===dx&&prev.dy===dy&&prev.three===three)return prev
  const way=plan?plan.chosen:path(board!,GATE,board!.indexOf('V'))||[]
  const steps=plan?plan.steps:way.length
  const points=[m.point(origin),...way.map(m.point)],line:number[]=[],distance=[0]
  for(let i=0;i<=steps;i++){
    let {x:u,y:v}=points[i]
    const near=points[i?i-1:1]
    if(steps&&(!i||i===steps)){
      const trim=i===steps?(steps===1?.26:.43):steps===1?.44:plan&&three&&near.y<v?.93:.46
      u+=(near.x-u)*trim;v+=(near.y-v)*trim
    }
    if(i)distance.push(distance[i-1]+Math.hypot(u-line[2*i-2],v-line[2*i-1]))
    line.push(u,v)
  }
  // Leave space around both end markers, even one square apart.
  const dots:number[]=[]
  for(let i=steps+1;i<points.length;i++){
    const a=points[i-1],b=points[i],first=i===steps+1,last=i===points.length-1
    const count=first&&last?2:3
    for(let j=1;j<=count;j++){
      const k=j/count
      if(first&&k<.5||last&&k>.5)continue
      dots.push(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k)
    }
  }
  const trace={plan,board,origin,x,y,dx,dy,three,line,dots,distance,steps}
  routes.set(g,trace)
  return trace
}

// Sample by screen distance so that the highlight travels at a constant
// speed around corners, including on a vertically compressed phone grid.
function chase(g:App,route:Projection,s:number,tint:Tint){
  const {line,distance,steps,plan}=route,total=distance[steps]
  if(g.reducedMotion||total<1)return
  const dt=plan?Math.max(0,(g.t-g.previewAt)*.001):g.playTime
  const seconds=clamp(steps*.225,.67,3.45)
  const head=dt%(seconds+.53)/seconds*total
  for(let j=2;j>=0;j--){
    const d=head-j*s*.153
    if(d<0||d>total)continue
    let i=1
    while(i<steps&&distance[i]<d)i++
    const f=(d-distance[i-1])/(distance[i]-distance[i-1]),k=i*2
    const x=line[k-2]+f*(line[k]-line[k-2]),y=line[k-1]+f*(line[k+1]-line[k-1])
    if(!j)spot(g.p,x,y,s*.43,tint)
    g.p.disk(x,y,s*(.118-.032*j),j?tint.light:'#fffef4',j?'':tint.edge,1.1)
  }
}
function travel(g:App,route:Projection,s:number,tint:Tint){
  const {p}=g,{line,steps}=route
  if(!steps)return
  p.line(line,tint.edge,clamp(s*.258,5.3,14))
  p.line(line,tint.light,clamp(s*.175,3.4,10))
  // Permanent arrowheads make the direction legible with motion disabled.
  let arrow=-1
  for(let i=1;i<steps;i++){
    const k=i*2,x=line[k],y=line[k+1]
    if(i===arrow+1||line[k-2]!==line[k+2]&&line[k-1]!==line[k+3]){
      p.disk(x,y,clamp(s*.069,1.7,4),tint.edge);continue
    }
    arrow=i
    const u=Math.sign(line[k+2]-x),v=Math.sign(line[k+3]-y),r=clamp(s*.105,2.4,5.5)
    p.line([x-r*u-r*v,y-r*v+r*u,x+r*u*.52,y+r*v*.52,x-r*u+r*v,y-r*v-r*u],tint.edge,r*.58)
  }
  chase(g,route,s,tint)
}

export function routeLight(g:App,plan?:RouteChoice){
  const {p,geo:m}=g,s=Math.min(m.dx,m.dy)
  const trace=projected(g,plan),{dots,steps}=trace
  if(!steps&&!dots.length)return
  const tint=plan?.cautious?mint:honey
  // Only animate the solid part. Beyond the stop the route may change.
  for(let i=0;i<dots.length;i+=2)
    p.disk(dots[i],dots[i+1],clamp(s*.067,1.65,4),'#fff4ce','#74442c',1.1)
  // The 3D pass has already painted the pawn. On shallow views its cap
  // extends into the row above. Cut a reverse-wound hole in just the path.
  const shield=plan&&g.three&&m.dy<m.dx*.72&&steps>0,c=p.c
  if(shield){
    const a=m.point(g.raid!.pos),y=a.y-m.dx*.32,r=m.dx*.37
    c.save();c.beginPath();c.rect(0,0,g.f.w,g.f.h)
    c.moveTo(a.x+r,y);c.arc(a.x,y,r,0,-Math.PI*2,true);c.clip()
  }
  travel(g,trace,s,tint)
  if(shield)c.restore()
  if(plan&&steps<plan.chosen.length&&steps>0)ringTile(g,plan.stop,coral)
  if(plan)ringTile(g,g.target,tint)
  else if(g.editor!.sel<0&&!g.dragPos)ringTile(g,g.editor!.b.indexOf('V'),tint)
}

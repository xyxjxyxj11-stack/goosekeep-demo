import type {App} from '../app'
import {xOf,yOf} from '../core/board'
import {lens} from './diorama'
import {contact,marchEvent,marchFoot,recoil,type March} from './motion'
import {clamp,type Ink} from './paint'

const {sin,cos,PI}=Math
const tau=PI*2
type Cue=NonNullable<ReturnType<typeof marchEvent>>

export function flatPawnPose(g:App,frame:March,size:number){
 const {from,to,progress}=frame,a=g.geo.point(from.pos),b=g.geo.point(to.pos)
 const k=Math.min(progress*1.28,1)
 const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k
 const jump=g.reducedMotion?0:sin(k*PI)*size*.15-sin(g.t*.005)*1.2+recoil(g,frame)*size*.19
 return {x,y,cy:y-size*.36-jump}
}

function ring(p:Ink,x:number,y:number,size:number,t:number,color:string){
 const c=p.c,r=size*(.39+.47*t*(2-t)),line=clamp(size*.064,1.75,3.4)
 c.save();c.translate(x,y);c.scale(1,.52);c.globalAlpha*=1-t*t
 // The front arc hugs the footprint. Drawing the far half over a composited
 // 3D actor would leave a line across its face.
 c.beginPath();c.arc(0,0,r,-.55,PI+.55)
 c.strokeStyle=color;c.lineWidth=line*2.1;c.stroke()
 c.strokeStyle='#fff9cc';c.lineWidth=line;c.stroke()
 c.restore()
}
function glint(p:Ink,x:number,y:number,r:number,color:string){
 p.line([x-r,y,x-r*.23,y-r*.22,x,y-1.3*r,x+r*.23,y-r*.22,x+r,y,x+r*.23,y+r*.22,x,y+1.3*r,x-r*.23,y+r*.22],
  color,1.3,'#fffada')
}
function dust(p:Ink,x:number,y:number,s:number,t:number,n:number){
 const c=p.c
 c.save();c.globalAlpha*=(1-t*t)*.87
 for(let i=0;i<n;i++){
  const a=tau*i/n,r=s*(.42+.46*t),u=x+r*cos(a),v=y+.39*r*sin(a)-s*t*(1-t)*(.47+i%3*.21)
  p.disk(u,v,s*(.134-.065*t),i%2?'#fff3c3':'#f4cb85','#915e3180',1)
 }
 c.restore()
}

function placement(g:App){
 const {geo,p,editor}=g
 if(!editor||g.reducedMotion)return
 let shown=0
 for(const [tile,start] of g.placed){
  const clear=editor.b[tile]==='.',flat=clear||editor.b[tile]===':'
  const t=(g.t-start-(flat?0:contact))/320
  if(t<0||t>=1)continue
  const a=geo.point(tile),x=a.x,y=a.y+geo.dy*.18,s=clamp(geo.dx,23,73)
  if(!clear)ring(p,x,y,s,t,'#c97924')
  dust(p,x,y,s,t,6)
  // A dragged wall can commit dozens of cells at once. Bound the work
  // without adding a particle history or retaining anything past this frame.
  if(++shown===4)break
 }
}

function stride(p:Ink,frame:March,x:number,y:number,s:number,live:boolean){
 const {from,to,progress:t}=frame,dx=xOf(to.pos)-xOf(from.pos),dy=yOf(to.pos)-yOf(from.pos)
 if(!dx&&!dy)return
 const c=p.c
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx)+PI/2)
 const d=s*(.54+t*.35),sign=(to.pos%2?1:-1)
 if(!live)dust(p,0,d,s*.53,t,3)
 // A single three-toed print, alternating feet as the goose crosses tiles.
 c.translate(sign*s*.165,d);c.scale(s*.143,s*.143)
 c.globalAlpha*=sin(PI*t)
 p.line([-.52,.65,-1,-.55,-.3,-.34,0,-1,.3,-.34,1,-.55,.52,.65,0,.87],'#9b5423',.27,'#ffe28a')
 c.restore()
}

function badge(g:App,type:Cue,x:number,y:number,s:number,t:number,lost:number){
 const {p,f,reducedMotion:quiet}=g
 const c=p.c,reward=type==='star'||type==='medal'||type==='keep',clear=type==='clear'
 const color=reward?'#d77c14':clear?'#167a67':'#ac3527'
 const accent=reward?'#ffcf42':clear?'#74ffe2':'#ff7142'
 const pop=quiet?1:clamp(.66+3.9*t,.66,1)+.123*sin(PI*clamp(t*2.1,0,1))
 const r=clamp(s*.278,Math.max(11,10/f.scale),18)*pop
 if(!quiet){
  ring(p,x,y,s,t,color)
  c.save();c.globalAlpha*=1-t*t
  const count=reward?6:4
  for(let i=0;i<count;i++){
   const a=reward?i*tau/count:(i%2?PI:0)+(i<2?-.7:.28),d=s*(.55+.36*t)
   const u=x+cos(a)*d,v=y-s*.37+sin(a)*d*.8
   if(reward)glint(p,u,v,s*(.063+.04*sin((i*.2+t)*PI)),color)
   else{
    p.line([u,v,u+cos(a)*s*.19,v+sin(a)*s*.19],color,4.7)
    p.line([u,v,u+cos(a)*s*.19,v+sin(a)*s*.19],accent,2.6)
   }
  }
  c.restore()
 }
 // Keep the pawn's face and the event readable even at the top of the map.
 const high=y-s*(quiet?1.31:1.23+.32*t)
 const side=high-r<f.T+f.capsule+72
 const bx=side?x+s*(x>f.w/2?-.92:.92):x,by=side?y-s*.34:high
 c.globalAlpha*=quiet?1:clamp((1-t)*5,0,1)
 p.disk(bx,by+1.5,r+1,'#47311d96')
 p.disk(bx,by,r,reward?'#884715':color,'#ffedab',2)
 if(reward)p.sprite(type==='star'?27:type==='medal'?46:23,bx,by,r*2.04)
 else if(clear)p.line([bx-r*.52,by,bx-r*.16,by+r*.33,bx+r*.55,by-r*.43],'#e7fff0',r*.24)
 else p.label(lost?'−'+lost:'!',bx,by,1.53*r,'#fff8e6','center',true,1.7*r)
}

// A trap or flag quiz resolves under a modal, outside a movement sequence.
// Arm one cue only while that question is open. A restored game, unchanged
// answer, later assault or replay cannot trigger a stale award.
const questions=new WeakMap<App,{id:string;count:number;start?:number}>()
function answered(g:App):March|undefined{
 const r=g.raid
 if(!r||g.motion||g.replay||g.target>=0){questions.delete(g);return}
 const q=g.me.quiz
 if(g.page==='quiz'&&(q?.purpose==='trap'||q?.purpose==='flag')){
  const old=questions.get(g)
  if(old?.id!==r.id||old.count!==r.events.length)questions.set(g,{id:r.id,count:r.events.length})
  return
 }
 const prev=questions.get(g)
 if(!prev||g.page==='feedback')return
 if(g.modal||prev.id!==r.id||r.events.length<=prev.count){questions.delete(g);return}
 const t=(g.t-(prev.start??=g.t))/455
 if(t>=1){questions.delete(g);return}
 return {from:r.events[r.events.length-2],to:r.events[r.events.length-1],progress:t}
}

export function raidFX(g:App,live:boolean|undefined,frame:March|null){
 if(g.editor){placement(g);return}
 if(!frame){questions.delete(g);return}
 const event=answered(g)??frame
 if(g.modal||event.progress>=1||g.replay?.paused)return
 const type=marchEvent(event)
 if(!type||g.reducedMotion&&type==='step')return
 const {p,geo}=g,c=p.c
 const foot=live?marchFoot(g,lens(g,geo),frame):flatPawnPose(g,frame,0)
 const s=clamp('px' in foot?foot.px:geo.dx,26,75)
 const x=foot.x,y=foot.y+(live?0:geo.dy*.18)
 c.save()
 if(type==='step')stride(p,event,x,y,s,!!live)
 else badge(g,type,x,y,s,event.progress,Math.max(0,event.from.ap-event.to.ap))
 c.restore()
}

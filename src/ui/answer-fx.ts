import type {App} from '../app'
import {TouchPanel,type Popup} from './panel'
import {aqua,clamp,red,type Ink} from './paint'

// Quiz panels are rebuilt on every draw. Their popup survives scrolling,
// translation and keyboard input, and is replaced on the next question.
const starts=new WeakMap<Popup,{event:number|string;at:number}>()
function progress(g:App,event:number|string,ms:number){
  const popup=g.modal
  if(!popup||g.reducedMotion)return 1
  let clock=starts.get(popup)
  if(!clock||clock.event!==event){
    clock={event,at:g.t}
    starts.set(popup,clock)
  }
  const t=clamp((g.t-clock.at)/ms,0,1)
  if(t<1)g.live()
  return t
}
const rise=(t:number)=>1-(1-clamp(t,0,1))**3

// Before grading this only sees the selected index, never the solution.
export function selectionTime(g:App){
  return g.chosen<0?1:progress(g,g.chosen,245)
}
export function selectionOutline(p:Ink,t:number,x:number,y:number,w:number,h:number){
  if(t>=1)return
  const c=p.c,k=rise(t),inset=4-5*k
  c.save()
  c.globalAlpha*=.9*(1-t)
  p.box(x+inset,y+inset,w-2*inset,h-2*inset,12-inset,'','#35c6ac',2.3)
  p.disk(x+24,y+h/2,15+5*k,'','#239c89',2)
  c.restore()
}

function gleam(p:Ink,x:number,y:number,r:number,color:string){
  const b=r*.28
  p.line([x,y-r,x+b,y-b,x+r,y,x+b,y+b,x,y+r,x-b,y+b,x-r,y,x-b,y-b],'',0,color)
}

export class AnswerPanel extends TouchPanel {
  private t:number
  constructor(g:App,private good:boolean){
    super(g.p,g.f,good?'答对了！':'再看一步',good?27:31,()=>g.afterAnswer(),g.f.wide&&g.f.scale<.85?717:540)
    this.t=progress(g,good?'right':'wrong',good?710:940)
  }

  // Keep Panel.para's wrapping, metrics and clipping. Only the wash and
  // underline move, never the answer text or the explanation below it.
  answer(text:string,correct:boolean){
    const color=correct?aqua:red,size=correct?16:15,at=this.rows.length
    this.para(text,color,size,true)
    if(this.t>=1)return
    const t=this.good?this.t:correct?(this.t-.28)/.72:this.t/.63
    if(t<0||t>=1)return
    const row=this.rows[at],draw=row.draw,p=this.p
    row.draw=(x,y,w,h)=>{
      const c=p.c,k=rise(t*2.4),underline=y+size*1.48+.5
      c.save()
      c.globalAlpha*=Math.min(1,(1-t)*2)
      p.box(x-2,y-2,(w+4)*k,h+4,6,correct?'#c9f2dc':'#ffd9c4')
      p.line([x+3,underline,x+3+Math.min(80,w-6)*k,underline],color,2)
      c.restore()
      draw(x,y,w,h)
    }
  }

  override draw(state:Popup){
    super.draw(state)
    const {t,p}=this,b=state.body
    if(!b||t>=1||this.width<220)return
    // TouchPanel rescales the entire modal on short landscape displays.
    const c=p.c,z=b.w/(this.w+6)
    c.save()
    c.translate(b.x+b.w/2,b.y-31*z)
    c.scale(z,z)
    c.globalAlpha*=Math.min(1,(1-t)*2.5)
    if(this.good){
      const span=Math.min(64,this.width/2-108)
      for(const side of [-1,1]){
        for(let i=0;i<3;i++){
          const u=clamp(t*1.2-i*.1,0,1)
          if(!u||u===1)continue
          const x=side*(54+span*rise(u)*[.92,.46,.78][i])
          const y=[-11,-7,10][i]*Math.sin(u*Math.PI*.85)
          const r=[6,8,4][i]*Math.sin(Math.PI*u)
          gleam(p,x,y,r,['#abffe2','#ffdc62','#fffae3'][i])
        }
      }
    }else{
      const x=-40+80*rise(t*2)
      p.line([-40,15,x,15],'#ffcf78',2)
      gleam(p,x,15,3.5,'#fff4ce')
    }
    c.restore()
  }
}

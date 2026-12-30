import {aqua,brown,clamp,cream,Ink,ink,navy,Skin,sub} from './paint'
export type Frame={w:number;h:number;T:number;B:number;L:number;R:number;capsule:number;scale:number;wide:boolean}
export type Popup={scroll:number;max:number;body?:{x:number;y:number;w:number;h:number}}
export type Action=[string,(()=>void)|undefined,Skin?,number?,string?]
type Line={height:number;draw:(x:number,y:number,w:number,h:number)=>void}
export class Panel {
  rows:Line[]=[]
  width:number
  w:number
  size=0
  bottom:Action[]=[]
  color:Skin='blue'
  inset=14
  constructor(public p:Ink,public f:Frame,public title:string,public icon:number,public close:()=>void,width=478){
    this.width=Math.min(width,f.R-f.L-22)
    this.w=this.width-2*this.inset
  }
  row(height:number,draw:Line['draw'],gap=9){
    this.rows.push({height,draw});this.size+=height
    if(gap)this.space(gap)
  }
  space(height=8){this.rows.push({height,draw:()=>{}});this.size+=height}
  para(text:string,color=sub,size=14,bold=false,center=false,gap=11){
    const lines=this.p.wrap(text,this.w-6,size,bold),line=size*1.48
    this.row(lines.length*line,(x,y,w)=>lines.forEach((str,i)=>this.p.label(str,x+(center?w/2:3),y+line*(i+.5),size,color,center?'center':'left',bold,w-5)),gap)
  }
  head(text:string,right=''){
    this.row(24,(x,y,w)=>{
      this.p.label(text,x+3,y+12,16,brown,'left',true,w*(right?.64:1)-6)
      if(right)this.p.label(right,x+w-3,y+12,13,sub,'right',true,w*.36)
    },6)
  }
  actions(a:Action[],h=43,gap=9){
    this.row(h,(x,y,w)=>this.actionRow(a,x,y,w,h),gap)
  }
  footer(...actions:Action[]){this.bottom=actions}
  actionRow(a:Action[],x:number,y:number,w:number,h:number){
    const g=7,bw=(w+g)/a.length-g
    a.forEach((item,i)=>this.p.btn(x+i*(bw+g),y,bw,h,...item))
  }
  card(art:number,title:string,desc:string,run?:()=>void,tag='',style:Skin='blue',minH=64,key=title){
    const p=this.p,s=art===-1?11:64
    const right=tag?Math.min(100,Math.max(58,tag.length*13+18)):10
    const lines=desc?p.wrap(desc,this.w-s-13,13,false):[]
    const h=Math.max(minH,lines.length*19+41)
    this.row(h,(x,y,w)=>{
      const pressed=p.pressed===key
      p.box(x,y,w,h,13,pressed?'#f4d499':'#fffaf0','#dbb779',1.4)
      if(art!==-1)p.tileArt(art,x+32,y+h*.5,50)
      p.label(title,x+s,y+20,16,ink,'left',true,w-s-right-6)
      lines.forEach((str,i)=>p.label(str,x+s,y+43+i*19,13,sub,'left',false,w-s-8))
      if(tag){
        const c=style==='red'?'#ad4227':style==='teal'?aqua:style==='honey'?'#995919':style==='quiet'?sub:navy
        const bg=style==='red'?'#ffdcd0':style==='teal'?'#ddf4de':style==='honey'?'#ffe5a5':style==='quiet'?'#ecdfc5':'#d9edf4'
        p.box(x+w-right,y+8,right-8,24,10,bg)
        p.label(tag,x+w-right/2-4,y+20,13,c,'center',true,right-14)
      }
      if(run)p.tap(key,x,y,w,h,run)
    })
  }
  draw(state:Popup){
    const {p,f,width,icon,title,rows,bottom}=this,c=p.c
    const footer=bottom.length?66:8,cap=54
    const space=f.B-f.T-18
    const h=Math.min(this.size+cap+footer+10,space)
    const x=(f.R+f.L-width)*.5,y=f.T+(f.B-f.T-h)*.5
    p.stop()
    c.fillStyle='rgba(8,28,44,.57)';c.fillRect(0,0,f.w,f.h)
    p.box(x-2,y+6,width+4,h,23,'rgba(9,27,37,.4)')
    p.box(x-1,y+1,width+2,h,22,'#af6739','#482a28',3)
    p.box(x,y-1,width,h-4,21,p.grad(y,h,'#fff9e4','#ffedc9'),'#ffd283',3)
    p.box(x-2,y-2,width+4,54,18,'#bc7938','#603720',2.5)
    p.box(x,y-3,width,51,17,p.grad(y,50,'#307c99','#20455e'),'#ffd67c',2.2)
    p.box(x+7,y+1,width-14,20,14,'rgba(255,255,255,.08)')
    if(icon>=0)p.sprite(icon,x+28,y+21,43)
    p.label(title,x+width/2,y+23,21,cream,'center',true,width-110,'#142f46',3.5)
    p.cross(x+width-25,y+23,35,this.close)
    const body={x:x+this.inset-3,y:y+cap,w:this.w+6,h:h-cap-footer}
    state.body=body;state.max=Math.max(0,this.size+10-body.h)
    if(state.max<.01)state.max=0
    state.scroll=clamp(state.scroll,0,state.max)
    c.save()
    p.path(body.x,body.y,body.w,body.h,4);c.clip()
    p.clipTo=body
    let ry=body.y+8-state.scroll
    for(const row of rows){
      if(ry+row.height>body.y&&ry<body.y+body.h)row.draw(x+this.inset,ry,this.w,row.height)
      ry+=row.height
    }
    c.restore();p.clipTo=null
    if(state.max>0){
      const bar=Math.max(20,body.h*body.h/(state.max+body.h))
      p.box(x+width-9,body.y,3.5,body.h,2,'#e5cb91')
      p.box(x+width-9,body.y+(body.h-bar)*state.scroll/state.max,3.5,bar,2,'#99623b')
    }
    if(bottom.length){
      p.line([x+12,y+h-footer,x+width-12,y+h-footer],'#dab877',1.3)
      this.actionRow(bottom,x+this.inset,y+h-footer+8,this.w,44)
    }
  }
}

// The landscape map can zoom out further than readable quiz text. Scale the
// entire panel (including its clipped hit boxes and scroll offsets) together.
export class TouchPanel extends Panel {
  private factor:number
  constructor(p:Ink,f:Frame,title:string,icon:number,close:()=>void,width=478){
    const z=f.wide?Math.max(1,.85/f.scale):1
    const fit=z===1?f:{...f,w:f.w/z,h:f.h/z,T:f.T/z,B:f.B/z,L:f.L/z,R:f.R/z,capsule:f.capsule/z,scale:f.scale*z}
    super(p,fit,title,icon,close,width)
    this.factor=z
  }
  override draw(state:Popup){
    const z=this.factor
    if(z===1)return super.draw(state)
    const view:Popup={scroll:state.scroll/z,max:0}
    const {p}=this
    p.c.save();p.c.scale(z,z)
    super.draw(view)
    p.c.restore()
    for(const b of p.hits){b.x*=z;b.y*=z;b.w*=z;b.h*=z}
    const b=view.body!
    state.body={x:b.x*z,y:b.y*z,w:b.w*z,h:b.h*z}
    state.scroll=view.scroll*z;state.max=view.max*z
  }
}

export type Pt={x:number;y:number}
export type Box=Pt&{w:number;h:number}
export type Area=Box&{label:string;on:()=>void;sound?:Sound}
export type Sound='tap'|'place'|'win'|'right'|'wrong'|'step'
export type Rect=Box & {r:number}
export type Skin=keyof typeof fills
export const ink='#3c302b',navy='#173c54',brown='#753a24',cream='#fff4ce',sub='#87634b',aqua='#1f837a',red='#ae4332',gold='#ffd55b'
export const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))
export const inside=(p:Pt,b:Box)=>p.x>=b.x&&p.y>=b.y&&p.x<=b.x+b.w&&p.y<=b.y+b.h
export const dist=(a:Pt,b:Pt)=>Math.hypot(a.x-b.x,a.y-b.y)
export const fills={
  blue:['#5abde0','#2777aa','#14527e','#a2e6fb','#103759','#fffbe9'],
  teal:['#48cdbc','#1c9385','#11685f','#a2f1d4','#104943','#fffbe9'],
  honey:['#ffdb64','#ffac30','#c0681c','#fff29a','#823c1e','#602e14'],
  red:['#ff9261','#e34c34','#a02e26','#ffce89','#752224','#fffbea'],
  paper:['#fff9e8','#ffe6b5','#d3a76a','#ffffff','#b58551','#6a452a'],
  quiet:['#e8decc','#dac5a8','#b49573','#fff8d7','#a37d53','#846343'],
  navy:['#285875','#153650','#092539','#5485a4','#0b263b','#fff6d8']
}
export type DrawCtx=CanvasRenderingContext2D
const fontName='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",system-ui,sans-serif'
const fontKey=(font:number,bold:boolean)=>(bold?'bold ':'')+font.toFixed(1)+'px '+fontName
import type {Landscape} from './diorama'
export class Ink {
  landscape?:Landscape
  hits:Area[]=[]
  clipTo:Box|null=null
  pressed=''
  constructor(public c:DrawCtx,public assets:CanvasImageSource[]){}
  stop(){this.hits=[];this.clipTo=null}
  tap(label:string,x:number,y:number,w:number,h:number,on:()=>void,sound?:Sound){
    if(this.clipTo){
      const b=this.clipTo
      const right=Math.min(x+w,b.x+b.w),bottom=Math.min(y+h,b.y+b.h)
      x=Math.max(b.x,x);y=Math.max(b.y,y)
      w=right-x;h=bottom-y
    }
    if(w>2&&h>2)this.hits.push({label,x,y,w,h,on,sound})
  }
  hit(pt:Pt){for(let i=this.hits.length-1;i>=0;i--)if(inside(pt,this.hits[i]))return this.hits[i]}
  grad(y:number,h:number,a:string,b:string){
    const g=this.c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  path(x:number,y:number,w:number,h:number,r=10){
    const c=this.c
    r=Math.max(0,Math.min(w*.5,h*.5,r))
    c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r)
    c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
    c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()
  }
  box(x:number,y:number,w:number,h:number,r:number,fill:string|CanvasGradient,stroke='',width=1){
    const c=this.c
    if(w<=0||h<=0)return
    this.path(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  disk(x:number,y:number,r:number,fill:string|CanvasGradient,stroke='',width=1){
    const c=this.c
    c.beginPath();c.arc(x,y,r,0,Math.PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  oval(x:number,y:number,rx:number,ry:number,color:string){
    const c=this.c
    c.save();c.translate(x,y);c.scale(rx,ry);this.disk(0,0,1,color);c.restore()
  }
  line(xs:number[],color:string,width=2,fill=''){
    const c=this.c
    c.beginPath();c.moveTo(xs[0],xs[1])
    for(let i=2;i<xs.length;i+=2)c.lineTo(xs[i],xs[i+1])
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  }
  label(str:string,x:number,y:number,size:number,color=ink,align:CanvasTextAlign='center',bold=true,max=9999,stroke='',line=3){
    const c=this.c
    c.font=fontKey(size,bold)
    if(max<9000){
      const width=c.measureText(str).width
      if(width>max)c.font=fontKey(size*max/width,bold)
    }
    c.textAlign=align;c.textBaseline='middle'
    if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.strokeText(str,x,y)}
    c.fillStyle=color;c.fillText(str,x,y)
  }
  wrap(str:string,w:number,size=15,bold=false){
    const c=this.c
    c.font=fontKey(size,bold)
    const lines:string[]=[]
    for(const hard of str.split('\n')){
      let text=''
      const words=hard.match(/[A-Za-z0-9_/%+.$,^(=:⁻³²-]+|./gu)||[]
      for(const word of words){
        if(text&&c.measureText(text+word).width>w&&!/^[。，：；！、.？?）)}]$/.test(word)){
          lines.push(text.trim());text=''
        }
        text+=word
      }
      lines.push(text.trim())
    }
    return lines
  }
  sprite(id:number,x:number,y:number,w:number,h=w){
    if(id<0)return
    const cell=224
    this.c.drawImage(this.assets[2],id%8*cell,Math.floor(id/8)*cell,cell,cell,x-w/2,y-h/2,w,h)
  }
  tileArt(id:number,x:number,y:number,size:number){
    if(id===-3)this.wall(x,y+size*.22,size*.9,size*.65)
    else if(id===-2)this.sprite(33,x,y,size,size*.9)
    else this.sprite(id,x,y,size)
  }
  wall(x:number,base:number,w:number,h:number){
    this.c.drawImage(this.assets[2],7,4*224+36,210,157,x-w*.514,base-h,w*1.028,h*1.09)
  }
  back(x:number,y:number,w:number,h:number,skin:Skin,r=12,d=4){
    const [a,b,base,light,dark]=fills[skin]
    this.box(x,y+2,w,h,r,'rgba(36,27,25,.23)')
    this.box(x,y,w,h,r,base,dark,2)
    this.box(x+1.1,y+1,w-2.2,h-d-1,r-1,this.grad(y,h-d,a,b),light,1.25)
    this.box(x+4,y+3,w-8,(h-d)*.32,r*.64,'rgba(255,255,255,.085)')
  }
  btn(x:number,y:number,w:number,h:number,text:string,on:(()=>void)|undefined,skin:Skin='blue',art=-1,label=text){
    const sty=on?skin:'quiet',bump=label===this.pressed?2:0
    const cy=y+h/2-1+bump
    this.back(x,y+bump,w,h-bump,sty,Math.min(13,h*.28),4-bump)
    let tx=x+w/2,limit=w-14
    if(art!==-1){
      const s=Math.min(h*.78,w*.32);tx+=s*.43;limit-=s
      this.tileArt(art,x+7+s/2,cy,s)
    }
    const shadow=['blue','red','teal','navy'].includes(sty)
    this.label(text,tx,cy,Math.min(17,h*.383),fills[sty][5],'center',true,limit,shadow?fills[sty][2]:'',2.4)
    if(on)this.tap(label,x,y,w,h,on)
  }
  cross(x:number,y:number,s:number,on:()=>void,label='关闭'){
    this.back(x-s*.5,y-s*.5,s,s,'red',s*.38)
    for(const d of [-1,1])this.line([x-s*.175,y-1-d*s*.175,x+s*.175,y-1+d*s*.175],'#fff9d9',s*.108)
    this.tap(label,x-s*.56,y-s*.56,s*1.12,s*1.12,on)
  }
  stars(x:number,y:number,size:number,stars:number){
    for(let i=0;i<3;i++){
      const c=this.c
      c.save();if(i>=stars)c.globalAlpha*=.22
      this.sprite(27,x+(i-1)*size*1.08,y+(i===1?-size*.09:0),size*(i===1?1.05:.91))
      c.restore()
    }
  }
}

import type {App} from '../app'
import type {Geometry} from './world'
import {clamp} from './paint'
import {Theatre} from '../art3d/renderer'
import {Item,View3D,Scene,animatedItems,layout3D,pieceWidth,pieceHeight,project,airship,flightAngle,skyline} from '../art3d/scene'
import {buildingMotion,March,procession,followMarch} from './motion'
import {pieces,xOf,yOf} from '../core/board'

export const firstAngle=-.206
export const flightYaw=(clock:number,wide:boolean)=>flightAngle(clock)+(wide?.377:.234)
export function lens(g:App,m:Geometry):View3D{
 const {w,h,L,R,B,T,wide}=g.f
 if(!g.home){
  const pivot=m.point(40)
  return {w,h,px:m.dx,yaw:0,pitch:Math.asin(clamp(m.dy/m.dx,.25,.98)),...pivot}
 }
 const full=g.panorama,vertical=B-T
 const center=(L+R)/2
 const fly=g.rideMix*g.rideMix*(3-2*g.rideMix)
 const yaw=g.angle,pitch=clamp((wide?.646:.828)+g.tilt,.276,1.149)
 const edge=full?.963:1-.065*Math.sin(yaw*2)**2
 const units=wide?Math.min((R-L)/12.909,vertical/(full?12.781:13.57)):Math.min((R-L)/12.798,vertical/(full?16.01:17.04))
 const px=units*edge*g.zoom
 const x=center+g.camera.x,y=T+vertical*(wide?.471:.476)+g.camera.y
 const base={w,h,x,y,px,yaw,pitch,lift:.433,distance:23.8}
 if(fly<=0)return base
 const air=airship(g.playTime)
 const aim=flightYaw(g.playTime,wide)+g.flightTurns*Math.PI*2
 const ease=(a:number,b:number)=>a+(b-a)*fly
 const angle=ease(yaw,aim)
 return {w,h,x:ease(x,center),y:ease(y,T+vertical*.491),
  px:ease(px,Math.min((R-L)/(wide?16.3:12.1),vertical/9.768)),yaw:angle,
  pitch:ease(pitch,.131+.048*Math.cos(g.playTime*.58)),
  lift:ease(base.lift,1.992+air.y*.414),distance:ease(base.distance,16.3)}
}
export class Landscape{
 active=false
 private stage?:Theatre
 private scene?:Scene
 private lost=false
 constructor(private canvas:HTMLCanvasElement){
  this.connect()
  canvas.addEventListener?.('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.active=false})
  canvas.addEventListener?.('webglcontextrestored',()=>{this.lost=false;this.connect()})
 }
 private connect(){
  try{this.stage=new Theatre(this.canvas);this.active=true}
  catch{this.active=false}
 }
 draw(g:App,v:View3D,b:string,prank:number,step:March|null){
  if(!this.active||this.lost||!this.stage)return false
  const mode=g.home?'city':g.editor?'build':'raid'
  const hide=g.dragPos&&g.drag?g.drag.tile:-1
  const key=b+mode+prank+'/'+hide+'/'+(g.home?'free':v.pitch.toFixed(4))
  if(!this.scene||this.scene.id!==key){
   this.scene=layout3D(b,mode,v.pitch,prank,hide);this.scene.id=key
  }
  const seconds=g.playTime
  const movers=animatedItems(this.scene,seconds,g.home)
  const front:Item[]=step?procession(g,v,step):[]
  const s=buildingMotion(g,v,this.scene,movers,front)
  if(g.home)skyline(movers,v,seconds)
  if(step&&g.motion&&g.cinematic&&g.zoom===1)v=followMarch(g,v,step)
  const density=Math.min(2.65,g.p.c.canvas.width/g.f.w,Math.sqrt(2450000/(v.w*v.h)))
  try{
   if(!this.stage.draw(v,s,movers,seconds,density,false,g.home?g.twilight:0,front))return false
   if(g.home&&v.pitch<.673)this.sky(g,v)
   g.p.c.drawImage(this.canvas,0,0,v.w,v.h)
  }catch{
   this.active=false
   return false
  }
  if(g.home&&g.twilight>0)this.lights(g,v,s)
  if(g.home&&!g.panorama)this.labels(g,b,v,s)
  return true
 }
 private sky(g:App,v:View3D){
  const {p}=g,c=p.c
  const horizon=Math.max(1,v.y-v.px*(v.distance||0)*Math.tan(v.pitch))
  c.save()
  c.fillStyle=p.grad(0,horizon,'#288cee','#a5deef');c.fillRect(0,0,v.w,v.h)
  if(g.twilight>.01){
   c.globalAlpha=g.twilight
   c.fillStyle=p.grad(0,horizon,'#080f3a','#223f73');c.fillRect(0,0,v.w,v.h)
   for(let j=0;j<67;j++){
    const xx=((Math.sin(817.644*j)*19.6+v.yaw*.31831)%1+1)%1
    const a=Math.sin(g.playTime*2.76+j)
    p.disk(xx*v.w,Math.abs(Math.cos(j*619.184)*73.761%1)*horizon,.98+a*.536,'#ffefc9')
   }
  }
  c.globalAlpha=.93
  const r=Math.min(35,horizon*.181,v.h*.043),xx=v.w*(.718+.093*Math.sin(v.yaw)),yy=horizon*.522
  const glow=c.createRadialGradient(xx,yy,0,xx,yy,r*2.847)
  glow.addColorStop(.24,'#fff7d589');glow.addColorStop(1,'#ffd87600')
  p.disk(xx,yy,r*2.847,glow)
  p.disk(xx,yy,r,g.twilight>.5?'#e6fbff':'#fff8d8')
  c.restore()
 }
 private lights(g:App,v:View3D,s:Scene){
  const p=g.p,c=p.c
  if(!c.createRadialGradient)return
  c.save()
  const glow=(x:number,y:number,r:number,alpha:number)=>{
   const light=c.createRadialGradient(x,y,0,x,y,r)
   light.addColorStop(0,'#fff6c9')
   light.addColorStop(.23,'#ffc04a9a')
   light.addColorStop(1,'#ff860800')
   c.globalAlpha=g.twilight*alpha;p.disk(x,y,r,light)
  }
  for(const a of s.list){
   if(a.key==='beacon'){
    const loc=project(v,a.x,a.y+2.26*a.scale,a.z)
    const pulse=Math.max(0,Math.cos(g.t*.00196-v.yaw))**6
    glow(loc.x,loc.y,v.px*a.scale*(.699+pulse*.724),.693+pulse*.30)
   }
   if(a.key!=='G'&&a.key!=='K')continue
   if(Math.cos(v.yaw)<.11)continue
   const king=a.key==='K'
   for(const d of [-1,1]){
    const loc=project(v,a.x+a.scale*d*.471,a.y+a.scale*(king?.791:.558),a.z+a.scale*(king?.969:.274))
    glow(loc.x,loc.y,v.px*a.scale*.47,.68)
   }
  }
  const ship=airship(g.playTime)
  const flame=project(v,ship.x,ship.y+.878,ship.z)
  if(flame.k>.11)glow(flame.x,flame.y,flame.px*.737,.552+.19*Math.sin(g.playTime*2.8))
  for(let j=0;j<33;j++){
   const u=g.t*.001+j*73.2
   const vis=Math.sin(u*1.39)
   if(vis<.084)continue
   const a=project(v,(Math.cos(j*12.45)*4.8+Math.sin(u*.65)*.44),.31+.146*Math.sin(u),Math.sin(j*1.693)*4.71+.48*Math.cos(u*.82))
   glow(a.x,a.y,clamp(v.px*.19,4,13),.84*vis)
  }
  c.restore()
 }
 private labels(g:App,b:string,v:View3D,s:Scene){
  const p=g.p,sd=Math.sin(v.yaw),cd=Math.cos(v.yaw)
  const balloon=airship(g.playTime)
  const air=project(v,balloon.x,balloon.y+1.976,balloon.z)
  const size=air.px*balloon.scale
  const ticket=()=>p.tap('热气球巡游',air.x-size,air.y-size*1.26,size*2,size*3.15,()=>g.ride())
  if(air.k>=1)ticket()
  const targets=s.list.filter(t=>t.tile>=0&&t.key!=='#')
   .sort((a,b)=>(a.z-b.z)*cd+(a.x-b.x)*sd)
  const labels:Record<string,string>={K:'查看主堡',V:'查看金库',L:'进入皇家学院',G:'从城门出征',T:'查看收费站'}
  for(const part of targets){
   const n=part.tile,t=b[n],size=part.scale
   const base=project(v,part.x,part.y,part.z)
   const w=Math.max(24,(pieceWidth[t]||1)*base.px*size*.869)
   const top=project(v,part.x,part.y+(pieceHeight[t]||1.18)*size,part.z)
   const action=()=>{
    if(t==='L')g.navigate('study')
    else if(t==='G')g.navigate('raidList')
    else if(t==='K')g.navigate('profile')
    else {g.infoTile=n;g.navigate('info')}
   }
   const start=top.y+(t==='K'?(base.y-top.y)*.17:0)
   p.tap(labels[t]||pieces[t].name+' '+(n+1),base.x-w/2,start,w,Math.max(24,base.y-start+v.px*.325),action)
   if(t==='L'||t==='V'){
    const a=clamp(v.px*.647,23,38),y=top.y-a*.11
    for(let j=0;j<2;j++){
      const t0=1.89*g.t*.001+n+j*2.463
      const r=Math.max(0,Math.sin(t0))**4*a*.218
      if(r>.32){
        const x0=base.x+(j?-.47:.41)*a,y0=y+(j?.12:.268)*a
        p.line([x0-r,y0,x0-.23*r,y0-.23*r,x0,y0-r*1.23,x0+.23*r,y0-.23*r,x0+r,y0,x0+.23*r,y0+.23*r,x0,y0+r*1.23,x0-.23*r,y0+.23*r],'#f9bf4688',1,'#fffbe2')
      }
    }
    p.tap(t==='L'?'开始学习':'金币说明',base.x-.754*a,y-.64*a,a*1.51,1.28*a,action)
   }
  }
  if(air.k<1)ticket()
 }
}
export function orbitPoint(v:View3D,n:number){
 return project(v,xOf(n)-4,0,yOf(n)-4)
}

import {App,frame} from './app'
import {Landscape} from './ui/diorama'
import {offline,remote,Sender,Storage} from './client'
import {Ink,Sound} from './ui/paint'
declare const DEV_API:string
type Finger={clientX:number;clientY:number}
type Touch={touches:Finger[];changedTouches:Finger[]}
type Win={windowWidth:number;windowHeight:number;pixelRatio:number;safeArea?:{top:number;bottom:number;left:number;right:number}}
type Player={src:string;volume:number;stop():void;play():void}
declare const wx:{
 createCanvas():HTMLCanvasElement
 createImage():HTMLImageElement
 getStorageSync(k:string):string
 setStorageSync(k:string,v:string):void
 request(o:Record<string,unknown>):void
 createInnerAudioContext():Player
 getWindowInfo():Win
 getSystemInfoSync():Win
 getMenuButtonBoundingClientRect():{top:number;bottom:number}
 onWindowResize(cb:()=>void):void
 onTouchStart(cb:(e:Touch)=>void):void
 onTouchMove(cb:(e:Touch)=>void):void
 onTouchEnd(cb:(e:Touch)=>void):void
 onTouchCancel(cb:(e:Touch)=>void):void
 onShow(cb:()=>void):void
 showToast(o:{title:string;icon:string;duration?:number}):void
}
const screen=wx.createCanvas(),ctx=screen.getContext('2d')!
const store:Storage={
  read:k=>wx.getStorageSync(k)||'',
  write:(k,v)=>wx.setStorageSync(k,v)
}
const post:Sender=(url,body,token)=>new Promise((ok,fail)=>{
  wx.request({url,method:'POST',data:body,timeout:8000,
    header:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    success:(r:{data:Parameters<typeof ok>[0]})=>ok(r.data),fail:()=>fail(Error('无法连接测试服'))})
})
const tracks:Record<string,Player>={}
function sound(name:Sound){
  if(!tracks[name]){
    const tr=wx.createInnerAudioContext()
    tr.src='assets/'+name+'.wav';tr.volume=.45;tracks[name]=tr
  }
  tracks[name].stop();tracks[name].play()
}
const load=(name:string)=>new Promise<HTMLImageElement>((ok,fail)=>{
  const img=wx.createImage()
  img.onload=()=>ok(img);img.onerror=()=>fail(Error('资源未就绪 '+name));img.src='assets/'+name
})
async function start(){
  const imgs=await Promise.all(['lagoon.jpg','terrace.png','miniatures.png'].map(load))
  const p=new Ink(ctx,imgs)
  try{
    const layer=wx.createCanvas()
    if(layer!==screen)p.landscape=new Landscape(layer)
  }catch{ /* 3D atlas fallback */ }
  const g=new App(p,{
    client:DEV_API?remote(store,DEV_API,post):offline(store),sound,
    preference(name,value){const k='goosekeep.'+name;if(value!=null)store.write(k,value);return store.read(k)},
    announce(){}
  })
  function resize(){
    const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
    const w=info.windowWidth,h=info.windowHeight,a=info.safeArea
    const ratio=Math.min(2.4,info.pixelRatio||1,Math.sqrt(3400000/(w*h)))
    screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio)
    let top=a?.top||0
    try{top=Math.max(top,wx.getMenuButtonBoundingClientRect().bottom+2)}catch{top+=40}
    const f=frame(w,h,{top,bottom:a?Math.max(0,h-a.bottom):0,left:a?.left||0,right:a?Math.max(0,w-a.right):0,capsule:0})
    ctx.scale(screen.width/f.w,screen.height/f.h)
    g.resize(f)
  }
  resize();wx.onWindowResize?.(resize)
  const point=(a:Finger)=>({x:a.clientX/g.f.scale,y:a.clientY/g.f.scale})
  wx.onTouchStart(e=>{
    if(e.touches.length===1)g.pointerDown(point(e.touches[0]))
    else if(e.touches.length>=2)g.pinchTo(point(e.touches[0]),point(e.touches[1]))
  })
  wx.onTouchMove(e=>{
    if(e.touches.length>=2)g.pinchTo(point(e.touches[0]),point(e.touches[1]))
    else if(e.touches.length===1&&!g.pinch)g.pointerMove(point(e.touches[0]))
  })
  const up=(e:Touch,cancel:boolean)=>{
    if(g.pinch){if(!e.touches.length)g.pinch=null;return}
    const end=e.changedTouches[0]
    g.pointerUp(end?point(end):{x:0,y:0},cancel||!end)
  }
  wx.onTouchEnd(e=>up(e,false));wx.onTouchCancel(e=>up(e,true))
  wx.onShow(()=>{g.onResume();g.live()})
  function draw(){g.update();requestAnimationFrame(draw)}
  draw()
  await g.start()
}
start().catch(e=>wx.showToast({title:String(e.message||'启动失败'),icon:'none',duration:4000}))

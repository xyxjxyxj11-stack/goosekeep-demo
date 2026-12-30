import {App,frame} from './app'
import {Landscape} from './ui/diorama'
import {offline,remote,Sender,Storage} from './client'
import {Ink,Pt,Sound} from './ui/paint'
declare const PAGES_DEMO:boolean
declare const GAME_ASSETS:{images:string[];sounds:Record<string,string>}
const canvas=document.querySelector('canvas')!
const ctx=canvas.getContext('2d',{alpha:false})!
const access=document.getElementById('access')!
const status=document.getElementById('say')!
const loading=document.getElementById('loading')!
const prefix=PAGES_DEMO?'goosekeep.pages.':''
const store:Storage={read:k=>localStorage.getItem(prefix+k)||'',write:(k,v)=>localStorage.setItem(prefix+k,v)}
async function localNetworkClient(){
  if(location.protocol!=='http:'&&location.protocol!=='https:')return offline(store)
  try{
    const check=await fetch('/health',{cache:'no-store'})
    if(!check.ok||(await check.json()).ok!==true)return offline(store)
  }catch{return offline(store)}
  const post:Sender=async (url,body,token)=>{
    const abort=new AbortController()
    const timer=setTimeout(()=>abort.abort(),8000)
    try{
      const r=await fetch(url,{signal:abort.signal,method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)})
      return await r.json()
    }catch{throw Error('无法连接本地测试服，请检查服务与网络')}
    finally{clearTimeout(timer)}
  }
  return remote(store,'/api',post)
}
function audio(){
  const tracks:Record<string,HTMLAudioElement>={}
  return (key:Sound)=>{
    const track=tracks[key]||(tracks[key]=new Audio(GAME_ASSETS.sounds[key]))
    track.volume=.46;track.currentTime=0
    track.play().catch(()=>{})
  }
}
const load=(src:string)=>new Promise<HTMLImageElement>((ok,fail)=>{
  const image=new Image()
  image.onload=()=>ok(image);image.onerror=()=>fail(Error('美术资源未能加载'));image.src=src
})
async function start(){
  const images=await Promise.all(GAME_ASSETS.images.map(load))
  const p=new Ink(ctx,images)
  p.landscape=new Landscape(document.createElement('canvas'))
  const client=PAGES_DEMO?offline(store):await localNetworkClient()
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const g=new App(p,{
    client,sound:audio(),get reduceMotion(){return !!motion?.matches},
    announce(text){status.textContent=text},
    preference(name,value){
      const key='goosekeep.setting.'+name
      if(value!=null)store.write(key,value)
      return store.read(key)
    }
  })
  motion?.addEventListener?.('change',()=>g.live())
  function resize(){
    const a=document.getElementById('safe')!.getBoundingClientRect()
    const w=innerWidth,h=innerHeight,pixel=Math.min(devicePixelRatio||1,2.75,Math.sqrt(5200000/(w*h)))
    canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel)
    const f=frame(w,h,{top:a.y,bottom:h-a.bottom,left:a.x,right:w-a.right,capsule:0})
    ctx.setTransform(canvas.width/f.w,0,0,canvas.height/f.h,0,0)
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
    g.resize(f)
  }
  resize()
  window.addEventListener('resize',resize)
  const pointers=new Map<number,Pt>()
  const point=(e:PointerEvent)=>({x:e.clientX/g.f.scale,y:e.clientY/g.f.scale})
  const pinch=()=>{const [a,b]=Array.from(pointers.values());if(a&&b)g.pinchTo(a,b)}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,point(e))
    if(pointers.size===1)g.pointerDown(point(e));else pinch()
  })
  canvas.addEventListener('pointermove',e=>{
    if(pointers.has(e.pointerId)){
      pointers.set(e.pointerId,point(e))
      if(pointers.size>1)pinch()
      else if(!g.pinch)g.pointerMove(point(e))
    }else if(e.pointerType==='mouse'){
      canvas.style.cursor=p.hit(point(e))?'pointer':g.editor||g.raid?'crosshair':'default'
    }
  })
  function up(e:PointerEvent){
    if(!pointers.has(e.pointerId))return
    pointers.delete(e.pointerId)
    if(g.pinch){if(!pointers.size)g.pinch=null;return}
    g.pointerUp(point(e),e.type==='pointercancel')
  }
  canvas.addEventListener('pointerup',up)
  canvas.addEventListener('pointercancel',up)
  canvas.addEventListener('wheel',e=>{e.preventDefault();g.wheel(e.deltaY/g.f.scale)},{passive:false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('keydown',e=>{if(!e.altKey&&!e.ctrlKey&&!e.metaKey)g.key(e.key)})
  window.addEventListener('pageshow',()=>g.onResume())
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.onResume()})
  // Controls on the floating islands move a little every frame. Keep each
  // accessible button (and its keyboard focus) while it is still visible.
  // Never retain a hit callback, which can reference an obsolete raid.
  type Mirror={el:HTMLButtonElement;frame:number;index:number;x:number;y:number;w:number;h:number}
  const buttons=new Map<string,Mirror>()
  let frameId=0
  function mirror(){
    const scale=g.f.scale
    frameId++
    for(let i=0;i<p.hits.length;i++){
      const hit=p.hits[i],label=hit.label
      let key=label,n=0
      while(buttons.get(key)?.frame===frameId)key=label+'\u0000'+ ++n
      let current=buttons.get(key)
      if(!current){
        const el=document.createElement('button')
        el.setAttribute('aria-label',label)
        const button:Mirror={el,frame:0,index:i,x:NaN,y:NaN,w:NaN,h:NaN}
        el.onclick=()=>{
          const now=p.hits[button.index]
          if(g.busy||!now||now.label!==label)return
          g.sound('tap');now.on();g.live()
        }
        buttons.set(key,button)
        access.appendChild(el)
        current=button
      }
      current.frame=frameId
      current.index=i
      const x=hit.x*scale,y=hit.y*scale,w=hit.w*scale,h=hit.h*scale
      if(Math.round(x)!==Math.round(current.x)){current.x=x;current.el.style.left=x+'px'}
      if(Math.round(y)!==Math.round(current.y)){current.y=y;current.el.style.top=y+'px'}
      if(Math.round(w)!==Math.round(current.w)){current.w=w;current.el.style.width=w+'px'}
      if(Math.round(h)!==Math.round(current.h)){current.h=h;current.el.style.height=h+'px'}
    }
    for(const [key,button] of buttons)if(button.frame!==frameId){
      button.el.remove()
      buttons.delete(key)
    }
  }
  function draw(){
    if(g.update())mirror()
    requestAnimationFrame(draw)
  }
  loading.remove()
  draw()
  await g.start()
  // A flight link must never dismiss a saved quiz, a raid or a modal.
  if(new URLSearchParams(location.search).get('tour')==='1'&&g.view&&g.home&&!g.modal&&g.three){
    g.playTime=8.45;g.ride();g.rideMix=1
  }
}
start().catch(e=>{loading.textContent=e.message||'无法启动游戏，请重新打开'})

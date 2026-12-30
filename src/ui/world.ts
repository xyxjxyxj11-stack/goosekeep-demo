import type {App} from '../app'
import {lens,orbitPoint} from './diorama'
import {GATE,N,SIDE,pieces,xOf,yOf,at,path} from '../core/board'
import {activePrank} from '../core/model'
import type {Step} from '../core/raid'
import {previewFor,type RouteChoice} from './routePreview'
import {Box,clamp,Ink,inside,Pt} from './paint'
export type Geometry={isle:Box;grid:Box;dx:number;dy:number;center:Pt;point:(i:number)=>Pt}
export function mapLayout(g:App):Geometry{
  const {f,camera}=g
  const {wide,T,B,L,R,capsule}=f
  const short=B-T<635
  const start=T+capsule+(g.home?(wide?(short?79:93):82):70)
  const end=B-(g.home?(wide?87:100):g.editor?(short?108:140):g.raid?(B-T-capsule<520?126:110):100)
  const height=end-start
  const maxW=(R-L)*(wide?.82:1.045)
  const ratio=wide?(g.home?1.52:1.58):clamp((R-L)/height,g.home?1.02:.96,1.46)
  const size=Math.min(maxW,height*ratio)
  const ih=size/ratio
  const center={x:(R+L)/2,y:(start+end)/2+(g.home&&wide?8:0)+(!wide&&g.home?4:0)}
  const s=camera.zoom
  const wiggleX=size*(s-1)/2,wiggleY=ih*(s-1)/2
  camera.x=clamp(camera.x,-wiggleX,wiggleX)
  camera.y=clamp(camera.y,-wiggleY,wiggleY)
  const isle={x:center.x-size*s/2+camera.x,y:center.y-ih*s/2+camera.y,w:size*s,h:ih*s}
  const grid={x:isle.x+isle.w*.075,y:isle.y+isle.h*.083,w:isle.w*.85,h:isle.h*.715}
  const dx=grid.w/SIDE,dy=grid.h/SIDE
  const point=(i:number)=>({x:grid.x+(xOf(i)+.5)*dx,y:grid.y+(yOf(i)+.5)*dy})
  const layout={isle,grid,dx,dy,point,center}
  if(g.three&&g.home){
    const v=lens(g,layout)
    layout.point=(i:number)=>orbitPoint(v,i)
  }
  return layout
}
export function tileAt(m:Geometry,a:Pt){
  if(!inside(a,m.grid))return -1
  const i=at(Math.min(8,Math.floor((a.x-m.grid.x)/m.dx)),Math.min(8,Math.floor((a.y-m.grid.y)/m.dy)))
  return i>=0&&i<N?i:-1
}
function flare(p:Ink,x:number,y:number,s:number,col='#fff7c3'){
  p.line([x,y-s,x+s*.22,y-s*.15,x+s*.85,y,x+s*.19,y+s*.16,x,y+s,x-s*.21,y+s*.15,x-s*.85,y,x-s*.17,y-s*.15],'',0,col)
}
function lake(g:App){
  const {p,t,f}=g,{w,h}=f,c=p.c
  // Keep both banks and the sailboat in view on tablet. On narrow screens
  // crop the extra water while retaining the upper shoreline.
  const iw=Math.max(w,h)
  c.drawImage(p.assets[0],(w-iw)/2,(h-iw)*.5,iw,iw)
  c.fillStyle=p.grad(0,h,'rgba(14,60,88,.09)','rgba(12,77,78,.02)')
  c.fillRect(0,0,w,h)
  const tick=t*.001
  c.save()
  for(let i=0;i<70;i++){
    const x=(.119+(i*379%1000)*.00076)*w+Math.cos(i+tick*.42)*6
    const y=h*(.11+(i*2647%1000)*.00091)
    const a=Math.max(0,Math.sin(2.2*tick+i*18.35))
    if(a<=.03)continue
    c.globalAlpha=a*.72
    if(i%3===0)flare(p,x,y,2.3+a*2.5,'#e5ffff')
    else p.oval(x,y,3+5*a,.9,'#bcfcff')
  }
  c.restore()
  const {isle}=g.geo
  const room=isle.y-f.T
  if(!f.wide&&room>(g.home?176:144)&&g.zoom<1.04){
    const y=isle.y-34,ax=w*(.25+Math.sin(tick*.28)*.043)
    p.oval(ax,y+10,25,3,'rgba(19,104,113,.48)')
    p.sprite(41,ax,y+Math.sin(tick*1.65),58)
    p.oval(w*.77,y+6,23,4,'rgba(15,102,117,.45)')
    p.sprite(42,w*.77,y-3+Math.cos(tick*1.9)*1.7,51)
  }
  if(!f.wide&&f.B-isle.y-isle.h>190){
    const x=w*.79+Math.sin(tick*.3)*11,y=isle.y+isle.h+24
    p.oval(x,y+19,22,4,'rgba(13,74,89,.43)')
    c.save();c.translate(x,y+Math.cos(tick*2)*2);c.rotate(Math.sin(tick*1.2)*.08)
    p.sprite(40,0,0,53);c.restore()
  }
}

function road(p:Ink,m:Geometry,b:string,n:number){
  const {x,y}=m.point(n),{dx,dy}=m
  const open=(j:number)=>j>=0&&j<N&&(!pieces[b[j]].block&&!['.','b'].includes(b[j])||b[j]==='L')
  const left=xOf(n)>0&&open(n-1),right=xOf(n)<8&&open(n+1)
  const up=open(n-9),down=open(n+9)
  const a=x-dx*(left?.507:.34),d=y-dy*(up?.507:.39)
  const w=x+dx*(right?.507:.34)-a,h=y+dy*(down?.507:.39)-d
  const r=Math.min(dx,dy)*.11
  p.box(a-1,d+1,w+2,h,r,'rgba(143,105,48,.53)')
  p.c.save()
  p.path(a,d,w,h,r);p.c.clip()
  p.c.drawImage(p.assets[2],224+9,224*4+9,206,206,x-dx*.51,y-dy*.51,dx*1.02,dy*1.02)
  p.c.restore()
}
function dock(p:Ink,m:Geometry){
  const {x,y}=m.point(GATE),{dx,dy}=m
  const w=dx*1.16
  const start=y+dy*.18,hh=m.isle.y+m.isle.h-start+dy*.53
  p.box(x-w*.48,start+dy*.14,w*.96,hh,4,'rgba(14,72,62,.4)')
  const n=Math.max(1,Math.round(hh/w)),h=hh/n
  for(let j=0;j<n;j++){
    p.c.drawImage(p.assets[2],448+66,224*4+32,92,158,x-w/2,start+j*h-h*.035,w,h*1.08)
  }
}
const sizes:Record<string,number>={K:2.29,V:1.4,F:1.4,G:1.57,T:1.02,M:1.27,P:1.28,E:1.26,C:1.18,R:1.22,Q:1.08,D:1.08,b:.72,l:.96,J:1.23,
  L:1.45,W:1.27,a:1.3,p:1.19,H:1.33,h:1.3,f:1.1}
function plant(p:Ink,x:number,y:number,s:number,i:number){
  p.oval(x,y,s*.42,s*.115,'rgba(94,117,22,.22)')
  for(let j=-1;j<=1;j++){
    p.line([x+s*j*.16,y,x+s*j*.38,y-s*(.4-Math.abs(j)*.17)],j>0?'#698e2a':'#90a626',s*.14)
  }
  if(i%2===0){
    p.disk(x,y-s*.38,.185*s,'#fff7c1')
    p.disk(x,y-s*.38,.094*s,'#f9a51c')
  }
}
function tag(p:Ink,x:number,y:number,name:string,w:number,color:string,small=false){
  const h=small?19:24
  p.box(x-w/2,y-h/2+2,w,h,h*.45,'rgba(41,30,20,.33)')
  p.box(x-w/2,y-h/2,w,h,h*.45,color,'#ffe4a0',1.3)
  p.label(name,x,y+.6,small?12:14,'#fff8dc','center',true,w-7)
}
function building(g:App,b:string,n:number,prank:number){
  const {p,geo:m,editor:e}=g,{dx,dy}=m
  const {x,y}=m.point(n)
  const t=b[n],piece=pieces[t],c=p.c
  if(['.',':'].includes(t))return
  const simple=!!e
  const scale=simple?Math.min(.92,dy/dx*1.22):g.home?sizes[t]||1:Math.min(1.12,dy/dx*1.63,sizes[t]||1)
  const size=dx*scale
  const base=y+dy*(simple?.36:t==='K'?.2:.36)
  const by=base-size*.5
  const selected=e?.sel===n||!!(g.dragPos&&g.drag?.tile===n)
  c.save()
  if(selected)c.globalAlpha=.55
  p.oval(x,base-dy*.05,(t==='#'?dx:size)*.46,dy*.17,'rgba(56,69,21,.35)')
  if(t==='#'){
    p.wall(x,base,dx*1.006,simple?.64*dy:Math.min(dy*1.15,dx*.73))
    c.restore();return
  }
  p.sprite(piece.art,x,by,size)
  if(t==='K'&&prank===2){
    for(let k=0;k<9;k++){
      const xx=x+Math.cos(k*2.38)*size*.32,yy=by+Math.sin(k*2.38)*size*.21
      for(let i=0;i<5;i++)p.disk(xx+Math.cos(i*1.257)*size*.044,yy+Math.sin(i*1.257)*size*.044,size*.039,k%2?'#ff7ca4':'#ffe6e8')
      p.disk(xx,yy,size*.03,'#ffbc22')
    }
  }
  if(t==='K'&&prank===3)p.sprite(47,x+.28*size,by-.3*size,.56*size)
  if(t==='K'&&prank===1)p.sprite(18,x+.22*size,by-.24*size,.52*size)
  c.restore()
  if(g.home){
    if('KVGTL'.includes(t)){
      const labels:Record<string,string>={K:'查看主堡',V:'查看金库',L:'进入皇家学院',G:'从城门出征',T:'查看收费站'}
      p.tap(labels[t],x-size*.47,by-size*.39,size*.94,size*.87,()=>{
        if(t==='L')g.navigate('study')
        else if(t==='G')g.navigate('raidList')
        else if(t==='K')g.navigate('profile')
        else {g.infoTile=n;g.navigate('info')}
      })
    }else p.tap(piece.name+' '+(n+1),x-size*.4,by-size*.29,size*.8,size*.72,()=>{g.infoTile=n;g.navigate('info')})
  }
  if(g.home&&(t==='V'||t==='L')){
    const float=Math.sin(g.t*.003+n)*2
    const a=clamp(size*.39,23,37)
    p.disk(x,base-size*.99+float,a*.53,'#fff6df','#723e27',1.7)
    p.sprite(t==='V'?24:21,x,base-size*.99+float,a*.87)
    p.tap(t==='V'?'金币说明':'开始学习',x-a*.75,base-size*.99+float-a*.6,a*1.5,a*1.2,()=>{
      if(t==='L')g.navigate('study')
      else {g.infoTile=n;g.navigate('info')}
    })
  }
}
function grid(g:App,b:string){
  const {p,geo:m,editor:e}=g
  const {dx,dy}=m
  for(let i=0;i<N;i++){
    const {x,y}=m.point(i),active=e?.sel===i||g.target===i
    const border=active?'#fff8bb':e?'rgba(51,75,43,.44)':'rgba(56,85,29,.25)'
    p.box(x-dx*.491,y-dy*.485,dx*.982,dy*.97,3,active?'rgba(255,219,43,.65)':
      e?'rgba(255,255,228,.09)':pieces[b[i]].block?'rgba(47,47,31,.09)':'',border,active?2.6:1)
  }
}
function drawRoute(g:App,way:number[],spoiler=false){
  if(way.length<2)return
  const {p,geo:m}=g,{dx,dy}=m
  const s=Math.min(dx,dy)
  const points=way.map(m.point),flat:number[]=[]
  if(g.three&&!g.editor){
    const k=spoiler?points.length-1:0,h=spoiler?k-1:1
    const a=points[k],b=points[h],trim=spoiler?.792:b.y<a.y?.949:.506
    points[k]={x:a.x+(b.x-a.x)*trim,y:a.y+(b.y-a.y)*trim}
  }
  points.forEach(a=>flat.push(a.x,a.y))
  p.line(flat,spoiler?'#336789ab':'#6d481aad',s*.25)
  p.line(flat,spoiler?'#83e5e9':'#fff7b7',s*.16)
  points.slice(1,-1).forEach(a=>{
    p.disk(a.x,a.y,s*.088,spoiler?'#226a7d':'#df971c','#fffee2',1)
  })
}
function raidPath(g:App,option:RouteChoice){
  const {p,geo:m}=g,{dx,dy}=m,s=Math.min(dx,dy)
  const points=[g.raid!.pos,...option.chosen]
  // Solid to the next stop. The dotted continuation needs another move and
  // may change after a trap. Keep the building itself visible under the marker.
  drawRoute(g,points.slice(0,option.steps+1))
  for(let i=option.steps+1;i<points.length;i++){
    const a=m.point(points[i-1]),b=m.point(points[i])
    for(const k of [.33,.67,1])p.disk(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,s*.069,'#fff6b6','#745125',1)
  }
  for(const i of option.danger){
    const a=m.point(i),x=a.x+dx*.27,y=a.y-dy*.25
    const size=clamp(s*.28,7.5,14)
    p.disk(x,y,size,'#b93724','#fff1b5',1.7)
    p.label('!',x,y+.3,size*1.55,'#fff7d7')
  }
}
function pawn(g:App,from:Step,to:Step,progress:number){
  const {geo:m,p}=g,{dx,dy}=m
  const a=m.point(from.pos),b=m.point(to.pos)
  const k=Math.min(progress*1.28,1)
  const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k
  const size=clamp(Math.min(dx*1.02,dy*1.48),27,95)
  p.oval(x,y+dy*.25,size*.43,dy*.14,'#213b4270')
  p.oval(x,y+dy*.18,size*.46,dy*.17,'#ffeb73')
  p.oval(x,y+dy*.18,size*.37,dy*.11,'#af6a32')
  const cy=y-size*.36-Math.sin(k*Math.PI)*size*.15+Math.sin(g.t*.005)*1.2
  p.disk(x,cy,size*.5,'#fff7d3','rgba(96,52,29,.78)',2)
  p.sprite(to.duck?18:17,x,cy,size*.96)
}
export function presentStep(g:App){
  const {replay,raid:r,motion}=g
  if(replay){
    const now=replay.r.events[replay.idx],then=replay.r.events[Math.max(0,replay.idx-1)]
    return {from:then,to:now,progress:replay.paused?1:clamp((g.t-replay.time)*replay.speed/320,0,1)}
  }
  if(!r)return null
  const events=r.events
  if(motion){
    const n=motion.old.events.length,end=events.length
    const reward=events[end-1].kind==='star'?420:0
    const dt=clamp(g.t-motion.start,0,motion.duration-.01)
    const step=(motion.duration-reward)/(end-n),finalAt=(end-n-1)*step
    const v=dt<finalAt?dt/step:end-n-1+(dt-finalAt)/(step+reward)
    const i=n+Math.floor(v)
    return {from:events[i-1],to:events[i],progress:v%1}
  }
  const now=events[events.length-1]
  return {from:now,to:now,progress:1}
}
export function drawWorld(g:App){
  const {p,geo:m,editor:e,raid:r,replay}=g,c=p.c
  const {isle,dx,dy}=m
  const b=e?.b||replay?.r.board||g.motion?.old.board||r?.board||g.me.board
  const prank=g.home?activePrank(g.me,g.t):0
  const present=presentStep(g)
  const live=g.three&&p.landscape!.draw(g,lens(g,m),b,prank,present)
  if(!live){
    lake(g)
    p.oval(isle.x+isle.w*.5,isle.y+isle.h*.92,isle.w*.44,isle.h*.081,'rgba(19,79,64,.3)')
    c.drawImage(p.assets[1],isle.x,isle.y,isle.w,isle.h)
    dock(p,m)
    for(let i=0;i<N;i++){
      const t=b[i],{x,y}=m.point(i)
      if(t!=='.'&&t!=='b'&&(!pieces[t].block||t==='L'))road(p,m,b,i)
      if(t==='.'&&!e){
        plant(p,x+Math.sin(i*27)*dx*.33,y+Math.cos(i*3)*dy*.31,dx*.18,i)
        if(i%3===1)plant(p,x-.28*dx,y+dy*.23,dx*.12,i+1)
      }
    }
  }
  if(!g.home&&!(live&&g.motion&&g.cinematic&&g.zoom===1))grid(g,b)
  if(replay){
    const trail=replay.r.events.slice(0,replay.idx+1).map(s=>s.pos)
    drawRoute(g,trail,true)
  }
  if(!live)for(let n=0;n<N;n++)building(g,b,n,prank)
  if(e?.recommend!==undefined&&e.b===e.origin){
    const a=m.point(e.recommend),s=Math.min(dx,dy)
    p.disk(a.x,a.y,s*.42,'#e6940fbb','#fff3a2',2)
    p.label('+',a.x,a.y,s*.66,'#fff')
  }
  if(e?.preview){
    const route=path(b,GATE,b.indexOf('V'))
    if(route)drawRoute(g,[GATE,...route])
  }
  if(g.home&&!live){
    // A student crosses the courtyard as the player idles.
    const paths=b.split('').map((t,i)=>t===':'&&b[i+1]===':'&&xOf(i)<8?i:-1).filter(i=>i>=0)
    if(paths.length){
      const i=paths[0],a=m.point(i),s=dx*.56,phase=g.t*.00057
      const walk=Math.sin(phase),xx=a.x+dx*(walk*.5+.5),yy=a.y+dy*.18
      p.oval(xx,yy,s*.41,s*.095,'rgba(75,56,30,.34)')
      c.save();c.translate(xx,yy);c.scale(Math.cos(phase)>0?1:-1,1)
      p.sprite(17,0,-s*.44+Math.sin(g.t*.009)*1.5,s);c.restore()
    }
    for(let k=0;k<8;k++){
      const pos=m.point(b.indexOf(k%2?'K':'V'))
      const a=Math.sin(g.t*.003+k*13.74)
      if(a>0)flare(p,pos.x+dx*(k%2?.95:.72)*Math.sin(k*77),pos.y-dy*.42-dy*(k%3)*.56,dx*.094*a)
    }
  }
  if(r&&!replay){
    const selected=previewFor(r,g.target)?.[Number(g.cautious)]
    if(selected)raidPath(g,selected)
    if(!g.motion){
      if(r.stars>0&&r.medalTile!==undefined&&!r.carrying&&!r.end){
        const a=m.point(r.medalTile)
        const size=clamp(Math.min(dx,dy*1.3),31,62)
        p.disk(a.x,a.y,size*.5,'rgba(255,247,159,.8)','#fff9da',2.4)
        p.sprite(46,a.x,a.y+Math.sin(g.t*.004)*2,size*.96)
        const tile=r.medalTile
        p.tap('拾取校徽',a.x-size*.5,a.y-size*.5,size,size,()=>g.destination(tile))
      }
      const goal=r.stars===0?'V':r.stars===1?'K':'G'
      for(let i=0;i<N;i++)if(b[i]===goal||r.reveal&&b[i]==='F'){
        const {x,y}=m.point(i)
        const fake=b[i]==='F'
        const text=fake?'假库':goal==='V'?(b.includes('F')?'真库':'金库'):goal==='K'?'夺旗':'撤离'
        const ty=y-Math.min(dx*.97,dy*1.05)+Math.sin(g.t*.004)*1.6
        tag(p,x,ty,text,g.f.wide?48:39,
          fake?'#8d4d69':g.target===i?'#b76416':'#155e62',!g.f.wide)
        const tw=Math.min(dx*1.06,Math.max(44,dx*.77))
        if(!fake&&i!==r.pos)p.tap('目标'+text+' '+i,x-tw/2,ty-11,tw,y-ty+dy*.42+11,()=>g.destination(i))
      }
      if(g.target>=0){
        const a=m.point(g.target),s=Math.min(dx,dy)
        p.disk(a.x,a.y,s*.39,'rgba(255,191,29,.24)','#a56722',4.6)
        p.disk(a.x,a.y,s*.39,'','#fff27c',2.8)
        p.disk(a.x,a.y,s*.13,'#fff27c','#a26520')
      }
    }
  }
  if(present&&!live)pawn(g,present.from,present.to,present.progress)
  if(e&&g.dragPos&&g.drag){
    const n=tileAt(m,g.dragPos)
    if(n>=0){
      const a=m.point(n)
      p.box(a.x-dx*.5,a.y-dy*.5,dx,dy,4,'#fff09588','#fff7b3',2)
    }
    if(!live){
      const s=Math.max(53,dx)
      p.tileArt(pieces[e.b[g.drag.tile]].art,g.dragPos.x,g.dragPos.y-s*.6,s)
    }
  }
}

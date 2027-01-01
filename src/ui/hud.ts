import type {App} from '../app'
import {boardCost,path,pieces,rareCount,validateBoard,GATE} from '../core/board'
import {activePrank,level,levelFloor} from '../core/model'
import {pranks} from '../core/raid'
import {clamp,cream,Ink} from './paint'
import {raidHud} from './raidHud'
function plate(p:Ink,x:number,y:number,w:number,h:number,r=18){
  p.box(x,y+4,w,h,r,'rgba(11,37,58,.32)')
  p.box(x,y,w,h,r,p.grad(y,h,'#ffedaa','#cc843a'),'#432f2a',1.4)
  p.box(x+2,y+2,w-4,h-5,r-2,p.grad(y,h,'#274f68','#102b45'),'#fff3bb',.7)
  p.box(x+6,y+5,w-12,h*.26,r*.53,'rgba(184,250,255,.053)')
}
function crest(p:Ink,x:number,y:number,k:number,title:string){
  const c=p.c
  c.save();c.translate(x,y);c.scale(k,k)
  for(const d of [-1,1]){
    p.line([d*55,-12,d*114,-11,d*102,5,d*112,21,d*67,20,d*54,13],'#662238',2.7,'#b3263d')
    p.line([d*82,-7,d*108,-7],'#ffc468',1.5)
    p.line([d*82,16,d*105,17],'#ffb944',1.6)
    p.line([d*78,10,d*66,20,d*66,8],'#722331',1,'#762132')
  }
  function field(a:number,b:number,r:number,color:string|CanvasGradient){
    c.beginPath();c.moveTo(-a,-b+4)
    c.quadraticCurveTo(0,-b-11,a,-b+4)
    c.lineTo(a,b-2);c.quadraticCurveTo(0,b-9,-a,b-2);c.closePath()
    c.fillStyle=color;c.fill();c.lineWidth=r;c.strokeStyle='#742333';c.stroke()
  }
  field(83,23,3,'#c8732d')
  field(83,21,0.6,p.grad(-23,42,'#fff3aa','#ffc04c'))
  field(80.6,18.4,.9,p.grad(-22,41,'#fa5843','#bd2137'))
  p.sprite(48,0,-30,42)
  for(const d of [-1,1])p.line([d*69,-6,d*72,-1,d*69,4,d*66,-1],'#9b3f23',1,'#ffdf65')
  p.label(title,0,-.8,26.3,'#8c2030','center',true,123,'#8c2030',2.6)
  p.label(title,0,-3.3,26.3,'#fff4c5','center',true,123)
  c.restore()
}
function homePlate(p:Ink,x:number,y:number,w:number,h:number,r:number){
  p.box(x,y+3,w,h,r,'rgba(7,37,56,.26)')
  p.box(x,y,w,h,r,p.grad(y,h,'#22526a','#102f49'),'#f8d58f',1.45)
}
function homeTop(g:App,top:number,big:boolean){
  const {p,me,f}=g,{L,R}=f
  const margin=big?20:12,h=big?58:48,y=top+h/2
  const gear=big?54:44,right=R-margin-gear
  const w=Math.min(big?202:164,(R-L-2*margin-gear-17)*.48),left=L+margin
  const cw=Math.min(big?213:173,right-17-left-w),x=right-9-cw
  const l=level(me.xp),progress=(me.xp-levelFloor(l))/(levelFloor(l+1)-levelFloor(l))
  homePlate(p,left,top,w,h,h/2)
  const a=left+h/2
  p.disk(a,y,h*.466,p.grad(top,h,'#fff7c3','#efa844'),'#ffda85')
  p.c.save();p.c.beginPath();p.c.arc(a,y,h*.45,0,Math.PI*2);p.c.clip()
  p.sprite(activePrank(me,g.t)===1?18:me.icon,a,y+h*.055,h)
  p.c.restore()
  const tx=left+h+5,tw=w-h-17
  p.label(me.name,tx,y-h*.154,big?18:15,cream,'left',true,tw)
  p.label('Lv.'+l,tx,y+h*.209,big?14:12,'#b8e9df','left',true,tw*.44)
  const bar=tw*.54
  p.box(tx+tw-bar,y+h*.21-3,bar,6,3,'#0d2739','#467184')
  p.box(tx+tw-bar,y+h*.21-3,bar*progress,6,3,'#6be4bf')
  p.tap('城主资料',left,top,w,h,()=>g.navigate('profile'))

  const ch=big?46:40,split=cw*.44
  homePlate(p,x,y-ch/2,cw,ch,ch/2)
  p.line([x+split,y-ch*.26,x+split,y+ch*.26],'#547587',1)
  const amount=(label:string,icon:number,n:number,xx:number,width:number,go:()=>void)=>{
    const s=Math.min(ch*.72,width*.4)
    p.sprite(icon,xx+7+s*.5,y,s)
    p.label(String(n),xx+(width+s)*.5,y,big?18:16,cream,'center',true,width-s-13)
    p.tap(label,xx,top,width,h,go)
  }
  amount('星星',27,Object.values(me.best).reduce((a,b)=>a+b,0),x,split,()=>g.navigate('tasks'))
  amount('金币',24,me.gold,x+split,cw-split,()=>g.navigate('study'))
  homePlate(p,right,y-gear/2,gear,gear,gear/2)
  p.sprite(50,right+gear/2,y+(p.pressed==='设置'?2:0),gear*.73)
  p.tap('设置',right,top,gear,h,()=>g.navigate('settings'))
}
function sideButton(g:App,x:number,y:number,w:number,h:number,art:number,name:string,open:()=>void,badge=0){
  const {p}=g,cy=y+(p.pressed===name?2:0)
  homePlate(p,x,cy-h/2,w,h,h/2)
  p.sprite(art,x+w*.26,cy,h*.76)
  p.label(name,x+w*.67,cy,h*.35,cream)
  if(badge){
    p.disk(x+w-4,cy-h*.42,10,'#c8382c','#fff2ba',1.6)
    p.label(String(badge),x+w-4,cy-h*.42,11,'#fff')
  }
  p.tap(name,x,y-h*.56,w,h*1.12,open)
}
function objective(g:App):[string,number,()=>void]|undefined{
  const {me}=g,prank=activePrank(me,g.t)
  if(prank)return [pranks[prank]+' · 查看',18,()=>g.navigate('prankView')]
  if(!g.hint)return
  if(!me.wins)return ['开启金库，赚金币建城',24,()=>g.navigate('raidList')]
  if(me.version===1)return ['用金币建城墙，守住金库',20,()=>g.beginEdit('#')]
  if(!me.reports.some(r=>r.direction==='drill'&&r.version===me.version))
    return ['让电脑试攻，找出城防弱点',28,()=>g.send({k:'drill'})]
  if(!me.perfect)return ['答题夺旗，带旗回城拿三星',27,()=>g.navigate('raidList')]
  return ['查看冒险目标',27,()=>g.navigate('tasks')]
}
function dockButtons(g:App){
  const {p,f}=g,{B,L,R}=f,goal=objective(g)
  const inline=!!goal&&f.wide&&R-L>=760
  const w=Math.min(R-L-22,inline?806:f.wide?544:472)
  const actionH=f.wide?66:56,goalH=goal&&!inline?42:0
  const x=(L+R-w)/2,h=actionH+goalH+12,y=B-h-12
  const goalW=inline?Math.min(286,w*.37):0
  homePlate(p,x,y,w,h,22)
  if(goal){
    const [text,art,open]=goal
    const gw=inline?goalW:w,gh=inline?h:goalH+3,cy=y+gh/2
    const size=inline?16:14,s=inline?32:25
    const span=Math.min(gw-22,text.length*size+s+31),start=x+(gw-span)/2
    const py=cy+(p.pressed==='查看目标'?2:0)
    p.sprite(art,start+s/2,py,s)
    p.label(text,start+s+7,py,size,'#ecf2dd','left',true,span-s-24)
    p.label('›',start+span-4,py,20,'#ffdc8c')
    p.tap('查看目标',x,y,gw,inline?h:goalH,open)
    if(inline)p.line([x+gw,y+16,x+gw,y+h-16],'#55788a',1.2)
    else p.line([x+15,y+goalH,x+w-15,y+goalH],'#55788a',1)
  }
  const items:[string,number,()=>void][]=[
    ['建造',20,()=>g.beginEdit()],['学院',21,()=>g.navigate('study')],['出征',23,()=>g.navigate('raidList')]
  ]
  const base=(w-goalW-14)/3.28,by=y+goalH+6
  items.forEach(([name,art,run],i)=>{
    const primary=i===2,bw=base*(primary?1.28:1),xx=x+goalW+7+i*base
    const bump=p.pressed===name?2:0,cy=by+actionH/2+bump
    if(primary){
      p.box(xx,by+3,bw,actionH-3,16,'#c47521')
      p.box(xx,by+bump,bw,actionH-3-bump,16,p.grad(by,actionH,'#ffe48a','#ffb23a'),'#fff2b7',1.5)
    }else if(i)p.line([xx,by+11,xx,by+actionH-11],'#55788a',1.2)
    const s=Math.min(actionH*(primary?.83:.72),bw*.4),size=primary?22:18
    const mid=xx+bw*.5
    p.sprite(art,mid-size-3,cy-(primary?2:0),s)
    p.label(name,mid+s*.5+3,cy-(primary?1:0),size,primary?'#542d18':cream,'center',true,bw-s-10)
    p.tap(name,xx,by,bw,actionH,run)
  })
}
function vista(g:App){
  const {p,f}=g,{L,R,T,B,capsule}=f
  const top=T+capsule+10
  const margin=Math.min((R-L)*.05,18),w=Math.min(494,R-L-2*margin),left=(R+L-w)*.5
  const y=B-59,btn=(w-24)/4
  p.cross(R-31,top+21,39,()=>g.showVista(false),'退出观景')
  p.btn(left,y,btn,42,'回正',()=>g.faceGate(),'navy',btn>100?49:-1,'回正视角')
  p.btn(left+btn+8,y,btn,42,g.touring?'暂停':'环绕',()=>{g.flight=false;g.touring=!g.touring;g.live()},g.touring?'teal':'navy',-1,'自动环绕')
  p.btn(left+2*btn+16,y,btn,42,g.flight?'下气球':'乘气球',()=>g.ride(),g.flight?'teal':'honey',-1,g.flight?'结束飞行':'乘热气球')
  p.btn(left+3*btn+24,y,btn,42,g.dusk?'日景':'夜景',()=>{
    g.dusk=!g.dusk
    try{g.engine.preference('dusk',g.dusk?'1':'0')}catch{}
    g.live()
  },g.dusk?'honey':'navy',-1,g.dusk?'切换日景':'切换夜景')
  if(g.t-g.viewSince<4400&&!g.drag&&!g.pinch){
    const text='左右环绕 · 上下俯仰 · 双指缩放'
    const ww=Math.min(R-L-78,262)
    p.box(L+14,top+3,ww,36,17,'#102d44ce','#fff1bf82')
    p.label(text,L+14+ww/2,top+21,14,cream,'center',true,ww-17)
  }
}
function homeHud(g:App){
  if(g.panorama&&g.three)return vista(g)
  const {p,f,me,geo}=g,{wide,T,B,L,R,capsule}=f
  const cx=(L+R)/2,w=R-L,top=T+capsule+12,big=w>680
  homeTop(g,top,big)
  const empty=geo.isle.y-top
  const sideY=wide?Math.max(top+110,geo.center.y-40):top+(empty>=128?101:85)
  const sideW=big?105:82,margin=big?20:12,sideH=big?49:41
  if(wide){
    if(!g.three&&w>=865)crest(p,cx,top+43,.97,'鹅堡学院')
  }else{
    const k=geo.point(me.board.indexOf('K'))
    const flagTop=k.y+.2*geo.dy-2.29*geo.dx
    const room=Math.abs(k.x-cx)>geo.dx*1.6||flagTop-top>92
    const scale=Math.min((w-2*(sideW+margin)-24)/230,empty<95?.6:empty<128?.67:.78)
    // On a short portrait viewport the balloon crosses the space above the keep.
    const showCrest=!g.three||g.zoom<1.07&&B-T>788&&empty>=128
    if(scale>.52&&room&&showCrest)crest(p,cx,sideY+3,scale,'鹅堡学院')
  }
  sideButton(g,L+margin,sideY,sideW,sideH,19,'更多',()=>g.navigate('more'),me.notices.length)
  if(g.friends)sideButton(g,L+margin,sideY+sideH+8,sideW,sideH,22,'联机',()=>g.friends!.show())
  if(g.three)sideButton(g,R-sideW-margin,sideY,sideW,sideH,51,'观景',()=>g.showVista(true))
  dockButtons(g)
}
function zoomHud(g:App){
  const {p,f}=g,s=f.wide?44:36,x=f.R-s-10,y=f.T+f.capsule+(f.wide?106:72)
  p.btn(x,y,s,s,'＋',()=>{g.camera.zoom=clamp(g.zoom+.32,1,2.4);g.live()},'blue',-1,'放大地图')
  if(g.zoom>1.01)p.btn(x,y+s+6,s,s,'－',()=>{g.camera.zoom=clamp(g.zoom-.32,1,2.4);g.live()},'blue',-1,'缩小地图')
}
function buildHud(g:App){
  const {p,f,me}=g,e=g.editor!
  const {T,B,L,R,capsule}=f,cx=(R+L)*.5,ww=R-L
  const w=Math.min(ww-14,690),x=cx-w/2,y=T+capsule+8
  const cost=boardCost(e.b)-boardCost(e.origin),budget=me.gold-cost
  const issue=validateBoard(e.b,me.unlocked)
  const toVault=path(e.b,GATE,e.b.indexOf('V'))
  const title=budget<0?'金币不足':issue?'布局待调整':'自由建造'
  plate(p,x,y,w,54,17)
  p.cross(x+25,y+26,35,()=>{if(e.b!==e.origin)g.navigate('discard');else g.endEdit()},'退出建造')
  p.label(title,x+52,y+18,16,issue||budget<0?'#ffb68d':cream,'left',true,w-192)
  p.label('稀有 '+rareCount(e.b)+'/3',x+52,y+37,12.4,'#9fe1d0','left')
  p.sprite(24,x+w-153,y+25,28)
  p.label(String(budget),x+w-134,y+18,16,budget<0?'#ff9278':cream,'left',true,44)
  p.label(cost===0?'不花费':(cost>0?'−':'+')+Math.abs(cost),x+w-132,y+37,11.5,'#ffde86','left',true,50)
  p.btn(x+w-81,y+6,74,40,'保存',()=>g.saveEdit(),'teal')
  const short=B-T<635
  const hh=short?88:114,by=B-hh-9
  const pathButton=e.preview&&toVault?'开库 '+toVault.length+' 步':'看路线'
  p.btn(f.L+9,y+64,e.preview?100:81,36,pathButton,()=>{e.preview=!e.preview},e.preview?'honey':'blue',-1,'预览开库路线')
  const curr=e.tool,text=curr==='move'?'点选或拖动建筑':curr==='pan'?'拖动地图查看':curr==='.'?'划过格子拆除':'放置'+pieces[curr].name+' · '+pieces[curr].price+' 金币'
  plate(p,x,by,w,hh,19)
  p.label(issue||(e.recommend!==undefined&&e.b===e.origin?'金色标记为建议位置':text),x+16,by+18,14,issue?'#ffcd9c':cream,'left',true,w-168)
  p.btn(x+w-151,by+4,67,29,'撤销',e.prev.length?()=>g.undo():undefined,'paper')
  p.btn(x+w-78,by+4,69,29,'平移',()=>g.selectTool('pan'),curr==='pan'?'honey':'blue')
  const entries:[string,string,number][]=[['move','搬移',20],['#','城墙',-3],[':','铺路',-2],['.','拆除',-1],['more','建筑',29]]
  const gap=5,bw=(w-18-gap*4)/5
  entries.forEach(([k,name,art],i)=>{
    const xx=x+9+(bw+gap)*i,ty=by+37,bh=hh-46
    const selected=k===curr||k==='more'&&!['pan','move','#','.',':'].includes(curr)
    p.back(xx,ty,bw,bh,selected?'honey':'blue',11)
    const icon=k==='more'&&selected?pieces[curr].art:art
    const tx=xx+bw*.5,cy=ty+bh*.29
    if(!short){
      if(k==='.')p.label('×',tx,cy,34,selected?'#743a28':cream)
      else p.tileArt(icon,tx,cy,Math.min(bh*.56,bw*.76))
    }
    p.label(name,tx,ty+(short?bh*.5:bh-16),15,selected?'#663921':cream,'center',true,bw-4)
    p.tap(name,xx,ty,bw,bh,()=>{if(k==='more')g.navigate('tools');else g.selectTool(k)})
  })
  zoomHud(g)
}

export function drawHud(g:App){
  if(g.home)homeHud(g)
  else if(g.editor)buildHud(g)
  else raidHud(g,plate,zoomHud)
}
export function drawOverlay(g:App){
  const {p,f,toast,t}=g,{w,h}=f,x=w/2
  if(!g.view){
    p.c.drawImage(p.assets[0],0,0,w,h)
    p.c.fillStyle='rgba(10,42,65,.4)';p.c.fillRect(0,0,w,h)
    p.sprite(16,x,h*.44-50,126)
    crest(p,x,h*.44+51,.93,'鹅堡学院')
    p.label(g.error||'正在整理城堡…',x,h*.44+100,16,cream,'center',true,w-30,'#15374a',3)
    if(g.error)p.btn(x-87,h*.44+130,174,44,'重新连接',()=>g.start(),'honey')
    return
  }
  if(t-g.fireworks<1900&&(g.page==='camp'||g.page==='result'||(!g.modal&&g.raid&&g.target<0))){
    const z=(t-g.fireworks)/1900
    const c=p.c,body=g.modal?.body;c.save()
    for(let i=0;i<52;i++){
      const vx=Math.sin(i*691.7)*.57,vy=.65+(i*217%151)*.006
      const dx=x+w*z*vx,dy=h*(.61-vy*z+1.22*z*z)
      if(body&&dx>body.x-16&&dx<body.x+body.w+16&&dy>body.y-62&&dy<body.y+body.h+74)continue
      c.save();c.globalAlpha=Math.min(1,(1-z)*3)
      c.translate(dx,dy);c.rotate(i+z*12);p.box(-4,-2,9,5,1,['#ffcc42','#ff5b34','#55dabb','#ffef91'][i%4])
      c.restore()
    }
    c.restore()
  }
  if(toast.until>t){
    const width=Math.min(w-24,Math.max(132,toast.text.length*15+34))
    const y=g.modal?Math.max(f.T+4,(g.modal.body?.y||98)-101):g.editor?f.B-169:g.raid&&g.target>=0?f.B-204:f.B-158
    p.box(x-width/2,y,width,35,16,'rgba(14,39,49,.94)','#ffe193',1.3)
    p.label(toast.text,x,y+18,14,cream,'center',true,width-19)
  }
}


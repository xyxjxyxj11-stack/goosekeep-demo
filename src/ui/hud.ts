import type {App,Page} from '../app'
import {boardCost,path,pieces,rareCount,validateBoard,GATE} from '../core/board'
import {activePrank,level,levelFloor} from '../core/model'
import {canScout,compareRoutes,onKeep,pranks} from '../core/raid'
import {clamp,cream,Ink,Skin} from './paint'
import {presentStep} from './world'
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
function gear(p:Ink,x:number,y:number,s:number,on:()=>void){
  const z=p.pressed==='设置'?2:0
  plate(p,x-s/2,y-s/2+z,s,s-z,s*.5)
  p.sprite(50,x,y+z-.5,s*.762)
  p.tap('设置',x-s*.56,y-s*.56,s*1.12,s*1.12,on)
}
function profile(g:App,x:number,y:number,w:number,big:boolean){
  const {p,me}=g,h=big?61:50,l=level(me.xp),s=big?67:54
  const a=x+s*.48,cy=y+h*.49
  plate(p,x+7,y,w-7,h,h*.43)
  p.disk(a,cy,s*.526,'#84441e','#4f3526',2.7)
  p.disk(a,cy-1,s*.49,p.grad(y,h,'#fffac5','#eb9b35'),'#ffdb78',2)
  const c=p.c
  c.save();c.beginPath();c.arc(a,cy-1,s*.45,0,Math.PI*2);c.clip()
  p.sprite(activePrank(me,g.t)===1?18:me.icon,a,cy+s*.066,s*1.017)
  c.restore()
  const left=x+s+4,ww=w-s-16
  p.label(me.name,left,y+h*.34,big?18:15,'#fff4cc','left',true,ww,'#11304b',2)
  p.box(left,y+h*.59,ww,8,4,'#0d293a','#517b89')
  p.box(left+1,y+h*.59+1,(ww-2)*((me.xp-levelFloor(l))/(levelFloor(l+1)-levelFloor(l))),6,3,'#5bdfbb')
  p.box(x+s*.50-19,y+h-9,38,19,9,'#237779','#ffe086',1.6)
  p.label('Lv.'+l,x+s*.5,y+h+.6,11.5,'#fff4be')
  p.tap('城主资料',x,y,w,h+8,()=>g.navigate('profile'))
}
function currency(g:App,x:number,y:number,w:number,icon:number,txt:string,fn:()=>void){
  const {p}=g,h=g.f.wide?37:32
  p.box(x,y+3,w,h,h/2,'#14242966')
  p.box(x,y,w,h,h/2,'#14374d','#522f26',2.8)
  p.box(x,y,w,h,h/2,'','#ffe09a',1.65)
  p.sprite(icon,x+10,y+h/2,h*1.22)
  p.label(txt,x+16+(w-18)*.52,y+h/2,Math.min(19,h*.48),'#fff5d3','center',true,w-33,'#0e2d3f',2.2)
  p.tap(icon===24?'金币':'星星',x-8,y-6,w+10,h+12,fn)
}
function bubble(g:App,x:number,y:number,art:number,txt:string,open:()=>void,badge=0){
  const {p,f}=g,s=f.wide?59:50
  const bump=p.pressed===txt?2:0,yy=y+bump
  p.disk(x,yy+3,s*.522,'#10263759')
  p.disk(x,yy,s*.52,p.grad(yy-s*.5,s,'#fff6ba','#efaa48'),'#714233',1.4)
  p.disk(x,yy-.8,s*.463,p.grad(yy-s*.5,s,'#70cbe3','#175880'),'#183b59',1.4)
  p.oval(x,yy+s*.18,s*.329,s*.092,'#19395184')
  p.sprite(art,x,yy-s*.105,(art===31?1.101:.939)*s)
  const hh=f.wide?22:20
  p.box(x-s*.507,yy+s*.23+2,s*1.014,hh,hh*.472,'rgba(31,26,50,.6)')
  p.box(x-s*.507,yy+s*.23,s*1.014,hh,hh*.472,p.grad(yy+s*.23,hh,'#245373','#102a46'),'#ffdc85',1.3)
  p.label(txt,x,yy+s*.23+hh*.5,f.wide?14:13,cream)
  if(badge){
    p.disk(x+s*.35,yy-s*.34,10,'#d93823','#fff2ba',1.8)
    p.label(String(badge),x+s*.35,yy-s*.34,11,'#fff')
  }
  p.tap(txt,x-s*.56,y-s*.58,s*1.12,s*1.27,open)
}
function dockButtons(g:App){
  const {p,f}=g,{wide,B,L,R}=f
  const w=Math.min(wide?594:475,R-L-18),x=(R+L-w)/2,h=wide?77:73,y=B-h-12
  plate(p,x,y,w,h,25)
  const items:[string,number,Page][]=[['建造',20,'tools'],['学院',21,'study'],['小队',22,'team'],['出征',23,'raidList']]
  const inner=w-16,gap=4,base=(inner-gap*3)/4.249
  let xx=x+8
  items.forEach(([text,art,page],i)=>{
    const special=i===3,bump=p.pressed===text?3:0
    const bw=base*(special?1.249:1),by=y+(special?-3:4)+bump,bh=h-(special?6:11)-bump
    const middle=xx+bw/2
    if(special){
      p.box(xx-3,by-2,bw+6,bh+7,20,p.grad(by,bh,'#fff8a1','#ffab36'),'#703522',1.4)
      p.box(xx,by+1,bw,bh+1,17,'#a02921')
      p.box(xx,by,bw,bh-3,16,p.grad(by,bh,'#ff9d49','#e03b25'),'#ffea9b',1.45)
      p.box(xx+4,by+3,bw-8,bh*.327,12,'#ffcc732e')
    }else{
      if(i>0){
        p.line([xx-2,by+11,xx-2,by+bh-9],'#09283a',1.8)
        p.line([xx-1,by+12,xx-1,by+bh-10],'#5c8792',.8)
      }
      if(bump)p.box(xx,by,bw,bh,14,'rgba(78,199,201,.4)')
    }
    const sz=wide?61:55
    p.oval(middle,by+bh*.472,sz*.361,5,'rgba(19,33,45,.28)')
    p.sprite(art,middle,by+bh*.203,(special?1.135:i===1?1.024:1)*sz)
    p.label(text,middle,by+bh-13,special?21:17.5,'#fff5da','center',true,bw-8,special?'#ad3820':'#0e3049',3.2)
    p.tap(text,xx,by-9,bw,bh+11,()=>{
      if(!i)g.beginEdit()
      else {g.navigate(page);if(i===2&&g.client.mode==='server')g.send({k:'sync'},undefined,true)}
    })
    xx+=bw+gap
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
  const {p,f,me,geo}=g
  const {wide,T,B,L,R,capsule}=f
  const cx=(L+R)/2,w=R-L
  const top=T+capsule+10,big=w>680
  profile(g,L+12,top,big?210:Math.min(152,w*.365),big)
  gear(p,R-(big?39:30),top+(big?27:22),big?49:42,()=>g.navigate('settings'))
  currency(g,R-(big?207:151),top+(big?9:7),big?118:86,24,String(me.gold),()=>g.navigate('study'))
  if(big||w>=375)currency(g,R-(big?325:232),top+(big?9:7),big?96:66,27,
    String(Object.values(me.best).reduce((a,b)=>a+b,0)),()=>g.navigate('tasks'))
  const empty=geo.isle.y-top
  if(wide){
    if(!g.three&&w>=865)crest(p,cx,top+43,.97,'鹅堡学院')
  }else{
    const k=geo.point(me.board.indexOf('K'))
    const flagTop=k.y+.2*geo.dy-2.29*geo.dx
    const enough=Math.abs(k.x-cx)>geo.dx*1.6||flagTop-top>92
    const cy=empty>=128?111:empty>95?85:76
    if(enough&&(!g.three||g.zoom<1.07&&B-T>788))crest(p,cx,top+cy,empty<95?.6:empty<128?.67:.82,'鹅堡学院')
  }
  const x=L+(wide?54:38),yy=wide?Math.max(top+126,geo.center.y-110):Math.min(geo.isle.y-33,top+108)
  const portraitY=Math.max(top+95,yy)
  if(wide){
    bubble(g,x,yy,19,'战报',()=>g.navigate('reports'),me.notices.length)
    bubble(g,x,yy+88,29,'图鉴',()=>g.navigate('library'))
    bubble(g,x,yy+176,28,'试防',()=>g.send({k:'drill'}))
    bubble(g,R-54,yy,31,'指南',()=>g.navigate('help'))
    bubble(g,R-54,yy+88,46,'目标',()=>g.navigate('tasks'))
    if(g.three)bubble(g,R-54,yy+176,51,'观景',()=>g.showVista(true))
  }else{
    bubble(g,x,portraitY,19,'战报',()=>g.navigate('reports'),me.notices.length)
    bubble(g,R-38,portraitY,29,'图鉴',()=>g.navigate('library'))
    if(g.three){
      if(B-T>788)bubble(g,R-38,portraitY+73,51,'观景',()=>g.showVista(true))
      else bubble(g,cx,portraitY-2,51,'观景',()=>g.showVista(true))
    }
    if(B-geo.isle.y-geo.isle.h>176){
      bubble(g,x,B-148,28,'试防',()=>g.send({k:'drill'}))
      bubble(g,R-38,B-148,31,'指南',()=>g.navigate('help'))
    }
  }
  const h=B-geo.isle.y-geo.isle.h
  const prank=activePrank(me,g.t)
  const canHint=!wide&&h>137
  if(prank||canHint&&g.hint){
    const ww=clamp(w*.58,193,290)
    const y=B-(wide?148:h>175?155:132)
    const desc=prank?pranks[prank]+' · 查看':me.wins===0?'初次出征 · 找到红顶金库':me.perfect===0?'下个目标 · 带旗撤离':me.unlocked.length===0?'试试学科图纸挑战':'查看冒险目标'
    p.btn(cx-ww/2,y,ww,38,desc,()=>g.navigate(prank?'prankView':'tasks'),prank?'honey':'navy',prank?18:27,'查看目标')
  }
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
  p.label(issue||text,x+16,by+18,14,issue?'#ffcd9c':cream,'left',true,w-168)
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

function raidHud(g:App){
  const {p,f,raid:r,replay:rep}=g
  const {T,B,L,R,capsule}=f
  const w=Math.min(R-L-16,590),x=(R+L-w)/2,y=T+capsule+8,cx=x+w/2
  const step=presentStep(g)!.to
  const name=rep?rep.r.target.name:r!.name
  plate(p,x,y,w,54,18)
  const badge=!!(r?.carrying||rep?.r.medal)
  p.label((rep?'回放 · ':'')+name,x+16,y+18,16,cream,'left',true,w-(badge?226:203))
  if(badge)p.sprite(46,x+w-209,y+20,24)
  p.label(rep?'地图 v'+rep.r.version:r!.stars===0?'目标 · 开启金库':r!.stars===1?'目标 · 夺取校旗':'目标 · 返回城门',
    x+16,y+38,12.5,'#a7eada','left',true,w-210)
  p.stars(x+w-156,y+27,27,step.stars)
  p.sprite(26,x+w-88,y+25,28)
  p.label(String(step.ap),x+w-64,y+26,19,step.ap<=5?'#ff906c':cream)
  p.cross(x+w-25,y+26,34,()=>{
    if(rep){g.replay=null;g.resetZoom();g.navigate('reports',false)}
    else if(!g.motion)g.finish()
  },rep?'关闭回放':'结束出征')
  const by=B-104
  plate(p,x,by,w,94,18)
  if(rep){
    const len=rep.r.events.length
    p.label(step.note||'继续前进',x+13,by+20,15,cream,'left',true,w-90)
    p.label((rep.idx+1)+' / '+len,x+w-13,by+20,13,'#99e7d8','right')
    p.box(x+14,by+35,w-28,4,2,'#0a2e3e')
    p.box(x+14,by+35,(w-28)*(rep.idx+1)/len,4,2,'#64e1c1')
    const t=(w-42)/4
    const arr:[string,()=>void,Skin][]=[
      ['上一步',()=>{rep.idx=Math.max(0,rep.idx-1);rep.paused=true},'blue'],
      [rep.idx===len-1?'重播':rep.paused?'播放':'暂停',()=>{
        if(rep.idx===len-1){rep.idx=0;rep.paused=false}else rep.paused=!rep.paused
        rep.time=g.t
      },'honey'],
      ['下一步',()=>{rep.idx=Math.min(len-1,rep.idx+1);rep.paused=true},'blue'],
      [rep.speed+' 倍速',()=>{rep.speed=rep.speed===1?2:rep.speed===2?4:1},'teal']
    ]
    arr.forEach(([str,fn,s],i)=>p.btn(x+10+i*(t+7),by+45,t,39,str,fn,s))
  }else if(r){
    const plan=compareRoutes(r,g.target,g.cautious)
    const way=plan?.chosen
    const cost=plan?.cost||0
    const status=g.motion?step.note:r.trap!==null?'遇到机关 · '+pieces[r.board[r.trap]].name:
      r.end?r.end:way&&plan?(plan.canAvoid?(g.cautious?'绕行 · ':'近路 · '):'')+way.length+' 格用 '+cost+' 点'+
      (plan.hazards?'  ·  '+plan.hazards+' 处机关另计':'  ·  无新机关')+(cost>r.ap?'  ·  点数不够':''):
      onKeep(r)?'两题正确即可夺旗 · 已对 '+r.right+' 题':
      r.stars===0?'点金库预览路线，再点一次出发':r.stars===1?(r.medalTile!==undefined&&!r.carrying?'一星已保留 · 去夺旗，或绕路收集校徽':'已保住一星，可以继续去蓝顶城堡夺旗'):'已保住两星，返回南岸城门得三星'
    p.label(status,cx,by+20,15,cost>r.ap?'#ffb187':cream,'center',true,w-28)
    const a=plan?.canAvoid?w*.19:w*.246,b=plan?.canAvoid?w*.19:w*.246,mid=w-34-a-b
    const moving=!!g.motion
    const primary=r.end?'查看战果':r.trap!==null?'处理机关':way?'出发':onKeep(r)?'夺旗挑战':r.stars===0?'选金库':r.stars===1?'去夺旗':'回城门'
    if(!canScout(r)||way)p.btn(x+10,by+38,a,45,way?'取消':'战术',moving?undefined:()=>{if(way)g.target=-1;else g.navigate('goal')},'blue')
    else p.btn(x+10,by+38,a,45,'侦察',moving?undefined:()=>g.send({k:'ask',purpose:'scout'}),'blue',28)
    if(plan?.canAvoid){
      const label=g.cautious?'走近路':plan.extra?'绕行 +'+plan.extra+' 格':'避开机关'
      p.btn(x+17+a,by+38,mid*.55-4,45,label,()=>{g.cautious=!g.cautious;g.live()},'teal',-1,'切换路线')
      p.btn(x+20+a+mid*.55,by+38,mid*.45-3,45,primary,()=>g.go(),'honey')
    }else p.btn(x+17+a,by+38,mid,45,moving?'行进中':primary,moving?undefined:()=>g.go(),'honey')
    p.btn(x+w-b-10,by+38,b,45,r.stars?'结算':'撤退',moving?undefined:()=>g.finish(),r.stars?'teal':'red')
  }
  zoomHud(g)
}
export function drawHud(g:App){
  if(g.home)homeHud(g)
  else if(g.editor)buildHud(g)
  else raidHud(g)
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
  if(t-g.fireworks<1900){
    const z=(t-g.fireworks)/1900
    const c=p.c;c.save()
    for(let i=0;i<52;i++){
      const vx=Math.sin(i*691.7)*.57,vy=.65+(i*217%151)*.006
      const dx=x+w*z*vx,dy=h*(.61-vy*z+1.22*z*z)
      c.save();c.globalAlpha=Math.min(1,(1-z)*3)
      c.translate(dx,dy);c.rotate(i+z*12);p.box(-4,-2,9,5,1,['#ffcc42','#ff5b34','#55dabb','#ffef91'][i%4])
      c.restore()
    }
    c.restore()
  }
  if(toast.until>t&&(!g.modal||!toast.text.includes('金库，拿到'))){
    const width=Math.min(w-24,Math.max(132,toast.text.length*15+34))
    const y=g.modal?Math.max(f.T+4,(g.modal.body?.y||98)-101):g.editor?f.B-169:f.B-158
    p.box(x-width/2,y,width,35,16,'rgba(14,39,49,.94)','#ffe193',1.3)
    p.label(toast.text,x,y+18,14,cream,'center',true,width-19)
  }
}


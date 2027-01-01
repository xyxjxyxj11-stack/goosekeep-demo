import {GATE,boardCost,corePieces,counts,isTile,path,pieces,place,rares,rareCount,swap,validateBoard,xOf,yOf,at} from './core/board'
import {Cmd,Client,Mode,Report,View,OpenQuiz,Verdict} from './core/model'
import {onKeep,Raid} from './core/raid'
import {Box,clamp,dist,Ink,inside,Pt,Sound} from './ui/paint'
import {Frame,Popup} from './ui/panel'
import {drawWorld,Geometry,mapLayout,tileAt} from './ui/world'
import {firstAngle,flightYaw} from './ui/diorama'
import {drawHud,drawOverlay} from './ui/hud'
import {drawMenu} from './ui/menus'
import {previewFor,type RouteChoice} from './ui/routePreview'
export interface Engine{
  client:Client
  reduceMotion?:boolean
  sound(name:Sound):void
  preference(name:string,value?:string):string
  announce(text:string):void
}
export type Page='friends'|'more'|'help'|'profile'|'profiles'|'appearance'|'privacy'|'blocks'|'settings'|'study'|'units'|'wrong'|'quiz'|'feedback'|'library'|'piece'|'team'|'teamNew'|'teamLeave'|'raidList'|'opponents'|'pad'|'reports'|'defender'|'feedbackForm'|'info'|'prank'|'prankView'|'camp'|'result'|'trap'|'flag'|'tools'|'discard'|'tasks'|'goal'|'withdraw'
export type Modal=Popup&{page:Page;confirmSkip?:{scroll:number}}
type Editor={recommend?:number;b:string;prev:string[];tool:string;sel:number;version:number;origin:string;preview:boolean}
type Drag={start:Pt;startScroll:number;label:string;tile:number;last:number;orig:Pt;before:string;angle:number;tilt:number;spin:boolean;kind:'tap'|'orbit'|'scroll'|'map'|'pan'|'edit'|'pinch'|'no'}
type Motion={old:Raid;start:number;duration:number}
type Replay={r:Report;idx:number;paused:boolean;time:number;speed:number}
const newPopup=(page:Page):Modal=>({page,scroll:0,max:0})
export class App {
  view!:View
  f!:Frame
  geo!:Geometry
  modal:Modal|null=null
  history:Modal[]=[]
  camera={zoom:1,x:0,y:0}
  angle=firstAngle
  tilt=0
  panorama=false
  touring=false
  cinematic=true
  drift=true
  flight=false
  rideMix=0
  flightTurns=0
  playTime=0
  introTime=0
  placed=new Map<number,number>()
  dusk=false
  twilight=0
  viewSince=0
  staticView=false
  private sceneHits=0
  get reducedMotion(){return !!this.engine.reduceMotion}
  get three(){return !!this.p.landscape?.active&&!this.staticView}
  pinch:{length:number;zoom:number;point:Pt;start:Pt}|null=null
  editor:Editor|null=null
  replay:Replay|null=null
  motion:Motion|null=null
  verdict:{v:Verdict;q:OpenQuiz}|null=null
  result:Report|null=null
  target=-1
  cautious=false
  raidControls:Box[]=[]
  previewAt=0
  confirmMove:RouteChoice|null=null
  subject=0
  units:string[]=[]
  nick=0
  face=16
  piece=rares[0]
  infoTile=-1
  chosen=-1
  praline=1
  pickedTeam:Mode='split'
  bonus=''
  teamRoute:'long'|'short'|''=''
  purpose:'join'|'search'='join'
  digits=''
  query=''
  pickedReport:View['me']['reports'][number]|null=null
  pickedTarget=''
  practiceUnit=''
  translate=false
  music=true
  hint=true
  busy=false
  dirty=true
  error=''
  toast={until:0,text:''}
  fireworks=0
  drag:Drag|null=null
  dragPos:Pt|null=null
  t=Date.now()
  lastDraw=0
  lastSync=0
  friends?:import('./friends').Friends
  teamInvite=''
  offerTeam(){
    if(!this.teamInvite||!this.view||this.busy||!this.home||this.modal||this.drag||this.me.quiz)return
    const code=this.teamInvite
    this.teamInvite=''
    this.navigate('team',false)
    if(code==='squad'||code===this.view.team?.code)return
    if(this.view.team){
      this.say('你已有小队，保留原队伍',3500)
      return
    }
    this.purpose='join';this.digits=code;this.navigate('pad')
  }
  get me(){return this.view.me}
  get client(){return this.engine.client}
  get raid(){return this.me.raid}
  get page(){return this.modal?.page}
  get zoom(){return this.camera.zoom}
  get home(){return !this.replay&&!this.raid&&!this.editor}
  constructor(public p:Ink,public engine:Engine){}
  async start(){
    try{this.music=this.engine.preference('audio')!=='0';this.hint=this.engine.preference('help')!=='0';this.staticView=this.engine.preference('static')==='1';this.dusk=this.engine.preference('dusk')==='1';this.twilight=Number(this.dusk)}catch{}
    try{
      const setting=this.engine.preference('cinematic')
      this.cinematic=setting?setting==='1':!this.engine.reduceMotion
    }catch{this.cinematic=!this.engine.reduceMotion}
    this.drift=this.cinematic
    await this.send({k:'sync'})
  }
  resize(f:Frame){
    this.f=f;this.drag=null;this.pinch=null;this.p.pressed=''
    this.resetZoom();this.dirty=true
  }
  sound(s:Sound){if(this.music)try{this.engine.sound(s)}catch{}}
  say(text:string,ms=2600){
    if(text){this.toast={text,until:Date.now()+ms};this.engine.announce(text);this.dirty=true}
  }
  resetZoom(){this.camera={zoom:1,x:0,y:0}}
  faceGate(){
    this.resetZoom();this.angle=firstAngle;this.tilt=0;this.touring=false
    this.drift=false;this.flight=false;this.rideMix=0;this.live()
  }
  toggleCamera(){
    this.cinematic=!this.cinematic
    this.faceGate();this.drift=this.cinematic;this.introTime=0
    try{this.engine.preference('cinematic',this.cinematic?'1':'0')}catch{}
  }
  ride(){
    if(!this.home||!this.three)return
    if(!this.panorama)this.showVista(true)
    this.resetZoom();this.touring=false;this.flight=!this.flight
    this.viewSince=0;this.live()
  }
  showVista(active:boolean){
    this.drift=false;this.panorama=active;this.touring=false;this.viewSince=this.t
    if(!active)this.faceGate()
    this.live()
  }
  navigate(page:Page,stack=true){
    if(page==='quiz'||page==='result'||page==='camp'||page==='flag'||page==='trap')this.toast.until=0
    if(stack&&this.modal&&this.modal.page!==page)this.history.push(this.modal)
    if(!stack)this.history=[]
    this.modal=newPopup(page);this.dirty=true
  }
  replace(page:Page){this.modal=newPopup(page);this.dirty=true}
  close(){
    this.modal=this.history.pop()||null
    this.dirty=true
  }
  clear(){
    this.history=[];this.modal=null;this.dirty=true
    this.panorama=false;this.flight=false;this.rideMix=0;this.touring=false
  }
  live(){this.dirty=true}
  async switch(id?:string){
    if(!this.client.switch||this.busy)return
    this.busy=true
    try{
      this.view=await this.client.switch(id);this.resetUi()
      this.restore();this.say('欢迎回来，'+this.me.name)
    }catch(e){this.say((e as Error).message)}
    finally{this.busy=false;this.dirty=true}
  }
  resetUi(){
    this.editor=null;this.motion=null;this.replay=null;this.cancelRoute();this.query=''
    this.verdict=null;this.result=null;this.chosen=-1;this.translate=false;this.practiceUnit=''
    this.clear();this.resetZoom()
  }
  restore(){
    if(this.me.quiz){
      const mission=this.me.quiz.purpose
      const back:Partial<Record<typeof mission,Page>>={review:'wrong',challenge:'piece',study:'study',team:'team'}
      if(this.me.quiz.piece)this.piece=this.me.quiz.piece
      if(back[mission])this.navigate(back[mission]!,false)
      this.navigate('quiz');this.chosen=-1
    }else if(this.raid)this.checkRaid()
  }
  async send(cmd:Cmd,done?:(v:View)=>void,quiet=false){
    if(this.busy)return
    this.busy=true;this.dirty=true
    const prior=this.view?.me,old=prior?.raid,quiz=prior?.quiz
    try{
      const v=await (this.friends?.action(cmd)??this.client.send(cmd))
      this.view=v;this.error='';this.lastSync=Date.now()
      if(v.notice)this.say(v.notice)
      if(cmd.k==='sync'){
        if(!prior||prior.id!==v.me.id||prior.serial!==v.me.serial||prior.quiz?.q.id!==v.me.quiz?.q.id){
          this.resetUi();this.restore()
        }else if(!quiet)this.say('进度已同步')
        if(!quiet)this.query=''
      }
      if(cmd.k==='start'){
        this.resetUi()
        this.toast.until=0
      }
      if(cmd.k==='move'||cmd.k==='pass'){
        this.clear();this.cancelRoute();this.toast.until=0
        if(old&&v.me.raid){
          const count=v.me.raid.events.length-old.events.length
          const reward=v.me.raid.events.at(-1)?.kind==='star'?420:0
          this.motion={old,start:Date.now(),duration:clamp(count*186,310,2800)+reward}
          this.sound('step')
        }
      }
      if(cmd.k==='ask'){this.chosen=-1;this.translate=false;this.navigate('quiz')}
      if(cmd.k==='skip'){
        this.close()
        if(this.raid){this.clear();this.checkRaid()}
      }
      if(v.verdict&&quiz){
        this.verdict={v:v.verdict,q:quiz}
        this.sound(v.verdict.good?'right':'wrong')
        this.replace('feedback')
      }
      if(v.report){
        this.resetZoom();this.clear()
        this.replay={r:v.report,idx:0,paused:false,time:Date.now(),speed:v.report.direction==='drill'?2:1}
      }
      if(v.result){
        this.result=v.result;this.resetZoom();this.navigate('result',false)
        if(v.result.stars)this.cheer()
      }
      done?.(v)
    }catch(e){
      const msg=(e as Error).message||'请稍后再试'
      if(!this.view)this.error=msg
      else if(!quiet)this.say(msg,3700)
      if(this.view&&cmd.k!=='sync'&&(/请刷新|题目已更新|未在|没有正在|状态已更新/.test(msg))){
        this.busy=false;await this.send({k:'sync'},undefined,true)
      }
    }finally{this.busy=false;this.dirty=true}
  }
  cheer(){this.fireworks=Date.now();this.sound('win')}
  checkRaid(old?:Raid){
    const r=this.raid
    if(!r)return
    if(old&&old.stars<r.stars)this.cheer()
    if(r.end){this.navigate('camp',false);return}
    if(r.trap!==null){this.navigate('trap',false);return}
    if(onKeep(r)){this.navigate('flag',false);return}
    const last=r.events[r.events.length-1]
    if(last.kind!=='move')this.say(last.note)
    else if(!r.stars&&r.board.includes('F')&&r.reveal)this.say('真金库位置已标记')
  }
  afterAnswer(again=false){
    const f=this.verdict
    if(!f)return
    this.verdict=null
    this.close()
    if(this.raid){
      if(f.q.purpose==='flag'&&this.raid.stars===2&&f.v.good)this.cheer()
      this.clear();this.checkRaid()
    }else if(again){
      const {purpose,piece}=f.q
      if(purpose==='study'||purpose==='challenge')this.send({k:'ask',purpose,piece,unit:this.practiceUnit||undefined})
      else if(purpose==='review'&&this.me.wrong.length)this.send({k:'ask',purpose:'review',index:0})
      else if(purpose==='team'&&this.view.team)this.send({k:'ask',purpose:'team',route:this.view.team.route})
    }
  }
  finish(){
    if(this.friends?.attacking&&this.raid?.stars){void this.send({k:'finish',prank:0});return}
    if(this.raid?.stars){this.praline=1;this.navigate('prank')}
    else this.navigate('withdraw')
  }
  cancelRoute(){
    this.target=-1;this.cautious=false;this.confirmMove=null
    this.dirty=true
  }
  selectRoute(cautious:boolean){
    this.cautious=cautious;this.previewAt=Date.now();this.confirmMove=null;this.toast.until=0
    this.dirty=true
  }
  destination(n:number){
    const r=this.raid
    if(!r||this.motion||r.end)return
    if(r.trap!==null){this.navigate('trap',false);return}
    if(n===r.pos){
      if(onKeep(r)){this.cancelRoute();this.navigate('flag',false)}
      else {this.cancelRoute();this.say('点选想去的方格')}
    }else if(path(r.board,r.pos,n)){
      if(this.target===n){
        // Keep a deliberate second tap on a clear path as a shortcut. A fast
        // double tap, a hazard or a final move always leaves the preview open.
        const plan=previewFor(r,n)?.[Number(this.cautious)]
        if(plan&&!plan.hazards&&!plan.exhausts&&!plan.unknown&&Date.now()-this.previewAt>=480)this.go()
      }else {this.target=n;this.selectRoute(false)}
    }else this.say('这里不能通过，换一格试试')
    this.dirty=true
  }
  nextGoal(){
    const r=this.raid!
    if(r.end){this.navigate('camp',false);return}
    if(r.trap!==null){this.navigate('trap',false);return}
    if(onKeep(r)){this.navigate('flag',false);return}
    if(!r.stars&&r.board.indexOf('V')!==r.board.lastIndexOf('V')){
      this.say('两座金库，请点一座或先侦察');return
    }
    this.destination(r.stars===0?r.board.indexOf('V'):r.stars===1?r.board.indexOf('K'):GATE)
  }
  go(){
    if(this.target<0)return this.nextGoal()
    if(!this.raid||this.motion||this.busy)return
    const plan=previewFor(this.raid,this.target)?.[Number(this.cautious)]
    if(!plan)return this.cancelRoute()
    if(plan.exhausts&&this.confirmMove!==plan){
      this.confirmMove=plan;this.dirty=true;return
    }
    this.send({k:'move',tile:this.target,cautious:this.cautious})
  }
  beginEdit(tool='move'){
    this.clear();this.resetZoom();this.placed.clear()
    this.editor={b:this.me.board,origin:this.me.board,version:this.me.version,tool,prev:[],sel:-1,preview:false}
  }
  saveEdit(){
    const e=this.editor!
    const error=validateBoard(e.b,this.me.unlocked)
    if(error){this.say(error);return}
    if(boardCost(e.b)-boardCost(e.origin)>this.me.gold){this.say('金币不够，拆掉一些建筑或去练习');return}
    if(e.b===e.origin){this.endEdit();return}
    this.send({k:'layout',board:e.b,version:e.version},()=>{this.endEdit();this.sound('place')})
  }
  endEdit(){this.clear();this.editor=null;this.placed.clear();this.resetZoom()}
  undo(){
    const e=this.editor!
    e.b=e.prev.pop()||e.b;e.sel=-1;this.placed.clear();this.dirty=true
  }
  selectTool(t:string){this.editor!.tool=t;this.editor!.sel=-1;this.dirty=true}
  paint(tile:number){
    if(!isTile(tile))return
    const e=this.editor!,b=e.b,t=e.tool,here=b[tile]
    if(here===t)return
    if(t==='move')return
    if(corePieces.includes(here)){this.say('核心建筑请用搬移工具');return}
    if(t!=='.'&&here!=='.'&&here!==':'){this.say('格子已占用，先搬走或拆除');return}
    if(counts(b,t)>=pieces[t].max){this.say(pieces[t].name+'已达上限');return}
    if(pieces[t].rare&&rareCount(b)>=3){this.say('最多放三座稀有建筑');return}
    e.b=place(b,tile,t);this.placed.set(tile,Date.now());this.dirty=true
  }
  stroke(from:number,to:number){
    if(from<0||to<0)return
    let x=xOf(from),y=yOf(from)
    while(x!==xOf(to)||y!==yOf(to)){
      if(Math.abs(xOf(to)-x)>=Math.abs(yOf(to)-y))x+=Math.sign(xOf(to)-x)
      else y+=Math.sign(yOf(to)-y)
      this.paint(at(x,y))
    }
  }
  applyMove(from:number,tile:number){
    const e=this.editor!
    if(!isTile(tile)||!isTile(from))return
    if(from===GATE||tile===GATE){this.say('城门固定在南岸');return}
    e.b=swap(e.b,from,tile);e.sel=-1
    if(from!==tile){this.placed.set(tile,Date.now());this.placed.set(from,Date.now())}
  }
  pointerDown(a:Pt){
    if(!this.f||this.busy||this.pinch)return
    const hit=this.p.hit(a),tile=this.geo?tileAt(this.geo,a):-1
    if(this.raid&&!this.modal&&(!hit||this.p.hits.indexOf(hit)<this.sceneHits)&&
      this.raidControls.some(box=>inside(a,box)))return
    const d:Drag=this.drag={start:a,startScroll:this.modal?.scroll||0,label:hit?.label||'',tile,last:tile,
      orig:{x:this.camera.x,y:this.camera.y},before:this.editor?.b||'',kind:'tap',
      angle:this.angle,tilt:this.tilt,spin:!!this.view&&this.home&&this.three&&!this.modal&&(!hit||this.p.hits.indexOf(hit)<this.sceneHits)}
    this.p.pressed=d.label;this.dirty=true
    if(d.spin)this.drift=false
    if(!this.view||this.modal||hit||this.motion||this.replay)return
    if(this.editor&&tile>=0&&this.editor.tool!=='pan'){
      d.kind='edit'
      if(this.editor.tool!=='move')this.paint(tile)
    }else d.kind=this.editor?.tool==='pan'?'pan':'map'
  }
  pointerMove(a:Pt){
    const d=this.drag
    if(!d||this.pinch)return
    const delta=dist(a,d.start),dx=a.x-d.start.x,dy=a.y-d.start.y
    if(delta<6&&d.kind!=='scroll')return
    this.p.pressed=''
    if(d.spin&&(d.kind==='orbit'||this.zoom<=1.01||this.panorama)){
      d.kind='orbit';this.touring=false;this.flight=false
      this.angle=d.angle-dx*4.5/Math.max(350,Math.min(this.f.w,this.f.h))
      const base=this.f.wide?.646:.828
      this.tilt=clamp(d.tilt-dy*.0039,.309-base,1.149-base)
    }else if(this.modal?.body&&inside(d.start,this.modal.body)&&this.modal.max>0){
      d.kind='scroll'
      this.modal.scroll=clamp(d.startScroll-dy,0,this.modal.max)
    }else if(d.kind==='edit'&&this.editor){
      const n=tileAt(this.geo,a)
      if(this.editor.tool==='move'){
        if(d.tile!==GATE&&!['.',':'].includes(this.editor.b[d.tile]))this.dragPos=a
      }else if(n>=0&&n!==d.last&&['#','.',':'].includes(this.editor.tool)){
        this.stroke(d.last,n);d.last=n
      }
    }else if((d.kind==='map'||d.kind==='pan'||d.spin)&&this.zoom>1){
      d.kind='pan'
      this.camera.x=d.orig.x+dx;this.camera.y=d.orig.y+dy
    }else if(delta>12)d.kind='no'
    this.dirty=true
  }
  pointerUp(a:Pt,cancel=false){
    const d=this.drag
    this.p.pressed='';this.drag=null;this.dragPos=null;this.dirty=true
    if(!d||this.pinch)return
    const e=this.editor
    if(cancel||this.busy){if(e&&d.kind==='edit'){e.b=d.before;this.placed.clear()}return}
    if(d.kind==='tap'){
      const hit=this.p.hit(a)
      if(hit&&hit.label===d.label){this.sound(hit.sound||'tap');hit.on()}
    }else if(d.kind==='map'&&this.raid&&!this.raidControls.some(box=>inside(a,box))){
      const tile=tileAt(this.geo,a)
      if(tile!==-1){this.sound('tap');this.destination(tile)}
    }else if(d.kind==='edit'&&e){
      const tile=tileAt(this.geo,a)
      if(e.tool==='move'&&tile!==-1){
        if(d.tile!==tile&&!['.',':'].includes(e.b[d.tile]))this.applyMove(d.tile,tile)
        else if(e.sel>=0)this.applyMove(e.sel,tile)
        else if(tile===GATE)this.say('南岸城门不可移动')
        else if(!['.',':'].includes(e.b[tile])){e.sel=tile;this.say('再点一格放下，也能互换位置')}
        else this.say('点建筑可搬移，画墙请切换工具')
      }
      if(e.b!==d.before){
        e.prev.push(d.before);if(e.prev.length>80)e.prev.shift()
        this.sound('place')
      }
    }
  }
  pinchTo(a:Pt,b:Pt){
    if(this.modal||!this.view)return
    const pt={x:(a.x+b.x)*.5,y:(a.y+b.y)*.5}
    if(!this.pinch){
      if(this.home){this.drift=false;this.flight=false}
      this.pointerUp(a,true)
      this.pinch={length:Math.max(5,dist(a,b)),zoom:this.zoom,point:pt,start:{x:this.camera.x,y:this.camera.y}}
    }
    const k=this.pinch
    const z=clamp(k.zoom*dist(a,b)/k.length,1,2.4)
    const center=this.geo.center
    this.camera.x=pt.x-center.x-(k.point.x-center.x-k.start.x)*z/k.zoom
    this.camera.y=pt.y-center.y-(k.point.y-center.y-k.start.y)*z/k.zoom
    this.camera.zoom=z;this.dirty=true
  }
  wheel(n:number){
    if(this.modal)this.modal.scroll=clamp(this.modal.scroll+n,0,this.modal.max)
    else if(this.editor||this.raid||this.home&&this.three){
      if(this.home){this.drift=false;this.flight=false}
      this.camera.zoom=clamp(this.zoom-n*.002,1,2.4)
    }
    this.dirty=true
  }
  key(key:string){
    if(this.busy)return
    if(this.page==='friends'&&this.friends?.typing)this.friends.keypress(key)
    if(this.page==='pad'){
      if(/^\d$/.test(key))this.digits=(this.digits+key).slice(0,6)
      if(key==='Backspace')this.digits=this.digits.slice(0,-1)
    }
    if(key==='Escape'&&this.panorama){this.showVista(false);return}
    if(key==='Escape'){
      const h=this.p.hits.find(t=>t.label==='关闭')
      if(h)h.on()
      else if(this.editor&&!this.modal){this.selectTool('move')}
      else if(this.raid)this.cancelRoute()
    }
    if(this.page==='quiz'&&!this.modal?.confirmSkip&&/^[a-dA-D1-4]$/.test(key))this.chosen='abcd'.includes(key.toLowerCase())?'abcd'.indexOf(key.toLowerCase()):Number(key)-1
    this.dirty=true
  }
  onResume(){
    if(this.view&&this.client.mode==='server'&&!this.busy&&!this.motion&&!this.drag&&!this.editor)
      this.send({k:'sync'},undefined,true)
  }
  update(t=Date.now()){
    if(!this.f)return false
    if(this.teamInvite)this.offerTeam()
    if(this.friends?.pending)this.friends.offer()
    this.t=t
    if(this.motion&&t-this.motion.start>=this.motion.duration){
      const old=this.motion.old;this.motion=null;this.checkRaid(old);this.dirty=true
    }
    const rep=this.replay
    if(rep&&!rep.paused&&!this.modal&&t-rep.time>=400/rep.speed){
      if(rep.idx>=rep.r.events.length-1)rep.paused=true
      else {rep.idx++;rep.time=t}
      this.dirty=true
    }
    if(this.toast.until&&this.toast.until<=t){this.toast.until=0;this.dirty=true}
    if(this.view&&this.client.mode==='server'&&!this.busy&&!this.drag&&!this.motion&&
      (this.page==='team'||!this.page&&this.home)&&t-this.lastSync>(this.client.live?90000:12000)){
      this.lastSync=t
      this.send({k:'sync'},undefined,true)
    }
    const animated=!!this.motion||t-this.fireworks<1900||this.placed.size>0
    const interval=animated||this.panorama||this.view&&this.home&&this.three?28:this.three?48:80
    if(!this.dirty&&(this.modal&&!animated||t-this.lastDraw<interval))return false
    const dt=this.lastDraw?clamp((t-this.lastDraw)/1000,0,.1):0
    if(this.view&&!this.modal){
      this.playTime+=dt
      if(this.three&&this.home&&!this.drag&&!this.pinch){
        if(this.panorama&&this.touring)this.angle+=dt*.302
        else if(!this.panorama&&this.drift){
          this.introTime+=dt
          const u=Math.max(0,1-this.introTime/3.65)
          const idle=Math.max(0,this.introTime-3)
          this.angle=firstAngle-.698*u*u+.352*Math.sin(idle*.316)
          this.tilt=-.324*u*u+.056*Math.sin(idle*.449)
        }
      }
    }
    // Pick a continuous arc at the endpoints. Re-wrapping in the middle
    // of a transition can abruptly flip the view when crossing 180 degrees.
    if(this.rideMix===1||this.rideMix===0&&this.flight)
      this.flightTurns=Math.round((this.angle-flightYaw(this.playTime,this.f.wide))/(Math.PI*2))
    this.rideMix=clamp(this.rideMix+(this.flight?1:-1)*dt*.967,0,1)
    for(const [n,start] of this.placed)if(t-start>=625)this.placed.delete(n)
    const endLight=this.dusk&&(!this.view||this.home)?1:0
    this.twilight+=clamp(endLight-this.twilight,-dt*1.47,dt*1.47)
    this.lastDraw=t;this.dirty=false
    const {p,f}=this,c=p.c
    p.stop()
    c.save();c.lineJoin='round';c.lineCap='round'
    c.clearRect(0,0,f.w,f.h)
    if(this.view){
      this.geo=mapLayout(this)
      if(!this.three){this.panorama=false;this.flight=false;this.rideMix=0;this.touring=false}
      drawWorld(this)
      this.sceneHits=p.hits.length
      drawHud(this)
      if(this.modal)drawMenu(this)
    }
    drawOverlay(this)
    c.restore()
    return true
  }
}
export function frame(width:number,height:number,inset={top:0,bottom:0,left:0,right:0,capsule:0}):Frame{
  const wide=width>height*1.11
  const scale=wide?clamp(Math.min(height/730,width/1070),.64,1.45):clamp(width/(width>=700?625:400),.8,1.32)
  const w=width/scale,h=height/scale
  return {w,h,T:inset.top/scale,B:h-inset.bottom/scale,L:inset.left/scale,R:w-inset.right/scale,
    capsule:inset.capsule/scale,scale,wide}
}

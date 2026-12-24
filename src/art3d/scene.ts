import {pieces,N,xOf,yOf,neighbours} from '../core/board'
import {Mesh,rng,sin,cos,Vec,TAU} from './mesh'
import {boat,island,islet,lily,grass,flowerPatch,pier,pathTile,WATER} from './island'
import {model} from './village'
import {flag,goose} from './craft'
import {actorModel} from './actors'

export type View3D={x:number;y:number;px:number;pitch:number;yaw:number;w:number;h:number;distance?:number;lift?:number}
export type Item={key:string;x:number;y:number;z:number;yaw:number;scale:number;roll:number;tile:number}
export type Scene={list:Item[];blobs:number[][];moving:Item[];route:number[];id:string}
export type Mode='city'|'build'|'raid'
export const item=(key:string,x=0,y=0,z=0,yaw=0,scale=1,roll=0,tile=-1):Item=>({key,x,y,z,yaw,scale,roll,tile})
export function geometry(key:string){
 switch(key){
  case 'island':return island()
  case 'pier':return pier()
  case 'grass':return grass()
  case 'flowers':return flowerPatch()
  case 'trees1':return islet(1)
  case 'trees2':return islet(2)
  case 'beacon':return islet(3)
  case 'lily':return lily()
  case 'boat':return boat()
  case 'swimmer':{const m=new Mesh(key);goose(m,0);return m}
  case 'flag':{const m=new Mesh(key);flag(m,0,0,0,1,0xff338c);return m}
  case 'lake':{
   const m=new Mesh(key)
   m.effect(7,()=>m.face(Array.from({length:80},(_,j)=>[109*sin(j*TAU/80),0,109*cos(j*TAU/80)] as Vec),0x57d4e0,[0,1,0]))
   return m
  }
 }
 if(key.startsWith('path'))return pathTile(Number(key.slice(4)))
 return (key.length>1?actorModel(key):null)||model(key)
}
// Use the same pinhole projection for model vertices, hit areas and lights.
// Grid views deliberately stay orthographic so the nine rows are equal.
export function project(v:View3D,x:number,y:number,z:number){
 const ground=x*sin(v.yaw)+z*cos(v.yaw),h=y-(v.lift||0)
 const depth=ground*cos(v.pitch)+h*sin(v.pitch)
 const k=v.distance?1-depth/v.distance:1
 const px=v.px/Math.max(.1,k)
 return {x:v.x+px*(x*cos(v.yaw)-z*sin(v.yaw)),y:v.y+px*(sin(v.pitch)*ground-h*cos(v.pitch)),px,k}
}
export const homeSize:Record<string,number>={K:1.098,V:1.122,F:1.122,T:1.037,h:1.04,L:1.04,G:1.142,W:1.16,H:1.158,a:1.117,p:1.019,b:1.07,f:1.194}
export const pieceHeight:Record<string,number>={K:4.92,V:1.72,F:1.72,T:1.06,h:1.37,L:1.78,G:1.49,W:1.79,H:1.733,a:1.56,p:1.62,b:.34,l:.471,f:1.152,'#':.521,B:.715,M:1.8,P:1.69,C:1.62,J:1.21,E:1.37,R:2.14,N:1.46,Q:1.59,D:1.48,A:1.44,U:1.59}
export const pieceWidth:Record<string,number>={K:3.26,V:1.28,F:1.28,T:1,h:1.3,L:1.475,G:1.6,W:.91,H:1.6,a:1.28,p:1.16,b:.92,l:1.04,f:1.134}
export function dimension(key:string,mode:Mode,pitch:number){
 if(mode==='city')return homeSize[key]||1.07
 if(key==='#')return 1
 const width=pieceWidth[key]||1.13,height=pieceHeight[key]||1.3
 const cap=mode==='build'?.88:1.076
 const rise=key==='K'?1.395:mode==='raid'?1.31:1.096
 return Math.min(cap/width,rise*Math.tan(pitch)/height)
}
function decorateShore(s:Scene){
 const {list}=s
 // A cluster of small fir islands around the lagoon. None blocks the grid.
 for(const [x,z,size] of [[-8.75,-6.72,1.26],[-5.91,-10.4,1.17],[-3.91,-10.76,.79],[8.89,-6.41,1.06],[10.17,.318,1.32],[-9.985,.17,.82],[-8.87,4.51,1.254],[5.57,8.99,1.15],[-4.43,10.36,1.09],[-2.74,10.96,.84]]){
  list.push(item(x>z?'trees2':'trees1',x,WATER,z,z,size))
 }
 list.push(item('beacon',4.78,WATER,-7.85,-.476,.895))
 for(const [x,z,size] of [[-2,6.55,.89],[2.3,-6.403,1.02],[-1.37,-6.939,.743],[6.049,-1.078,.979],[-6.45,2,.93],[3.78,6.094,.81],[-6.641,-4.157,.773],[6.8,4.69,.744]]){
  list.push(item('lily',x,WATER+.024,z,x,size))
 }
}
// Walk a circuit of connected paving on the actual player map. In a
// dead end, reverse along the same road, never through a placed wall.
function footpath(board:string){
 let longest:number[]=[]
 for(let at=0;at<N;at++){
  if(board[at]!==':')continue
  const trail=[at]
  while(trail.length<=N){
   const n=trail[trail.length-1],adj=neighbours(n).filter(j=>board[j]===':')
   if(trail.length>=6&&adj.includes(at))return trail
   const next=adj.find(j=>!trail.includes(j))
   if(next===undefined)break
   trail.push(next)
  }
  if(trail.length>longest.length)longest=trail
 }
 return longest.length<2?[]:longest.concat(longest.slice(1,-1).reverse())
}
export function layout3D(board:string,mode:Mode,pitch:number,prank=0,hide=-1){
 const s:Scene={list:[],blobs:[],moving:[],id:board+mode+prank+'/'+hide+'/'+pitch.toFixed(4),route:mode==='city'?footpath(board):[]}
 const {list,blobs}=s,rand=rng(473)
 list.push(item('lake',0,WATER),item('island'),item('pier'))
 decorateShore(s)
 const street=(n:number)=>n>=0&&n<N&&(!pieces[board[n]].block&&!'.b'.includes(board[n])||board[n]==='L')
 for(let n=0;n<N;n++){
  const x=xOf(n)-4,z=yOf(n)-4,key=board[n]
  const path=street(n)
  if(path){
   const code=(x>-4&&street(n-1)?1:0)+(x<4&&street(n+1)?2:0)+(street(n-9)?4:0)+(street(n+9)?8:0)
   list.push(item('path'+code,x,0,z))
  }
  if(key==='.'&&mode!=='build'){
   for(let j=0;j<3;j++)list.push(item((j===0&&n%3===0)?'flowers':'grass',x+(rand()-.5)*.85,0,z+(rand()-.5)*.863,rand()*6,.64+rand()*.6))
  }
  if(n===hide||key==='.'||key===':')continue
  const scale=dimension(key,mode,pitch)
  let yaw=0
  if(key==='#'&&(board[n-9]==='#'||board[n+9]==='#')&&!(x>-4&&board[n-1]==='#'||x<4&&board[n+1]==='#'))yaw=Math.PI/2
  else if(mode==='city'){
   if('pablf'.includes(key))yaw=rand()*6
   if('hVFLH'.includes(key))yaw=-.112*Math.sign(x)
  }
  const y=path?.058:0
  const dz=mode==='city'?(key==='K'?-.438:key==='L'?-.14:key==='T'?-.013:0):key==='#'?0:.178
  list.push(item(key,x,y,z+dz,yaw,scale,0,n))
  const width=(pieceWidth[key]||1)*scale
  blobs.push([x,z+dz,width*.549,key==='#'?.373:width*.462,key==='b'?.54:.938])
  if(key==='H'){
   s.moving.push(item('wings',x+sin(yaw)*scale*.66,y+scale*.949,z+dz+cos(yaw)*scale*.66,yaw,scale,0,n))
  }
  if(key==='K'&&prank&&mode==='city'){
   if(prank===2)for(const d of [-1,1,0])list.push(item('b',x+.915*d,y+1.63*scale,z+dz+.841,d,.95))
   else list.push(item(prank===1?'duck':'flag',x+.517,y+2.19*scale,z+dz+.824,0,1.55))
  }
 }
 return s
}
export const flightAngle=(t:number)=>-3.11+.241*t
export function airship(t:number){
 const a=flightAngle(t),r=6.434+.294*sin(t*.893)
 return item('balloon',sin(a)*r,2.476+.863*cos(a)+.213*sin(1.68*t),cos(a)*r,a+.352*sin(t*.77),1,.072*sin(1.664*t))
}
function villager(s:Scene,t:number,n:number){
 const route=s.route,l=route.length
 const dist=(l+2.26+t*1.186-n*.67)%l
 const j=Math.floor(dist),u=dist-j
 const prev=route[(j+l-1)%l],a=route[j],b=route[(j+1)%l],next=route[(j+2)%l]
 const curve=(f:(k:number)=>number,v:number)=>{
  const base=f(a)-4+(f(b)-f(a))*v
  // Ease the two sides of every right angle into a small fillet.
  if(v<.19)return base+(f(b)+f(prev)-2*f(a))*(.19-v)**2/.76
  if(v>.81)return base+(f(a)+f(next)-2*f(b))*(v-.81)**2/.76
  return base
 }
 const yaw=Math.atan2(curve(xOf,u+.035)-curve(xOf,u-.035),curve(yOf,u+.035)-curve(yOf,u-.035))
 const stride=t*8.95+n*2.68
 return item(n===0?'professor':'duckling',curve(xOf,u),.061+Math.abs(sin(stride))*.052,curve(yOf,u),yaw,n?.421:.566,.095*sin(stride))
}
export function animatedItems(s:Scene,t:number,city:boolean){
 const out:Item[]=[]
 for(const part of s.moving)out.push({...part,roll:.433+t*1.471+part.tile*.025})
 if(city){
  if(s.route.length)for(let j=0;j<(s.route.length>=8?3:1);j++)out.push(villager(s,t,j))
  out.push(airship(t))
  // A flock makes broad, banked turns at different altitudes.
  for(let j=0;j<4;j++){
   const a=t*.382+j*.152+.488,r=4.748+j*.695
   out.push(item('gull',sin(a)*r,3.604+.289*sin(t*2.06-j)+j*.267,cos(a)*r,a+Math.PI*.5,.484+j*.051,.229*cos(t*.93+j)))
  }
  for(const b of s.list){
   if(b.key==='h'){
    const x=b.x+(.348*cos(b.yaw)-.177*sin(b.yaw))*b.scale,z=b.z-(.177*cos(b.yaw)+.348*sin(b.yaw))*b.scale
    for(let j=0;j<4;j++){
     const u=(.457*t+j*.25+b.tile*.15)%1
     const r=(.059+.15*u)*Math.min(1,(1-u)*4)
     out.push(item('mist',x+.57*u*u+.062*sin(6*u+t),1.33*b.scale+u*1.283,z+.116*u,t,r))
    }
   }
   if(b.key==='f')for(let j=0;j<9;j++){
    const u=(t*1.33+j*.1667)%1,a=j*2.399+t*.292,r=.239+u*.217
    out.push(item('drop',b.x+r*sin(a)*b.scale,b.y+(.67+.51*u-.94*u*u)*b.scale,b.z+r*cos(a)*b.scale,a,.042))
   }
  }
 }
 const boatX=1.93+sin(t*.389)*1.17
 out.push(item('boat',boatX,WATER+.032+.041*cos(t*1.53),7.21+cos(t*.389)*.431,-.36+.289*sin(.389*t),1.055,.083*sin(t*1.823)))
 for(let i=0;i<3;i++){
  const j=t*.494+i*.502
  out.push(item(i?'duckling':'swimmer',-1.26-1.42*cos(j)-i*.569,WATER-.161+sin(j*6)*.041,-6.367+sin(j)*.459+(i===2?-.552:0),.62+sin(j)*.893,i?.477:.694))
 }
 return out
}

export function skyline(out:Item[],v:View3D,t:number){
 if(!v.distance||v.pitch>.63)return
 for(let k=0;k<24;k++){
  const a=k*Math.PI/12
  const r=34.2+6.82*sin(k*67.38)
  if(cos(a-v.yaw)<-.25&&k%4!==1)out.push(item('hill',r*sin(a),WATER,r*cos(a),a,.972+.479*cos(k*8.56)))
  const u=a+.009*t
  if(cos(u-v.yaw)<-.21)out.push(item('cloud',32*sin(u),7.128+3.603*sin(k*81.427),32*cos(u),u,1.582+.665*cos(k*7.4)))
 }
}

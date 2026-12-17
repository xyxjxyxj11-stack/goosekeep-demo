import {Mesh,Vec,Pigment,rng,sin,cos,TAU,tint,unit} from './mesh'
import {bead,flag,ivory,white,lemon,red,navy,gold,beam,wood,fir,teal,lamp,door,windowBay,slate,brick} from './craft'
import {maple,pine} from './village'

const mixed=[0x489936,0x79b438,0xb8cb43,0x2f982d,0x87c340]
const cliffs=[0xc79361,0xd7a377,0xe0ac79,0x9f7160,0xbd865d,0xe3bc83]
const randomOf=(rand:()=>number,palette:number[])=>palette[Math.floor(rand()*palette.length)]
export const WATER=-.97
function rim(i:number){
 const n=((i%1)+1)%1,a=n*TAU,u=sin(a),v=cos(a),q=Math.max(Math.abs(u),Math.abs(v))
 const r=5.07/Math.pow(u**8+v**8,.125)+.059*cos(17*a)+.042*sin(24*a)
 return {x:u*r,z:v*r,a:Math.atan2(u**7,v**7),f:q}
}
export function island(){
 const m=new Mesh('island'),rand=rng(105)
 // A scalloped turf lip over hand-sized sandstone blocks.
 const section=(h:number,r:number,ny:number,c:Pigment,last:number)=>{
  const ix=m.v.length/10
  for(let j=0;j<128;j++){
   const {x,z,a}=rim(j/128)
   const p:Vec=[x*r,h,z*r]
   m.vertex(p,unit([sin(a),ny,cos(a)]),c,6)
  }
  if(last>=0)m.band(last,ix,128)
  return ix
 }
 let prev=-1
 for(const [h,r,v,c] of [[-.45,.957,-.64,0x6b5036],[-.264,.995,-.45,0x896237],[-.174,1.004,-.14,0x5a972d],[-.082,1.006,.52,0x86bf38],[-.024,1,.92,0xb4d73f],[0,.973,8,0xb1d74a],[0,.9,100,0x9ed147]]){
  prev=section(h,r,v,c,prev)
 }
 const pivot=m.vertex([0,0,0],[0,1,0],0x99d747,6)
 for(let j=0;j<128;j++)m.i.push(pivot,prev+j,prev+(j+1)%128)
 m.box(0,-.775,0,9.699,.971,9.69,0x825245,.452)
 for(let j=0;j<67;j++){
  const {x,z,a}=rim((j+.24)/67)
  m.at(x*.932,0,z*.932,a,1,()=>{
   const col=randomOf(rand,cliffs)
   const w=.64+rand()*.295,y=-.224-rand()*.146
   m.at(0,0,0,rand()*.236-.118,1,()=>{
    m.box(0,y-.437,-.086,w,1.041,.819,col,.148)
    m.box(.042,-.894,.065,w*1.3,.372,.789,tint(col,.74),.103)
    if(rand()>.47)m.box(.053,y-.086,.286,w*.86,.285,.273,tint(col,1.11),.074)
    if(rand()>.42)m.orb(-.17,-.202,.304,.297,.135+rand()*.131,.198,randomOf(rand,mixed),7)
    if(rand()>.71)for(let k=0;k<3;k++)m.orb(-.19+k*.093,-.269-rand()*.279,.407,.068,.133,.065,k===0?fir:0x72ac2a,6,4)
   })
   if(j%4===1){
    for(let i=0;i<2;i++){
     const r=.12+rand()*.266
     m.orb(rand()*.567,WATER+.017,.44+i*.302,r,r*.79,r,.5>rand()?0x96a5a2:0x637780,7,4)
    }
   }
  })
 }
 // Keep the entire playing surface clear; shrubs decorate only the outer ledge.
 for(let j=0;j<83;j++){
  const {x,z,a}=rim((j+rand()*.53)/83)
  if(Math.abs(x)<.85&&z>3)continue
  const s=.118+rand()*.146
  m.at(x*.944,-.014,z*.944,a,1,()=>{
   if(j%5<3){
    for(let k=0;k<3;k++){
     const t=s*(.59+rand()*.52)
     m.orb((k-1)*.188,t*.22,rand()*.13,t,t*.828,t*.91,randomOf(rand,mixed),7,4)
    }
    if(j%3===0)for(let k=0;k<3;k++)m.orb(k*.142-.137,s*.767,.089,.056,.071,.056,k===1?white:red,6,4)
   }else if(j%5===3)m.orb(0,.031,0,s,.121,s*.739,0xe9bb82,7,4)
  })
 }
 return m
}
export function pier(){
 const m=new Mesh('pier')
 for(const s of [-1,1])m.box(.419*s,-.231,5.704,.131,.188,2.398,beam,.021)
 for(let j=0;j<13;j++){
  const z=4.542+j*.189,y=Math.max(-.17,.011-j*.025)
  m.box(0,y-.06,z,1.108+.038*sin(j*74),.118,.182,[0xb46332,0xcd8344,0xdd8c4d,0xc6783d][j%4],.021)
  for(const s of [-1,1])m.cyl(s*.393,y-.006,z,.018,.016,beam,6)
 }
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const x=s*.512,z=4.63+.708*i,y=i<2?.25:.163
  m.cyl(x,WATER-.013,z,.082,y-WATER+.035,wood,9,.087)
  m.cyl(x,y-.073,z,.095,.091,beam,10)
  m.cyl(x,y,z,.087,.034,0xf2b975,10)
  if(i<3)m.tube([[x,y-.05,z],[x,y-.136,z+.195],[x,y-.173,z+.345],[x,y-.14,z+.523],[x,i===0?.191:.101,z+.708]],.023,ivory)
  if(i===1)lamp(m,x,y,z,.648)
 }
 return m
}
export function grass(){
 const m=new Mesh('meadow')
 for(let j=0;j<4;j++)m.at(0,0,0,j*1.87,1,()=>{
  const s=.045+cos(j*19.77)*.024
  m.face([[-.026,0,.007],[.027,0,-.007],[.041,s+.036,.055]],j%2?0x6ca52b:0xbede34,[0,1,0])
 })
 return m
}
export function flowerPatch(){
 const m=grass()
 for(let k=0;k<3;k++){
  const x=k*.086-.085,z=sin(k*19.353)*.162,h=.079+sin(k*6.718)*.044
  m.rod([x,0,z],[x,h,z],.009,fir,4)
  m.orb(x,h,z,.041,.038,.041,k===1?lemon:white,6,4)
 }
 return m
}
export function pathTile(key:number){
 const m=new Mesh('paving'),rand=rng(7269)
 const x0=key&1?-.501:-.375,x1=key&2?.501:.375,z0=key&4?-.501:-.375,z1=key&8?.501:.375
 const w=x1-x0,d=z1-z0
 m.box((x1+x0)/2,.014,(z1+z0)/2,w,.045,d,0xb48a50,.018)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const lo=i===0?0:i/3+(j%2?.078:-.042),hi=i===2?1:(i+1)/3+(j%2?.078:-.042)
  m.box(x0+w*(lo+hi)*.5,.04+rand()*.006,z0+d*(j+.5)/3,w*(hi-lo)-.009,.052,d/3-.011,
   randomOf(rand,[0xffdc94,0xe5af6e,0xffcc85,0xf6cf89,0xe9b776]),.023)
 }
 return m
}
function lighthouse(m:Mesh){
 // Stone plinth, tapered stripes, the lamp room and its wrap-around balcony.
 m.cyl(0,.28,0,.56,.15,slate,18,.52,.038)
 for(let k=0;k<4;k++)m.cyl(0,.43+k*.342,0,.465-k*.038,.342,k%2?red:white,18,.427-k*.038)
 door(m,0,.424,.455,.227,.374,navy)
 for(let j=0;j<4;j++)m.at(0,0,0,j*TAU/4,1,()=>windowBay(m,0,1.183,.374,.147,.239))
 m.cyl(0,1.769,0,.354,.143,brick,18,.524,.02)
 m.cyl(0,1.902,0,.536,.074,slate,18,.536,.024)
 m.cyl(0,1.976,0,.318,.099,navy,14,.29,.027)
 m.effect(2,()=>m.cyl(0,2.068,0,.287,.383,lemon,12,.287,.024))
 for(let j=0;j<12;j++)m.at(0,0,0,j*TAU/12,1,()=>{
  m.cyl(0,1.939,.486,.019,.231,white,6)
  if(!(j%2))m.cyl(0,2.035,.285,.026,.438,navy,6)
 })
 m.hoop(0,2.151,0,.484,.022,white,24)
 m.cyl(0,2.424,0,.389,.066,brick,16,.39,.011)
 m.turn(0,2.49,0,[[0,.39],[.094,.341],[.201,.195],[.224,.034]],red,16,true)
 bead(m,0,2.724,0,.066)
 m.cyl(0,2.73,0,.027,.222,navy,8,.012)
 for(const a of [-1,1])m.at(a*.596,.284,-.28,a, .49,()=>pine(m,a===1?0x28a464:0x82aa35))
}
export function islet(index:number){
 const m=new Mesh('littleIsland'+index),rand=rng(639+2207*index)
 m.turn(0,0,0,[[-.22,1.12],[.05,1.054],[.19,.928],[.221,.871]],0xd0925d,14,true,.909)
 m.turn(0,.142,0,[[0,.904,.6],[.086,.981],[.145,.891],[.207,.678],[.224,.05]],0x8fc83a,16,true,.897)
 for(let j=0;j<9;j++){
  const a=TAU*j/9,r=.15+rand()*.208
  m.at(sin(a),.04,cos(a)*.91,a,1,()=>{
   m.orb(0,0,0,r,r*(.63+.48*rand()),r*.654,randomOf(rand,[0x8893a0,0xc49e76,0x777a87]),7,5)
   if(j%2)m.orb(0,.151,-.236,.256,.237,.264,randomOf(rand,mixed),8,5)
  })
 }
 if(index===3){lighthouse(m);return m}
 for(let j=0;j<3;j++){
  const x=(j-1)*.475
  m.at(x,.279,j===1?-.353:.095,.863*j,j===1?1.28:.92-rand()*.31,()=>{
   if(index===1&&j===0)maple(m,0xffa01e)
   else pine(m,j===1?0x218668:j===0?0x23a568:0x72ad36)
  })
 }
 return m
}
export function lily(){
 const m=new Mesh('lilies')
 for(const [x,z,r] of [[0,0,.328],[.374,.244,.205],[-.388,.18,.185],[.211,-.334,.154]]){
  m.cyl(x,0,z,r,.044,r>.24?0x50a833:0x98c941,12,r,.012)
 }
 for(let j=0;j<6;j++)m.at(0,0,0,j*TAU/6,1,()=>m.rx(-.48,()=>m.orb(0,.054,.152,.093,.066,.126,0xff88b4,7,5)))
 bead(m,0,.164,0,.087,lemon)
 return m
}
export function boat(){
 const m=new Mesh('regatta')
 m.turn(0,0,0,[[-.086,.423],[.19,.709],[.265,.734]],wood,18,true,.51)
 m.turn(0,0,0,[[.145,.691],[.219,.752],[.299,.775]],navy,18,true,.52)
 m.turn(0,0,0,[[.291,.772],[.344,.777]],0xffdd8b,18,false,.52)
 m.turn(0,0,0,[[.346,.682],[.351,.694]],0xd28948,18,false,.525)
 m.cyl(-.112,.336,0,.032,1.352,beam,10)
 m.rod([-.569,.452,0],[.627,.452,0],.024,wood)
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const v=i/8
   const pt=(u:number,d:number):Vec=>[-.113+s*((s<0?.581:.71)*(1-u)*d+.047),.482+u*(s<0?.924:1.129),sin(d*Math.PI)*.175*(1-u)]
   for(let j=0;j<5;j++){
    const a=j/5,b=(j+1)/5
    const p=[pt(v,a),pt(v,b),pt(v+.125,b),pt(v+.125,a)]
    m.face(s>0?p:p.reverse(),i===1||i===5?red:white)
   }
  }
 }
 flag(m,-.112,1.519,0,.424,red)
 bead(m,.64,.364,0,.063,gold)
 for(let j=-1;j<=1;j++)m.orb(j*.261,.196,.365,.054,.049,.024,teal,7)
 return m
}

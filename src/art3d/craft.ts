import {Mesh,Pigment,Vec,sin,cos,TAU,tint} from './mesh'
export const ivory=0xffe9bb,white=0xfff9df,stone=0xd4c6ad,slate=0x66778f,deep=0x2a3453,wood=0x8b472d,beam=0x593144
export const gold=0xffb72e,lemon=0xffdc5c,red=0xf64239,brick=0xba3438,coral=0xf46936,blue=0x2267df,navy=0x233885
export const fir=0x118464,teal=0x10ada5,lagoon=0x20d3e9,plum=0x8137ab,ink=0x192640
export function bead(m:Mesh,x:number,y:number,z:number,r:number,c:Pigment=gold,n=9) {
 m.effect(1,()=>m.orb(x,y,z,r,r,r,c,n))
}
export function ring(m:Mesh,y:number,r:number,h:number,c:Pigment=gold,n=20){
 m.effect(1,()=>m.cyl(0,y,0,r,h,c,n,r,h*.26))
}
export function disk(m:Mesh,x:number,y:number,z:number,r:number,w:number,c:Pigment,n=16){
 m.at(x,y,z,0,1,()=>m.rx(Math.PI*.5,()=>m.cyl(0,-w/2,0,r,w,c,n,r,w*.25)))
}
export function star(m:Mesh,x:number,y:number,z:number,r:number,c:Pigment=gold,n=5){
 const pts=Array.from({length:n*2},(_,j)=>{const a=j*Math.PI/n,k=r*(j%2?.56:1);return [x+sin(a)*k,y+cos(a)*k,z] as Vec})
 m.effect(1,()=>{
  for(let j=0;j<pts.length;j++){
   const a=pts[j],b=pts[(j+1)%pts.length]
   const a2:Vec=[a[0],a[1],z-r*.24],b2:Vec=[b[0],b[1],z-r*.24]
   m.face([b,a,[x,y,z+r*.32]],c)
   m.face([a,b,b2,a2],tint(c,.81))
   m.face([a2,b2,[x,y,z-r*.34]],c)
  }
 })
}
export function coin(m:Mesh,x:number,y:number,z:number,r:number){
 m.effect(1,()=>{
  disk(m,x,y,z,r,r*.34,gold,22)
  disk(m,x,y,z+r*.18,r*.78,r*.055,0xe68217,22)
  m.at(x,y,z,0,1,()=>m.rx(Math.PI/2,()=>m.hoop(0,r*.15,0,r*.87,r*.084,lemon)))
  star(m,x,y,z+r*.245,r*.68,lemon)
 })
}
export function crown(m:Mesh,x:number,y:number,z:number,r:number){
 m.at(x,y,z,0,r,()=>{
  ring(m,0,1,.25,lemon)
  m.cyl(0,.15,0,.91,.35,gold,16,1.06)
  for(let j=0;j<6;j++)m.at(0,0,0,j*TAU/6,1,()=>{
   m.face([[-.54,.37,.86],[.54,.37,.86],[0,1.17,1.07]],lemon)
   m.face([[.54,.37,.86],[-.54,.37,.86],[0,1.17,1.07]],gold)
   bead(m,0,1.13,1.055,.142,lemon,7)
  })
  bead(m,0,.42,1,.18,red,8)
 })
}
export function goose(m:Mesh,role=16,rig=false){
 const plumage=role===18?0xffdd3a:0xfff9ee
 m.orb(0,.32,0,.39,.315,.50,plumage,16)
 m.orb(0,.45,-.36,.24,.17,.27,plumage)
 for(const s of [-1,1]){
  m.effect(rig?9:0,()=>m.orb(.285*s,.34,-.02,.134,.19,.31,role===18?0xffba24:0xf2debb,12))
  m.effect(rig?10:0,()=>m.orb(.146*s,.058,.106,.126,.062,.19,0xf48328))
 }
 m.orb(0,.57,.256,.205,.315,.202,plumage,12)
 m.orb(0,.803,.291,.305,.292,.298,plumage,18)
 for(const s of [-1,1]){
  m.effect(rig?11:0,()=>{
   m.orb(.151*s,.84,.541,.039,.055,.034,0x302444,10)
   m.orb(.144*s,.858,.57,.011,.014,.012,white,6)
  })
  m.orb(.203*s,.756,.492,.053,.022,.032,0xff9b7d,8)
 }
 m.orb(0,.743,.603,.139,.066,.138,0xff751b,12)
 m.orb(0,.77,.62,.145,.055,.145,0xffae27,12)
 if(role!==18){
  const scarf=role===16?blue:role===31?teal:red
  m.hoop(0,.569,.245,.217,.055,scarf,16)
  m.box(.16,.465,.433,.115,.21,.07,scarf,.025)
  bead(m,0,.55,.48,.053,lemon)
 }
 if(role===16)crown(m,0,1.044,.27,.197)
 if(role===31||role===38){
  for(const s of [-1,1]){
   m.at(.151*s,.825,.575,0,1,()=>m.rx(Math.PI/2,()=>m.hoop(0,0,0,.111,.016,ink,14)))
  }
  m.box(0,.846,.582,.112,.019,.024,ink,0)
  m.cyl(0,1.012,.27,.221,.13,navy,16)
  m.at(0,1.14,.27,.42,1,()=>m.box(0,0,0,.57,.053,.56,deep,.02))
  m.rod([.286,1.156,.35],[.311,.946,.32],.018,gold)
  bead(m,.311,.945,.32,.04)
 }
 if(role===17){
  m.turn(0,1.015,.29,[[0,.24],[.036,.27],[.107,.193],[.139,.05]],blue,16)
  bead(m,0,1.16,.29,.042)
 }
}
export function flag(m:Mesh,x:number,y:number,z:number,s:number,c:Pigment=red){
 m.at(x,y,z,0,s,()=>{
  m.cyl(0,0,0,.032,1.07,wood,9,.024)
  bead(m,0,1.072,0,.066,lemon,10)
  // The cloth is subdivided along the wind direction. The stitched edge stays pinned.
  const section=(u:number,v:number):Vec=>[u*.79,.97-.416*v-.05*sin(u*4.7)+Math.max(0,u-.75)*(v-.5)*.82,.11*sin(7.4*u)]
  for(let j=0;j<9;j++)for(let h=0;h<3;h++){
   const start=m.v.length/10
   for(const [u,v] of [[j/9,[0,.073,.927][h]],[j/9,[.073,.927,1][h]],[(j+1)/9,[.073,.927,1][h]],[(j+1)/9,[0,.073,.927][h]]]){
    m.vertex(section(u,v),[-.54*cos(u*7.4),0,1],h===1?c:lemon,3+u*.9)
   }
   m.i.push(start,start+1,start+2,start,start+2,start+3)
  }
 })
}
// Semicircular arch recessed in a wall facing +Z.
function arch(m:Mesh,x:number,y:number,z:number,r:number,h:number,c:Pigment){
 const a:Vec[]=[[x-r,y,z],[x+r,y,z]]
 for(let k=0;k<=10;k++)a.push([x+r*cos(Math.PI*k/10),y+h-r+r*sin(Math.PI*k/10),z])
 m.face(a,c,[0,0,1])
}
export function windowBay(m:Mesh,x:number,y:number,z:number,w:number,h:number,lit=false){
 arch(m,x,y-.015,z,w*.62,h+.055,0xbaa080)
 arch(m,x,y,z+.008,w*.49,h,deep)
 m.effect(8,()=>arch(m,x,y+.017,z+.012,w*.355,h*.83,lit?0xffc45d:0x4397ca))
 m.box(x,y+.038*h,z+.013,w*1.38,h*.13,w*.6,white,.012)
 m.box(x,y+h*.54,z+.021,w*.81,h*.068,.018,ivory,0)
}
export function door(m:Mesh,x:number,y:number,z:number,w:number,h:number,c:Pigment=wood){
 arch(m,x,y,z,w*.65,h+w*.16,stone)
 arch(m,x,y,z+.015,w*.54,h+.028,beam)
 arch(m,x,y,z+.034,w*.45,h-.017,c)
 for(const s of [-1,1]){
  m.box(x+w*s*.595,y+(h-w*.5)*.5,z+.018,w*.121,h-w*.5,.125,ivory,.016)
  for(const u of [.19,.55])m.box(x+w*s*.242,y+h*u,z+.052,w*.39,h*.055,.036,beam,0)
  bead(m,x+w*s*.098,y+h*.36,z+.079,w*.059,lemon,7)
 }
 m.box(x,y+h*.45,z+.052,.015,h*.87,.022,beam,0)
 for(let j=-3;j<=3;j++){
  const a=j*.449
  m.at(x,y+h-w*.50,z+.026,0,1,()=>m.rz(a,()=>m.box(0,w*.583,0,w*.232,w*(j?.144:.224),.116,j?ivory:lemon,.018)))
 }
}
export function book(m:Mesh,x:number,y:number,z:number,s:number){
 m.at(x,y,z,0,s,()=>{
  for(const side of [-1,1])m.at(0,0,0,.34*side,1,()=>{
   m.box(.45*side,0,0,.93,1.22,.16,wood,.056)
   m.box(.45*side,.03,.097,.858,1.129,.142,0xffd68b,.057)
   m.box(.45*side,.063,.177,.829,1.06,.044,white,.02)
   for(let k=0;k<3;k++)m.box(.45*side,.25-.157*k,.214,.55,.048,.03,0xd4a662,.01)
  })
  m.box(.28,-.27,.24,.127,.66,.031,red,.008)
 })
}
export function lamp(m:Mesh,x:number,y:number,z:number,s:number){
 m.at(x,y,z,0,s,()=>{
  m.cyl(0,0,0,.053,.65,beam,7)
  m.cyl(0,.64,0,.125,.042,wood,6)
  m.effect(2,()=>m.cyl(0,.68,0,.105,.218,0xffdf75,6,.124))
  m.cyl(0,.899,0,.16,.121,deep,6,.025)
  bead(m,0,1.035,0,.031)
 })
}

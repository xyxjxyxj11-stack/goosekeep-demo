import {Mesh,Vec,TAU,sin,cos,unit,tint} from './mesh'
import {goose,bead,coin,star,white,gold,lemon,wood,navy,red,beam,ivory,blue,brick,flag} from './craft'

// Twelve inflated fabric gores, a brass crown, a rope bridle and a woven
// basket. The pivot is the basket floor, so the entire craft can bank.
function aerostat(m:Mesh){
 const profile=[
  [.88,.242],[1.06,.316],[1.24,.448],[1.52,.677],[1.84,.882],
  [2.13,.985],[2.39,1],[2.66,.935],[2.87,.818],[3.07,.61],
  [3.187,.367],[3.223,.145],[3.23,.047]
 ]
 const step=TAU/12
 for(let part=0;part<12;part++){
  const color=part%2?0xffedb2:0xf64533
  for(let k=0;k<profile.length;k++){
   const [h,r]=profile[k],a=profile[Math.max(0,k-1)],b=profile[Math.min(profile.length-1,k+1)]
   for(let j=0;j<=6;j++){
    const u=j/6,theta=(part+u)*step
    const bump=sin(u*Math.PI),radius=r*(.956+.071*bump)
    const slope=(b[1]-a[1])/(b[0]-a[0])
    const phi=theta-.278*cos(Math.PI*u)
    const n=unit([sin(phi),-slope,cos(phi)])
    const col=k===0||k===1||k>10?gold:color
    const v=m.vertex([sin(theta)*radius,h,cos(theta)*radius],n,tint(col,(.867+.139*bump)*(k<4?.904:1)),13+(3.23-h)*.31)
    if(j&&k)m.i.push(v-8,v-7,v,v-8,v,v-1)
   }
  }
  const pts:Vec[]=[]
  for(let j=0;j<=8;j++){
   const u=j/8,theta=(part+u)*step,r=(.963+.067*sin(Math.PI*u))*(.862-.085*sin(Math.PI*u))
   pts.push([sin(theta)*r,1.803-.13*sin(Math.PI*u),cos(theta)*r])
  }
  m.effect(8,()=>m.tube(pts,.019,lemon))
  m.at(0,0,0,step*part,1,()=>{
   bead(m,0,1.805,.837,.049,lemon)
   if(part%3===0){
    m.rod([0,.214,.39],[0,1.803,.83],.015,wood,6)
    m.rod([0,.232,.36],[0,1,.29],.021,beam,7)
    m.orb(0,.138,.384,.07,.118,.071,ivory,8)
   }
  })
 }
 m.cyl(0,3.204,0,.175,.063,brick,20,.118,.024)
 bead(m,0,3.299,0,.084,lemon)
 m.cyl(0,.842,0,.226,.118,navy,16,.271,.019)
 m.effect(2,()=>m.orb(0,.844,0,.141,.16,.141,lemon))
 m.cyl(0,-.054,0,.328,.364,0xaf5e28,16,.401,.031)
 for(let j=0;j<4;j++)m.hoop(0,.022+j*.077,0,.343+j*.015,.019,0xf2ab49,16)
 m.cyl(0,.28,0,.421,.089,navy,16,.423,.021)
 m.hoop(0,.37,0,.411,.026,gold,18)
 m.at(0,.232,0,.313,.482,()=>goose(m,17))
 for(let j=0;j<4;j++)m.at(0,0,0,Math.PI*.25+j*Math.PI/2,1,()=>star(m,0,.188,.404,.131,gold))
}
function gull(m:Mesh){
 m.orb(0,0,0,.123,.133,.352,white,10)
 m.orb(0,.077,.239,.116,.121,.159,white,10)
 m.rod([0,.066,.343],[0,.042,.542],.053,gold,6,.008)
 for(const d of [-1,1]){
  m.orb(.091*d,.111,.301,.018,.02,.022,beam,6)
  m.at(d*.07,.008,-.357,-d*.318,1,()=>m.orb(0,0,0,.096,.025,.206,ivory,8))
  // The wing roots are pinned. The shader flexes the wingtips a fraction
  // later than the shoulder on each downstroke.
  m.effect(12,()=>{
   const rows=[[.074,0,.188,-.205],[.273,.05,.197,-.214],[.483,.112,.186,-.132],
    [.72,.132,.109,-.152],[.856,.096,-.016,-.21],[1.044,.026,-.286,-.315]]
   for(let j=1;j<rows.length;j++){
    const shape=(row:number[],s:number):Vec=>[row[0]*d,row[1],row[s]]
    const v=rows[j-1],w=rows[j]
    m.face([shape(v,2),shape(w,2),shape(w,3),shape(v,3)],j===5?0x394665:white,[0,1,0])
   }
  })
 }
}
function hill(m:Mesh){
 m.turn(0,0,0,[[-1,3.4],[.06,3.41],[.35,2.91],[.67,2.81],[1.51,1.75],[1.94,1.16],[2.831,.56]],0x548096,13,true,.72)
 m.turn(0,0,0,[[-.25,3.67],[.024,3.59],[.061,3.42]],0x95ebed,16,true,.741)
 m.orb(-.55,1.671,.15,1.54,1.24,1.17,0x4f9e81,9)
 m.orb(.673,2.245,-.126,1.182,1.28,.916,0x447f83,10)
 for(let j=0;j<5;j++){
  const u=j*1.24
  m.orb(1.823*sin(u),.62+.294*cos(j*2.5),1.184*cos(u),1.26,1.263,1.02,0x489b88,8,5)
 }
 m.orb(.28,2.74,-.135,.914,.782,.724,0x64b070,8,5)
 for(let j=0;j<5;j++)m.at(1.08*sin(j*23.28)+.22,2.525+.438*cos(j*8.823),.439*sin(j*4.73),j,.79+sin(8*j)*.318,()=>{
  m.cyl(0,0,0,.399,1.286,0x137369,7,.016)
  m.cyl(0,.614,0,.311,.924,0x299573,7,.011)
 })
}
export function actorModel(key:string){
 const m=new Mesh(key)
 switch(key){
  case 'balloon':aerostat(m);break
  case 'gull':gull(m);break
  case 'hill':hill(m);break
  case 'cloud':
   for(const [x,y,r] of [[0,0,1],[1.136,-.248,.66],[-.94,-.331,.536],[.448,-.429,.746],[-.613,-.23,.723]])
    m.orb(x,y,0,r,r*.819,r*.784,white,10,6)
   break
  case 'mist':m.orb(0,0,0,1,.93,.93,0xfff7e8,9,6);break
  case 'drop':m.effect(2,()=>m.orb(0,0,0,1,1.24,1,0xaffaff,6,4));break
  case 'fleck':m.effect(1,()=>m.box(0,0,0,1.15,.728,.8,0xffb615,.122));break
  case 'loot':coin(m,0,0,0,.151);break
  case 'schoolFlag':flag(m,0,0,0,.956,red);break
  case 'visitor':goose(m,17,true);break
  case 'duckling':goose(m,18,true);break
  case 'professor':goose(m,31,true);break
  case 'guide':
   m.cyl(0,0,0,.494,.073,0x864826,24,.513,.012)
   m.cyl(0,.061,0,.506,.026,blue,24)
   m.effect(2,()=>m.hoop(0,.093,0,.485,.043,lemon,28))
   break
  default:return null
 }
 return m
}

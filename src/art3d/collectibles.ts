// Master meshes for inventory illustrations. Baked at build time to keep menus quick.
import {Mesh,Vec,sin,cos,TAU} from './mesh'
import {goose,book,bead,star,coin,flag,disk,crown,ring,
 white,ivory,red,wood,deep,blue,navy,gold,lemon,coral,teal,brick,slate} from './craft'
import {model,sails} from './village'
import {boat,lily,pathTile,pier} from './island'
const glaze=0x2c97e3
function plans(m:Mesh){
 m.at(.15,0,-.09,.3,1,()=>m.rz(-.254,()=>{
  m.box(0,0,0,1.11,1.194,.119,navy,.039)
  m.box(0,.006,.056,1.065,1.155,.076,glaze,.029)
  for(const x of [-.539,.539])m.cyl(x,-.677,.061,.123,1.302,blue,16,.127,.033)
  for(let j=0;j<3;j++){
   m.box(0,.374-j*.348,.102,.78,.031,.018,0x9de7ff,0)
   m.box(j*.324-.324,.035,.103,.032,.927,.019,0x9de7ff,0)
  }
 }))
 m.at(-.319,.099,.264,-.229,1,()=>m.rz(-.49,()=>{
  m.cyl(0,-.944,0,.143,1.289,0xb36129,16,.106,.041)
  ring(m,-.909,.153,.102,lemon)
  m.box(0,.376,0,1.067,.469,.403,deep,.085)
  m.box(0,.434,0,1.066,.334,.416,slate,.066)
  for(const x of [-.49,.49])m.box(x,.37,0,.167,.591,.502,0xb5cde0,.069)
  m.box(0,.391,0,.313,.514,.498,gold,.062)
  bead(m,0,.392,.25,.099,0xffe480)
 }))
}
function adventure(m:Mesh){
 for(let j=-1;j<=1;j++)m.at(.546*j,-.449,j?.023:.119,j*.081,1,()=>m.rz(.252*j,()=>m.rx(.976,()=>{
  m.box(0,-.049,0,.586,.154,.917,wood,.038)
  m.box(0,.011,0,.585,.088,.927,ivory,.03)
  for(let i=0;i<3;i++)m.orb(-.112+.1*i,.055,(i-1)*.244,.071,.021,.069,teal)
 })))
 m.at(-.298,-.226,.086,0,1.388,()=>m.rz(-.119,()=>flag(m,0,0,0,1)))
}
function post(m:Mesh){
 m.rz(.152,()=>{
  m.box(0,0,0,1.67,1.188,.206,0xce6830,.09)
  m.box(0,.034,.048,1.594,1.062,.203,ivory,.097)
  m.face([[-.759,.508,.157],[0,-.18,.202],[.76,.508,.16]],white)
  for(const s of [-1,1])m.rod([.756*s,.485,.168],[.016*s,-.124,.188],.034,0xbb6b3a)
  disk(m,0,-.096,.234,.294,.126,brick)
  disk(m,0,-.08,.272,.258,.108,red)
  star(m,0,-.065,.361,.186,lemon)
 })
}
function scope(m:Mesh){
 m.at(0,0,0,-.49,1,()=>m.rz(-.754,()=>{
  m.cyl(0,-.986,0,.183,.489,deep,16,.222,.04)
  m.cyl(0,-.598,0,.253,1.278,navy,20,.351,.048)
  for(const [y,r,h] of [[-.995,.239,.165],[-.587,.299,.119],[.022,.363,.113],[.471,.39,.102],[.614,.451,.226]])ring(m,y,r,h)
  m.cyl(0,.821,0,.385,.093,deep)
  m.orb(0,.883,0,.336,.188,.336,0x36ceef,16)
  m.orb(-.141,1.053,.022,.103,.035,.055,white)
 }))
}
function chest(m:Mesh){
 m.box(0,-.282,0,1.539,.751,.923,wood,.136)
 m.box(0,-.294,.042,1.565,.584,.934,blue,.081)
 m.box(0,-.607,0,1.613,.141,1.02,gold,.057)
 m.box(0,.086,0,1.666,.138,1.091,gold,.056)
 m.at(0,.173,-.422,0,1,()=>m.rx(-.455,()=>{
  m.box(0,.305,0,1.632,.721,.341,navy,.131)
  m.box(0,.349,0,1.666,.599,.367,glaze,.12)
  for(const s of [-1,1])m.box(s*.559,.289,.016,.147,.793,.42,gold,.064)
  m.box(0,.627,0,1.693,.113,.312,lemon,.04)
 }))
 for(const s of [-1,1])m.box(s*.583,-.269,.02,.131,.726,1.035,gold,.05)
 for(let i=0;i<9;i++)m.at((i%3-1)*.438,.238+.097*sin(i*12),-.267+Math.floor(i/3)*.227,.53*cos(i),1,()=>m.rx(-.31+.296*cos(4*i),()=>coin(m,0,0,0,.195)))
 disk(m,0,-.102,.552,.237,.114,gold)
 star(m,0,-.102,.647,.189,lemon)
}
function bolt(m:Mesh){
 const ps:Vec[]=[[-.036,.887,0],[.523,.887,0],[.171,.192,0],[.548,.192,0],[-.371,-.911,0],[-.182,-.162,0],[-.629,-.162,0]]
 for(let i=0;i<ps.length;i++){
  const a=ps[i],b=ps[(i+1)%ps.length],a2:Vec=[a[0],a[1],-.187],b2:Vec=[b[0],b[1],-.187]
  m.face([b,a,[0,0,.148]],i%2?lemon:gold,[0,0,1])
  m.face([a2,b2,b,a],coral)
 }
}
function medal(m:Mesh){
 for(const s of [-1,1])m.at(.182*s,-.481,-.117,0,1,()=>m.rz(s*.362,()=>{
  m.box(0,0,0,.408,.911,.161,red,.046)
  m.box(.163*s,0,.079,.047,.926,.034,gold,.016)
 }))
 coin(m,0,.201,0,.719)
 disk(m,0,.2,.19,.532,.104,navy,24)
 m.at(0,-.256,.194,-.588,.737,()=>goose(m,16))
}
function knob(m:Mesh,id:number){
 if(id===48)crown(m,0,0,0,.681)
 if(id===49){
  disk(m,0,0,0,.732,.189,gold,32)
  disk(m,0,0,.089,.61,.178,deep,32)
  for(let i=0;i<12;i++)m.rz(i*TAU/12,()=>m.box(0,.518,.18,.041,i%3?.067:.129,.046,ivory,.016))
  for(const sign of [-1,1])m.rz(sign===1?.617:Math.PI+.617,()=>{
   m.face([[-.181,0,.19],[.181,0,.19],[0,.642,.25]],sign===1?red:white)
  })
  bead(m,0,0,.243,.11)
 }
 if(id===50){
  for(let i=0;i<8;i++)m.rz(i*TAU/8,()=>m.box(0,.583,-.04,.269,.347,.292,ivory,.064))
  disk(m,0,0,-.021,.583,.329,white,28)
  disk(m,0,0,.14,.298,.065,slate,24)
  disk(m,0,0,.183,.223,.055,navy,24)
 }
 if(id===51){
  m.box(0,0,0,1.681,1.176,.562,deep,.161)
  m.box(0,.184,0,1.687,.608,.603,glaze,.104)
  m.box(0,.558,0,.8,.343,.462,navy,.092)
  m.box(-.493,.58,0,.254,.124,.306,red)
  disk(m,0,-.037,.339,.524,.177,gold,24)
  disk(m,0,-.037,.419,.424,.205,deep,24)
  m.orb(0,-.037,.478,.347,.347,.152,0x1696bd,16)
  m.orb(-.107,.1,.609,.092,.084,.041,white)
  bead(m,.602,.294,.28,.086,lemon)
 }
}
export function icon(id:number):Mesh{
 const m=new Mesh('collectible'+id)
 const map:Record<number,string>={25:'B',30:'J',32:'#',35:'b',36:'D',37:'R',38:'Q',39:'J',43:'l',47:'A'}
 if(id<16||map[id]){
  const key=map[id]||'KGVLhHMTCPEFpafW'[id]
  const base=model(key)
  if(key==='H')base.at(0,.949,.66,0,1,()=>base.rz(.61,()=>sails(base)))
  return base
 }
 switch(id){
  case 16:case 17:case 18:case 31:goose(m,id);break
  case 19:post(m);break
  case 20:plans(m);break
  case 21:book(m,0,0,0,1);star(m,0,.387,.404,.363,lemon);break
  case 22:case 41:
   for(const j of [-1,1,0])m.at(j*.511,j?.24:0,j?-.159:.472,-j*.491-.209,j?.864:1,()=>goose(m,id===41?0:j===0?16:j===1?17:18))
   break
  case 23:adventure(m);break
  case 24:coin(m,0,0,0,.75);break
  case 26:bolt(m);break
  case 27:star(m,0,0,0,.802,lemon);break
  case 28:scope(m);break
  case 29:chest(m);break
  case 33:return pathTile(15)
  case 34:return pier()
  case 40:return boat()
  case 42:return lily()
  case 44:m.rz(-.442,()=>{m.cyl(0,-.721,0,.272,1.442,ivory,19,.272,.034);ring(m,-.113,.302,.221,red);disk(m,0,0,.349,.226,.074,brick);star(m,0,0,.428,.161)});break
  case 45:m.rz(-.754,()=>{
   m.cyl(0,-.783,0,.081,1.132,gold);m.box(.073,-.695,0,.381,.164,.196,gold)
   disk(m,0,.448,0,.364,.203,gold);disk(m,0,.448,.128,.221,.1,glaze);bead(m,0,.467,.186,.117,teal)
  });break
  case 46:medal(m);break
  default:knob(m,id)
 }
 return m
}
export function iconView(id:number){
 const front=[19,21,24,26,27,28,44,45,46,49,50,51].includes(id)
 const duck=[16,17,18,31].includes(id)
 const straight=id===32||id===33||id===34
 const pitch=front?.162:duck?.209:id===33?Math.PI/2:id===34?1.36:id===48?.158:id===22?.224:id===23?.468:.478
 const yaw=straight?0:duck?-.511:id===24?.394:id===23?-.186:id===28?-.468:front?-.169:-.271
 return {pitch,yaw}
}

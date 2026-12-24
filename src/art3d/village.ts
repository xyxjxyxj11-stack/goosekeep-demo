import {Mesh,Pigment,Vec,TAU,cos,sin,tint,rng} from './mesh'
import {bead,book,coin,crown,disk,door,flag,goose,lamp,ring,star,windowBay,
 beam,blue,brick,deep,fir,gold,ivory,lagoon,lemon,plum,red,slate,stone,teal,white,wood} from './craft'

const brass=0xe78a26,tile=0xe54f32,alias=0x3263cc
function spire(m:Mesh,y:number,r:number,h:number,c:Pigment,tiers=4){
 // Curved flared eaves and separate overlapping courses catch the rim light.
 const radius=(t:number)=>(.042+.958*Math.pow(Math.max(0,1-t),1.36))*r
 m.cyl(0,y-.053,0,r*.909,.062,beam,18,r*.98,.014)
 for(let k=0;k<tiers;k++){
  const t=k/tiers,next=(k+1)/tiers,a=radius(t),b=radius(next)
  const w=h/tiers
  m.turn(0,y+k*w,0,[[0,a*.946,.62],[w*.105,a,.92],[w*.19,a*.961,1.14],[w*1.045,b*.873,.85]],tint(c,.9+t*.23),18)
 }
 ring(m,y-.02,r*1.009,.052,r>.386?gold:tint(c,1.135))
 if(r>.56){
  for(let i=0;i<8;i++)m.at(0,y,0,TAU*i/8,1,()=>m.rx(-.51,()=>{
   m.box(0,-.028,r*.992,.063,.173,.046,gold,.016)
  }))
 }
 m.cyl(0,y+h-.101,0,.048,.155,brass,10,.027)
 bead(m,0,y+h+.026,0,.057,lemon)
}
function turret(m:Mesh,r:number,h:number,c:Pigment,roofH:number,large=false){
 m.cyl(0,0,0,r*1.06,h*.18,stone,18,r,.02)
 m.turn(0,0,0,[[.06,r,.79],[.125,r,1],[h-.23,r],[h-.16,r*1.11,.91],[h-.065,r*1.08,.75],[h,r*1.08,.6]],ivory,20)
 m.cyl(0,.16,0,r*1.066,.07,ivory,18,r*1.066,.016)
 ring(m,h-.19,1.119*r,.067,large?gold:stone)
 m.cyl(0,h-.08,0,r*1.173,.085,white,20,r*1.158,.022)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  m.at(0,0,0,a,1,()=>{
   windowBay(m,0,h-(large?.799:.599),r*.994,r*.448,large?.465:.288,large&&j%3===0)
   if(large&&j%2===0)windowBay(m,0,h-1.43,r*.991,r*.377,.35)
   if(!large&&h>1.32&&j%2===0)m.box(0,.45,r,.104,.069,.026,0xe2bd90,.01)
  })
 }
 spire(m,h,r*1.38,roofH,c,large?5:3)
}
function crenels(m:Mesh,w:number,y:number,z:number,n:number,sz=.135,c:Pigment=white){
 m.box(0,y-sz*.4,z,w+.026,sz*.78,sz*1.31,c,sz*.17)
 for(let i=0;i<n;i++)m.box((i-(n-1)/2)*(w-sz)/(n-1),y+sz*.39,z,sz,sz,sz*1.24,c,sz*.17)
}
function shield(m:Mesh,x:number,y:number,z:number,r:number,c:Pigment=blue){
 m.at(x,y,z,0,r,()=>{
  for(let k=0;k<2;k++)m.at(0,0,k*.052,0,k?.815:1,()=>{
   m.face([[-.93,.83,0],[-.75,-.32,0],[0,-1.12,0],[.75,-.32,0],[.93,.83,0],[0,1.08,0]],k?c:lemon)
  })
  star(m,0,.06,.19,.56,lemon)
 })
}
function castle(m:Mesh){
 // A fortified island palace with a gatehouse and a stepped central keep.
 const seed=rng(258)
 m.box(0,.085,0,2.64,.17,1.76,slate,.085)
 m.box(0,.178,0,2.55,.138,1.696,stone,.066)
 for(const s of [-1,1])m.at(.8*s,.062,.94,0,.691,()=>flowers(m,false,13,s+5))
 m.at(0,.16,-.396,0,1,()=>{
  m.box(0,.91,0,1.62,1.83,.88,ivory,.077)
  m.box(0,1.72,0,1.77,.14,.99,stone,.042)
  m.box(0,1.86,0,1.77,.15,1.03,white,.037)
  for(const s of [-1,1])m.at(0,0,0,s>0?0:Math.PI,1,()=>crenels(m,1.71,1.988,.441,7,.16))
  m.at(0,1.806,-.064,0,1,()=>turret(m,.441,.898,blue,1.242,true))
  flag(m,0,3.965,-.064,.735)
  for(const s of [-1,1]){
   m.at(.701*s,1.497,.116,0,1,()=>turret(m,.228,.802,alias,.717))
   m.at(1.032*s,0,-.089,0,1,()=>turret(m,.293,1.947,blue,.954))
   windowBay(m,.412*s,1.115,.441,.17,.44,true)
  }
 })
 for(const s of [-1,1]){
  m.at(.837*s,.183,.277,0,1,()=>{
   m.box(0,.54,0,.946,1.075,.786,ivory,.038)
   m.box(0,.197,0,1,.14,.835,stone,.028)
   m.box(0,.962,0,1.05,.118,.88,0xe5b380)
   crenels(m,.975,1.139,.36,5)
   for(let j=0;j<3;j++)windowBay(m,(j-1)*.276,.4,.399,.127,.346)
  })
  m.at(1.185*s,0,.664,0,1,()=>{
   turret(m,.32,1.63,blue,1.07)
   ring(m,.049,.366,.097,slate)
   ring(m,.948,.337,.038,gold)
   flag(m,0,2.697,0,.426,s>0?red:0xffac23)
  })
  m.at(1.185*s,.049,.664,0,1,()=>{
   m.box(0,.617,.323,.222,.375,.029,brick,.014)
   shield(m,0,.56,.354,.122,red)
  })
  for(let j=0;j<5;j++){
   const y=.398+seed()*.68,x=.44+seed()*.441
   m.box(s*x,y,.674,.09,.037,.024,stone,.009)
  }
  m.at(.49*s,.13,.714,0,1,()=>{
   m.cyl(0,0,0,.153,1.382,ivory,12,.15)
   ring(m,1.237,.185,.082,brass,14)
   spire(m,1.36,.231,.584,blue,3)
  })
 }
 // A glazed blue gallery roof between the front and the high balcony.
 m.at(0,1.512,.521,0,1,()=>m.rx(.291,()=>{
  m.box(0,.024,0,.963,.083,.462,alias,.022)
  m.box(0,.068,.156,.941,.029,.039,gold,.013)
 }))
 m.box(0,.785,.42,1.07,1.353,.748,ivory,.06)
 m.box(0,1.362,.495,1.042,.087,.685,stone,.031)
 m.box(0,1.455,.483,1.116,.098,.771,white,.034)
 crenels(m,.691,1.542,.804,3,.149)
 door(m,0,.163,.81,.636,.96,0x9f4b24)
 shield(m,0,1.256,.918,.174)
 for(const s of [-1,1])lamp(m,s*.471,.174,.969,.785)
 for(let i=0;i<3;i++)m.box(0,.039+i*.057,1.21-i*.127,1.008-i*.051,.082,.219,i===2?ivory:stone,.02)
 // Two tiny parapet standards and the rear facade are visible when orbiting.
 m.at(0,0,0,Math.PI,1,()=>{
  for(let k=-2;k<=2;k++)windowBay(m,k*.277,.71,.84,.14,.395,k===0)
  shield(m,0,1.56,.86,.28)
 })
}
function roof(m:Mesh,y:number,w:number,d:number,rise:number,c:Pigment,rows=3){
 const a=Math.atan2(rise,w*.5),len=Math.hypot(w*.5,rise)
 for(const s of [-1,1])m.at(0,y+rise,0,0,1,()=>m.rz(-a*s,()=>{
  m.box(s*len*.5,0,0,len+.032,.108,d,beam,.02)
  for(let k=0;k<rows;k++){
   const t=(k+.5)/rows
   m.box(s*t*len,.085-k*.014,0,len/rows+.048,.094,d+.055,tint(c,1.047-k*.073),.032)
  }
 }))
 m.box(0,y+rise+.111,0,.129,.126,d+.089,tint(c,1.091),.044)
}
function house(m:Mesh,w:number,h:number,d:number,c:Pigment,rise:number){
 m.box(0,.065,0,w+.085,.127,d+.1,slate,.035)
 m.box(0,h*.5+.053,0,w,h-.03,d,ivory,.055)
 for(const s of [-1,1]){
  m.face([[-w*.5*s,h,d*.5*s],[w*.5*s,h,d*.5*s],[0,h+rise,d*.5*s]],white)
  for(const k of [-1,1])m.box((w*.5-.046)*s,h*.54,k*d*.48,.077,h,.086,wood,.014)
  m.at(s*w*.5,0,0,s*Math.PI*.5,1,()=>{
   for(const k of [-1,1])windowBay(m,d*k*.21,.237,.005,.144,h*.43,true)
  })
 }
 m.box(0,h,0,w+.051,.072,d+.05,wood,.014)
 m.box(0,.152,0,w+.025,.099,d+.047,0xc3814d,.022)
 roof(m,h-.093,w+.261,d+.178,rise+.113,c)
}
function academy(m:Mesh){
 m.at(0,0,-.048,0,1,()=>house(m,1.18,.611,.863,teal,.401))
 for(const s of [-1,1]){
  m.box(s*.421,.358,.406,.122,.599,.138,white,.031)
  m.box(s*.421,.127,.406,.183,.145,.178,ivory,.025)
  m.box(s*.421,.609,.403,.198,.084,.189,lemon)
  windowBay(m,.262*s,.241,.39,.111,.29)
  m.box(s*.319,.461,.387,.072,.715,.102,stone)
 }
 door(m,0,.095,.403,.319,.453)
 book(m,0,.838,.548,.237)
 m.at(0,1.014,-.068,0,1,()=>{
  m.box(0,.13,0,.35,.268,.344,ivory,.028)
  disk(m,0,.148,.19,.109,.039,gold)
  disk(m,0,.148,.221,.087,.026,white)
  m.box(.023,.158,.244,.062,.018,.019,deep,0)
  m.box(0,.187,.244,.017,.074,.022,deep,0)
  spire(m,.262,.28,.477,teal,3)
 })
 for(let i=0;i<2;i++)m.box(0,.025+.049*i,.544-.08*i,.626-i*.046,.052,.195,stone,.016)
}
function vault(m:Mesh){
 m.box(0,.092,0,1.195,.173,1.052,slate,.069)
 m.box(0,.42,0,1.103,.612,.952,0xf5b665,.052)
 m.box(0,.716,0,1.241,.111,1.06,wood,.032)
 m.box(0,.78,0,1.295,.097,1.112,lemon,.028)
 for(const side of [-1,1]){
  for(const z of [-.43,.46]){
   m.cyl(.463*side,.15,z,.082,.56,white,12)
   m.cyl(.463*side,.176,z,.106,.094,brass,12)
   m.cyl(.463*side,.61,z,.104,.088,brass,12)
  }
  windowBay(m,side*.328,.285,.485,.089,.279)
 }
 disk(m,0,.413,.495,.282,.08,beam)
 disk(m,0,.413,.548,.23,.061,slate)
 m.at(0,.413,.58,0,1,()=>m.rx(Math.PI/2,()=>m.hoop(0,0,0,.161,.025,lemon)))
 for(let j=0;j<3;j++)m.at(0,.413,.59,0,1,()=>m.rz(j*Math.PI/3,()=>m.box(0,0,0,.041,.36,.035,lemon,.01)))
 bead(m,0,.413,.625,.055)
 m.turn(0,.824,0,[[0,.584,.73],[.089,.607],[.268,.54],[.433,.391],[.513,.182],[.525,.021]],red,28,true,.88)
 for(let j=0;j<8;j++)m.at(0,.84,0,j*TAU/8,1,()=>{
  m.tube([[0,.005,.539],[0,.148,.548],[0,.335,.433],[0,.468,.26],[0,.512,.064]],.018,gold)
 })
 ring(m,1.309,.197,.104,lemon,16)
 coin(m,0,1.513,.037,.207)
}

function mill(m:Mesh){
 m.cyl(0,0,0,.533,.127,slate,16,.516,.034)
 m.cyl(0,.087,0,.482,.984,ivory,18,.346)
 ring(m,.852,.402,.079,wood)
 for(let j=0;j<4;j++)m.at(0,0,0,TAU*j/4,1,()=>{
  if(j)windowBay(m,0,.3,.448,.19,.29)
  else door(m,0,.061,.469,.279,.39)
 })
 spire(m,1,.517,.6,tile,3)
 m.rod([0,.949,.28],[0,.949,.652],.131,beam,12,.086)
}
export function sails(m:Mesh){
 for(let k=0;k<4;k++)m.rz(k*Math.PI/2,()=>{
  m.box(0,.376,0,.046,.81,.061,wood,.012)
  m.box(.119,.471,-.008,.203,.557,.035,white,.016)
  m.box(.216,.47,.008,.026,.567,.045,0xcf7b35,.009)
  for(let b=0;b<4;b++)m.box(.121,.226+b*.17,.012,.223,.021,.041,0xe3984f,.008)
 })
 disk(m,0,0,.04,.13,.108,wood)
 bead(m,0,0,.102,.076)
}
function dorm(m:Mesh,colour:Pigment=tile){
 house(m,1.024,.746,.784,colour,.409)
 m.box(.348,.985,-.177,.182,.619,.214,brick,.031)
 m.box(.348,1.284,-.177,.214,.093,.248,beam)
 for(const s of [-1,1]){
  windowBay(m,.298*s,.328,.407,.161,.289,true)
  m.box(s*.294,.319,.466,.268,.064,.157,wood)
  m.orb(s*.294,.357,.462,.124,.07,.064,fir,8)
  for(let j=-1;j<=1;j++)m.orb(s*.298+j*.064,.405,.487,.033,.04,.036,j?red:lemon,6)
 }
 door(m,0,.07,.401,.25,.486)
 disk(m,0,.891,.393,.138,.05,wood)
 disk(m,0,.891,.434,.101,.041,deep)
 m.box(0,.899,.465,.031,.204,.022,white,0)
 m.box(0,.899,.466,.221,.021,.023,white,0)
}
function wall(m:Mesh){
 m.box(0,.059,0,1.007,.118,.428,slate,.023)
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){
  const w=1/3
  m.box((j-1)*w,.146+.151*i,0,w-.004,.152,.348,(i+j)%2?0xd0c7b5:0xbeb7a8,.018)
 }
 crenels(m,1,.422,0,4,.161)
}
function gate(m:Mesh){
 for(const s of [-1,1]){
  m.at(.453*s,0,0,0,1,()=>turret(m,.243,.838,blue,.576))
  m.cyl(s*.444,0,0,.284,.118,slate,12)
  lamp(m,s*.478,.069,.274,.622)
 }
 m.box(0,.515,0,.696,.948,.503,stone,.044)
 door(m,0,.002,.264,.535,.762,deep)
 m.box(0,.86,.014,.748,.115,.63,white)
 crenels(m,.766,1,.215,4,.123)
 shield(m,0,.876,.353,.151,red)
}
export function pine(m:Mesh,c:Pigment=0x159065){
 m.cyl(0,0,0,.101,.56,wood,8,.074)
 for(let k=0;k<3;k++){
  const r=.446-.076*k,h=.678-.054*k
  // Scalloped skirt per bough.
  const y=.245+.293*k
  m.turn(0,y,0,[[0,r*.88,.57],[.067,r,.919],[.158,r*.907],[h*.88,r*.26,1.08],[h,.03,1.09]],tint(c,.87+k*.153),12,true,1)
  for(let i=0;i<7;i++)m.at(0,y,0,(i+k*.453)*TAU/7,1,()=>m.rx(-.394,()=>{
   m.orb(0,.031,r*.931,r*.401,.169,r*.219,tint(c,.876+k*.167+.071*sin(i)),7,4)
  }))
 }
}
export function maple(m:Mesh,c:Pigment=0xff7432){
 m.rod([0,0,0],[-.032,.8,0],.136,wood,8,.065)
 for(const s of [-1,1])m.rod([0,.346,0],[s*.34,.846,.02],.06,wood,7,.041)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  m.orb(.298*sin(a),.872+.095*sin(j*4),.293*cos(a),.319,.322,.318,tint(c,.93+.13*sin(j*3.57)),12,8)
 }
 m.orb(-.07,1.124,.017,.456,.407,.431,tint(c,1.105),13)
 m.orb(.165,1.257,.144,.254,.282,.263,0xffab2a,11)
 for(let k=0;k<11;k++)m.at(0,0,0,k*2.399,1,()=>m.orb(0,1.14+sin(k*4.2)*.17,.389+.069*cos(2.3*k),.136,.145,.139,k%2?0xfb8934:0xf95c25,8,5))
}
export function flowers(m:Mesh,whiteRose=false,count=7,seed=23){
 const rand=rng(seed)
 for(let i=0;i<count;i++){
  const x=rand()*.765-.38,z=rand()*.69-.33,h=.093+rand()*.149
  m.orb(x,h*.48,z,.102,h*.64,.115,i%2?fir:0x69bc36,7,4)
  m.orb(x,h+.018,z,.072,.069,.076,whiteRose?white:[red,lemon,0xff84b5][i%3],7,4)
 }
}
function fountain(m:Mesh){
 m.cyl(0,0,0,.562,.093,slate,22,.578,.024)
 m.cyl(0,.076,0,.512,.149,stone,22,.545,.019)
 m.hoop(0,.213,0,.512,.056,white,24)
 m.effect(2,()=>m.cyl(0,.18,0,.495,.052,lagoon,24))
 m.cyl(0,.199,0,.155,.362,white,16,.097,.019)
 ring(m,.5,.178,.076)
 m.cyl(0,.548,0,.107,.121,ivory,20,.318)
 m.hoop(0,.666,0,.289,.039,lemon)
 m.cyl(0,.641,0,.298,.042,lagoon,20)
 m.at(0,.647,0,.57,.391,()=>goose(m))
 for(let j=0;j<7;j++){
  const angle=j*TAU/7
  m.at(0,0,0,angle,1,()=>{
   m.effect(2,()=>m.tube([[0,.657,.214],[0,.662,.327],[0,.55,.394],[0,.35,.431],[0,.214,.438]],.019,0x95f8fc,5))
   m.effect(5,()=>m.orb(0,.297,.439,.034,.055,.041,white,6,4))
  })
 }
}
function spiral(m:Mesh){
 m.cyl(0,0,0,.462,.164,slate,20,.467,.032)
 m.cyl(0,.126,0,.395,.679,0x7960c2,18,.299,.051)
 ring(m,.744,.409,.119)
 const pts:Vec[]=[]
 for(let i=0;i<=56;i++){
  const t=i*TAU/56
  pts.push([.523*sin(t),1.255+.311*sin(t*2),.357*cos(t)])
 }
 m.tube(pts,.083,0x2fe2d1,10)
 m.tube(pts.map(([x,y,z])=>[x,y+.079,z]),.031,lemon)
 m.at(0,1.24,0,0,1,()=>m.rz(.73,()=>m.box(0,0,0,.354,.354,.354,lagoon,.066)))
 door(m,0,.091,.37,.245,.452)
}
function market(m:Mesh){
 m.box(0,.074,0,1.149,.141,.846,wood,.057)
 m.box(0,.269,0,1.046,.376,.782,brass)
 for(const s of [-1,1])m.box(.461*s,.617,0,.078,.935,.124,beam,.014)
 for(let i=-3;i<=3;i++){
  const c=i%2?red:white,x=i*.172
  for(const s of [-1,1]){
   m.at(x,.961,.231*s,0,1,()=>m.rx(.509*s,()=>m.box(0,0,0,.179,.068,.574,c,.017)))
   m.orb(x,.82,.461*s,.088,.126,.057,c,8)
  }
  m.orb(x*.811,.512,.269,.083,.08,.082,[red,lemon,0x87cb3a][(i+3)%3],8)
 }
 coin(m,0,1.154,.074,.205)
}
function clock(m:Mesh){
 m.box(0,.101,0,.775,.199,.789,slate)
 m.box(0,.703,0,.651,1.222,.641,ivory)
 for(let i=0;i<4;i++)m.at(0,0,0,i*Math.PI/2,1,()=>{
  windowBay(m,0,.256,.338,.189,.478)
  disk(m,0,1.026,.338,.258,.058,wood)
  disk(m,0,1.026,.379,.219,.045,lemon)
  disk(m,0,1.026,.408,.19,.041,white)
  m.box(0,1.089,.438,.034,.154,.017,deep,0)
  m.box(.055,1.025,.44,.137,.023,.017,deep,0)
 })
 m.box(0,1.31,0,.739,.123,.751,wood)
 spire(m,1.354,.54,.772,plum,3)
}
function special(m:Mesh,k:string){
 if(k==='N'){
  m.cyl(0,0,0,.49,.21,teal,16,.52)
  ring(m,.21,.52,.057,brass)
  m.at(0,.23,0,0,.94,()=>flowers(m,false,9))
  for(let j=0;j<3;j++)m.at(0,.2,0,j*TAU/3,1,()=>{
   const h=.62+j*.19
   m.rod([0,0,0],[.267,h,0],.038,fir)
   m.orb(.22,.42,0,.17,.07,.088,0x88cc42)
   for(let k=0;k<6;k++)m.orb(.28+.14*cos(k*TAU/6),h+.14*sin(k*TAU/6),0,.094,.096,.059,j===1?white:0xff8ab0,8)
   m.orb(.28,h,0,.105,.109,.094,lemon)
  })
 }
 if(k==='M')spiral(m)
 if(k==='P'){
  for(let j=0;j<4;j++)m.at((j%2?1:-1)*.115,.081+j*.239,0,j*.323,1,()=>{
   m.box(0,.068,0,.764,.237,.728,j%2?ivory:teal,.051)
   m.box(0,.019,0,.811,.071,.756,deep)
  })
  const pts:Vec[]=Array.from({length:19},(_,i)=>[.527*cos(i*TAU/18),1.27+.28*sin(i*TAU/18),.324*sin(i*TAU/18)])
  m.tube(pts,.031,lemon)
  m.orb(0,1.297,0,.231,.238,.234,red)
  m.rod([0,1.485,0],[.047,1.643,0],.023,beam)
  m.orb(.113,1.613,0,.11,.034,.081,fir)
 }
 if(k==='C'){
  m.cyl(0,0,0,.452,.203,beam)
  m.turn(0,.17,0,[[0,.415,.71],[.105,.501],[.329,.543],[.571,.412],[.756,.203],[.902,.192]],plum,19,true)
  ring(m,.872,.269,.097)
  m.cyl(0,.969,0,.188,.278,0x4be4ba,16,.173)
  ring(m,1.204,.226,.084)
  m.cyl(0,1.28,0,.151,.098,wood)
  door(m,0,.042,.536,.289,.49,fir)
  for(const s of [-1,1])m.effect(5,()=>m.orb(.258*s,1.386+.096*s,0,.089,.094,.091,teal))
 }
 if(k==='E')market(m)
 if(k==='R')clock(m)
 if(k==='D'||k==='Q'||k==='U'){
  m.cyl(0,.0,0,.465,.125,slate,12,.476,.034)
  m.cyl(0,.115,0,.419,.406,ivory,12,.319)
  ring(m,.476,.415,.088)
  if(k==='D')for(const j of [-1,1,0])m.at(j*.28,.534,j?-.09:.15,j*.41,j?.56:.69,()=>goose(m,17))
  if(k==='Q')m.at(0,.54,0,-.171,.867,()=>goose(m,38))
  if(k==='U'){coin(m,0,.971,0,.411);crown(m,0,1.304,0,.211)}
 }
 if(k==='J'){
  for(const i of [-1,1]){
   ring(m,i>0?.994:0,.409,.115,brass)
   m.cyl(0,.55+(i<0?-.439:0),0,i>0?.029:.305,.441,0x74e4e0,16,i>0?.305:.029)
   m.cyl(i*.328,.095,0,.043,.949,wood,9)
   m.cyl(0,i>0?.786:.102,0,i>0?.216:.348,.215,lemon,12,i>0?.347:.018)
  }
 }
}

export function model(key:string):Mesh{
 const m=new Mesh(key)
 switch(key){
  case 'K':castle(m);break
  case 'V':case 'F':vault(m);break
  case 'L':academy(m);break
  case 'h':dorm(m);break
  case 'H':mill(m);break
  case 'wings':sails(m);break
  case '#':wall(m);break
  case 'f':fountain(m);break
  case 'p':{
   for(const [x,z,s,c] of [[-.227,.086,.881,0x117966],[.153,-.158,1.117,0x169961],[.28,.207,.535,0x69aa28]])
    m.at(x,0,z,x,s,()=>pine(m,c))
   break
  }
  case 'a':maple(m);break
  case 'G':gate(m);break
  case 'W':
   turret(m,.318,.811,blue,.529)
   flag(m,0,1.351,0,.412);break
  case 'T':
   for(const s of [-1,1]){
    m.box(s*.314,.254,0,.165,.506,.226,wood,.03)
    m.box(s*.314,.099,0,.227,.165,.261,stone)
   }
   m.box(0,.498,0,.919,.127,.404,ivory)
   roof(m,.528,.999,.521,.301,red)
   for(let i=-2;i<=2;i++)m.box(i*.175,.328,.152,.176,.099,.078,i%2?white:red,.009)
   coin(m,0,.714,.353,.193);break
  case 'l':m.box(0,.087,0,1,.169,.809,ivory,.068);m.at(0,.12,0,0,1,()=>flowers(m,true,21));break
  case 'b':flowers(m,false,14);break
  case 'B':
   for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
    const x=(i-(2-j)/2)*.257,y=.154+j*.217
    m.rod([x,y,-.41],[x,y,.401],.134,wood,10);disk(m,x,y,.402,.108,.03,0xe59143,10)
    disk(m,x,y,.427,.063,.01,0xb56534,10)
   }
   break
  case 'A':m.cyl(0,0,0,.25,.111,slate);flag(m,0,.082,0,1.213,plum);break
  case 'goose':goose(m,17);break
  case 'duck':goose(m,18);break
  default:special(m,key)
 }
 return m
}

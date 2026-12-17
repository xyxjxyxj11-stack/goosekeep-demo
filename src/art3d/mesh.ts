// World units are grid squares. +Y is up, +Z points out of the south gate.
// Triangles carry normals, sRGB pigment and a small material/animation index.
export type Vec=[number,number,number]
export type Pigment=number | Vec
export const TAU=Math.PI*2
export const {sin,cos,abs,sqrt}=Math
export const rgb=(c:Pigment):Vec=>typeof c==='number'?[((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255]:c
export const tint=(c:Pigment,k:number):Vec=>{const [r,g,b]=rgb(c);return [r*k,g*k,b*k]}
export const sub=(a:Vec,b:Vec):Vec=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const add=(a:Vec,b:Vec):Vec=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const mul=(a:Vec,k:number):Vec=>[a[0]*k,a[1]*k,a[2]*k]
export const unit=(v:Vec)=>mul(v,1/(Math.hypot(...v)||1))
export const cross=([x,y,z]:Vec,[a,b,c]:Vec):Vec=>[y*c-z*b,z*a-x*c,x*b-y*a]
const X:Vec=[1,0,0],Y:Vec=[0,1,0],Z:Vec=[0,0,1],O:Vec=[0,0,0]
type Basis=[Vec,Vec,Vec]
const perp=(d:Vec):Vec=>unit(cross(d,abs(d[1])>.98?Z:Y))
const rotate=([a,b,c]:Basis,[x,y,z]:Vec):Vec=>[a[0]*x+b[0]*y+c[0]*z,a[1]*x+b[1]*y+c[1]*z,a[2]*x+b[2]*y+c[2]*z]
export const rng=(seed:number)=>()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
export const STRIDE=10
export class Mesh {
 v:number[]=[]
 i:number[]=[]
 basis:Basis=[X,Y,Z]
 o:Vec=O
 scale=1
 mat=0
 name=''
 constructor(name=''){this.name=name}
 point(p:Vec):Vec{return add(this.o,mul(rotate(this.basis,p),this.scale))}
 vertex(p:Vec,n:Vec,c:Pigment,m=this.mat){
  const a=this.point(p),b=rotate(this.basis,n),d=rgb(c)
  this.v.push(a[0],a[1],a[2],b[0],b[1],b[2],d[0],d[1],d[2],m)
  return this.v.length/STRIDE-1
 }
 local(p:Vec,axes:Basis,s:number,draw:()=>void){
  const save=[this.basis,this.o,this.scale,this.mat] as const
  this.o=this.point(p)
  this.basis=axes.map(axis=>rotate(this.basis,axis)) as Basis
  this.scale*=s;draw()
  ;[this.basis,this.o,this.scale,this.mat]=save
 }
 at(x:number,y:number,z:number,angle:number,s:number,draw:()=>void){
  this.local([x,y,z],[[cos(angle),0,-sin(angle)],Y,[sin(angle),0,cos(angle)]],s,draw)
 }
 rz(a:number,draw:()=>void){this.local(O,[[cos(a),sin(a),0],[-sin(a),cos(a),0],Z],1,draw)}
 rx(a:number,draw:()=>void){this.local(O,[X,[0,cos(a),sin(a)],[0,-sin(a),cos(a)]],1,draw)}
 effect(material:number,draw:()=>void){const old=this.mat;this.mat=material;draw();this.mat=old}
 // The sweep helper joins two closed loops with shared vertices.
 band(first:number,next:number,len:number){
  for(let j=0;j<len;j++){
   const k=(j+1)%len
   this.i.push(first+j,first+k,next+k,first+j,next+k,next+j)
  }
 }
 face(ps:Vec[],c:Pigment,normal?:Vec){
  const n=normal||unit(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0])))
  const first=this.v.length/STRIDE
  for(let j=0;j<ps.length;j++){
   this.vertex(ps[j],n,c)
   if(j>1)this.i.push(first,first+j-1,first+j)
  }
 }
 // Revolved profile, specified bottom to top. The third value is local occlusion.
 turn(x:number,y:number,z:number,rows:[number,number,number?][],c:Pigment,res=16,soft=false,depth=1,caps=true){
  let prev=-1
  for(let k=0;k<rows.length;k++){
   const [h,r,ao=1]=rows[k],col=tint(c,ao)
   const row=(a:number,b:number)=>{
    const dh=rows[b][0]-rows[a][0],dr=rows[b][1]-rows[a][1]
    const start=this.v.length/STRIDE
    for(let j=0;j<res;j++){
     const t=TAU*j/res,s=sin(t),q=cos(t)
     this.vertex([x+r*s,y+h,z+r*q*depth],unit([s*dh,-dr,q*dh/depth]),col)
    }
    return start
   }
   if(soft){
    const now=row(Math.max(0,k-1),Math.min(rows.length-1,k+1))
    if(prev>=0)this.band(prev,now,res)
    prev=now
   }else{
    if(k)this.band(prev,row(k-1,k),res)
    if(k<rows.length-1)prev=row(k,k+1)
   }
   if(caps&&r>.0001&&(k===0||k===rows.length-1)){
    const ps:Vec[]=[]
    for(let j=0;j<res;j++){const a=(k?1:-1)*TAU*j/res;ps.push([x+r*sin(a),y+h,z+r*depth*cos(a)])}
    this.face(ps,col,[0,k?1:-1,0])
   }
  }
 }
 cyl(x:number,y:number,z:number,r:number,h:number,c:Pigment,res=16,top=r,bevel=0){
  const b=Math.min(bevel,h*.45,r*.48,top*.48)
  if(b>0)this.turn(x,y,z,[[0,r-b,.8],[b,r,.94],[h-b,top],[h,top-b,1.03]],c,res)
  else this.turn(x,y,z,[[0,r,.9],[h,top]],c,res)
 }
 orb(x:number,y:number,z:number,w:number,h:number,d:number,c:Pigment,n=10,levels=Math.max(5,Math.ceil(n*.61))){
  let prev=-1
  for(let j=0;j<=levels;j++){
   const a=(j/levels-.5)*Math.PI,v=sin(a),u=cos(a),col=tint(c,.95+.08*v),start=this.v.length/STRIDE
   for(let i=0;i<n;i++){
    const b=i/n*TAU,tx=sin(b)*u,tz=cos(b)*u
    this.vertex([x+w*tx,y+h*v,z+d*tz],unit([tx/w,v/h,tz/d]),col)
   }
   if(j)this.band(prev,start,n)
   prev=start
  }
 }
 // Rounded, bevelled wooden and masonry blocks. Sizes are full extents.
 box(x:number,y:number,z:number,w:number,h:number,d:number,c:Pigment,fillet=.026){
  const r=Math.max(0,Math.min(fillet,w*.47,h*.47,d*.47)),a=w/2,b=h/2,f=d/2
  if(!r){
   for(const s of [-1,1]){
    this.face([[x-a*s,y-b,z+f*s],[x+a*s,y-b,z+f*s],[x+a*s,y+b,z+f*s],[x-a*s,y+b,z+f*s]],c)
    this.face([[x+a*s,y-b,z+f*s],[x+a*s,y-b,z-f*s],[x+a*s,y+b,z-f*s],[x+a*s,y+b,z+f*s]],c)
    this.face([[x-a,y+b*s,z+f*s],[x+a,y+b*s,z+f*s],[x+a,y+b*s,z-f*s],[x-a,y+b*s,z-f*s]],c)
   }
   return
  }
  const steps=r>.049?3:1,len=4*(steps+1)
  let last=-1
  for(let l=0;l<4;l++){
   const s=l<2?-1:1,cap=l===0||l===3,capR=cap?r*.42:r,py=y+s*(b-(cap?0:r*.71))
   const row=this.v.length/STRIDE
   const color=tint(c,[.82,.93,1,1.025][l])
   for(let q=0;q<4;q++)for(let j=0;j<=steps;j++){
    const theta=(q+j/steps)*Math.PI/2,tx=sin(theta),tz=cos(theta)
    const p:Vec=[x+(a-r)*(q<2?1:-1)+tx*capR,py,z+(f-r)*(q===0||q===3?1:-1)+tz*capR]
    this.vertex(p,unit([tx,s*(cap?1.55:.09),tz]),color)
   }
   if(last>=0)this.band(last,row,len)
   if(cap){
    for(let i=0;i<len;i++){
     const id=(row+i)*STRIDE,idx=this.v.length/STRIDE
     this.v.push(...this.v.slice(id,id+3),...rotate(this.basis,[0,s,0]),...rgb(color),this.mat)
     if(i>1)this.i.push(idx-i,idx-(s===1?1:0),idx-(s===1?0:1))
    }
   }
   last=row
  }
 }
 rod(a:Vec,b:Vec,r:number,c:Pigment,res=8,end=r){
  const delta=sub(b,a),v=unit(delta),u=perp(v),z=cross(u,v)
  this.local(a,[u,v,z],1,()=>this.cyl(0,0,0,r,Math.hypot(...delta),c,res,end))
 }
 tube(points:Vec[],r:number,c:Pigment,res=6){
  let prev=-1,u:Vec=X
  points.forEach((p,i)=>{
   const d=unit(sub(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]))
   u=i?unit(cross(d,cross(u,d))):perp(d)
   const z=cross(u,d),start=this.v.length/STRIDE
   for(let k=0;k<res;k++){
    const a=k/res*TAU,n=add(mul(u,sin(a)),mul(z,cos(a)))
    this.vertex(add(p,mul(n,r)),n,c)
   }
   if(prev>=0)this.band(prev,start,res)
   prev=start
  })
 }
 hoop(x:number,y:number,z:number,r:number,t:number,c:Pigment,n=22){
  this.tube(Array.from({length:n+1},(_,i)=>[x+r*sin(i/n*TAU),y,z+r*cos(i/n*TAU)] as Vec),t,c,7)
 }
}

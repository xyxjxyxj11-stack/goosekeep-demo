import {Mesh,STRIDE,cos,sin} from './mesh'
import {geometry,Item,Scene,View3D,project} from './scene'
import {depth,fragment,vertex} from './shaders'

function program(gl:WebGLRenderingContext,source:string){
 const shader=(type:number,src:string)=>{
  const obj=gl.createShader(type)!
  gl.shaderSource(obj,src);gl.compileShader(obj)
  if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error('3D shader: '+gl.getShaderInfoLog(obj))
  return obj
 }
 const p=gl.createProgram()!
 const v=shader(gl.VERTEX_SHADER,vertex),f=shader(gl.FRAGMENT_SHADER,source)
 gl.attachShader(p,v);gl.attachShader(p,f)
 ;['pos','normal','color','material'].forEach((name,i)=>gl.bindAttribLocation(p,i,name))
 gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('3D program: '+gl.getProgramInfoLog(p))
 const loc=(name:string)=>gl.getUniformLocation(p,name)
 return {p,lens:loc('lens'),moving:loc('moving[0]'),view:loc('view'),frame:loc('frame'),placement:loc('placement'),rotation:loc('rotation'),
  t:loc('t'),eye:loc('eye'),shadow:loc('shadowPass'),shade:loc('shade'),contact:loc('contact'),
  alpha:loc('alpha'),isolated:loc('isolated'),dusk:loc('dusk'),
  torch:loc('torch'),gate:loc('gate'),school:loc('school')}
}
type BufferData={v:WebGLBuffer;i:WebGLBuffer;count:number}
type GpuProgram=ReturnType<typeof program>
const texSize=192

export class Theatre{
 private store=new Map<string,BufferData>()
 private depthProgram:GpuProgram
 private surface:GpuProgram
 private fbo:WebGLFramebuffer
 private shade:WebGLTexture
 private occlusion:WebGLTexture
 private lastShadow=''
 private shadowSize:number
 private lastTile=''
 private shadows=new Float32Array(16)
 private bound:BufferData|null=null
 private gl:WebGLRenderingContext
 private width=0
 private height=0
 constructor(public canvas:HTMLCanvasElement,private factory:(s:string)=>Mesh=geometry){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,preserveDrawingBuffer:false})
  if(!gl)throw Error('WebGL unavailable')
  this.gl=gl
  this.depthProgram=program(gl,depth)
  this.surface=program(gl,fragment)
  this.shadowSize=Math.min(1536,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))
  this.shade=this.texture(gl.NEAREST)
  this.occlusion=this.texture(gl.LINEAR)
  this.fbo=gl.createFramebuffer()!
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo)
  gl.bindTexture(gl.TEXTURE_2D,this.shade)
  const sz=this.shadowSize
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,sz,sz,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.shade,0)
  const buf=gl.createRenderbuffer()
  gl.bindRenderbuffer(gl.RENDERBUFFER,buf)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,sz,sz)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,buf)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No 3D shadow surface')
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  for(let i=0;i<4;i++)gl.enableVertexAttribArray(i)
 }
 private texture(filter:number){
  const gl=this.gl,t=gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D,t)
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,filter)
  return t
 }
 private contacts(blobs:number[][]){
  const gl=this.gl,buf=new Uint8Array(texSize*texSize)
  const s=texSize/11.5
  for(const [x,z,rx,rz,strength] of blobs){
   const cx=texSize/2+x*s,cz=texSize/2+z*s
   for(let j=Math.max(0,Math.floor(cz-rz*s*2));j<Math.min(texSize,cz+rz*s*2);j++){
    for(let i=Math.max(0,Math.floor(cx-rx*s*2));i<Math.min(texSize,cx+rx*s*2);i++){
     const d=((i+.5-cx)/(s*rx))**2+((j+.5-cz)/(s*rz))**2
     const amount=strength*(Math.max(0,1-d*.657)**1.4*.68+Math.max(0,1-d*.25)**2*.32)
     const idx=j*texSize+i
     buf[idx]=Math.min(255,buf[idx]+Math.round(255*amount))
    }
   }
  }
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D,this.occlusion)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,texSize,texSize,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,buf)
 }
 private buffer(key:string){
  const gl=this.gl,m=this.factory(key)
  if(m.v.length/STRIDE>65535||m.i.length===0)throw Error('Invalid 3D asset '+key)
  const v=gl.createBuffer()!,i=gl.createBuffer()!
  gl.bindBuffer(gl.ARRAY_BUFFER,v)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.i),gl.STATIC_DRAW)
  const result={v,i,count:m.i.length}
  this.store.set(key,result)
  return result
 }
 private render(p:GpuProgram,item:Item){
  const gl=this.gl,b=this.store.get(item.key)||this.buffer(item.key)
  if(this.bound!==b){
   gl.bindBuffer(gl.ARRAY_BUFFER,b.v)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i)
   for(let i=0;i<4;i++)gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,STRIDE*4,i*12)
   this.bound=b
  }
  gl.uniform4f(p.placement,item.x,item.y,item.z,item.scale)
  gl.uniform4f(p.rotation,cos(item.yaw),sin(item.yaw),cos(item.roll),sin(item.roll))
  gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0)
 }
 // Static shadow maps are rebuilt only when geometry changes. The camera is independent.
 draw(v:View3D,scene:Scene,movers:Item[],time:number,density:number,isolated=false,dusk=0,front:Item[]=[]){
  const gl=this.gl
  if(gl.isContextLost?.())return false
  const w=Math.round(v.w*density),h=Math.round(v.h*density)
  if(this.width!==w||this.height!==h){
   this.canvas.width=w;this.canvas.height=h
   this.width=w;this.height=h;this.bound=null
  }
  if(scene.id!==this.lastTile){
   this.contacts(scene.blobs)
   this.lastTile=scene.id
  }
  if(!isolated&&this.lastShadow!==scene.id){
   this.lastShadow=scene.id
   const d=this.depthProgram
   gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo)
   gl.viewport(0,0,this.shadowSize,this.shadowSize)
   gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.useProgram(d.p);gl.uniform1i(d.shadow,1);gl.uniform1f(d.t,time)
   for(const part of scene.list){
    if(part.key!=='lake'&&part.key!=='grass'&&part.key!=='flowers')this.render(d,part)
   }
  }
  const p=this.surface
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.viewport(0,0,w,h)
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.useProgram(p.p)
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shade)
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.occlusion)
  gl.uniform1i(p.shade,0);gl.uniform1i(p.contact,1)
  gl.uniform1i(p.shadow,0);gl.uniform1i(p.isolated,isolated?1:0);gl.uniform1f(p.alpha,1)
  gl.uniform1f(p.t,time)
  gl.uniform1f(p.dusk,dusk)
  gl.uniform2f(p.lens,v.distance?1/v.distance:0,v.lift||0)
  this.shadows.fill(0)
  let at=0
  for(const b of movers){
   if((b.key==='professor'||b.key==='duckling')&&b.y>=0&&at<12){
    this.shadows.set([b.x+.046,b.z,1.693/b.scale,.47],at)
    at+=4
   }
   if(b.key==='balloon')this.shadows.set([b.x+.556,b.z-.328,.831,.614],12)
  }
  gl.uniform4fv(p.moving,this.shadows)
  if(dusk>0){
   const light=(key:string,pos:WebGLUniformLocation|null,dy:number,dz:number)=>{
    const b=scene.list.find(i=>i.key===key)
    if(b)gl.uniform3f(pos,b.x,b.y+dy*b.scale,b.z+dz*b.scale)
   }
   light('K',p.torch,.811,1.378);light('G',p.gate,.549,.729);light('L',p.school,.585,.829)
  }
  gl.uniform4f(p.view,sin(v.yaw),cos(v.yaw),sin(v.pitch),cos(v.pitch))
  gl.uniform3f(p.eye,sin(v.yaw)*cos(v.pitch),sin(v.pitch),cos(v.yaw)*cos(v.pitch))
  gl.uniform4f(p.frame,2*v.px/v.w,2*v.px/v.h,2*v.x/v.w-1,1-2*v.y/v.h)
  // Skip off-screen outcrops. Draw water last so the depth test can skip
  // its more expensive wave shader under the island.
  let lake:Item|undefined
  for(const part of scene.list){
   if(part.key==='lake'){lake=part;continue}
   if(part.key==='trees1'||part.key==='trees2'||part.key==='beacon'){
    const {x,y}=project(v,part.x,part.y,part.z)
    const r=part.scale*project(v,part.x,part.y+3*part.scale,part.z).px
    if(x<-1.56*r||x>v.w+1.56*r||y<-1.56*r||y>v.h+3.6*r)continue
   }
   this.render(p,part)
  }
  for(const part of movers)this.render(p,part)
  if(lake)this.render(p,lake)
  if(front.length){
   // Keep the active character and the building in hand readable in front
   // of tall scenery. The foreground models still depth-test one another.
   gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.uniform1i(p.isolated,1)
   for(const b of front)this.render(p,b)
  }
  return true
 }
}

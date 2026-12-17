// Optional, independent of the client. Export the exact geometry to portable
// glTF 2.0 files. Meshes are shared between instances of a building.
import {build} from 'esbuild'
import {mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'))
const compiled=await build({stdin:{contents:[
 "export * from './src/art3d/mesh'","export * from './src/art3d/scene'",
 "export * from './src/art3d/collectibles'","export * from './src/core/board'"
].join('\n'),resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false})
const {geometry,Mesh,layout3D,item,animatedItems,icon,pieces,HOME,STRIDE}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].contents).toString('base64'))
const tau=Math.PI*2
const names=[
 '鹅王城堡','城门','真金库','皇家学院','学生宿舍','风车面包房','莫比乌斯塔','黑心收费站',
 '过期魔药屋','牛顿违章建筑','通胀市集','双重账本金库','松树林','枫树','鹅王喷泉','城垛',
 '鹅城主','学员鹅','小黄鸭','战报信封','建造图纸','学院课本','三人小队','出征地图',
 '金币','后勤木料堆','行动力','星星','望远镜','图鉴宝箱','校长荣誉章','教授鹅',
 '石墙','石板路','木码头','学院花圃','全员有贡献碑','鸽王钟楼','监考鹅','拖延沙漏',
 '帆船','小鹅一家','睡莲','白蔷薇花坛','卷轴','钥匙','校徽','逃课冠军旗',
 '皇冠','指南针','齿轮','相机','灯塔岛','针叶林岛','树林岛','王旗'
]
const srgb=x=>Math.round(255*Math.max(0,Math.min(1,x<=.04045?x/12.92:((x+.055)/1.055)**2.4)))
const pad=n=>(n+3)&~3
function exportScene(title,animated=false){
 const gltf={asset:{version:'2.0',generator:'Goosekeep Academy'},scene:0,scenes:[{name:title,nodes:[]}],
  materials:[{name:'Hand painted · 顶点色',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.77},doubleSided:true}],
  nodes:[],meshes:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[]}
 const parts=[],meshes=new Map()
 let offset=0
 function accessor(array,type,componentType,count,attributes={},track=false){
  const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength)
  const bufferView=gltf.bufferViews.length
  gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target:track?undefined:type==='SCALAR'?34963:34962})
  parts.push(bytes,Buffer.alloc(pad(bytes.length)-bytes.length))
  offset+=pad(bytes.length)
  return gltf.accessors.push({bufferView,componentType,type,count,...attributes})-1
 }
 function addMesh(key,name,get){
  if(meshes.has(key))return meshes.get(key)
  const {v,i}=get(),count=v.length/STRIDE
  assert.ok(count>0&&Number.isInteger(count)&&count<65536&&v.every(Number.isFinite),name)
  const positions=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Uint8Array(count*4)
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
  for(let j=0;j<count;j++){
   const a=j*STRIDE
   const norm=Math.hypot(v[a+3],v[a+4],v[a+5])
   for(let k=0;k<3;k++){
    const x=positions[3*j+k]=Math.fround(v[a+k])
    min[k]=Math.min(x,min[k]);max[k]=Math.max(x,max[k])
    normal[3*j+k]=norm>1e-8?v[a+k+3]/norm:Number(k===1)
    color[4*j+k]=srgb(v[a+6+k])
   }
   color[4*j+3]=255
  }
  const tris=[]
  for(let j=0;j<i.length;j+=3){
   const a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3
   const q=positions
   const x=q[b]-q[a],y=q[b+1]-q[a+1],z=q[b+2]-q[a+2]
   const u=q[c]-q[a],v=q[c+1]-q[a+1],w=q[c+2]-q[a+2]
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
   if(Math.hypot(nx,ny,nz)<1e-12)continue
   // The game shades both faces. glTF uses winding to distinguish the back.
   if(nx*normal[a]+ny*normal[a+1]+nz*normal[a+2]<0)tris.push(i[j],i[j+2],i[j+1])
   else tris.push(i[j],i[j+1],i[j+2])
  }
  assert.ok(tris.length,name)
  const attributes={POSITION:accessor(positions,'VEC3',5126,count,{min,max}),NORMAL:accessor(normal,'VEC3',5126,count),COLOR_0:accessor(color,'VEC4',5121,count,{normalized:true})}
  const indices=accessor(new Uint16Array(tris),'SCALAR',5123,tris.length)
  const primitive={attributes,indices,material:0}
  const definition={name,primitives:[primitive]}
  // Carry shader-driven movement over into ordinary glTF morph targets.
  const flaps=key==='gull'
  const walks=key==='duckling'||key==='professor'
  const cloth=animated&&v.some((n,j)=>j%STRIDE===9&&n>=3&&n<4)
  if(animated&&(flaps||walks||cloth)){
   const code=flaps?'wing':walks?'walk':'wind'
   primitive.targets=[1,-1].map(sign=>{
    const dp=new Float32Array(count*3),dn=new Float32Array(count*3)
    const lo=[0,0,0],hi=[0,0,0]
    for(let j=0;j<count;j++){
     const m=v[j*STRIDE+9],i=j*3,x=positions[i],y=positions[i+1],side=Math.sign(x)
     if(m===12||m===9){
      const angle=side*sign*(m===12?.65:.43),c=Math.cos(angle),s=Math.sin(angle)
      const u=x-side*(m===12?.074:.251),w=y-(m===12?0:.455)
      dp[i]=u*(c-1)-w*s;dp[i+1]=u*s+w*(c-1)
      dn[i]=normal[i]*(c-1)-normal[i+1]*s;dn[i+1]=normal[i]*s+normal[i+1]*(c-1)
     }else if(m===10){
      dp[i+2]=side*sign*.148
      dp[i+1]=Math.max(0,side*sign)*.075
     }else if(m>=3&&m<4){
      const u=m-3
      dp[i+1]=.068*u*Math.sin(sign*1.42-6*u)
      dp[i+2]=.191*u*Math.sin(sign*1.42-7*u)
     }
     for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],dp[i+k]);hi[k]=Math.max(hi[k],dp[i+k])}
    }
    const result={POSITION:accessor(dp,'VEC3',5126,count,{min:lo,max:hi})}
    if(flaps||walks)result.NORMAL=accessor(dn,'VEC3',5126,count)
    return result
   })
   definition.weights=[0,0]
   definition.extras={targetNames:[code+' A',code+' B']}
  }
  const mesh=gltf.meshes.push(definition)-1
  const data={mesh,min,max}
  meshes.set(key,data)
  return data
 }
 function put(part,label,get=()=>geometry(part.key),align=false){
  const {x,y,z,yaw,roll,key}=part
  const {mesh,min,max}=addMesh(key,label,get)
  const s=align?1.85/Math.max(...max.map((c,k)=>c-min[k])):part.scale
  const translation=align?[x-s*(max[0]+min[0])/2,y-s*min[1],z-s*(max[2]+min[2])/2]:[x,y,z]
  const sy=Math.sin(yaw*.5),cy=Math.cos(yaw*.5),sr=Math.sin(roll*.5),cr=Math.cos(roll*.5)
  const rotation=[sy*sr,sy*cr,cy*sr,cy*cr]
  const name=part.tile>=0?label+' '+(part.tile+1):label
  const node=gltf.nodes.push({name,mesh,translation,rotation,scale:[s,s,s]})-1
  gltf.scenes[0].nodes.push(node)
  return node
 }
 function animate(city,movers,nodes){
  const clip={name:'环岛巡游 · 26 s',channels:[],samplers:[]}
  gltf.animations=[clip]
  const duration=26,last=624,count=last+1
  const times=Float32Array.from({length:count},(_,j)=>duration*j/last)
  const input=accessor(times,'SCALAR',5126,count,{min:[0],max:[duration]},true)
  const channel=(node,path,type,data)=>{
   const n=type==='SCALAR'?data.length:count
   const output=accessor(new Float32Array(data),type,5126,n,{},true)
   const sampler=clip.samplers.push({input,output,interpolation:'LINEAR'})-1
   clip.channels.push({sampler,target:{node,path}})
  }
  for(const [node,def] of gltf.nodes.entries()){
   const targets=gltf.meshes[def.mesh].extras?.targetNames
   if(!targets)continue
   const hz=targets[0].startsWith('wing')?23:targets[0].startsWith('wind')?19:37
   const weight=[]
   for(let i=0;i<=last;i++){
    const angle=Math.sin(tau*hz*i/last+1.9*node)
    weight.push(Math.max(0,angle),Math.max(0,-angle))
   }
   channel(node,'weights','SCALAR',weight)
  }
  // Re-time each circuit to whole turns so a looping clip closes cleanly.
  const cache=new Map()
  for(const [j,m] of movers.entries()){
   const land=m.key==='professor'||m.key==='duckling'&&m.y>0
   const seconds=land?city.route.length*3/1.186:m.key==='gull'?2*tau/.382:m.key==='balloon'?tau/.241:
    m.key==='wings'?tau*6/1.471:m.key==='mist'?12/.457:m.key==='drop'?35/1.33:
    m.key==='boat'?2*tau/.389:2*tau/.494
   if(!cache.has(seconds))cache.set(seconds,Array.from({length:count},(_,i)=>animatedItems(city,seconds*i/last,true)))
   const frames=cache.get(seconds)
   const position=[],rotation=[],scale=[]
   let previous
   for(let k=0;k<=last;k++){
    const a=frames[k][j],u=Math.max(0,1-(last-k)/25)
    const close=u*u*(3-2*u)
    const offset=(n,prop)=>n+(frames[0][j][prop]-frames[last][j][prop])*close
    const yaw=offset(a.yaw,'yaw')+tau*Math.round((frames[last][j].yaw-frames[0][j].yaw)/tau)*close
    const roll=offset(a.roll,'roll')+tau*Math.round((frames[last][j].roll-frames[0][j].roll)/tau)*close
    const sy=Math.sin(yaw/2),cy=Math.cos(yaw/2),sr=Math.sin(roll/2),cr=Math.cos(roll/2)
    let q=[sy*sr,sy*cr,cy*sr,cy*cr]
    if(previous&&previous.reduce((s,c,j)=>s+c*q[j],0)<0)q=q.map(x=>-x)
    previous=q
    rotation.push(...q)
    position.push(offset(a.x,'x'),offset(a.y,'y'),offset(a.z,'z'))
    const size=Math.max(.0001,a.scale)
    scale.push(size,size,size)
   }
   const node=nodes[j]
   if(m.key!=='wings')channel(node,'translation','VEC3',position)
   if(!['drop','mist'].includes(m.key))channel(node,'rotation','VEC4',rotation)
   if(m.key==='mist')channel(node,'scale','VEC3',scale)
  }
  console.log('Animated GLB:',clip.channels.length,'channels,',duration,'seconds')
 }
 async function save(id){
  gltf.buffers[0].byteLength=offset
  const json=Buffer.from(JSON.stringify(gltf),'utf8')
  const header=Buffer.alloc(20),binary=Buffer.alloc(8)
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+pad(json.length)+offset,8)
  header.writeUInt32LE(pad(json.length),12);header.write('JSON',16)
  binary.writeUInt32LE(offset,0);binary.write('BIN\0',4)
  const result=Buffer.concat([header,json,Buffer.alloc(pad(json.length)-json.length,32),binary,...parts])
  assert.equal(result.length,header.readUInt32LE(8))
  const path='art/diorama/'+id+'.glb'
  await writeFile(path,result)
  console.log(path,gltf.meshes.length+' meshes',gltf.nodes.length+' nodes',result.length+' bytes')
 }
 return {put,save,animate}
}
await mkdir('art/diorama',{recursive:true})
const archipelago=exportScene('鹅堡学院 · 海岛主城',true)
const city=layout3D(HOME,'city',.83)
const labels={professor:'教授鹅',duckling:'小黄鸭',balloon:'环岛热气球',gull:'海鸥',mist:'炊烟',drop:'水珠',island:'城堡岛',pier:'南岸码头',beacon:'灯塔岛',flowers:'野花',grass:'草丛',lily:'睡莲',boat:'帆船',wings:'风车叶片',goose:'学员鹅',duck:'小黄鸭',swimmer:'游泳鹅'}
for(const p of city.list){
 if(['lake','trees1','trees2'].includes(p.key))continue
 if(p.key==='beacon'){p.x=4.17;p.z=-6.79;p.scale=.804}
 archipelago.put(p,pieces[p.key]?.name||labels[p.key]||(p.key.startsWith('path')?'石板路':p.key))
}
archipelago.put(item('base'), '海湾底座',()=>{
 const m=new Mesh()
 m.cyl(0,-1.56,0,9.28,.33,0x195579,96,9.44,.086)
 m.cyl(0,-1.26,0,9.44,.064,0xffb42b,96,9.45,.019)
 m.cyl(0,-1.196,0,9.44,.226,0x35bbce,96,9.388,.08)
 for(let j=0;j<34;j++){
  const r=6.47+(j*137%23)*.111
  m.at(0,0,0,j*tau/34,1,()=>m.orb(0,-.975,r,.119+(j%4)*.063,.013,.035,0x8ce6e1,10,6))
 }
 return m
})
const movers=animatedItems(city,0,true)
const nodes=movers.map((p,i)=>archipelago.put(p,(labels[p.key]||p.key)+' '+(i+1)))
archipelago.animate(city,movers,nodes)
await archipelago.save('Goosekeep-Island')
const assets=exportScene('鹅堡学院 · 可独立选取的原始模型')
for(let k=0;k<names.length;k++){
 const key=['beacon','trees1','trees2','flag'][k-52]
 const get=()=>key?geometry(key):k===30?geometry('U'):icon(k)
 assets.put(item('part'+k,(k%8-3.5)*2.35,0,(Math.floor(k/8)-3)*2.86),String(k+1).padStart(2,'0')+' '+names[k],get,true)
}
await assets.save('Goosekeep-Collection')

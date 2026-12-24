import type {Subject} from './board'
import { math } from '../bank/math'
import { physics } from '../bank/physics'
import { chem } from '../bank/chem'
import { acc } from '../bank/acc'
import { econ } from '../bank/econ'
import { campus } from '../bank/campus'
import extra from '../ial-extra.json'
import { zhBank } from '../ial-zh'

export interface Unit { id:string; name:string; subject:Subject; stage:'AS'|'A2' }
export interface Course { id:Subject; name:string; art:number; relic:string; units:Unit[] }
function course(id:Subject,name:string,art:number,relic:string,as:string[],a2:string[]):Course{
  return {id,name,art,relic,units:[...as,...a2].map((s,i)=>({
    id:id+'-'+s.split(' ')[0],name:s,subject:id,stage:i<as.length?'AS':'A2'
  }))}
}
export const courses:Course[]=[
 course('math','数学',6,'M',['P1 纯数一','P2 纯数二','M1 力学一','S1 统计一','D1 决策数学'],['P3 纯数三','P4 纯数四','M2 力学二','S2 统计二']),
 course('physics','物理',9,'P',['U1 力学与材料','U2 波与电','U3 实验技能 I'],['U4 进阶力学与场','U5 热学与宇宙','U6 实验技能 II']),
 course('chem','化学',8,'C',['U1 结构与成键','U2 能量与族化学','U3 实验技能 I'],['U4 速率与平衡','U5 过渡元素与有机氮','U6 实验技能 II']),
 course('acc','会计',11,'F',['U1 会计系统与成本核算'],['U2 公司与管理会计']),
 course('econ','经济',10,'E',['U1 市场运作','U2 宏观经济与政策'],['U3 企业行为','U4 全球经济发展']),
 course('bio','生物',35,'N',['U1 分子、运输与健康','U2 细胞、发育与多样性','U3 实验技能 I'],['U4 能量与环境','U5 呼吸、内环境与协调','U6 实验技能 II'])
]
export const units:Unit[]=courses.reduce<Unit[]>((a,c)=>a.concat(c.units),[])
export const unit=(id:string)=>units.find(u=>u.id===id)!
export const subject=(id:string)=>courses.find(c=>c.id===id)!
export const starterUnits=courses.map(c=>c.units[0].id)
export type Template=string | ((seed:number)=>string)
export type Bank=Record<string,Template[]>
// stem | correct choice | other choices x3 | worked feedback in Chinese.
// ! starts a multi-step or expert question, used only in study & challenges.
const banks:Record<Subject,Bank>={math,physics,chem,acc,econ,bio:{}}
export type Question={id:string; unit:string; stem:string; zh?:string; options:string[]; level:1|2}
export type Solution=Question&{key:number;why:string;source:string}
export function mix(n:number){
  n=n|0; n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
  return (n^(n>>>16))>>>0
}
export function countTemplates(id:string){return entries(id).length}
// Never renumber legacy references. Appended imports use stable IDs in saves,
// so sorting or inserting teacher questions cannot shift a review to another item.
const advanced=new Set([
 'bio-U1-04','bio-U1-07','bio-U1-12','bio-U2-04','bio-U2-06','bio-U2-11',
 'bio-U3-01','bio-U3-04','bio-U3-07','bio-U4-04','bio-U4-05','bio-U4-09',
 'bio-U5-04','bio-U5-06','bio-U5-08','bio-U6-04','bio-U6-09','bio-U6-11'
])
const library=new Map(units.map(u=>{
  const original=(banks[u.subject][u.id.split('-')[1]]||[]).concat(campus[u.id]||[])
  const imported=extra.filter(item=>item.unit===u.id)
  const entries=original.concat(imported.map(item=>[(advanced.has(item.id)?'!':'')+item.en,...item.options,item.why].join(' | ')))
  return [u.id,{entries,imported,base:original.length}]
}))
export function entries(id:string){return library.get(id)!.entries}
function token(id:string,idx:number){
  const {base,imported}=library.get(id)!
  return idx<base?String(idx):'@'+imported[idx-base].id
}
export function generate(id:string,idx:number,seed:number):Solution{
  const {base,imported,entries}=library.get(id)!
  const entry=entries[idx],n=mix(seed)%1000
  const data=idx<base?undefined:imported[idx-base]
  const str=typeof entry==='string'?entry:entry(n)
  const [text,ok,b,c,d,why]=data?[data.en,...data.options,data.why]:str.split('|').map(x=>x.trim())
  const translation=data?.zh??zhBank[id+':'+idx]
  const zh=typeof translation==='function'?translation(n):translation
  const options=[ok,b,c,d]
  for(let i=3;i>0;i--){
    const j=mix(seed+i*1024+idx)%(i+1),v=options[i]
    options[i]=options[j];options[j]=v
  }
  return {id:mix(seed+731).toString(36)+'-'+idx.toString(36),unit:id,zh,source:id+':'+token(id,idx)+':'+seed,
    level:str.startsWith('!')?2:1,stem:text.replace(/^!/,''),options,key:options.indexOf(ok),why}
}
export function review(ref:string,seed?:number,saved?:Solution){
  const [id,i,old]=ref.split(':')
  const {imported,base}=library.get(id)!
  const pos=i.startsWith('@')?imported.findIndex(q=>q.id===i.slice(1)):Number(i)
  if(pos<0&&saved)return {...saved,id:mix(seed??Number(old)).toString(36)+'-archived'}
  if(pos<0)throw Error('原题已移出题库')
  return generate(id,i.startsWith('@')?base+pos:pos,seed===undefined?Number(old):seed)
}
export function pick(unitIds:string[],level:1|2|'all',seed:number,recent:string[]=[]):Solution{
  const pool:{id:string;idx:number}[]=[]
  for(const id of unitIds) entries(id).forEach((e,idx)=>{
    const str=typeof e==='string'?e:e(0)
    if(level==='all'||str.startsWith('!')===(level===2))pool.push({id,idx})
  })
  const delay=Math.min(pool.length-1,48)
  const fresh=pool.filter(t=>!recent.slice(0,delay).includes(t.id+':'+token(t.id,t.idx)))
  const use=fresh.length?fresh:pool
  const chosen=use[mix(seed+57)%use.length]
  if(!chosen)throw Error('当前单元没有可选题目')
  return generate(chosen.id,chosen.idx,seed)
}
export function publicQuestion(q:Solution):Question{
  const zh=q.zh??review(q.source).zh
  return {id:q.id,unit:q.unit,stem:q.stem,zh,options:q.options,level:q.level}
}

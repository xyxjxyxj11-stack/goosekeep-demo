import type {Panel} from './panel'
import {navy,sub} from './paint'

type Item=[label:string,run:(()=>void)|undefined,icon?:number]|[label:string,run:()=>void,state:boolean]

// Secondary actions share a paper surface. Each cell keeps its own tap target.
export function menuRow(q:Panel,items:Item[]){
  const {p}=q
  q.row(47,(x,y,w,h)=>{
    const width=w/items.length
    p.box(x,y,w,h,12,'#fffaf0','#dcc398',1.2)
    items.forEach(([name,run,value],i)=>{
      const left=x+width*i,cy=y+h*.5
      if(i)p.line([left,y+10,left,y+h-10],'#e4d0a9',1.2)
      const label=typeof value==='boolean'?name+(value?' 开':' 关'):name
      if(run&&p.pressed===label)p.box(left+2,y+2,width-4,h-4,10,'#f9e6bb')
      if(typeof value==='boolean'){
        const tx=left+width-58
        p.label(name,left+13,cy,15,navy,'left',true,width-80)
        p.box(tx,cy-12,46,24,12,value?'#18796b':'#846f57')
        p.disk(tx+(value?34:12),cy,9,'#fffaf0')
        p.label(value?'开':'关',tx+(value?13:33),cy,12,'#fffaf0')
      }else{
        const s=value===undefined?0:Math.min(33,Math.max(0,width-15*name.length-22))
        if(value!==undefined&&s>=22)p.tileArt(value,left+width/2-name.length*7.5-3,cy,s)
        const offset=s>=22?s+6:0
        p.label(name,left+(width+offset)*.5,cy,15,run?navy:sub,'center',true,width-offset-12)
      }
      if(run)p.tap(label,left,y,width,h,run)
    })
  })
}

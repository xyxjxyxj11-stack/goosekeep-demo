import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const pack=await build({entryPoints:['src/core/questions.ts'],bundle:true,format:'esm',write:false})
const {courses,entries,generate}=await import('data:text/javascript;base64,'+Buffer.from(pack.outputFiles[0].contents).toString('base64'))
const rows=[]
for(const course of courses){
  for(const unit of course.units){
    entries(unit.id).forEach((t,i)=>{
      const q=generate(unit.id,i,42)
      const num=unit.id+'-'+String(i+1).padStart(2,'0')
      rows.push({num,course:course.name,unit:unit.name,stage:unit.stage,stem:q.stem,zh:q.zh,
        variable:typeof t==='function',level:q.level===1?'短题':'进阶题',
        key:q.key,options:q.options,why:q.why})
    })
  }
}
const shell=await readFile('tools/review.html','utf8')
await mkdir('review',{recursive:true})
await writeFile('review/index.html',shell.replace('/*QUESTION_BANK*/',()=>JSON.stringify(rows).replace(/</g,'\\u003c')))
console.log('已生成本地教师审校页，共 '+rows.length+' 份模板。')

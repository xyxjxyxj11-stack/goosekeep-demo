import test from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync,copyFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {parseCSV,validate} from './import-ial.mjs'
const template=readFileSync(new URL('./ial-template.csv',import.meta.url),'utf8')
const data=JSON.parse(readFileSync(new URL('../src/ial-extra.json',import.meta.url),'utf8'))
test('六科 33 个单元、译文、选项和答案格式',()=>{
  assert.equal(validate(data,true).size,33)
  for (const q of data){
    assert.match(q.zh,/\p{Script=Han}/u)
    assert.match(q.why,/\p{Script=Han}/u)
    assert.match(q.en,/[a-zA-Z]/)
  }
})
test('CSV 识别 BOM、逗号、引号和答案字母，拒绝重复 ID、空选项与单元错误',()=>{
  const [item]=parseCSV('\uFEFF'+template.replace('A wave','A ""wave"", here,'))
  assert.match(item.en,/A "wave", here,/)
  assert.equal(item.options[0],'75 m/s')
  assert.throws(()=>validate([item,item]))
  assert.throws(()=>validate([{...item,unit:'bio-U7'}]))
  assert.throws(()=>validate([{...item,options:['1','2','3','']}]))
  assert.throws(()=>parseCSV(template.replace(',B,由',',Z,由')))
})
test('只检查不写入，明确写入后拒绝重复导入且保留原文件',t=>{
  const tmp=mkdtempSync(join(tmpdir(),'ial-test-'))
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  for(const d of ['src','tools'])mkdirSync(join(tmp,d))
  copyFileSync(new URL('./import-ial.mjs',import.meta.url),join(tmp,'tools/import-ial.mjs'))
  const dest=join(tmp,'src/ial-extra.json')
  const base=data.filter(q=>q.id!=='class-a-waves-001')
  writeFileSync(dest,JSON.stringify(base))
  writeFileSync(join(tmp,'sample.csv'),template)
  const run=(...flags)=>execFileSync(process.execPath,['tools/import-ial.mjs','sample.csv',...flags],{cwd:tmp,stdio:'pipe'})
  run()
  assert.equal(readFileSync(dest,'utf8'),JSON.stringify(base))
  run('--write')
  const after=readFileSync(dest,'utf8')
  assert.deepEqual(JSON.parse(after),base.concat(parseCSV(template)))
  assert.throws(()=>run('--write'))
  assert.equal(readFileSync(dest,'utf8'),after)
})

'use strict'
// Runs only against post-commit's temporary Pages index. Copy the actual
// verified pages, not a rebuild of the old sources with today's dependencies.
const {execFileSync} = require('node:child_process')
const {createHash} = require('node:crypto')
const {readFileSync} = require('node:fs')
const git = (...args) => execFileSync('git', args, {maxBuffer:32*1024*1024})
const text = (...args) => git(...args).toString().trim()
const [base, file, next] = process.argv.slice(2)
if (!process.env.GIT_INDEX_FILE || !base || !file || !next) throw Error('Use .hooks/post-commit')
const feed = JSON.parse(readFileSync(next, 'utf8'))
const game = feed.game
const title = {northport:'北港纪元', goosekeep:'鹅堡学院'}[game]
if (!title) throw Error('Unknown game')
const archive = []
const write = (name, data) => {
  const blob = execFileSync('git', ['hash-object','-w','--stdin'], {input:data}).toString().trim()
  git('update-index','--add','--cacheinfo','100644',blob,name)
}
function retain(entry, bytes) {
  const {commit,sha256} = entry
  if (entry.game !== game || !/^[0-9a-f]{40}$/.test(commit) ||
      createHash('sha256').update(bytes).digest('hex') !== sha256)
    throw Error('Unexpected source or checksum in Pages history')
  const version = 'v' + JSON.parse(text('show',commit+':package.json')).version
  if (!/^v\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid package version')
  if (archive.some(x => x.commit === commit && x.sha256 === sha256)) return
  // A maintenance commit under the same version must not overwrite a tag.
  const folder = archive.some(x => x.version === version) ? version+'-'+commit.slice(0,12) : version
  const path = 'versions/'+folder+'/index.html'
  const previous = text('ls-tree',base,'--',path)
  if (previous && !git('show',base+':'+path).equals(bytes))
    throw Error('Refusing to overwrite '+path)
  if (!previous) write(path,bytes)
  archive.push({version,folder,commit,sha256})
}
const previous = text('log','--reverse','--first-parent','--format=%H',base,'--','game-update.json')
for (const ref of previous.split('\n').filter(Boolean)) {
  retain(JSON.parse(text('show',ref+':game-update.json')),git('show',ref+':index.html'))
}
retain(feed,readFileSync(file))
write('versions/history.json',JSON.stringify(archive,null,2)+'\n')
const rows = archive.slice().reverse().map(({version,folder,commit},i) =>
  '<a href="./'+folder+'/"><b>'+version+'</b><span>'+(i===0?'当前版本　':'')+commit.slice(0,7)+'　↗</span></a>').join('\n')
const accent = game==='northport' ? '#8ceadf' : '#ffda80'
write('versions/index.html',`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · 历史版本</title>
<style>
body{margin:0;color:#f6f7fa;background:#0b2132;font:16px/1.7 system-ui,sans-serif}
main{max-width:34rem;margin:9vh auto;padding:0 24px}
h1{font-size:30px;margin-bottom:6px}p{color:#c6d9e9;margin:0 0 26px}
a{display:flex;align-items:center;justify-content:space-between;border:1px solid #31546b;
background:#143449;padding:16px 19px;border-radius:14px;margin:12px 0;color:inherit;text-decoration:none}
span{color:${accent};font-size:14px}
a:hover,a:focus-visible{border-color:${accent};background:#1e4961}
footer a{background:${accent};color:#102638;font-weight:700;justify-content:center}
footer a:focus-visible,footer a:hover{background:white}
</style>
<main><h1>${title} · 历史版本</h1><p>这里保留每次发布的原版网页。同一浏览器可能共用存档，回看旧版时建议使用隐私窗口。</p>
${rows}
<footer><a href="../">进入最新版</a></footer></main></html>
`)
console.log('Verified playable releases:',archive.map(x=>x.folder).join(', '))

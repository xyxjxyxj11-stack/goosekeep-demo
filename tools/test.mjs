import {build} from 'esbuild'
import {spawnSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
await mkdir('.work',{recursive:true})
await build({entryPoints:['test/engine.ts'],platform:'node',bundle:true,format:'cjs',outfile:'.work/engine.test.cjs',target:'node22'})
const res=spawnSync(process.execPath,['--test','--test-reporter=spec','.work/engine.test.cjs'],{stdio:'inherit'})
if(res.status!==0)process.exit(1)

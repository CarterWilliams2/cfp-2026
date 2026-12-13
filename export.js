import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {snapshot} from './snapshot.js'

const approvals=JSON.parse(readFileSync('approvals.json','utf8'))
if(!existsSync(process.env.POOL_DB||'pool.sqlite'))throw Error('No local pool database found')
const {atomic,results,entries}=await import('./db.js')
const data=atomic(()=>snapshot(results(),entries(),approvals))
writeFileSync('bracket.json',JSON.stringify(data,null,2)+'\n')
console.log('Review bracket.json before committing. Public entries:',data.entries.length)

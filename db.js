import {DatabaseSync} from 'node:sqlite'
const db=new DatabaseSync(process.env.POOL_DB || 'pool.sqlite')
db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS results(id TEXT PRIMARY KEY, seed INTEGER);
 CREATE TABLE IF NOT EXISTS entries(name TEXT COLLATE NOCASE, start INTEGER, data TEXT, PRIMARY KEY(name,start));`)
export function atomic(fn){
 db.exec('BEGIN IMMEDIATE')
 try {
  const value=fn()
  db.exec('COMMIT')
  return value
 } catch(error){ db.exec('ROLLBACK'); throw error }
}
export const results=()=>Object.fromEntries(db.prepare('SELECT * FROM results').all().map(r=>[r.id,r.seed]))
export const entries=()=>db.prepare('SELECT data FROM entries').all().map(r=>JSON.parse(r.data))
export function save(entry){
 const {changes}=db.prepare('INSERT OR IGNORE INTO entries VALUES(?,?,?)').run(entry.name,entry.start,JSON.stringify(entry))
 if(!changes) throw Error('That name already entered this challenge.')
}
export const record=(id,seed)=>db.prepare('INSERT INTO results VALUES(?,?)').run(id,seed)

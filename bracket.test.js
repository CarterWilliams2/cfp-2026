import {snapshot} from './snapshot.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {challenge,validate,score,games,togglePick} from './public/model.js'
const picks={F1:5,F2:8,F3:6,F4:7,Q1:4,Q2:1,Q3:3,Q4:2,S1:1,S2:2,C:1}
const entry={start:0,name:'Test',type:'AI',picks}
test('rejects invalid paths, incomplete picks and late entries',()=>{
 for(const invalid of [{...picks,C:3},{...picks,Q1:12},{C:1}]){
  assert.throws(()=>validate({...entry,picks:invalid},{},0))
 }
 assert.throws(()=>validate(entry,{},Date.parse('2026-12-19T01:00Z')))
 assert.equal(challenge({F2:8},Date.parse('2026-12-19T02:00Z')).open,false)
})
test('scoring accounts for upsets and unplayed games',()=>{
 const partial=score(entry,{F2:9,F1:5})
 assert.equal(partial.hits,1)
 assert.equal(partial.played,2)
 assert.equal(partial.firstMiss,'F2')
 assert.equal(partial.perfect,false)
 assert.equal(score(entry,{F1:5}).perfect,false)
})
test('human and AI entries through four challenges',async t=>{
 process.env.POOL_DB=':memory:'
 const {server}=await import('./server.js')
 const {record}=await import('./db.js')
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port
 const get=async()=> (await fetch(url+'/api/bracket')).json()
 const post=data=>fetch(url+'/api/entries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 let now=Date.parse('2026-12-12')
 t.mock.method(Date,'now',()=>now)
 for(let start=0;start<4;start++){
  const state=await get()
  assert.equal(state.start,start)
  assert.equal(state.required.length,[11,7,3,1][start])
  const data={...entry,start,picks:Object.fromEntries(state.required.map(id=>[id,picks[id]]))}
  assert.equal((await post(data)).status,201)
  assert.equal((await post(data)).status,400)
  assert.equal((await post({...data,type:'Human',name:'Player'})).status,201)
  assert.equal((await get()).entries.at(-1).picks,undefined)
  now=Date.parse(state.locksAt)
  assert.equal((await post({...data,name:'Late'})).status,400)
  assert.deepEqual((await get()).entries.at(-1).picks,data.picks)
  for(const game of games.filter(g=>g.round===start))record(game.id,picks[game.id])
 }
 const final=await get()
 assert.equal(final.open,false)
 assert.equal(final.entries.length,8)
 assert.ok(final.entries.every(e=>e.perfect))
})

test('clicking a selected winner clears only picks that depend on it',()=>{
 const draft={...picks,S2:3,C:3}
 const cleared=togglePick(draft,{},0,'S2',3)
 assert.deepEqual(cleared,{F1:5,F2:8,F3:6,F4:7,Q1:4,Q2:1,Q3:3,Q4:2,S1:1})
 assert.deepEqual(togglePick(cleared,{},0,'S2',2),{...cleared,S2:2})
 assert.equal(togglePick(picks,{},0,'S2',2).C,1)
 assert.deepEqual(togglePick({C:1},{S1:1,S2:2},3,'C',1),{})
})

test('public export excludes private entrants and hides approved picks until kickoff',()=>{
 const entries=[{...entry,privateNote:'private'},{...entry,name:'Private player'}]
 const approvals=[{name:'Test',start:0}]
 const kickoff=Date.parse('2026-12-19T01:00Z')
 assert.deepEqual(snapshot({},entries,approvals,kickoff-1).entries,[{name:'Test',start:0,type:'AI'}])
 assert.deepEqual(snapshot({},entries,approvals,kickoff).entries,[entry])
 assert.deepEqual(snapshot({},entries,[],kickoff).entries,[])
 assert.throws(()=>snapshot({},entries,[...approvals,...approvals]))
 assert.throws(()=>snapshot({},entries,[{name:'Unknown',start:0}]))
})
test('approvals and publication deadlines are specific to a challenge',()=>{
 const results={F1:5,F2:8,F3:6,F4:7}
 const entries=[entry,{...entry,start:1}]
 const approvals=[{name:'Test',start:0},{name:'Test',start:1}]
 const now=Date.parse('2026-12-25')
 const data=snapshot(results,entries,approvals,now)
 assert.deepEqual(data.entries,[entry,{name:'Test',type:'AI',start:1}])
 assert.deepEqual(snapshot(results,entries,approvals.slice(0,1),now).entries,[entry])
})

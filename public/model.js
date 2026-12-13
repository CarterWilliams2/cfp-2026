export const teams = [null,'Georgia','Utah','Notre Dame','Wake Forest','Texas','Tennessee','Miami','BYU','Indiana','Texas Tech','Iowa','Boise State']
export const rounds = ['First round','Quarterfinals','Semifinals','Championship']
export const games = [
 ['F1',0,5,12,'2026-12-19T15:30','Austin'],
 ['F2',0,8,9,'2026-12-18T20:00','Provo'],
 ['F3',0,6,11,'2026-12-19T12:00','Knoxville'],
 ['F4',0,7,10,'2026-12-19T19:30','Miami Gardens'],
 ['Q1',1,4,'F1','2027-01-01T20:00','Rose Bowl'],
 ['Q2',1,1,'F2','2027-01-01T16:00','Peach Bowl'],
 ['Q3',1,3,'F3','2027-01-01T12:00','Cotton Bowl'],
 ['Q4',1,2,'F4','2026-12-30T19:30','Fiesta Bowl'],
 ['S1',2,'Q1','Q2','2027-01-14T19:30','Orange Bowl'],
 ['S2',2,'Q3','Q4','2027-01-15T19:30','Sugar Bowl'],
 ['C',3,'S1','S2','2027-01-25T19:30','Las Vegas']
].map(([id,round,a,b,date,site])=>({id,round,slots:[a,b],kickoff:date+':00-05:00',site}))
export const remaining = start => games.filter(g=>g.round>=start)
export const resolve = (slot,picks)=>typeof slot==='number'?slot:picks[slot]
export const possible = (game,picks)=>game.slots.map(s=>resolve(s,picks))
export function challenge(results,now=Date.now()){
 const start=games.find(g=>!results[g.id])?.round ?? 4
 const locksAt=remaining(start).map(g=>g.kickoff).sort()[0]
 return {start,locksAt,open:now<Date.parse(locksAt),required:remaining(start).map(g=>g.id)}
}
export function validate(entry,results,now){
 const {start,open,required}=challenge(results,now)
 if(!open || entry?.start!==start) throw Error('Challenge closed or changed. Refresh the page.')
 const {name,type,picks}=entry
 if(typeof name!=='string'||!name.trim()||name.length>40||!['Human','AI'].includes(type)) throw Error('Provide a name and entrant type.')
 if(!picks||Object.keys(picks).length!==required.length) throw Error('Submit exactly the remaining games.')
 const path={...results}
 for(const game of remaining(start)){
  const seed=picks[game.id]
  if(!Number.isInteger(seed)||!possible(game,path).includes(seed)) throw Error('Invalid pick for '+game.id)
  path[game.id]=seed
 }
 return {name:name.trim(),type,start,picks}
}
export function score({picks},results){
 const ids=games.filter(g=>g.id in picks).sort((a,b)=>a.kickoff.localeCompare(b.kickoff)).map(g=>g.id)
 const played=ids.filter(id=>results[id])
 const hits=played.filter(id=>results[id]===picks[id]).length
 const miss=played.find(id=>results[id]!==picks[id])
 return {hits,played:played.length,total:ids.length,perfect:hits===ids.length,firstMiss:miss}
}

export function togglePick(draft,results,start,id,seed){
 const next={...draft}
 if(next[id]===seed) delete next[id]
 else next[id]=seed
 // Walk in bracket order so a cleared winner cannot advance in later games.
 for(const game of remaining(start)){
  if(!possible(game,{...results,...next}).includes(next[game.id])) delete next[game.id]
 }
 return next
}

export const logos=[0,61,254,87,154,251,2633,2390,252,84,2641,2294,68]

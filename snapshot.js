import {remaining} from './public/model.js'

// Publish only explicitly approved entries and only fields used by the viewer.
export function snapshot(results,entries,approvals,now=Date.now()){
 if(!Array.isArray(approvals)) throw Error('Expected an array of {name,start} approvals')
 const approved=new Set()
 const published=approvals.map(({name,start})=>{
  const entry=entries.find(e=>e.name===name&&e.start===start)
  if(!entry || approved.has(entry)) throw Error('Missing or duplicate entry: '+name+' in challenge '+start)
  approved.add(entry)
  const row={name,type:entry.type,start}
  const games=remaining(start)
  const lock=Math.min(...games.map(g=>Date.parse(g.kickoff)))
  if(now>=lock)row.picks=Object.fromEntries(games.map(g=>[g.id,entry.picks[g.id]]))
  return row
 })
 return {updated:new Date(now).toISOString(),results,entries:published}
}

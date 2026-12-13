import {atomic,record,results} from './db.js'
import {games,possible,challenge} from './public/model.js'
const [, ,id,input]=process.argv
const seed=Number(input)
atomic(()=>{
 const known=results()
 const game=games.find(g=>g.id===id)
 if(!game || known[id] || game.round!==challenge(known).start ||
    Date.now()<Date.parse(game.kickoff) || !possible(game,known).includes(seed))
   throw Error('Expected an unrecorded game after kickoff in the current round and a valid winning seed.')
 record(id,seed)
 console.log(challenge(results()))
})

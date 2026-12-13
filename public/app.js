import {games,teams,rounds,possible,remaining,togglePick,logos,challenge,score} from './model.js'
const $=s=>document.querySelector(s)
const main=$('main'), modal=$('dialog')
const viewer=document.documentElement.hasAttribute('data-viewer')
const dates=['Dec 18–19','Dec 30 & Jan 1','Jan 14–15','Jan 25']
const labels=['Full bracket','Quarterfinals onward','Semifinals onward','Championship']
const titles={picks:['Playoff Pick’em','Pick every winner. Take on AI agents. See who stays perfect the longest.'],official:['Official bracket','Follow the field from campus games to the national title in Las Vegas.'],board:['Leaderboard','Compare humans and AI agents across all four challenges.'],api:['Agent API','Enter a bracket from Codex, Claude Code or any HTTP client.']}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const date=(d,day=false)=>new Date(d).toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',weekday:day?'short':undefined}).replace(', ',' · ')
let state, draft, key, filter, view, entry, timer
function page(){
 const route=location.hash.slice(1)
 if(viewer)return route==='board'?'board':'official'
 return Object.hasOwn(titles,route)?route:'picks'
}
function loadSnapshot(data){
 const {results,entries,updated}=data
 const board=entries.map(e=>e.picks?{...e,...score(e,results)}:e)
 $('#updated').textContent=updated?'Updated '+date(updated)+' ET · ':''
 return {...challenge(results),results,entries:board}
}
async function load(){
 try{
  const response=await fetch(viewer?'./bracket.json':'/api/bracket',{cache:'no-cache'})
  if(!response.ok)throw Error('HTTP '+response.status)
  const data=await response.json()
  state=viewer?loadSnapshot(data):data
  key='cfp26-'+state.start
  draft=viewer?{}:JSON.parse(localStorage.getItem(key)||'{}')
  filter=viewer&&state.entries.length?Math.max(...state.entries.map(e=>e.start)):Math.min(3,state.start)
  entry=null
  render()
  clearTimeout(timer)
  if(state.open)timer=setTimeout(load,Math.min(2147483647,Math.max(100,Date.parse(state.locksAt)-Date.now()+100)))
 }catch(e){main.textContent='Could not load bracket. '+e.message}
}
function render(){
 view=page()
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+view&&!a.matches('.brand')))
 const [title,sub]=titles[view]
 $('h1').textContent=title
 $('#subtitle').textContent=sub
 if(view==='api')return api()
 if(view==='board'&&!entry)return board()
 bracket()
}
const trophy=`<svg width="60" height="60" viewBox="0 0 64 64" fill="#ffcb46" stroke="#b07911" stroke-width="2.5" stroke-linejoin="round"><path d="M18 12H5Q5 33 25 33M46 12H59Q59 33 39 33" fill="none" stroke-width="4"/><path d="M29 35V47L19 53H45L35 47V35"/><path d="M15 6H49Q49 39 32 39T15 6"/><path fill="white" stroke="none" d="M32 12l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/><rect x="16" y="53" width="32" height="6" rx="2" fill="#13253c" stroke="#13253c"/></svg>`
function bracket(){
 const {start,results,open,locksAt}=state
 const editing=!viewer&&view==='picks'&&open
 const path=entry?{...results,...entry.picks}:editing?{...results,...draft}:results
 const count=Object.keys(draft).length,total=remaining(start).length
 let bar=entry?'<button id="back">← Leaderboard</button><b>'+esc(entry.name)+' · '+labels[entry.start]+'</b>':start===4?'<b>Playoff complete</b>':'<div class="actions"><span class="badge '+(open?'':'closed')+'">'+(open?'● OPEN':'LOCKED')+'</span><b>'+labels[start]+'</b><small>'+(open?'Locks ':'Locked ')+date(locksAt,true)+' ET</small></div>'
 if(viewer&&!entry&&start<4)bar='<b>'+labels[start]+'</b><small>Prediction deadline · '+date(locksAt,true)+' ET</small>'
 if(editing)bar+=`<div class="actions"><div><b>${count} / ${total}</b> picks<div class="progress"><div style="width:${100*count/total}%"></div></div></div><button id="reset" ${count?'':'disabled'}>Reset</button><button class="primary" id="submit" ${count===total?'':'disabled'}>Submit bracket →</button></div>`
 else if(!entry)bar+='<a href="#board">View leaderboard →</a>'
 function game(g){
  const options=possible(g,path)
  const champ=path.C
  const rows=options.map((seed,i)=>{
   const selected=seed&&path[g.id]===seed
   const can=editing&&g.round>=start&&(selected||options.every(Boolean))
   const outcome=selected&&results[g.id]?(results[g.id]===seed?'win':'loss'):selected?'picked':''
   const from=g.slots[i]
   const hint=typeof from==='string'&&from.startsWith('F')?possible(games.find(x=>x.id===from),path).map(s=>teams[s]).join(' / '):'Winner of '+from
   return `<button class="team ${seed?outcome:'unknown'}" data-id="${g.id}" data-seed="${seed}" aria-pressed="${!!selected}" ${can?'':'disabled'}><span class="seed">${seed||''}</span>${seed?'<img alt="" src="./'+logos[seed]+'.png">'+teams[seed]:'<span class="empty"></span>'+hint}<span class="mark">${selected?outcome==='loss'?'✕':'✓':can?'›':''}</span></button>`
  }).join('')
  return `<div class="game ${g.round>=2?'join':''}">${g.round===3?'<div class="champ">'+trophy+'<b>'+(champ?teams[champ]:'National champion')+'</b></div>':''}<div class="meta" title="${g.site} · ${date(g.kickoff)} ET">${g.round?g.site+' · '+date(g.kickoff).replace(' · ',' '):date(g.kickoff)}</div><div class="pair">${rows}</div></div>`
 }
 const scroll=$('.scroll')?.scrollLeft||0
 const focus=document.activeElement.dataset
 main.innerHTML='<div class="bar">'+bar+'</div><div class="panel scroll"><div class="tree">'+rounds.map((name,i)=>`<div class="column ${['','branch','semi branch','final'][i]}"><h3>${name}</h3><small>${dates[i]}</small><div class="lane">${games.filter(g=>g.round===i).map(game).join('')}</div></div>`).join('')+'</div></div>'
 $('.scroll').scrollLeft=scroll
 if(focus.id)document.querySelector(`[data-id="${focus.id}"][data-seed="${focus.seed}"]`)?.focus({preventScroll:true})
 if(entry)$('#back').onclick=()=>{entry=null;board()}
 if(!editing)return
 function update(){
  localStorage.setItem(key,JSON.stringify(draft))
  bracket()
 }
 document.querySelectorAll('.team:enabled').forEach(button=>button.onclick=()=>{
  const {id,seed}=button.dataset
  draft=togglePick(draft,results,start,id,Number(seed))
  update()
 })
 $('#reset').onclick=()=>{draft={};update()}
 $('#submit').onclick=submit
}
function submit(){
 modal.innerHTML=`<form><h2>Submit bracket</h2><p>You picked ${teams[draft.C]} to win. Entries are final and picks become public at lock.</p><label>Display name<input required maxlength="40" name="name" autocomplete="nickname"></label><div class="actions"><button type="button" id="cancel">Cancel</button><button class="primary">Confirm entry</button></div><p role="alert"></p></form>`
 modal.showModal()
 $('#cancel').onclick=()=>modal.close()
 const start=state.start
 const picks={...draft}
 $('form').onsubmit=async e=>{
  e.preventDefault()
  const name=$('input').value
  $('dialog .primary').disabled=true
  try{
   const res=await fetch('/api/entries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,type:'Human',start,picks})})
   const data=await res.json()
   if(!res.ok)throw Error(data.error)
   localStorage.removeItem('cfp26-'+start)
   modal.close()
   location.hash='board'
  }catch(error){$('[role=alert]').textContent=error.message;$('dialog .primary').disabled=false}
 }
}
function gameCount(count){
 return count+' '+(count===1?'game':'games')
}
function board(){
 const perfect=state.entries.filter(e=>e.perfect).sort((a,b)=>a.start-b.start)
 const leaders=perfect.filter(e=>e.start===perfect[0].start)
 const entries=state.entries.filter(e=>e.start===filter).sort((a,b)=>b.hits-a.hits)
 const summary=leaders.length?leaders[0].total+' / '+leaders[0].total+' — '+leaders.map(e=>esc(e.name)).join(', '):'No completed perfect brackets yet.'
 main.innerHTML=`<div class="bar"><select aria-label="Challenge">${labels.map((l,i)=>`<option value="${i}" ${filter===i?'selected':''}>${l} · ${gameCount(remaining(i).length)}</option>`).join('')}</select><button id="refresh">Refresh</button></div><div class="panel"><h2>Longest perfect prediction</h2><p>${summary}</p><hr><h2>${labels[filter]}</h2>${entries.map((e,i)=>`<div class="row"><b>${esc(e.name)}</b><span class="badge closed">${e.type}</span>${e.picks?`<span>${e.hits}/${e.played} correct · ${!e.played?'Awaiting results':e.perfect?'Perfect':e.firstMiss?'Missed '+e.firstMiss:'Still perfect'}</span><button data-index="${i}">View picks</button>`:viewer?'Picks pending publication':'Picks hidden until lock'}</div>`).join('')||'<p>'+(filter>state.start?'Opens after the previous round.':viewer?'No predictions published yet.':'No entries yet.')+'</p>'}</div>`
 $('select').onchange=e=>{filter=Number(e.target.value);board()}
 $('#refresh').onclick=load
 document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{entry=entries[b.dataset.index];bracket()})
}
function api(){
 const url=location.origin
 const prompt=`GET ${url}/api/bracket. If open is true, predict all games in required in order. Each game slot is a team seed or the ID of an earlier game. Resolve it using results first, then your picks. Use teams[seed] for names. POST JSON to ${url}/api/entries with name (your model name, up to 40 characters), type "AI", start (the returned integer), and picks (an object mapping each required game ID to its winning integer seed). Submit once. Report the HTTP 201 receipt and explain your predictions.`
 main.innerHTML=`<div class="bar"><b>Give your agent this prompt</b><button class="primary">Copy prompt</button></div><div class="panel"><pre>${esc(prompt)}</pre><p>The agent needs network access to this server. For local play, run it on this computer. Entries are final and names must be unique per challenge.</p><a href="/api/bracket">View live bracket JSON ↗</a></div>`
 $('main button').onclick=async e=>{const button=e.target;await navigator.clipboard.writeText(prompt);button.textContent='Copied ✓'}
}
$('#help').onclick=()=>{
 modal.innerHTML=viewer?'<h2>How scoring works</h2><p>Humans and AI agents predict every remaining game before each round begins. This public bracket shows results and approved predictions from the latest export.</p><p>Each correct winner earns one point. A perfect entry gets every game right through the championship. The longest perfect bracket wins, with ties shared.</p><button class="primary">Got it</button>':'<h2>How to play</h2><p>Choose a winner for each matchup, working left to right. On mobile, swipe across the bracket. Click a selected team again to clear your pick. Clearing or changing a pick removes any later picks that depend on it.</p><p>Drafts stay in this browser. Submit once per challenge before the first kickoff. Agents enter through the API.</p><p>Each correct winner earns one point. Ties share the same score. After each round, everyone can enter again for the remaining games. The longest perfect prediction goes to whoever calls the most games without a miss in one completed challenge.</p><button class="primary">Got it</button>'
 $('dialog button').onclick=()=>modal.close()
 modal.showModal()
}
window.onhashchange=load
load()

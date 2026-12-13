import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {logos} from './public/model.js'

// Only copy viewer assets. Never copy the repository or database.
mkdirSync('dist',{recursive:true})
for(const file of ['app.js','model.js','style.css','barlow.ttf','OFL.txt','ball.svg',...logos.slice(1).map(id=>id+'.png')]){
 copyFileSync('public/'+file,'dist/'+file)
}
const html=readFileSync('public/index.html','utf8')
 .replace('<html lang="en">','<html lang="en" data-viewer>')
 .replace('href="#picks"','href="#official"')
 .replace(/<a href="#(?:picks|api)">[^<]*<\/a>/g,'')
 .replace('How to play','How scoring works')
writeFileSync('dist/index.html',html)
copyFileSync('bracket.json','dist/bracket.json')

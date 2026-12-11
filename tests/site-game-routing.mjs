import assert from 'node:assert/strict';
import worker from '../worker/site.mjs';
const seen=[];const env={GAME:{fetch:r=>{seen.push(['game',r.url]);return new Response('game')}},ASSETS:{fetch:r=>{seen.push(['site',r.url]);return new Response('site')}}};
for(const [path,expected] of [['/crisis-command','game'],['/crisis-command/','game'],['/crisis-command/api/game','game'],['/crisis-command/assets/main.js','game'],['/crisis-preview','site'],['/admin','site'],['/api/other','site'],['/crisis-commander','site']]){
 const r=await worker.fetch(new Request('https://elansummit.com'+path),env);assert.equal(await r.text(),expected);assert.equal(seen.at(-1)[1],'https://elansummit.com'+path);
}
assert.equal((await worker.fetch(new Request('https://elansummit.com/crisis-command/'),{})).status,503);
console.log('PASS: game prefix routed without changing origin; website routes remain separate; missing binding fails closed.');

import test from 'node:test';
import assert from 'node:assert/strict';
import {allowed,mayCommand} from '../worker/access-policy.ts';
import {websiteFetch} from '../worker/website.ts';
const base={uid:'participant',admin:false,manager:false,room:'ABCDEFGH',country:'IN',paid:true,opened:true};
for(const [name,changes,expected] of [['paid assigned open',{},true],['unpaid',{paid:false},false],['closed',{opened:false},false],['unassigned',{country:null},false],['missing room',{room:null},false],['anonymous',{uid:''},false],['manager closed',{manager:true,paid:false,opened:false},true]] as const)test(name,()=>assert.equal(allowed({...base,...changes}),expected));
const env={CRISIS_ACCESS_URL:'https://authority.test',SUPABASE_PUBLISHABLE_KEY:'public',WEBSITE_ORIGIN:'https://website.test',ASSETS:{fetch:async()=>new Response('protected assets')}};
test('anonymous cannot retrieve assets or API',async()=>{assert.equal((await websiteFetch(new Request('https://game.test/assets/main.js'),env)).status,302);assert.equal((await websiteFetch(new Request('https://game.test/api/game'),env)).status,401)});
test('management preflight accepted only for website',async()=>{assert.equal((await websiteFetch(new Request('https://game.test/access/create-room',{method:'OPTIONS',headers:{Origin:env.WEBSITE_ORIGIN}}),env)).status,204);assert.equal((await websiteFetch(new Request('https://game.test/access/create-room',{method:'OPTIONS',headers:{Origin:'https://evil.test'}}),env)).status,403)});
test('unpaid and closed accounts denied; paid open receives assets',async()=>{const original=globalThis.fetch;try{for(const [patch,code] of [[{paid:false},403],[{opened:false},403],[{},200]] as const){globalThis.fetch=async()=>Response.json({...base,...patch});const r=await websiteFetch(new Request('https://game.test/assets/main.js',{headers:{cookie:'elan_website=abc.def.sig'}}),env);assert.equal(r.status,code);assert.match(r.headers.get('Cache-Control')!,/no-store/)}}finally{globalThis.fetch=original}});
test('session creation rejects foreign origins',async()=>{assert.equal((await websiteFetch(new Request('https://game.test/access/session',{method:'POST',headers:{Origin:'https://evil.test'},body:'{}'}),env)).status,403)});
test('authority outage fails closed',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>{throw Error('offline')};try{assert.equal((await websiteFetch(new Request('https://game.test/assets/main.js',{headers:{cookie:'elan_website=abc'}}),env)).status,503)}finally{globalThis.fetch=original}});

test('cabinet duties reject unrelated and privileged commands',()=>{
 assert.equal(mayCommand({...base,seat:'finance'},'budget'),true);
 assert.equal(mayCommand({...base,seat:'media'},'budget'),false);
 assert.equal(mayCommand({...base,seat:'science'},'regionalResponse'),true);
 for(const seat of ['head','finance','foreign','science','media'])for(const type of ['tick','clock','adminBroadcast','publishScenario','create'])assert.equal(mayCommand({...base,seat},type),false);
 for(const type of ['budget','tick','broadcast','signal'])assert.equal(mayCommand({...base,observer:true},type),false);
 assert.equal(mayCommand({...base,manager:true},'tick'),true);
 assert.equal(mayCommand({...base},'budget'),false);
});
test('observer cannot mutate through the gateway',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>Response.json({...base,observer:true});try{const response=await websiteFetch(new Request('https://game.test/api/game',{method:'POST',headers:{Origin:'https://game.test',cookie:'elan_website=abc','Content-Type':'application/json'},body:JSON.stringify({room:base.room,type:'tick'})}),env);assert.equal(response.status,403)}finally{globalThis.fetch=original}});

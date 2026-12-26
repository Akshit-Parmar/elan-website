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

test('same-domain gateway redirects old host and protects prefixed resources',async()=>{
 const e={...env,WEBSITE_ORIGIN:'https://elansummit.com',WEBSITE_BASE_PATH:'/crisis-command'};
 const old=await websiteFetch(new Request('https://old.workers.dev/'),e);assert.equal(old.status,308);assert.equal(old.headers.get('location'),'https://elansummit.com/crisis-command/');
 const asset=await websiteFetch(new Request('https://elansummit.com/crisis-command/assets/main.js'),e);assert.equal(asset.status,302);assert.equal(asset.headers.get('location'),'https://elansummit.com/crisis-command/access');
 assert.equal((await websiteFetch(new Request('https://elansummit.com/crisis-command/api/game'),e)).status,401);
 const landing=await (await websiteFetch(new Request('https://elansummit.com/crisis-command/access'),e)).text();assert.ok(landing.includes("fetch('/crisis-command/access/session'"));assert.ok(landing.includes("location.replace('/crisis-command/')"));
});
test('same-domain session scopes cookie and normalizes only the asset path',async()=>{
 const original=globalThis.fetch;let assetPath='';globalThis.fetch=async()=>Response.json(base);
 const e={...env,WEBSITE_ORIGIN:'https://elansummit.com',WEBSITE_BASE_PATH:'/crisis-command',ASSETS:{fetch:async(r:Request)=>{assetPath=new URL(r.url).pathname;return new Response('asset')}}};
 try{
  const session=await websiteFetch(new Request('https://elansummit.com/crisis-command/access/session',{method:'POST',headers:{Origin:'https://elansummit.com'},body:JSON.stringify({token:'abc.def.sig'})}),e);
  assert.equal(session.status,200);assert.match(session.headers.get('set-cookie')!,/Path=\/crisis-command\/; HttpOnly; Secure/);
  const asset=await websiteFetch(new Request('https://elansummit.com/crisis-command/assets/main.js',{headers:{cookie:'elan_website=abc.def.sig'}}),e);assert.equal(asset.status,200);assert.equal(assetPath,'/assets/main.js');
 }finally{globalThis.fetch=original}
});

test('access page declares UTF-8 and explains the single website login',async()=>{
 const response=await websiteFetch(new Request('https://game.test/access'),env);
 assert.equal(response.headers.get('content-type'),'text/html; charset=utf-8');
 const html=await response.text();assert.ok(html.includes('<meta charset="utf-8">'));assert.ok(html.includes('Élan Crisis Command'));assert.ok(html.includes('No separate game account or cabinet password is needed.'));assert.ok(html.includes('AbortSignal.timeout(15000)'));assert.ok(!html.includes('type="password"'));
});

test('local dataset URLs enforce cabinet ownership; managers can inspect all',async()=>{
 const original=globalThis.fetch;
 try{for(const manager of [false,true]){globalThis.fetch=async()=>Response.json({...base,manager});for(const file of ['local-US-index','local-US-0','towns-IN']){const response=await websiteFetch(new Request('https://game.test/atlas-data/'+file+'.json',{headers:{cookie:'elan_website=abc'}}),env);assert.equal(response.status,manager||file==='towns-IN'?200:403)}}}finally{globalThis.fetch=original}
});
test('participants cannot load or mutate team assignments',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>Response.json(base);try{for(const method of ['GET','POST'])assert.equal((await websiteFetch(new Request('https://game.test/api/teams',{method,headers:{cookie:'elan_website=abc',Origin:'https://game.test'},...(method==='POST'?{body:'{"action":"assign"}'}:{})}),env)).status,403)}finally{globalThis.fetch=original}});

test('encoded dataset paths cannot bypass ownership checks',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>Response.json(base);try{for(const path of ['/atlas-data/%6cocal-US-index.json','/%61tlas-data/local-US-0.json'])assert.equal((await websiteFetch(new Request('https://game.test'+path,{headers:{cookie:'elan_website=abc'}}),env)).status,403)}finally{globalThis.fetch=original}});

test('concurrent asset checks share one authority request, subsequent checks revalidate',async()=>{
 const original=globalThis.fetch;let count=0,release:()=>void=()=>{};const gate=new Promise<void>(r=>release=r);globalThis.fetch=async()=>{count++;await gate;return Response.json(base)};
 try{const request=()=>new Request('https://game.test/assets/main.js',{headers:{cookie:'elan_website=concurrent-test'}});const a=websiteFetch(request(),env),b=websiteFetch(request(),env);await Promise.resolve();assert.equal(count,1);release();assert.equal((await a).status,200);assert.equal((await b).status,200);await websiteFetch(request(),env);assert.equal(count,2)}finally{globalThis.fetch=original}
});
test('only fingerprinted code receives private caching; records remain no-store',async()=>{const original=globalThis.fetch;globalThis.fetch=async()=>Response.json(base);try{const assetEnv={...env,ASSETS:{fetch:async()=>new Response('export {};',{headers:{'Content-Type':'application/javascript'}})}};for(const [path,cached] of [['/assets/Atlas-abc123.js',true],['/atlas-data/local-IN-index.json',false],['/assets/plain.js',false]] as const){const r=await websiteFetch(new Request('https://game.test'+path,{headers:{cookie:'elan_website=cache-test'}}),assetEnv);assert.match(r.headers.get('Cache-Control')!,cached?/private, max-age=31536000, immutable/:/no-store/)}}finally{globalThis.fetch=original}});

test('public tutorial serves only static shell and assets without opening live access',async()=>{
 let paths:string[]=[];
 const e={...env,WEBSITE_ORIGIN:'https://elansummit.com',WEBSITE_BASE_PATH:'/crisis-command',ASSETS:{fetch:async(r:Request)=>{paths.push(new URL(r.url).pathname);return new Response('sample shell or code',{headers:{'Content-Type':new URL(r.url).pathname.endsWith('.js')?'application/javascript':'text/html'}})}}};
 const origin='https://elansummit.com/crisis-command';
 for(const route of ['/tutorial','/tutorial/','/assets/main-abc123.js'])assert.equal((await websiteFetch(new Request(origin+route),e)).status,200);
 assert.deepEqual(paths,['/','/','/assets/main-abc123.js']);
 for(const route of ['/api/game','/api/teams'])for(const method of ['GET','POST'])assert.equal((await websiteFetch(new Request(origin+route,{method}),e)).status,401);
 for(const route of ['/','/atlas-data/local-IN.json','/atlas-data/towns-JP.json'])assert.equal((await websiteFetch(new Request(origin+route),e)).status,302);
 assert.equal((await websiteFetch(new Request(origin+'/access/create-room',{method:'POST'}),e)).status,403);
 assert.equal((await websiteFetch(new Request(origin+'/tutorial',{method:'POST'}),e)).status,302);
 const missing=await websiteFetch(new Request(origin+'/assets/missing-abc.css'),e);assert.equal(missing.status,404);
});

test('tutorial avoids canonical HTML redirects from Workers Assets',async()=>{
 const e={WEBSITE_ORIGIN:'https://elansummit.com',WEBSITE_BASE_PATH:'/crisis-command',ASSETS:{fetch:async(r:Request)=>new URL(r.url).pathname==='/index.html'?Response.redirect('https://elansummit.com/',307):new Response('<html>tutorial</html>',{headers:{'Content-Type':'text/html'}})}};
 for(const route of ['/tutorial','/tutorial/'])for(const method of ['GET','HEAD']){
  const response=await websiteFetch(new Request('https://elansummit.com/crisis-command'+route,{method}),e);
  assert.equal(response.status,200);assert.equal(response.headers.get('Location'),null);
 }
});

test('public base geography needs no authority lookup; local dossiers still do',async()=>{
 const original=globalThis.fetch;let checks=0;globalThis.fetch=async()=>{checks++;return Response.json(base)};
 try{const e={...env,ASSETS:{fetch:async()=>new Response('{}',{headers:{'Content-Type':'application/json'}})}};
 for(const file of ['/world.json','/atlas-data/world-boundaries.json','/country-baselines.json']){const r=await websiteFetch(new Request('https://game.test'+file),e);assert.equal(r.status,200);assert.match(r.headers.get('cache-control')!,/public/)}
 assert.equal(checks,0);assert.equal((await websiteFetch(new Request('https://game.test/atlas-data/local-IN-index.json'),e)).status,302);
 }finally{globalThis.fetch=original}
});
test('direct RPC verifies access without an extra edge hop',async()=>{
 const original=globalThis.fetch;let url='',body='';globalThis.fetch=async(u,options)=>{url=String(u);body=String(options?.body);return Response.json(base)};
 try{const r=await websiteFetch(new Request('https://game.test/assets/main.js',{headers:{cookie:'elan_website=direct-rpc-test'}}),{...env,CRISIS_ACCESS_RPC_URL:'https://db.test/rest/v1/rpc/elan_game_access'});assert.equal(r.status,200);assert.equal(url,'https://db.test/rest/v1/rpc/elan_game_access');assert.equal(body,'{}');}finally{globalThis.fetch=original}
});

test('failed access exposes timing stage and request ID without credentials',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw new TypeError('network failure')};
 try{
  const r=await websiteFetch(new Request('https://game.test/api/game',{headers:{cookie:'elan_website=test-secret'}}),env);
  assert.equal(r.status,503);assert.equal(r.headers.get('X-Game-Stage'),'access');assert.match(r.headers.get('Server-Timing')!,/access;dur=/);assert.ok(r.headers.get('X-Request-ID'));
  assert.doesNotMatch(await r.text(),/test-secret|network failure/);
 }finally{globalThis.fetch=original}
});

test('loading shell avoids duplicate checks; forged session cannot open private data',async()=>{
 const original=globalThis.fetch;let checks=0;globalThis.fetch=async()=>{checks++;return new Response(null,{status:401})};
 try{
  const e={...env,ASSETS:{fetch:async()=>new Response('<div id="root"></div>',{headers:{'Content-Type':'text/html'}})}};const cookie={cookie:'elan_website=forged'};
  const shell=await websiteFetch(new Request('https://game.test/',{headers:cookie}),e);assert.equal(shell.status,200);assert.equal(checks,0);assert.match(shell.headers.get('Cache-Control')!,/no-store/);assert.match(shell.headers.get('Permissions-Policy')!,/camera=\(self\)/);
  for(const path of ['/api/game','/api/teams','/atlas-data/local-IN.json'])assert.equal((await websiteFetch(new Request('https://game.test'+path,{headers:cookie}),e)).status,401);
  assert.equal(checks,3);assert.equal((await websiteFetch(new Request('https://game.test/'),e)).status,302);
 }finally{globalThis.fetch=original}
});

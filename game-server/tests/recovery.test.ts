import test from 'node:test';import assert from 'node:assert/strict';
import {recover} from '../worker/recovery.ts';import {websiteFetch} from '../worker/website.ts';
test('four independent transient read failures recover within two attempts',async()=>{
 const results=await Promise.all(Array.from({length:100},async(_,i)=>{let n=0;const r=await recover(async()=>{n++;if(i<4&&n===1)throw new TypeError('network');return Response.json({ok:true})});assert.equal(n,i<4?2:1);return r.status}));assert.ok(results.every(s=>s===200));
});
test('persistent errors stay visible, overload and permission failures are not retried',async()=>{
 for(const status of [401,403,409,429]){let n=0;assert.equal((await recover(async()=>{n++;return new Response(null,{status})})).status,status);assert.equal(n,1);}
 let n=0;assert.equal((await recover(async()=>{n++;return new Response(null,{status:503})})).status,503);assert.equal(n,2);
 n=0;await assert.rejects(recover(async()=>{n++;throw Object.assign(Error('overload'),{overloaded:true})}));assert.equal(n,1);
});
test('expired authority responses return 401 immediately; a later request rechecks permissions',async()=>{
 const original=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;return new Response(null,{status:401})};
 try{const env={CRISIS_ACCESS_URL:'https://authority.test',SUPABASE_PUBLISHABLE_KEY:'public'};for(let i=0;i<2;i++){const r=await websiteFetch(new Request('https://game.test/api/game',{headers:{cookie:'elan_website=expired'}}),env);assert.equal(r.status,401);}assert.equal(calls,2);}finally{globalThis.fetch=original;}
});

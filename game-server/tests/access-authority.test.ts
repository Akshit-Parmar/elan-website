import test from 'node:test';
import assert from 'node:assert/strict';
import {AccessGate,checkAccess} from '../worker/access-authority.ts';
const pause=(ms:number)=>new Promise(r=>setTimeout(r,ms));
test('100 arrivals drain with at most eight authority checks in flight',async()=>{
 const gate=new AccessGate(8);let active=0,peak=0;
 const values=await Promise.all(Array.from({length:100},(_,i)=>gate.run(async()=>{peak=Math.max(peak,++active);await pause(5);active--;return i})));
 assert.equal(peak,8);assert.equal(new Set(values).size,100);
});
test('failed checks release permits',async()=>{
 const gate=new AccessGate(1);const result=await Promise.allSettled([gate.run(async()=>{await pause(5);throw Error('network')}),gate.run(async()=>42)]);
 assert.equal(result[0].status,'rejected');assert.deepEqual(result[1],{status:'fulfilled',value:42});
});
test('queue is bounded and expired requests never execute later',async()=>{
 const gate=new AccessGate(1,1,10);let late=false;const first=gate.run(()=>pause(30));const waiting=gate.run(async()=>{late=true});
 await assert.rejects(gate.run(async()=>0));await assert.rejects(waiting);await first;assert.equal(late,false);assert.equal(await gate.run(async()=>7),7);
});
test('only concurrent checks coalesce; next request observes revocation',async()=>{
 const original=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;await pause(5);return Response.json({manager:true},{status:calls===1?200:403})};
 try{const env={CRISIS_ACCESS_RPC_URL:'https://authority.test/rpc',SUPABASE_PUBLISHABLE_KEY:'public'};await Promise.all(Array.from({length:100},()=>checkAccess('same-session',env)));assert.equal(calls,1);await assert.rejects(checkAccess('same-session',env),e=>(e as any).status===403);assert.equal(calls,2)}finally{globalThis.fetch=original}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {checkAccess} from '../worker/access-authority.ts';
const env={CRISIS_ACCESS_RPC_URL:'https://authority.test/rpc',SUPABASE_PUBLISHABLE_KEY:'public'};
test('100 checks verify independently and observe subsequent revocation',async()=>{
 const original=globalThis.fetch;let calls=0,revoked=false;
 globalThis.fetch=async()=>{calls++;await new Promise(r=>setTimeout(r,5));return Response.json({manager:true},{status:revoked?403:200})};
 try{const results=await Promise.all(Array.from({length:100},()=>checkAccess('same-session',env)));assert.equal(results.length,100);assert.equal(calls,100);revoked=true;await assert.rejects(checkAccess('same-session',env),e=>(e as any).status===403);assert.equal(calls,101)}finally{globalThis.fetch=original}
});
test('a stalled request cannot block another request for the same session',async()=>{
 const original=globalThis.fetch;let calls=0;let release:()=>void=()=>{};
 globalThis.fetch=async()=>{if(++calls===1)await new Promise<void>(r=>release=r);return Response.json({manager:true})};
 try{const first=checkAccess('same-session',env);await checkAccess('same-session',env);assert.equal(calls,2);release();await first}finally{release();globalThis.fetch=original}
});
test('transient failures recover without caching permissions',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>Response.json({manager:true},{status:++calls===1?503:200});
 try{await checkAccess('retry-session',env);assert.equal(calls,2)}finally{globalThis.fetch=original}
});

import {recover,AccessFailure} from './recovery.ts';
import type {Access} from './access-policy.ts';
// Keep all asynchronous work in the invoking request. Workers can discard a
// request's pending promises when it ends; sharing them poisons later requests
// for the same session. Every request verifies current authority independently.
export async function checkAccess(token:string,env:any):Promise<Access>{
 const authority=env.CRISIS_ACCESS_RPC_URL||env.CRISIS_ACCESS_URL;
 const response=await recover(async()=>{
  const r=await fetch(authority,{method:'POST',headers:{Authorization:'Bearer '+token,apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:env.CRISIS_ACCESS_RPC_URL?'{}':'{"action":"access"}',signal:AbortSignal.timeout(4000)});
  return new Response(await r.text(),{status:r.status,headers:r.headers});
 });
 if(!response.ok)throw new AccessFailure(response.status);
 return await response.json() as Access;
}

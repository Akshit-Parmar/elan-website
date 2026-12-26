import {recover,AccessFailure} from './recovery.ts';
import type {Access} from './access-policy.ts';
// Bound simultaneous authority requests without caching permission results.
class AccessBusy extends AccessFailure {overloaded=true;constructor(){super(503);this.name='AccessBusy'}}
export class AccessGate {
 private active=0;
 private queue:Array<()=>void>=[];
 private limit:number;private maxWaiting:number;private waitMs:number;
 constructor(limit=8,maxWaiting=192,waitMs=6000){this.limit=limit;this.maxWaiting=maxWaiting;this.waitMs=waitMs}
 async run<T>(operation:()=>Promise<T>):Promise<T>{
  if(this.active>=this.limit){
   if(this.queue.length>=this.maxWaiting)throw new AccessBusy();
   await new Promise<void>((resolve,reject)=>{
    const enter=()=>{clearTimeout(timer);resolve()};
    const timer=setTimeout(()=>{const i=this.queue.indexOf(enter);if(i>=0)this.queue.splice(i,1);reject(new AccessBusy())},this.waitMs);
    this.queue.push(enter);
   });
  }else this.active++;
  try{return await operation()}
  finally{const next=this.queue.shift();if(next)next();else this.active--}
 }
}
const gate=new AccessGate();
const pendingChecks=new Map<string,Promise<Access>>();
export function checkAccess(token:string,env:any):Promise<Access>{
 const authority=env.CRISIS_ACCESS_RPC_URL||env.CRISIS_ACCESS_URL;
 const key=authority+'|'+token;
 const pending=pendingChecks.get(key);if(pending)return pending;
 const task=(async()=>{
  // Consume each response inside its permit; release before a transient retry.
  const response=await recover(()=>gate.run(async()=>{
   const r=await fetch(authority,{method:'POST',headers:{Authorization:'Bearer '+token,apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:env.CRISIS_ACCESS_RPC_URL?'{}':'{"action":"access"}',signal:AbortSignal.timeout(4000)});
   return new Response(await r.text(),{status:r.status,headers:r.headers});
  }));
  if(!response.ok)throw new AccessFailure(response.status);
  return await response.json() as Access;
 })().finally(()=>pendingChecks.delete(key));
 pendingChecks.set(key,task);return task;
}

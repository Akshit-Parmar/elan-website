import {authTransport} from './auth-transport.js';
import {createClient as supabaseClient} from './vendor/supabase.js';
export function protectedFetch(base,notify=()=>{}){
 const request=authTransport(base,{notify:detail=>window.dispatchEvent(new CustomEvent('elan:auth-retry',{detail}))});
 return async(input,init)=>{
  const url=new URL(typeof input==='string'?input:input.url);
  if(url.origin===new URL(base).origin && url.pathname.startsWith('/rest/v1/')){
   const authorization=new Headers(init?.headers).get('Authorization')||'';
   if(!/^Bearer eyJ/.test(authorization)){
    notify();return new Response(JSON.stringify({code:'SESSION_REQUIRED',message:'Your session has ended. Please sign in again.'}),{status:401,headers:{'Content-Type':'application/json'}});
   }
  }
  const response=await request(input,init);
  if(url.origin===new URL(base).origin && url.pathname.startsWith('/rest/v1/') && response.status===401)notify();
  return response;
 };
}
export function createClient(url,key,options={}){
 return supabaseClient(url,key,{...options,global:{...options.global,fetch:protectedFetch(url,()=>window.dispatchEvent(new Event('elan:session-required')))}});
}

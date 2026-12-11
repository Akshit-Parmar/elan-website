import {handleGET,handlePOST} from '../lib/game/server.ts';
import {allowed,denial,mayCommand,type Access} from './access-policy.ts';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'camera=(self), microphone=(self), geolocation=()'};
const json=(body:unknown,status=200)=>Response.json(body,{status,headers});
const landing=(base:string)=>`<!doctype html><meta name="viewport" content="width=device-width"><title>Élan · Secure game access</title><style>body{background:#13292f;color:#ecdfc7;font:18px system-ui;max-width:700px;margin:15vh auto;padding:24px}button{padding:14px}</style><h1>Élan Crisis Command</h1><p id="status">Open this game from your signed-in Élan website account.</p><script>const p=new URLSearchParams(location.hash.slice(1));const token=p.get('token');history.replaceState(null,'',location.pathname);if(token){document.querySelector('#status').textContent='Checking registration and event access…';fetch('${base}/access/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);location.replace('${base}/')}).catch(e=>document.querySelector('#status').textContent=e.message)}</script>`;
export async function websiteFetch(r:Request,env:any){
 const url=new URL(r.url),base=env.WEBSITE_BASE_PATH||'';
 if(base&&url.origin!==env.WEBSITE_ORIGIN){const target=new URL(env.WEBSITE_ORIGIN);target.pathname=url.pathname.startsWith(base+'/')?url.pathname:base+(url.pathname==='/'?'/':url.pathname);return Response.redirect(target.toString(),308)}
 if(base&&url.pathname===base)return Response.redirect(url.origin+base+'/',308);
 if(base&&!url.pathname.startsWith(base+'/'))return json({error:'Not found'},404);
 const path=base?url.pathname.slice(base.length):url.pathname;
 if(path==='/access')return new Response(landing(base),{headers:{...headers,'Content-Type':'text/html'}});
 if(!env.CRISIS_ACCESS_URL||!env.SUPABASE_PUBLISHABLE_KEY)return json({error:'Website access is not configured.'},503);
 const check=async(token:string):Promise<Access>=>{const response=await fetch(env.CRISIS_ACCESS_URL,{method:'POST',headers:{Authorization:'Bearer '+token,apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:'{"action":"access"}',signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error('Website session expired or access unavailable. Return to the website and sign in.');return await response.json() as Access};
 try{
  if(r.method==='OPTIONS'&&path==='/access/create-room'&&r.headers.get('origin')===env.WEBSITE_ORIGIN)return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Origin':env.WEBSITE_ORIGIN,'Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'POST'}});
  if(path==='/access/logout'){if(r.method!=='POST'||r.headers.get('origin')!==url.origin)return json({error:'Origin rejected'},403);return new Response('{}',{headers:{...headers,'Set-Cookie':`elan_website=; Path=${base||''}/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`}})}
  if(path==='/access/session'){
   if(r.method!=='POST'||r.headers.get('origin')!==url.origin)return json({error:'Origin rejected'},403);
   const raw=await r.text();if(raw.length>12000)return json({error:'Request too large'},413);const {token}=JSON.parse(raw);if(typeof token!=='string'||!/^[A-Za-z0-9_.-]+$/.test(token))return json({error:'Invalid session'},401);
   const access=await check(token);if(!allowed(access))return json({error:denial(access)},403);
   return new Response('{"ok":true}',{headers:{...headers,'Content-Type':'application/json','Set-Cookie':`elan_website=${token}; Path=${base||''}/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600`}});
  }
  if(path==='/access/create-room'){
   if(r.method!=='POST'||r.headers.get('origin')!==env.WEBSITE_ORIGIN)return json({error:'Origin rejected'},403);
   const token=r.headers.get('authorization')?.replace(/^Bearer /,'')||'';const access=await check(token);if(!access.manager)return json({error:'Management access required'},403);
   const request=new Request(url.origin+'/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"type":"create"}'});
   const result=await handlePOST(request,env.DB,'website:'+access.uid);const h=new Headers(result.headers);Object.entries(headers).forEach(([k,v])=>h.set(k,v));h.set('Access-Control-Allow-Origin',env.WEBSITE_ORIGIN);h.set('Vary','Origin');return new Response(result.body,{status:result.status,headers:h});
  }
  const token=r.headers.get('cookie')?.match(/(?:^|;\s*)elan_website=([A-Za-z0-9_.-]+)(?:;|$)/)?.[1];
  if(!token)return path.startsWith('/api/')?json({error:'Open the game from your Élan website account.'},401):Response.redirect(url.origin+base+'/access',302);
  const access=await check(token);if(!allowed(access))return json({error:denial(access)},403);
  const context={room:access.room!,country:(access.manager||access.observer)?'IN':access.country!,admin:access.manager,observer:access.observer,seat:access.seat,humans:access.humans||[]};
  let result:Response;
  if(path==='/api/auth')return json({error:'Use your Élan website account.'},403);
  if(path==='/api/game'){
   if(r.method==='GET'){url.searchParams.set('room',context.room);result=await handleGET(new Request(url,r),env.DB,'website:'+access.uid,false,context)}
   else if(r.method==='POST'){
    if(r.headers.get('origin')!==url.origin)return json({error:'Origin rejected'},403);
    const raw=await r.text();if(raw.length>16000)return json({error:'Request too large'},413);const a=JSON.parse(raw);if(!mayCommand(access,a.type))return json({error:'This action is not available for your cabinet seat or staff role.'},403);if(a.room!==context.room||['create','join'].includes(a.type))return json({error:'Event room access denied'},403);
    result=await handlePOST(new Request(url,{method:'POST',headers:r.headers,body:raw}),env.DB,'website:'+access.uid,context);
   }else return json({error:'Method not allowed'},405);
  }else if(path.startsWith('/api/'))return json({error:'Not found'},404);
  else {const assetUrl=new URL(r.url);assetUrl.pathname=path;result=await env.ASSETS.fetch(new Request(assetUrl,r));}
  const h=new Headers(result.headers);Object.entries(headers).forEach(([k,v])=>h.set(k,v));return new Response(result.body,{status:result.status,headers:h});
 }catch{return json({error:'Access could not be verified. Return to the website and sign in again.'},503)}
}

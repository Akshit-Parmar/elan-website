import {recover,AccessFailure} from './recovery.ts';
import {roomRequest} from './room-coordinator.ts';
import {tutorialResponses} from './tutorial-responses.ts';
import {mapFetch} from './maps.ts';
import {handleGET,handlePOST} from '../lib/game/server.ts';
import {allowed,denial,mayCommand,type Access} from './access-policy.ts';
// Coalesce concurrent checks only; never reuse an authorisation after it completes.
const pendingChecks=new Map<string,Promise<Access>>();
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'camera=(self), microphone=(self), geolocation=()'};
const json=(body:unknown,status=200)=>Response.json(body,{status,headers});
const landing=(base:string)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Élan · Game access</title><style>body{background:#13292f;color:#ecdfc7;font:18px/1.6 system-ui;max-width:700px;margin:12vh auto;padding:24px}h1{line-height:1.2}a{color:inherit;display:inline-block;margin:12px 20px 0 0}small{display:block;color:#b7c8c9}</style></head><body><main><h1>Élan Crisis Command</h1><p id="status" role="status">Use your existing Élan website account to open the game.</p><small>No separate game account or cabinet password is needed.</small><nav aria-label="Return to Élan"><a href="/admin?section=crisis_command">Return to admin portal</a><a href="/crisis-preview.html">Check participant access</a></nav></main><script>const p=new URLSearchParams(location.hash.slice(1));const token=p.get('token');history.replaceState(null,'',location.pathname);if(token){document.querySelector('#status').textContent='Checking your Élan access…';fetch('${base}/access/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),signal:AbortSignal.timeout(15000)}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'Access could not be verified.');location.replace('${base}/')}).catch(e=>document.querySelector('#status').textContent=e.name==='TimeoutError'?'The access check timed out. Return to your portal and open the game again.':e.message)}</script></body></html>`;
export async function websiteFetch(r:Request,env:any){
 const started=performance.now();let accessMs=0,roomMs=0,stage='routing';let stageStarted=started;const requestId=crypto.randomUUID();
 const url=new URL(r.url),base=env.WEBSITE_BASE_PATH||'';
 if(base&&url.origin!==env.WEBSITE_ORIGIN){const target=new URL(env.WEBSITE_ORIGIN);target.pathname=url.pathname.startsWith(base+'/')?url.pathname:base+(url.pathname==='/'?'/':url.pathname);return Response.redirect(target.toString(),308)}
 if(base&&url.pathname===base)return Response.redirect(url.origin+base+'/',308);
 if(base&&!url.pathname.startsWith(base+'/'))return json({error:'Not found'},404);
 const path=base?url.pathname.slice(base.length):url.pathname;
 if(path==='/tutorial-records'||path.startsWith('/tutorial-responses/'))return tutorialResponses(r,env,path);
 if(path.startsWith('/map/'))return await mapFetch(path,base,url.origin)||json({error:'Map resource not found'},404);
 if(path==='/access')return new Response(landing(base),{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 // Public practice serves only the application shell and static code/artwork.
 // Live APIs and national dossiers still pass through the checks below.
 const publicShell=path==='/tutorial'||path==='/tutorial/';
 const publicGeography=['/world.json','/atlas-data/world-boundaries.json','/country-baselines.json','/elan-horse-logo-512.png','/elan-logo-full.png','/favicon-32.png'].includes(path);
 const publicAsset=/^\/assets\/[A-Za-z0-9_-]+-[A-Za-z0-9_-]+\.(js|css|woff2?)$/.test(path)||/^\/tutorial\/mira-(poses|guide)\.png$/.test(path);
 if((r.method==='GET'||r.method==='HEAD')&&(publicShell||publicAsset||publicGeography)){
  const assetUrl=new URL(r.url);// Use the canonical asset URL: /index.html redirects to / in Workers Assets.
  assetUrl.pathname=publicShell?'/':path;
  const response=await env.ASSETS.fetch(new Request(assetUrl,r));
  const h=new Headers(response.headers);Object.entries(headers).forEach(([k,v])=>h.set(k,v));
  if((publicAsset||publicGeography)&&(h.get('Content-Type')||'').includes('text/html'))return json({error:'Asset not found'},404);
  h.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  if(publicGeography&&response.ok)h.set('Cache-Control','public, max-age=86400');
  if(publicAsset&&response.ok&&path.startsWith('/assets/'))h.set('Cache-Control','private, max-age=31536000, immutable');
  return new Response(response.body,{status:response.status,headers:h});
 }
 if(!env.CRISIS_ACCESS_URL||!env.SUPABASE_PUBLISHABLE_KEY)return json({error:'Website access is not configured.'},503);
 const check=(token:string):Promise<Access>=>{const authority=env.CRISIS_ACCESS_RPC_URL||env.CRISIS_ACCESS_URL;const key=authority+'|'+token;const pending=pendingChecks.get(key);if(pending)return pending;const task=(async()=>{const response=await recover(()=>fetch(authority,{method:'POST',headers:{Authorization:'Bearer '+token,apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:env.CRISIS_ACCESS_RPC_URL?'{}':'{"action":"access"}',signal:AbortSignal.timeout(4000)}));if(!response.ok)throw new AccessFailure(response.status);return await response.json() as Access})().finally(()=>pendingChecks.delete(key));pendingChecks.set(key,task);return task};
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
  stage='access';stageStarted=performance.now();const accessStart=stageStarted;const access=await check(token);accessMs=performance.now()-accessStart;if(!allowed(access))return json({error:denial(access)},403);
  const context={room:access.room!,country:(access.manager||access.observer)?'IN':access.country!,admin:access.manager,observer:access.observer,seat:access.seat,humans:access.humans||[]};
  // Country-level public facts remain public; local dossiers require cabinet ownership.
  const decodedPath=decodeURIComponent(path);
  if(decodedPath.startsWith('/atlas-data/')&&(decodedPath.includes('%')||!/^\/atlas-data\/[A-Za-z0-9-]+\.json$/.test(decodedPath)))return json({error:'Not found'},404);
  const localFile=decodedPath.match(/^\/atlas-data\/(?:local|towns)-([A-Z]{2})(?:-[A-Za-z0-9]+)?\.json$/);
  if(localFile&&!access.manager&&localFile[1]!==access.country)return json({error:'Local intelligence is restricted to your assigned country.'},403);
  if(path==='/api/teams'){
   if(!access.manager)return json({error:'Management access required'},403);
   let body:any={action:'list'};
   if(r.method==='POST'){
    if(r.headers.get('origin')!==url.origin)return json({error:'Origin rejected'},403);
    const raw=await r.text();if(raw.length>4096)return json({error:'Request too large'},413);body=JSON.parse(raw);
    if(!['assign','event'].includes(body.action))return json({error:'Unsupported team action'},400);
   }else if(r.method!=='GET')return json({error:'Method not allowed'},405);
   const result=await fetch(env.CRISIS_ACCESS_URL,{method:'POST',headers:{Authorization:'Bearer '+token,apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
   return new Response(result.body,{status:result.status,headers:{...headers,'Content-Type':'application/json'}});
  }
  let result:Response;stage='game';stageStarted=performance.now();const roomStart=stageStarted;
  if(path==='/api/auth')return json({error:'Use your Élan website account.'},403);
  if(path==='/api/game'){
   if(r.method==='GET'){url.searchParams.set('room',context.room);result=await roomRequest(new Request(url,r),env,'website:'+access.uid,context)}
   else if(r.method==='POST'){
    if(r.headers.get('origin')!==url.origin)return json({error:'Origin rejected'},403);
    const raw=await r.text();if(raw.length>16000)return json({error:'Request too large'},413);const a=JSON.parse(raw);if(!mayCommand(access,a.type))return json({error:'This action is not available for your cabinet seat or staff role.'},403);if(a.room!==context.room||['create','join'].includes(a.type))return json({error:'Event room access denied'},403);
    result=await roomRequest(new Request(url,{method:'POST',headers:r.headers,body:raw}),env,'website:'+access.uid,context);
   }else return json({error:'Method not allowed'},405);
  }else if(path.startsWith('/api/'))return json({error:'Not found'},404);
  else {const assetUrl=new URL(r.url);assetUrl.pathname=path;result=await env.ASSETS.fetch(new Request(assetUrl,r));}
  roomMs=performance.now()-roomStart;const h=new Headers(result.headers);Object.entries(headers).forEach(([k,v])=>h.set(k,v));
  h.set('Server-Timing',`access;dur=${accessMs.toFixed(1)}, game;dur=${roomMs.toFixed(1)}, total;dur=${(performance.now()-started).toFixed(1)}`);h.set('X-Request-ID',requestId);
  // Fingerprinted code contains no session data. Cache it privately; API and records stay no-store.
  if(/^\/assets\/[A-Za-z0-9_-]+-[A-Za-z0-9_-]+\.(js|css)$/.test(path)&&result.ok){
   const type=h.get('Content-Type')||'';if(type.includes('text/html'))return new Response('Asset missing; reload after deployment.',{status:404,headers:{'Cache-Control':'no-store'}});
   h.set('Cache-Control','private, max-age=31536000, immutable');
  }
  return new Response(result.body,{status:result.status,headers:h});
 }catch(e){
  if(stage==='access')accessMs=performance.now()-stageStarted;
  if(stage==='game')roomMs=performance.now()-stageStarted;
  console.error(JSON.stringify({event:'game_request_failed',requestId,path,stage,error:e instanceof Error?e.name:'Error',accessMs,elapsedMs:Math.round(performance.now()-started)}));
  const status=e instanceof AccessFailure?e.status:503;
  const response=json({error:e instanceof AccessFailure?e.message:r.method==='GET'?'The game could not refresh. Your last confirmed state remains available. Please retry.':'The game service is temporarily unavailable. Your last action may have completed; refresh before trying a different action.',requestId},status);
  response.headers.set('X-Request-ID',requestId);response.headers.set('X-Game-Stage',stage);response.headers.set('Server-Timing',`access;dur=${accessMs.toFixed(1)}, game;dur=${roomMs.toFixed(1)}, total;dur=${(performance.now()-started).toFixed(1)}`);if(status===503)response.headers.set('Retry-After','1');return response;
 }
}

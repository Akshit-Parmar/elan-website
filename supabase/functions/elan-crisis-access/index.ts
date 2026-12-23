import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
const allowed=(Deno.env.get('CRISIS_ALLOWED_ORIGINS')||'https://elansummit.com,https://www.elansummit.com').split(',').map(s=>s.trim());
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'',headers:Record<string,string>={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
 if(allowed.includes(origin))Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS'});
 const reply=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers});
 if(origin&&!allowed.includes(origin))return reply({error:'Origin rejected'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({error:'Use POST'},405);
 try{
  const authorization=req.headers.get('authorization')||'';if(!authorization.startsWith('Bearer '))return reply({error:'Sign in required'},401);
  const sb=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:authorization}},auth:{persistSession:false}});
  const raw=await req.text();if(raw.length>4096)return reply({error:'Request too large'},413);const b=JSON.parse(raw);
  // PostgREST verifies the bearer signature; elan_game_access checks the current
  // verified user, active session and permissions in one database request.
  if((b.action||'access')!=='access'){const {data,error}=await sb.auth.getUser(authorization.slice(7));if(error||!data.user)return reply({error:'Session expired'},401);}
  const result=(b.action||'access')==='access'?await sb.rpc('elan_game_access'):await sb.rpc('elan_crisis_control',{p_action:b.action,p_data:b.data||{}});if(result.error)return reply({error:result.error.message},403);
  return reply(result.data);
 }catch{return reply({error:'Access check unavailable. Please retry.'},503)}
});

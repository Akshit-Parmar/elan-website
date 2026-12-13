import {roleChallenges} from '../lib/game/roleChallenges.ts';
import {tutorialGuidance} from '../lib/game/tutorialGuidance.ts';
import {roleLessons,validSeat} from '../lib/game/roleLessons.ts';
const headers={'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
const OWNER='parmarakshit90@gmail.com'; // Same verified owner as admin-only-change-attribution.sql.
const schema=new WeakMap<object,Promise<void>>();
export async function initTutorial(db:any){
 let task=schema.get(db);if(!task){task=(async()=>{await db.batch([
 db.prepare('CREATE TABLE IF NOT EXISTS tutorial_attempts (id TEXT PRIMARY KEY, secret_hash TEXT NOT NULL, role TEXT NOT NULL, user_id TEXT, account_email TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, completed INTEGER NOT NULL DEFAULT 0)'),
 db.prepare('CREATE TABLE IF NOT EXISTS tutorial_responses (attempt_id TEXT NOT NULL REFERENCES tutorial_attempts(id) ON DELETE CASCADE, sequence INTEGER NOT NULL, lesson INTEGER NOT NULL, task TEXT NOT NULL, prompt TEXT NOT NULL, answer TEXT NOT NULL, received_at INTEGER NOT NULL, PRIMARY KEY(attempt_id,sequence))'),
 db.prepare('CREATE INDEX IF NOT EXISTS tutorial_attempts_recent ON tutorial_attempts(created_at DESC,id)'),
 db.prepare('CREATE TABLE IF NOT EXISTS tutorial_rate (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)')]);
 })().catch(e=>{schema.delete(db);throw e});schema.set(db,task)}await task;
 const cutoff=Date.now()-90*86400000;await db.batch([db.prepare('DELETE FROM tutorial_responses WHERE attempt_id IN (SELECT id FROM tutorial_attempts WHERE created_at < ?)').bind(cutoff),db.prepare('DELETE FROM tutorial_attempts WHERE created_at < ?').bind(cutoff),db.prepare('DELETE FROM tutorial_rate WHERE expires < ?').bind(Date.now())]);
}

const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
async function identity(r:Request,env:any){
 const token=r.headers.get('authorization')?.replace(/^Bearer /,'');
 if(!token)return null;
 const url=new URL('/auth/v1/user',env.CRISIS_ACCESS_URL);
 const response=await fetch(url,{headers:{Authorization:'Bearer '+token,apikey:env.SUPABASE_PUBLISHABLE_KEY},signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Session expired. Sign in again or open a signed-out preview.');
 const u=await response.json() as any;if(!u.id||!u.email_confirmed_at)throw Error('A verified account is required.');return {id:u.id,email:u.email,token};
}
export async function tutorialOwner(r:Request,env:any){
 const u=await identity(r,env);if(!u||u.email?.toLowerCase()!==OWNER)return false;
 const a=await fetch(env.CRISIS_ACCESS_URL,{method:'POST',headers:{Authorization:'Bearer '+u.token,apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:'{"action":"access"}',signal:AbortSignal.timeout(10000)});
 if(!a.ok)return false;const access=await a.json() as any;return access.uid===u.id&&access.admin===true;
}
const idPattern=/^[a-f0-9-]{36}$/i,secretPattern=/^[a-f0-9]{64}$/;
const fields=new Set(['type','action','assisted','title','body','text','message','reason','publicFacts','assessment','note','to','resource','quantity','price','value','values','plan','question','due','briefing','correction','country','incident','kind','lat','lon','lng','name','choice']);
export function cleanAnswer(input:any){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid answer.');
 const out:Record<string,unknown>={};
 for(const [k,v] of Object.entries(input)){if(!fields.has(k))continue;if(typeof v==='string'){if(v.length>8000)throw Error('Answer is too long.');out[k]=v}else if(typeof v==='number'&&Number.isFinite(v))out[k]=v;else if(typeof v==='boolean')out[k]=v;else if(k==='values'&&v&&typeof v==='object'&&!Array.isArray(v)){out[k]=Object.fromEntries(Object.entries(v).filter(([key,n])=>/^[a-zA-Z]{1,30}$/.test(key)&&typeof n==='number'&&Number.isFinite(n)))}}
 if(typeof out.type!=='string')throw Error('Answer type is required.');return out;
}
export async function tutorialResponses(r:Request,env:any,path:string){
 const url=new URL(r.url);
 try{
 if(path==='/tutorial-records'){
  if(r.method!=='GET')return reply({error:'Use GET'},405);
  if(!await tutorialOwner(r,env))return reply({error:'Only Akshit’s verified administrator account can view tutorial responses.'},403);
  await initTutorial(env.DB);
  const id=url.searchParams.get('id');if(id){if(!idPattern.test(id))return reply({error:'Invalid attempt'},400);const attempt=await env.DB.prepare('SELECT id,role,user_id,account_email,created_at,updated_at,completed FROM tutorial_attempts WHERE id=?').bind(id).first();if(!attempt)return reply({error:'Attempt not found'},404);const rows=await env.DB.prepare('SELECT sequence,lesson,task,prompt,answer,received_at FROM tutorial_responses WHERE attempt_id=? ORDER BY sequence').bind(id).all();return reply({attempt,responses:rows.results.map((v:any)=>({...v,answer:JSON.parse(v.answer)}))})}
  const role=url.searchParams.get('role')||'',before=Number(url.searchParams.get('before')||Date.now()+1),cursor=url.searchParams.get('cursor')||'~';if(role&&!validSeat(role)||!Number.isSafeInteger(before))return reply({error:'Invalid filter'},400);
  const rows=await env.DB.prepare('SELECT a.id,a.role,a.account_email,a.created_at,a.updated_at,a.completed,(SELECT count(*) FROM tutorial_responses r WHERE r.attempt_id=a.id) AS response_count FROM tutorial_attempts a WHERE (a.created_at < ? OR (a.created_at = ? AND a.id < ?)) AND (? = ? OR a.role = ?) ORDER BY a.created_at DESC,a.id DESC LIMIT 41').bind(before,before,cursor,role,'',role).all();const more=rows.results.length>40;return reply({attempts:rows.results.slice(0,40),more});
 }
 if(r.method!=='POST')return reply({error:'Use POST'},405);
 if(r.headers.get('origin')!==url.origin)return reply({error:'Origin rejected'},403);
 const raw=await r.text();if(raw.length>24000)return reply({error:'Request too large'},413);let b:any;try{b=JSON.parse(raw)}catch{return reply({error:'Invalid JSON'},400)}if(!b||typeof b!=='object')return reply({error:'Invalid request'},400);
 if(!idPattern.test(b.id)||!secretPattern.test(b.secret))return reply({error:'Invalid attempt credentials'},400);
 await initTutorial(env.DB);const hash=await digest(b.secret),now=Date.now();
 if(path==='/tutorial-responses/start'){
  if(!validSeat(b.role)||b.notice!=='tutorial-review-v1')return reply({error:'Read the response-saving notice before starting.'},400);
  const existing=await env.DB.prepare('SELECT secret_hash FROM tutorial_attempts WHERE id=?').bind(b.id).first();if(existing)return existing.secret_hash===hash?reply({ok:true}):reply({error:'Attempt unavailable'},403);
  const ip=r.headers.get('CF-Connecting-IP')||'local',rate=await digest('tutorial-start:'+ip+':'+Math.floor(now/3600000));
  const rateRow=await env.DB.prepare('INSERT INTO tutorial_rate(key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(rate,now+3600000).first();if(rateRow.count>120)return reply({error:'Too many new tutorials from this connection. Please try later.'},429);
  const u=await identity(r,env);await env.DB.prepare('INSERT INTO tutorial_attempts(id,secret_hash,role,user_id,account_email,created_at,updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(b.id,hash,b.role,u?.id||null,u?.email||null,now,now).run();return reply({ok:true});
 }
 if(path!=='/tutorial-responses/event')return reply({error:'Not found'},404);
 const attempt=await env.DB.prepare('SELECT secret_hash,role FROM tutorial_attempts WHERE id=?').bind(b.id).first();if(!attempt||attempt.secret_hash!==hash)return reply({error:'Attempt unavailable'},403);
 if(!Number.isInteger(b.sequence)||b.sequence<1||b.sequence>100||!Number.isInteger(b.lesson)||b.lesson<0||b.lesson>roleLessons[attempt.role as keyof typeof roleLessons].length)return reply({error:'Invalid response position'},400);
 const answer=cleanAnswer(b.answer),lesson=roleLessons[attempt.role as keyof typeof roleLessons][b.lesson],task=answer.type==='challenge'?'Independent challenge':answer.type==='reflection'?'Decision explanation':lesson?.title||'Final debrief';
 const types=lesson?(lesson.kind==='open'?['openedSection']:lesson.kind==='response'?['buildStructure','evacuateWorldCrisis']:lesson.kind==='loan'?['loan','existingFunds']:[lesson.kind]):['knowledgeCheck','complete','challenge','reflection'];if(!types.includes(String(answer.type)))return reply({error:'Response does not match this tutorial task.'},400);
 if(answer.type==='challenge'){const kind=roleChallenges[attempt.role as keyof typeof roleChallenges].kind;const allowed=kind==='response'?['buildStructure','evacuateWorldCrisis']:[kind];if(!allowed.includes(String(answer.action)))return reply({error:'Invalid role challenge action'},400)}
 const guidance=lesson?tutorialGuidance[lesson.kind]:null;const prompt=['challenge','reflection'].includes(String(answer.type))?roleChallenges[attempt.role as keyof typeof roleChallenges].instruction+' Explain your priority and the risk or cost you accepted.':guidance?[...guidance.steps,guidance.example?'Example: '+guidance.example:'',guidance.done].filter(Boolean).join('\n'):lesson?.instruction||'Coordinate with the responsible minister.';
 const encoded=JSON.stringify(answer);const prior=await env.DB.prepare('SELECT answer,lesson FROM tutorial_responses WHERE attempt_id=? AND sequence=?').bind(b.id,b.sequence).first();if(prior)return prior.answer===encoded&&prior.lesson===b.lesson?reply({ok:true}):reply({error:'Response sequence already used'},409);
 await env.DB.batch([env.DB.prepare('INSERT INTO tutorial_responses(attempt_id,sequence,lesson,task,prompt,answer,received_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(attempt_id,sequence) DO NOTHING').bind(b.id,b.sequence,b.lesson,task,prompt,encoded,now),env.DB.prepare('UPDATE tutorial_attempts SET updated_at=?,completed=MAX(completed,?) WHERE id=? AND EXISTS(SELECT 1 FROM tutorial_responses WHERE attempt_id=? AND sequence=? AND lesson=? AND answer=?)').bind(now,answer.type==='complete'?1:0,b.id,b.id,b.sequence,b.lesson,encoded)]);
 const saved=await env.DB.prepare('SELECT answer,lesson FROM tutorial_responses WHERE attempt_id=? AND sequence=?').bind(b.id,b.sequence).first();if(saved.answer!==encoded||saved.lesson!==b.lesson)return reply({error:'Response sequence already used'},409);
 return reply({ok:true});
 }catch(e:any){return reply({error:e.message?.startsWith('Session expired')?e.message:'Tutorial responses could not be processed. Please retry.'},e.message?.startsWith('Session expired')?401:503)}
}

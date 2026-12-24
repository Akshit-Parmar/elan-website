// Retry explicit throttling only. Never replay invalid passwords or uncertain network failures.
export function abortableDelay(ms,signal){
 return new Promise((resolve,reject)=>{
  const abort=()=>{clearTimeout(timer);reject(signal.reason||new DOMException('Aborted','AbortError'));};
  const timer=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve();},ms);
  if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
 });
}
export function authTransport(base,{fetcher=(...args)=>fetch(...args),sleep=abortableDelay,now=()=>Date.now(),random=Math.random,notify=()=>{}}={}){
 const origin=new URL(base).origin;
 return async(input,init)=>{
  const url=new URL(typeof input==='string'||input instanceof URL?input:input.url,base);
  const grant=url.searchParams.get('grant_type');
  const method=(init?.method||input?.method||'GET').toUpperCase();
  const eligible=url.origin===origin&&url.pathname==='/auth/v1/token'&&method==='POST'&&['password','refresh_token'].includes(grant);
  const started=now(),signal=init?.signal||input?.signal;
  // Keep an unused Request for retries: a fetch may consume its input body.
  const template=typeof Request!=='undefined'&&input instanceof Request?input.clone():null;
  for(let attempt=0;;attempt++){
   const response=await fetcher(template?template.clone():input,init);
   if(!eligible||response.status!==429||attempt>=7)return response;
   const header=response.headers.get('Retry-After');
   const supplied=header===null?0:(/^\d+(?:\.\d+)?$/.test(header.trim())?Number(header)*1000:Math.max(0,Date.parse(header)-now()));
   const backoff=Math.min(8000,750*2**attempt);
   const delay=Math.max(Number.isFinite(supplied)?supplied:0,backoff)+Math.floor(random()*1000);
   if(now()-started+delay>45000)return response;
   notify({grant,attempt:attempt+1,delay});
   await response.body?.cancel();
   await sleep(delay,signal);
  }
 };
}
export function retryMessage(detail){return `Sign-in is busy. Retrying automatically in ${Math.ceil(detail.delay/1000)} seconds—please keep this page open.`;}

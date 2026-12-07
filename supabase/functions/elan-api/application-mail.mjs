import {applicationMailContent} from './application-mail-content.mjs';
export {applicationMailContent,interviewBookingURL} from './application-mail-content.mjs';
import {emailConfigured} from './acknowledgement.mjs';
export async function dispatchApplicationMail(db,env,fetcher=fetch,gmailSender,id=null){
 if(!emailConfigured(env))return {configured:false,processed:0};
 const claimed=await db.rpc('elan_claim_application_mail',{p_id:id});if(claimed.error)throw Error('Email queue unavailable');
 const summary={configured:true,processed:0,sent:0,failed:0,uncertain:0,cancelled:0};
 for(const row of claimed.data||[]){
  let deliveryStarted=false;
  async function finish(status,extra={}){
   const result=await db.from('elan_application_mail').update({status,...extra}).eq('id',row.id).eq('status','sending');
   if(result.error)throw Error('Email delivery state could not be saved');
   summary[status]++;summary.processed++;
  }
  try{
   // Recheck after claiming, so an edited/deleted application is not sent from a stale claim.
   const check=await db.rpc('elan_application_mail_current',{p_mail:row.id});
   if(check.error)throw Error('Application lookup failed');
   if(!check.data){await finish('cancelled',{error_code:'superseded'});continue;}
   const content=applicationMailContent(row);
   let provider;
   if(env('GMAIL_APP_PASSWORD')){
    const send=gmailSender||(await import('./gmail-smtp.mjs')).sendGmail;
    deliveryStarted=true;
    const result=await send({password:env('GMAIL_APP_PASSWORD'),to:row.payload.email,id:'application-'+row.id,...content});
    if(!result.accepted?.some(x=>String(x).toLowerCase()===row.payload.email.toLowerCase())){await finish('failed',{error_code:'recipient_rejected',available_at:new Date(Date.now()+900000).toISOString()});continue;}
    provider=result.messageId;
   }else{
    deliveryStarted=true;
    const result=await fetcher('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env('RESEND_API_KEY'),'Content-Type':'application/json','Idempotency-Key':'elan-application-'+row.id},body:JSON.stringify({from:env('EMAIL_FROM'),to:[row.payload.email],reply_to:'the.elan.summit@gmail.com',...content}),signal:AbortSignal.timeout(12000)});
    if(!result.ok){await finish(result.status>=500?'uncertain':'failed',{error_code:result.status>=500?'delivery_unknown':'provider_rejected',available_at:new Date(Date.now()+900000).toISOString()});continue;}
    provider=(await result.json()).id;
   }
   await finish('sent',{sent_at:new Date().toISOString(),provider_id:provider});
  }catch(e){
   const safe=!deliveryStarted||e?.responseCode>=400||e?.code==='EAUTH';
   try{await finish(safe?'failed':'uncertain',{error_code:safe?'delivery_rejected':'delivery_unknown',available_at:new Date(Date.now()+900000).toISOString()});}catch{/* Keep sending: the next claim marks abandoned jobs uncertain. */}
  }
 }
 return summary;
}

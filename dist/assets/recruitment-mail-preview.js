import {applicationMailContent} from './application-mail-content.mjs';
import {applicationMessages} from './application-messages.js';
import {esc} from './organiser-utils.js';
export function reviewMailPreview(app,before,form,now=Date.now()){
 const e=form.elements,stage=e.stage.value,published=stage==='interview'&&e.interview_published.checked;
 const when=published&&e.interview.value?new Date(e.interview.value).toISOString():null;
 const message=e.applicant_message.value.trim()||applicationMessages[stage]||'';
 const instructions=published?e.interview_instructions.value.trim():'';
 const duration=Number(e.duration.value),oldStage=before.stage||'new';let kind=oldStage!==stage?stage:null;
 if(published&&when&&Date.parse(when)>now&&(!before.interview_published||oldStage!=='interview'||Date.parse(before.interview_at)!==Date.parse(when)||(before.interview_instructions||'')!==instructions||Number(before.duration_minutes)!==duration))kind=oldStage==='interview'&&before.interview_published?'interview_changed':'interview_invitation';
 else if(oldStage==='interview'&&before.interview_published&&stage==='interview'&&!published)kind='interview_cancelled';
 if(!kind&&message!==(before.applicant_message||'')&&message)kind='update';
 if(!kind)return null;
 const sameBooking=Date.parse(before.interview_at)===Date.parse(when)&&(before.interview_instructions||'')===instructions&&!!before.interview_published===published;
 const payload={id:app.id,name:app.full_name,email:app.email,stage,department:stage==='selected'?(form.querySelector('[data-placement]')?.value||app.details?.department):app.details?.department,message,interview_at:when,instructions,duration_minutes:duration,reply:sameBooking?before.interview_reply:''};
 return {kind,payload,...applicationMailContent({kind,payload})};
}
export function renderMailPreview(host,app,preview){
 host.innerHTML='<div class="email-recipient"><strong>Applicant email · '+esc(app.full_name)+'</strong><p>To: '+esc(app.email)+'</p><small>Application: '+esc(app.id)+'</small><p>Internal recruitment notifications go separately to Akshit only.</p></div>';
 if(!preview){host.insertAdjacentHTML('beforeend','<p>No applicant email is expected unless applicant-facing details change. Private notes are not emailed.</p>');return;}
 if(preview.payload?.email!==app.email||preview.payload?.id!==app.id||preview.payload?.name!==app.full_name){host.insertAdjacentHTML('beforeend','<p role="alert">Recipient does not match this application. Do not resend; ask the administrator to investigate.</p>');return;}
 host.insertAdjacentHTML('beforeend','<p><strong>Message type:</strong> '+esc(preview.kind.replaceAll('_',' '))+'</p><p><strong>Subject:</strong> '+esc(preview.subject)+'</p><details><summary>Read the full email</summary><pre>'+esc(preview.text)+'</pre></details>');
}
export function queuedMailPreview(app,mail){return {...mail,...applicationMailContent(mail)};}

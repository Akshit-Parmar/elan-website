-- Keep change attribution private to Akshit's verified administrator account.
begin;
create table if not exists elan_private.audit_identity_owner(user_id uuid primary key references auth.users(id) on delete cascade);
alter table elan_private.audit_identity_owner enable row level security;
revoke all on elan_private.audit_identity_owner from public,anon,authenticated;
insert into elan_private.audit_identity_owner(user_id)
select u.id from auth.users u join public.elan_staff s on s.user_id=u.id
where lower(u.email)='parmarakshit90@gmail.com' and s.role='admin' and u.email_confirmed_at is not null and u.deleted_at is null
on conflict do nothing;
do $$begin if (select count(*) from elan_private.audit_identity_owner)<>1 then raise exception 'Exactly one verified audit owner is required';end if;end$$;
create or replace function elan_private.can_view_change_actor(u uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from elan_private.audit_identity_owner o join auth.users a on a.id=o.user_id
 join public.elan_staff s on s.user_id=o.user_id where o.user_id=u and s.role='admin' and a.email_confirmed_at is not null and a.deleted_at is null)
$$;
revoke all on function elan_private.can_view_change_actor(uuid) from public,anon,authenticated;
create or replace function elan_private.work_notification_title(value text,viewer uuid) returns text
language sql stable security definer set search_path='' as $$
 select case when elan_private.can_view_change_actor(viewer) then value else split_part(value,' · Changed by:',1) end
$$;
revoke all on function elan_private.work_notification_title(text,uuid) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION elan_private.queue_work_mail(k text, t text, i uuid, title_in text, urgent boolean DEFAULT false)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 insert into elan_private.work_mail(recipient,event_key,topic,ref_id,title,essential,available_at)
 select u.id,k,t,i,left(elan_private.work_notification_title(title_in,u.id),250),urgent,case when not urgent and p.frequency='daily' then ((now() at time zone 'Asia/Kolkata')::date+case when (now() at time zone 'Asia/Kolkata')::time<time '09:00' then 0 else 1 end+time '09:00') at time zone 'Asia/Kolkata' else now() end from auth.users u left join elan_private.work_mail_preferences p on p.user_id=u.id where elan_private.work_mail_allowed(u.id,t,i) on conflict(recipient,event_key) do nothing;
end$function$;

CREATE OR REPLACE FUNCTION public.elan_claim_work_mail()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r record;daykey text:=((now() at time zone 'Asia/Kolkata')::date)::text;outbox jsonb;
begin
 update elan_private.work_mail set status='uncertain' where status='sending' and attempted_at<now()-interval '10 minutes';
 for r in select * from public.elan_oc_tasks where status<>'Done' and due_on<=(now() at time zone 'Asia/Kolkata')::date loop perform elan_private.queue_work_mail('task-reminder:'||r.id||':'||daykey,'task',r.id,'Task due: '||r.title);end loop;
 for r in select * from public.elan_work_handoffs where status not in ('closed','delivered') and due_on<=(now() at time zone 'Asia/Kolkata')::date loop perform elan_private.queue_work_mail('handoff-reminder:'||r.id||':'||daykey,'handoff',r.id,'Handoff due: '||r.title);end loop;
 for r in select * from public.elan_oc_requests where status='pending' and created_at<now()-interval '1 day' loop perform elan_private.queue_work_mail('review-reminder:'||r.id||':'||daykey,'review',r.id,'A department submission is waiting for a decision');end loop;
 for r in select * from public.elan_oc_recruitment where stage='interview' and interview_published and interview_at>now() and interview_at<=now()+interval '24 hours' loop perform elan_private.queue_work_mail('interview-reminder:'||r.enquiry_id||':'||r.interview_at||':'||case when r.interview_at<=now()+interval '1 hour' then '1h' else '24h' end,'interview',r.enquiry_id,'Interview reminder: '||to_char(r.interview_at at time zone 'Asia/Kolkata','DD Mon HH24:MI')||' IST',true);end loop;
 update elan_private.work_mail m set status='cancelled' where m.status in ('pending','failed') and ((m.event_key like 'task-reminder:%' and not exists(select 1 from public.elan_oc_tasks t where t.id=m.ref_id and t.status<>'Done')) or (m.event_key like 'handoff-reminder:%' and not exists(select 1 from public.elan_work_handoffs h where h.id=m.ref_id and h.status not in ('closed','delivered'))) or (m.event_key like 'review-reminder:%' and not exists(select 1 from public.elan_oc_requests req where req.id=m.ref_id and req.status='pending')));
 update elan_private.work_mail m set status='cancelled' where status in ('pending','failed') and not elan_private.work_event_current(m);
 with recipients as(select recipient from elan_private.work_mail where status in ('pending','failed') and attempts<5 and available_at<=now() group by recipient order by min(available_at) limit 3),picked as (select m.id from elan_private.work_mail m join recipients u on u.recipient=m.recipient where m.status in ('pending','failed') and m.attempts<5 and m.available_at<=now() order by m.available_at limit 300 for update of m skip locked),claimed as(update elan_private.work_mail m set status='sending',attempts=attempts+1,attempted_at=now() from picked where m.id=picked.id returning m.*)
 select coalesce(jsonb_agg(x),'[]') into outbox from(select c.recipient,u.email,elan_private.can_view_change_actor(c.recipient) as actor_details,case when exists(select 1 from public.elan_staff s where s.user_id=c.recipient and s.role='admin') then '/admin' else '/organisers' end as portal,jsonb_agg(jsonb_build_object('id',c.id,'title',elan_private.work_notification_title(c.title,c.recipient)) order by c.created_at) as events from claimed c join auth.users u on u.id=c.recipient group by c.recipient,u.email)x;
 return outbox;
end$function$;

CREATE OR REPLACE FUNCTION public.elan_work_desk()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a public.elan_oc_access;boss boolean:=elan_private.operations_leader(auth.uid());
begin
 if elan_private.login_portal() not in ('organiser','admin') then raise exception 'Workspace access required';end if;
 select * into a from public.elan_oc_access where user_id=auth.uid();
 return jsonb_build_object('frequency',coalesce((select frequency from elan_private.work_mail_preferences where user_id=auth.uid()),'instant'),
 'notifications',coalesce((select jsonb_agg(x) from (select id,elan_private.work_notification_title(title,auth.uid()) as title,created_at,status,topic from elan_private.work_mail where recipient=auth.uid() and elan_private.work_mail_allowed(auth.uid(),topic,ref_id) order by created_at desc limit 30)x),'[]'),
 'handoffs',coalesce((select jsonb_agg(h order by h.due_on) from public.elan_work_handoffs h where boss or a.department in (h.from_department,h.to_department)),'[]'),
 'revisions',coalesce((select jsonb_agg(jsonb_build_object('request_id',v.request_id,'note',v.note,'replacement_id',v.replacement_id,'payload',r.payload,'kind',r.kind,'proof',r.proof,'author',r.submitted_by)) from public.elan_work_revisions v join public.elan_oc_requests r on r.id=v.request_id where elan_private.work_mail_allowed(auth.uid(),'review',r.id)),'[]'),
 'interviews',coalesce((select jsonb_agg(jsonb_build_object('id',r.enquiry_id,'at',r.interview_at,'duration',r.duration_minutes)) from public.elan_oc_recruitment r where auth.uid()=any(r.interviewer_ids) and r.stage='interview' and r.interview_published and r.interview_at>now()),'[]'),
 'health',case when boss then jsonb_build_object('failed',(select count(*) from elan_private.work_mail where status='failed'),'uncertain',(select count(*) from elan_private.work_mail where status='uncertain'),'delayed',(select count(*) from elan_private.work_mail where status='pending' and available_at<now()-interval '30 minutes'),'issues',coalesce((select jsonb_agg(x) from(select id,elan_private.work_notification_title(title,auth.uid()) as title,status,created_at from elan_private.work_mail where status in ('failed','uncertain') order by created_at desc limit 20)x),'[]'),'oldest_pending',(select min(available_at) from elan_private.work_mail where status='pending')) else null end);
end$function$;

-- Sanitize queued, failed and stored notification copies for every other recipient.
-- Delivered email cannot be recalled; the administrator's audit copies remain intact.
update elan_private.work_mail set title=elan_private.work_notification_title(title,recipient)
where title like '% · Changed by:%' and not elan_private.can_view_change_actor(recipient);
commit;


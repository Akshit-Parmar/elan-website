begin;
-- Delegates retain their department membership; this adds operational authority only.
alter table public.elan_oc_reviewers drop constraint if exists elan_oc_reviewers_seat_check;
alter table public.elan_oc_reviewers add constraint elan_oc_reviewers_seat_check check(seat in ('director','assistant','delegate'));
alter table public.elan_oc_requests drop constraint if exists elan_oc_requests_revisit_owner_check;
alter table public.elan_oc_requests add constraint elan_oc_requests_revisit_owner_check check(revisit_owner in ('director','assistant','delegate'));
create table if not exists elan_private.oc_update_preferences(user_id uuid primary key references auth.users(id) on delete cascade,topics text[] not null default '{}');
create table if not exists elan_private.oc_updates(id uuid primary key default gen_random_uuid(),title text not null,body text not null,topic text not null,created_at timestamptz not null default now(),created_by uuid references auth.users(id),ack_required boolean not null default false,withdrawn boolean not null default false,automatic boolean not null default false);
create table if not exists elan_private.oc_update_receipts(update_id uuid references elan_private.oc_updates(id) on delete cascade,user_id uuid references auth.users(id) on delete cascade,read_at timestamptz,ack_at timestamptz,primary key(update_id,user_id));
create index if not exists oc_update_inbox on elan_private.oc_update_receipts(user_id,update_id);
create index if not exists oc_updates_recent on elan_private.oc_updates(created_at desc,id);
alter table elan_private.oc_update_preferences enable row level security;
alter table elan_private.oc_updates enable row level security;
alter table elan_private.oc_update_receipts enable row level security;
revoke all on elan_private.oc_update_preferences,elan_private.oc_updates,elan_private.oc_update_receipts from public,anon,authenticated;
create or replace function elan_private.oc_updates_admin() returns boolean language sql stable security definer set search_path='' as $$
select exists(select 1 from public.elan_staff s join auth.users u on u.id=s.user_id where s.user_id=auth.uid() and s.role='admin' and u.email_confirmed_at is not null and u.deleted_at is null)$$;
create or replace function elan_private.oc_updates_member(u uuid) returns boolean language sql stable security definer set search_path='' as $$
select exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null and a.deleted_at is null and (exists(select 1 from public.elan_oc_access x where x.user_id=u) or exists(select 1 from public.elan_oc_reviewers x where x.user_id=u)))$$;
create or replace function public.elan_oc_update_settings(p_user uuid,p_manage boolean,p_topics text[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if not elan_private.oc_updates_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 if p_manage is null or p_topics is null or not p_topics <@ array['applications','tasks','reviews','handoffs','briefings','finance','event']::text[] or array_position(p_topics,null) is not null then raise exception 'Invalid update preferences';end if;
 perform pg_advisory_xact_lock(hashtextextended('elan:appointments',0));
 if not elan_private.oc_updates_member(p_user) then raise exception 'Choose an active, verified OC member';end if;
 if p_manage then
  insert into public.elan_oc_reviewers(user_id,seat,label) select u.id,'delegate',u.email from auth.users u where u.id=p_user on conflict(user_id) do nothing;
 else delete from public.elan_oc_reviewers where user_id=p_user and seat='delegate';end if;
 -- Broader automatic summaries require authority to handle the corresponding records.
 if cardinality(p_topics)>0 and not exists(select 1 from public.elan_oc_reviewers where user_id=p_user) then raise exception 'Grant OC management access before enabling automatic work updates';end if;
 insert into elan_private.oc_update_preferences values(p_user,p_topics) on conflict(user_id) do update set topics=excluded.topics;
 insert into public.elan_audit(actor_id,action,target) values(auth.uid(),'oc:update-access',p_user::text);
end$$;
create or replace function public.elan_oc_update_send(p_id uuid,p_users uuid[],p_title text,p_body text,p_topic text,p_ack boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare oldrow elan_private.oc_updates; recipients uuid[];
begin
 if not elan_private.oc_updates_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 if p_id is null or p_ack is null or p_title is null or length(trim(p_title)) not between 1 and 160 or p_body is null or length(trim(p_body)) not between 1 and 5000 or p_topic is null or p_topic not in ('general','applications','tasks','reviews','handoffs','briefings','finance','event') or coalesce(cardinality(p_users),0) not between 1 and 1000 then raise exception 'Choose recipients and enter a title and message';end if;
 select array_agg(distinct u order by u) into recipients from unnest(p_users) u;
 if exists(select 1 from unnest(p_users) u where u is null or not elan_private.oc_updates_member(u)) then raise exception 'A recipient is no longer an active verified OC member. Refresh the list.';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
 select * into oldrow from elan_private.oc_updates where id=p_id;
 if found then
  if (oldrow.title,oldrow.body,oldrow.topic,oldrow.ack_required,oldrow.created_by) is distinct from (trim(p_title),trim(p_body),p_topic,p_ack,auth.uid()) or recipients is distinct from (select array_agg(user_id order by user_id) from elan_private.oc_update_receipts where update_id=p_id) then raise exception 'This request was already used for a different message';end if;return p_id;
 end if;
 insert into elan_private.oc_updates(id,title,body,topic,created_by,ack_required) values(p_id,trim(p_title),trim(p_body),p_topic,auth.uid(),p_ack);
 insert into elan_private.oc_update_receipts(update_id,user_id) select p_id,unnest(recipients);
 insert into public.elan_audit(actor_id,action,target) values(auth.uid(),'oc:send-update',p_id::text);return p_id;
end$$;
create or replace function public.elan_oc_updates(p_admin boolean default false,p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if p_admin is null or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'Invalid page';end if;
 if p_admin then
  if not elan_private.oc_updates_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 else if not elan_private.oc_updates_member(auth.uid()) then raise exception 'Active organiser access required' using errcode='42501';end if;end if;
 select jsonb_build_object('people',case when p_admin then (select coalesce(jsonb_agg(jsonb_build_object('id',u.id,'name',coalesce(nullif(m.name,''),u.email),'department',coalesce(a.department,'Leadership'),'seat',r.seat,'topics',coalesce(p.topics,'{}')) order by coalesce(m.name,u.email)),'[]') from auth.users u left join public.elan_oc_access a on a.user_id=u.id left join public.elan_oc_reviewers r on r.user_id=u.id left join public.elan_oc_members_2027 m on lower(m.email)=lower(u.email) left join elan_private.oc_update_preferences p on p.user_id=u.id where elan_private.oc_updates_member(u.id)) else '[]'::jsonb end,
 'rows',(select coalesce(jsonb_agg(q order by q.created_at desc,q.id),'[]') from (
 select n.id,n.title,n.body,n.topic,n.created_at,n.ack_required,n.automatic,n.withdrawn,
 (select read_at from elan_private.oc_update_receipts where update_id=n.id and user_id=auth.uid()) read_at,
 (select ack_at from elan_private.oc_update_receipts where update_id=n.id and user_id=auth.uid()) ack_at,
 case when p_admin then (select jsonb_agg(jsonb_build_object('user_id',x.user_id,'name',coalesce(nullif(m.name,''),u.email),'read_at',x.read_at,'ack_at',x.ack_at)) from elan_private.oc_update_receipts x join auth.users u on u.id=x.user_id left join public.elan_oc_members_2027 m on lower(m.email)=lower(u.email) where x.update_id=n.id) else null end recipients
 from elan_private.oc_updates n where p_admin or (not n.withdrawn and exists(select 1 from elan_private.oc_update_receipts x where x.update_id=n.id and x.user_id=auth.uid()) and (not n.automatic or exists(select 1 from public.elan_oc_reviewers where user_id=auth.uid()))) order by n.created_at desc,n.id limit 50 offset p_offset) q)) into result;return result;
end$$;
create or replace function public.elan_oc_update_mark(p_id uuid,p_ack boolean default false) returns void language plpgsql security definer set search_path='' as $$
begin
 if not elan_private.oc_updates_member(auth.uid()) then raise exception 'Active organiser access required' using errcode='42501';end if;
 update elan_private.oc_update_receipts r set read_at=coalesce(r.read_at,now()),ack_at=case when p_ack and n.ack_required then coalesce(r.ack_at,now()) else r.ack_at end from elan_private.oc_updates n where r.update_id=p_id and r.user_id=auth.uid() and n.id=r.update_id and not n.withdrawn and (not n.automatic or exists(select 1 from public.elan_oc_reviewers where user_id=auth.uid()));
 if not found then raise exception 'Update unavailable' using errcode='42501';end if;
end$$;
create or replace function public.elan_oc_update_withdraw(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not elan_private.oc_updates_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 update elan_private.oc_updates set withdrawn=true where id=p_id;
 insert into public.elan_audit(actor_id,action,target) values(auth.uid(),'oc:withdraw-update',p_id::text);
end$$;
create or replace function elan_private.oc_update_event() returns trigger language plpgsql security definer set search_path='' as $$
declare j jsonb:=to_jsonb(new);k text:=tg_argv[0];i uuid;name text;recipients uuid[];
begin
 if tg_op='UPDATE' and to_jsonb(old)=j then return new;end if;
 select array_agg(p.user_id) into recipients from elan_private.oc_update_preferences p where k=any(p.topics) and elan_private.oc_updates_member(p.user_id) and exists(select 1 from public.elan_oc_reviewers where user_id=p.user_id);
 if recipients is null then return new;end if;
 if tg_table_name='elan_enquiries' and not(coalesce(j->'details'->>'application_version','')='2' or coalesce(j->'details'->>'intent','')='2027 organising committee application') then return new;end if;
 name:=left(coalesce(nullif(j->>'title',''),nullif(j->>'full_name',''),nullif(j->>'stage',''),nullif(j->>'status',''),'Record'),140);
 insert into elan_private.oc_updates(title,body,topic,automatic) values(initcap(k)||' · '||case when tg_op='INSERT' then 'New update' else 'Updated' end,name||'. Open the relevant section of your organiser workspace to review the current details.',k,true) returning id into i;
 insert into elan_private.oc_update_receipts(update_id,user_id) select i,unnest(recipients);return new;
end$$;
create or replace function elan_private.oc_delegate_removed() returns trigger language plpgsql security definer set search_path='' as $$begin
 delete from public.elan_oc_reviewers where user_id=old.user_id and seat='delegate';
 delete from elan_private.oc_update_preferences where user_id=old.user_id;return old;
end$$;
drop trigger if exists oc_delegate_removed on public.elan_oc_access;
create trigger oc_delegate_removed after delete on public.elan_oc_access for each row execute function elan_private.oc_delegate_removed();
create or replace function elan_private.recruitment_manager() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null and u.deleted_at is null) and (exists(select 1 from public.elan_staff s where s.user_id=auth.uid() and s.role='admin') or exists(select 1 from public.elan_oc_reviewers r where r.user_id=auth.uid() and r.seat in ('director','assistant','delegate')))$$;
-- Preserve existing implementations, modifying only the reviewed role allow-list.
do $$declare src text;begin
 select pg_get_functiondef('elan_private.review_with_plan(uuid,text,text,date,text)'::regprocedure) into src;
 execute replace(src,$a$owner_seat not in ('director','assistant')$a$,$a$owner_seat not in ('director','assistant','delegate')$a$);
end$$;
-- Trigger installation is explicit; no applicant answers, contact details or actor identities are copied.
do $$declare t text;k text;begin
 for t,k in select * from (values ('elan_enquiries','applications'),('elan_oc_recruitment','applications'),('elan_oc_tasks','tasks'),('elan_oc_requests','reviews'),('elan_work_handoffs','handoffs'),('elan_oc_board','briefings'),('elan_oc_journal','finance'),('elan_announcements','event'),('elan_schedule','event')) x(t,k) loop
 if to_regclass('public.'||t) is not null then
 execute format('drop trigger if exists oc_targeted_update on public.%I',t);
 execute format('create trigger oc_targeted_update after insert or update on public.%I for each row execute function elan_private.oc_update_event(%L)',t,k);
 end if;end loop;
end$$;
revoke all on function elan_private.oc_updates_admin(),elan_private.oc_updates_member(uuid),elan_private.oc_update_event(),elan_private.oc_delegate_removed() from public,anon,authenticated;
revoke all on function public.elan_oc_update_settings(uuid,boolean,text[]),public.elan_oc_update_send(uuid,uuid[],text,text,text,boolean),public.elan_oc_updates(boolean,integer),public.elan_oc_update_mark(uuid,boolean),public.elan_oc_update_withdraw(uuid) from public,anon;
grant execute on function public.elan_oc_update_settings(uuid,boolean,text[]),public.elan_oc_update_send(uuid,uuid[],text,text,text,boolean),public.elan_oc_updates(boolean,integer),public.elan_oc_update_mark(uuid,boolean),public.elan_oc_update_withdraw(uuid) to authenticated;
commit;

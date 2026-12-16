-- Director and Co-directors share recruitment and review rights.
ALTER TABLE public.elan_oc_reviewers DROP CONSTRAINT elan_oc_reviewers_pkey;
ALTER TABLE public.elan_oc_reviewers ADD PRIMARY KEY(user_id);
CREATE UNIQUE INDEX elan_one_director ON public.elan_oc_reviewers(seat) WHERE seat='director';
-- Two independent leaders approve; adding leaders does not add required votes.
ALTER TABLE public.elan_oc_votes DROP CONSTRAINT elan_oc_votes_pkey;
ALTER TABLE public.elan_oc_votes ADD PRIMARY KEY(request_id,round,actor);


CREATE OR REPLACE FUNCTION elan_private.save_direct_member(p_id uuid, p_name text, p_email text, p_phone text, p_department text, p_role text, p_notes text, p_access text, p_expected integer)
 RETURNS elan_oc_members_2027
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.elan_oc_members_2027;old_email text;addr text:=lower(trim(p_email));target_user uuid;conflict_seat text;conflict_email text;
begin
 if not exists(select 1 from public.elan_staff where user_id=auth.uid() and role='admin') then raise exception 'Administrator access required';end if;
 if p_access is null or p_access not in ('record_only','cancel_pending','member','lead','director','assistant') then raise exception 'Invalid permission';end if;
 perform pg_advisory_xact_lock(hashtextextended('elan:appointments',0));
 if p_id is not null then
  select * into r from public.elan_oc_members_2027 where id=p_id for update;
  if not found or r.version is distinct from p_expected then raise exception 'Member changed. Reload before saving';end if;
  old_email:=r.email;
  update public.elan_oc_members_2027 set name=trim(p_name),email=addr,phone=trim(p_phone),department=trim(p_department),role=trim(p_role),notes=p_notes,version=version+1,updated_at=now() where id=p_id returning * into r;
 else
  insert into public.elan_oc_members_2027(name,email,phone,department,role,notes) values(trim(p_name),addr,trim(p_phone),trim(p_department),trim(p_role),p_notes) returning * into r;
 end if;
 if p_access='cancel_pending' or (old_email is not null and old_email<>addr) then delete from public.elan_oc_pending_access where member_id=r.id;end if;
 if p_access not in ('record_only','cancel_pending') then
  if p_access in ('director','assistant') then
   -- Labels are display text, not account identities. Resolve the saved user ID.
   select id into target_user from auth.users where lower(trim(email))=addr and deleted_at is null;
   select v.seat,u.email into conflict_seat,conflict_email from public.elan_oc_reviewers v join auth.users u on u.id=v.user_id
   where (p_access='director' and v.seat=p_access and v.user_id is distinct from target_user) or (v.seat<>p_access and v.user_id=target_user) limit 1;
   if found then raise exception 'Cannot appoint %: the % position is assigned to %. Check this assignment in Committee & access.',addr,case when conflict_seat='assistant' then 'Co-director' else 'Director' end,coalesce(conflict_email,'an account without an email');end if;
  end if;
  if p_access='director' and exists(select 1 from public.elan_oc_pending_access where access=p_access and member_id<>r.id) then raise exception 'This leadership position already has a pending appointment.';end if;
  insert into public.elan_oc_pending_access(member_id,email,department,access) values(r.id,addr,r.department,p_access) on conflict(member_id) do update set email=excluded.email,department=excluded.department,access=excluded.access,created_at=now();
  perform elan_private.activate_appointment(r.id);
 end if;
 insert into public.elan_audit(actor_id,action,target) values(auth.uid(),'save:direct_oc_member',r.id::text);
 return r;
end$function$
;

CREATE OR REPLACE FUNCTION elan_private.activate_appointment(p_member uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.elan_oc_pending_access;u auth.users;is_admin boolean;
begin
 perform pg_advisory_xact_lock(hashtextextended('elan:appointments',0));
 select * into p from public.elan_oc_pending_access where member_id=p_member for update;
 if not found then return false;end if;
 select * into u from auth.users where lower(email)=p.email and email_confirmed_at is not null and deleted_at is null;
 if not found then return false;end if;
 is_admin:=exists(select 1 from public.elan_staff where user_id=auth.uid() and role='admin');
 if auth.uid() is null or (not is_admin and auth.uid()<>u.id and not (p.access='member' and elan_private.recruitment_manager())) then raise exception 'Appointment unavailable';end if;
 if p.access in ('director','assistant') then
  if exists(select 1 from public.elan_oc_reviewers where (p.access='director' and seat=p.access and user_id<>u.id) or (seat<>p.access and user_id=u.id)) then raise exception 'Leadership position is already assigned. Ask the administrator to review it.';end if;
  insert into public.elan_oc_reviewers(seat,user_id,label) values(p.access,u.id,u.email) on conflict(user_id) do update set label=excluded.label;
 else
  if not is_admin and exists(select 1 from public.elan_oc_access where user_id=u.id and (role<>p.access or department<>p.department)) then raise exception 'Your access was changed after this appointment. Ask the administrator to review it.';end if;
  insert into public.elan_oc_access(user_id,label,department,role) values(u.id,u.email,p.department,p.access) on conflict(user_id) do update set department=excluded.department,role=excluded.role,label=excluded.label;
 end if;
 delete from public.elan_oc_pending_access where member_id=p.member_id;
 insert into public.elan_audit(actor_id,action,target) values(auth.uid(),'activate:oc_appointment',p.member_id::text);
 return true;
end$function$
;

CREATE OR REPLACE FUNCTION elan_private.review_seat(s text, email_in text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u auth.users;
begin
 if not exists(select 1 from public.elan_staff where user_id=auth.uid() and role='admin') then raise exception 'Administrator required';end if;
 if s not in ('director','assistant') then raise exception 'Invalid leadership position';end if;
 perform pg_advisory_xact_lock(hashtextextended('elan:appointments',0));
 if s='assistant' and trim(email_in)='' then raise exception 'Choose the individual Co-director to remove';end if;
 if email_in='' then delete from public.elan_oc_pending_access where access=s;delete from public.elan_oc_reviewers where seat=s;return;end if;
 if s='director' and exists(select 1 from public.elan_oc_pending_access where access=s and email<>lower(trim(email_in))) then raise exception 'This position has a pending appointment. Cancel it in 2027 OC members first.';end if;
 select * into strict u from auth.users where lower(email)=lower(trim(email_in)) and email_confirmed_at is not null and deleted_at is null;
 if exists(select 1 from public.elan_oc_reviewers where user_id=u.id and seat<>s) then raise exception 'This person already has another leadership role';end if;
 if s='director' then delete from public.elan_oc_reviewers where seat='director';end if;
 insert into public.elan_oc_reviewers(seat,user_id,label) values(s,u.id,u.email) on conflict(user_id) do update set label=excluded.label;
 delete from public.elan_oc_pending_access where access=s and email=lower(trim(email_in));
end$function$
;

CREATE OR REPLACE FUNCTION public.elan_remove_co_director(p_user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
begin
 if not exists(select 1 from public.elan_staff where user_id=auth.uid() and role='admin') then raise exception 'Administrator required';end if;
 perform pg_advisory_xact_lock(hashtextextended('elan:appointments',0));
 delete from public.elan_oc_pending_access p using auth.users u where u.id=p_user and lower(u.email)=p.email and p.access='assistant';
 delete from public.elan_oc_reviewers where user_id=p_user and seat='assistant';
 insert into public.elan_audit(actor_id,action,target) values(auth.uid(),'remove:co_director',p_user::text);
end $$;
REVOKE ALL ON FUNCTION public.elan_remove_co_director(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.elan_remove_co_director(uuid) TO authenticated;


CREATE OR REPLACE FUNCTION elan_private.save_recruitment(p_id uuid, p_stage text, p_notes text, p_interview timestamp with time zone, p_details text, p_expected integer)
 RETURNS elan_oc_recruitment
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.elan_oc_recruitment;
begin
 if not elan_private.recruitment_manager() then raise exception 'Recruitment access required';end if;
 if not exists(select 1 from public.elan_enquiries where id=p_id and (details->>'intent'='2027 organising committee application' or details->>'application_version'='2')) then raise exception 'OC application not found';end if;
 perform pg_advisory_xact_lock(hashtextextended('recruitment:'||p_id,0));
 if p_expected is null or coalesce((select version from public.elan_oc_recruitment where enquiry_id=p_id),0)<>p_expected then raise exception 'This application was updated. Reload before saving.';end if;
 insert into public.elan_oc_recruitment(enquiry_id,stage,notes,interview_at,interview_details) values(p_id,p_stage,p_notes,p_interview,p_details)
 on conflict(enquiry_id) do update set stage=excluded.stage,notes=excluded.notes,interview_at=excluded.interview_at,interview_details=excluded.interview_details,version=elan_oc_recruitment.version+1,updated_at=now() returning * into r;
 insert into public.elan_oc_recruitment_history(enquiry_id,stage,notes,interview_at,interview_details,actor) values(p_id,r.stage,r.notes,r.interview_at,r.interview_details,auth.uid());
 return r;
end $function$;

CREATE OR REPLACE FUNCTION elan_private.select_applicant(p_id uuid, p_department text, p_notes text, p_expected integer, p_message text)
 RETURNS elan_oc_recruitment
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare e public.elan_enquiries;m public.elan_oc_members_2027;r public.elan_oc_recruitment;
begin
 if not elan_private.recruitment_manager() then raise exception 'Recruitment access required';end if;
 perform pg_advisory_xact_lock(hashtextextended('elan:appointments',0));
 if not exists(select 1 from public.elan_oc_modules where department=p_department) then raise exception 'Choose an organising department';end if;
 select * into strict e from public.elan_enquiries where id=p_id and (details->>'application_version'='2' or details->>'intent'='2027 organising committee application');
 r:=elan_private.save_application_review(p_id,'selected',p_notes,null,'',p_expected,p_message,false,'');
 perform pg_advisory_xact_lock(hashtextextended('elan:appointments',0));
 select * into m from public.elan_oc_members_2027 where email=lower(trim(e.email));
 if exists(select 1 from public.elan_oc_pending_access where email=lower(trim(e.email)) and (department<>p_department or access<>'member')) or exists(select 1 from public.elan_oc_reviewers v join auth.users u on u.id=v.user_id where lower(u.email)=lower(trim(e.email))) or exists(select 1 from public.elan_oc_access a join auth.users u on u.id=a.user_id where lower(u.email)=lower(trim(e.email)) and (a.department<>p_department or a.role<>'member')) then raise exception 'An existing assignment differs. Review it in Committee & access before selecting this applicant.';end if;
 insert into public.elan_oc_members_2027(name,email,phone,department,role,notes)
 values(e.full_name,lower(trim(e.email)),coalesce(e.details->>'phone',''),p_department,coalesce(nullif(m.role,''),'Committee member'),coalesce(m.notes,''))
 on conflict(email) do update set name=excluded.name,phone=excluded.phone,department=excluded.department,version=elan_oc_members_2027.version+1,updated_at=now() returning * into m;
 insert into public.elan_oc_pending_access(member_id,email,department,access) values(m.id,m.email,p_department,'member')
 on conflict(member_id) do update set email=excluded.email,department=excluded.department,access='member',created_at=now();
 perform elan_private.activate_appointment(m.id);
 insert into public.elan_audit(actor_id,action,target) values(auth.uid(),'select:oc_applicant',p_id::text);
 return r;
end$function$
;
CREATE OR REPLACE FUNCTION elan_private.accounts(p_search text, p_offset integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if not exists(select 1 from public.elan_staff where user_id=auth.uid() and role='admin') then raise exception 'Administrator access required';end if;
 if p_offset<0 or p_offset>1000000 or length(p_search)>150 then raise exception 'Invalid search';end if;
 with candidates as (
 select u.id,u.email,u.email_confirmed_at,u.created_at,u.last_sign_in_at,
 coalesce(nullif(m.name,''),nullif(p.full_name,'')) as full_name,s.role,
 case when r.seat is not null then 'Leadership' else coalesce(a.department,q.department,m.department) end as department,
 case when s.role='admin' then 'Admin'
 when r.seat='assistant' then 'OC · Co-director' when r.seat='director' then 'OC · Director'
 when q.access in ('director','assistant') then 'OC · '||case q.access when 'director' then 'Director' else 'Co-director' end||' (pending)'
 when a.user_id is not null or q.member_id is not null or s.role='organiser' or m.id is not null then 'OC · '||coalesce(nullif(m.role,''),case when coalesce(a.role,q.access)='lead' then 'Department head' else 'Committee member' end)||case when q.member_id is not null then ' (pending)' when a.user_id is null and s.role is null then ' (record only)' else '' end
 when exists(select 1 from public.elan_enquiries e where lower(e.email)=lower(u.email) and (e.details->>'application_version'='2' or e.details->>'intent'='2027 organising committee application') and (e.created_at<=u.created_at or exists(select 1 from elan_private.applicant_logins al where al.user_id=u.id))) then 'OC applicant'
 else 'Participant' end as display_label
 from auth.users u left join public.elan_profiles p on p.user_id=u.id left join public.elan_staff s on s.user_id=u.id left join public.elan_oc_access a on a.user_id=u.id left join public.elan_oc_reviewers r on r.user_id=u.id left join public.elan_oc_members_2027 m on m.email=lower(u.email) left join public.elan_oc_pending_access q on q.email=lower(u.email) where u.deleted_at is null
 ),filtered as(select * from candidates where position(lower(p_search) in lower(concat_ws(' ',email,full_name,department,display_label)))>0)
 select jsonb_build_object('total',(select count(*) from filtered),'rows',coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc,x.id) from (select * from filtered order by created_at desc,id limit 30 offset p_offset)x),'[]'::jsonb)) into result;
 return result;
end$function$
;


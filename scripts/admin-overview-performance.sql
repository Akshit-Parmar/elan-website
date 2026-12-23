-- Bounded admin reads; no public table grants and no change to write policies.
create or replace function elan_private.admin_overview(p_offset integer default 0, p_search text default '', p_status text default '', p_kind text default '', p_summary boolean default true)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb; summary jsonb;
begin
 if auth.uid() is null or elan_private.login_portal() <> 'admin' then raise exception 'Administrator access required' using errcode='42501'; end if;
 if p_offset < 0 or p_offset > 1000000 or length(p_search)>200 or p_status not in ('','new','in_progress','resolved') or p_kind not in ('','application','matching','interest','school','volunteer','contact') then raise exception 'Invalid enquiry filter'; end if;
 with classified as (
  select e.*,case when details->>'application_version'='2' or details->>'intent'='2027 organising committee application' then 'application' when details->>'intent'='2027 cabinet matching' then 'matching' when details->>'intent'='next-edition' then 'interest' else kind end as enquiry_type from public.elan_enquiries e
 ), filtered as (
  select * from classified where (p_status='' or status=p_status) and (p_kind='' or enquiry_type=p_kind)
  and (p_search='' or position(lower(p_search) in lower(full_name||' '||email||' '||details::text))>0)
 ), page as (select * from filtered order by created_at desc,id limit 20 offset p_offset)
 select jsonb_build_object('rows',coalesce((select jsonb_agg(to_jsonb(page) order by created_at desc,id) from page),'[]'::jsonb),'total',(select count(*) from filtered)) into result;
 if p_summary then
  select jsonb_build_object(
   'total',(select count(*) from public.elan_enquiries),
   'new',(select count(*) from public.elan_enquiries where status='new'),
   'applications',coalesce((select jsonb_agg(jsonb_build_object('id',id,'details',jsonb_build_object('application_version','2'))) from public.elan_enquiries where details->>'application_version'='2' or details->>'intent'='2027 organising committee application'),'[]'::jsonb),
   'matching',(select count(*) from public.elan_enquiries where details->>'intent'='2027 cabinet matching'),
   'drafts',coalesce((select jsonb_agg(jsonb_build_object('page',page,'change_count',jsonb_array_length(changes),'updated_at',updated_at)) from public.elan_page_drafts where jsonb_array_length(changes)>0),'[]'::jsonb),
   'revisions',coalesce((select jsonb_agg(r) from (select page,created_at from public.elan_page_revisions order by created_at desc limit 8) r),'[]'::jsonb),
   'audit',coalesce((select jsonb_agg(r) from (select action,created_at from public.elan_audit order by created_at desc limit 8) r),'[]'::jsonb),
   'counts',jsonb_build_array(
    (select count(*) from public.elan_guests where not published),
    (select count(*) from public.elan_media where not published and coalesce(credit,'') !~ '^site-(slot|image):'),
    (select count(*) from public.elan_stories where not published),
    (select count(*) from public.elan_announcements where not published),
    (select count(*) from public.elan_schedule where not published))
  ) into summary;
  result:=result||jsonb_build_object('summary',summary);
 end if;
 return result;
end $$;
revoke all on function elan_private.admin_overview(integer,text,text,text,boolean) from public,anon;
grant execute on function elan_private.admin_overview(integer,text,text,text,boolean) to authenticated;
create or replace function public.elan_admin_overview(p_offset integer default 0, p_search text default '', p_status text default '', p_kind text default '', p_summary boolean default true)
returns jsonb language sql stable security invoker set search_path = '' as $$ select elan_private.admin_overview(p_offset,p_search,p_status,p_kind,p_summary) $$;
revoke all on function public.elan_admin_overview(integer,text,text,text,boolean) from public,anon;
grant execute on function public.elan_admin_overview(integer,text,text,text,boolean) to authenticated;

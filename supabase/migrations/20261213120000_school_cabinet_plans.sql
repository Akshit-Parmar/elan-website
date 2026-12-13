-- Private planning only. Does not grant game access or change official allocations.
create table public.elan_school_cabinet_plans (
 registration_id uuid primary key references public.elan_registrations(id) on delete cascade,
 assignments jsonb not null default '[]'::jsonb,
 revision integer not null default 0,
 updated_at timestamptz not null default now()
);
alter table public.elan_school_cabinet_plans enable row level security;
revoke all on public.elan_school_cabinet_plans from public,anon,authenticated;
create or replace function public.elan_school_plan(p_registration uuid,p_assignments jsonb default null,p_revision integer default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare reg public.elan_registrations; plan public.elan_school_cabinet_plans; item jsonb; begin
 if auth.uid() is null then raise exception 'Sign in to open your delegation.'; end if;
 select * into reg from public.elan_registrations where id=p_registration and owner_id=auth.uid() and kind='school' for update;
 if not found then raise exception 'School registration unavailable.'; end if;
 if p_assignments is not null then
  if reg.status='cancelled' then raise exception 'Cancelled registrations cannot be changed.'; end if;
  if jsonb_typeof(p_assignments)<>'array' or octet_length(p_assignments::text)>100000 then raise exception 'Invalid cabinet draft.'; end if;
  if jsonb_array_length(p_assignments)>500 then raise exception 'Too many draft assignments.'; end if;
  for item in select value from jsonb_array_elements(p_assignments) loop
   if jsonb_typeof(item)<>'object' or not (item ?& array['attendee','team','seat']) or coalesce(item->>'team','') !~ '^[1-9][0-9]{0,2}$' or coalesce(item->>'seat','') not in ('head','finance','foreign','science','media') then raise exception 'Choose a valid team number and seat.'; end if;
   if not exists(select 1 from public.elan_attendees where id::text=item->>'attendee' and registration_id=p_registration) then raise exception 'Delegate does not belong to this registration.'; end if;
  end loop;
  if exists(select 1 from jsonb_array_elements(p_assignments) x group by x->>'attendee' having count(*)>1) or exists(select 1 from jsonb_array_elements(p_assignments) x group by x->>'team',x->>'seat' having count(*)>1) then raise exception 'A delegate or cabinet seat cannot be assigned twice.'; end if;
  select * into plan from public.elan_school_cabinet_plans where registration_id=p_registration;
  if p_revision is distinct from coalesce(plan.revision,0) then raise exception 'This draft changed in another tab. Reload before saving.'; end if;
  insert into public.elan_school_cabinet_plans(registration_id,assignments,revision) values(p_registration,p_assignments,1)
  on conflict(registration_id) do update set assignments=excluded.assignments,revision=elan_school_cabinet_plans.revision+1,updated_at=now();
 end if;
 select * into plan from public.elan_school_cabinet_plans where registration_id=p_registration;
 return jsonb_build_object('assignments',coalesce(plan.assignments,'[]'::jsonb),'revision',coalesce(plan.revision,0),'updated_at',plan.updated_at);
end $$;
revoke all on function public.elan_school_plan(uuid,jsonb,integer) from public,anon;
grant execute on function public.elan_school_plan(uuid,jsonb,integer) to authenticated;

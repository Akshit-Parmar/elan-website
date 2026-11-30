-- Department recruitment availability. Existing applications and appointments are unchanged.
begin;
create table if not exists elan_private.recruitment_departments(
 department text primary key, is_open boolean not null default true,
 version integer not null default 0, updated_at timestamptz not null default now(),
 updated_by uuid references auth.users(id) on delete set null
);
revoke all on elan_private.recruitment_departments from public,anon,authenticated;
alter table elan_private.recruitment_departments enable row level security;
insert into elan_private.recruitment_departments(department) values
 ('HR (Human Resource)'),('Finance'),('Social Media'),('Design'),('Sponsorship'),('Outreach'),('Documentation'),('Campus Ambassadors'),('Logistics'),('Crisis Command') on conflict do nothing;
create table if not exists elan_private.recruitment_department_history(
 id bigint generated always as identity primary key, department text not null,
 is_open boolean not null, actor_id uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
revoke all on elan_private.recruitment_department_history from public,anon,authenticated;
alter table elan_private.recruitment_department_history enable row level security;
create or replace function public.elan_recruitment_departments()
returns table(department text,is_open boolean,version integer) language sql stable security definer set search_path='' as $$
 select d.department,d.is_open,d.version from elan_private.recruitment_departments d order by d.department
$$;
revoke all on function public.elan_recruitment_departments() from public;
grant execute on function public.elan_recruitment_departments() to anon,authenticated,service_role;
create or replace function public.elan_set_recruitment_department(p_department text,p_open boolean,p_expected integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.elan_staff s join auth.users u on u.id=s.user_id where s.user_id=auth.uid() and s.role='admin' and u.email_confirmed_at is not null and u.deleted_at is null) then raise exception 'Administrator required' using errcode='42501';end if;
 if p_open is null or p_expected is null then raise exception 'Choose a recruitment status';end if;
 update elan_private.recruitment_departments set is_open=p_open,version=version+1,updated_at=now(),updated_by=auth.uid() where department=p_department and version=p_expected;
 if not found then raise exception 'Settings changed. Refresh the department list and try again.';end if;
 insert into elan_private.recruitment_department_history(department,is_open,actor_id) values(p_department,p_open,auth.uid());
end$$;
revoke all on function public.elan_set_recruitment_department(text,boolean,integer) from public,anon;
grant execute on function public.elan_set_recruitment_department(text,boolean,integer) to authenticated;
create or replace function elan_private.check_recruitment_department() returns trigger language plpgsql security definer set search_path='' as $$
declare choice text; available boolean;
begin
 if new.details->>'application_version'='2' or new.details->>'intent'='2027 organising committee application' then
 -- Let an idempotent retry reach the existing duplicate-id handling.
 if exists(select 1 from public.elan_enquiries where id=new.id) then return new;end if;
 foreach choice in array array[coalesce(new.details->>'department',''),coalesce(new.details->>'second_department','')] loop
  if choice='' then continue;end if;
  select is_open into available from elan_private.recruitment_departments where department=choice for share;
  if not found then raise exception 'RECRUITMENT_DEPARTMENT: Please choose a department from the application form.';end if;
  if not available then raise exception 'RECRUITMENT_DEPARTMENT: Applications for % are closed. Please choose an open department.',choice;end if;
 end loop;
 if coalesce(new.details->>'department','')='' then raise exception 'RECRUITMENT_DEPARTMENT: Please choose a department.';end if;
 end if;
 return new;
end$$;
revoke all on function elan_private.check_recruitment_department() from public,anon,authenticated;
drop trigger if exists elan_recruitment_department_check on public.elan_enquiries;
create trigger elan_recruitment_department_check before insert on public.elan_enquiries for each row execute function elan_private.check_recruitment_department();
commit;

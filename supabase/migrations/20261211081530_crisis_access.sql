begin;
create table public.elan_crisis_event(id boolean primary key default true check(id),edition_slug text references public.elan_editions(slug),room text,opened boolean not null default false);
insert into public.elan_crisis_event(id) values(true);
create table public.elan_crisis_managers(user_id uuid primary key references auth.users(id) on delete cascade,label text not null check(label in ('director','co_director','department','manager')));
create table public.elan_crisis_assignments(user_id uuid references auth.users(id) on delete cascade,edition_slug text references public.elan_editions(slug),registration_id uuid not null references public.elan_registrations(id),attendee_id uuid not null references public.elan_attendees(id),seat text not null check(seat in ('head','finance','foreign','science','media')),unique(edition_slug,country,seat),unique(edition_slug,attendee_id),primary key(user_id,edition_slug),country text not null check(country in ('IN','US','GB','JP','CN','AE','SA','BR','ZA','AU')));
create index elan_crisis_assignments_registration_idx on public.elan_crisis_assignments(registration_id);
create index elan_crisis_assignments_attendee_idx on public.elan_crisis_assignments(attendee_id);
alter table public.elan_crisis_event enable row level security;
alter table public.elan_crisis_managers enable row level security;
alter table public.elan_crisis_assignments enable row level security;
revoke all on public.elan_crisis_event,public.elan_crisis_managers,public.elan_crisis_assignments from anon,authenticated;
create function public.elan_crisis_control(p_action text,p_data jsonb default '{}') returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); adm boolean; mgr boolean; ev public.elan_crisis_event; target uuid; result jsonb;
begin
 if u is null then raise exception 'Sign in required';end if;
 select exists(select 1 from elan_staff where user_id=u and role='admin') into adm;
 mgr:=adm or exists(select 1 from elan_crisis_managers where user_id=u and label in ('director','co_director','manager'));
 select * into ev from elan_crisis_event where id=true;
 if p_action='access' then
  return jsonb_build_object('uid',u,'admin',adm,'manager',mgr,'observer',exists(select 1 from elan_crisis_managers where user_id=u and label='department'),'room',ev.room,'edition',ev.edition_slug,'opened',ev.opened,'seat',(select seat from elan_crisis_assignments where user_id=u and edition_slug=ev.edition_slug),'country',(select country from elan_crisis_assignments where user_id=u and edition_slug=ev.edition_slug),'humans',(select coalesce(jsonb_agg(distinct country),'[]') from elan_crisis_assignments where edition_slug=ev.edition_slug),'paid',exists(select 1 from elan_registrations r join elan_payments p on p.registration_id=r.id join elan_crisis_assignments a on a.registration_id=r.id and a.user_id=u and a.edition_slug=r.edition_slug where r.edition_slug=ev.edition_slug and r.status='confirmed' and r.amount_paise>0 and p.status='captured' and p.amount_paise=r.amount_paise and p.currency='INR'));
 end if;
 if not mgr then raise exception 'Crisis Command management access required';end if;
 if p_action='list' then
  return jsonb_build_object('event',to_jsonb(ev),'managers',(select coalesce(jsonb_agg(to_jsonb(m)),'[]') from elan_crisis_managers m),'assignments',(select coalesce(jsonb_agg(to_jsonb(a)),'[]') from elan_crisis_assignments a where a.edition_slug=ev.edition_slug),'registrations',(select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'attendees',(select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'name',t.full_name)),'[]') from elan_attendees t where t.registration_id=r.id),'user_id',r.owner_id,'name',r.coordinator_name,'status',r.status,'edition',r.edition_slug)),'[]') from elan_registrations r where r.edition_slug=ev.edition_slug));
 elsif p_action='event' then
  if length(coalesce(p_data->>'room',''))<>8 or (p_data->>'room')!~'^[A-Z0-9]{8}$' then raise exception 'Use the eight-character game room ID';end if;
  update elan_crisis_event set edition_slug=p_data->>'edition',room=p_data->>'room',opened=(p_data->>'opened')::boolean where id=true;
 elsif p_action='assign' then
  -- Resolve a verified identity on the server; never trust a caller-provided user ID.
  select id into target from auth.users where lower(email)=lower(trim(p_data->>'email')) and email_confirmed_at is not null;
  if target is null then raise exception 'The delegate must first create and verify their Élan account';end if;
  -- Lock the registration so concurrent assignments cannot bypass its seat limit.
  perform 1 from elan_registrations where id=(p_data->>'registration_id')::uuid and edition_slug=ev.edition_slug for update;
  if not found then raise exception 'Registration not found for this edition';end if;
  if coalesce(p_data->>'country','')='' then delete from elan_crisis_assignments where user_id=target and edition_slug=ev.edition_slug;
  else
   if not exists(select 1 from elan_attendees where id=(p_data->>'attendee_id')::uuid and registration_id=(p_data->>'registration_id')::uuid) then raise exception 'Attendee does not belong to this registration';end if;
   if (select count(*) from elan_crisis_assignments where registration_id=(p_data->>'registration_id')::uuid and user_id<>target)>=(select participant_count from elan_registrations where id=(p_data->>'registration_id')::uuid) then raise exception 'All registered places have been assigned';end if;
   insert into elan_crisis_assignments(user_id,edition_slug,country,registration_id,attendee_id,seat) values(target,ev.edition_slug,p_data->>'country',(p_data->>'registration_id')::uuid,(p_data->>'attendee_id')::uuid,p_data->>'seat') on conflict(user_id,edition_slug) do update set country=excluded.country,registration_id=excluded.registration_id,attendee_id=excluded.attendee_id,seat=excluded.seat;
  end if;
 elsif p_action='grant' then
  if not adm then raise exception 'Only the site administrator can grant management access';end if;
  target:=(p_data->>'user_id')::uuid;
  if coalesce(p_data->>'label','')='' then delete from elan_crisis_managers where user_id=target;
  else insert into elan_crisis_managers(user_id,label) values(target,p_data->>'label') on conflict(user_id) do update set label=excluded.label;end if;
 else raise exception 'Unknown action';end if;
 insert into elan_audit(actor_id,action,target) values(u,'crisis:'||p_action,p_data::text);
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.elan_crisis_control(text,jsonb) from public,anon;
grant execute on function public.elan_crisis_control(text,jsonb) to authenticated;
commit;

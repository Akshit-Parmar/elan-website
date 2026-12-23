-- Authenticated access in one database round trip. Test grants never change the live event.
create table if not exists elan_private.game_rehearsal_members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 cohort text not null,
 room text check(room is null or room ~ '^[A-Z0-9]{8}$'),
 country text not null check(country ~ '^[A-Z]{2}$'),
 seat text not null check(seat in ('head','finance','foreign','science','media')),
 manager boolean not null default false,
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
alter table elan_private.game_rehearsal_members enable row level security;
revoke all on elan_private.game_rehearsal_members from public,anon,authenticated;
create or replace function elan_private.game_access() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); r elan_private.game_rehearsal_members; sid text:=auth.jwt()->>'session_id';
begin
 if u is null or not exists(select 1 from auth.users where id=u and deleted_at is null and email_confirmed_at is not null and (banned_until is null or banned_until<now())) then raise exception 'Verified sign-in required'; end if;
 if sid is null or not exists(select 1 from auth.sessions where id=nullif(sid,'')::uuid and user_id=u and (not_after is null or not_after>now())) then raise exception 'Session expired'; end if;
 select * into r from elan_private.game_rehearsal_members where user_id=u;
 if found then
  if r.expires_at<=now() then raise exception 'Rehearsal access expired'; end if;
  return jsonb_build_object('uid',u,'admin',false,'manager',r.manager,'observer',false,'room',r.room,'country',r.country,'seat',r.seat,'paid',true,'opened',true,'rehearsal',true,'humans',(select coalesce(jsonb_agg(distinct country),'[]'::jsonb) from elan_private.game_rehearsal_members where cohort=r.cohort and not manager and expires_at>now()));
 end if;
 return public.elan_crisis_control('access','{}'::jsonb);
end $$;
create or replace function public.elan_game_access() returns jsonb language sql stable security invoker set search_path='' as $$select elan_private.game_access()$$;
revoke all on function elan_private.game_access(),public.elan_game_access() from public,anon;
grant execute on function elan_private.game_access(),public.elan_game_access() to authenticated;

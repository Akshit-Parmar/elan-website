-- Retire obsolete alerts without sending mail or altering applications/Calendar events.
begin;
create or replace function elan_private.retire_obsolete_recruitment_alerts()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.stage<>'interview' then
  update elan_private.calendar_bookings set status='inactive',note='Application left Interview; previous issue: '||coalesce(note,'None'),updated_at=now()
   where enquiry_id=new.enquiry_id and status='attention';
  update public.elan_application_mail set status='cancelled',error_code='superseded_delivery_unknown'
   where enquiry_id=new.enquiry_id and status='uncertain' and kind in ('interview','interview_invitation','interview_changed','interview_reminder','interview_start_reminder');
 end if;
 return new;
end$$;
revoke all on function elan_private.retire_obsolete_recruitment_alerts() from public,anon,authenticated;
drop trigger if exists retire_obsolete_recruitment_alerts on public.elan_oc_recruitment;
create trigger retire_obsolete_recruitment_alerts after update of stage on public.elan_oc_recruitment
for each row when (old.stage is distinct from new.stage) execute function elan_private.retire_obsolete_recruitment_alerts();
update elan_private.calendar_bookings b set status='inactive',note='Application left Interview; previous issue: '||coalesce(b.note,'None'),updated_at=now()
from public.elan_oc_recruitment r where r.enquiry_id=b.enquiry_id and r.stage<>'interview' and b.status='attention';
update public.elan_application_mail m set status='cancelled',error_code='superseded_delivery_unknown'
from public.elan_oc_recruitment r where r.enquiry_id=m.enquiry_id and r.stage<>'interview' and m.status='uncertain'
and m.kind in ('interview','interview_invitation','interview_changed','interview_reminder','interview_start_reminder');
commit;

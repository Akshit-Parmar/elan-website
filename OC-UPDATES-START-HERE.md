# OC updates and delegation — 31 December 2026

Upload the contents of this complete package to the existing repository and push as usual. The Supabase schema and API permission change have already been applied to the Elan project.

After the website deployment, open Admin → OC updates & delegation.

1. Send an update: search names/departments, select recipients, enter the title and message, optionally require acknowledgement, then review and send.
2. Delegate work: open a member under “Who can handle OC work?”, enable management access, select future automatic update categories, and save.
3. Members refresh their organiser workspace. “Updates for me” contains their messages; delegated managers also get the cross-department operational tools and full OC recruitment workflow.
4. Sent updates show read and acknowledgement status. Withdraw removes an update from recipients’ inboxes while preserving the admin record.
5. To remove delegated authority, uncheck management access and save. Ordinary department membership remains. Removing their department access also removes delegation.

Delegation covers OC recruitment, applicant selection, interviews, tasks, briefings, handoffs, department review decisions and approved finance visibility. It does not grant website/content administration, game administration, account management or private audit access. Department submissions still require two independent reviewers.

New targeted updates are portal messages, not email. Existing email workflows retain their existing rules. Automatic portal categories are applications/interviews, tasks, reviews, handoffs, briefings, finance and event announcements/programme. No historical updates are backfilled. Manual messages can cover any topic.

No real members have been granted new powers and no live messages were sent while testing. Choose the members yourself in the new admin section. Existing Director/Co-director roles remain separately controlled in Committee & access.

Validation: full website release checks passed; dedicated database and UI tests passed. Live Supabase transaction verified grants, revocation, selected-recipient delivery, retry deduplication and acknowledgement, then rolled everything back. The new frontend is ready to deploy; a live browser check of that frontend requires your push.

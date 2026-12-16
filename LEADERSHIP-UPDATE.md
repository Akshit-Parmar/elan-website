# Director and Co-director permissions — 15 December 2026

The Supabase update has already been applied to elan-v2. Do not rerun the migration manually on that project.

Copy this complete package into your website repository, commit, and push using your normal Cloudflare deployment workflow. No game Worker changes are needed for this update.

## Use
- Admin → Committee & access → Director & Co-directors: add a Co-director by verified account email. Adding another does not replace existing Co-directors. Remove access individually.
- Admin → 2027 OC members: direct appointments also support multiple pending Co-directors who have not verified their accounts yet.
- Organiser portal → OC applications: Director and Co-directors can select an applicant and choose their approved department. Member access and the normal applicant email queue are handled together.
- Department submissions still need two independent leadership decisions. Any two Directors/Co-directors can review; the same person cannot vote twice in one round.
- Leadership does not grant admin account management or Akshit-only audit/tutorial-response access.

## Validation
Full offline release checks passed. New PostgreSQL tests cover multiple leaders, equal selection rights, pending appointments, stale updates, individual removal, duplicate votes and privilege boundaries. An authenticated live Supabase test confirmed Co-director selection and department member access in a rolled-back transaction. No real applicant changes or test emails were sent.

After Cloudflare finishes deploying, refresh the organiser portal. Select the approved department before saving a selection. Website UI changes are not live until your push deploys.

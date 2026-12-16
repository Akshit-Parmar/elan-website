# Four participation additions

This is a complete source package. It has not been deployed by this chat.

## Installation — all three services matter

1. Apply `supabase/migrations/20261213120000_school_cabinet_plans.sql` once to the existing Supabase project. Use the normal migration workflow or paste the entire SQL file into Supabase SQL Editor and run it. This adds a separate private drafting table and one ownership-checked function. It does not alter official game assignments, registrations or payment records.
2. Deploy the updated `supabase/functions/elan-api` Edge Function to the same project (for the normal CLI workflow: `supabase functions deploy elan-api`). This adds server validation and the cabinet-matching inbox filter. Retain the existing secrets and project settings. A GitHub push to Cloudflare alone does not deploy this Supabase function or database migration.
3. Replace matching files in the GitHub repository, commit and push. Wait for both website and Crisis Command builds to succeed. Keep the existing game Worker and bindings.

## Where to find the additions

- `/discover-role.html`: five scenario questions, transparent role suggestions, tie handling and direct links to the chosen role's tutorial. Preferences remain in the tab and do not assign a live role. Every role remains available.
- `/find-team.html`: individual, incomplete (2–4 people) or complete (5 people) cabinet interest. The existing enquiry service stores the request and sends its usual acknowledgement if email is configured. This does not book tickets or confirm a match.
- Admin → Event operations → Cabinet matching: private requests, preferred/needed roles and follow-up status. Introductions are manual. Ask each person before sharing their details. Marking a request resolved does not send a message, register anyone or assign game access.
- `/portal/school.html`: a participant account can review school registrations it owns, delegate completeness, payment status and draft cabinet readiness. Assign each delegate a private draft cabinet number and seat, then save. Each cabinet has one of each of the five seats. Duplicate seats, delegates from another registration, cross-account access, anonymous access and stale saves are rejected.
- Tutorial final debrief: chronological action receipts, immediate treasury/fuel/material changes and qualitative alternatives. It explicitly separates the fresh independent scenario from the earlier guided budget. Alternatives are explanatory, not fabricated numerical counterfactuals. Public completers can register interest, find a cabinet or return to choose another role.

School draft numbers are planning labels, not official countries or live game teams. Coordinators request corrections to submitted registration details through Help desk; they cannot edit payments, eligibility or official allocations. A school name alone grants no access to another coordinator's registrations. Staff still make official country/seat assignments in the existing administration tools.

If the school migration is missing, registration information still loads but cabinet drafts show a setup/retry message. Do not tell coordinators that drafts are saved until the success message appears. Registration remains closed until the existing edition settings open it.

## Validation

Website release checks and production builds; all five game-role walkthroughs; a public Finance tutorial with recap assertions; scenario recommendation/ties and interest validation tests; PostgreSQL checks for school ownership, anonymous/direct table denial, foreign delegates, duplicate seats, invalid seats, stale versions and cancelled registrations; browser checks for role discovery, group-size validation and school draft rendering/saving with fixture records. Tests do not send real emails or modify production records. Chromium responsive checks do not establish physical-device or Safari support.

## After deployment

1. Complete the role finder and confirm the correct role is selected on the public tutorial.
2. Submit one clearly labelled test team-interest request with your own email. Check its reference and the Cabinet matching inbox, then mark it resolved.
3. Use two dedicated coordinator test accounts with separate school registrations. Save a draft as its owner; confirm the other account cannot open it. Do not use real students for testing.
4. Complete a tutorial, expand the final recap and check the next-step links.

## Admin response overview

The Overview now lists all stored enquiry types, including OC applications and cabinet matching, with dedicated filters. Shortcuts open registrations, help desk, submitted reports and (for the authorised tutorial owner only) tutorial responses. This interface update needs a website push only; the Supabase participation migration and API were deployed separately. Quiz answers remain uncollected, as promised to visitors. No historical unsubmitted responses can be recovered.

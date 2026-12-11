# Élan Crisis Command — corrected website integration

Updated 11 December 2026. The package contains the complete website (based on supplied v83) and the protected game server.

## Live status

- The `crisis_access` migration has ALREADY been applied to Élan’s Supabase project `aptaodflhiopzjibyyzn`. Do not apply the included initial migration again to that project.
- The `elan-crisis-access` Edge Function is deployed and active. An anonymous request was verified to return HTTP 401.
- Event access is CLOSED. There is no configured edition or game room yet. Existing registration, recruitment, email and calendar functions were not replaced.
- The website integration is tracked in Akshit-Parmar/elan-website. Publishing the website preview does not deploy the game Worker. Cloudflare authentication and a provisioned D1 database are still required for full gameplay.

## Website deployment

The repository root is the full website source. Merge its changes into the correct existing repository; do not overwrite any changes newer than the supplied website snapshot. The regular build (`npm run build`) includes `/crisis-preview.html`, the navigation link, canonical metadata, social tags, sitemap entry and app copies. `npm run check` runs the existing release checks.

The public preview stays available without a game deployment. `crisis-integration/assets/crisis-config.json` deliberately has an empty gameOrigin. This prevents visitors being redirected to an unprovisioned address.

The `crisis-integration/` directory contains the source preview and assets. Do NOT copy its raw HTML over the finished website: the normal Python build supplies shared navigation, metadata and scripts.

## Deploy the protected game

1. Sign in to the correct Cloudflare account with `npx wrangler login` from `game-server/`.
2. Create the D1 database: `npx wrangler d1 create elan-crisis-command`. Replace the placeholder database_id in `wrangler.jsonc` with the returned ID.
3. Install and check: `npm ci`, `npm test`, `npm run test:website`, `npm run build`.
4. Apply the game database migrations: `npx wrangler d1 migrations apply DB --remote`.
5. Deploy: `npm run deploy`. A predeploy guard rejects the placeholder ID, disabled website gate or unprotected static assets.
6. Use the actual deployed HTTPS Worker address, or configure a custom domain such as command.elansummit.com. Keep WEBSITE_ORIGIN=https://elansummit.com and WEBSITE_GATE=enabled.
7. Put that actual origin in the website's crisis-config.json, rebuild and publish the website. Do not publish the game dist as an unprotected static Pages site.

No private Supabase service key belongs in the game frontend. The Edge Function authenticates every request with Supabase getUser and invokes the role-checked database function using that user's JWT.

## Configure your event

Sign in as a site administrator and open the game preview. Create a game room, choose an EXISTING edition slug and save with access closed. Grant game staff permissions deliberately; existing OC department access does not automatically grant game control.

For each participant, select the registration and registered attendee, enter their verified Élan account email, and assign country and seat. Staff must verify that the account belongs to the attendee. School coordinators do not need to share their passwords: each delegate uses their own account and inherits the linked registration's payment eligibility.

There is one occupied seat per country and edition, one assignment per account and edition, and one account per attendee. A registration cannot have more assignments than registered places. The five seats are Head of State, Finance Minister, Foreign Affairs Minister, Science and Policy Advisor, and Media and Public Relations Representative.

Payment must be recorded as captured in INR for the exact positive registration amount, and the registration must remain confirmed. A successful browser checkout screen is insufficient. Refund/cancellation status must be reconciled in the existing payment system. Staff then opens event access; no participant can open it themselves.

## Authority

- Site administrator: staff grants, event setup, assignments and game control.
- Director, co-director and delegated manager: event setup, assignments and game control; cannot grant staff access.
- Crisis Command department: read-only game overview; cannot edit event settings, assign accounts or submit game decisions.
- Head of State: directives, crisis responses and public/diplomatic communication.
- Finance: taxation, budgets, projects, loans and financial agreements.
- Foreign affairs: agreements, messages and international assistance.
- Science and policy: regional operations, crisis responses and projects.
- Media and PR: statements, broadcasts and communication.
- Cabinet members share review, motion and voting tools. These permissions are enforced by the Worker, not just by the visible interface.

## Verification and remaining launch checks

Passed: all 112 existing game tests; 15 access/cabinet tests; PostgreSQL-compatible access tests; TypeScript and production build; full website release checks (including its 111 unit tests and DOM/Postgres suites). All 37 original routes remain, with 58 pages in the build. Preview and authenticated staff forms were checked for overflow at 360, 390, 768 and 1440 pixels. The repository integration also passed all 52 existing browser tests plus two new public-preview browser tests.

The main game JavaScript entry is about 360 KB uncompressed rather than the previous 9.23 MB single bundle. The strategy map opens first; the larger atlas and specialist panels load on demand. The atlas remains a substantial download and uses external map services.

After deployment, verify the actual domain, one paid delegate login, a five-person cabinet, staff revocation, an unpaid account and a closed event. Use sandbox payment records/test accounts for checkout testing. Real payment checkout, live multi-browser play, audio/video and Cloudflare routing have not been tested in production.

Website sessions expire; reopen the game from the signed-in website when prompted. Closing access does not pause the simulation: use the game clock control separately. One event is active at a time.

Supabase’s security advisor reports intentional RPC-only tables with no direct RLS policies and an authenticated SECURITY DEFINER RPC. Direct table access and anonymous RPC execution are revoked; the RPC performs explicit identity and role checks. Background: https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable

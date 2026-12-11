# Élan Crisis Command — corrected website integration

Updated 11 December 2026. The package contains the complete website (based on supplied v83) and the protected game server.

## Live status

- The `crisis_access` migration has ALREADY been applied to Élan’s Supabase project `aptaodflhiopzjibyyzn`. Do not apply the included initial migration again to that project.
- The `elan-crisis-access` Edge Function is deployed and active. An anonymous request was verified to return HTTP 401.
- Event access is CLOSED. There is no configured edition or game room yet. Existing registration, recruitment, email and calendar functions were not replaced.
- The website integration is tracked in Akshit-Parmar/elan-website. Publishing the website preview does not deploy the game Worker. The D1 database has been created in the Élan Cloudflare account. All four D1 migrations are installed. A separate Worker named elan-crisis-command has been provisioned, but currently contains only the initial Cloudflare placeholder. The full game deployment still needs its own build connection. Do not enable gameOrigin until that deployment succeeds.

## Website deployment

The repository root is the full website source. Merge its changes into the correct existing repository; do not overwrite any changes newer than the supplied website snapshot. The regular build (`npm run build`) includes `/crisis-preview.html`, the navigation link, canonical metadata, social tags, sitemap entry and app copies. `npm run check` runs the existing release checks.

The public preview stays available without a game deployment. `crisis-integration/assets/crisis-config.json` deliberately has an empty gameOrigin. This prevents visitors being redirected to an unprovisioned address.

The `crisis-integration/` directory contains the source preview and assets. Do NOT copy its raw HTML over the finished website: the normal Python build supplies shared navigation, metadata and scripts.

## Deploy the protected game

The database already exists: `elan-crisis-command`, ID `7863dbc3-43d0-45b8-b2fd-637b024ccbfb`, in account `93f29f63f8dad17ffcd37aa59cf843fd`. Its ID is already in `game-server/wrangler.jsonc`. Do not create another database.

Uploading this complete package to the existing repository deploys the website through its existing Cloudflare connection. It does not, by itself, create a second Worker.

For a separate Cloudflare Worker connected to this repository, use:

| Setting | Value |
| --- | --- |
| Worker name | `elan-crisis-command` |
| Root directory | `game-server` |
| Build command | `npm ci && npm run build` |
| Deploy command | `npx wrangler d1 migrations apply DB --remote && npm run deploy` |
| Node version | `22` or newer |

The deployment identity must have permission to deploy Workers and apply D1 migrations in the Élan account. Do not change the existing website Worker's root directory or deployment command to these values. Its deploy command remains `npx wrangler deploy`. Use a separate build connection for the game: Cloudflare binds each build to its own Worker identity. Do not clear WRANGLER_CI_MATCH_TAG or deploy the game through the website build. The included guard rejects a mismatched WRANGLER_CI_OVERRIDE_NAME before deployment.

Alternatively, from `game-server/` on a computer with Node 22.13 or newer:

```sh
npm ci
npx wrangler login
npm run deploy:cloudflare
```

The included command validates configuration, builds the game, applies pending database migrations and deploys the Worker. It stops if any step fails. It requires authenticated Cloudflare access; no account token is included in this package.

After successful deployment, copy the actual HTTPS Worker origin from Cloudflare into `crisis-integration/assets/crisis-config.json` as `gameOrigin`, then rebuild/push the website. That value is intentionally blank until the server is deployed and its address verified. Keep `WEBSITE_ORIGIN=https://elansummit.com` and `WEBSITE_GATE=enabled`. Do not publish the game `dist` as an unprotected static site.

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

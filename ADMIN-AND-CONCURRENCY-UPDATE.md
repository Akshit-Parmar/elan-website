# Admin and concurrent decision update — 23 December 2026

## Push this complete package

Extract the ZIP into your existing elan-website repository, replacing matching files. Keep your local secrets and Cloudflare settings. Commit and push the changed files. The package contains the complete website, game-server source and built assets, not a single HTML replacement.

Both the website deployment and the existing elan-crisis-command Worker deployment must complete. Do not delete the game Worker or its D1 database. No new Worker, binding, secret, or D1 migration is required. The existing domain/service binding is unchanged.

The Supabase admin overview function was already applied to elan-v2 and verified. No Edge Function redeployment is needed for this change. Its reproducible SQL is in scripts/admin-overview-performance.sql. On a separate environment, apply that SQL before deploying the updated admin frontend.

## What changed

- A bounded per-room admission queue reduces simultaneous write collisions within a Worker isolate. D1 conditional writes remain authoritative across isolates; failed compare-and-swap writes are retried against fresh state.
- Supported independent actions are revalidated against the latest balances, limits, deadlines, plan revisions and statuses. An unrelated country update no longer automatically rejects them.
- Tax and budget settings retain field-specific stale-write protection. Cabinet contributions use separate role scopes; approval must review the latest contributions. World-clock changes and operations without safe rebasing still require a refreshed view.
- Every accepted command is committed with its receipt in one database batch. Concurrent duplicate IDs return the saved result without charging again. Conflicting reuse of an ID is rejected.
- The admin overview uses one protected database RPC for counts, draft summaries, recent activity and the first 20 enquiries. Search/filtering/pagination happen on the server, across all records. Full content collections are no longer fetched just to count unpublished items.
- Admin startup reuses the database-verified portal identity, avoiding a redundant Edge Function identity request. Data reads and writes still enforce server authorization. No private data is stored in shared caches.

## Verification

The root release checks passed, including the new admin DOM and PostgreSQL tests. The final game runs passed 153 core tests, 25 website access tests, 19 atlas tests and 6 concurrency/performance tests. The site and game production builds passed. Vite still reports large optional map/terrain chunks; this update does not establish instant map rendering.

The Supabase RPC returned the first 20 of 38 existing enquiries and the summary counts. A measured database execution was 24.044 ms (database time only, not full browser/network loading time). Anonymous execution is denied; the public wrapper is security-invoker and the private implementation checks the verified admin role. Local PostgreSQL tests also deny participant and organiser access. Existing unrelated Supabase advisor findings remain; this is not a full security certification.

Local HTTP load rehearsal used real workerd, local D1, and a simulated authorization service, with 100 synthetic participants across 20 countries and all five cabinet seats:

| Check | Result | p95 |
|---|---|---|
| 100 simultaneous reads | 100/100 succeeded | 340 ms |
| 100 simultaneous mixed decisions | 100/100 persisted | 769 ms |
| Replay of those 100 decisions | 100/100 returned duplicate receipts; no duplicate effects | 585 ms |
| 100 clients, 15 reads each over about one minute | 1,500/1,500 succeeded | 13 ms |
| Media member attempts Finance tax action | Denied, HTTP 403 | — |

The mixed decisions were directives, taxes, diplomatic messages, clinic projects and public statements. Final world version increased by exactly 100. Additional tests cover separate isolate queues, per-country action limits, concurrent duplicate requests, overspending, stale policy edits, cabinet contributions/approval and foreign-country redaction.

These tests prove the tested local workload, not production capacity for an entire event. They exclude production Supabase authentication latency, Cloudflare account quotas, real geographic networks, browsers, map tiles, video calls, and hours-long state growth. The sustained portion tests polling after the decision burst, not continuous decision submission every second.

## After the push

Confirm BOTH Cloudflare deployments succeeded. Reload the admin and game after deployment. Verify first-load and repeat-load timings, searching an enquiry beyond page one, a status save, a real cabinet decision and expected participant role/privacy restrictions. A controlled production/staging rehearsal with 100 real authenticated sessions is still needed to certify event readiness. No live event state was modified during these tests and no production load test was performed.

## Repeat locally

Root: npm ci && npm run check
Game folder: npm ci && npm run build && npm test && npm run test:website && npm run test:atlas && npm run test:concurrency
Game load rehearsal: npm run test:load

The load rehearsal is restricted to localhost, creates a disposable local database, and uses no production credentials. Machine-readable results and final test summaries are under verification/2026-12-23-concurrency/.

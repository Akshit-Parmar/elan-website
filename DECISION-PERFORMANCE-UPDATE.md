# Decision performance update — 24 December 2026

## Deployment
Copy the complete contents of this ZIP into your existing repository, preserving its folder structure, then commit and push. It is the complete website and game project, not a single HTML replacement. Keep your existing Cloudflare game Worker and bindings. This update requires the game build/deployment to complete as well as the website deployment. No new database migration or Supabase setting is required.

## What changed
Successful game decisions can now return the same permission-filtered snapshot as a normal game read. The browser uses that response immediately instead of making a second authenticated request. Older clients and servers remain compatible through a normal-read fallback. An earlier in-flight poll cannot roll the same authorised view back to an older version. Failed optional snapshot generation never turns an already committed decision into an apparent submission failure.

Fresh server-side authorisation remains required. No permission cache or public access was added. Idempotency receipts and transactional persistence remain unchanged.

## Live baseline test
Production: https://elansummit.com/crisis-command/
Isolated rehearsal room: 244F4B97. Test window: 24 December 2026, 11:10:25–11:11:09 IST.
100 distinct authenticated disposable player accounts, 20 countries, five cabinet roles per country. Requests used one HTTP/2 connection from one test host, modelling a shared public IP. This was an API workload, not 100 physical browsers on venue Wi-Fi.

| Test | Result | 95th percentile | Slowest |
|---|---|---|---|
| First 100 simultaneous decisions | 100/100 successful | 1.768 s | 1.770 s |
| Replay the identical 100 requests | 100/100 recognised as duplicates; state unchanged | 1.368 s | 1.369 s |
| 100 warm game reads | 100/100 successful | 1.386 s | 1.390 s |
| 100 unchanged conditional reads | 100/100 returned 304, zero response-body bytes | 1.238 s | 1.312 s |
| Second 100 decisions while players poll | 100/100 successful | 2.384 s | 2.655 s |
| 500 reads during that workload | 500/500 successful (123×200; 377×304) | 1.825 s | 2.294 s |

World version advanced from 1 to 201, matching 200 accepted decisions. All 20 cabinet persistence checks passed: clinic and solar construction, associated treasury/material debits, pending taxes and budgets, directives, messages and first-wave statements. Replaying the first 100 decisions left the entire saved world unchanged. An unauthorised media-seat tax request returned 403.

All rehearsal grants and sessions were expired after testing. Verification showed zero active test grants and sessions; a test refresh token was rejected with session_expired. Real participant assignments and the active event settings were not changed.

## Validation of the new update
153 game regression tests and 27 website/access tests passed. 16 concurrency/performance tests passed, covering 100 simultaneous decisions through the room coordinator, scoped snapshots, duplicate replay, snapshot fallback, transport forwarding and stale-poll ordering. TypeScript checks and the production game build also passed. The build retains existing large-chunk warnings for map/terrain data; those assets were not optimised in this change.

The live measurements above are from the deployed version before this new optimisation. The code removes one network/authentication round trip per successful decision, but its live speed improvement must be measured after deployment. These results demonstrate this workload succeeded; they do not guarantee every device, map interaction, live broadcast, venue connection or prolonged event load. No claim of instant loading or zero possible future failures is made.

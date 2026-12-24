# Élan browser loading update — 24 December 2026

## Deployment
Copy the complete project from Elan-Browser-Loading-Update.zip into your existing repository, preserving the folders, then commit and push. Wait for both the website and Crisis Command Worker deployments. Keep the existing Worker, database, bindings and domain routes. No Supabase schema or configuration change is required for these loading fixes.

## What was measured
A real instrumented Chromium browser captured navigation, resource and Chrome DevTools Protocol timings for authenticated disposable participant and manager accounts. The browser ran in the cloud test environment, not on the event Wi-Fi or physical participant devices. Its outbound proxy added substantial cold connection time. The local test browser accepted the test proxy certificate; production TLS and application security settings were not changed.

On the deployed build, the participant cold load reached the game controls in 15.510 s and the manager in 19.913 s. The initial document arrived at about 7.1 s and 7.0 s respectively. The external Google Fonts stylesheet then took 7.052 s and 11.767 s; the game API did not start until 14.595 s and 19.201 s. That API took 715 ms and 517 ms. Warm reloads reached controls in 2.315 s and 1.852 s. These observations identify a genuine serial startup dependency, but do not attribute all network delay to application code.

## Fixes
- Bundle the existing DM Sans and Manrope variable fonts with the game. Remove the external Google Fonts CSS import. Fonts use font-display: swap and existing fingerprinted asset caching. Font versions are pinned in the lockfile and their OFL licences are included.
- Start one same-origin, authenticated room read from the HTML while the application code loads. The client consumes that response once; a failed or expired bootstrap falls back to a normal request. Public tutorials and offline pages do not start this request. No private state is persisted across visits and all server permission checks remain enforced.
- Cache the public world country-outline geometry for one day, like the existing public geography. Local dossiers, town records and private room state remain protected and uncached.
- Add Server-Timing and X-Game-Stage to failure responses, alongside the existing request ID. This distinguishes access-check failures from room handling without exposing tokens or internal exception messages.

## Controlled browser comparison
Both versions used browser-local static-file overrides under the real game origin, with live authenticated API requests. This makes the application dependency comparison useful, but it is not a production deployment benchmark. Static asset delivery and the protected HTML response are not included as normal production transfers in this comparison.

| Scenario | Previous build | Updated build |
|---|---:|---:|
| Cold connection, participant | 15.335 s | 9.029 s |
| Cold connection, manager | 15.912 s | 5.962 s |
| Existing same-origin connection, participant | 9.876 s | 0.481 s |
| Existing same-origin connection, manager | 10.427 s | 0.467 s |

With an existing connection, the updated API request started at 16 ms rather than 9.2–9.6 s, and completed in 212–256 ms. Both updated views rendered without JavaScript exceptions or requests to Google Fonts. Cold connection setup remains outside this fix. These are individual measurements, not p95 guarantees or a promise of sub-second performance on every device.

## Validation
- 24 startup/concurrency/recovery tests passed.
- 28 website/access tests passed, including public geometry versus protected dossiers and failure diagnostics.
- 153 game regression tests passed.
- TypeScript validation and production build passed. Existing large map/terrain chunk warnings remain.
- Local HTTP integration: 100/100 decisions, 1,000/1,000 reads and 100/100 duplicate replays succeeded. All decisions were saved once; all 100 private-country views were checked. Four simulated authority failures, four room-read failures and four lost acknowledgements recovered. Decision p95 was 721 ms and read p95 706 ms in this local run with simulated 120 ms authority checks. These local numbers are not production capacity evidence.

## Live reliability is NOT cleared
The new live test encountered failures. An HTTP/1.1 mixed-load attempt was interrupted by a transport disconnect. A subsequent 100-player initial-read burst returned 58 HTTP 200 responses and 42 HTTP 503 responses. A lower-concurrency setup attempt also failed (50 successful reads and 50 HTTP 503 responses). Those runs stopped before a complete decision/persistence verification; they must not be counted as passing live 100-player tests.

A separate direct Supabase access-RPC burst returned 100/100 HTTP 200 responses. Supabase logs in the examined window also recorded successful access RPC responses, with slower response times during load. These facts do not identify the failed Worker stage: the deployed failure response lacks that timing detail. An initial parallel test-account sign-in setup also encountered HTTP 429; subsequent bounded setup signed in all 101 disposable accounts. This turn does not certify simultaneous sign-in capacity.

The startup fix is supported by browser evidence. The intermittent live 503 cause remains unresolved. Deploying the added failure-stage diagnostics is necessary for the next live investigation without Cloudflare logs. Do not treat this package as certification that 100 players can play smoothly yet. No production Worker or database deployment was performed in this turn.

## Cleanup
All 101 disposable rehearsal grants and test sessions were expired. Verification found zero active grants and zero active test sessions. Temporary test passwords and access tokens were removed. No real participant assignments or live event settings were changed.

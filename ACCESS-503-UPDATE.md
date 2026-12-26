# Élan access verification update

Prepared 26 December 2026. This package is a proposed deployment, not a claim that the live 503 issue is already resolved.

## Push instructions
Copy the complete project contents into the existing repository, preserving the folder structure, then commit and push. Wait for the Crisis Command Worker deployment as well as the website deployment. Keep the existing Worker, databases and service bindings. No new domain, Supabase migration or rate-limit change is required.

## Evidence from the live test on 24 December
- 100 distinct disposable players, 20 cabinets, five roles each, in isolated room A7ADC064. Requests originated from one cloud test host, not 100 physical devices or the event Wi-Fi.
- With a shared HTTP/1.1 connection pool: 100/100 decisions succeeded, 1,000/1,000 background reads succeeded (200 full responses and 800 unchanged responses), and 100/100 duplicate replays succeeded without repeat effects.
- A subsequent manager read confirmed world version 101 from starting version 1. All 100 persisted receipt payloads matched the submitted actions and countries. The 20 directives, 20 statements and 20 messages were individually checked. Taxes, project counts and resource debits were also checked.
- Decision latency: median 1,361 ms, p95 4,271 ms, maximum 4,386 ms end to end. Reported server processing p95 was 691 ms. Background read p95 was 3,933 ms end to end, 313 ms server processing.
- A more demanding burst using 100 separate HTTP/2 clients FAILED: 98 responses were 503. The new diagnostics identified the access stage, approximately 8.2 seconds spent in two four-second authority attempts, and zero game-processing time. A separate HTTP/1.1 client burst succeeded 100/100. The difference is observed; it does not establish that HTTP/2 itself is the underlying defect.
- Supabase health checks reported no current health issue. These observations identify the failing dependency and timeout, not proof of the precise infrastructure cause.
- Once the new interface assets appeared, an instrumented Chromium test using an already-established website connection reached participant controls in 1,452 ms and manager controls in 1,289 ms, without JavaScript exceptions or Google Fonts requests. These are individual observations, not a 100-player browser latency guarantee. Cold proxy connection times were substantially higher.

## Changes
1. Limit fresh permission requests to eight in flight per Worker isolate, with a bounded queue of 192 and six-second queue deadline. This mitigates bursts into the access authority. It is not a global rate limiter across every Cloudflare isolate.
2. Consume the authority response inside the permit, release permits on failure, and release between transient retries. Queue overload does not recursively retry. Permission results are not cached; only simultaneous checks for the same token coalesce.
3. Serve the empty game loading shell when a session cookie is present, avoiding a redundant authority round trip before the mandatory game API check. The shell contains no private state. Forged/expired sessions cannot retrieve game data, team data or local dossiers. Anonymous visitors still go to the access page. Admin controls render only after an authorised API response.
4. Add safe failure classifications for authority queue pressure, authority timeout and other authority failures; preserve request IDs and timing diagnostics. No credentials are returned in diagnostics.

## Validation and limitations
Before the interruption, the revised authority code checked 100 real disposable Supabase sessions successfully from the test runner (p95 5,999 ms; maximum 6,166 ms, including its network/proxy and queue). This was not the deployed Worker and does not validate the failed live HTTP/2 case.

On 26 December, after restoring the project, the concurrency/recovery/startup tests and website permission tests were rerun. The full local rehearsal uses 100 players, 1,000 background reads, duplicate replays, simulated fresh authority latency, and injected authority errors, room-read errors and lost acknowledgements after committed writes. See the accompanying validation JSON for its results.

The production HTTP/2 burst must be repeated after this package is pushed. Do not approve 100-player event readiness solely from the successful shared-pool test or local tests. The access queue is a tested mitigation that still needs production verification.

Test access has been disabled: zero active rehearsal grants and zero usable test sessions were confirmed on 26 December. Existing disposable test records are retained for audit. Real participant accounts were not changed.

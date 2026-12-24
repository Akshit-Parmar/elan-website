# Élan reliability and loading update — 24 December 2026

## Deploy
Copy this complete project into the existing repository, preserving folders, then commit and push. Wait for the game Worker build/deployment as well as the website deployment. Keep the existing Worker, database and bindings. No Supabase migration or setting change is required.

## Changes
- Read-only access checks retry a transient network or 500/502/503/504 failure once with jitter and a bounded timeout. Each completed request still revalidates permissions. No permission cache was introduced.
- Room reads can recover from a transient failure. Decisions are retried only when they carry an idempotency request ID, using the identical original body. Atomic receipts prevent duplicate execution when the acknowledgement is lost after commit. Non-idempotent signalling/room-creation paths are excluded.
- Permission denials, stale-decision conflicts, rate limits and explicitly overloaded Durable Objects are not automatically retried. Persistent failures remain visible.
- Unchanged room views reuse their existing redacted JSON after checking the authoritative saved version. Cache keys include country, manager/observer status, seat and trusted roster. Writes, clock alarms, roster/role changes and settlement deadlines invalidate or bypass cached delivery. Broadcast views bypass the cache. Memory is bounded to 128 views.
- Repeated reads no longer fetch the full state just to establish that the room exists, and SELECT statements avoid an unnecessary changes query.
- Server-Timing headers separate access verification, room handling and total server time. Error responses include a request ID; structured server errors record stage and timing without tokens or user data. Expired sessions correctly return 401 rather than a generic 503.

## What is known about the previous live failures
Supabase logs for 06:05:50–06:06:55 UTC showed 697 successful elan_game_access calls, mean origin time 176 ms and p95 229 ms. There were no non-200 responses for that endpoint in those logs. This does not prove which network or Worker operation caused the four live 503s. The old catch handler discarded that distinction. The new diagnostics address this gap; recovery handles transient failures without weakening access control.

## Tests completed
21 concurrency/recovery tests, 27 website/access tests and 153 game regression tests passed. TypeScript validation and the production game build passed. Existing large map/terrain bundle warnings remain; this update targets state delivery, not map assets.

A local HTTP integration rehearsal used the actual website gateway, room coordinator and SQLite transactions with 100 synthetic clients across 20 cabinets and all five roles. Authorisation was simulated with a fresh 120 ms check on each request. It deliberately injected four authority connection failures, four room-read connection failures and four lost acknowledgements after successful commits.

- 100/100 simultaneous decisions succeeded and were verified in saved state.
- 1,000/1,000 reads succeeded: 102 full responses and 898 unchanged responses.
- 100/100 duplicate replays succeeded without extra actions or spending.
- All 12 injected transient failures recovered within the retry bound.
- 100 private-country snapshot checks passed.
- Role changes, changed state, clock settlement deadlines and persistent failure behaviour have separate regression coverage.

Final local HTTP timings: decisions median 4.943 s, p95 4.955 s; reads median 0.425 s, p95 5.781 s; duplicate replay median 2.473 s. This constrained test environment does not establish production latency or a claim of consistently smooth loading.

A separate local processing comparison ran 200 unchanged reads: 2,101 ms without cache versus 390 ms with cache, about 81% less repeated-read processing time. That is a backend processing comparison, not an 81% reduction in total website loading time.

Reproduce with `cd game-server` then `npm ci`, `npm run test:concurrency`, `npm run test:website`, `npm test`, `npm run test:reliability`, and `npm run build`. The rehearsal creates only an in-memory local room and does not touch production accounts.

## Required live follow-up
These fixes are not live until this ZIP is pushed and the game deployment succeeds. Repeat the shared-IP 100-player mixed test after deployment and capture Server-Timing and request IDs. Until that test passes, the exact four production failures cannot be declared eliminated and smooth 100-player production readiness remains unverified. No production code or permissions were changed during this fix turn.

Reference: Cloudflare Durable Objects error-handling guidance: https://developers.cloudflare.com/durable-objects/best-practices/error-handling/ . The retry policy avoids known overloads and reacquires a stub after failure.

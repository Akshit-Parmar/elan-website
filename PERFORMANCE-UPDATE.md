# Performance verification — 23 December 2026

## Finding

The previously deployed game did not satisfy the 100-player requirement. An isolated live room with 100 distinct Supabase Auth users across 20 countries and five roles produced 43 successful decision responses, 39 request timeouts at 35 seconds, and 18 HTTP 503 responses. A timed-out request may still have committed; these are response counts, not a claim that only 43 commands persisted.

The write path serialized requests but performed several remote D1 calls per decision. This package replaces that path with a persistent SQLite Durable Object per room. D1 is retained for room creation, registry and one-time import. Current authorisation is still checked by Supabase before the Worker dispatches to the room. No completed authorisation cache was introduced.

## Measured results

| Check | Environment | Result |
| --- | --- | --- |
| 100 simultaneous mixed decisions, old version | Live Worker + Supabase Auth + D1 | FAILED: 43 HTTP 200, 39 timeouts, 18 HTTP 503; p95 35,003 ms |
| 100 simultaneous reads, old version | Same live room | 100/100 HTTP 200; p95 4,225 ms |
| 100 direct access RPC checks | Live Supabase, 100 distinct accounts | 100/100 HTTP 200; identities and test-room scopes correct; p95 6,160 ms from test executor |
| Admin overview and enquiry list | Signed-in live Chrome browser, 3 reloads | 2,875 / 1,490 / 1,403 ms to content ready |
| 100 simultaneous mixed decisions, update | Local workerd + SQLite Durable Object, simulated authentication service | 100/100 HTTP 200; p95 371 ms, max 372 ms |
| Duplicate replay of those decisions | Same local runtime | 100/100 duplicate receipts; no repeat spending; p95 386 ms |
| 100 clients polling for approximately one minute | Same local runtime | 1,500/1,500 reads HTTP 200; p95 14 ms, max 77 ms |
| Second 100 decisions during polling | Same local runtime | 100/100 HTTP 200; p95 12 ms, max 47 ms |

Both local decision rounds were checked against persisted state: exact version increments, one clinic and one solar project per country, and the expected tax setting. Country privacy and role denial were checked. Tests deliberately respect game rules: one pending directive per country and only supported tax settings. Earlier test fixtures attempted a second pending directive and an unsupported 21% tax; the application correctly rejected them, and the fixture was corrected rather than weakening the game rules.

The local figures exclude production networking and Supabase latency and MUST NOT be represented as live performance. The live RPC burst remains slow from this executor. The live browser admin measurements use a different environment and are not directly comparable. These tests are HTTP clients with distinct identities, not 100 rendered browsers, physical devices or 100 simultaneous video streams.

## Other validation

- 153 core game tests passed.
- Concurrency, idempotency, balance, stale-update and conditional-poll tests passed.
- Four room-coordinator tests passed: legacy import and receipt preservation, object reconstruction, room isolation/304 responses, atomic batch rollback, and clock settlement/alarm deadline preservation.
- 27 website/cabinet access tests passed.
- Supabase access tests passed for anonymous denial, verified identity, revoked session, banned user, ordinary event/payment gate, and rehearsal expiry/isolation.
- Admin overview tests passed: one initial RPC, pagination and debounced search without full-table Edge lists.
- Full website release checks, TypeScript checks, game build, production configuration checks and Wrangler deployment dry run passed.
- Dry run confirms the ROOMS Durable Object binding and migration are included; it does not deploy them.

## Live rehearsal containment

Room 40638608 used 100 test player accounts and one scoped test manager. No real registration or payment records were created, and no real participant messages were sent. All 101 rehearsal grants were expired afterward; an authenticated RPC check confirmed access is denied. Accounts remain available for a controlled retest. The real room 4F59D713 remains closed with the same assignment count (zero).

## Deployment and remaining acceptance gate

Follow START-HERE-100-PLAYERS.md. Supabase changes are already applied. Push the full package and verify BOTH website and game Worker deployment success. Keep the Worker and D1 resources. The new Durable Object is authoritative after import: do not revert to an old D1-only Worker after gameplay begins.

Production readiness remains UNVERIFIED until the revised live Worker passes the 100-player mixed read/write rehearsal with acceptable latency and no lost decisions. No claim of instant loading, zero bugs, or guaranteed 100-player production capacity is made by this report.

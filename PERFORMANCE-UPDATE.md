# Performance update

This is the complete website package, with a targeted performance patch. Push through the existing deployment workflow; deploy both the website and the Crisis Command build. No Supabase migration or function deployment is required for this patch. Keep the existing game Worker and database.

## Changes

- Game-state requests cannot overlap. A refresh after a decision waits for any older read and then requests fresh state.
- Background tabs stop scheduled world refreshes and refresh when made visible again.
- WebRTC signalling is requested only while broadcasting or watching, with a single request in flight and a 10-second timeout.
- Game-state reads have a 15-second timeout, retaining the existing state on transient failure.
- Website-authorised state reads use the already verified country roster instead of querying legacy memberships again.
- Rooms without broadcasts skip the heartbeat-table read.
- Public photo metadata and image overrides load concurrently.
- Admin recruitment priorities, team summary and mail health load concurrently.

No changes were made to authentication, role checks, country-data redaction, or private response caching.

## Evidence and limits

The previous signalling timer ran every 1.5 seconds for every signed-in player regardless of video use. At 100 open player tabs this represented approximately 66.7 signalling requests/second, in addition to roughly 25 game refreshes/second. Idle signalling now makes zero requests. These are calculations from the code, not production load-test measurements.

Supabase cumulative query statistics showed average SQL execution for elan_ops_desk around 24.53 ms, elan_login_portal 4.71 ms and elan_crisis_control 1.46 ms. These database measurements do not include browser/network latency, Edge Function execution or sequential request chains, and do not establish the cause of the reported 9–10-second delay.

Validation: full website release checks passed; game build/type check passed; 153 game tests, 25 website-access tests, and one local concurrent-read test passed. The additional test performs 100 concurrent authenticated reads against local SQLite and verifies country identity and removal of another country's private treasury, while asserting redundant queries are absent. It is a functional concurrency check, NOT a production capacity benchmark. Vite still warns about some chunks above 500 kB.

## Verification after pushing

1. Confirm both Cloudflare builds succeeded on the new commit.
2. Sign in as admin and a participant. Compare initial data load and ordinary refresh times, cold and warm. Record the Network waterfall for the slowest request without sharing cookies, tokens or authorization headers.
3. With no video open, verify no `signals` requests are made. Watch a broadcast and verify signalling starts and the feed connects. Close it and verify polling stops.
4. Apply a decision and verify the updated balance appears. Switch tabs during a slow request; there should be no parallel game-state GETs in that tab.
5. Check admin summaries, photos, and participant country privacy.
6. Rehearse 100 users in an isolated room with representative reads, decisions, maps and broadcasts. Measure p50/p95 request latency, errors, D1 contention and request volume before declaring event readiness. Do not stress-test the active event room.

Still to investigate if slow: time spent in the Supabase access round trip on each protected game request, admin overview fetching full collections for summary counts, large JavaScript chunks, map-provider latency and real-device rendering. This patch does not claim these remaining issues are resolved or promise instant first loads.

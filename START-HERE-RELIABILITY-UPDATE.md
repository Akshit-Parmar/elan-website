# Élan reliability update — 27 December 2026

Replace the repository contents with this complete package, preserving your deployment settings and secrets, then commit and push as usual. Both the website and Crisis Command Worker must finish deploying. Keep the game Worker: the website reaches it through the existing same-domain service binding.

## Fixed

- Removed shared, request-owned access promises and the global asynchronous admission queue. A Cloudflare request that ended before its access check finished could poison later checks for the same session indefinitely. Authority checks now belong to each incoming request, remain fresh and fail closed on denial.
- Tutorial database initialization retains only a completed marker, never an unfinished promise from another request.
- Added early module and configuration preload hints to 28 website pages. Only required static dependencies are preloaded; optional editors remain lazy.
- Fixed the organiser composer referencing an undefined retry handler after submission, which could leave the form disabled.
- Added the actual Cloudflare runtime regression check to GitHub checks.

## Evidence and limits

The latest live test of the PREVIOUS deployment returned 99 successful decision responses and one persistent access failure; the final manager read also failed. It therefore did not prove that all 100 live decisions were saved. Browser traces showed the same test sessions failing after overlapping browser requests. All synthetic grants and sessions have now been revoked, and local passwords/tokens removed.

A local workerd reproduction deliberately ended a request while its authority call was pending. The previous code repeatedly returned 503 for affected sessions. With this update, two rounds of 100 requests returned 200 without failures. This is the Cloudflare runtime, using a local mock authority; it is not a production capacity result.

The coordinator regression checks verify concurrent decisions, exact-once retries, no duplicate spending and cabinet privacy. The full game functional suite contains 153 passing tests. Website access checks contain 29 passing tests. Website release checks include DOM behavior and database security fixtures.

A controlled cold browser test with 150 ms added per resource request measured median admin readiness at 1.54 seconds before preload hints and 0.39 seconds afterward. Participant login readiness changed from 1.49 to 0.42 seconds. These measurements cover page startup, not authentication completion, and are not live-site latency guarantees.

The earlier live sign-in burst completed for 100/100 synthetic accounts, with bounded retries handling transient rate-limit responses. Its p95 was 4.91 seconds AFTER connections were established. It used one shared cloud egress, not 100 physical devices on event Wi-Fi.

## After deployment

Run a fresh isolated live 100-player sign-in and mixed-decision test against the new deployment, including overlapping reloads, stored receipt verification and duplicate replay checks. This package is not live until you deploy it. Do not interpret local test results as proof that every production issue is resolved or that network loading is instantaneous.

No billing changes, authentication bypasses, permission-result caches or real participant records were introduced.

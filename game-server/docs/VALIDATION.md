# Validation — standalone build 0.2.0

Checked in the development environment on 9 December 2026:

- TypeScript check and Vite production build: passed.
- 44 automated tests: passed. Engine (18), API (13), authentication (10), country-data provenance (3).
- Real local Cloudflare Worker/D1 smoke test: passed. Includes frontend assets, organiser room creation, participant allocation, private view filtering, project funding, news publication, settlement, allocation closure and downloadable source data.
- All four D1 migrations applied successfully in the local runtime.
- Browser review: branded access screen, interface preview, command-room map and GDP strip, complete national source table, development cards and investment confirmation dialog.
- Source snapshot: all 150 values and reporting years agree with their included raw World Bank API response. The downloadable JSON equals the application snapshot.

Not yet verified: deployment on the owner's Cloudflare account (credentials and account configuration are not included), a real GitHub Actions deployment run, camera streams between separate real devices, restrictive event networks, mobile-browser rehearsal, concurrent full-event load, penetration testing or full rulebook compliance. A passing build is not a claim that these release gates are complete.

The workflow repeats the unit/regression tests, production build and local Worker/D1 smoke test before deploying. Secrets are supplied by GitHub Actions, never by committed source.

## Map-first security update

Wrangler updated from 4.92.0 to 4.172.1; Vite updated from 8.0.13 to 8.4.2. The full npm audit now reports zero known vulnerabilities (raw report: security-audit.json). All 44 tests, production build and local Worker/D1 integration pass with those patched versions. Browser-reviewed map-first layout and country selection. Cached builds and noninteractive local migrations added to launcher.

# Shared Wi-Fi authentication update — 24 December 2026

Upload the contents of this package into the existing repository, retaining your environment secrets and Cloudflare settings. It is a source update, not a single HTML replacement. Push through your usual deployment workflow. Do not delete the Crisis Command Worker.

## Changes
- Start the Supabase connection from sign-in and workspace HTML before a player submits credentials.
- Retry explicit HTTP 429 responses for password sign-in and token refresh with jitter and bounded backoff. Respect Retry-After. No initial artificial delay, no automatic retry of wrong passwords, network errors, or unrelated API calls.
- Show retry status on sign-in forms; keep the submit button disabled during the request. No credentials are logged or added to storage by this code.
- Preserve the game polling fix for weak ETags introduced by compression.

## Required Supabase setting — NOT changed by this ZIP
Open https://supabase.com/dashboard/project/aptaodflhiopzjibyyzn/auth/rate-limits
Under token refresh/sign-in rate limits, set the per-IP token endpoint allowance (`rate_limit_token_refresh`) to **6000 requests per five minutes**, if supported by the dashboard. Confirm the displayed unit before saving. Leave email, recovery, signup, verification, and all other security settings unchanged.

This is a proposed capacity setting for event traffic, not an unlimited allowance. It increases password-attempt capacity too; monitor Auth logs and retain existing abuse protection. Supabase's documented token bucket can still have an initial burst of 30, so the remaining clients need short automatic retries. Raising the setting does not promise 100 instantaneous successful first requests. If the dashboard does not allow this value, the provider must confirm an appropriate allowance; do not substitute IP spoofing or disable authentication.

The dashboard required sign-in during this work. Its current value was not read or changed. Website files cannot change a hosted Supabase Auth limit.

## Validation
The automated token-bucket simulation starts all 100 clients together under one IP, with a burst capacity of 30. At 6000 per five minutes: 100/100 succeeded in 4.049 simulated seconds. At 150 per five minutes: 50/100 succeeded before bounded retries ended. This isolates throttling behavior; it does not model real network, password hashing, server capacity, browser rendering or all Supabase internals.

After deploying and applying the provider setting, repeat a live test using 100 distinct test accounts on one public IP. Measure password sign-in, workspace readiness, decision persistence and p95 latency. Do not call this release certified for 100 simultaneous live sign-ins until that test passes.

Reference: https://supabase.com/docs/guides/auth/rate-limits

Automated checks completed for this update: 119 website unit tests, sign-in form retry/duplicate-submit DOM check, 11 game concurrency/polling checks, full static build and module-resolution checks. The simulated result is not a live 100-account sign-in test.

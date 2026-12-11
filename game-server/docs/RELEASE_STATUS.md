# Admin control room · 0.8.0

See [current release and controls guide](ADMIN-CONTROL-RELEASE.md). Older reports below are historical.

# Response review release · 0.7.0

See [current release notes](RESPONSE-REVIEW-RELEASE.md). Previous reports below are historical.

# Cabinet desk release · 0.6.0

See [current release notes](CABINET-DESK-RELEASE.md). Previous release reports below are retained as history.

# Current release: 0.5.0

See [mutual aid release notes](MUTUAL-AID-RELEASE.md) for current additions and test evidence. The previous reports below are historical.

# Current release: 0.4.0

[Scenario Studio release notes](SCENARIO-STUDIO-RELEASE.md) and [known limits](KNOWN-ISSUES-0.4.md) supersede the prior records below.

# Latest status

Version 0.3.0 adds regional scenario operations and local checkpoints. [Current release notes](REGIONAL-RELEASE.md) supersede the historical status below. The full catalogue is not implemented.

## Previous release record

# Standalone build status — 9 December 2026

This package replaces the previous platform-specific host and identity integration. It is independently deployable, with a real backend and persistent multiplayer state. It remains a development release of the wider audited specification.

## Implemented

- Original Élan artwork, responsive access screen and command-room interface.
- World map, national overview, economy, development, diplomacy, crisis centre, newsroom, council, records and organiser controls.
- Organiser-protected room creation; one country per cabinet; password-based cabinet login; single active device; server-side sessions, origin checks and login rate limiting.
- Shared persisted rooms with human cabinets and deterministic bot countries.
- Version-checked commands, atomic D1 batches, durable idempotency receipts and allocation guards.
- Service budgets, tax changes, basic loans, resource reserves, project prerequisites and construction slots.
- Import proposals with reservations and delivery; peace agreements; bot supplier decisions.
- Scripted crisis and response, finite humanitarian goal, advisory council votes and organiser-reviewed directives.
- Written public statements, country news channels, top news highlight and national records.
- Camera preview, opt-in peer-to-peer presidential addresses and clickable live map markers; heartbeats, time limits and cooldowns.
- 150 sourced national statistics with per-observation years, links and raw data.
- Standard GitHub Actions deployment to Cloudflare Workers/D1 with no GPT integration.

## Still required before a scored competition

- Full audited settlement model, scoring benchmarks and country-specific economic calibration. BU/RU allocations remain designed game units and are not derived from nominal GDP.
- Broader crisis generation, richer autonomous governments, shipping risks and capacity, intelligence, joint projects and the rest of the wider spec.
- Background settlement independent of an organiser browser, reliable reconnection/hand-off UX, organiser-only account and reserved invitations.
- Password recovery, comprehensive operational audit, security/load testing, backups and restore drills.
- Production broadcast infrastructure (SFU/TURN), consent/moderation workflow, recording and transcripts if desired.
- Real multi-cabinet rehearsal across event Wi-Fi and mobile networks, balance testing and accessibility review.

Do not describe this build as loophole-free or the full rulebook implemented. The tests exercise specified invariants; they cannot prove the absence of bugs.

## Privacy and simulation assumptions

The room owner is also a participating cabinet and can inspect the world for facilitation. Other cabinets receive scoped views; organiser access is not suitable for a competing scored participant. Country passwords are shared within each team. Room-link holders can claim an unassigned country before the first tick. One active session per cabinet prevents two devices from issuing independent commands with the same credential, but all team members physically using one screen share that control.

The ten configured countries are India, United States, United Kingdom, Japan, China, United Arab Emirates, Saudi Arabia, Brazil, South Africa and Australia. Real-world baseline data is immutable during gameplay; simulation scores and resources change with decisions. Indicative map outlines are not authoritative geopolitical boundary claims.

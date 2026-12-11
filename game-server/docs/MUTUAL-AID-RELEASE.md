# Regional mutual aid · v0.5.0

## Added
- A regional international relief desk in the Crisis centre. Affected cabinets request medical supplies, food or repair materials during impact/recovery.
- Donors pay 3 BU, 2 fuel and the package stock. Dispatch is immediate; arrival takes two ticks, or three for damaged destination roads. Two international shipments per donor can be in transit, separate from domestic deployment capacity.
- Requests expire after three ticks (no later than tick 23), can be cancelled before dispatch, and retain history. One active request per incident and 60 requests per session. New requests close after tick 21; shipments must arrive by tick 24.
- Medical packages restore 20 health points. Repairs restore 15 each to roads, power and water. Food reduces regional welfare disruption by 25% for the arrival settlement and following settlement. These are simulation rules, not calibrated real-world disaster predictions.
- Delivered supplies apply once. Supplies arriving after resolution enter national reserves. Bots donate only surplus and can request essential aid when services and funds are low. Human cabinets never donate automatically.
- Organiser scenario drafts survive navigation and refresh in the same browser tab. Drafts are not shared between cabinets or guaranteed after closing the tab. Published scenarios remain in game saves.
- Older saves migrate with an empty aid ledger. Invalid imported shipment records are rejected.

## Verification
97 automated engine/API/data/save/regional tests passed, including eight new aid checks. Four portable/intelligence checks passed. TypeScript and production build passed. Local Worker/D1 smoke passed for auth, claims, projects, regional deployment, scenarios, settlement and assets. Browser checks: existing saved game loaded, draft retained after refresh, request/cancel flow, bot food dispatch and delivery at tick 12, history and bot repair request visible.

The aid mechanics were tested directly and in the portable browser; the existing Worker smoke does not yet exercise the full cross-cabinet aid flow. This release does not claim an exhaustive all-screen regression or native Windows executable test.

## Remaining boundaries
The 1,000-item CSV tracks individual scope; this release does not complete the catalogue. Existing map/data limits remain: internet for tiles, 3D requires WebGL, city-level data coverage varies, and historical census figures are labelled. The test browser uses the shaded-relief fallback. Shared multiplayer and live video require server deployment; GitHub Pages alone is insufficient. The portable file remains single-computer practice. Bundled geographic data makes the production JavaScript large; the build reports a size warning. No dependency upgrades were made in this release.

# Élan Crisis Command 0.3.0 — regional response release

Released 9 December 2026. This is a playable regional scenario release, not the implementation of the entire 1,000-item catalogue and not a competition-readiness certification.

## What works

- Ten geographically located exercise incidents, one per playable country. India starts with Mumbai flood planning. The existing southern-coast national monsoon remains a separate event.
- Forecast, impact, recovery and resolved states. New-game impacts start at ticks 8–10 and last three settlements.
- Different service-damage profiles for floods, storms, earthquakes, heatwaves, power emergencies and wildfire exercises. These are simplified authored game parameters, not scientific hazard models.
- Roads, power, water and health indices; scenario exposure, displacement and shelter occupancy; bounded national welfare effects.
- Five response choices with visible costs and tick-based arrival times. Two deployments may be in transit per incident. Early warning and shelter can be prepared before impact. Medical and access restoration require damage; utility repairs require recovery.
- Owned-country permissions, resource reservation, duplicate-command protection, closed-session checks and delivery deadlines. Resources leave the treasury/stockpile when dispatched, not at arrival.
- Roads below 50 add one tick to non-logistics deployments. Water and power constrain effective health capacity. Shelters reduce the welfare penalty by up to 25%; sheltered people still count as displaced.
- Automatic recovery restores four service points per tick and returns 4% of exposed residents each recovery tick. Resolution requires all service indices at least 90 and no displaced residents. It does not claim complete reconstruction.
- Bots pay the same costs and obey the same response eligibility rules. They prioritise warnings and shelter before impact, then access/health/repairs. This is simple rule-based behaviour, not strategic AI.
- Public world situation reports, local deployment boards, causal timelines and phase/arrival news. Incident markers open the appropriate report; Locate on map centres the geographic reference point.
- Three rotating local checkpoints, recoverable through Recover save. Corrupted saves are rejected; failed storage writes produce a warning. Export remains the portable backup method.
- Old local saves retain national progress. If regional state is absent, incidents are added at least three ticks after the imported current tick. An imported late-session save may end before those incidents occur; new games have the complete scenario.

## Rules and limits

A tick is one game settlement, not a calibrated real-world hour or day. No automatic equivalence to physical response time is claimed. Planning is allowed while paused; arrivals and effects require ticks. All exposed population, displacement, damage and service indices are exercise values. They are separate from published country/census statistics. No casualty predictions or classified government information are fabricated.

Markers identify scenario reference points, not flood footprints, municipal boundaries or building-level damage. Arbitrary villages and cities do not yet have independent playable economies or physical infrastructure networks. Each country has one regional incident in this release. Multi-incident capacity sharing, authoring tools, cross-border regional mutual aid and dynamic evacuation routing remain pending.

Shelter coverage is capped at half of scenario exposure. Early warning reduces service damage and new displacement. Medical/access interventions are once per incident; repairs can repeat after the previous repair finishes. Completed restoration applied before a subsequent impact can be damaged again. No response can be ordered if its computed arrival would be after tick 24. Already committed costs are not refunded when an incident resolves.

The existing national economy, projects and treaties are unchanged except for regional resource spending and welfare losses. Aggregate national region cards are not a representation of these local service networks.

## Validation

- 76 automated tests passed: engine, server API, authentication, data provenance, geographic matching, terrain configuration, city records, save parsing, regional gameplay and checkpoints.
- Four additional intelligence/portable-build checks passed (80 total).
- Production TypeScript/Vite build passed.
- Local Cloudflare Worker + D1 smoke test passed, including regional dispatch and arrival, room/cabinet access, settlement and existing features.
- Browser review covers dispatch confirmation and responsive regional layout; see the final QA notes for map navigation and packaged checks.

3D terrain rendering cannot be visually certified in the test browser because WebGL is unavailable there. Its style validation passes and the existing elevation-based 2D fallback is available. Online tiles and place search depend on third-party services. This release does not claim that every screen and every hardware/browser combination is bug-free.

## Where the other improvements stand

`backlog/IMPLEMENTATION-STATUS.csv` has every original catalogue ID. Implemented entries include evidence; partial entries explain their remaining scope. Unverified entries are explicitly pending. The original 1,000 ideas are included as searchable HTML and Markdown. External factual datasets, video infrastructure, expert scenario review and event rehearsals cannot be replaced by a status flag in code.

### Final browser QA

The portable build was exercised through the actual interface: early warning and shelter dispatch; transit slot lock; arrival at the next organiser tick; preparedness percentage; tick-8 flood impact and shelter occupancy; map locate and marker return; news generation; persisted reload; recovery prompt listing three valid checkpoints; restoration from tick 8 to tick 7. Regional cards were reviewed at desktop width and in a 390px iframe. Marker remounting during routine clock refresh was found and fixed with stable incident signatures and current callback references. Keyboard labels were added to incident markers. No browser settings were changed.

The browser exercise used a locally hosted copy of the exact portable HTML. Native Windows file association and a fresh Windows `file://` session were not available for testing here.

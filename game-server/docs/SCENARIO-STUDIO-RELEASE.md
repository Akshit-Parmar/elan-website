# Élan Crisis Command 0.4.0 — Scenario Studio

9 December 2026. This release continues the improvement catalogue; it does not complete all 1,000 items.

## New playable capabilities

1. **Organiser-created regional incidents.** Organiser controls now includes Scenario Studio, below the clock and cabinet controls. Choose a country, location name, coordinate, one of six hazards, intensity, exposure, start tick and duration.
2. **Preview before publication.** The editor calculates service levels after the selected impact window without responses. The projection uses the same authored damage profiles as settlement. It starts at 100 and is labelled deterministic, not a scientific disaster forecast.
3. **Geographic and timing checks.** Coordinates must fall within the selected playable country's bundled land boundary. The editor requires two warning ticks, 1–4 impact ticks, and recovery beginning no later than tick 23. Exposure is 1,000–10,000,000 whole simulated residents; intensity is 0.5×, 1× or 1.5×.
4. **Overlapping incidents.** Each cabinet can have up to three unresolved incidents. There are four deployment slots per country, shared across incidents, with at most two in transit per incident. Each incident still tracks its own services, displacement, shelter and recovery.
5. **Bounded combined consequences.** Regional welfare losses across a country are capped at six points per tick. Incident logs explain when that cap applies. Existing food, economy and national-crisis welfare effects remain separate.
6. **Cancellation before departure.** A cabinet may cancel a deployment during the same tick it was ordered. All committed resources return exactly once; the cancelled record remains in the timeline. After the next tick, it can no longer be recalled, even if still travelling.
7. **Targeted recovery.** A repair can restore the existing balanced mix or focus on roads, power, water or health for 40 points to that service. Cost is unchanged. Natural recovery adds its usual four points per tick separately. A fully restored target cannot consume repair resources.
8. **Withdrawal with an audit trail.** Organisers can withdraw custom forecasts only before impact and with no uncancelled responses. The incident remains in history with a Withdrawn label; a public withdrawal headline is issued. Baseline incidents cannot be withdrawn through this control.
9. **Incident phase filters.** Active, all, forecast, impact, recovery and resolved views help cabinets navigate their incidents. Withdrawn forecasts appear under resolved/all. A national deployment counter shows used capacity.
10. **Save compatibility and validation.** Previous baseline saves continue to load; custom incident data, cancellation records and repair targets survive export/import. Unexpected service keys and malformed new fields are rejected.

## Operating rules

Published parameters are immutable. To change an uncommitted forecast, withdraw it and publish a replacement. Withdrawn incidents still count towards the session limit of 20 custom incidents, in addition to ten baseline incidents. This keeps the stored audit bounded. Individual incidents allow at most 100 orders, including cancelled ones, and retain their latest 200 timeline entries.

Public warnings are visible immediately to all cabinets. Draft previews remain in the organiser interface until published. Draft editing is not yet persisted across screen navigation or refresh. Do not navigate away from an unfinished form if you want to retain it.

Exposure, vulnerability and service damage remain fictional scenario parameters. Population is not automatically drawn from census data for authored incidents. A geographic point does not model a disaster footprint. The country check uses generalised boundaries and can reject coastal, offshore or disputed places; choose an appropriate inland reference point. No claim is made that these parameters are calibrated predictions.

The existing automated bots follow the same response costs, transit caps and incident eligibility. Their prioritisation is simple and still requires balance testing before competition use.

## Validation

- 89 automated tests pass, including 13 new authoring, cancellation, overlap, repair and save validation cases.
- Four portable/data checks pass: **93 tests total**.
- Production TypeScript/Vite build passes.
- Local Worker/D1 integration passes, including actual custom scenario publication and regional deployment arrival.
- Browser exercised invalid coordinate rejection, preview, public warning publication, cancellation, refund, withdrawal and retained resolved history. The editor was also reviewed at 390px width; the final desktop layout keeps clock controls above the editor. The repair-priority selection was checked to update its effect description.
- The complete ZIP is checked for CRC errors, checksums and all 1,000 catalogue IDs; core tests are repeated from extracted source.

The cloud test browser cannot render WebGL terrain. Existing terrain schema tests and the 2D fallback remain available. Native Windows double-click/file association and a fresh Windows installation are not certified here. The portable HTML is tested as the exact same bytes served locally.

## Remaining scope

The updated `backlog/IMPLEMENTATION-STATUS.csv` separates implemented, partial and pending work. Dynamic infrastructure networks, route-based evacuation, regional mutual aid, live-video infrastructure, calibrated economics, complete global city data and event rehearsals remain outside this release. This is not an event-readiness certification.

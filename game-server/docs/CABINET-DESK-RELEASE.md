# Cabinet desk · v0.6.0

The World overview now contains a cabinet priorities panel: the top three items by urgency, expandable to the complete list. The same component is available in the cabinet briefing modal. Cards link to Economy, Diplomacy or Crisis centre.

Included rules: own regional forecasts, active incidents and weakest service, low food/medicine/fuel below 10 RU, treasury below 10 BU, incoming unexpired proposals, outstanding incoming aid and loans. Empty stocks, services below 50, next-tick treaty expiries, overdue/next-tick loans and arrears take urgent priority. These are transparent simulation thresholds, not real-world predictions. Alerts recalculate from confirmed game state; resolved incidents, delivered aid and expired proposals disappear. Other countries' private financial balances are not used. A closed session is labelled for final review.

103 automated tests passed, including six briefing tests covering priorities, privacy, expiry, arrivals, arrears and non-mutation. Four portable/intelligence checks passed. TypeScript and production build passed. Local Worker/D1 smoke passed. Desktop browser verified the restored game at tick 12, two urgent reserve alerts, a recovery service card, economy/crisis shortcuts and the visual layout. Mobile CSS is included but this release was not separately browser-tested at a mobile viewport. This is not an exhaustive all-screen audit.

Full source, portable HTML, data, assets, tests and deployment files remain included. No dependency or simulation-balance changes. No save migration needed. Maps require internet; 3D requires WebGL. Multiplayer requires the server edition and backend setup. The large geographic bundle still produces a build-size warning. The 1,000-item ledger remains partially implemented.

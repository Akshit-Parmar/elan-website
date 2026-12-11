# Admin control room · v0.8.0

## Where to find it
Open **Admin control room** in the sidebar. In the portable practice file you are the organiser. In a shared server room, the room creator/organiser has this role; other cabinets cannot call admin commands. Existing clock, scenario authoring, directive review and session access controls remain on this page.

**Go Live** is now visible above the news ticker and in Newsroom (previously labelled Presidential address). The shared server edition retains camera preview and live addresses. The double-click practice file clearly explains that it cannot transmit live video to other computers and offers written statements. Camera permission is still required; no camera is turned on remotely.

## Country inspector
Select any of the ten simulation countries. Overview shows reserves, welfare, trust, employment, power, projects, loans, treaties and regional incidents. Activity shows submitted commands from the rolling 500-action room record. Messages shows in-game correspondence and directives for that cabinet. This is not surveillance of browser screens, unsent drafts, or delegates outside the game. Bots' automatic decisions are reflected in news and incident timelines rather than human command receipts.

## Consequences
Select a metric, enter a signed change and a reason, then Review consequence and Apply consequence. Treasury, food, medicine, fuel, materials, welfare, trust, employment and power are supported. Each change must be non-zero and at most 100 in either direction. Resources cannot become negative; indices stay within 0–100. The latest state is checked at submission. Consequences publish a public ruling containing before/after values and the reason. Admin history retains up to 500 rulings; reaching that limit blocks further rulings rather than deleting history. Correct mistakes with a new explained ruling; there is no silent deletion. Closed sessions reject new consequences.

## Broadcast moderation
Pause broadcasts for a selected country with a reason. This ends its current broadcast announcement and prevents new starts. Enable broadcasts restores permission; existing two-tick cooldown still applies. These decisions are recorded. This does not disable the user's device camera through operating-system settings.

## Validation and limits
112 automated tests and four portable/intelligence checks passed. New tests cover delegate denial, selected-country changes, duplicate request protection, invalid values, broadcast blocking/restoration, closed sessions and old-save migration. Local Worker/D1 integration verified an unauthorised participant consequence was rejected and organiser consequence/broadcast settings persisted. Production build and TypeScript passed. Browser verified US selection, welfare reduction from 72 to 67, ruling history, broadcast pause and the Go Live local explanation. Live camera transport across two physical computers was not tested. Mobile layout and all pre-existing screens were not exhaustively retested. Existing WebGL, internet-map, data-coverage and backend deployment limitations remain. No dependency changes; the geographic bundle still triggers a build-size warning.

Admin changes are confined to game state, not general website text/image editing, credential management or cabinet impersonation. The 1,000-item backlog remains partly implemented.

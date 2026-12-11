# Game audit — 9 December 2026

## Scope and evidence
Reviewed source for all main screens and action handlers, exercised the local HTML in the connected Chrome preview, ran the automated suite and real local Worker/D1 integration test. This is not a claim that every possible state, device or network has been tested.

| Screen | Checks performed |
|---|---|
| World overview | Street/strategy switch, country selection, layer controls, coordinate validation and marker, reset/recenter, linked country panel |
| My country | Census search for Kolhapur, town inspection, demographics and sex filter, safety and coverage tabs; source/download handlers reviewed |
| Economy | Borrowing submitted, medicine import preselection and proposal, budget slider/save, tax confirmation, debt schedule |
| Development | Category filter, clinic authorisation, construction slot update; cancel/refund and prerequisites covered by engine tests |
| Diplomacy | Countries and treaty list, peace proposal, agreement activation at settlement; message/accept/reject handlers reviewed and server/engine access tests |
| Crisis centre | Emergency response submitted, duplicate response disabled, directive submitted |
| Newsroom | Statement publication, updated ticker, national channel/filter handlers reviewed; local broadcast explanatory dialog and statement shortcut |
| Council | Relief contribution, motion submission, Yes vote recorded; vote choices share the same handler |
| National record | Scores, trajectory and receipts rendered; JSON export handler reviewed and object URL lifecycle fixed |
| Organiser | Manual tick, run/pause, directive review, monitor and session controls |
| Field guide/session | Dialog open/close, local edition explanation; narrow-screen access restored |
| Authentication/backend | Automated create/claim/login/logout, cookie and scope checks; real local D1 create, cabinet join, assets, project, statement, settlement and closed allocation |
| Saves | Existing local save reloaded; malformed-file rejection and decision/settlement round-trip covered by new tests |

## Fixed
- Imports now select the clicked resource and carry accessible resource names.
- Default counterparty cannot be the player's own cabinet, including Japan.
- Peace proposals disable irrelevant quantity/price validation.
- Pending budgets remain visible after state reload rather than reverting to the old budget.
- Country extent resets the viewport even when the selected country has not changed; retry restores the focus marker.
- Manual coordinates are labelled Inspection point rather than falsely named as the selected country's centre.
- Local live-address button explains the server requirement and offers written statements, without requesting a camera for an unsupported broadcast.
- Save files validate required world/country structures, records, numeric fields and budgets before replacement; replacement asks for confirmation. Oversized saves are rejected. Invalid stored saves no longer crash initial rendering.
- Screen navigation returns to the top; long text wraps; dialogs scroll within the viewport; narrow-screen rows and forms wrap.
- Guide, organiser and session buttons are available on narrow screens; navigation icons have accessible names.
- National-record export defers object URL cleanup so downloads can begin.

## Limits of verification
Browser checks used the packaged HTML through an HTTP preview, not Windows file-protocol execution. No physical phone test. Save file-picker/download round-trip was not directly automated; serialization and validation were tested in code. Camera/microphone capture and real peer-to-peer delivery across two separate devices were not exercised. The local HTML intentionally cannot provide multiplayer video. Cloudflare production deployment was not performed; deployment files and real local Worker/D1 runtime were checked. External map and source availability remains dependent on internet/provider services.

Competition calibration, background settlement without an organiser browser and managed media infrastructure remain documented development work, not regressions fixed by this audit.

## Final checks
Production TypeScript/Vite build passed. 47 engine/API/auth/data/save tests and 4 intelligence/portable-output tests passed (51 total). Real local Worker/D1 integration passed. Dependency audit reports zero known vulnerabilities. Narrow-screen 390px iframe review verified no page horizontal overflow and restored organiser navigation.

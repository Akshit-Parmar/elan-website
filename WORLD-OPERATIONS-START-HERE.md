# Élan — shared world clock, crises and construction

This is the complete website source package. It has not been pushed or deployed by the assistant. Replace matching repository files, commit and push, and wait for both the website Worker and Crisis Command Worker to deploy. Keep both Workers. No new credentials or database migration are required for this update.

## First use

1. Open the game through the existing Élan admin portal. Open **Admin control room**.
2. Find **World operations → Simulation clock settings**. Keep the game paused.
3. Set a fictional starting date/time (UTC), and choose 1, 2, 5 or 10 real minutes per simulated hour. Default: five real minutes per simulated hour.
4. Select **Enable shared world clock**. Existing room progress stays intact; existing tick numbers become simulation-hour offsets. Old rooms do not switch automatically. The old 24-round ending no longer applies once this mode is enabled.
5. Prepare crises and team assignments while paused. Use **Run** when active play starts and **Pause** for breaks, overnight and at session end.

The game Worker configuration includes a one-minute Cloudflare scheduled trigger. This advances running rooms without an open browser. Authenticated game requests also settle due hours. Concurrent work is protected by the room version, so a world hour cannot be applied twice. A schedule can be processed after its exact wall-clock deadline because of scheduler/network latency; the simulation clock remains authoritative. After more than 120 missed simulation hours, the system pauses rather than applying a large uncontrolled backlog. Live deployment must be checked after your push; local tests cannot establish that Cloudflare has deployed its trigger.

A real minute and a simulation hour are different. The world clock displays the conversion and UTC simulation date. One simulation hour applies one existing economy settlement. This is a simplified exercise economy, not a forecast of real-world hourly production or engineering time. Test pacing with a small practice group before the event.

## Create a crisis

Use **Create a crisis** in World operations:

- Choose one of 12 templates: oil disruption, food disruption, banking crisis, trade embargo, cyberattack, epidemic, diplomatic breakdown, flood, storm, earthquake, heatwave or wildfire.
- Select directly affected active countries (or all), severity and an editable participant announcement.
- Pick the simulation date/time, expected duration and an exact time or a 1/2/4-hour forecast window. Scheduling is hourly; entered times round up. The actual time within a window is selected once on the server and hidden from participant forecasts.
- Select public warning, affected cabinets only, or surprise. Surprise events are absent from participant API responses and public news before impact. All cabinets see public news once impact begins.
- Optionally search for a place or click an inland location on the map. Coordinates are filled automatically. Whole-country incidents need no coordinates. Local protection requires a pinned incident.
- **Preview crisis effects → Schedule crisis**. The preview lists direct and indirect per-hour losses before local protection. Spillover uses current in-game agreements, reserves and debt; it does not invent real-world import dependencies. Unexposed countries get public developments and retain diplomacy/trade choices rather than arbitrary damage.

Each cabinet sees only its own detailed impact briefing. Organisers see all briefings. Cabinet decisions remain voluntary: the system describes consequences, not instructions to contact a particular country. A custom title/announcement does not create a new physical model; it uses the selected template's stated rules.

Under **Update or end a crisis**, send a bulletin, change severity, extend duration, or end it with a recorded reason. Ending stops new crisis losses; it does not refund spent resources or erase the history. Recovery follows existing economy/response mechanics. Do not confuse new world crises with the older regional templates, retained under **Legacy regional scenario editor** and **Regional response desk and earlier scenarios**.

## Build on the map

Cabinet Finance and Science seats can approve/cancel construction; organisers can build for any active country. Other seats can view their country's sites but cannot approve them through the server.

Choose a temporary flood barrier, permanent flood defence, emergency shelter, field hospital or emergency power station. Search a place or select a point inside the country. Review cost, materials, simulation-hour duration, protection radius and limits, then approve.

- Costs are deducted once at approval. Cancelling an unfinished site does not refund committed resources.
- Construction advances hourly while the world runs. Power below 25 delays work; the reason is shown.
- The map shows construction markers, progress, estimated completion and small animated worker symbols. Reduced-motion settings suppress animation.
- Completed sites remain visible. Flood defences use schematic wall markings; the 3D view includes schematic extruded flood defences. These are exercise graphics, not surveyed building geometry or hydrological models.
- Local protection activates only after completion, within the project's stated radius, for matching hazards. Combined building protection is capped at 65%; a wall cannot eliminate a severe flood or protect a whole country.
- Temporary barrier: 3 simulation hours, 5 km radius, 35% protection. Permanent defence: 72 hours, 15 km, 55%. Shelter: 4 hours, 10 km, 15%. Field hospital: 8 hours, 15 km, 25%. Emergency power: 6 hours, 8 km, 25%. These are deliberately simplified exercise values.
- Private construction records remain restricted to the owning country and organisers. A clock speed change preserves remaining simulated work; pausing freezes time, but cabinets can still submit planning actions.

## Verification and limits

Automated checks cover old save compatibility, dates, pause/fraction accounting, server-only advancement, concurrent settlement, missed-time safety, private forecasts, spillover, construction costs/delays/cancellation/locality, save validation and cabinet permissions. Browser checks cover enabling the clock, crisis preview/publication, place search, building approval/completion markers, participant controls and mobile width. Game and website production builds pass.

The full live Cloudflare timer and live 3D provider rendering have not been verified by this package. Source-map coverage remains OpenStreetMap-based; it cannot promise every Google Maps listing. The new visual structures are schematic; this is not a full city-builder with individual worker pathfinding, detailed engineering or fluid simulation.

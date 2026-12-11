# Local exploration release — 9 December 2026

## Included
- Click visible city, town, village, hamlet, suburb and neighbourhood labels to inspect their location. Zoom in to reveal smaller settlements. Labels use OpenStreetMap data through OpenFreeMap/OpenMapTiles.
- Click inside a state/province at regional zoom to inspect it, or select it from the region menu. The ten playable countries include 242 first-level administrative features in total. India includes 36 states/union territories.
- Other countries request a geoBoundaries first-level snapshot on demand. Availability varies; missing data is reported explicitly.
- Country briefs remain public. Selecting a foreign place does not change the player's cabinet or grant control.
- Local profiles show name, settlement type, coordinates, administrative context, sources and data vintage. Indian city/town profiles now match the bundled Census 2011 directory by country, administrative state, exact normalised city name and a small explicit alias table. A unique full municipal corporation record is preferred. Partial records, outgrowths and unresolved duplicate names require a boundary choice; they are never summed. Villages and neighbourhoods do not inherit nearby town totals. The existing India census explorer remains available separately.

## Coverage and limits
This is geographic inspection, not a complete government registry. Not every village worldwide is guaranteed to exist in the source map. Municipal and village boundary polygons are not supplied; settlement labels are reference points. Crisis effects remain country-level.

The geoBoundaries geometries are generalised snapshots and are not authoritative boundary adjudications. Metadata and licenses for each country are retained under data/admin1-sources. India metadata reports 2011 as its reference year, although its source geometry contains later administrative divisions. Do not describe it as a verified 2026 administrative register.

The optional name search uses Photon only on explicit submission, with a request interval, bounded cache, timeout and cancellation. Its public demo is intended for occasional searches, with no availability guarantee. In this release's browser checks the service timed out: direct label clicks, region selection and map navigation continued working. Use a provisioned geocoder for an event-scale deployment. Search terms and selected country are sent to Photon. No cabinet/private game data is sent.

## Sources
- https://github.com/komoot/photon (demo service limitations and self-hosting)
- https://github.com/komoot/photon/blob/master/docs/api-v1.md
- https://www.geoboundaries.org/api.html
- https://github.com/wmgeolab/geoBoundaries/tree/main/releaseData/gbOpen
- Runfola et al. (2020), geoBoundaries, PLOS ONE 15(4):e0231866.
- Per-country boundary metadata includes original sources and license.

## Rebuilding boundaries
The shipped snapshot requires no Python at runtime. To refresh it, install Python shapely and run scripts/build-admin1.py. Review changed source vintages and boundaries before shipping.

## Validation
Production TypeScript/Vite build; existing engine, API, auth, save, geography and terrain tests; new local-places tests; portable intelligence tests. Browser checks: Maharashtra region highlight, Mumbai city, Lonavala town, Aundhe village, Tokyo prefecture, foreign public-access badge, source details. Browser WebGL was unavailable, so these interactions were verified in the automatic shaded-relief renderer; 3D source changes received build/schema checks, not visual GPU verification.

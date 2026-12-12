# Atlas workspace coverage — 11 December 2026

## Implemented workflows

- Street atlas with mapped roads, paths, buildings, waterways and labels, subject to map-provider coverage. 3D terrain remains an optional lazy-loaded view.
- Search settlements or infrastructure. Select mapped facility labels or facility search results to inspect type, coordinates and source. Capacity and operational status are explicitly unknown/unverified; regional scenario damage does not establish individual facility damage.
- National indicator browser: 41 World Bank series, sourced observation years/units and older-data warnings. Ten game countries also have sourced 2026 Global Peace Index scores/ranks. Peace scores are national, not village scores.
- History requests load on demand from World Bank for 2000–2025. Comparisons use common years only, retain zero values and exclude missing values. Exact tables accompany plots. Missing observations are not interpolated. Definitions and source revisions may still limit comparability.
- Official local records are selected explicitly by country, state and name. They are not silently matched to map extents or modern administrative boundaries.
- Scenario incident selection shows existing exercise exposure/displacement, service and deployment state. These are simulated game outcomes, not real-world forecasts or measured hazard footprints. Response controls use existing permissions.
- The delegate starts on their assigned country. Up to 30 locations are stored on this browser for the cabinet/room, without private notes. They do not sync between devices. Desktop keeps the map alongside the dossier; narrow screens stack content.

## Local sources

### United States

22,678 state, county and incorporated-place records from Census Population Estimates, Vintage 2025. Six annual July 1 estimates (2020–2025) share that vintage. This is population coverage, not every government statistic; census-designated places and minor civil divisions are not included.

Source: https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/cities/totals/sub-est2025.csv

Rebuild: `python scripts/build-local-data.py /path/to/sub-est2025.csv`.

### India

6,663 official state, district and subdistrict total records from Census 2011 PCA, with population, male/female population, children aged 0–6, households, literate population aged 7+ and workers. These retain historical 2011 boundaries. The existing 8,397 town records are also retained; source-defined towns, parts and outgrowths must not be treated as uniquely matched modern villages.

Regional source: https://censusindia.gov.in/nada/index.php/catalog/42559/download/46185/2011-IndiaStateDistSbDistTwn-0000.xlsx

Rebuild: install pandas/openpyxl, then `python scripts/build-india-regions.py /path/to/workbook.xlsx`.

Other countries do not yet have verified local statistical datasets in this package. National values are never divided or relabelled to invent local statistics. Local birth/death rates, peace indices and live infrastructure capacity are not supplied by these datasets.

## Maintenance and loading

`python scripts/refresh-indicators.py` retrieves national observations and retains the matching raw World Bank responses. Failed retrieval prevents the snapshot replacement. `node scripts/build-atlas-data.mjs` generates country-specific data, regional geometry, local-record files and a coverage report under public/atlas-data. The normal build runs this step automatically.

The weekly GitHub workflow creates a review artifact, including raw responses; it does not commit or deploy updated values. Review and incorporate the artifact as a consistent set before publishing. Local census files and peace scores need separate source review and are not automatically refreshed by WDI.

Data requests have loading, retry and timeout handling; map and search depend on third-party coverage/availability. No offline or worldwide completeness guarantee is made.

## Verification

Production build and TypeScript checks; game/access/source regression suites; browser checks with controlled fixtures for assigned-country start, history/common-year comparison, scenario panel, US/India record selection, facility search, bookmark persistence, mobile width and unavailable map tiles. Fixture-based tests do not prove live third-party availability or production deployment. After pushing, verify both Cloudflare deployments and authorised/unauthorised access on the live domain.

## Map reliability, access and organiser update

Local records are split by state: a small country index loads first, followed by the selected state. The legacy town dataset is fetched separately only for India. Building polygons can be selected on both street and 3D maps; unnamed footprints are described as mapped buildings, with no invented occupancy or capacity. The map has a direct city/place search field.

Map tiles, fonts and elevation use fixed-provider proxy paths under /crisis-command/map/, with browser/edge caching and upstream timeouts. These endpoints contain public geographic data only. Game sessions, local-record endpoints and team actions retain their access checks. The map still depends on upstream coverage, network availability and WebGL support; retry and relief/street options remain available.

Participants receive only their own cabinet's regional operational records. Local statistical file requests for other countries are rejected server-side, and the UI offers public geographic exploration without foreign dossiers. Organisers retain all-country inspection. Public aid requests retain only the destination/status/transport information needed to offer assistance; foreign deployment boards, service scores and internal logs are not transmitted.

Admin control room now includes five-seat team assignment, verified account email matching, registered attendee selection, per-country readiness and event opening/closing. It uses the existing elan_crisis_control authority, not a second identity or team database. Existing registration/payment conditions still apply. Staff permissions remain in website admin, linked from this panel.

Scenario Studio supports situation bulletins and forecast revisions. Forecast intensity, timing and exposure can change only before impact, with no committed responses. All changes require an explanatory note and are recorded in the incident log/news. Active impacts cannot be silently rewritten. Existing pause/run, manual tick, consequences, broadcasts and directive-review controls remain available.

## Panel-loading correction

The atlas controls are included in the initial UI. The street renderer starts loading immediately, and country-outline JSON is fetched independently rather than blocking renderer code. A loading/error boundary offers recovery if a renderer bundle is delayed or unavailable. Browser tests deliberately withhold country outlines and verify that the map container mounts first.

Concurrent requests using the same session share only the currently pending authority check; there is no persisted authorisation cache. Later requests revalidate. Successful fingerprinted JS/CSS responses use private immutable browser caching. API responses, local records and authenticated HTML retain no-store. Missing bundles cannot fall through to HTML with a successful script response.

### Tile latency update — 12 December 2026

Both renderers now use the same verified, pinned OpenFreeMap release in `app/mapSource.ts` and start geographic requests without a serial TileJSON fetch. The compatibility `/map/planet` endpoint remains for older clients. Review `MAP_SNAPSHOT` when adopting a new provider release; a versioned URL deliberately keeps cached geography stable.

The map proxy streams upstream `Content-Encoding` unchanged for binary resources; rewritten JSON must not retain that header. Dated vector paths receive immutable one-year browser caching. `worker/site.mjs` additionally caches only successful public geographic responses at the website edge; private game state, access, records and HTML bypass it. Both Workers must be redeployed. The map cache contains no participant records.

Street tiles use a one-tile buffer and idle updates to avoid fetching large offscreen areas during panning. The initial renderer has a 12-second recovery notice. These changes remove avoidable overhead, not the cost of downloading uncached geographic detail. Measurements from the diagnostic environment are not a guarantee of participant latency.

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

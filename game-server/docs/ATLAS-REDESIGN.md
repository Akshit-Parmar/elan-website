# Élan Atlas — public world intelligence

Terrain note: this describes the preceding atlas release. TERRAIN-RELEASE.md supersedes its point-symbol-only terrain limitation.

## Included
- Country/province borders, river lines and names, lakes, land cover, peak symbols and labels, progressive roads/railways/buildings, layer toggles and a visual key.
- Geographic country selection, with 242 Natural Earth country/territory features. Selection opens public profiles without changing cabinet permissions or game resources. The dropdown also reaches small islands that are difficult to click.
- Overview, Society and Security tabs. Twelve World Bank series: population, GDP, GDP/person, growth, inflation, unemployment, urbanisation, life expectancy, intentional homicide, military personnel, expenditure in dollars and expenditure/GDP.
- Every available observation includes year, unit and source link. Missing observations say Not reported. Hover on a figure for the unabridged value. These are not live statistics or simulation scores.
- Nuclear possession uses a clearly dated January 2025 SIPRI assessment. Nine states are listed: US, Russia, UK, France, China, India, Pakistan, North Korea, Israel. Hosting and extended deterrence are not independent weapons ownership or launch authority. This release adds public information, not nuclear gameplay actions.

## Sources and update process
World Bank WDI API, latest non-empty observation per country and indicator, retrieved 9 December 2026. Original JSON responses are in data/world-raw. Rebuild with python scripts/research-world.py. Some series, especially personnel, lag many years. Personnel includes qualifying paramilitary forces and must not be labelled army-only strength.
- https://data.worldbank.org/indicator/MS.MIL.TOTL.P1
- https://databank.worldbank.org/metadataglossary/world-development-indicators/series/MS.MIL.TOTL.P1
- https://www.sipri.org/yearbook/2025/06
- https://openmaptiles.org/docs/schema/
- https://www.naturalearthdata.com/about/terms-of-use/
- Natural Earth 1:50m countries: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson

Natural Earth is public-domain generalised geographic data for selection, not a cadastral map or assertion about sovereignty. OpenFreeMap/OpenMapTiles/OSM supplies detailed rendered features; their boundaries can differ. Mountain symbols are point features, not 3D terrain, contour lines or elevation shading. Geographic completeness depends on provider data and zoom. No promise of every road, lake or peak is made.

No verified global peace-index table, army/navy/air-force equipment inventory, military readiness assessment or secret government records is supplied. Homicide is a specific public-safety indicator, not an overall crime or peace score. No values are fabricated to fill gaps.

## Validation
TypeScript production and portable builds pass. Geography tests exercise country clicks including non-playable France/Nepal/Russia and Australia, holes, wrapped longitudes, unique identifiers and source/observation fidelity. Browser review checks map clicks, profile tabs, river visibility, country dropdown, mouse-wheel zoom and visible mountain/river/road rendering. A 390px iframe review confirms stacked cards and no document horizontal overflow. Windows file://, physical devices and every individual map tile have not been directly tested.

Final checks: 52 core/API/data/geography/save tests and 4 intelligence/portable tests passed (56 total). Production and single-file builds passed. Browser verification also covered corrected Australia, full-map link tracking the viewport and country reset.

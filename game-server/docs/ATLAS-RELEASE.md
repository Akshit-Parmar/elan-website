# India atlas edition · 9 December 2026

Open the accompanying Elan-Crisis-Command-Open-and-Play.html directly in Chrome or Edge. No command line or installation. Internet is needed for street-map tiles and source links. Saved census/statistical data, the strategy map and local bot game are embedded. Export your previous save before replacing the file; import it with Load save if necessary. Local browser storage may be isolated by file location.

## Added
- Cream cartographic surface, teal cabinet panels, copper accents and the existing Élan logo.
- Leaflet 1.9.4 with Protomaps Canvas 2D rendering and OpenFreeMap vector tiles, visible attribution, click-to-inspect coordinates, geographic coordinate entry, 12 Indian city shortcuts and world navigation.
- Search/filter/paginate 8,397 Census PCA town-level source records. These include overlapping source definitions, outgrowths and parts. Do not sum the directory as a national urban total. Names, jurisdictions and boundaries reflect 2011.
- Each local record supplies population, male/female counts, children aged 0–6, households, literate persons and workers. Counts are not current estimates.
- Latest available WDI national age shares (2025), historical Census 2011 age distribution, intentional homicide rate (2022), and IEP GPI rank (2026). Every metric exposes source and date.

## Limits
- Single-file edition remains India versus bots on one computer. Shared cabinet rooms and live camera broadcasts require the server edition.
- Map inspection points do not create crises. Game effects remain country-level. The census records have not been linked to geographic boundary polygons; affected population cannot be inferred by clicking a location.
- No verified current Gen Z/millennial totals, comprehensive crime tables, live road closures, hospital capacity or private government records.
- Other nine countries retain national economic baselines; India is the first detailed directory.
- OpenStreetMap is a community-maintained map with variable completeness and best-effort tile availability, not an official guaranteed inventory of every road. Never prefetch or bulk-download its tiles. For an event deployment, choose a tile service appropriate to expected load and its terms. See https://operations.osmfoundation.org/policies/tiles/ .

## Verification
Production TypeScript/Vite build passed. Existing 44 engine/API/auth/data checks passed. Four additional checks cover town arithmetic, age distribution reconciliation, raw WDI matches and portable map styling. Browser checks covered rendered Pune roads, coordinate inspection, Kolhapur search/detail, demographic and public safety tabs. No physical Windows-machine test was available. Dependency audit after adding Leaflet: zero known vulnerabilities.

## Data reproduction
`scripts/research-intelligence.py` downloads town PCA and WDI records. `data/raw/age2011.xls` is the unchanged ORGI C-14 download from https://censusindia.gov.in/nada/index.php/catalog/1541/download/4618/DDW-0000C-14.xls . `scripts/extract-intelligence.py` extracts JSON (requires pandas, openpyxl, xlrd). Original raw files are included. GPI rank was manually verified against IEP's 2026 report, India country discussion, and is not an API feed.

## Tested map replacement
Both portable and server editions now use OpenFreeMap vector tiles rendered with Canvas 2D. No WebGL, hosted iframe or direct requests to the OpenStreetMap standard tile server. TileJSON resolves the current versioned tile URL. Loading errors provide a retry control. Internet remains required.

Browser QA used the exact generated HTML over an HTTP preview: Pune street-level roads, buildings and labels; zoom controls; panning; click coordinates; switching to Kolhapur. Map rendered successfully without browser-setting changes. The test environment does not permit file-protocol navigation, so Windows double-click execution was not directly tested. Separate HTTP HEAD checks with Origin: null and no Referer confirmed HTTP 200 TileJSON and vector-tile responses with wildcard CORS.

Production build and 48 automated checks passed. Updated dependency audit: zero known vulnerabilities.

Worldwire displays up to eight recent game headlines in a continuous crawl, with TV-style red branding, pause/resume, hover/focus pause, reduced-motion support and a Newsroom button.

## Cartography and layout refinement
Country labels at overview scale; state labels at regional scale; cities, neighbourhoods, roads and selected POIs appear progressively. Collision padding reduces label crowding. Borders and roads use quieter styling. Buildings start at zoom 16; selected POIs at 17. Canvas rendering and existing data source unchanged.

Toolbar controls and panel statistics use aligned grid columns. Radar cards no longer stretch to a mostly empty equal-height panel. Compact focus overlay obscures less of the map. Responsive stacking retained. News ticker uses measured text width for a consistent 75 CSS pixels per second, with repeated short feeds to prevent empty gaps. Pause and reduced-motion support retained.

Validation: production build, 44 game/API/auth/data tests and 4 intelligence/portable-output tests passed. Browser preview confirmed country overview, Pune detail, panel alignment and ticker running/paused states. Final measured ticker width 4218px / 2 / 28.12s = 75px/s. No Windows file-protocol test performed.

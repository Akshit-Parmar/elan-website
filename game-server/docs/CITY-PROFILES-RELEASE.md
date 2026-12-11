# City profile update — 9 December 2026

The previous map panel showed a place name and technical metadata even where the game already contained usable census data. The new panel connects matched Indian cities/towns to those records and presents Overview, People and Details tabs.

## Changes
- Population, households, children aged 0–6, male/female population, sex ratio, literate residents, literacy rate and main/marginal workers.
- All census figures explicitly dated 2011; no fabricated current estimates.
- Literacy denominator excludes ages 0–6. Work participation is not labelled unemployment.
- Exact normalised state/name matching with explicit aliases (including Ahmedabad/Ahmadabad). Country and settlement-type guards prevent foreign cities, villages or neighbourhoods inheriting city totals.
- Prefer a unique complete municipal corporation record. Otherwise require a record choice when ambiguous; never add partial records together. Alternative boundaries remain available in Details.
- Technical notes are collapsed under Sources & data notes. Required basemap attribution remains visible on the map.
- Quick-location city selection now opens the city dossier directly. The map label reflects the inspected place. City changes reset tabs, record choices and scroll content.

## Validation
64 automated engine/API/auth/data/save/geography/terrain/local/city tests passed, plus 4 portable intelligence tests. Production TypeScript/Vite build passed.
Browser: Ahmedabad map click and quick selection, population 5,577,940, 1,179,823 households, 621,034 children, literacy 88.3%, People and Details tabs, alternate census boundary selection, Pune municipal record, city-switch reset, collapsed notes, 390px layout. All main navigation screens opened. These checks do not assert that every possible control and scenario is bug-free.

## Remaining coverage limits
City statistics use the bundled Indian town census, not a worldwide government database. Complete village statistics, city GDP/crime/health facilities, generation counts and current city estimates are not supplied. Unmatched places show an explicit coverage message. The external Photon search availability issue remains; map clicks and quick locations do not depend on Photon. 3D visual GPU checks were unavailable in this browser; shaded-relief interaction checks and 3D schema/build checks passed.

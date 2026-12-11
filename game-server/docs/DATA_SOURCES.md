# National baseline research

Retrieved 9 December 2026. Source: World Bank World Development Indicators. The API uses `mrnev=1` to request the most recent non-empty observation for each country/indicator. Data is stored at full returned precision; presentation rounds it. No future values are interpolated, and missing observations must remain missing.

Each value includes a source URL, indicator ID, unit, year, retrieval date, source update date and any returned status/footnote. Different countries and series can refer to different years. GDP in current US dollars is nominal annual output; real GDP growth is a separate series. Statistics may be revised. A blank observation status is not proof that a figure is an unmodelled final count.

## GDP and population snapshot

| Country | Nominal GDP (US$ trillions) | GDP year | Population (millions) | Population year |
|---|---:|---:|---:|---:|
| India | 3.956 | 2025 | 1463.87 | 2025 |
| United States | 30.770 | 2025 | 341.78 | 2025 |
| United Kingdom | 4.003 | 2025 | 69.49 | 2025 |
| Japan | 4.435 | 2025 | 123.37 | 2025 |
| China | 19.498 | 2025 | 1406.59 | 2025 |
| United Arab Emirates | 0.552 | 2024 | 11.51 | 2025 |
| Saudi Arabia | 1.277 | 2025 | 36.97 | 2025 |
| Brazil | 2.280 | 2025 | 212.81 | 2025 |
| South Africa | 0.427 | 2025 | 64.75 | 2025 |
| Australia | 1.799 | 2025 | 27.61 | 2025 |

## Series

| Indicator | WDI code | Unit |
|---|---|---|
| [Nominal GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD?locations=IN) | `NY.GDP.MKTP.CD` | current US$ |
| [Population](https://data.worldbank.org/indicator/SP.POP.TOTL?locations=IN) | `SP.POP.TOTL` | people |
| [Real GDP growth](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG?locations=IN) | `NY.GDP.MKTP.KD.ZG` | % annual |
| [Consumer price inflation](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=IN) | `FP.CPI.TOTL.ZG` | % annual |
| [Unemployment (ILO modelled estimate)](https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS?locations=IN) | `SL.UEM.TOTL.ZS` | % of labour force |
| [Access to electricity](https://data.worldbank.org/indicator/EG.ELC.ACCS.ZS?locations=IN) | `EG.ELC.ACCS.ZS` | % of population |
| [Life expectancy at birth](https://data.worldbank.org/indicator/SP.DYN.LE00.IN?locations=IN) | `SP.DYN.LE00.IN` | years |
| [Current health expenditure](https://data.worldbank.org/indicator/SH.XPD.CHEX.GD.ZS?locations=IN) | `SH.XPD.CHEX.GD.ZS` | % of GDP |
| [Military expenditure](https://data.worldbank.org/indicator/MS.MIL.XPND.GD.ZS?locations=IN) | `MS.MIL.XPND.GD.ZS` | % of GDP |
| [Urban population](https://data.worldbank.org/indicator/SP.URB.TOTL.IN.ZS?locations=IN) | `SP.URB.TOTL.IN.ZS` | % of population |
| [Internet use](https://data.worldbank.org/indicator/IT.NET.USER.ZS?locations=IN) | `IT.NET.USER.ZS` | % of population |
| [Agriculture, forestry and fishing value added](https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS?locations=IN) | `NV.AGR.TOTL.ZS` | % of GDP |
| [Exports of goods and services](https://data.worldbank.org/indicator/NE.EXP.GNFS.ZS?locations=IN) | `NE.EXP.GNFS.ZS` | % of GDP |
| [Imports of goods and services](https://data.worldbank.org/indicator/NE.IMP.GNFS.ZS?locations=IN) | `NE.IMP.GNFS.ZS` | % of GDP |
| [GDP per capita](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD?locations=IN) | `NY.GDP.PCAP.CD` | current US$ |

## Primary references

- [World Bank GDP metadata](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NY.GDP.MKTP.CD)
- [World Bank API query documentation](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581)
- [World Bank data terms of use](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets)
- Individual data pages and exact API request URLs are retained beside every observation in `data/country-baselines.json`.

## What these figures do not establish

Current-dollar GDP is not a government budget, borrowing capacity or treasury balance. Published civilian health expenditure includes more than a government ministry's budget. Military expenditure as a share of GDP is not a readiness score. Electricity access is not generation capacity. Inflation, unemployment and public trust should not be combined without an explicit economic model.

For that reason this release presents sourced baselines alongside explicitly labelled game variables. It does not invent actual treasury cash, public trust polling, classified resource reserves or national crisis readiness. BU/RU policy costs and simulated scores need calibration and playtesting before they can be represented as realistic country-specific mechanics.

## Reproducibility

`data/raw/` contains all 15 original API responses. `data/country-baselines.csv` is the flat export, and `public/country-baselines.json` is the downloadable browser copy. Run `python scripts/research.py` from the project root to refresh; review years and availability before rebuilding and committing a new scenario snapshot.

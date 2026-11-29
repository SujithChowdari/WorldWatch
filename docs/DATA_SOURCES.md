# Watch The World data sources

Watch The World reads public feeds used by the OSIRIS platform for earthquakes, hotspots, weather and news. It does not expose OSIRIS reconnaissance, CCTV, aviation, scanner or sanctions tools.

| Source | What is shown | Cache | Notes |
| --- | --- | --- | --- |
| USGS 4.5 week GeoJSON | Earthquakes M4.5+ | ~90s | No damage inferred from magnitude |
| NASA FIRMS VIIRS/MODIS 24h CSV | Thermal hotspots, gridded | ~8 min | Labelled as observations, not confirmed fires |
| NASA EONET open events | Storms, volcanoes, ice and similar | ~5 min | Quakes and wildfires skipped to avoid duplicates |
| GDACS RSS | Cyclone, flood, drought alerts | ~5 min | Country taken from the GDACS country field |
| NOAA/NWS active alerts | Extreme and severe, United States | ~3 min | Area alerts use a representative point |
| BBC, Guardian, Al Jazeera, CNA, Africanews RSS | Headlines | ~5 min | No coordinates invented; articles not reproduced |
| NOAA SWPC alerts | Space-weather alerts | ~5 min | No map point. The NOAA scale is quoted, not reinterpreted |
| Named places | Conflict zones, ports and straits | none, matched to current headlines | Shown only when a headline names them. Not an incident location and not a threat score |

Country assignment uses the source’s place label (the text after the last comma, or a GDACS country name). Coordinates near a border are not assigned to a country.

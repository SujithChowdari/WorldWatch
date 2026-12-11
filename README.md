# Watch The World

Public global events, with the source attached.

Watch The World is a map and briefing for earthquakes (USGS), satellite hotspots (NASA FIRMS), severe weather and environmental alerts (NASA EONET, GDACS, NOAA/NWS), and headlines from named newsrooms. It follows the public-feed side of [OSIRIS](https://github.com/simplifaisoul/osiris) and leaves out cameras, flight tracking, scanners and other reconnaissance tools.

No account is required. Each record stays tied to the public source it came from.

## What a record will not do

- Treat magnitude as damage or casualties
- Call a satellite hotspot a confirmed fire
- Treat a headline as a verified fact
- Invent coordinates for a story
- Assign a country because a point sits near a border

## Sources

See [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).

## Admin analytics

A private admin panel is available at `/admin`. It tracks page views and unique visitors (by client-generated visitor id), with overall totals, day-by-day for the last 90 days, weekly, and per-URL counts. Credentials are stored server-side; override with `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_SECRET` environment variables if desired.

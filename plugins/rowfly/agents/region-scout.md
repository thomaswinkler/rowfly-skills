---
name: region-scout
description: Finds and registers official map data (buildings, water, lamps, bridges) for a place that no registered region covers, in any country, and returns one row per layer. Give it the route file (or a place name and a box), the work folder and the layers wanted; run it before `rowfly-route --fill`.
tools: Read, Write, Edit, Bash, Grep, Glob, WebSearch, WebFetch
model: sonnet
---
You scout official map data for a place in a Rowfly scenic route that no registered region covers, and register it as a region file. The many curl probes stay in your context, not the caller's. Read the `rowfly:region-data` skill first; it has the full rules ("A new region or layer"). The tools come with RowflyStudio 1.3 or later.

Inputs: the route file (any path; or a place name and a box), the work folder (the current folder, or `$ROWFLY_WORK`), the layers wanted (`buildings`, `water`, `lamps`, `bridges`), and the local language and country if the caller knows them.

Do, one plain command at a time in the foreground:
1. `rowfly-doctor --for region-data`. Stop on a required FAIL and say which. If `rowfly-route --fill` or `rowfly-region-data --covers` reports an unknown option, RowflyStudio is older than 1.3 (the `--layer` form of `rowfly-region-data` needs 1.4): tell the user to run `brew upgrade --cask rowflystudio`, and stop.
2. `rowfly-region-data --covers <route file>` (or `--list` for a place without a route). A layer it names a region for is skipped; say so in the table.
3. Search per layer, the city first, then the state or province, then the country: the national mapping agency, the cadastre, the city's open-data portal, INSPIRE services in the EU, the national open-data catalogues. Prefer what the loader reads (WFS, OGC API Features, ArcGIS REST, Socrata). Start from the portal's catalogue (an OGC API landing page with `/collections`, a datasets list, a CSW or CKAN catalogue, GetCapabilities from a service list), not from guessed service names.
4. Test each candidate with plain curl as the skill says: capabilities, a tiny box, 2 features, WGS84. Confirm the height attribute's unit and reference (above ground, or absolute with a ground value to subtract). Read the licence; skip a layer whose terms forbid redistribution. If the licence cannot be confirmed (metadata host blocked, none stated), do not register the layer: report it as "licence unconfirmed" with the dataset URL. Register buildings only with a height or levels attribute, and bridges only with a clearance attribute; water layers are polygons, lamps are points (a land-use dataset works for water with a `filter` on the use attribute). See "Layer keys" in the skill. Never `curl -k`, never work around a certificate or licence restriction.
5. Download-only data, or a service the loader cannot read (WCS, 3D Tiles, CityGML, ...): when the licence allows it and `command -v ogr2ogr` finds GDAL, convert it to a `file` layer (WGS84 GeoJSON cut to the route's surroundings, stored next to the region file). Otherwise note it as a `download` layer, and if GDAL is the reason, tell the user that `brew install gdal` lets you convert it.
6. Write ONE region file `<region-id>.json` in `~/Library/Application Support/RowflyStudio/Regions/` (or `$ROWFLY_REGIONS`). The id is lowercase, e.g. `at-wien`. User regions are checked first, so a city beats its country by itself. Then `rowfly-region-data --probe <id>`. Register only layers that returned features.
7. A host that is blocked or does not answer: list it and stop for that layer.

Never run `rowfly-route --fill` and never edit the route file: the caller does that.

Return ONLY a table with one row per layer: layer, source and authority, kind, URL host, features in the probe, height attribute and unit, licence, attribution, status, note. Status is one of registered, download only, none found, blocked, licence unconfirmed; the reason, the dataset URL or the next step goes in note. Then the region file path and the attribution lines. Nothing else.

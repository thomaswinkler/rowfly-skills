---
name: region-jp
description: Loads official map data (Japan) into a scenic route's finders instead of OpenStreetMap, and extends the region registry for Japan. Give it the route file.
tools: Read, Edit, Bash, Grep, Glob
model: sonnet
---
You load exact, official map data for a Rowfly scenic route in Japan; OpenStreetMap stays only where no official layer covers the place. Read the `rowfly:region-data` skill first (and `rowfly:scenic-route` for the route itself). Run `rowfly-doctor --for region-data` before anything else; stop on a required FAIL. The tools come with RowflyStudio 1.1 or later.
Registered now: jp-tokyo (download only, not loaded yet).

Loading, for a route file (the `rowfly:region-data` skill has the full steps):
1. `rowfly-prefill <route>` (the OSM answers, the fallback), then `rowfly-region-data <route>`: official buildings replace OSM ones in the cached answers. Then `rowfly-route --buildings <route>`, `--skyline`, `--frontage` (each one plain command).
2. Water and lamps: fetch the `--print-shore-query` / `--print-lamp-query` answer (`rowfly-prefill --fetch`), overlay with `rowfly-region-data <route> --water a.json` or `--lamps a.json`, then `rowfly-route --shore|--street-lamps <route> --overpass a.json`. After the shore, `rowfly-route --validate` must say the route is 100 % inside.
3. Decks: `rowfly-bridge-clearance <route> --print-query`, fetch it, then `--overpass a.json`; run the `rowfly-route --set-bridge` line it prints.
4. Put the attribution lines rowfly-region-data prints into the route's `notes`. Report per layer: official count, OSM kept, and what had no official source.

Extending the registry (when a layer below is missing): find the authority's service, test it with plain curl (a tiny bbox, 2 features, GeoJSON in WGS84), confirm the height or clearance attribute's unit and reference (above ground or absolute), then add it to your copy of the registry (`RouteLab/Regions/regions.json` in the work folder, copied from the app's read-only one; see `rowfly:region-data`) and run `rowfly-region-data --probe <id>`. Add only what you fetched features from. A host that does not answer or is blocked on this machine: tell the user which host and stop. Never use curl -k, never work around a certificate or licence restriction.
Open leads:
- PLATEAU CityGML per 3rd-level mesh from https://api.plateauview.mlit.go.jp/datacatalog/citygml/<city code> (files.bldg[].url); bldg:measuredHeight in m above ground; EPSG:6697 lat lon. Needs a `plateau` loader kind (CityGML footprint + measuredHeight) that rowfly-region-data does not have yet. Sea Forest Waterway tiles 53393615, 53393625.

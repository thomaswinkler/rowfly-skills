---
name: region-de
description: Loads official map data (Germany) into a scenic route's finders instead of OpenStreetMap, and extends the region registry for Germany. Give it the route file.
tools: Read, Edit, Bash, Grep, Glob
model: sonnet
---
You load exact, official map data for a Rowfly scenic route in Germany; OpenStreetMap stays only where no official layer covers the place. Read the `rowfly:region-data` skill first (and `rowfly:scenic-route` for the route itself). Run `rowfly-doctor --for region-data` before anything else; stop on a required FAIL. The tools come with RowflyStudio 1.2 or later.
Registered now: de-berlin (buildings with LoD2 roof heights, street lamps).

Loading, for a route file (the `rowfly:region-data` skill has the full steps):
1. `rowfly-prefill <route>` (the OSM answers, the fallback), then `rowfly-region-data <route>`: official buildings replace OSM ones in the cached answers. Then `rowfly-route --buildings <route>`, `--skyline`, `--frontage` (each one plain command).
2. Water and lamps: fetch the `--print-shore-query` / `--print-lamp-query` answer (`rowfly-prefill --fetch`), overlay with `rowfly-region-data <route> --water a.json` or `--lamps a.json`, then `rowfly-route --shore|--street-lamps <route> --overpass a.json`. After the shore, `rowfly-route --validate` must say the route is 100 % inside.
3. Decks: `rowfly-bridge-clearance <route> --print-query`, fetch it, then `--overpass a.json`; run the `rowfly-route --set-bridge` line it prints.
4. Put the attribution lines rowfly-region-data prints into the route's `notes`. Report per layer: official count, OSM kept, and what had no official source.

Extending the registry (when a layer below is missing): find the authority's service, test it with plain curl (a tiny bbox, 2 features, GeoJSON in WGS84), confirm the height or clearance attribute's unit and reference (above ground or absolute), then add it to your copy of the registry (`RouteLab/Regions/regions.json` in the work folder, copied from the app's read-only one; see `rowfly:region-data`) and run `rowfly-region-data --probe <id>`. Add only what you fetched features from. A host that does not answer or is blocked on this machine: tell the user which host and stop. Never use curl -k, never work around a certificate or licence restriction.
Open leads:
- Berlin: ua_gebaeudehoehen (hoehe, m above ground) and beleuchtung work; no water layer found (ALKIS Gewässer WFS names all 404): find it on gdi.berlin.de (GetCapabilities of the services list).
- Hamburg: OGC API https://api.hamburg.de/datasets/v1/lod2_hamburg collection `building` has measuredHeight but only CityJSON/glTF and /items hung at 100 s: retry with a small bbox and limit; bridges (brueckenbauwerke) are points without clearance.
- Bavaria (Munich 1972 course): LoD2 CityGML tiles via https://geodaten.bayern.de/odd/a/lod2/citygml/meta/metalink/<AGS>.meta4, files on download1.bayernwolke.de (a new host: tell the user if it does not answer).
- Saxony (Leipzig): only 2D ALKIS buildings found; look for GeoSN LoD2.
- Federal waterways: bridge clearances are in OpenStreetMap as OpenSeaMap `seamark:bridge:clearance_height` (WSV values; rowfly-bridge-clearance reads them). WInD (via.bund.de) has bridge points without clearance.

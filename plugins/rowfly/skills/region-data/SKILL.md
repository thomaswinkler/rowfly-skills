---
name: region-data
description: Load official (cadastre, city 3D model, survey, nautical chart) map data into a Rowfly scenic route's finders instead of OpenStreetMap, and check or extend a region's sources in the region registry. Use when building or refreshing a scenic route's buildings, water, street lamps or deck heights, or when a route is in a place with no registered region yet.
---

# Official map data for scenic routes

OpenStreetMap is the fallback only. The finders (`rowfly-route --buildings/--skyline/--frontage/--shore/--street-lamps`) read Overpass answers. `rowfly-region-data` writes a region's official features into those answers before the finders run. The app's own filters, simplification and size caps then apply unchanged.

The tools come with RowflyStudio 1.2 or later (`brew install --cask thomaswinkler/rowflystudio/rowflystudio`, macOS 15+, Apple silicon). The Python tools run by name (no `python3` prefix). They write `build/` into the current folder (or `$ROWFLY_WORK`).

## Step 0: check the tools

Run `rowfly-doctor --for region-data`. It prints OK, FAIL, WARN and SKIP lines and exits 0 when everything required is ready.
- `command not found` (for `rowfly-doctor` or `rowfly-route`): RowflyStudio is missing or older than 1.2. Tell the user to run `brew install --cask thomaswinkler/rowflystudio/rowflystudio`, or `brew upgrade --cask rowflystudio` if it is installed. Stop.
- A required FAIL line: show it, say what it asks for, and stop until the user has fixed it. WARN lines are worth mentioning but do not block.

## The tools

| Tool | What |
|---|---|
| `rowfly-route` | The route finders and editor (`--buildings`, `--skyline`, `--frontage`, `--shore`, `--street-lamps`, `--validate`, `--set-bridge`, `--print-shore-query`, `--print-lamp-query`). `--version`, `--routes-folder`. |
| `rowfly-prefill` | Fetches the OpenStreetMap (Overpass) answers a route needs and caches them; `--fetch q a.json` runs one query file. |
| `rowfly-region-data` | `--list`, `--probe ID`, the building overlay on the cached finder answers, `--water` / `--lamps` overlays on a saved answer. |
| `rowfly-bridge-clearance` | Deck heights from surveyed clearances: a region's `bridges` layer with `clearance`, then OpenSeaMap `seamark:bridge:clearance_height` in OSM. Prints the `rowfly-route --set-bridge … ,survey` command. |

The region registry (`regions.json`) lists per region: `box` where it applies, `probe` point, `layers` (`buildings`, `water`, `lamps`, `bridges`): kind (`wfs`, `ogcapi`, `arcgis`, `socrata`; `download` = noted, not loaded), URL, layer, the height or clearance attribute as an expression in metres, filters, attribution. Cities come before their country: the first region holding the route's start wins. `rowfly-region-data --list` shows what is registered.

The registry ships read-only inside the app (`RowflyStudio.app/Contents/Resources/Rowfly/RouteLab/Regions/regions.json`). `rowfly-region-data` reads `RouteLab/Regions/regions.json` in the work folder (the current folder, or `$ROWFLY_WORK`) first and the app's copy second. To add a region, copy the app's file to `RouteLab/Regions/regions.json` in the work folder and edit that copy. The copy replaces the whole app registry for runs in that folder, so keep the existing entries in it. An update of the app does not change your copy.

## Steps for a route

1. `rowfly-prefill <route>`: the OSM answers, kept as `overpass-<key>.osm.json` once overlaid.
2. `rowfly-region-data <route>`: official buildings replace OSM buildings whose middle lies in an official footprint. OSM buildings elsewhere stay. Skyline keeps official buildings ≥ 25 m and far ≥ 150 m, as their queries do. Then run `rowfly-route --buildings <route>`, then `--skyline <route>`, then `--frontage <route>`.
3. Water: `rowfly-route --print-shore-query <route>` into q, then `rowfly-prefill --fetch q a.json`, then `rowfly-region-data <route> --water a.json`, then `rowfly-route --shore <route> --overpass a.json`. The route must still be 100 % inside the water. If it is not, the official water is cut differently (e.g. under bridges): use the OSM answer (`a.osm.json`) and say so.
4. Lamps: the same with `--print-lamp-query`, then `--lamps a.json`, then `--street-lamps`.
5. Decks: `rowfly-bridge-clearance <route> --print-query` into q, fetch it, then run it again with `--overpass a.json`. Run the printed `--set-bridge` line. Fitted and typed heights stay unless `--all`. Report every fitted height more than 1 m off a surveyed clearance.
6. Put the printed attribution lines in the route's `notes`.

## A new region or layer

- Find the authority's service. Test it with plain curl: GetCapabilities, then a tiny bbox, 2 features, GeoJSON in WGS84.
- Confirm the height attribute's unit and reference: above ground, or absolute with a ground value to subtract (`"b3_h_dak_max - b3_h_maaiveld"`).
- Add the entry to your copy of the registry (see above), then run `rowfly-region-data --probe <id>`.
- Register only sources you fetched features from. Note download-only data as a `*-later` layer with `kind: "download"`.
- A host that does not answer or is blocked on this machine: tell the user which host and stop until it works.
- Never `curl -k`.
- Respect licences: no layer whose terms forbid redistribution. Boston's street lights are an example.
- The loader kinds are built into `rowfly-region-data` (`wfs`, `ogcapi`, `arcgis`, `socrata`). A service of another kind cannot be loaded; note it as a `download` layer.

WFS 2.0 boxes go lat,lon with `urn:ogc:def:crs:EPSG::4326` (`"axis": "lonlat"` for CRS84 services). OGC API and ArcGIS take lon,lat. A server that writes GeoJSON as lat,lon needs `"swap": true`.

Each country has an agent (`region-de`, `region-uk`, `region-fr`, `region-nl`, `region-ch`, `region-us`, `region-au`, `region-jp`) that knows what is registered and the open leads. For the route itself see the `rowfly:scenic-route` skill.

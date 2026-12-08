---
name: region-data
description: Load official (cadastre, city 3D model, survey, nautical chart) map data into a Rowfly scenic route's finders instead of OpenStreetMap, and check or extend a region's sources in the region registry. Use when building or refreshing a scenic route's buildings, water, street lamps or deck heights, or when a route is in a place with no registered region yet.
---

# Official map data for scenic routes

OpenStreetMap is the fallback only. The finders (`rowfly-route --buildings/--skyline/--frontage/--shore/--street-lamps`) read OpenStreetMap answers in Overpass's JSON (`rowfly-route --answer` writes one from the Mac's local OpenStreetMap data, which osmium fills from Geofabrik's extract of the region once; `--update-osm` refreshes it on request; the Overpass servers only answer when that cannot). `rowfly-region-data` lays a region's official features over such an answer and writes a new answer file for the finder's `--overpass`. The app's own filters, simplification and size caps then apply unchanged.

The tools come with RowflyStudio 1.5 or later (`brew install --cask thomaswinkler/rowflystudio/rowflystudio`, macOS 15+, Apple silicon). The Python tools run by name (no `python3` prefix). They write `build/` into the current folder (or `$ROWFLY_WORK`).

## Step 0: check the tools

Run `rowfly-doctor --for region-data`. It prints OK, FAIL, WARN and SKIP lines and exits 0 when everything required is ready.
- `command not found` (for `rowfly-doctor` or `rowfly-route`): RowflyStudio is missing or older than 1.3. Tell the user to run `brew install --cask thomaswinkler/rowflystudio/rowflystudio`, or `brew upgrade --cask rowflystudio` if it is installed. Stop.
- `rowfly-region-data --covers` or `rowfly-route --fill` answers with an unknown option: RowflyStudio is older than 1.3. `rowfly-route --answer`, `--km` and the `--layer` form of `rowfly-region-data` (the steps below) need 1.4: an unknown option there means the same. Tell the user to run `brew upgrade --cask rowflystudio`, and stop.
- A required FAIL line: show it, say what it asks for, and stop until the user has fixed it. WARN lines are worth mentioning but do not block.

## The tools

| Tool | What |
|---|---|
| `rowfly-route` | The route finders and editor (`--fill`, `--buildings`, `--skyline`, `--frontage`, `--shore`, `--street-lamps`, `--validate`, `--set-bridge`, `--print-shore-query`, `--print-lamp-query`). `--version`, `--routes-folder`. |
| `rowfly-region-data` | `--list`, `--covers ROUTE` (which region each layer uses at the route's start), `--probe ID`, and `ROUTE --layer buildings|water|lamps --answer IN.json --out OUT.json`: the region's official layer laid over an OSM answer. The answer in is never changed; the official features are cached per tile. |
| `rowfly-bridge-clearance` | Deck heights from surveyed clearances: a region's `bridges` layer with `clearance`, then OpenSeaMap `seamark:bridge:clearance_height` in OSM. Prints the `rowfly-route --set-bridge … ,survey` command. |

The region registry (`regions.json`) lists per region: `box` where it applies, `probe` point, `layers` (`buildings`, `water`, `lamps`, `bridges`): kind (`wfs`, `ogcapi`, `arcgis`, `socrata`, `file` = a local GeoJSON in WGS84 with a `path`; `download` = noted, not loaded), URL, layer, the height or clearance attribute as an expression in metres, filters, attribution. Cities come before their country: the first region holding the route's start wins. `rowfly-region-data --list` shows what is registered.

The registry ships read-only inside the app (`RowflyStudio.app/Contents/Resources/Rowfly/RouteLab/Regions/regions.json`). Your own regions go in files in the user folder `~/Library/Application Support/RowflyStudio/Regions/` (or `$ROWFLY_REGIONS`): every `*.json` there, one file per region (`<region-id>.json`), is an object of regions in the format of `regions.json` (keys starting with `_` are comments). They are checked BEFORE the app's regions (the first region whose box holds the route's start wins, so your city beats the app's country), and a region with the id of an app region replaces it. A broken file stops the run and names the file. `rowfly-region-data --list` shows where each region comes from (`user <file>`, `work`, `app`). An app update does not change your files. A full copy of the app's file at `RouteLab/Regions/regions.json` in the work folder (the current folder, or `$ROWFLY_WORK`) still works and replaces the app's registry, but it is not the way: it misses new app regions.

### Layer keys

A region has `box` [s,w,n,e] (required), `name` (default the id), `probe` [lat,lon] (default the middle of the box) and `attribution` (used by layers without their own). A layer is one of `buildings`, `water`, `lamps`, `bridges`, with these keys:
- `kind` (required): `wfs`, `ogcapi`, `arcgis`, `socrata`, `file` or `download`.
- `url`: the service (wfs, ogcapi, arcgis, socrata). ogcapi takes the landing page and adds `/collections/<layer>/items`. arcgis takes the service URL and adds `/<layer>/query`.
- `layer`: the feature type (wfs), the collection id (ogcapi) or the layer number (arcgis).
- `path` (required for `file`): a GeoJSON in WGS84, relative to the region file or absolute.
- `attribution` (required here or on the region).
- `height` (buildings): an expression over the feature's attributes in metres, with `+ - * /` and parentheses, e.g. `"b3_h_dak_max - b3_h_maaiveld"`. A feature with a missing attribute has no height.
- `levels` (buildings): the attribute or expression for the storey count, used when `height` gives nothing (height = levels * 3.2 + 1 m).
- `min_height` (buildings): an expression in metres for the base of a building part.
- `clearance` (bridges): ONE attribute name holding the clearance in metres (a number or text like `4,5 m`). It is not an expression.
- `filter` and `exclude`: `{attribute: [values]}`, applied after the fetch. `filter` keeps features whose attribute is one of the values, `exclude` drops them.
- `page` (default 1000): features per request.
- `axis` (wfs): `latlon` (default) or `lonlat` for CRS84 services. `version`, `format` and `srsname` (wfs) and `f` (ogcapi) override the defaults.
- `where` (arcgis, default `1=1`); `geometry` (socrata, the geometry column, default `the_geom`).
- `swap`: `true` for a server that writes GeoJSON as lat,lon.
- `note`: free text for people, the loader does not read it.

Water layers are polygons (areas). Water from a land-use dataset is fine with a `filter` on the use attribute (e.g. ALKIS "Nutzung" filtered to the water uses). Lamps are points. Bridges are useful only with a `clearance` attribute: points or outlines without one are "none found". Buildings are registered only with a `height` or `levels` attribute (see below).

## Steps for a route

`rowfly-route --fill <route> --quiet` does steps 1 to 4 (buildings, skyline, frontage, water, lamps, each with the official data) in one run and prints the attribution lines for step 6. It fails a part whose official data fails; `--allow-osm` takes OSM then (status WARN). A part already in the file is skipped; `--refresh <part,…|all>` rebuilds it (`--km A-B` only the stretch of the line, from a line edit's `refresh:` line). The log of each part is in `build/fill/<route name>/`. The steps below are what it does, and the fallback for a FAILED part. Step 5 (decks) stays a separate command.

Every part is the same three commands: the OSM answer, the official layer over it, the finder on the result. Do the shore first: frontage and lamps use it.

1. `rowfly-route --answer <layer> <route> --out a.osm.json` writes the OSM answer through the cache (and `a.osm.json.query`). `--km A-B` limits it to a stretch. The layer names are `shore`, `buildings`, `skyline`, `far`, `frontage`, `lamps`.
2. `rowfly-region-data <route> --layer <buildings|water|lamps> [--min-height N] --answer a.osm.json --out a.json`. Official buildings replace OSM buildings whose middle lies in an official footprint; OSM buildings elsewhere stay. `--layer water` goes with `--answer shore`, `--layer lamps` with `--answer lamps`, `--layer buildings` with the answers of buildings, skyline, far and frontage. Skyline keeps official buildings of 25 m and more (`--min-height 25`), far of 150 m and more (`--min-height 150`), as their queries do. `--region <id>` picks a region by id. Where no region has the layer, the answer stays as it is.
3. The finder on the result:
   - Shore: `rowfly-route --shore <route> --overpass a.json`. The route must still be 100 % inside the water. If it is not, the official water is cut differently (e.g. under bridges): use the OSM answer (`a.osm.json`) and say so (`--fill` reruns the shore once on the OSM water by itself).
   - Buildings: `rowfly-route --buildings <route> --overpass a.json`.
   - Skyline: two answers (`skyline` and `far`, each through step 2), then `rowfly-route --skyline <route> --overpass s.json --far-overpass f.json`.
   - Frontage: `rowfly-route --frontage <route> --overpass a.json`.
   - Lamps: `rowfly-route --street-lamps <route> --overpass a.json`.
4. For a stretch only, add `--km A-B[,C-D]` to the answer step and to the finder (`rowfly-route --buildings <route> --overpass a.json --km 3.0-4.2`). The finder replaces what the file has there and lists the removed entries in `build/fill/<route name>/<part>.removed.json`.
5. Decks: `rowfly-route --answer clearance <route> --out a.json`, then `rowfly-bridge-clearance <route> --overpass a.json` (by hand only when that fails: `--print-query` into q, `rowfly-route --fetch-query q a.json`). Run the printed `--set-bridge` line. Fitted and typed heights stay unless `--all`. Report every fitted height more than 1 m off a surveyed clearance.
6. Put the printed attribution lines in the route's `notes`.

### The official cache

The official features of a region are cached per layer and map tile (about 600 m) in `build/route-cache/official/` of the work folder, so a longer or moved route fetches only the tiles it has not seen. An empty answer is cached too. A changed layer definition is a new cache. `file` layers are read directly and not cached. `rowfly-route --fill` takes `--refetch` (ask the servers again for every tile the route touches) and honours `ROWFLY_OSM_MAX_AGE` (days; older tiles are fetched again; unset: tiles never expire). When the server fails on a refetch, the old tiles are used and the output says `refetch failed (...); using cached tiles of <date>`: mention that WARN to the user. Each layer prints `<layer>: T tiles cached, F fetched`.

## A new region or layer

- Find the authority's service from the portal's catalogue, not by guessing names: an OGC API landing page with `/collections`, a datasets list, a CSW or CKAN catalogue, or GetCapabilities taken from a service list. Test it with plain curl: GetCapabilities, then a tiny bbox, 2 features, GeoJSON in WGS84.
- Confirm the height attribute's unit and reference: above ground, or absolute with a ground value to subtract (`"b3_h_dak_max - b3_h_maaiveld"`).
- Write the region into its own file in the user folder (see above), not into a copy of the whole registry, then run `rowfly-region-data --probe <id>`. Needs RowflyStudio 1.3 or later.
- Download-only data (GeoPackage, Shapefile, CityGML, ...) and services the loader cannot read (WCS, 3D Tiles, ...): when the licence allows it and GDAL is installed, convert it to GeoJSON in WGS84, e.g. `ogr2ogr -f GeoJSON -t_srs EPSG:4326 out.geojson in.gpkg <layer>` (check `command -v ogr2ogr` first; if GDAL is missing, note the data as a `download` layer and tell the user that `brew install gdal` lets the scout convert it), cut it to the route's surroundings to keep the file small, store it next to the region file, and register it as `{"kind": "file", "path": "out.geojson", "height": "<attribute>", "attribution": "..."}` (`path` is relative to the region file, or absolute). Then `rowfly-region-data --probe <id>`.
- Register only sources you fetched features from. When the licence forbids a conversion or GDAL is missing, note the data as a `*-later` layer with `kind: "download"`.
- Buildings without a height attribute (or levels): do NOT register them. An official footprint replaces every OSM building whose middle lies inside it, so a footprint without height drops the OSM heights.
- Licence not confirmable (the metadata host is blocked, or no licence is stated): do not register the layer. List it with the status "licence unconfirmed" and the dataset URL, and let the user decide.
- A host that does not answer or is blocked on this machine: tell the user which host and stop until it works.
- Never `curl -k`.
- Respect licences: no layer whose terms forbid redistribution. Boston's street lights are an example.
- The loader kinds are built into `rowfly-region-data` (`wfs`, `ogcapi`, `arcgis`, `socrata`, `file`). A service of another kind is converted to a `file` layer as above.
- A place with no region: hand it to the `region-scout` agent (the route file and the work folder) and check its table. A region found this way lives in your region folder only. The file can be shared, e.g. sent to the plugin's maintainers as an issue at https://github.com/thomaswinkler/rowfly-skills/issues, so that it can ship with RowflyStudio. Tell the user this.

WFS 2.0 boxes go lat,lon with `urn:ogc:def:crs:EPSG::4326` (`"axis": "lonlat"` for CRS84 services). OGC API and ArcGIS take lon,lat. A server that writes GeoJSON as lat,lon needs `"swap": true`.

Each country has an agent (`region-de`, `region-uk`, `region-fr`, `region-nl`, `region-ch`, `region-us`, `region-au`, `region-jp`) that knows what is registered and the open leads. `region-scout` is for everything else. For the route itself see the `rowfly:scenic-route` skill.

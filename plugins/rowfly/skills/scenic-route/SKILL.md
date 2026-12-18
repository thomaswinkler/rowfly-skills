---
name: scenic-route
description: Build or update your own scenic rowing route for Rowfly from a place name (line on the water, shore, bridges and decks, buildings, skyline, frontage, street lamps, curated landmarks, riverside cards) with the RowflyStudio command line tools, and put it on your iPhone via iCloud Drive. Use when asked to make a new route of your own or to fill in, check, refresh or fix one.
---

# Your own scenic route: from a place name to your iPhone

The result is one `<id>.json` (a saved route) in Rowfly's Routes folder in iCloud Drive. The iPhone picks it up and lists it under My routes. The tools are the `rowfly-*` commands that come with RowflyStudio. The route rules are in [references/route-rules.md](references/route-rules.md); read them before you start.

## Step 0: check the tools

Run `rowfly-doctor --for scenic-route`. It prints OK, FAIL, WARN and SKIP lines and exits 0 when everything required is ready.

- `command not found` for `rowfly-doctor`: if `rowfly-route` exists, RowflyStudio is older than 1.2; tell the user to run `brew upgrade --cask rowflystudio`. Otherwise tell them to run `brew install --cask thomaswinkler/rowflystudio/rowflystudio` (macOS 15 or later, Apple silicon). Stop.
- `rowfly-route --fill` (step 4) needs RowflyStudio 1.3 or later. If it answers with an error that `--fill` is not known, tell the user to run `brew upgrade --cask rowflystudio`, and stop.
- `--km`, `--extend`, `--refetch` and `--max-age` (steps 2 to 4, "Extend a route") and the by-hand `--answer` commands need RowflyStudio 1.4 or later. If one of them answers with an unknown option, tell the user to run `brew upgrade --cask rowflystudio`, and stop.
- The local OpenStreetMap data (`--update-osm`, `--no-osm-store`, the `osmium` and `osm store` checks of `rowfly-doctor`) needs RowflyStudio 1.5 or later; with an older one tell the user to run `brew upgrade --cask rowflystudio`, and stop.
- The deck model of steps 3 and 6 (`rowfly-route --migrate-bridges`, `--set-bridge --deck N`, side bridges, piers in the decks with `rowfly-bridge-spans --write-piers`, types) needs RowflyStudio 1.6 or later; with an older one tell the user to run `brew upgrade --cask rowflystudio`, and stop.
- A WARN for `osmium` or `osm store`: osmium comes with the cask (`osmium-tool`); without it the tools cannot fill the local OpenStreetMap data and ask the Overpass servers alone, which are busy or down often. Tell the user to run `brew install osmium-tool` (or `brew reinstall --cask rowflystudio`) and run the check again before you go on.
- A required FAIL (this includes the iCloud Routes folder: iCloud Drive on, Rowfly's iCloud container present): show the line, say what it asks for, and stop until the user has fixed it.
- A WARN for Look Around: skip step 8 (riverside cards) and say so in the report. Other WARN lines: mention them, do not block.

## Id and name

Before you build, agree two things with the user and ask them to confirm both:

- **Id**: lowercase letters and digits with single hyphens, e.g. `tokyo-sumida` (`^[a-z0-9]+(-[a-z0-9]+)*$`). It is fixed forever: the file is `<id>.json`, and the phone knows the route by this id. Never rename an id to update a route: a different id is a second route.
- **Name**: `<City> · <Water>, <start> → <end>`, matching the real ends (e.g. `Tokyo · Sumida River, Asakusa → Tsukishima`). It is the title on the phone.

## New route or update

- **New**: build with `rowfly-route --own <id> ...` (step 2). It writes `build/routes/<id>.json`. Build the whole route in the work folder and publish it once, after the checks (see "Check, then publish once").
- **Update** an existing route (more landmarks, a fix, a refresh): always start with `rowfly-route --pull <id>`, which copies the iCloud file to `build/routes/<id>.json`, and edit that file; publish once at the end of the session. Never start from an older copy: the phone may have changed the file. `--pull` refuses to overwrite unpublished local edits unless you add `--force`.
- Same id and same file name is an update: the phone replaces the route and keeps its progress. A different id is a second route.

## The work folder

Work in a folder of the user's choice (ask where). Run every command from that folder (`cd <folder> && ...`), or set `ROWFLY_WORK=<absolute folder>`. The tools write `build/` there: `build/routes/<id>.json` is the route, and the finders' Overpass cache, renders and reports sit beside it. Use absolute paths when a command runs from elsewhere.

**OpenStreetMap data.** The tools read it from a local store on the Mac (`~/Library/Caches/Rowfly/osm`, shared by every work folder), not from the Overpass servers. The first run in a region downloads that region's extract once from Geofabrik (`download.geofabrik.de`; the log names the size first: about 100 MB for Berlin, gigabytes for a country): tell the user before you start a route in a place the Mac has not seen. Later routes, `--km` refreshes and `--extend` in that region use it without a download. Nothing is refreshed by itself; `rowfly-route --update-osm [<region>] [<route file>]` refreshes it on request (it compares the server's checksum and downloads only when the file changed), for example after the user fixed something in OpenStreetMap. The log prints `OSM data: berlin 2026-12-07`; say that date in the report. osmium is required (it comes with the cask). The Overpass servers answer only when the local data cannot (osmium missing, a download failing, a place no region covers); `--no-osm-store` makes them answer alone.

`<file>` below is `build/routes/<id>.json`. Edit only that file; never the copy in iCloud Drive (publish puts it there).

## Hard rules for the tools

- An end-deck warning of `--lint --ends` is never "explained": move the end until no deck is within 150 m.
- Never run a local server or proxy (for example a stand-in for Overpass), never write into the tools' cache folders (`build/route-cache`) by hand, and never patch the tools.
- When `--fill` reports a FAILED part, or a finder's lookup fails (timeout, TLS error, an empty answer from a busy server): for shore, street lamps, buildings, skyline and frontage run the three by-hand commands of step 4 (`rowfly-route --answer <layer> <file> --out a.osm.json`, `rowfly-region-data <file> --layer … --answer a.osm.json --out a.json`, the finder with `--overpass a.json`). For bridges, the ends and the outlines get the finder's query with its `--print-…-query` option, run `rowfly-route --fetch-query <query file> <answer file>` (it asks the Overpass servers, not the local data: with backoff, and the mirror if the first fails), then run the finder with `--overpass <answer file>`: `rowfly-route --print-bridges-query <file>`, then `rowfly-route --bridges <file> --overpass <answer file>`. What a failed run already fetched stays cached: run the same command again.
- Km ranges (`--km A-B`) come only from the output of the LAST line edit (`--import-line`, `--trim`, `--extend`). Any later line edit makes them void: run the `refresh:` and `bridges:` lines of an edit before the next edit, or use the ranges of the new one.
- If it still fails (with the local OpenStreetMap data this means osmium is missing, a download failed or the Overpass fallback was needed): the public Overpass servers are busy or down often, for minutes to hours. The line, the shore and the bridges are needed to go on: without them stop, tell the user which lookup failed, and ask them to try again later. Buildings, skyline, frontage and street lamps are not: leave a failed one out, finish and publish the route, and tell the user how to fill it in later ("Fill in missing parts later").

## Check, then publish once

The phone fills in missing bridges, buildings, skyline and shore of any route itself and writes the file back. A publish in the middle of a build is therefore refused again and again, and you would pull and redo work. So:

- A **new** route is built completely in the work folder (`build/routes/<id>.json`, steps 2 to 6) and published once, after the checks (step 7: validate, lint, the looks and boat checks, and the fixes they lead to). Do not publish after each step.
- An **update**: pull, make the change or changes, check them, publish once at the end of the session.

Publish:

1. `rowfly-route --validate <file>` must say "No errors", and `--lint` must be clean or explained.
2. `rowfly-route --publish <file>`. It checks the file (valid, file name = id, id rule, no `scenic` key), copies it to Rowfly's iCloud Routes folder and prints the full path, id, name and what to do on the phone.
3. If publish refuses because the phone changed the file since your last pull or publish: `rowfly-route --pull <id>` (add `--force` if it complains about your local edits and you mean to drop them), redo the change, validate, publish. `--publish --force` overwrites the phone's change: use it only when the user says so.

Then give the user the report below.

## Report to the user after each publish

Say:

- the full path of the file and the id;
- open Rowfly on the iPhone (iCloud Sync on: Settings → Apps → Rowfly) and keep it in front for a few seconds. The phone picks up changes while Rowfly is open and when it comes to the front;
- what they should see: a new route under My routes, or the changes in the route they already have;
- the map tile follows the boat by default. To see the curated landmark shots and the scenic director, set Map tile → Cameras → Scenic;
- if it does not appear: the file name differs from the id, the file has a `scenic` key, or the file does not decode. Publish prevents these, so then check that iCloud Drive syncs on both the Mac and the iPhone. (Developer detail: the phone logs "route drive: took <id>.json (<name>)" when it takes a file and "<id>.json is not a route of the rower's" when it rejects one.)

The route can also be opened and edited in RowflyStudio: File → Routes Folder…, then pick iCloud Drive → Rowfly → Routes; the route is listed under My Routes (iCloud). Saving there keeps the same file. RowflyStudio 1.4 also marks stale parts on the map with their km range: a badge's "Re-run here" and Map → Find Again in Selection rerun a finder over the stretch only (OpenStreetMap data only: official data is not applied there, so use `--fill … --refresh` for a route with official data). Tell the user this in the report. The phone writes its own edits (progress and so on) back into the file, and writes a deleted file again; a route deleted on the phone loses its file. That is why you always pull before an update.

## Tools

| Tool | What it does | Network |
|---|---|---|
| `rowfly-route` | All finders and edits (`--help` lists them); `--fill` (shore, buildings, skyline, frontage and lamps in one run; `--fill … --refresh <parts> [--km A-B[,C-D]]` rebuilds parts or only a stretch; `--fill … --reach M` the shore's reach in meters, 100–2000, recorded in the file; `--region <id>`; `--refetch`, `--max-age DAYS`; `--update-osm [<region>] [<file>]` refreshes the local OpenStreetMap data; `--no-osm-store` asks Overpass only), `--buildings`/`--skyline`/`--frontage`/`--street-lamps`/`--shore`/`--bridges <file> --km A-B` (one finder on a stretch), `--answer <layer> <file> --out a.json` (the OSM answer of a finder, from the local data or through the cache; layers `ends`, `clearance` and `spans` answer the checks of steps 2 and 6, `--answer waterway --name <Name> --box s,w,n,e --out a.json` step 1), `--fetch-query q a.json` (one query file to the Overpass servers, the by-hand fallback), `--extend <file> --end\|--start LAT,LON [--line GEOJSON] [--title]`, `--own`, `--validate`, `--lint` (`--lint … --ends fetch|<answer>`), `--print-ends-query`, `--export`, `--import-line` (prints `changed km`, `refresh:`, `bridges:`), `--print-bridges-query`, `--set-bridge`, `--fit-decks`, `--pull`, `--publish`, `--routes-folder`, `--version` | Geofabrik (the first time in a region), Overpass (fallback), Apple Maps |
| `rowfly-looks` | Renders stills with Apple's 3D imagery: km stills, bridge stills, flipbooks, building truth, riverside cards, deck fits | Apple Maps and Look Around, GPU |
| `rowfly-waterway-line` | Turns an OSM waterway centre line (a canal, a narrow river) into a smoothed line for `--import-line` | none |
| `rowfly-landmarks` | Landmark candidates from Wikidata (geosearch + wbgetentities), ranked by Wikipedia editions, height and distance, written as ready entries | www.wikidata.org |
| `rowfly-region-data` | `--covers <file>` (the region per layer at the route's start); `<file> --layer buildings\|water\|lamps --answer in.json --out out.json` lays official buildings, water or lamps over an OSM answer; OSM stays the fallback (skill `rowfly:region-data`) | per region |
| `rowfly-bridge-clearance` | Deck heights from surveyed clearances (official layers, OpenSeaMap) | the local OpenStreetMap data (`rowfly-route --answer clearance`), per region |
| `rowfly-bridge-spans` | Piers and spans under each deck, where the line is, `--write-piers` (puts found piers into the decks), `--fix` | the local OpenStreetMap data (`rowfly-route --answer spans`) |
| `rowfly-boat-path` | Follows the boat through every TV frame and blames the building that hides it or carries it on a roof | none |
| `rowfly-route --lint` | The route rules as numbers: banks, middle, turns, deck ends (with `--ends fetch` also decks the line does not cross), doubled bridges, landmarks, parts | none (`--ends fetch`: the local OpenStreetMap data) |
| `rowfly-doctor` | Checks the tools, the network and the iCloud Routes folder | |

The Python tools run by name (no `python3` prefix). Run one heavy job at a time (finders, `rowfly-looks`, `--fit-decks`, `rowfly-boat-path`), in the foreground.

Agents of this plugin: `route-looker` (looks at stills with no prior opinion), `bridge-worker` (step 6: decks, types, piers, spans, bridge stills; returns one row per bridge), `landmark-curator` (step 5: curates the landmarks; returns a table), `region-scout` (step 4: finds and registers official data for a place no region covers; returns a table), `region-de`, `region-uk`, `region-fr`, `region-nl`, `region-ch`, `region-us`, `region-au`, `region-jp` (official data per country). The whole job as a workflow (build, four independent reviews, a skeptic per finding, fix): [workflow/scenic-route.js](workflow/scenic-route.js). Offer it for a new route or a full review; run it only when the user asks for it (the Workflow tool, `scriptPath` = this skill's `workflow/scenic-route.js`, args `{id, name, request?, region?}`).

## Steps

1. **Pick the ends.** Use places on the water, more than 150 m from any bridge deck, also one the line does not cross (step 2 checks it). Get the waterway from the local OpenStreetMap data: `rowfly-route --answer waterway --name "<Name>" --box <s,w,n,e> --out answer.json` (the first run in a new region downloads it once; Overpass answers only when that fails). By hand, only when that fails: `curl -s -A "rowfly-skill/1.0" --data-urlencode 'data=[out:json];way["waterway"]["name"="<Name>"](<s,w,n,e>);out geom;' https://overpass-api.de/api/interpreter > answer.json`.
   Check it for locks: a rowing route has none.
   When the named goal is off the water (e.g. "to a park"), end where the water comes closest to it, and say so in the notes.

2. **Build the line.**
   - Rivers: `rowfly-route --own <id> --title "<City> · <Water>, <start> → <end>" --note "..." --no-ai --kind river --water "<Name>" --start LAT,LON --end LAT,LON "<Name>"`. It writes `build/routes/<id>.json` (id exactly `<id>`, no `scenic` key) and prints it. It refuses an id that breaks the id rule.
   - Canals: the builder follows `waterway=river` only, so it says "no river ... in the area". Instead:
     1. `rowfly-waterway-line answer.json START END build/<id>-line.geojson`. Keep the hardest turn under about 37 degrees over 60 m.
     2. Write a minimal saved route by hand to `build/routes/<id>.json` ([references/savedroute-format.md](references/savedroute-format.md) has the file: `id` = `<id>`, no `scenic` key).
     3. `rowfly-route --import-line <file> build/<id>-line.geojson`.
   - Wide water: draw the line 80 to 150 m off the bank with the sights (route-rules.md).
   - Moving or centring the line (between the banks, off a bank, round a turn): `rowfly-route --export <file> --format geojson` writes the line as GeoJSON; change its points (a small script that moves points is fine), then `rowfly-route --import-line <file> <geojson>` puts it back and keeps the landmarks; the bridge decks stay where they are in the world and their crossings are worked out again (see step 3). Never edit `wire` or `poly` in the file directly. Read its output: `changed km A-B` says which stretch of the line moved, `refresh: rowfly-route --fill <file> --refresh <parts> --km A-B` is the command that rebuilds the parts of that stretch, and `bridges: rowfly-route --bridges <file> --km A-B` looks for bridges on new water; `bridge N no longer crossed` says the line left a deck. Run those printed lines (step 4 and step 3) instead of refreshing all parts; if the line is not printed, the edit left that part alone. Then `rowfly-route --lint <file>` (banks, turns).

   - **Ends and decks** (RowflyStudio 1.5 or later): `rowfly-route --lint <file> --ends fetch` (it asks the local OpenStreetMap data itself; or `rowfly-route --answer ends <file> --out a.json`, then `--lint <file> --ends a.json`). Only when that fails, by hand: `rowfly-route --print-ends-query <file> > q`, `rowfly-route --fetch-query q a.json`, `rowfly-route --lint <file> --ends a.json`. The file's decks include side bridges; this also finds every deck within 150 m of the start or end that the file does not hold, crossed or not. Any "deck of … m away" warning means: move that end along the line, away from the bridge, until it is 150 m from every deck (`--trim` or `--import-line`), then lint again. Never explain it away.

3. **Bridges.** (Deck heights, piers and types: step 6; details in [references/bridges-decks.md](references/bridges-decks.md).) A bridge is a deck in the file (`bridgeDecks`: two ends, width, height, type, piers); where the line crosses it is worked out from the deck. A deck the line does not cross is a side bridge.
   1. A file from an older version has no `bridgeDecks`: `rowfly-route --migrate-bridges <file>` first; read its per-bridge lines (`!` marks an old deck that lay over 20 m or 10 degrees off).
   2. `rowfly-route --bridges <file>`. It reads the local OpenStreetMap data (no server) and writes the decks into `<file>`, side bridges included (`--no-sides` leaves them out). Only when it fails (osmium missing, a download failing): by hand, `rowfly-route --print-bridges-query <file> > q`, `rowfly-route --fetch-query q a.json` (the Overpass servers), `rowfly-route --bridges <file> --overpass a.json`.
   3. Run it once. A line edit does not move or drop decks: after `--import-line` read its output for `bridge N no longer crossed` (the deck stays as a side bridge; check that it is meant) and for the `bridges:` line (new water: `rowfly-route --bridges <file> --km A-B`; the other decks keep their bytes). Heights, types and piers typed by hand stay through a new lookup; a WARNING names a deck it does not find again.
   4. Outlines and piers: `rowfly-route --bridge-types <file>` (local data). By hand only when it fails: `rowfly-route --print-bridge-query <file> > q`, `rowfly-route --fetch-query q a.json`, `rowfly-route --bridge-types <file> --overpass a.json`.
   5. A deck of an end within 150 m: step 2.

4. **Shore, buildings, skyline, frontage, street lamps in one run.** `rowfly-route --fill <file> --quiet` (RowflyStudio 1.3 or later). First `rowfly-region-data --covers <file>`: it names the region for each layer at the route's start (exit 1: none at all). If buildings, water or lamps say `none`, hand the place to the `region-scout` agent (route file, work folder, local language and country), check its table, then run `--fill`. If the scout finds nothing, go on with OpenStreetMap and say so in the final report ("no official data for <place>"). A summary line `OSM (no official layer)` for a part means exactly that case. Per part, in this order, it takes the OpenStreetMap answers from the local OSM data (the first run in a new region downloads it once; only when it cannot answer, from the Overpass servers overpass-api.de and overpass.private.coffee, with backoff), lays the region's official data over them (skill `rowfly:region-data`), and runs the finder. A part already in the file is skipped. It prints one line per part (`part count source status`), the `Attribution:` lines and `logs: build/fill/<id>/` (one `<part>.log` per part). Exit 1 if a part failed. `--fill <file> --region <id>` picks a region by id when its box does not hold the route's start (e.g. a region the scout registered for part of the route).
   - Read the summary: every part `ok` (explain a `WARN`), and the shore line says "route inside 100.0 %". If official water cuts the route, `--fill` reruns the shore once on the OSM water by itself.
   - Put the `Attribution:` lines into the route's `notes`.
   - After a span fix or any line move: `rowfly-route --fill <file> --refresh shore,buildings,skyline,frontage,lamps --quiet`. `--refresh` rebuilds the parts (`shore`, `buildings`, `skyline`, `frontage`, `lamps`, or `all`). It downloads nothing that is cached: the OSM data is kept per map cell, so a line move or a longer route fetches only the cells it has not seen. After a line edit, run the `refresh:` line the edit printed (`--refresh <parts> --km A-B[,C-D]`): the finders then run on those stretches only and the rest of the file keeps its bytes; hand fixes inside a stretch are replaced, and the entries it removed are listed in `build/fill/<id>/<part>.removed.json` (read it; put back what was right). `--km` takes km of the current line; ranges from an older line edit are void. A shore made again keeps the reach it was made with (the file records it as `shoreReach`; 600 m when it has none); `--fill <file> --refresh shore --reach M` sets another one (100–2000 m; a wide river or a lake may want 2000, at the cost of vertices against the 64 KB cap) and records it. One finder alone: `rowfly-route --buildings|--skyline|--frontage|--street-lamps|--bridges|--shore <file> --km A-B`.
   - New OpenStreetMap data: the local data changes only with `rowfly-route --update-osm <file>` (it downloads the region again only when Geofabrik's file changed; Geofabrik builds it once a day, so a fix the user made in OpenStreetMap today is there tomorrow). After the update run `--fill <file> --refresh <parts> --km A-B` over that stretch. `--refetch` and `--max-age DAYS` apply only to answers the Overpass servers gave (the fallback, `--no-osm-store`): `--refetch` asks them again for every cell, `--max-age` only for cells older than that. A run that fails midway keeps what arrived: run the same command again.
   - Official data failed (the part is FAILED and the log names the source): tell the user. Run `--allow-osm` only when the user agrees: it takes OpenStreetMap for the failed part and marks it `WARN`; say so in the report.
   - A FAILED part with `FAILED: fetch` or a finder error (the log shows `busy`, `down`, `broken` servers, a timeout or a TLS error): the local data could not answer and Overpass is busy, which happens often. Wait a few minutes and run `rowfly-route --fill <file> --quiet` again: it fills only the parts that are still missing. If it fails again, try the part by hand below once. Still failing: the shore must be there to go on (else stop and ask the user to try later); buildings, skyline, frontage and lamps may stay missing (the Hard rules above).
   - By hand, one plain command each (read `build/fill/<id>/<part>.log` first):
     - Every part is three commands: the OSM answer through the cache, the official data of the region over it, the finder on the result. The shore comes first (frontage and lamps use it).
     - Shore: `rowfly-route --answer shore <file> --out a.osm.json`, `rowfly-region-data <file> --layer water --answer a.osm.json --out a.json`, `rowfly-route --shore <file> --overpass a.json`. It must say "route inside 100.0 %"; if official water cuts the route, run `rowfly-route --shore <file> --overpass a.osm.json`.
     - Buildings: `rowfly-route --answer buildings <file> --out a.osm.json`, `rowfly-region-data <file> --layer buildings --answer a.osm.json --out a.json`, `rowfly-route --buildings <file> --overpass a.json`.
     - Frontage: the same with `--answer frontage` and `--frontage <file> --overpass a.json`.
     - Skyline: two answers, `--answer skyline` with `--layer buildings --min-height 25` into `s.json`, and `--answer far` with `--layer buildings --min-height 150` into `f.json`; then `rowfly-route --skyline <file> --overpass s.json --far-overpass f.json`.
     - Street lamps: `rowfly-route --answer lamps <file> --out a.osm.json`, `rowfly-region-data <file> --layer lamps --answer a.osm.json --out a.json`, `rowfly-route --street-lamps <file> --overpass a.json`.
     - For a stretch add `--km A-B` to the `--answer` command (not for `far`) and to the finder. Where no region covers the layer, `rowfly-region-data` leaves the answer as it is. `rowfly-route --fetch-query` stays for the by-hand fallback of bridges, ends and outlines.
     - Put the attribution lines the data tools print into the route's `notes`.

5. **Curate the landmarks** (6 to 19 per route). Hand this step to the `landmark-curator` agent (give it the route file, the work folder and the local language), wait for its table and check it against the rules below; do it after step 6, because a span fix moves the line and the landmarks anchor on the final line. The agent never writes while `bridge-worker` does: run one, then the other. If agents are unavailable, do it inline as written. The automatic `--landmarks` list is mostly Stolpersteine and bridges and misses untagged sights. Start from `rowfly-landmarks <file> --lang <local language> --out build/<id>-landmarks.json`, which asks Wikidata directly; drop towns, stations and sports grounds it still lets through.
   - Keep the sights you can see from the water, within 400 m of the line (towers of 150 m and more: 1.6 km).
   - Each entry needs a `height`, or a `what` that has a default height (route-rules.md). Heights: Wikidata P2048, else the OSM `height` (or `building:levels` x 3.2) of the building at the spot, or a chimney's or tower's `height`.
   - Entry fields and the id rule: savedroute-format.md. Set `landmarksCurated: true`, and put the curated list in the file's `landmarks`.
   - Then run `rowfly-route --import-line <file> <same geojson>` again. That sets every `at` and `off` with the app's own maths: never compute them yourself.

6. **Decks.** (Details: bridges-decks.md.) Hand this step to the `bridge-worker` agent (give it the route file and the work folder) and run it first, before step 5 (it may move the line); wait for its one row per bridge and check it against bridges-decks.md. The main agent keeps the id and name, the ends, the line, the decisions on findings, the publish and the report to the user. If agents are unavailable, do it inline as written: Then hand the bridge stills it lists to the `route-looker` agent yourself (an agent cannot start another one) and act on its verdict.
   1. Surveyed clearances first: `rowfly-route --answer clearance <file> --out a.json` (local data), `rowfly-bridge-clearance <file> --overpass a.json`, and run the `--set-bridge ... ,survey` line it prints (N is the deck's number in `bridgeDecks`). By hand only when the first fails: `rowfly-bridge-clearance <file> --print-query > q`, `rowfly-route --fetch-query q a.json`.
   2. Then `rowfly-route --fit-decks <file>` for the rest, on the Mac (it keeps typed and surveyed heights). It runs long: let it finish.
   3. Structures: `rowfly-route --set-bridge <file> --deck N --deck-structure beam|arch|through-arch|suspension|cable-stayed|truss|cantilever|movable|viaduct|footbridge` (a chain bridge is `suspension`); also `--deck-name`, `--deck-width`, `--deck-ends`, `--deck-crown`. No open flag: open water under a deck follows from its piers.
   4. Two bridges a few metres apart with the same outline length, or two overlapping decks, are one structure counted twice: check the satellite before you keep both.
   5. Piers and spans: `rowfly-route --answer spans <file> --out a.json`, then `rowfly-bridge-spans <file> --overpass a.json --write-piers <file>` puts the found piers into the decks (needs `--migrate-bridges` first); a pier OpenStreetMap lacks goes in by hand (`--set-bridge <file> --deck N --pier at,length[,width[,top]]`). Then the check without `--write-piers`: the line goes through a span, around the piers. Bridge stills (150 m before each bridge, judged by the `route-looker` agent), and the fix that moves a crossing into the middle of a span: bridges-decks.md. Then `rowfly-route --import-line <file> build/<id>-spans.geojson`, read its `changed km`, and run the `refresh:` and `bridges:` lines it printed (step 4 and step 3; the ranges are void after any later line edit, so run the lines of one span fix before the next fix) and the checks (step 7). The fix can push the line against moored boats, houseboats or the bank, which the shore does not know: after every span fix, look at that bridge's approach on stills (the `--pass 150` command in bridges-decks.md) before you go on. A line move by hand goes through `--import-line` as well.

7. **Check.**
   0. `rowfly-route --audit <file>`: no `error` lines left (skill `rowfly:route-audit` for the fixes and the hand fixes).
   1. `rowfly-route --validate <file>`, then `rowfly-route --lint <file> --ends <answer>` (the answer of step 2's ends query; fetch it again after a line move, RowflyStudio 1.3 or later): fix each warning or say why it stays (wide water keeps the line near the sights); an end-deck warning ("deck of … m away") is never explained, move the end. Validate after each fix.
   2. Look at it on stills: `rowfly-looks --at <km list> <file>`, or hand the file to the `route-looker` agent, which has not seen your work. RowflyStudio can open the same route on a map.
   3. **Buildings and the boat** ([references/buildings-boat-check.md](references/buildings-boat-check.md)): the flipbook in pieces of at most 2 km (`rowfly-looks ... --flipbook`), `rowfly-looks ... --building-truth <flipbook dir> <file>`, then `rowfly-boat-path <flipbook dir> <file> --truth build/map-looks/<id>/building-truth`. Fix each building it blames: the height to Apple's, or drop a footprint on the water; validate. Rerun the flipbook, the building truth and the boat path for the affected pieces after a change: the indices move when a building is removed. Never refresh the buildings over a stretch that has such a fix: the finder replaces the hand fix there and undoes it. A `--km` refresh elsewhere is fine. After any building refresh, rerun the boat check for that stretch and read `build/fill/<id>/<part>.removed.json` (the entries the refresh dropped). "Hidden by mask" is no route-data defect: list its frames in the report.

8. **Riverside cards** ([references/riverside-cards.md](references/riverside-cards.md); skip when the doctor warned about Look Around). `rowfly-looks --views cards <file>` asks Apple's Look Around for each spot in the gaps between the landmarks and writes sheets, `cards.tsv` and `phone.txt` (what the phone makes on its own). For every gap where the phone makes no card, hand the sheets to the `route-looker` agent: it keeps the best spot. `--views-keep` writes the picks into a viewpoints file; the reference says what that file does and does not do in the installed app.

## Done

The route is done when all of these hold:

- `rowfly-route --validate <file>` says "No errors";
- `rowfly-route --audit <file>` ends with no errors (skill `rowfly:route-audit`; its `--fix` runs on a copy, never `--write` a file the user edited in RowflyStudio without asking; a RowflyStudio older than the audit says unknown option: `brew upgrade --cask rowflystudio`, then audit);
- every `--lint` warning is fixed or explained (an end-deck warning is always fixed; "no buildings", "no skyline", "no frontage" or "no street lamps" after a failed Overpass lookup is explained, and goes into the report as a part to fill in later);
- `rowfly-route --publish <file>` succeeded after the last change.

Mark the route NOT verified until the user has seen it on the phone.

## Extend a route

To make an existing route longer at its start or end (RowflyStudio 1.4 or later):

1. `rowfly-route --pull <id>` and work on `build/routes/<id>.json`.
2. `rowfly-route --extend <file> --end LAT,LON` (or `--start LAT,LON`). It follows the water from the old end (or start) to the point and joins it to the line; the old line keeps its meters, and the bridges of the new stretch are looked up and added (the old bridges stay; `--no-bridges` skips that). For a canal give the line yourself: `rowfly-waterway-line` as in step 2, then `--line <geojson>`. It refuses a join gap over 150 m or a turn over 37 degrees there: pick a point on the same water, or draw the line. `--kind` and `--water` override the file's request.
3. Agree the new name with the user (the ends changed: `<City> · <Water>, <start> → <end>`) and set it with `--title "<name>"`. Keep the id.
4. Read the output: `changed km …` and the `refresh:` line. Run that line (`rowfly-route --fill <file> --refresh <parts> --km A-B --quiet`, step 4): only the new stretch is fetched and filled. The attribution lines go into `notes`.
5. The ends check (step 2) for the new end: no deck within 150 m.
6. Decks for the new bridges (step 6), then landmarks for the new stretch (step 5; curate only what lies in the new km, keep the rest).
7. The checks (step 7), the looks over the new stretch, then publish once ("Check, then publish once").

## Fill in missing parts later

A route published without some parts (Overpass was busy) is completed with an update, any time later:

1. `rowfly-route --pull <id>` (the phone may have changed the file).
2. `rowfly-route --fill build/routes/<id>.json --quiet`: it fills only what is missing and skips the rest. If Overpass is still busy, say so and stop; nothing is lost.
3. `rowfly-route --validate build/routes/<id>.json` and `--lint`, then `rowfly-route --publish build/routes/<id>.json`, and report as after any publish.

The phone fills in missing bridges, buildings, skyline and shore by itself when it opens the route; frontage and street lamps come only from this step. The user can ask for it in plain words, for example "fill in the missing parts of <id>".

## Final report

Say what you built (km, bridges, landmarks), the lint result (warnings that stay and why), what the boat check found and fixed, which steps you skipped and why (Look Around, no 3D model at a bridge, no official data for the region), the data sources and attribution lines in the notes, the parts left out because Overpass was busy (with "Fill in missing parts later" in one line: ask for it later, or run the three commands), and what you could not verify (the route is not verified until the user has seen it on the phone; the TV was not run).

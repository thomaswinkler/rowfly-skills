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

`<file>` below is `build/routes/<id>.json`. Edit only that file; never the copy in iCloud Drive (publish puts it there).

## Hard rules for the tools

- An end-deck warning of `--lint --ends` is never "explained": move the end until no deck is within 150 m.
- Never run a local server or proxy (for example a stand-in for Overpass), never write into the tools' cache folders (`build/route-cache`) by hand, and never patch the tools.
- When a lookup fails (timeout, TLS error, an empty answer from a busy server) in bridges, or when `--fill` reports a FAILED part: get the finder's query with its `--print-…-query` option, run `rowfly-prefill --fetch <query file> <answer file>` (it backs off and tries the mirrors), then run the finder with `--overpass <answer file>`. Bridges have the same pair (a failed `--fill` part: step 4): `rowfly-route --print-bridges-query <file>`, then `rowfly-route --bridges <file> --overpass <answer file>`.
- If it still fails: the public Overpass servers are busy or down often, for minutes to hours. The line, the shore and the bridges are needed to go on: without them stop, tell the user which lookup failed, and ask them to try again later. Buildings, skyline, frontage and street lamps are not: leave a failed one out, finish and publish the route, and tell the user how to fill it in later ("Fill in missing parts later").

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

The route can also be opened and edited in RowflyStudio: File → Routes Folder…, then pick iCloud Drive → Rowfly → Routes; the route is listed under My Routes (iCloud). Saving there keeps the same file. Tell the user this in the report. The phone writes its own edits (progress and so on) back into the file, and writes a deleted file again; a route deleted on the phone loses its file. That is why you always pull before an update.

## Tools

| Tool | What it does | Network |
|---|---|---|
| `rowfly-route` | All finders and edits (`--help` lists them); `--fill` (shore, buildings, skyline, frontage and lamps in one run; `--fill … --refresh <parts>` rebuilds parts; `--region <id>`), `--own`, `--validate`, `--lint` (`--lint … --ends <answer>`), `--print-ends-query`, `--export`, `--import-line`, `--print-bridges-query`, `--bridges`, `--set-bridge`, `--fit-decks`, `--pull`, `--publish`, `--routes-folder`, `--version` | Overpass, Apple Maps |
| `rowfly-looks` | Renders stills with Apple's 3D imagery: km stills, bridge stills, flipbooks, building truth, riverside cards, deck fits | Apple Maps and Look Around, GPU |
| `rowfly-prefill` | Fetches the Overpass queries of `--buildings/--skyline/--frontage/--landmarks` into `build/route-cache`; `--fetch q a.json` runs one query file with backoff and tries the mirrors | Overpass |
| `rowfly-waterway-line` | Turns an OSM waterway centre line (a canal, a narrow river) into a smoothed line for `--import-line` | none |
| `rowfly-landmarks` | Landmark candidates from Wikidata (geosearch + wbgetentities), ranked by Wikipedia editions, height and distance, written as ready entries | www.wikidata.org |
| `rowfly-region-data` | `--covers <file>` (the region per layer at the route's start); official buildings, water and lamps written into the finders' Overpass answers; OSM stays the fallback (skill `rowfly:region-data`) | per region |
| `rowfly-bridge-clearance` | Deck heights from surveyed clearances (official layers, OpenSeaMap) | Overpass, per region |
| `rowfly-bridge-spans` | Piers and spans under each deck, where the line is, `--fix` | Overpass |
| `rowfly-boat-path` | Follows the boat through every TV frame and blames the building that hides it or carries it on a roof | none |
| `rowfly-route --lint` | The route rules as numbers: banks, middle, turns, deck ends (with `--ends <answer of --print-ends-query>` also decks the line does not cross), doubled bridges, landmarks, parts | none (`--ends`: one Overpass answer) |
| `rowfly-doctor` | Checks the tools, the network and the iCloud Routes folder | |

The Python tools run by name (no `python3` prefix). Run one heavy job at a time (finders, `rowfly-looks`, `--fit-decks`, `rowfly-boat-path`), in the foreground.

Agents of this plugin: `route-looker` (looks at stills with no prior opinion), `bridge-worker` (step 6: decks, piers, spans, bridge stills; returns one row per bridge), `landmark-curator` (step 5: curates the landmarks; returns a table), `region-scout` (step 4: finds and registers official data for a place no region covers; returns a table), `region-de`, `region-uk`, `region-fr`, `region-nl`, `region-ch`, `region-us`, `region-au`, `region-jp` (official data per country). The whole job as a workflow (build, four independent reviews, a skeptic per finding, fix): [workflow/scenic-route.js](workflow/scenic-route.js). Offer it for a new route or a full review; run it only when the user asks for it (the Workflow tool, `scriptPath` = this skill's `workflow/scenic-route.js`, args `{id, name, request?, region?}`).

## Steps

1. **Pick the ends.** Use places on the water, more than 150 m from any bridge deck, also one the line does not cross (step 2 checks it). Get the waterway from Overpass with curl:
   `curl -s -A "rowfly-skill/1.0" --data-urlencode 'data=[out:json];way["waterway"]["name"="<Name>"](<s,w,n,e>);out geom;' https://overpass-api.de/api/interpreter > answer.json`
   Check it for locks: a rowing route has none.
   When the named goal is off the water (e.g. "to a park"), end where the water comes closest to it, and say so in the notes.

2. **Build the line.**
   - Rivers: `rowfly-route --own <id> --title "<City> · <Water>, <start> → <end>" --note "..." --no-ai --kind river --water "<Name>" --start LAT,LON --end LAT,LON "<Name>"`. It writes `build/routes/<id>.json` (id exactly `<id>`, no `scenic` key) and prints it. It refuses an id that breaks the id rule.
   - Canals: the builder follows `waterway=river` only, so it says "no river ... in the area". Instead:
     1. `rowfly-waterway-line answer.json START END build/<id>-line.geojson`. Keep the hardest turn under about 37 degrees over 60 m.
     2. Write a minimal saved route by hand to `build/routes/<id>.json` ([references/savedroute-format.md](references/savedroute-format.md) has the file: `id` = `<id>`, no `scenic` key).
     3. `rowfly-route --import-line <file> build/<id>-line.geojson`.
   - Wide water: draw the line 80 to 150 m off the bank with the sights (route-rules.md).
   - Moving or centring the line (between the banks, off a bank, round a turn): `rowfly-route --export <file> --format geojson` writes the line as GeoJSON; change its points (a small script that moves points is fine), then `rowfly-route --import-line <file> <geojson>` puts it back and keeps the landmarks; it drops a bridge whose crossing moved more than 20 m (see step 3). Keep sideways moves at a bridge under 20 m where possible. Never edit `wire` or `poly` in the file directly. Then `rowfly-route --lint <file>` (banks, turns).

   - **Ends and decks** (RowflyStudio 1.3 or later): `rowfly-route --print-ends-query <file> > q`, `rowfly-prefill --fetch q a.json`, `rowfly-route --lint <file> --ends a.json`. The stored bridges are only the ones the line crosses; this finds every deck within 150 m of the start or end, crossed or not. Any "deck of … m away" warning means: move that end along the line, away from the bridge, until it is 150 m from every deck (`--trim` or `--import-line`), then fetch again and lint again. Never explain it away.

3. **Bridges.** (Deck heights: step 6; details in [references/bridges-decks.md](references/bridges-decks.md).)
   1. `rowfly-route --print-bridges-query <file> > q`, `rowfly-prefill --fetch q a.json`, `rowfly-route --bridges <file> --overpass a.json`. It writes the bridges into `<file>`.
   2. Run it once; don't re-run `--bridges` from scratch unless a bridge was dropped. After the line has moved, re-anchor with `rowfly-route --import-line <file> <geojson>`. It keeps the landmarks and re-anchors the bridges, but it drops a bridge whose crossing moved more than 20 m, and the height goes with it. So: before the move write down every bridge's height, source and open flag (`rowfly-route --export <file> --format geojson` lists them, or read `bridges`, `bridgeHeights`, `bridgeSources`, `bridgeOpen` from the file). After `--import-line` read its output for "stale bridges" / "dropped" lines ("look its crossing up again (--bridges)"). For each dropped bridge run the lookup again (`rowfly-route --bridges <file>`, or offline `--print-bridges-query` → `rowfly-prefill --fetch` → `--bridges <file> --overpass <answer>`; RowflyStudio 1.2's `--bridges` keeps heights only for bridges still in the file and prints a WARNING for any it cannot find again), then restore the noted height and flags with `rowfly-route --set-bridge <file> --decks "N=H[,survey|,open…]"`.
   3. Outlines: `rowfly-route --print-bridge-query <file> > q`, `rowfly-prefill --fetch q a.json`, `rowfly-route --bridge-types <file> --overpass a.json`.

4. **Shore, buildings, skyline, frontage, street lamps in one run.** `rowfly-route --fill <file> --quiet` (RowflyStudio 1.3 or later). First `rowfly-region-data --covers <file>`: it names the region for each layer at the route's start (exit 1: none at all). If buildings, water or lamps say `none`, hand the place to the `region-scout` agent (route file, work folder, local language and country), check its table, then run `--fill`. If the scout finds nothing, go on with OpenStreetMap and say so in the final report ("no official data for <place>"). A summary line `OSM (no official layer)` for a part means exactly that case. Per part, in this order, it fetches the Overpass answers (overpass-api.de, then the mirrors overpass.private.coffee and overpass.kumi.systems, with backoff), lays the region's official data over them (skill `rowfly:region-data`), and runs the finder. A part already in the file is skipped. It prints one line per part (`part count source status`), the `Attribution:` lines and `logs: build/fill/<id>/` (one `<part>.log` per part). Exit 1 if a part failed. `--fill <file> --region <id>` picks a region by id when its box does not hold the route's start (e.g. a region the scout registered for part of the route).
   - Read the summary: every part `ok` (explain a `WARN`), and the shore line says "route inside 100.0 %". If official water cuts the route, `--fill` reruns the shore once on the OSM water by itself.
   - Put the `Attribution:` lines into the route's `notes`.
   - After a span fix or any line move: `rowfly-route --fill <file> --refresh shore,buildings,skyline,frontage,lamps --quiet`. `--refresh` rebuilds the parts (`shore`, `buildings`, `skyline`, `frontage`, `lamps`, or `all`) ; it downloads only the queries the line move changed (the answers are cached by query).
   - Official data failed (the part is FAILED and the log names the source): tell the user. Run `--allow-osm` only when the user agrees: it takes OpenStreetMap for the failed part and marks it `WARN`; say so in the report.
   - A FAILED part with `FAILED: fetch` or a finder error (the log shows `busy`, `down`, `broken` servers, a timeout or a TLS error): Overpass is busy, which happens often. Wait a few minutes and run `rowfly-route --fill <file> --quiet` again: it fills only the parts that are still missing. If it fails again, try the part by hand below once. Still failing: the shore must be there to go on (else stop and ask the user to try later); buildings, skyline, frontage and lamps may stay missing (the Hard rules above).
   - By hand, one plain command each (read `build/fill/<id>/<part>.log` first):
     - Shore: `rowfly-route --print-shore-query <file> > q`, `rowfly-prefill --fetch q a.json`, `rowfly-region-data <file> --water a.json`, `rowfly-route --shore <file> --overpass a.json`. It must say "route inside 100.0 %".
     - Buildings, skyline, frontage: `rowfly-prefill <file>`, `rowfly-region-data <file>`, then `rowfly-route --buildings <file>`, `--skyline <file>`, `--frontage <file>`. If a finder logs "no connection within 8 s" or a TLS error, run `rowfly-prefill <file>` first; the finders then log "Overpass: cached ...". `--frontage` also takes `--overpass build/route-cache/overpass-<key>.json`.
     - Street lamps: `rowfly-route --print-lamp-query <file> > q`, `rowfly-prefill --fetch q a.json`, `rowfly-region-data <file> --lamps a.json`, `rowfly-route --street-lamps <file> --overpass a.json`.
     - Put the attribution lines the data tools print into the route's `notes`.

5. **Curate the landmarks** (6 to 19 per route). Hand this step to the `landmark-curator` agent (give it the route file, the work folder and the local language), wait for its table and check it against the rules below; do it after step 6, because a span fix moves the line and the landmarks anchor on the final line. The agent never writes while `bridge-worker` does: run one, then the other. If agents are unavailable, do it inline as written. The automatic `--landmarks` list is mostly Stolpersteine and bridges and misses untagged sights. Start from `rowfly-landmarks <file> --lang <local language> --out build/<id>-landmarks.json`, which asks Wikidata directly; drop towns, stations and sports grounds it still lets through.
   - Keep the sights you can see from the water, within 400 m of the line (towers of 150 m and more: 1.6 km).
   - Each entry needs a `height`, or a `what` that has a default height (route-rules.md). Heights: Wikidata P2048, else the OSM `height` (or `building:levels` x 3.2) of the building at the spot, or a chimney's or tower's `height`.
   - Entry fields and the id rule: savedroute-format.md. Set `landmarksCurated: true`, and put the curated list in the file's `landmarks`.
   - Then run `rowfly-route --import-line <file> <same geojson>` again. That sets every `at` and `off` with the app's own maths: never compute them yourself.

6. **Decks.** (Details: bridges-decks.md.) Hand this step to the `bridge-worker` agent (give it the route file and the work folder) and run it first, before step 5 (it may move the line); wait for its one row per bridge and check it against bridges-decks.md. The main agent keeps the id and name, the ends, the line, the decisions on findings, the publish and the report to the user. If agents are unavailable, do it inline as written: Then hand the bridge stills it lists to the `route-looker` agent yourself (an agent cannot start another one) and act on its verdict.
   1. Surveyed clearances first: `rowfly-bridge-clearance <file> --print-query > q`, fetch it, `--overpass a.json`, and run the `--set-bridge ... ,survey` line it prints.
   2. Then `rowfly-route --fit-decks <file>` for the rest (it keeps typed and surveyed heights). It runs long: let it finish.
   3. `bridgeOpen` true for every bridge with water under it: `rowfly-route --set-bridge <file> --decks "N=H,open;..."`.
   4. Two bridges a few metres apart with the same outline length are one structure counted twice: check the satellite before you keep both.
   5. Piers and spans, bridge stills (150 m before each bridge, judged by the `route-looker` agent), and the fix that moves a crossing into the middle of a span: bridges-decks.md. Then `rowfly-route --import-line <file> build/<id>-spans.geojson` and rerun `rowfly-route --fill <file> --refresh shore,buildings,skyline,frontage,lamps --quiet` (step 4) and the checks (step 7). The fix can push the line against moored boats, houseboats or the bank, which the shore does not know: after every span fix, look at that bridge's approach on stills (the `--pass 150` command in bridges-decks.md) before you go on. A line move by hand goes through `--import-line` as well.

7. **Check.**
   1. `rowfly-route --validate <file>`, then `rowfly-route --lint <file> --ends <answer>` (the answer of step 2's ends query; fetch it again after a line move, RowflyStudio 1.3 or later): fix each warning or say why it stays (wide water keeps the line near the sights); an end-deck warning ("deck of … m away") is never explained, move the end. Validate after each fix.
   2. Look at it on stills: `rowfly-looks --at <km list> <file>`, or hand the file to the `route-looker` agent, which has not seen your work. RowflyStudio can open the same route on a map.
   3. **Buildings and the boat** ([references/buildings-boat-check.md](references/buildings-boat-check.md)): the flipbook in pieces of at most 2 km (`rowfly-looks ... --flipbook`), `rowfly-looks ... --building-truth <flipbook dir> <file>`, then `rowfly-boat-path <flipbook dir> <file> --truth build/map-looks/<id>/building-truth`. Fix each building it blames: the height to Apple's, or drop a footprint on the water; validate. Rerun the flipbook, the building truth and the boat path for the affected pieces after a change: the indices move when a building is removed. Never `--fill --refresh` the building parts after such a fix: it fetches the buildings again and undoes it. "Hidden by mask" is no route-data defect: list its frames in the report.

8. **Riverside cards** ([references/riverside-cards.md](references/riverside-cards.md); skip when the doctor warned about Look Around). `rowfly-looks --views cards <file>` asks Apple's Look Around for each spot in the gaps between the landmarks and writes sheets, `cards.tsv` and `phone.txt` (what the phone makes on its own). For every gap where the phone makes no card, hand the sheets to the `route-looker` agent: it keeps the best spot. `--views-keep` writes the picks into a viewpoints file; the reference says what that file does and does not do in the installed app.

## Done

The route is done when all of these hold:

- `rowfly-route --validate <file>` says "No errors";
- every `--lint` warning is fixed or explained (an end-deck warning is always fixed; "no buildings", "no skyline", "no frontage" or "no street lamps" after a failed Overpass lookup is explained, and goes into the report as a part to fill in later);
- `rowfly-route --publish <file>` succeeded after the last change.

Mark the route NOT verified until the user has seen it on the phone.

## Fill in missing parts later

A route published without some parts (Overpass was busy) is completed with an update, any time later:

1. `rowfly-route --pull <id>` (the phone may have changed the file).
2. `rowfly-route --fill build/routes/<id>.json --quiet`: it fills only what is missing and skips the rest. If Overpass is still busy, say so and stop; nothing is lost.
3. `rowfly-route --validate build/routes/<id>.json` and `--lint`, then `rowfly-route --publish build/routes/<id>.json`, and report as after any publish.

The phone fills in missing bridges, buildings, skyline and shore by itself when it opens the route; frontage and street lamps come only from this step. The user can ask for it in plain words, for example "fill in the missing parts of <id>".

## Final report

Say what you built (km, bridges, landmarks), the lint result (warnings that stay and why), what the boat check found and fixed, which steps you skipped and why (Look Around, no 3D model at a bridge, no official data for the region), the data sources and attribution lines in the notes, the parts left out because Overpass was busy (with "Fill in missing parts later" in one line: ask for it later, or run the three commands), and what you could not verify (the route is not verified until the user has seen it on the phone; the TV was not run).

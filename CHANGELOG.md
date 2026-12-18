# Changelog

## 0.8.0

- New skill `rowfly:route-audit`: `rowfly-route --audit <file>` lists what breaks the TV's water mask (shore, decks, in-water piers and landing stages, buildings over water, tree prisms, lane objects); `rowfly-route --fix <file> --only <classes>` makes the safe fixes as a dry run, then `--out <copy>`, and `--write` only on files the user did not edit in RowflyStudio.
- `rowfly:scenic-route` ends with `rowfly-route --audit <file>` and no `error` lines.
- `bridgeOpen` is written as all true for older TVs: every deck is open underneath, only its piers are solid. Do not set it.
- Needs RowflyStudio 1.6 (build 1.6-2612181842 or later for `--audit`; an older build answers unknown option: `brew upgrade --cask rowflystudio`).

## 0.7.0

- Bridges are decks: a bridge is stored as what it is in the world (`bridgeDecks`: two ends, width, height, crown, structure, piers), and where the line crosses it is worked out. The old bridge keys are still written for older TVs; `bridgeOpen` is written as all true for older TVs: every deck is open underneath, only its piers are solid (`--set-bridge ... ,open` and `,closed` are ignored).
- Older files: `rowfly-route --migrate-bridges <file>` writes the decks; its `!` lines name decks to look at.
- Side bridges: `rowfly-route --bridges` also keeps decks the line does not cross (within 600 m, over water); `--no-sides` leaves them out. `--lint` and the ends check count them: a deck within 150 m of an end still means the end moves.
- Deck numbers: `--set-bridge <file> --decks "N=H"` counts decks of `bridgeDecks` (`BN=H` counts crossings). New: `--set-bridge <file> --deck N` with `--deck-structure` (`--deck-type` is the same), `--deck-ends`, `--deck-width`, `--deck-name`, `--deck-crown`, `--pier at,length[,width[,top]]`, `--clear-piers`. A chain bridge is `suspension`.
- Piers: `rowfly-bridge-spans <file> --overpass a.json --write-piers <file>` puts the found piers into the decks, and the span check reads them first. The line goes through spans, around the piers.
- Line edits no longer re-anchor or drop bridges in a file with decks: read `bridge N no longer crossed` and `km A-B is new water` (then `rowfly-route --bridges <file> --km A-B`). The "note heights and open flags, restore them after a dropped bridge" steps are gone.
- The TV no longer fits decks to the picture; `rowfly-route --fit-decks` (Mac fit to imagery) stays.
- The agent `bridge-worker` returns one row per deck.
- Needs RowflyStudio 1.6 or later.

## 0.6.0

- Local OpenStreetMap data: the tools read OpenStreetMap from a store on your Mac (`~/Library/Caches/Rowfly/osm`, shared by all work folders) instead of asking the Overpass servers first. osmium is required and comes with the cask.
- Downloads: the first run in a region downloads that region's extract once from `download.geofabrik.de` (the log names the size first; Berlin is about 100 MB) and keeps it. Later routes, `--km` refreshes and `--extend` there do not download again. The skills tell the user before a first run in a new region.
- Refresh on request only: `rowfly-route --update-osm [<region>] [<route file>]` compares the server's checksum and downloads only when the file changed. Nothing is refreshed by itself; the log prints the data date (`OSM data: berlin 2026-12-07`) and says when it is over 6 months old.
- Overpass is the fallback only (osmium missing, a download failing, a place no region covers): two servers, `overpass-api.de` and `overpass.private.coffee`. `rowfly-route --no-osm-store` makes them answer alone.
- `rowfly-prefill` is gone: `rowfly-route --fetch-query <query file> <answer file>` sends one query file to the servers. The by-hand steps (`--answer`, `--print-…-query`, `--overpass`) are unchanged.
- `rowfly-doctor` checks osmium and the store's folder.
- Bridges and their outlines: `rowfly-route --bridges <file>` and `--bridge-types <file>` read the local data; the `--print-…-query`, `--fetch-query`, `--overpass` path is only for when they fail.
- The four lookups that went to Overpass only read the local data too: step 1's waterway (`rowfly-route --answer waterway --name <Name> --box s,w,n,e --out a.json`, then `rowfly-waterway-line`), the ends check (`rowfly-route --lint <file> --ends fetch`, or `--answer ends`), clearances (`rowfly-route --answer clearance <file> --out a.json`, then `rowfly-bridge-clearance --overpass`) and piers and spans (`--answer spans`, then `rowfly-bridge-spans --overpass`). `--print-query`, `--print-ends-query` and `--fetch-query` stay as the by-hand fallback.
- Fresh data after an OpenStreetMap fix: `--update-osm`, then `--fill --refresh <parts> --km A-B`. `--refetch` and `--max-age` apply only to answers from the Overpass servers.
- A refreshed shore keeps the reach it was made with (`shoreReach` in the file); `--fill … --refresh shore --reach M` sets another.
- Needs RowflyStudio 1.5 or later.

## 0.5.0

- Partial updates: after a line edit (`--import-line`, `--trim`, `--extend`) read `changed km` and run the `refresh:` and `bridges:` lines it prints (`rowfly-route --fill <file> --refresh <parts> --km A-B`, `rowfly-route --bridges <file> --km A-B`) instead of refreshing every part. Km ranges come only from the output of the last line edit. The finders `--buildings`, `--skyline`, `--frontage`, `--street-lamps`, `--bridges` and `--shore` take `--km A-B[,C-D]` too; what a stretch run replaces is listed in `build/fill/<id>/<part>.removed.json`.
- Less downloading: the OpenStreetMap data is cached per map cell, so `--refresh` fetches only the cells it has not seen. `--refetch` and `--max-age DAYS` pull new data (also after fixing OpenStreetMap: `--refetch --km` over that stretch); a failed fetch keeps what arrived. `--osm-extract FILE` answers from a local extract.
- Extend a route: new section in the scenic-route skill; `rowfly-route --extend <file> --end|--start LAT,LON [--line GEOJSON] [--title]` follows the water to a new end or start and looks up the bridges of the new stretch only.
- A dropped bridge is looked up again with `rowfly-route --bridges <file> --km A-B`; the heights of the other bridges stay.
- Boat check: never refresh the buildings over a stretch that has a boat-check fix; elsewhere a `--km` refresh is fine, then rerun the boat check for that stretch.
- By hand, shore, lamps, buildings, skyline and frontage: `rowfly-route --answer <layer> <file> --out a.osm.json`, `rowfly-region-data <file> --layer buildings|water|lamps --answer a.osm.json --out a.json`, then the finder with `--overpass a.json`. The old `rowfly-region-data <file>` overlay mode is gone. `rowfly-prefill --fetch` stays for bridges, ends and outlines. The country agents, the region-scout and the region-data skill follow.
- RowflyStudio's stale badges show km ranges: "Re-run here" and Map → Find Again in Selection rerun a finder over a stretch (OpenStreetMap data only).
- Needs RowflyStudio 1.4 or later.

## 0.4.0

- Overpass busy: a missing buildings, skyline, frontage or lamps part no longer stops a new route; it is published without the part, and "Fill in missing parts later" (pull, `--fill`, publish) completes it.
- One-run fill: `rowfly-route --fill <file> --quiet` fills shore, buildings, skyline, frontage and street lamps in one step (Overpass answers with mirrors, official data of the region, the finders). The scenic-route skill's steps 4 to 6 became one step 4; the later steps are renumbered (landmarks 5, decks 6, check 7, riverside cards 8). The per-finder commands stay as the fallback for a failed part.
- `rowfly-prefill --fetch` also tries the mirrors overpass.private.coffee and overpass.kumi.systems.
- The country agents and the region-data skill point at `--fill`.
- Your own regions: files in `~/Library/Application Support/RowflyStudio/Regions/` (or `$ROWFLY_REGIONS`) add to the app's registry without an app update (checked first; the same id replaces the app's region), and the new layer kind `file` loads a local GeoJSON, e.g. converted from a GeoPackage. The region-data skill and the country agents no longer tell you to copy the whole registry.
- Agent `region-scout`: finds and registers official map data for a place no region covers. The scenic-route skill checks `rowfly-region-data --covers <file>` before `--fill` and hands such a place to the scout.
- Ends and decks: `rowfly-route --print-ends-query <file>` and `--lint <file> --ends <answer>` warn about a bridge deck within 150 m of the start or end that the line does not cross (the stored bridges are only the crossed ones). The scenic-route skill runs it in step 2 and step 7 and never explains such a warning away: the end moves.
- Needs RowflyStudio 1.3 or later.

## 0.3.0

- Publish once: a new route is built completely in the work folder and published after the checks; an update is pulled, changed, checked and published at the end of the session. No publish after every step (the phone fills in bridges, buildings, skyline and shore itself and writes the file back, so mid-build publishes were refused). The review workflow publishes only at its end.
- Hard rules for the tools: no local servers or proxies, no hand-written files in the tools' cache, no patched tools. A failed lookup goes through `rowfly-prefill --fetch` and the finder's `--overpass`; if it still fails, stop and tell the user.
- Bridges: `rowfly-route --print-bridges-query` and `--bridges <file> --overpass <answer>` replace the bare-wire copy. After a line move, re-anchor with `--import-line` instead of running `--bridges` again; if bridges must be looked up again, note heights, sources and open flags first and check them after.
- After every span fix (`rowfly-bridge-spans --fix`) a stills check of the bridge's approach is mandatory.
- How to centre or move the line: `rowfly-route --export <file> --format geojson`, change the points, `--import-line`; never edit `wire` or `poly`.
- Needs RowflyStudio 1.2 or later.
- Agents `bridge-worker` (bridges, decks, piers, spans, bridge stills) and `landmark-curator` (landmark curation) on a cheaper model: the skill hands steps 8 and 7 to them (bridges first) and gets a short table back.

## 0.2.0

- README: shorter introduction.

## 0.1.0

- Skill `scenic-route`: build or update your own scenic route (line, shore, bridges and decks, buildings, skyline, frontage, lamps, landmarks) and put it on your iPhone through iCloud Drive (`--own`, `--pull`, `--publish`).
- Skill `region-data`: official buildings, water, lamps and deck clearances instead of OpenStreetMap; adding a region's sources.
- Agents: `route-looker` (visual review on rendered stills) and `region-de`, `region-uk`, `region-fr`, `region-nl`, `region-ch`, `region-us`, `region-au`, `region-jp`.

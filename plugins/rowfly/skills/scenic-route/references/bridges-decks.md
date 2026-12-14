# Bridges, decks, spans

Needs RowflyStudio 1.6 or later (a bridge is a deck in the world; `rowfly-route --migrate-bridges`, `--deck`, `--write-piers`). With an older one tell the user to run `brew upgrade --cask rowflystudio`, and stop.

Run from the work folder. `<file>` is `build/routes/<id>.json`. Make the changes below in the work folder, validate after each (`rowfly-route --validate <file>`), and publish once at the end of the session, after the checks (if publish refuses because the phone changed the file, `rowfly-route --pull <id>`, redo the change, publish).

## The model

A bridge is a deck: two ends (the centre line from abutment to abutment), a width, a height (meters from the water to the underside at the ends), an optional crown (underside in the middle), a type, a name and piers. The file keeps the decks in `bridgeDecks`. Where the line passes under a deck is worked out from the deck, not stored. A deck the line does not cross is a side bridge; it is drawn when in view. The old keys (`bridges`, `bridgeHeights`, ...) are written from the decks for older versions of the TV. Open water under a deck follows from its piers: there is no open flag to set.

Deck numbers: N is the deck's number from 1 in `bridgeDecks`, side bridges included (`rowfly-bridge-clearance` and `rowfly-bridge-spans` print it). `BN` is the Nth crossing of the line instead (the old numbering).

## Find the bridges

1. A file from an older version has no `bridgeDecks`: `rowfly-route --migrate-bridges <file>`. It writes a deck for each bridge and prints per bridge how far the old ends lay from the crossing and at what angle; a `!` (over 20 m or 10 degrees) means look at that deck. Read the output.
2. `rowfly-route --bridges <file>` (the local OpenStreetMap data; by hand only when it fails: `rowfly-route --print-bridges-query <file> > q`, `rowfly-route --fetch-query q a.json`, `rowfly-route --bridges <file> --overpass a.json`). It writes `bridgeDecks` and the old keys from them. Decks the line does not cross within 600 m over water are kept as side bridges; `--no-sides` leaves them out. Typed, fitted and surveyed fields stay; it prints a WARNING for a deck it does not find again. Run it once; a line edit does not need it again (below).
3. Outlines and piers: `rowfly-route --bridge-types <file>` (local data; by hand only when it fails: `rowfly-route --print-bridge-query <file> > q`, `rowfly-route --fetch-query q a.json`, `rowfly-route --bridge-types <file> --overpass a.json`). It writes each deck's structure, type, name, ends, width and the piers OpenStreetMap maps, keeping typed fields. It prints a line per deck.

## Types, ends, piers by hand

`rowfly-route --set-bridge <file> --deck N` sets the other fields of deck N, each marked typed (a new lookup keeps them):
- `--deck-structure beam|arch|through-arch|suspension|cable-stayed|truss|cantilever|movable|viaduct|footbridge|none` (OpenStreetMap's `bridge:structure`; `--deck-type` is the same). A chain bridge is a suspension bridge: `--deck-structure suspension`. The structure tells the TV what to draw and the water mask what to expect (suspension, cable-stayed, through-arch, truss, cantilever and movable are open under the deck).
- `--deck-ends LAT,LON,LAT,LON`, `--deck-width M`, `--deck-name TEXT`, `--deck-crown M|none`.
- `--pier at,length[,width[,top]]` (repeatable; `at` is meters along the axis from the first end; `top` above the deck makes a tower), `--clear-piers`.
Check the type and the ends on the satellite when OpenStreetMap has no outline (a guessed deck is +-40 m about the crossing): `guessedEnds` decks are not measured.

## Deck heights

A deck height is meters from the water to the deck's underside. Its source: `guess`, `osm`, `fit`, `hand`, `survey`. Fitted, typed and surveyed heights stay through a new bridge lookup.

1. Surveyed clearances first: `rowfly-route --answer clearance <file> --out a.json` (the local OpenStreetMap data; by hand only when it fails: `rowfly-bridge-clearance <file> --print-query > q`, `rowfly-route --fetch-query q a.json`), `rowfly-bridge-clearance <file> --overpass a.json`, then run the `--set-bridge ... ,survey` line it prints (N counts decks). It reads a region's official `bridges` layer, else OpenSeaMap `seamark:bridge:clearance_height`.
2. Then `rowfly-route --fit-decks <file>` fits the rest to Apple's 3D imagery on the Mac (needs Apple Maps and the GPU, so a normal Mac session). It keeps typed and surveyed heights and runs long: let it finish. It fits only where the views upstream and downstream agree; without OSM deck axes few do. The TV no longer fits decks itself.
3. Type heights by hand: `rowfly-route --set-bridge <file> --decks "N=H[,guess|,survey];..."` (deck N from 1, H meters; typed heights are marked `hand`; `"BN=H"` counts crossings). `,open` and `,closed` are ignored.
4. Where fitted heights and surveyed clearances differ by more than 1 m, the survey is the better number: report it and set it.

## Piers and spans

1. `rowfly-route --answer spans <file> --out a.json` (local data; by hand only when it fails: `rowfly-bridge-spans <file> --print-query > q`, `rowfly-route --fetch-query q a.json`), then `rowfly-bridge-spans <file> --overpass a.json` (add `--region <id>` when the registry has a `piers` layer). The file needs decks first (`--migrate-bridges`).
2. Put the found piers into the decks: `rowfly-bridge-spans <file> --overpass a.json --write-piers <file>` (it may write the route file itself; only the decks' `piers` change; a deck whose piers were typed by hand is left alone). Piers come from an official layer or OSM `bridge:support`. From then on the check reads the decks' own piers first.
3. Per deck it lists the spans between piers and banks along the deck, the span the line uses, how far the line is from each side, and a HIT when the boat's lane (+-5 m, over the deck + 10 m) touches a pier or the bank under the deck. Land 25 m and wider along the deck counts as a bank. Water is open where there is no pier or bank in the way.
4. OSM maps few piers (Paris 1 of 20 route bridges; many canals none), so no pier found is not proof: the bridge stills decide. Add a missing pier by hand with `--deck N --pier at,length[,width[,top]]`.
5. Bridge stills: `rowfly-looks --looks chase-satellite-3d --dist 400 --at <km 150 m before each bridge, comma-separated> --pass 150 <file>`, one command; it writes `build/map-looks/<id>/pass-<km>km+150-pixel.png` and more. Hand those to the `route-looker` agent: on Apple's 3D models the piers, arches and the water under the deck are visible, so it tells a hit, a missing pier or a wrong type the data missed. Where Apple has no 3D model (small towns) say so; the data alone stands.
6. Fix: `rowfly-bridge-spans <file> --fix build/<id>-spans.geojson` moves every crossing that hits or is under 8 m (`--min-clear`) from a side into the middle of its span (the widest; `--span B=K` picks another, e.g. the span nearest the sights): sideways only, flat over the deck + 40 m each side, eased back over 150 m. Then `rowfly-route --import-line <file> build/<id>-spans.geojson`. The line goes through the spans, around the piers: after the fix run the check again. A move over about 20 m changes the shore distances: rerun the shore if it says stale. Rerun the finders and `--validate`/`--lint`. The fix can push the line against moored boats, houseboats or the bank, which the shore does not know: after every span fix, look at that bridge's approach with the stills command in item 5 (mandatory) and hand the stills to the `route-looker` agent.

## After a line edit

A line edit (`--import-line`, `--trim`, `--extend`) does not move or drop decks: they stay where they are in the world and the crossings are worked out again on the new line. Read its output:
- `bridge N no longer crossed`: the line left that deck. It stays as a side bridge. Check on the satellite that this is meant.
- `km A-B is new water ... look for bridges there`: run the `bridges:` line it prints (`rowfly-route --bridges <file> --km A-B`; it only adds what it finds there; the other decks keep their bytes).
- Km ranges come only from the output of the last line edit; a later edit makes them void.
A line move by hand goes through `rowfly-route --export <file> --format geojson`, the changed GeoJSON and `rowfly-route --import-line <file> <geojson>`, never an edit of `wire` or `poly`. A file that still has no `bridgeDecks` is re-anchored the old way (a bridge whose crossing moved over 20 m is dropped): migrate it first.

## Checks

- `rowfly-route --validate <file>` reports a deck with fewer than two ends or no width, a pier outside its deck or overlapping another, a pier in the boat's lane (warning), and on a race course a pier or deck over the lanes.
- `rowfly-route --lint <file> --ends fetch`: a deck within 150 m of an end, crossed or not, side bridges included. Never explain it away: move the end.
- Doubled bridges: two decks that overlap or two crossings a few metres apart with the same outline length. Look at the satellite before you keep both.
- Guessed decks with no source: survey or fit them, or say they stay guesses.

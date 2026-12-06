# Bridges, decks, spans

Run from the work folder. `<file>` is `build/routes/<id>.json`. After each change below: `rowfly-route --validate <file>`, then `rowfly-route --publish <file>` (the publish is the last action of every change; if it refuses because the phone changed the file, `rowfly-route --pull <id>`, redo the change, publish).

## Find the bridges

1. `--bridges` reads a bare wire only. Copy the file's `wire` object to `build/map-preview/<id>.json`, run `rowfly-route --bridges <id>`, and copy the bridge keys (`bridges`, `bridgeHeights`, `bridgeSources`, `bridgeOpen`, `bridgeAngles`, ...) back into the route file.
2. Outlines: `rowfly-route --print-bridge-query <file> > q`, then `rowfly-prefill --fetch q a.json`, then `rowfly-route --bridge-types <file> --overpass a.json`. This writes each bridge's structure and deck ends.
3. A structure can be typed by hand: `rowfly-route --set-structure <file> --structures "N=suspension"` (N from 1; `"N="` clears it).

## Deck heights

A deck height is meters from the water to the deck's underside. Its source: `guess`, `osm`, `fit`, `hand`, `survey`. Fitted, typed and surveyed heights stay through a new bridge lookup.

1. Surveyed clearances first: `rowfly-bridge-clearance <file> --print-query > q`, `rowfly-prefill --fetch q a.json`, `rowfly-bridge-clearance <file> --overpass a.json`, then run the `--set-bridge ... ,survey` line it prints. It reads a region's official `bridges` layer, else OpenSeaMap `seamark:bridge:clearance_height`.
2. Then `rowfly-route --fit-decks <file>` fits the rest to Apple's 3D imagery (needs Apple Maps and the GPU, so a normal Mac session). It keeps typed and surveyed heights and runs long: let it finish. It fits only where the views upstream and downstream agree; without OSM deck axes few do.
3. Type heights by hand: `rowfly-route --set-bridge <file> --decks "N=H[,open|,closed|,guess|,survey];..."` (bridge N from 1, H meters; typed heights are marked `hand`). `,open` and `,closed` set `bridgeOpen`.
4. `bridgeOpen` true for every bridge with water under the deck. Without it the TV draws a block under the slab and hides the boat where the photo shows open water.
5. Where fitted heights and surveyed clearances differ by more than 1 m, the survey is the better number: report it and set it.

## Piers and spans

1. `rowfly-bridge-spans <file> --print-query > q`, `rowfly-prefill --fetch q a.json`, `rowfly-bridge-spans <file> --overpass a.json` (add `--region <id>` when the registry has a `piers` layer).
2. Per bridge it lists the spans between piers and banks along the deck, the span the line uses, how far the line is from each side, a HIT when the boat's lane (+-5 m, over the deck + 10 m) touches a pier or the bank under the deck, and open false with water under the deck. Land 25 m and wider along the deck counts as a bank.
3. Piers come from an official layer, OSM `bridge:support` and the shore's holes. OSM maps few piers (Paris 1 of 20 route bridges; many canals none), so no pier found is not proof: the bridge stills decide.
4. Bridge stills: `rowfly-looks --looks chase-satellite-3d --dist 400 --at <km 150 m before each bridge, comma-separated> --pass 150 <file>`, one command; it writes `build/map-looks/<id>/pass-<km>km+150-pixel.png` and more. Hand those to the `route-looker` agent: on Apple's 3D models the piers, arches and the water under the deck are visible, so it tells a hit or a wrong open flag the data missed. Where Apple has no 3D model (small towns) say so; the data alone stands.
5. Fix: `rowfly-bridge-spans <file> --fix build/<id>-spans.geojson` moves every crossing that hits or is under 8 m (`--min-clear`) from a side into the middle of its span (the widest; `--span B=K` picks another, e.g. the span nearest the sights): sideways only, flat over the deck + 40 m each side, eased back over 150 m. Then `rowfly-route --import-line <file> build/<id>-spans.geojson`. A move over about 20 m changes the shore distances: rerun the shore if it says stale. Rerun the finders and `--validate`/`--lint`.

## Checks

- Doubled bridges: two bridges a few metres apart with the same outline length. Look at the satellite before you keep both.
- Decks within 150 m of an end: move the end.
- Guessed decks with no source: fit or survey them, or say they stay guesses.

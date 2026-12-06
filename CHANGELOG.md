# Changelog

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

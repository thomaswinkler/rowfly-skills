# Changelog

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

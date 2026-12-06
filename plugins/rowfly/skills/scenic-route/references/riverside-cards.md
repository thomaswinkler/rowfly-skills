# Riverside Look Around cards

## What the phone does

The phone fills the stretches between a route's landmarks with Apple Look Around pictures of the banks ("riverside cards"), asked before the row while the app is in front. For its own shore points it asks Apple (one every 150 m per side along the water's edge, 4 m inland) and accepts a picture only when it shows water (the lower half), open sky, no place label and is no copy of another card. The result is at most 30 cards, spaced at least 600 m apart and 300 m from any landmark's pass (Normal card spacing; Sparse 1000 m, Dense 400 m). A route without `shore` has none. Where the phone's own shore points show walls, fences, trees or no water, a hand-picked spot can fill the gap. A hand-picked spot skips the water and sky checks (the picture itself decides) and wins over an automatic spot within 300 m.

## Judge the spots on the Mac

1. `rowfly-looks --views cards <file>` (`<file>` is `build/routes/<id>.json`) (add `--every 75` on long routes; `--views-spacing sparse|normal|dense`, `--views-max N`) asks Apple for each spot in the gaps between the curated landmarks and the bridges, about 2 s each, as the phone asks (1280 x 720 at 2x), and judges each with the phone's checks. Needs Apple's Look Around (a normal Mac session with network).
   - `GEOError -15` three times in a row stops it: Apple's rate limit after about 200 requests. Wait an hour and rerun; answers are cached.
2. Answers are cached under `build/skyline-views/`, so the same command again judges offline and writes `build/skyline-views/cards-<id>/`:
   - `sheet-N.png`: contact sheets, 6 spots per page, in route order,
   - `cards.tsv`: one row per spot (columns `n`, `gap`, `at` meters along the line, `side`, `lat`, `lon`, `off`, `phone`, `water`, `sky`, `labels`, `result`, `file`),
   - `phone.txt`: the phone's own run simulated on its own points: which cards it would make.
   The gaps leave out shots only the phone's plan knows, so they can be a little longer than on the phone.
3. For every gap where `phone.txt` says the phone makes no card, hand that gap's sheets to the `route-looker` agent. It keeps the best spot: open water across to the far bank, sky above, and no wall, fence, trees or parked boat close in front. Spots that are "no coverage" or show a place label are out. At most one per gap, 600 m apart.
4. Write the picks into a viewpoints file: `rowfly-looks --views cards <file> --views-keep "N;N=Title" --views-city <viewpoints file>.json --views-id <city prefix>`. `N` is a spot's number in `cards.tsv`, `=Title` an optional title (default `<water> · <north|east|south|west> bank`); spots with no coverage, an error or a label are skipped. An existing file keeps its other entries; same id is replaced.

## Viewpoints file

```json
{"city": "Berlin", "views": [
  {"id": "berlin-2150", "lat": 52.51234, "lon": 13.40123, "title": "Spree · north bank", "subject": "Riverside"}
]}
```

`id` is the prefix, a dash and the spot's distance along the line in meters. `subject` "Riverside" marks a card spot (a view without a camera is a card spot only; it serves a line that passes within 300 m). Other keys (`cam`, `crop`, ...) are for fitted skyline views and are not needed.

## Where it is read

- The phone reads such files from its app bundle at build time (a folder of city files in the Rowfly source). The installed RowflyStudio and the tools do not load a file from your work folder or the iCloud Routes folder for cards, and RowflyStudio's bundled city files are read-only. So the file you write is a result to keep or to send to the Rowfly maintainers; it does not change a phone by itself, and publishing the route does not publish it. The route file is unchanged by this step, so there is nothing to publish. The card spots the phone finds on its own still work without it.

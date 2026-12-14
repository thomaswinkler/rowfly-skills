# Scenic route rules

What a finished scenic route looks like (the file is `build/routes/<id>.json`, called `<file>` here). After changes to the file: validate; publish once, after the checks (`rowfly-route --publish <file>`). `rowfly-route --lint <file>` turns most of it into numbers.

## Ends

- No start or end within 150 m of a bridge deck. A route starts in open water before its first bridge and ends past its last bridge or before it, at a named spot.
- Use places on the water. A rowing route has no lock: check the waterway for locks before you pick the ends.
- When the named goal is off the water, end where the water comes closest to it and say so in the `notes`.

## Line

- No hard turns: at most about 37 degrees over 60 m of travel. The boat follows the line, so every corner is an arc (radius up to 150 m; as tight as about 55 m only for a U-turn).
- A bridge crossing stays straight for 60 m on each side of the deck (at least 40 m).
- At least 40 m from the traced shore.
- Narrow water (under about 80 m wide): the line stays mid-stream. `--lint` reports a line off the middle.
- Wide water (over about 300 m): the line runs 80 to 150 m off the bank that has the sights (piers and moored ships: 40 m and more). It crosses over where the sights change sides, and passes under a bridge in the span nearest the sights.
- Why: the director films a landmark only within 400 m of the line and stands its cameras 350 to 900 m away on the far side of the boat. A line down the middle of wide water gives small, distant shots.
- Never move landmarks or bridges by hand after a line change: run `rowfly-route --import-line <file> <line.geojson>`. The bridge decks stay where they are in the world and the crossings are worked out again (read `bridge N no longer crossed` and the `bridges:` line for new water; see bridges-decks.md); it re-measures only where the line moved, moves each deck's shadow, puts back skyline landmarks the edit dropped, and sets every landmark's `at` and `off` with the app's own maths.

## Bridges

- Every bridge near the line is a deck in `bridgeDecks`: ends, width, one height, a type, piers. The ones the line passes under give its crossings (`bridges`, in route order); the others are side bridges.
- Open water under a deck follows from its piers; there is no open flag. The line passes under a deck through a span, not at a pier: `rowfly-bridge-spans` checks it.
- A chain bridge is a suspension bridge: type it by hand when OpenStreetMap does not.
- Two bridges a few metres apart with the same outline length are one OSM structure counted twice: keep one.
- Details: bridges-decks.md.

## Landmarks

- 6 to 19 curated sights per route, in route order, with `landmarksCurated: true`.
- Keep sights you can see from the water within 400 m of the line. Towers of 150 m and more may stand up to 1.6 km off.
- Each one the director should film has a `height`, or a `what` with a default height: Bridge 30, Cathedral 45, Tower 60, Lighthouse, Monument, Obelisk 30, Castle, Palace, Fort, Church, Town hall, Theatre, Museum, Station, University, Library 25, Parliament, Government building, Stadium 35, Historic ship, Windmill, Monastery, Manor 18, Landmark 30. Other words (Chapel, Concert shell, Boathouse) have none: give a `height`.
- Heights: Wikidata P2048, else the OSM `height` (or `building:levels` x 3.2) of the building at the spot, or a chimney's or tower's `height`.
- Drop what the automatic list lets through: towns, stations, sports grounds, Stolpersteine, plain bridges nobody would film.
- A route's landmark list is hand-curated: the monthly or automatic search never replaces it.
- Entry fields: savedroute-format.md.

## Shore, buildings, lamps

- `shore` (the water's outline) must contain 100 % of the line: `--shore` says "route inside 100.0 %". It stays under 64 KB.
- Buildings, skyline (tall buildings within 1 km) and frontage (buildings facing the water) come from official data first (the `rowfly:region-data` skill), OpenStreetMap only where no official layer covers the place.
- Street lamps from the lamp query. Put the licence attribution lines the data tools print into `notes`.
- After a line move of about 20 m or more rerun the shore (and the finders that follow the line).

## What `--lint` checks

| Check | Rule |
|---|---|
| closest bank | both sides, and whether a bridge is next to it (a bridge near the bank is no defect) |
| off the middle | water under 80 m wide: the line is not mid-stream |
| hardest turn | over 60 m of travel, at most about 37 degrees |
| deck near an end | a deck within 150 m of the start or end, side bridges included; with `--ends fetch` (or a saved `--answer ends`) also decks the file does not hold |
| bridges counted twice | same structure listed as two bridges |
| guessed decks | a deck height with source guess or none |
| landmarks | count outside 6 to 19, missing heights |
| parts | a part not filled (shore, buildings, skyline, frontage, lamps) |

Fix each warning or say why it stays. Wide water keeps the line near the sights on purpose.

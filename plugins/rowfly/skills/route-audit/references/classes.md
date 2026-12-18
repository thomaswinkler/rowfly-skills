# Audit classes

What each class of `rowfly-route --audit` means for the TV's water mask, whether `--fix` repairs it, and the hand fix in RowflyStudio when it does not. `--only` takes the full id or the part before the dot (`deck`, `shore`, `object`). Severity: `error` breaks the picture or the rules; `warning` is likely to; `info` is to look at. All numbers use the app's geometry.

Courses (regatta courses, files named `scenic-course-…`) and rivers differ: a course's shore is a traced ring set (rebuilt by `--fix` only when a `shore.*` class is named in `--only`: `--all` leaves it out, because the rebuild replaces the whole shore, hand work included); a river's shore is the OpenStreetMap river, which `--fix` does not rebuild.

## Shore

| Class | Meaning | `--fix` | By hand |
|---|---|---|---|
| `shore.complex` | Too many vertices per km of shore (a course over 100; the cleanest course has 40), spikes over 150°, segments under 2 m, tiny rings. The mask works on the ring set: ragged shores give ragged water edges and cost time. | Course: shore rebuilt at 300 m reach. River: no | River: RowflyStudio, Shore, Simplify |
| `shore.reach` | A course's `shoreReach` is over 300 m: other waters (lakes, ponds) beside the course end up in the shore. | Yes (rebuild, below) | `--fill <file> --refresh shore --reach 300` |
| `shore.sidewater` | Outer rings the line does not run in (area, distance). The mask may call side waters water in the picture. | Course: only the line's water kept. River: no | Shore, Delete Ring in RowflyStudio |
| `shore.offosm` | The shore's bank is 10 m or more from OpenStreetMap's. The shore may be the better one (traced from imagery). | No: needs a human | Compare on Satellite in RowflyStudio; Shore, Snap to Waterline or Snap Along |
| `shore.nominal` | The nominal 60 m band stands in for water: the shore is missing or a stub (error on a course or where OpenStreetMap has wider water). | Course: rebuilt. River: no | `--fill <file> --refresh shore` |
| `line.onland` | The line leaves the shore's water (error). The boat is on land in the mask. | No | Move the line: `--export <file> --format geojson`, edit, `--import-line`; or fix the shore |
| `banks.stale` | Stored banks are 5 m or more from what the shore measures. | Yes (measured again) | Inspector, banks |

Shore rebuild: it runs on a throw-away copy; the official water layer of the region where there is one and the network answers, else OpenStreetMap; only the water the line runs in is kept, and the result is taken only when the line is 100 % inside it and it fits 64 KB. Otherwise the class stays and `--fix` says why.

## Bridge decks

| Class | Meaning | `--fix` | By hand |
|---|---|---|---|
| `deck.guessed` | `guessedEnds` set and the ends not set by hand (error): the deck can be tens of metres off a 300 m river, so water shows through where the bridge is and a deck covers water where it is not. | Yes: ends (clipped to the water crossing plus 10 m each side) and width from the matching OpenStreetMap bridge; height and source kept; piers move with the axis, crown, shadow, approaches and thickness not set by hand are reset | RowflyStudio: measure the ends on Satellite, or `--set-bridge <file> --deck N --deck-ends …` |
| `deck.width` | Width over 4 m and 25 % off the bridge outline's (or the `width` tag). | Yes, unless `width` is a hand field | `--set-bridge <file> --deck N --deck-width M` |
| `deck.angle` | The deck's axis is over 3° off the bridge's axis: one end sits off the real deck. | Yes, unless `ends` is a hand field | Inspector, deck ends |
| `deck.missing` | An OpenStreetMap bridge over the water within 150 m of the line has no deck (error where the line passes under it). The mask shows water through the bridge. | Yes: the deck the finder makes (ends clipped to the water). Not for a footway on a mapped pier or jetty (the pier is added, by `inwater.missing`), not for a side footway under 25 m, a causeway over 400 m, or a deck within 150 m of an end | `rowfly-route --bridges <file> --km A-B`; or a deck in RowflyStudio |
| `deck.ends` | A deck within 150 m of the line's start or end (the lint rule). | No | Move the end until no deck is within 150 m |

Fields a deck lists in `hand` (a person set them) are never changed by `--fix`; the audit reports them as `info` ("kept").

## In-water things

| Class | Meaning | `--fix` | By hand |
|---|---|---|---|
| `inwater.missing` | Piers, pontoons, jetties, floating things, ferry terminals, landing stages, houseboats within 150 m of the line, 20 m² or more in the water and not covered by a building or a course object: the mask paints water over them. | Yes, except marinas and anything over 400 m across. Course: a course object (1 m high). River: a low `kind s` building (not seen on the TV) | A marina or a long breakwater: RowflyStudio's object tool (a course) or a building footprint (a river), at its real height |
| `building.overwater` | A building footprint in the shore's water (over 5 m²): a bridge outline drawn as a building, or a solid block over the river. | No | Delete the entry or trim the footprint; a bridge becomes a deck; hand edits to a building's `h` in the text only, then `--validate` |

## Course objects

| Class | Meaning | `--fix` | By hand |
|---|---|---|---|
| `object.prism` | The 18 m tree prisms (from 3 m) that touch the water: they hide water behind them without being trees. | Yes: on land removed; touching the water: a crown where a mapped tree is near, else removed | RowflyStudio's tree tool (crowns) |
| `object.land` | Objects entirely on land never act on the mask. | Yes: removed | Delete in RowflyStudio |
| `object.lane` | An object reaches 2 m or more into the lane field (error): it hides the water the boats row on. | Only where a deck covers it; otherwise reported | Move or delete it in RowflyStudio |
| `object.missingcrowns` | A course without crowns and 3 or more mapped trees within 15 m of the water. | No | The tree tool |
| `stand.water` | A stand over 10 m² in the water (a validate rule). | Yes: `off` outward until it clears, plus 8 m | Inspector, stand offset |

## Reading a run

- `note:` lines: a lookup failed, that class did not run. Not clean.
- "not fixable automatically: <class> (n): <why>" in a `--fix` run: the hand fix is in the tables above.
- Counts before and after per class are printed; a class that stays the same after its fix explains why in the dry run.

# Saved route file

A route of your own is one JSON object (a `SavedRoute`) with the route's geometry in `wire`. The tools write all of it. A hand-written file is needed only for water the builder cannot follow (canals: SKILL.md step 2), and then only a minimal object; the finders add the rest.

The file is `build/routes/<id>.json` in the work folder; published, it is `<id>.json` in Rowfly's iCloud Routes folder. The `id` inside the file is exactly `<id>`, the file name without `.json`.

- Id rule: lowercase letters and digits with single hyphens (`^[a-z0-9]+(-[a-z0-9]+)*$`), e.g. `tokyo-sumida`. It is fixed forever; a different id is a second route, so never rename an id to update.
- File-name rule: the file name is `<id>.json`. The phone takes the id from the file name and rejects a file whose `id` differs.
- The key `scenic` must not be present: the phone rejects a file that has `scenic: true`.
- What the phone requires: `id`, `name`, `start`, `end`, `wire` (with `poly`) and a file that decodes; the other keys are optional (the tools write them). An update is the same id with the same file name: the phone replaces the route and keeps its progress.

Dates are seconds since 2001-01-01 00:00 UTC (Swift's reference date; a JSON number). Coordinates are decimal degrees (`lat`, `lon`). Pretty-printed with sorted keys and a final newline is what the tools write: edit values in place, do not re-dump the file with another JSON writer (number text and key order change, and the tools' diff and tests compare bytes).

## Top level

| Key | Type | Meaning |
|---|---|---|
| `id` | string | `<id>`, equal to the file name without `.json` |
| `name` | string | Title on the phone: `City · Water, A → B` |
| `created`, `edited` | number | Seconds since 2001. The app refreshes its stored copy only when `edited` is newer; the tools set it |
| `request` | object | What was asked: `waterKind` (`river`, `coast`, `lake`, `open`), `waterName`, `startPlace`, `destinationPlace`, `direction` (`towards`, `compass`, `upstream`, `downstream`, `unspecified`), `area`; optional `compass`, `distanceKm`, `via`, `roundTrip` |
| `start`, `end` | `{lat, lon}` | The ends |
| `via` | `[{lat, lon}]` | Optional via points |
| `stops` | array | `[]` (or `{name, point, along, off}`) |
| `text` | string | Optional: the description as typed |
| `notes` | `[string]` | Assumptions and attribution lines |
| `scenic` | - | must not be present |
| `progress` | number | `0` for a new route; the phone keeps its own progress on an update and writes it back into the file |
| `landmarks` | array | Curated sights (below) |
| `landmarksCurated` | bool | `true` when `landmarks` is the curated list |
| `wire` | object | The route (below) |

## `wire`

| Key | Type | Meaning |
|---|---|---|
| `v` | number | `1` |
| `kind` | string | `river`, `coast`, `lake` (an open-water route writes `coast`) |
| `water`, `from`, `to` | string | Names |
| `len` | number | Meters, a sanity check (the app recomputes it from `poly`) |
| `poly` | string | The line as an encoded polyline at 1e-5 degrees (the usual Google algorithm, precision 5). A minimal file may hold two points; `--import-line` replaces it |
| `bridgeDecks` | `[deck]` | The bridges as they stand in the world (RowflyStudio 1.6 and later; below). The line's crossings are worked out from them; a deck the line does not cross is a side bridge |
| `bridges` | `[[at, length]]` | Legacy keys, written from the decks for older TVs (the crossings only): per bridge, in route order: meters along the line at the middle of the deck, meters of line under the deck |
| `bridgeHeights` | `[number]` | Meters from the water to the deck's underside, one per bridge, 0 unknown |
| `bridgeSources` | `[string]` | One of `guess`, `osm`, `fit`, `hand`, `survey`, or `""` |
| `bridgeOpen` | `[bool]` | Open air under the deck down to the water; derived from the piers, do not set it |
| `bridgeAngles` | `[number]` | Degrees clockwise from the route's direction, in (0, 180); 90 square across |
| `bridgeEnds` | `[[lat1, lon1, lat2, lon2]]` | The whole deck's centre line at 1e-5, or `[]` |
| `bridgeStructures` | `[string]` | `suspension`, `cantilever`, `arch`, `beam`, ..., or `""` |
| `bridgeShadow`, `bridgeThickness`, `bridgeAngleHand`, `bridgeWidthHand`, `bridgeAdded`, `bridgeStructureHand`, `bridgeEndsHand` | arrays | Per bridge, written by the tools; absent when none applies |
| `shore` | `[{p, h?}]` | The water's rings: `p` an encoded polyline (not closed), `h: true` for a hole |
| `buildings`, `skyline`, `frontage` | `[{h, b?, p, k?}]` | Roof height `h` and base `b` in meters (`b` only when not 0), footprint `p` as an encoded polyline, kind `k` (`o` office, `r` residential, `c` commercial, `v` civic, `i` industrial, `s` structure; absent when other) |
| `lamps` | `[{c?, k?, p}]` | Street lamps per class `c` (absent road, `p` promenade, `n` mapped) and colour `k` (kelvin); `p` polylines joined by single spaces, every point a lamp |
| `lampK` | number | The route's default lamp colour in kelvin |
| `lights` | array | Hand-made floodlit targets (RowflyStudio edits them) |

All wire arrays that run per bridge have one entry per bridge, in the order of `bridges`. A reader with `bridgeDecks` ignores the legacy keys and works the crossings out itself; edit decks with `rowfly-route --set-bridge`, never by hand in the file.

### `bridgeDecks` entry

| Key | Type | Meaning |
|---|---|---|
| `ends` | `[lat1, lon1, lat2, lon2]` | The deck's centre line, abutment to abutment, at 1e-6 degrees |
| `width` | number | Meters, square to the axis |
| `height` | number | Meters from the water to the underside at the ends; absent: 6 (a guess) |
| `crown` | number | Underside in the middle; absent: flat |
| `thickness` | number | Absent: 1.5 |
| `type` | string | `beam`, `arch`, `throughArch`, `suspension`, `cableStayed`, `truss`, `movable`, `viaduct`, `footbridge` |
| `structure`, `name` | string | OpenStreetMap's own bridge word; the deck's name |
| `piers` | `[{at, length, width?, top?}]` | `at` and `length` in meters along the axis from the first end; `width` across (absent: deck width + 2); `top` meters above the water (above the underside: a tower) |
| `approaches` | `[number]` | Ramp length beyond each end |
| `shadow` | `[lat, lon]` | Middle of the deck's shadow on the water |
| `source` | string | `guess`, `osm`, `fit`, `hand`, `survey` |
| `hand` | `[string]` | Fields set by hand, kept by a new lookup |
| `added`, `guessedEnds` | bool | Drawn or added by hand; ends made from an old crossing, not measured |

Absent fields mean none, false or empty.

## Landmark entry

| Key | Type | Meaning |
|---|---|---|
| `id` | string | `"lm"` + the last 8 hex digits of the FNV-1a 64-bit hash of `"osm/<Wikidata Q-id>"` (lowercase hex, UTF-8 bytes, offset 0xcbf29ce484222325, prime 0x100000001b3). `rowfly-landmarks --out` writes it |
| `kind` | string | `"landmark"` |
| `lat`, `lon` | number | 5 decimals |
| `title` | string | The name (local language) |
| `what` | string | Class word: Bridge, Cathedral, Tower, Church, Museum, Palace, Station, University, Stadium, Landmark, ... (route-rules.md has the default heights) |
| `height` | number | Meters; optional when `what` has a default |
| `links` | number | Wikipedia editions (the sitelink count): how well known it is |
| `at`, `off` | number | Meters along the line and meters off it. Set by `rowfly-route --import-line`: never compute them |
| `again` | `[number]` | Further passes of a line that returns |
| `closeUp` | `{heading?, distance?, pitch?}` | Optional 3D close-up camera: degrees true from the camera toward the landmark, meters from the camera to the landmark's middle, degrees from straight down (at most 72) |

Extra keys the candidate list adds (`q`, `types`, `score`) are ignored by the app; drop them.

## Minimal hand-written file (an own route)

Saved as `build/routes/<id>.json`, with `<id>` the same in the `id` key and the file name (for example `berlin-teltow`). No `scenic` key.

```json
{
  "id": "<id>",
  "name": "City · Canal, A → B",
  "created": 818203302,
  "edited": 818203302,
  "request": {"waterKind": "river", "waterName": "<Name>", "startPlace": "A", "destinationPlace": "B", "direction": "towards", "area": "City"},
  "start": {"lat": 0.0, "lon": 0.0},
  "end": {"lat": 0.0, "lon": 0.0},
  "stops": [],
  "progress": 0,
  "notes": ["One sentence for the route's details."],
  "text": "Canal from A to B",
  "wire": {"v": 1, "kind": "river", "water": "<Name>", "from": "A", "to": "B", "len": 100, "poly": "<two points, encoded>"}
}
```

Then `rowfly-route --import-line <file> <line.geojson>` writes the real line and its length, and the finders fill the rest.

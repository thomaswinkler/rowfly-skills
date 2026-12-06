# Buildings and the boat

The TV hides the water wherever a `buildings` prism stands in the frame (the building cover), so the boat is never drawn on a roof. A wrong height or a footprint on the water therefore hides the boat or draws it on a roof. The check follows the boat through every frame the TV will show and blames the building.

Only the route's own `buildings` cover: buildings over 6 m within 150 m of the line, at most 600, 12 m where OSM has no height. Official data (`rowfly:region-data`) replaces most of those guesses. `skyline` and `frontage` do not cover.

## Run it

Everything runs from the work folder (`<file>` is `build/routes/<id>.json`), one heavy run after another, in the foreground.

1. **Flipbook with the director's shots**, in pieces of at most 2 km (macOS MapKit keeps about 250 MB per 6x frame; a whole route in one process dies in `IOGPUMetalTexture`). For km 0, 2, 4, ... one command each, about 1 minute each:
   `rowfly-looks --at none --looks chase-satellite-3d --auto-distance middle --flipbook <km>,2 --flipbook-shots scenic --flipbook-keep 1 --scale 6 --seq 0 <file>`
   Output: `build/map-looks/<id>/flipbook-chase-satellite-3d-p60-dauto-middle-s100@6x/` (the "flipbook dir").
2. **Apple's building heights** for those frames, the whole route in one run:
   `rowfly-looks --looks chase-satellite-3d --auto-distance middle --building-truth <flipbook dir> <file>`
   `build/map-looks/<id>/building-truth/building-truth.md` lists, per building, Apple's height and the prism's pixels over Apple water. A tall building in front of the water covers water in perspective too: that list alone is no defect.
3. **The path check** (compiles first; two masks per frame; 10 to 20 minutes for 200 frames):
   `rowfly-boat-path <flipbook dir> <file> --truth build/map-looks/<id>/building-truth`
   Optional: `--overlay` (draws the path on each frame), `--frames k,k` (only those frames). Output: a table on stdout, `results.json` in `build/boat-path/<flipbook dir name>/`, and `boat-path.json` in the flipbook dir (RowflyStudio reads it: its Checks list the warnings, and a click selects the building).

## Read the table

It walks the bow every 2 m through the stretch of route in which the TV shows each frame, reads the water mask under the hull (bow, middle, stern; bridge stretches left out), with the cover on and off.

| Class | Meaning | Failure |
|---|---|---|
| ok | boat on water | no |
| behind building | the cover hides the boat and the camera's ray to the hull really passes through the blamed building: a real building in front | no |
| hidden by cover | the cover hides the boat with no `buildings` prism on the ray: the cover's shape is wrong | yes |
| on a roof | a prism of `buildings`, `skyline` or `frontage` stands where Apple's map has a building at the hull, and the boat is drawn on it | yes |
| prism only | a prism where Apple has no building: the prism is bigger than the real building | no |
| hidden by mask | the TV's water mask does not see the water under the boat with the cover off too (a narrow canal in tree shade, say) | no: not route data |
| partial, off frame | edge cases | no |

Exit 1 on any "hidden by cover" or "on a roof". "hidden %" per frame is the share of samples under the cover threshold for any cause; frames at 50 % or more are listed at the end.

"Hidden by mask" is no route-data defect: list the frames of that 50 % list in your report and do not change the route for them.

## Fix

For each building the table blames:

- Set its height `h` to Apple's (from `building-truth.md`; Apple's height is unreliable at its 150 m cap and for bridge towers), or
- drop the building when its footprint is on the water.

RowflyStudio's inspector does either: open the work copy `build/routes/<id>.json` with File → Open, not the iCloud copy, so the publish checks still run (the Checks list the warnings from `boat-path.json`). In a session without the GUI there is no `rowfly-route` command for it: change only that entry's `h` in place in the file text (never re-dump the JSON), or remove the entry, then `rowfly-route --validate <file>`; publish once with the other checks done (SKILL.md "Check, then publish once"). `<file>` is `build/routes/<id>.json`. After a change rerun steps 1 to 3 for the affected pieces: the indices move when a building is removed.

A `frontage` copy of a fixed building keeps its old height (it only matters for night lights; the check skips copies).

## Limits

- The check uses OSM's deck heights for the left-out bridge stretches, not the TV's fitted ones.
- Occluding buildings and trees in front are not modelled in the building truth: a nearer building counts as building.
- The colour thresholds of the building truth were measured on a few cities; look at `overlay-*.png` before you trust a surprising height.

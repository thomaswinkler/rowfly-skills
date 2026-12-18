# Frame checks (optional, with the TV's cached frames)

The audit measures the file. Frames show what the mask does. They exist when you copied a TV's `Library/Caches/map/<route key>/<look folder>/` off the Apple TV or made a flipbook with `rowfly-looks --flipbook`; without them skip this.

`rowfly-boat-path <frames dir> <file> [--truth <building-truth dir>] [--overlay] [--frames k,k]` follows the scull through every frame and checks the mask under the hull (two masks per frame, building cover on and off; 10 to 20 minutes for 200 frames, CPU only). The classes: ok, behind building (true occlusion), hidden by cover (the cover's shape is wrong), hidden by mask, partial, on a roof, prism only, off frame. See the scenic-route skill, references/buildings-boat-check.md.

- A run in a flipbook dir writes `boat-path.json` into it (RowflyStudio reads it). To keep a frames dir untouched (a copy for the audit), copy the dir first, or use a RowflyStudio release whose `rowfly-boat-path` has `--out` (then only the out dir gets the report).
- A course set made with 50 m frames needs `--look chase-satellite-3d-p60-dauto-middle-s50`; the default look has 100 m frames and puts every chase frame's stretch wrong.
- A "hidden by mask" run is either a true occlusion (a truss, a moored boat on the line, a tall building between camera and boat), a route problem (the line runs on a lock wall) or, rarely, a mask failure. Look at the overlay (`--overlay`) before you blame the mask, and do not change the mask or the route on a guess: say what you saw.
- Newer RowflyStudio releases pass the TV's mask switches to the check by default (`--lab-defaults` for the old masks); with an older release the masks use the lab's defaults and differ from the TV's.

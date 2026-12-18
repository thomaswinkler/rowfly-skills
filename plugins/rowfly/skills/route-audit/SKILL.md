---
name: route-audit
description: Audit a Rowfly scenic route file for everything that can break the TV's water mask (shore too complex or wrong, line on land, bridge decks guessed, too wide, rotated or missing, in-water piers and landing stages missing, buildings over water, tree prisms, lane objects, stale banks), fix what is safe to fix automatically, and check the frames. Use when asked to check, audit or clean up a route, before a route is called done, or when the boat or the water looks wrong in a route.
---

# Route audit: what breaks the water mask

`rowfly-route --lint` and `--validate` read the route rules; they do not read course objects, tree crowns, buildings over water or OpenStreetMap's in-water structures. `rowfly-route --audit` does: it measures the file against OpenStreetMap (the local store) with the app's own geometry and prints findings by km. `rowfly-route --fix` repairs the classes that are safe to repair. Class by class (what it means for the mask, fixable or not, how to fix by hand in RowflyStudio): [references/classes.md](references/classes.md). Read it before you fix anything.

## Step 0: check the tools

Run `rowfly-doctor --for scenic-route`; fix a required FAIL first (see the scenic-route skill's step 0). Then `rowfly-route --audit` must be known: if it answers with an unknown option, RowflyStudio is older than the release that ships it; tell the user to run `brew upgrade --cask rowflystudio` and stop. The audit reads the local OpenStreetMap data like the finders (Overpass is the fallback); the first run in a new region downloads its extract (tell the user first, see scenic-route).

## HARD RULES

- **Never `--write` a route file the user has edited in RowflyStudio without asking.** Their edits (decks by hand, ends, shore) are the better data. Use `--out <copy>` and let them review the copy in RowflyStudio, then they save or you write on their yes.
- Fix only what the user's request covers: run `--fix` with `--only <classes>` and read the dry run first. `--all` only when the user asked for a full clean-up. `--all` never rebuilds the shore (a traced or edited course shore would be replaced whole): it prints a "shore skipped" line; the shore classes run only when named, e.g. `--only shore.reach`, and only when the user did not trace or edit the shore in RowflyStudio.
- A class marked "report only" is never fixed by a script: give the user the finding (km, ids) and the hand fix from references/classes.md.
- Never "explain away" an error. An `error` line stays until it is fixed or the user has decided it stays.
- Run one heavy job at a time, in the foreground. No local servers, no hand-written files in `build/route-cache`.

## Workflow

`<file>` is the route file (`build/routes/<id>.json` of a route of your own; any path for a copy).

1. **Audit, read only.** `rowfly-route --audit <file>` (several files: one after the other; `--only deck,inwater.missing` limits it to classes, the part before the dot is enough; `--json <out>` writes the machine-readable list, default `build/audit/<route name>.json`). Output: one line per finding `error|warning|info <class>: <message> (km X.XX)`, sorted by km, a count per class, `Audit: N errors, M warnings`. Exit 1 on errors. A `note:` line means a lookup failed and that class was skipped: say so, do not call the route clean.
2. **Read the findings by km.** Go through the lines from km 0: group them by place (a bridge with a missing deck, a pier next to the line) and say in one sentence what each group does to the water mask (references/classes.md). Errors first. Note which classes are fixable.
3. **Dry run.** `rowfly-route --fix <file> --only <class,class>`: prints every change and the audit's counts before and after, writes nothing. Read the diff line by line: a deck whose width changes by 20 m, a shore rebuild, removed objects. Anything you would not do by hand: leave that class out.
4. **Write to a copy.** `rowfly-route --fix <file> --only <classes> --out <copy>.json` (a folder of your own, never the Routes folder in iCloud Drive). Then on the copy: `rowfly-route --audit <copy>` (the counts must have fallen as the dry run said, no new errors), `rowfly-route --validate <copy>` ("No errors"), `rowfly-route --lint <copy> --ends fetch` (fix or explain each warning; an end-deck warning is never explained). Fix the rest by hand (references/classes.md), then audit again.
5. **Only then `--write`.** `rowfly-route --fix <file> --only <classes> --write` changes the file itself (a temporary file next to it, renamed, `edited` bumped) and only when: the file is not one the user edited in RowflyStudio, or they said yes to this write after seeing the copy. Otherwise hand over the copy and its path.
6. **Frames, when the TV's cached frames exist** ([references/frames.md](references/frames.md)): `rowfly-boat-path` shows whether the boat is hidden or drawn on a roof. Optional; it needs frames copied off the Apple TV or a flipbook.

## What the audit cannot tell

It measures the file, not the picture. A clean audit does not prove the mask on the TV; it removes the known causes. The fixes were not looked at on the TV. Mark a route NOT verified until the user has seen the water and the boat on the TV or in RowflyStudio's Preview.

## Network

- `--audit`: the local OpenStreetMap data; the finders it uses fall back to the Overpass servers.
- `--fix` rebuilding a course's shore (classes `shore.complex`, `shore.reach`, `shore.sidewater`, `shore.nominal`): it asks the region's official water layer first (needs the network, per region host), and falls back to OpenStreetMap when the layer or the network fails. Say which one ran (the output tells). The fixes never touch the network otherwise.

## Report to the user

Say: the file and what you ran; per class the counts before and after; what was fixed (and in which file: copy or the original); what is report-only with km and the hand fix; what you could not check (a skipped class, the TV); where the copy is and how to open it in RowflyStudio. Never say "the water mask is fixed": say the audit is clean and that it is not verified on the TV.

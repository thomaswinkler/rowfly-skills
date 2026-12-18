# rowfly-skills

A Claude Code plugin marketplace with skills and agents for building scenic rowing routes for Rowfly. The skills drive the command line tools that come with RowflyStudio.

## Requirements

- macOS 15 or later on Apple silicon.
- RowflyStudio 1.6 or later (the skills use the deck model (`rowfly-route --migrate-bridges`, `--set-bridge --deck`, `rowfly-bridge-spans --write-piers`), `rowfly-route --fill … --km`, `--extend`, `--answer`, `--update-osm`, `--fetch-query`, `--lint --ends fetch`, `--answer ends|clearance|spans|waterway`, `rowfly-doctor`, `rowfly-boat-path` and the `--bridges` query flags, which older versions lack):
  `brew install --cask thomaswinkler/rowflystudio/rowflystudio`
  (tap: https://github.com/thomaswinkler/homebrew-rowflystudio). Update with `brew upgrade --cask rowflystudio`.
- osmium: it comes with the cask (`osmium-tool`). The tools read OpenStreetMap data from a local store on your Mac, which osmium fills from Geofabrik's extract of the region.
- Claude Code.

Every skill starts with `rowfly-doctor`, which checks the tools and the network and says what is missing.

## Install

```
/plugin marketplace add thomaswinkler/rowfly-skills
/plugin install rowfly@rowfly-skills
```

Update: `/plugin marketplace update rowfly-skills`, then `/plugin update rowfly@rowfly-skills`.

## What is in it

Skills:

| Skill | Use for |
|---|---|
| `rowfly:scenic-route` | Building or updating a scenic route of your own and putting it on your iPhone: line, shore, bridges and decks, buildings, skyline, frontage, street lamps, curated landmarks. Its `references/` hold the route rules, the saved-route format, bridge and deck rules, the building and boat-path check and the riverside cards. |
| `rowfly:route-audit` | Auditing a route file for what breaks the TV's water mask (shore, decks, in-water piers and landing stages, buildings over water, tree prisms, lane objects) and fixing the safe cases on a copy; frame checks with `rowfly-boat-path`. Needs the RowflyStudio release that has `rowfly-route --audit`. |
| `rowfly:region-data` | Official buildings, water, lamps and deck clearances per region instead of OpenStreetMap; checking and extending a region's sources. |

Agents:

| Agent | Use for |
|---|---|
| `route-looker` | Independent visual review of a route on rendered stills (line, decks, landmark pins, buildings, shore). |
| `bridge-worker` | The bridge and deck step: surveyed clearances, deck fit, types, piers in the decks, spans, bridge stills; returns one row per deck. |
| `landmark-curator` | The landmark step: search, curation, heights, ids, anchoring on the line; returns a table. |
| `region-scout` | Finds and registers official map data for a place that no region covers, in any country; returns one row per layer. |
| `region-de`, `region-uk`, `region-fr`, `region-nl`, `region-ch`, `region-us`, `region-au`, `region-jp` | Official map data for a route in that country, and extending that country's sources. |

## How a route reaches your iPhone

The skill builds your route as `build/routes/<id>.json` in a work folder of your choice, then `rowfly-route --publish` copies it into Rowfly's Routes folder in iCloud Drive. The iPhone picks the file up while Rowfly is open (iCloud Sync on: Settings → Apps → Rowfly) and lists it under My routes.

- The id is lowercase letters, digits and single hyphens (e.g. `tokyo-sumida`) and is the file name. It is fixed forever.
- To update a route, publish again under the same id: the phone replaces the route and keeps its progress. Start an update with `rowfly-route --pull <id>`, because the phone writes its own edits back into the file. A new route is built completely in the work folder and published once, after the checks, because the phone fills in missing bridges, buildings, skyline and shore of any route itself and writes the file back. A different id is a second route.
- Landmark shots and the scenic director show when the map tile uses Map tile → Cameras → Scenic.
- RowflyStudio lists the same folder, so you can open and edit the route there too.

## Optional: the review workflow

`plugins/rowfly/skills/scenic-route/workflow/scenic-route.js` runs the whole job with several agents: one builds, four review the line and shore, the bridges, the landmarks and the stills independently, a skeptic checks each finding, one fixes; the route is published once, at the end. It is not a program to start yourself: it runs in Claude Code's Workflow tool, and only when you ask for it ("run the scenic-route workflow for tokyo-sumida"). It needs:
- Claude Code with workflows (not every installation has them; without, the skill alone does the same build without the independent reviews).
- The same as the skill: RowflyStudio 1.6+, the hosts below, a GPU, and Rowfly's iCloud Drive folder.
- Many more tokens than the skill alone: about six agents plus one per finding. Builds and renders still run one at a time.

## What the tools contact

The tools fetch map data over the network from:

- `download.geofabrik.de` for OpenStreetMap data: the first time you build in a region, the tools download that region's extract once (Berlin is about 100 MB; a whole country can be gigabytes) into `~/Library/Caches/Rowfly/osm` and keep it. Nothing is refreshed by itself; `rowfly-route --update-osm` refreshes it when you ask (it downloads only when the file changed).
- The Overpass API (OpenStreetMap), only as the fallback when the local data cannot answer (osmium missing, a download failing): `overpass-api.de`, with the mirror `overpass.private.coffee`.
- `www.wikidata.org` for landmark facts.
- Apple Maps and Look Around, through the Mac's MapKit. Apple rate-limits Look Around after about 200 requests per hour.
- The official data hosts listed in the region registry: `api.3dbag.nl`, `api.pdok.nl`, `api.plateauview.mlit.go.jp`, `data.geo.admin.ch`, `data.geopf.fr`, `encdirect.noaa.gov`, `gdi.berlin.de`, `portal.spatial.nsw.gov.au`, `services.arcgis.com`.

Nothing is uploaded except the query text and map areas those services need.

## Licences of the routes you build

A route you build contains OpenStreetMap data (ODbL) and official data under its own licence. The licences and the attribution lines are in `LICENSES.md` in `RowflyStudio.app/Contents/Resources/Rowfly`. The tools print the attribution lines to put into a route's `notes`.

## About changes

These skills are generated from a private source tree, so pull requests cannot be merged here. Issues are welcome: https://github.com/thomaswinkler/rowfly-skills/issues

MIT licence, see `LICENSE`.

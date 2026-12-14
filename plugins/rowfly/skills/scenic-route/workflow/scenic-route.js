export const meta = {
  name: 'scenic-route',
  description: 'Build or update your own scenic route, build it, review it in four independent lenses, verify each finding, fix the confirmed ones, publish it to the iPhone once at the end',
  whenToUse: 'A new route of your own, or a quality pass over an existing one (args: {id, name, request?, region?})',
  phases: [
    { title: 'Build', detail: 'one agent follows the rowfly:scenic-route skill with --own, checks it but does not publish (skipped for review only)' },
    { title: 'Review', detail: 'line and shore, bridges, landmarks, stills and the boat against buildings: each blind to the others' },
    { title: 'Verify', detail: 'one skeptic per finding tries to refute it' },
    { title: 'Fix', detail: 'one agent applies the confirmed findings, then lint and validate; it does not publish' },
    { title: 'Publish', detail: 'one agent validates and publishes once (new route or after fixes); review only without fixes publishes nothing' },
  ],
}

// args: { id: "tokyo-sumida" (lowercase-hyphen, fixed forever, never "scenic-..."), name: "Tokyo · Sumida River, Asakusa → Tsukishima"
//         (confirmed with the user before you start), request?: "what to build (omit to review an existing route)",
//         region?: "region id of rowfly-region-data --list, e.g. de-berlin", fix?: true }
// The route file is build/routes/<id>.json in the work folder. Run: Workflow({scriptPath: "<this skill's folder>/workflow/scenic-route.js",
// args: {...}}), from the work folder. Heavy runs (rowfly-route finders, rowfly-looks, --fit-decks, rowfly-boat-path) stay in single
// agents, one at a time: only Build, the stills reviewer and Fix render or fetch.
const id = args && args.id
if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.startsWith('scenic-')) throw new Error('args.id is required: lowercase letters, digits and single hyphens, not starting with "scenic-"')
if (!args.name) throw new Error('args.name is required: "<City> · <Water>, <start> → <end>", confirmed with the user')
const route = `build/routes/${id}.json`

const FINDINGS = {
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          where: { type: 'string', description: 'km along the line, bridge B<n>, or landmark title' },
          problem: { type: 'string' },
          evidence: { type: 'string', description: 'numbers, tool output or still path that shows it' },
          fix: { type: 'string', description: 'the exact change: a rowfly-route command, a value, a landmark to add or drop' },
        },
        required: ['where', 'problem', 'evidence', 'fix'],
      },
    },
    notChecked: { type: 'string' },
  },
  required: ['findings', 'notChecked'],
}
const VERDICT = {
  type: 'object',
  properties: { refuted: { type: 'boolean' }, reason: { type: 'string' } },
  required: ['refuted', 'reason'],
}

const RULES = `Rules: use the rowfly-* tools (rowfly-route, rowfly-looks, rowfly-region-data, rowfly-bridge-clearance, rowfly-bridge-spans, rowfly-landmarks, rowfly-waterway-line, rowfly-boat-path) as one plain command from the work folder; never run two heavy runs at once; fill the shore, buildings, skyline, frontage and street lamps with one command, \`rowfly-route --fill <file> --quiet\` (when \`rowfly-region-data --covers <file>\` shows no region covering the route's start, hand the place to the region-scout agent first; after a line edit run the \`refresh:\` and \`bridges:\` lines its output prints (\`--fill <file> --refresh <parts> --km <ranges>\`, \`--bridges <file> --km <ranges>\`); take km ranges only from the output of the LAST line edit, any later edit makes them void; \`--km\`, \`--extend\` and \`--refetch\` need RowflyStudio 1.4); read its summary, every part ok, shore 100 % inside, the Attribution lines go into the route's notes; official data failing: report it, \`--allow-osm\` only when the user agrees); OpenStreetMap data comes from the local OSM data (osmium; the first run in a region downloads it once from Geofabrik, so say so before a route in a new region; it is refreshed only when the user asks, \`rowfly-route --update-osm\`; Overpass is the fallback only); fetch other Overpass answers (bridges, ends, outlines) with rowfly-route --fetch-query; never curl -k. A start or end within 150 m of any bridge deck, crossed or not (rowfly-route --print-ends-query, then --lint --ends), is moved, never explained. Run \`rowfly-doctor --for scenic-route\` first and stop on a required FAIL. Never publish unless this task says so: the route is published once, by the Publish step at the end of the workflow (the phone fills in missing bridges, buildings, skyline and shore itself and writes the file back, so a publish in the middle is refused). After a change to the route file run rowfly-route --validate. Never edit the copy in iCloud Drive. Never run a local server or proxy, never write into build/route-cache by hand, never patch the tools; when a lookup fails (or a --fill part FAILED: read build/fill/<id>/<part>.log first) use, for shore, lamps, buildings, skyline and frontage, rowfly-route --answer <layer> <file> --out a.osm.json, then rowfly-region-data <file> --layer <water|lamps|buildings> [--min-height N] --answer a.osm.json --out a.json, then the finder with --overpass a.json; for the others the finder's --print-…-query, rowfly-route --fetch-query <query> <answer> and the finder with --overpass <answer> (bridges: rowfly-route --print-bridges-query, then --bridges <file> --overpass <answer>); if that fails too: without the line, shore or bridges stop and report it; a missing buildings, skyline, frontage or lamps part (Overpass busy, which is frequent) is left out, the route is finished and published, and the report names the missing parts and says they can be filled in later (skill: Fill in missing parts later). After a line move use rowfly-route --export <file> --format geojson and --import-line, never re-run --bridges from scratch: a bridge is a deck in bridgeDecks (a file from an older version: rowfly-route --migrate-bridges <file> first) and a line edit does not move or drop decks, so read the output of --import-line for "bridge N no longer crossed" and for the bridges: line (new water: rowfly-route --bridges <file> --km <range from the output>); set heights, structures and piers with rowfly-route --set-bridge <file> --decks "N=H[,survey]" or --deck N --deck-structure|--pier (no open flag: open water follows from the piers; the deck model needs RowflyStudio 1.6); never edit wire/poly directly; after every rowfly-bridge-spans --fix look at that bridge's approach on stills.`

if (args.request) {
  phase('Build')
  const built = await agent(
    `Build the scenic route: ${args.request}. Id: ${id}, name: "${args.name}" (build with rowfly-route --own ${id} --title "${args.name}"; ` +
    `if the route already exists in iCloud, start with rowfly-route --pull ${id} instead). Target file: ${route}. Follow the rowfly:scenic-route skill step by step, ` +
    `and the rowfly:region-data skill for official data${args.region ? ` (region ${args.region})` : ''}: official buildings, water, lamps and ` +
    `clearances first, OpenStreetMap only where no official layer covers the place. Hand the bridge and deck step (skill step 6) to the bridge-worker agent first, then the landmark step (step 5) to the landmark-curator agent, one after the other, and check their tables. ` +
    `Build the whole route in ${route} and do not publish it. End with rowfly-route --validate and rowfly-route --lint and return their output plus what you could not do. ${RULES}`,
    { label: 'build', phase: 'Build' })
  log(`Build: ${String(built).slice(0, 300)}`)
}

const LENSES = [
  { key: 'line', prompt: `Review the line and shore of ${route}. Run \`rowfly-route --lint ${route}\` and \`--validate\`. For every warning, ` +
      `find the cause (read the shore rings and the line around that km with python3) and the exact fix: a moved point in the line GeoJSON for ` +
      `--import-line, a shore rerun, an end moved. Then the ends: run \`rowfly-route --lint ${route} --ends fetch\` (the local OpenStreetMap data; by hand only when that fails: \`--print-ends-query\`, \`--fetch-query\`, \`--lint --ends <answer>\`), and flag every end-deck warning. Wide water: the line keeps 80–150 m off the bank with the sights on purpose (the rowfly:scenic-route skill's references/route-rules.md).` },
  { key: 'bridges', prompt: `Review the bridges of ${route}: run rowfly-bridge-clearance (\`rowfly-route --answer clearance\` into a file, then --overpass; ` +
      `by hand only when that fails: --print-query, rowfly-route --fetch-query) and compare each deck height and source with the surveyed clearance; flag a fitted ` +
      `height more than 1 m off a surveyed one, guessed decks with no source at all, bridges counted twice or overlapping decks, a wrong or missing type (a chain bridge is suspension), ` +
      `and decks within 150 m of an end, crossed or not (the --lint --ends warnings). Then piers: run rowfly-bridge-spans (\`rowfly-route --answer spans\` into a file, then --overpass) and flag every ` +
      `HIT, a line under 8 m from a span's side, and a pier the stills show that the deck lacks (rowfly-route --set-bridge --deck N --pier, or rowfly-bridge-spans --write-piers); the fix is the span to use ` +
      `(rowfly-bridge-spans --fix … --span B=K, then --import-line).` },
  { key: 'landmarks', prompt: `Review the landmarks of ${route}: run \`rowfly-landmarks ${route} --lang <the local language>\`. ` +
      `Flag sights visible from the water that are missing (high score, within reach), entries that are not visible from the water or are ` +
      `wrongly placed, missing or wrong heights (check Wikidata P2048 or the building's height), and a count outside 6–19.` },
  { key: 'stills', prompt: `Review ${route} on rendered stills, as the route-looker agent of the rowfly plugin does (you are that reviewer: no prior opinion, look at every still). ` +
      `Render the km stills once, then the bridge stills (--dist 400 --pass 150, 150 m before each bridge) in a second ` +
      `run, and look at every still, zoomed into each bridge (piers, the opening the boat uses, water under the deck) and landmark. ` +
      `Then the boat against the buildings, as the rowfly:scenic-route skill's references/buildings-boat-check.md says: the flipbook with the director's shots in ` +
      `pieces of at most 2 km (--flipbook-keep 1), --building-truth, then rowfly-boat-path; report each "hidden by cover" ` +
      `or "on a roof" sample's building (buildings[i], its h, Apple's height from building-truth.md) with the fix (h to Apple's, or drop a ` +
      `footprint on the water). "Behind building" and "prism only" are not defects.` },
]

phase('Review')
const results = await pipeline(
  LENSES,
  lens => agent(`${lens.prompt}\nReport only real defects with evidence; read-only (do not edit the route). ${RULES}`,
    { label: `review:${lens.key}`, phase: 'Review', schema: FINDINGS }),
  (review, lens) => parallel((review ? review.findings : []).map(f => () =>
    agent(`A reviewer of the scenic route ${route} claims: at ${f.where}: ${f.problem}. Evidence: ${f.evidence}. Proposed fix: ${f.fix}.\n` +
      `Try to refute it from the file, the tools and the data (re-run what the evidence names). It is refuted if the evidence does not ` +
      `hold, the rule it cites does not apply, or the fix would make the route worse. Default to refuted=true when you cannot confirm it. ${RULES}`,
      { label: `verify:${lens.key}`, phase: 'Verify', schema: VERDICT })
      .then(v => ({ lens: lens.key, ...f, verdict: v })))).then(list => ({ lens: lens.key, list, notChecked: review ? review.notChecked : 'review failed' })),
)

const confirmed = results.filter(Boolean).flatMap(r => r.list.filter(Boolean).filter(f => f.verdict && !f.verdict.refuted))
const refuted = results.filter(Boolean).flatMap(r => r.list.filter(Boolean).filter(f => !f.verdict || f.verdict.refuted))
const notChecked = results.filter(Boolean).map(r => `${r.lens}: ${r.notChecked}`)
log(`${confirmed.length} confirmed, ${refuted.length} refuted`)

let fixed = null
if (confirmed.length && args.fix !== false) {
  phase('Fix')
  fixed = await agent(
    (args.request ? `The route ${route} was just built here and is not published yet: do not pull. ` : `Start with rowfly-route --pull ${id} (the phone may have changed the file; add --force only if the pull refuses over local edits you mean to drop). `) +
    `Apply these confirmed findings to ${route}, one at a time with the tools (rowfly-route --set-bridge, --import-line, finders; never ` +
    `re-dump the JSON by hand: the tools compare the file's bytes; a building's h has no tool: change only that value in place in the file text), then run rowfly-route --validate and --lint (do not publish: the workflow publishes once afterwards), and return their ` +
    `output and which findings you applied or skipped and why:\n` +
    confirmed.map((f, i) => `${i + 1}. [${f.lens}] ${f.where}: ${f.problem} → ${f.fix}`).join('\n') + `\n${RULES}`,
    { label: 'fix', phase: 'Fix' })
}

// One publish in total: after the build and the fixes, nothing was published before this point.
let published = null
if (args.request || fixed) {
  phase('Publish')
  published = await agent(
    `Publish the scenic route ${route}, once. Run rowfly-route --validate ${route}, then rowfly-route --publish ${route}. If publish is refused because the phone changed the file since the last pull or publish: rowfly-route --pull ${id} (add --force only if it complains about local edits you mean to drop), redo the changes of this session on the pulled file, validate, publish again. ` +
    `Return the report the rowfly:scenic-route skill asks for after a publish: the published path, id and name, the validate output, and what is not verified. ${RULES}`,
    { label: 'publish', phase: 'Publish' })
} else {
  published = 'not published (review only)'
}

return { id, route, note: 'not verified until the user has seen the route on the phone (open Rowfly, iCloud Sync on, Map tile → Cameras → Scenic for the landmark shots)', confirmed, refuted: refuted.map(f => ({ lens: f.lens, where: f.where, problem: f.problem, why: f.verdict && f.verdict.reason })), notChecked, fixed, published }

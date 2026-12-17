// Builds the legendary route data for the site and a report of the full route.
//
//   node src/planCollections.mjs                      all weapons in data/collections
//   node src/planCollections.mjs Nevermore Astralaria only these
//   node src/planCollections.mjs --progress me.json    skip what is already done
//
// The progress file is the response of `/v2/account/achievements` (API key with the
// `progression` permission). With it the report goes to my-plan.md, not plan.md.
// A run over all weapons without progress also rewrites web/legendary-data.js.
//
// This script decides what each step's target is and where it is; the ordering is
// in web/legendary-core.js, which the site runs too.
//
// Writes data/collections/plan.json and plan.md.

import { readdir, readFile, writeFile } from "node:fs/promises";
import { byAction, plan, ROMAN } from "../web/legendary-core.js";
import { EXTRA_STOPS, stopId } from "./extraStops.mjs";

const DIR = new URL("../data/collections/", import.meta.url);
const SITE_DATA = new URL("../web/legendary-data.js", import.meta.url);
const GEN2 = new Set(["Astralaria", "Chuka and Champawat", "HOPE", "Nevermore"]);
const RUNS = Number(process.env.PLAN_RUNS ?? 600);
const TRIP_TRIES = Number(process.env.PLAN_TRIP_TRIES ?? 8);

// Vendors that sell recipes and unlocks. They are a trip to town, not something to line up.
const HUB_TARGETS = new Set(["Grandmaster Craftsman Hobbs", "Scholar Mossi", "Mystic Forge", "Trader's Forum", "Black Lion Trading Company"]);

// Whole regions get linked in passing; you can't "go to" one.
const REGIONS = new Set(["Tyria", "Ascalon", "Kryta", "Maguuma Jungle", "Heart of Maguuma", "Maguuma Wastes", "Shiverpeak Mountains", "Ruins of Orr", "Orr", "Crystal Desert", "Elona", "Cantha", "Steamspur Mountains"]);

// ── Targets ─────────────────────────────────────────────────────────────────

const norm = (s) => s.toLowerCase().replace(/\s*\([^)]*\)$/, "").replace(/^the /, "");
const plain = (name) => name.replace(/\s*\([^)]*\)$/, ""); // "Hidden Garden (landmark)" -> "Hidden Garden"
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The one thing you go and do for each step. An event naming a boss ("Defeat the
 * shadow behemoth") and the boss itself count as the same target.
 */
function assignTargets(weapons) {
  const steps = weapons.flatMap((w) => w.collections.flatMap((c) => c.steps));
  const npcs = [...new Set(steps.flatMap((s) => s.npcs))].filter((n) => norm(n).includes(" ") || norm(n).length >= 8);
  const bossFor = (event) => npcs.find((n) => norm(event).includes(norm(n))) ?? event;
  const candidates = (s) =>
    [
      s.events.map(bossFor),
      s.npcs,
      s.places,
    ].map((list) => [...new Set(list.map(plain))].filter((t) => !HUB_TARGETS.has(t) && !REGIONS.has(t)));

  const frequency = new Map();
  for (const s of steps) for (const t of new Set(candidates(s).flat())) frequency.set(t, (frequency.get(t) ?? 0) + 1);

  // Events beat NPCs beat places; within a class, take the most widely shared.
  for (const s of steps) {
    const lists = candidates(s);
    // A boss inside a fractal often also has an open-world page, so the fractal wins.
    const fractal = /\bFractals?\b/.test(s.note) ? lists.flat().find((t) => /\bFractal$/.test(t)) : null;
    const best = lists.find((list) => list.length);
    s.target = fractal ?? (best ? [...best].sort((a, b) => frequency.get(b) - frequency.get(a))[0] : null);
    // Only a map is named ("ponder the statue in the Black Citadel"): still a stop there.
    const onlyAMap = !s.events.length && !s.npcs.length && !s.places.length;
    if (!s.target && onlyAMap && s.zones.length && !s.methods.includes("craft")) s.target = s.name;
  }
}

/** The stops in extraStops.mjs, as steps of their collections that the crafts wait for. */
function addExtraStops(weapons) {
  for (const stop of EXTRA_STOPS) {
    const collection = weapons.flatMap((w) => w.collections).find((c) => c.name === stop.collection);
    if (!collection) continue; // that weapon wasn't asked for
    const users = [stop.for, ...(stop.alsoFor ?? [])].map((name) => {
      const step = collection.steps.find((s) => s.name === name);
      if (!step) throw new Error(`${stop.collection} has no step "${name}" for ${stop.item}`);
      step.needs = [...(step.needs ?? []), { name: stop.item, how: null }];
      return step;
    });
    collection.steps.push({
      bit: stopId(stop),
      for: users.map((s) => s.bit),
      name: stop.item,
      target: stop.target,
      note: stop.note,
      acquisition: "",
      zones: stop.zone ? [stop.zone] : [],
      areas: stop.area ? [stop.area] : [],
      events: [], npcs: [], places: [], spots: [], pointers: [], needs: [], methods: [],
    });
  }
}

// ── Places ──────────────────────────────────────────────────────────────────

const gw2 = async (path) => {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://api.guildwars2.com/v2/" + path);
    if (res.ok) return res.json();
    if (res.status === 404) return null;
    if (attempt >= 6) throw new Error(`${res.status} for ${path}`);
    await new Promise((r) => setTimeout(r, 3000 * attempt)); // mostly rate limiting
  }
};

/** Per zone: its waypoints, and where every named area and point of interest is. */
async function mapData(zones) {
  const maps = (await gw2("maps?ids=all")).filter((m) => m.type === "Public" && zones.includes(m.name));
  // Whole floors, matched by map id: a map record's region id is wrong for some zones.
  const floors = new Map();
  for (const m of maps) {
    for (const floor of new Set([m.default_floor, 1])) {
      const key = `${m.continent_id}/floors/${floor}`;
      if (floors.has(key)) continue;
      const data = await gw2(`continents/${key}`);
      floors.set(key, new Map(Object.values(data?.regions ?? {}).flatMap((r) => Object.entries(r.maps))));
    }
  }

  const byZone = new Map();
  for (const zone of zones) {
    const waypoints = new Map();
    const areas = new Map();
    for (const m of maps.filter((m) => m.name === zone)) {
      for (const floor of new Set([m.default_floor, 1])) {
        const detail = floors.get(`${m.continent_id}/floors/${floor}`).get(String(m.id));
        for (const sector of Object.values(detail?.sectors ?? {})) if (sector.name) areas.set(sector.name, sector.coord);
        for (const p of Object.values(detail?.points_of_interest ?? {})) {
          if (!p.name) continue;
          if (p.type === "waypoint") waypoints.set(p.name, { coord: p.coord, code: p.chat_link });
          else areas.set(p.name, p.coord);
        }
      }
    }
    if (!waypoints.size) console.warn(`No waypoints found for ${zone}`);
    byZone.set(zone, { waypoints: [...waypoints], areas });
  }
  return byZone;
}

const commonest = (values) => {
  const count = new Map();
  for (const v of values) count.set(v, (count.get(v) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

/** target -> { zone, area (what one trip covers), waypoint } */
async function locate(weapons) {
  const steps = weapons.flatMap((w) => w.collections.flatMap((c) => c.steps)).filter((s) => s.target);
  const byTarget = new Map();
  for (const s of steps) byTarget.set(s.target, [...(byTarget.get(s.target) ?? []), s]);

  const zoneNames = [...new Set(steps.flatMap((s) => [...s.zones, ...(s.spots ?? []).map((x) => x.zone)]).filter(Boolean))];
  // "<target> ... in <zone>" within one clause of the note: bosses with several homes need this.
  const statedZone = (step, target) =>
    zoneNames.find((z) => new RegExp(`${escapeRe(target)}[^,.]{0,90}?\\b(?:in|of) (?:the )?${escapeRe(z)}`, "i").test(step.note));

  const places = new Map();
  for (const [target, list] of byTarget) {
    const spots = list.flatMap((s) => s.spots ?? []);
    // The target's own page first; the step's other links only if it has no coordinates.
    const own = spots.filter((x) => norm(x.name).includes(norm(target)) || norm(target).includes(norm(x.name)));
    const zone = /\bFractal$/.test(target)
      ? null
      : (commonest(list.map((s) => statedZone(s, target)).filter(Boolean)) ??
        own.find((x) => x.zone)?.zone ??
        commonest(list.map((s) => s.zones[0]).filter(Boolean)));
    const spot = own.find((x) => x.zone === zone) ?? spots.find((x) => x.zone === zone && !x.waypoint) ?? spots.find((x) => x.zone === zone);
    const area = zone ?? (/fractal/i.test(target) ? "Fractals of the Mists" : "Instances and other places");
    const text = list.map((s) => `${s.note}\n${s.acquisition ?? ""}`).join("\n");
    const names = [target, ...list.flatMap((s) => s.areas ?? [])];
    const pointers = list.flatMap((s) => s.pointers ?? []);
    places.set(target, { zone, area, coords: spot?.coords ?? null, waypoint: null, code: null, text, names, pointers });
  }

  const zones = await mapData([...new Set([...places.values()].map((p) => p.zone).filter(Boolean))]);
  for (const p of places.values()) {
    const { waypoints = [], areas = new Map() } = zones.get(p.zone) ?? {};
    const nearestTo = (at) => {
      const distance = ([, w]) => Math.hypot(w.coord[0] - at[0], w.coord[1] - at[1]);
      return at && [...waypoints].sort((a, b) => distance(a) - distance(b))[0];
    };
    // In order of trust: a waypoint the step's text names, the target's coordinates,
    // the position of the area it is in, then a waypoint mentioned on its own page.
    const found =
      waypoints.find(([name]) => p.text.includes(name)) ??
      nearestTo(p.coords) ??
      nearestTo(areas.get(p.names.find((n) => areas.has(n)))) ??
      waypoints.find(([name]) => p.pointers.includes(name));
    p.waypoint = found?.[0] ?? null;
    p.code = found?.[1].code ?? null;
  }
  return places;
}

// ── What the route needs to know about each step ────────────────────────────

const verbOf = (s) => {
  // The tier weapon from the previous collection: you have to make it before you can salvage it.
  if (/salvage/i.test(s.note)) return "Craft, then salvage";
  if (/purchase this recipe|^recipe purchased/i.test(s.note)) return "Buy the recipe and craft";
  if (/^purchased? /i.test(s.note)) return "Buy";
  if (/speak to a master|craft|create/i.test(s.note)) return "Craft";
  return "Get";
};

// Requirements the fetched item links miss, found from play and from reading the notes.
const CARRIED = [
  { when: /transformed by the Wolf Totem/i, item: { name: "Wolf Totem", how: "craft" } },
  { when: /while carrying a tiger cub/i, item: { name: "Tiger cub", how: "pick one up in your Tiger Den" } },
];
const ALSO_NEEDS = {
  "Hexfoundry Crystal Charge": ["Empty Branded Crystal"],
  "Cryo Dust": ["Corrupted Ice Shard"],
  "Chase the Spirit through the Ages": ["Subtle Spyglass", "Spirit Containment Unit"],
  "Test Crystal Lodestone Facets": ["Jade Maw's Eye Lens"],
};

function needsOf(s) {
  const found = [
    ...(s.needs ?? []),
    ...CARRIED.filter((c) => c.when.test(s.note)).map((c) => c.item),
    ...(ALSO_NEEDS[s.name] ?? []).map((name) => ({ name, how: null })),
  ];
  return [...new Map(found.map((n) => [n.name, n])).values()];
}

const slim = (w) => ({
  weapon: w.weapon,
  gen: GEN2.has(w.weapon) ? 2 : 1,
  collections: w.collections.map((c) => ({
    achievementId: c.achievementId,
    part: c.part,
    name: c.name,
    steps: c.steps.map((s) => ({
      bit: s.bit,
      name: s.name,
      target: s.target,
      needs: needsOf(s),
      ...(s.for ? { for: s.for } : {}),
      ...(s.target ? {} : { verb: verbOf(s), extra: s.note.match(/\((?:Requires|Craft) [^)]*\)/)?.[0] }),
    })),
  })),
});

// ── Report ──────────────────────────────────────────────────────────────────

const stageList = (serves) => serves.map((s) => `${s.weapon} ${ROMAN[s.part]}`).join(", ");
const cell = (s) => String(s).replace(/\|/g, "\\|");
const point = (name, code) => (name ? `${cell(name)}${code ? ` \`${code}\`` : ""}` : "—");
const todo = (l) => `${l.weapon} ${ROMAN[l.part]} — ${byAction(l.steps).map(([verb, names]) => `${verb}: ${names}`).join(" · ")}`;
const distinct = (values) => [...new Set(values)];
const weaponsOf = (x) => distinct(x.map((n) => n.weapon));

function report(result, places, stepCount) {
  const { summary, trips, atTheEnd, visits } = result;
  const needs = new Map(result.needs);

  const shared = [...needs]
    .map(([target, x]) => ({ target, ...places[target], needs: x, visits: visits.filter((v) => v.target === target) }))
    .filter((x) => weaponsOf(x.needs).length > 1)
    .sort((a, b) => weaponsOf(b.needs).length - weaponsOf(a.needs).length || a.target.localeCompare(b.target));

  // Level 2: different things reached from the same waypoint.
  const clusters = new Map();
  for (const [target, x] of needs) {
    const { zone, waypoint, code } = places[target];
    if (!waypoint) continue;
    const k = `${waypoint}|${zone}`;
    const c = clusters.get(k) ?? { waypoint, code, zone, targets: [], needs: [] };
    c.targets.push(target);
    c.needs.push(...x);
    clusters.set(k, c);
  }
  const nearby = [...clusters.values()]
    .filter((c) => c.targets.length > 1 && weaponsOf(c.needs).length > 1)
    .sort((a, b) => weaponsOf(b.needs).length - weaponsOf(a.needs).length || b.targets.length - a.targets.length);

  // Level 3: whole maps.
  const maps = new Map();
  for (const [target, x] of needs) {
    const { area } = places[target];
    const m = maps.get(area) ?? { area, targets: 0, needs: [], trips: trips.filter((t) => t.area === area).length };
    m.targets++;
    m.needs.push(...x);
    maps.set(area, m);
  }

  const lines = [
    "# Legendary collection alignment plan",
    "",
    `${summary.weapons} weapons, ${stepCount} collection steps.`,
    "",
    "| | Each weapon on its own | Lined up |",
    "| --- | ---: | ---: |",
    `| Boss / event / NPC / place visits | ${summary.visitsSeparately} | ${summary.visitsAligned} |`,
    `| Trips to a map | ${summary.tripsSeparately} | ${summary.tripsAligned} |`,
    "",
    "Visit counts cover places you travel to; crafting, buying and salvaging are listed in the route where they are needed. Timers and daily limits aren't taken into account.",
    "",
    "## 1. Same boss, event, NPC or place",
    "",
    "For each visit, get every listed weapon to that stage before you go.",
    "",
    "| What | Map | Waypoint | Weapons | Visits | Line up like this |",
    "| --- | --- | --- | ---: | ---: | --- |",
    ...shared.map((x) => `| ${cell(x.target)} | ${cell(x.area)} | ${point(x.waypoint, x.code)} | ${weaponsOf(x.needs).length} | ${x.visits.length} | ${x.visits.map((v, i) => (x.visits.length > 1 ? `**${i + 1}.** ` : "") + stageList(v.serves)).join(" · ")} |`),
    "",
    "## 2. Same waypoint",
    "",
    "| Waypoint | Map | Weapons | Things nearby |",
    "| --- | --- | ---: | --- |",
    ...nearby.map((c) => `| ${point(c.waypoint, c.code)} | ${cell(c.zone)} | ${weaponsOf(c.needs).length} | ${cell(c.targets.join("; "))} |`),
    "",
    "## 3. Same map",
    "",
    "| Map | Weapons | Things to do | Trips needed |",
    "| --- | ---: | ---: | ---: |",
    ...[...maps.values()].sort((a, b) => b.targets - a.targets).map((m) => `| ${cell(m.area)} | ${weaponsOf(m.needs).length} | ${m.targets} | ${m.trips} |`),
    "",
    "## Route",
    "",
    "Work top to bottom. Each trip is one map. Do what is under \"Before you go\" first.",
    "",
    "A collection opens once you have trained its Legendary Crafting mastery and bought its unlock from Grandmaster Craftsman Hobbs in Lion's Arch.",
  ];
  trips.forEach((trip, i) => {
    lines.push("", `### Trip ${i + 1}: ${trip.area}`, "");
    const { finish, unlock, make, stops } = trip;
    if (finish.length || unlock.length || make.length) {
      lines.push("**Before you go**", "");
      lines.push(...finish.map((f) => `- Finish ${todo(f)}`));
      if (unlock.length) lines.push(`- Unlock: ${stageList(unlock)}`);
      lines.push(...make.map((m) => `- Make for ${todo(m)}`));
      lines.push("");
    }
    const bring = (items) => items.map((x) => (x.how ? `${x.name} (${x.how})` : x.name)).join(", ") || "—";
    lines.push("| Waypoint | Do | Bring | Ticks off |", "| --- | --- | --- | --- |");
    lines.push(...stops.map((s) => `| ${point(s.waypoint, s.code)} | ${cell(s.target)}${s.returnVisit ? " (return visit)" : ""} | ${cell(bring(s.bring))} | ${stageList(s.serves)} |`));
  });
  if (atTheEnd.length) lines.push("", "### Finish up", "", ...atTheEnd.map((f) => `- ${todo(f)}`));
  return { text: lines.join("\n") + "\n", shared };
}

// ── Main ────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const flag = args.indexOf("--progress");
const progressFile = flag < 0 ? null : args.splice(flag, 2)[1];
const wanted = args.map((w) => w.toLowerCase());
const weapons = [];
for (const file of (await readdir(DIR)).filter((f) => f.endsWith(".json") && !/(^|-)plan\.json$/.test(f)).sort()) {
  const data = JSON.parse(await readFile(new URL(file, DIR), "utf8"));
  if (!wanted.length || wanted.includes(data.weapon.toLowerCase())) weapons.push(data);
}
if (!weapons.length) {
  console.error("No collection data found. Run `node src/fetchCollections.mjs --all` first.");
  process.exit(1);
}

assignTargets(weapons);
addExtraStops(weapons);
const places = Object.fromEntries([...(await locate(weapons))].map(([target, p]) => [target, { zone: p.zone, area: p.area, waypoint: p.waypoint, code: p.code }]));
const prepared = weapons.map(slim);

if (!progressFile && !wanted.length) {
  const site = { generatedAt: new Date().toISOString(), weapons: prepared, places };
  await writeFile(SITE_DATA, `// Generated by src/planCollections.mjs\nexport default ${JSON.stringify(site)};\n`);
}

const started = new Set();
if (progressFile) {
  const byId = new Map(JSON.parse(await readFile(progressFile, "utf8")).map((a) => [a.id, a]));
  for (const c of prepared.flatMap((w) => w.collections)) {
    const mine = byId.get(c.achievementId);
    if (!mine) continue;
    const done = new Set(mine.bits ?? []);
    if (mine.done || done.size) started.add(c.achievementId);
    c.steps = mine.done ? [] : c.steps.filter((s) => !done.has(s.bit));
  }
}

const stepCount = prepared.reduce((n, w) => n + w.collections.reduce((m, c) => m + c.steps.length, 0), 0);
const result = plan(prepared, places, { runs: RUNS, tripTries: TRIP_TRIES, started });
const { text, shared } = report(result, places, stepCount);

const output = progressFile ? "my-plan" : "plan";
await writeFile(new URL(`${output}.json`, DIR), JSON.stringify({ generatedAt: new Date().toISOString(), summary: result.summary, atTheEnd: result.atTheEnd, trips: result.trips }, null, 1));
await writeFile(new URL(`${output}.md`, DIR), text);
console.log(result.summary);
console.log(shared.slice(0, 10).map((x) => `${weaponsOf(x.needs).length}w ${x.visits.length}v  ${x.target} [${x.area}] ${x.waypoint ?? ""}`).join("\n"));

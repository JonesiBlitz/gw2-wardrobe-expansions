// Extracts every step of a legendary weapon's precursor collections, with the zone,
// events and method for each step.
//
//   node src/fetchCollections.mjs Nevermore [Astralaria ...]
//
// Steps and their order come from the GW2 API (`/v2/achievements` bits), so a step's
// `bit` matches what `/v2/account/achievements` reports as completed. Descriptions
// come from the GW2 Wiki, and zones are resolved by following each linked page's
// `within` / `location` infobox field until it reaches a zone.
//
// Writes data/collections/<weapon>.json (data) and .md (readable report).
// Set WIKI_CACHE to a file path to reuse fetched wiki pages between runs.

import { mkdir, readFile, writeFile } from "node:fs/promises";

const UA = "gw2-wardrobe-expansions-collections/0.1 (non-commercial fan project)";
const LEGENDARY_CATEGORY = 114;
const ROMAN = { I: 1, II: 2, III: 3, IV: 4 };
const OUT_DIR = new URL("../data/collections/", import.meta.url);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.json();
    if (attempt >= 4) throw new Error(`${res.status} for ${url}`);
    await sleep(1500 * attempt);
  }
}

const gw2 = (path) => getJson("https://api.guildwars2.com/v2/" + path);

function wiki(params) {
  const url = new URL("https://wiki.guildwars2.com/api.php");
  for (const [k, v] of Object.entries({ format: "json", formatversion: "2", redirects: "1", ...params })) url.searchParams.set(k, v);
  return getJson(url);
}

// ── Wiki helpers ────────────────────────────────────────────────────────────

const CACHE_FILE = process.env.WIKI_CACHE;
const pageCache = new Map(); // requested title -> { title, text } | null

async function loadCache() {
  if (!CACHE_FILE) return;
  try {
    for (const [title, page] of JSON.parse(await readFile(CACHE_FILE, "utf8"))) pageCache.set(title, page);
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
}

const saveCache = () => CACHE_FILE && writeFile(CACHE_FILE, JSON.stringify([...pageCache]));

async function loadPages(titles) {
  const missing = [...new Set(titles)].filter((t) => t && !pageCache.has(t));
  for (let i = 0; i < missing.length; i += 40) {
    const chunk = missing.slice(i, i + 40);
    let cont = {};
    const pages = new Map();
    const alias = new Map();
    do {
      const j = await wiki({ action: "query", titles: chunk.join("|"), prop: "revisions", rvprop: "content", rvslots: "main", ...cont });
      if (j.error) throw new Error(`Wiki query failed: ${j.error.info}`);
      // A batch made only of interwiki links comes back with no `pages` at all.
      for (const m of [...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])]) alias.set(m.from, m.to);
      for (const p of j.query?.pages ?? []) {
        const text = p.revisions?.[0]?.slots.main.content;
        if (text !== undefined) pages.set(p.title, text);
      }
      cont = j.continue;
    } while (cont);
    for (const requested of chunk) {
      let title = requested;
      for (let hop = 0; hop < 4 && alias.has(title); hop++) title = alias.get(title);
      pageCache.set(requested, pages.has(title) ? { title, text: pages.get(title) } : null);
    }
    await sleep(200);
  }
}

const decodeEntities = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");

const stripHtml = (s) => decodeEntities(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/** Rows of a collection achievement's item table, keyed by the API bit index. */
async function collectionRows(pageTitle, achievementId) {
  const j = await wiki({ action: "parse", page: pageTitle, prop: "text", disablelimitreport: "1" });
  if (j.error) throw new Error(`Wiki page "${pageTitle}": ${j.error.info}`);
  const rows = new Map();
  const pattern = new RegExp(`data-id="achievement${achievementId}-bit(\\d+)"[^>]*>([\\s\\S]*?)</tr>`, "g");
  for (const [, bit, html] of j.parse.text.matchAll(pattern)) {
    const cells = html.split(/<td[^>]*>/).slice(1);
    const linkTitles = (s) =>
      [...s.matchAll(/<a href="\/wiki\/[^"]*"[^>]*?title="([^"]+)"/g)].map((m) => decodeEntities(m[1])).filter((t) => !/^(File|Category):/.test(t));
    rows.set(Number(bit), {
      name: stripHtml(cells[1] ?? ""),
      page: linkTitles(cells[1] ?? "")[0] ?? null,
      note: stripHtml(cells.at(-1) ?? ""),
      noteLinks: linkTitles(cells.at(-1) ?? ""),
    });
  }
  return rows;
}

const section = (text, heading) => {
  const m = text.match(new RegExp(`^==\\s*${heading}\\s*==\\s*$([\\s\\S]*?)(?=^==[^=]|$(?![\\s\\S]))`, "m"));
  return m ? m[1].replace(/\{\{collection nav[^}]*\}\}/gi, "").trim() : "";
};

const infoboxParam = (text, name) => {
  const m = text.match(new RegExp(`^\\|\\s*${name}\\s*=[ \\t]*(.*)$`, "m"));
  return m ? m[1].trim() : "";
};

/** Page names in an infobox value such as "[[A]], [[B]]" or "A<br>B". */
const names = (value) =>
  value
    .replace(/\[\[([^\]|]+)(\|[^\]]*)?\]\]/g, "$1")
    .split(/<br\s*\/?>|[,;]/)
    .map((name) => name.replace(/\{\{[^}]*\}\}/g, "").trim())
    .filter(Boolean);

const wikiLinks = (text) => {
  const links = [];
  for (const m of text.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]|\{\{(?:waypoint|heart|event|npc)\|([^}|]+)/gi)) {
    const title = (m[1] ?? m[2]).trim();
    if (title && !/^(File|Category|Image):/i.test(title)) links.push(title[0].toUpperCase() + title.slice(1));
  }
  return links;
};

const waypointTitles = (text) =>
  new Set([...text.matchAll(/\{\{waypoint\|([^}|]+)/gi)].map((m) => m[1].trim()));

const toPlain = (text) =>
  text
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/\{\{(?:waypoint|heart|event|npc|item icon|skill)\|([^}|]+)[^}]*\}\}/gi, "$1")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/'{2,}/g, "")
    .replace(/^[*:;]+\s*/gm, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{2,}/g, "\n")
    .trim();

// ── Zone resolution ─────────────────────────────────────────────────────────

// Every precursor collection dates from the Heart of Thorns era, so a step can't be
// in a map released later. Bosses that reappear in newer maps (Claw of Jormag, the
// Jade Maw) would otherwise be placed there.
const ERA_ZONES = new Set([
  "Queensdale", "Kessex Hills", "Gendarran Fields", "Harathi Hinterlands", "Bloodtide Coast", "Southsun Cove",
  "Plains of Ashford", "Diessa Plateau", "Fields of Ruin", "Blazeridge Steppes", "Iron Marches", "Fireheart Rise",
  "Wayfarer Foothills", "Snowden Drifts", "Lornar's Pass", "Dredgehaunt Cliffs", "Frostgorge Sound", "Timberline Falls",
  "Caledon Forest", "Metrica Province", "Brisban Wildlands", "Sparkfly Fen", "Mount Maelstrom",
  "Straits of Devastation", "Malchor's Leap", "Cursed Shore",
  "Divinity's Reach", "Black Citadel", "Hoelbrak", "The Grove", "Rata Sum", "Lion's Arch",
  "Dry Top", "The Silverwastes", "Verdant Brink", "Auric Basin", "Tangled Depths", "Dragon's Stand",
  "Eternal Battlegrounds", "Alpine Borderlands", "Desert Borderlands",
]);

const infoboxKind = (text) => text.match(/\{\{\s*(Location|Event|NPC|Object) infobox/i)?.[1].toLowerCase() ?? null;
const isZoneType = (type) => /^(zone|city)$/i.test(type);

/** Follow `within` / `location` up to the containing zone, trying each home listed. */
async function resolveZone(title, seen = new Set()) {
  if (!title || seen.has(title) || seen.size > 16) return null;
  seen.add(title);
  await loadPages([title]);
  const page = pageCache.get(title);
  if (!page) return null;
  const kind = infoboxKind(page.text);
  if (!kind) return null;
  if (kind === "location" && isZoneType(infoboxParam(page.text, "type"))) return ERA_ZONES.has(page.title) ? page.title : null;
  const value = infoboxParam(page.text, "within") || infoboxParam(page.text, "location") || infoboxParam(page.text, "map");
  for (const parent of names(value)) {
    const zone = await resolveZone(parent, seen);
    if (zone) return zone;
  }
  return null;
}

/**
 * A page's own map coordinates, or else those of the area it is in: many boss and
 * NPC pages have none, but the sector or point of interest around them does.
 */
async function resolveCoords(title, zone, seen = new Set()) {
  if (!title || seen.has(title) || seen.size > 8) return null;
  seen.add(title);
  await loadPages([title]);
  const page = pageCache.get(title);
  const kind = page && infoboxKind(page.text);
  if (!kind || (kind === "location" && isZoneType(infoboxParam(page.text, "type")))) return null;
  const at = infoboxParam(page.text, "coordinates").match(/\[\s*([\d.]+)\s*,\s*([\d.]+)\s*\]/);
  if (at) return [Number(at[1]), Number(at[2])];
  const value = infoboxParam(page.text, "within") || infoboxParam(page.text, "location") || infoboxParam(page.text, "map");
  for (const parent of names(value)) {
    // Stay inside the zone already chosen for this page.
    if ((await resolveZone(parent)) !== zone) continue;
    const found = await resolveCoords(parent, zone, seen);
    if (found) return found;
  }
  return null;
}

/** What a linked page is, and which zone it is in. */
async function describeLink(title) {
  await loadPages([title]);
  const page = pageCache.get(title);
  if (!page) return null;
  const kind = infoboxKind(page.text);
  if (!kind) return null;
  const type = infoboxParam(page.text, "type");
  const zone = await resolveZone(title);
  // Names of the areas it sits in, and any waypoint its own page points to.
  const within = names(infoboxParam(page.text, "within") || infoboxParam(page.text, "location"));
  const pointers = [...waypointTitles(page.text)].slice(0, 3);
  return { name: page.title, kind, type, zone, coords: zone ? await resolveCoords(title, zone) : null, within, pointers };
}

// ── Items a step needs you to carry ─────────────────────────────────────────

const CARRY_CUE = /\b(use[sd]?|using|with|bring|take|equip(ped)?|transformed by|inventory|holding|deposit|feed|combine|mix|place)\b/i;

/** Linked items the text says to have with you, and whether to craft or buy them. */
async function carriedItems(titles, text, ownName) {
  const sentences = text.split(/(?<=[.!?])\s+|\n/).filter((s) => CARRY_CUE.test(s));
  const items = [];
  for (const title of titles) {
    const page = pageCache.get(title);
    if (!page || page.title === ownName || !/\{\{\s*(item|weapon|trinket|back item|armor|gathering tool) infobox/i.test(page.text)) continue;
    // Allow plurals: "two Slabs of Poultry Meat" links to "Slab of Poultry Meat".
    const pattern = new RegExp(title.split(" ").map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:s|es)?").join(" "), "i");
    if (!sentences.some((s) => pattern.test(s))) continue;
    const how = section(page.text, "Acquisition");
    items.push({ name: page.title, how: /\{\{\s*recipe\s*[|\n]/i.test(how) ? "craft" : /\{\{sold by|purchas|\bsold\b/i.test(how) ? "buy" : null });
  }
  return items;
}

const METHOD_TESTS = [
  ["craft", /\{\{recipe|mystic forge|\bcraft(ed|ing)?\b/i],
  ["fractal", /fractal/i],
  ["dungeon", /\bdungeon\b|explorable mode|story mode/i],
  ["jumping puzzle", /jumping puzzle/i],
  ["WvW", /world vs\.? world|\bWvW\b|borderlands|eternal battlegrounds/i],
  ["PvP", /\bPvP\b|structured player/i],
  ["vendor", /purchas|sold by|offered|\bvendor\b|\{\{sold by/i],
  ["renown heart", /renown heart|\{\{heart\|/i],
  ["event", /\bevent\b|\bdefeat|\bkill|meta event/i],
  ["chest", /\bchest\b/i],
];

// ── Main ────────────────────────────────────────────────────────────────────

async function legendaryAchievements() {
  const category = await gw2(`achievements/categories/${LEGENDARY_CATEGORY}`);
  const ids = category.achievements.map((a) => a.id ?? a);
  const all = [];
  for (let i = 0; i < ids.length; i += 150) all.push(...(await gw2("achievements?ids=" + ids.slice(i, i + 150).join(","))));
  return all;
}

async function collectionsFor(weapon, all) {
  const prefix = weapon.toLowerCase() + " ";
  const parts = all
    .map((a) => ({ a, m: a.name.toLowerCase().startsWith(prefix) && a.name.slice(prefix.length).match(/^(IV|I{1,3}):/) }))
    .filter((p) => p.m)
    .sort((x, y) => ROMAN[x.m[1]] - ROMAN[y.m[1]] || x.a.id - y.a.id);
  if (!parts.length) throw new Error(`No collection achievements found for "${weapon}"`);

  const collections = [];
  for (const { a, m } of parts) {
    const rows = await collectionRows(a.name, a.id);
    await loadPages([...rows.values()].map((r) => r.page));
    const steps = [];
    for (const [bit, ref] of a.bits.entries()) {
      const row = rows.get(bit);
      const page = row?.page ? pageCache.get(row.page) : null;
      const acquisition = page ? section(page.text, "Acquisition") : "";
      const source = [row?.note ?? "", acquisition].join("\n");

      // Note links come first: they name the place the collection itself points to.
      const titles = [...new Set([...(row?.noteLinks ?? []), ...wikiLinks(acquisition)])];
      await loadPages(titles);
      const waypoints = waypointTitles(acquisition);
      const links = [];
      for (const t of titles) {
        const d = await describeLink(t);
        if (d && !links.some((l) => l.name === d.name)) links.push({ ...d, waypoint: waypoints.has(t) || / Waypoint$/.test(t) });
      }

      // A fractal is an instance: any open-world map picked up from its bosses is wrong.
      const inFractal = /\bFractals?\b/.test(row?.note ?? "");

      const needs = await carriedItems(titles, [row?.note ?? "", toPlain(acquisition)].join("\n"), row?.name);

      steps.push({
        bit,
        itemId: ref.id ?? null,
        name: row?.name || `Step ${bit + 1}`,
        note: row?.note ?? "",
        acquisition: toPlain(acquisition),
        zones: inFractal ? [] : [...new Set(links.map((l) => l.zone).filter(Boolean))],
        events: links.filter((l) => l.kind === "event").map((l) => l.name),
        npcs: links.filter((l) => l.kind === "npc").map((l) => l.name),
        places: links.filter((l) => l.kind === "location" && !l.waypoint && !isZoneType(l.type)).map((l) => l.name),
        // Where each linked thing is, for working out the nearest waypoint.
        spots: links.filter((l) => l.coords).map((l) => ({ name: l.name, zone: l.zone, coords: l.coords, waypoint: l.waypoint })),
        needs,
        areas: [...new Set(links.flatMap((l) => l.within ?? []))],
        pointers: [...new Set(links.flatMap((l) => l.pointers ?? []))],
        methods: METHOD_TESTS.filter(([, re]) => re.test(source)).map(([name]) => name),
      });
    }
    const missingRows = a.bits.length - rows.size;
    if (missingRows) console.warn(`  ${a.name}: ${missingRows} step(s) have no wiki row`);
    collections.push({ achievementId: a.id, part: ROMAN[m[1]], name: a.name, steps });
    console.log(`  ${a.name}: ${steps.length} steps, ${steps.filter((s) => s.zones.length).length} with a zone`);
  }
  return { weapon, generatedAt: new Date().toISOString(), collections };
}

function report({ weapon, collections }) {
  const letter = (c) => {
    const same = collections.filter((x) => x.part === c.part);
    return same.length > 1 ? "abcd"[same.indexOf(c)] : "";
  };
  const steps = collections.flatMap((c) => c.steps.map((s) => ({ ...s, part: c.part, id: `${c.part}${letter(c)}.${s.bit + 1}` })));
  const shared = (field) => {
    const groups = new Map();
    for (const s of steps) for (const v of s[field]) groups.set(v, [...(groups.get(v) ?? []), s]);
    return [...groups].sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0]));
  };
  const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");

  const lines = [`# ${weapon} collection steps`, "", `${steps.length} steps across ${collections.length} collections. Generated from the GW2 API and GW2 Wiki.`, ""];
  lines.push("## Zones by number of steps", "", "A step that links more than one zone counts in each.", "", "| Zone | Steps | Which (collection.step) |", "| --- | ---: | --- |");
  for (const [zone, list] of shared("zones")) lines.push(`| ${cell(zone)} | ${list.length} | ${list.map((s) => s.id).join(", ")} |`);

  // A boss is often linked as an NPC by one step and through its event by another,
  // so group across all four, and drop groups already covered by a bigger one.
  const targets = steps.map((s) => ({ ...s, targets: [...new Set([...s.events, ...s.npcs, ...s.places])] }));
  const groups = new Map();
  for (const s of targets) for (const t of s.targets) groups.set(t, [...(groups.get(t) ?? []), s]);
  const repeats = [];
  for (const [name, list] of [...groups].sort((x, y) => y[1].length - x[1].length)) {
    if (list.length < 2) continue;
    const covered = repeats.some(([, other]) => list.every((s) => other.includes(s)));
    if (!covered) repeats.push([name, list]);
  }
  lines.push("", "## Same boss, event, NPC or place used by more than one step", "");
  lines.push(...(repeats.length ? repeats.map(([t, list]) => `- **${t}** (${list.length}): ${list.map((s) => `${s.id} ${s.name}`).join("; ")}`) : ["None."]));

  for (const c of collections) {
    lines.push("", `## ${c.name}`, "", "| # | Step | Zone | Event / NPC / place | How | Wiki note |", "| ---: | --- | --- | --- | --- | --- |");
    for (const s of c.steps) {
      const where = [...s.events, ...s.npcs, ...s.places].slice(0, 3).join(", ");
      lines.push(`| ${s.bit + 1} | ${cell(s.name)} | ${cell(s.zones.join(", ") || "—")} | ${cell(where || "—")} | ${cell(s.methods.join(", ") || "—")} | ${cell(s.note)} |`);
    }
  }
  return lines.join("\n") + "\n";
}

const all = await legendaryAchievements();
let weapons = process.argv.slice(2);
if (weapons[0] === "--all") {
  // Every weapon that has at least a "<name> I:" collection.
  weapons = [...new Set(all.map((a) => a.name.match(/^(.+?) I: /)?.[1]).filter(Boolean))].sort();
}
if (!weapons.length) {
  console.error("Usage: node src/fetchCollections.mjs --all | <Weapon name> [...]");
  process.exit(1);
}
await mkdir(OUT_DIR, { recursive: true });
await loadCache();
for (const weapon of weapons) {
  console.log(weapon);
  const data = await collectionsFor(weapon, all);
  const slug = weapon.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  await writeFile(new URL(`${slug}.json`, OUT_DIR), JSON.stringify(data, null, 1));
  await writeFile(new URL(`${slug}.md`, OUT_DIR), report(data));
  console.log(`  wrote data/collections/${slug}.json and .md`);
  await saveCache();
}

// Builds the pool of wardrobe items that are (or were) sold in the Gem Store,
// at the level of what you actually unlock - skins, minis, outfits, gliders,
// mount skins, finishers, mail carriers, novelties - and writes
// data/gemstore.json.
//
// Source of truth is the wiki's "Gem Store/data" (+ "Gem Store/data
// (historical)") pages: one {{Gem store entry | item = | availability = |
// cost = | section = | subsection = }} per product. Availability there is
// maintained BY HAND by wiki editors, so treat "available" as "listed as
// available", not a live feed.
//
// Products are mapped to unlockable entities via the official API:
//   - transmutation skin items carry the skin ids they unlock (details.skins)
//   - outfits / gliders / finishers / mail carriers / novelties list their
//     unlock_items; minis have item_id
//   - mount skins are matched by name ("<Skin> <Mount> Skin")
//   - everything else falls back to exact name matches
// Bundles ("... Combo", "... Pack", "... Package", licenses) are expanded by
// reading the "Contents" list on their wiki page and resolving each piece.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getWikitext, parsePageHtml } from "./wikiApi.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, "..", "data");
const CACHE = path.join(DATA, ".cache");
const API = "https://api.guildwars2.com/v2";

// Wiki sections that hold wardrobe/cosmetic products (Utility, Upgrades,
// Boosts, Services are gameplay conveniences).
const SECTIONS = new Set(["Style", "Toys"]);
const AVAIL_RANK = { available: 0, unavailable: 1, historical: 2 };
const MOUNT_NAMES = { raptor: "Raptor", springer: "Springer", skimmer: "Skimmer", jackal: "Jackal", griffon: "Griffon", roller_beetle: "Roller Beetle", warclaw: "Warclaw", skyscale: "Skyscale", siege_turtle: "Siege Turtle", skiff: "Skiff" };

// Skinless placeholder items that come in bundles but aren't worth tracking. Backpack
// Straps lets you wear a back skin without owning a backpack, and never shows as
// unlocked, so counting it would leave every bundle containing it "partly owned".
const IGNORED = new Set(["skin:2327"]); // Backpack Straps

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chunks = (a, n) => {
  const out = [];
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n));
  return out;
};
async function fetchJson(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url);
    if (res.ok) return res.json();
    if (attempt >= 3) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    await sleep(1000 * (attempt + 1));
  }
}
async function fetchAll(endpoint, ids) {
  const out = [];
  for (const c of chunks(ids, 200)) out.push(...(await fetchJson(`${API}/${endpoint}?ids=${c.join(",")}&lang=en`)));
  return out;
}
const clean = (s) =>
  s
    .replace(/[‎‏]/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();

// ── 1. Wiki entries ────────────────────────────────────────────────────────
function parseEntries(wikitext, availabilityDefault) {
  const out = [];
  for (const m of wikitext.matchAll(/\{\{\s*Gem store entry\s*\|([\s\S]*?)\}\}(?=\s*(?:\n|<|\{\{|$))/g)) {
    const f = {};
    for (const part of m[1].split(/\n?\s*\|\s*(?=\w[\w ]*=)/)) {
      const i = part.indexOf("=");
      if (i > 0) f[part.slice(0, i).trim()] = part.slice(i + 1).trim();
    }
    if (!f.item) continue;
    out.push({
      item: clean(f.item),
      availability: f.availability || availabilityDefault,
      cost: Number(String(f.cost ?? "").replace(/[^\d]/g, "")) || null,
      section: f.section ?? "",
      subsection: clean((f.subsection ?? "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")),
    });
  }
  return out;
}

async function loadEntries() {
  const entries = [];
  for (const [title, fallback] of [["Gem Store/data", "available"], ["Gem Store/data (historical)", "historical"]]) {
    const wt = await getWikitext(title);
    if (!wt) throw new Error(`wiki page "${title}" not found - the wiki may have moved its gem store data`);
    entries.push(...parseEntries(wt, fallback));
  }
  console.log(`Gem store entries on the wiki: ${entries.length}`);
  return entries;
}

// ── 2. Compact index of every API item (cached; only new ids are fetched) ────
async function loadItemIndex() {
  await mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, "items-index.json");
  const index = JSON.parse(await readFile(file, "utf8").catch(() => "{}")); // id -> compact item
  const ids = await fetchJson(`${API}/items`);
  const todo = ids.filter((id) => !index[id]);
  console.log(`API items: ${ids.length} (${todo.length} not cached)`);
  let done = 0;
  for (const c of chunks(todo, 200)) {
    for (const it of await fetchJson(`${API}/items?ids=${c.join(",")}&lang=en`)) {
      index[it.id] = {
        id: it.id,
        name: it.name,
        type: it.type,
        dt: it.details?.type ?? null, // details.type
        ut: it.details?.unlock_type ?? null,
        skins: it.details?.skins ?? null,
        ds: it.default_skin ?? null,
      };
    }
    if (++done % 25 === 0) process.stdout.write(`\r  ${done * 200}/${todo.length}`);
  }
  if (todo.length) {
    console.log();
    await writeFile(file, JSON.stringify(index));
  }
  const byName = new Map();
  for (const it of Object.values(index)) byName.set(it.name, [...(byName.get(it.name) ?? []), it]);
  return byName;
}

// ── 3. Resolver: product name -> unlockable entities ─────────────────────────
function buildResolver({ itemsByName, ents, minis, skins }) {
  const unlockItem = new Map(); // item id -> [{kind, id}] (one item can unlock several, e.g. a dance book)
  const addUnlock = (item, v) => unlockItem.set(item, [...(unlockItem.get(item) ?? []), v]);
  for (const kind of ["outfit", "glider", "finisher", "mailcarrier", "novelty", "emote"]) {
    for (const e of ents[kind]) for (const i of e.unlock_items ?? e.unlock_item ?? []) addUnlock(i, { kind, id: e.id });
  }
  for (const m of minis) if (m.item_id) addUnlock(m.item_id, { kind: "mini", id: m.id });

  const entityByName = {};
  for (const kind of ["outfit", "glider", "finisher", "mailcarrier", "novelty", "mountskin", "emote"]) {
    entityByName[kind] = new Map(ents[kind].map((e) => [e.name, e]));
  }
  entityByName.mini = new Map(minis.map((m) => [m.name, m]));
  const mountByItemName = new Map();
  for (const m of ents.mountskin) {
    mountByItemName.set(`${m.name} Skin`, m);
    mountByItemName.set(`${m.name} ${MOUNT_NAMES[m.mount] ?? m.mount} Skin`, m);
  }
  const skinsByName = new Map();
  for (const s of skins) skinsByName.set(s.name, [...(skinsByName.get(s.name) ?? []), s]);
  const skinIds = new Set(skins.map((s) => s.id));

  return function resolve(rawName) {
    const variants = [...new Set([rawName, rawName.replace(/\s*\([^)]*\)\s*$/, "")])];
    for (const name of variants) {
      const out = new Map();
      const put = (kind, id) => {
        if (!IGNORED.has(`${kind}:${id}`)) out.set(`${kind}:${id}`, { kind, id });
      };
      for (const it of itemsByName.get(name) ?? []) {
        for (const u of unlockItem.get(it.id) ?? []) put(u.kind, u.id);
        for (const s of it.skins ?? []) if (skinIds.has(s)) put("skin", s);
        if (["Back", "Weapon", "Armor"].includes(it.type) && skinIds.has(it.ds)) put("skin", it.ds);
      }
      const mount = mountByItemName.get(name);
      if (mount) put("mountskin", mount.id);
      if (out.size) return [...out.values()];
      // Fallbacks: the product is named exactly like the entity.
      for (const kind of ["outfit", "glider", "finisher", "mailcarrier", "novelty", "mini", "mountskin"]) {
        const e = entityByName[kind].get(name);
        if (e) put(kind, e.id);
      }
      for (const s of skinsByName.get(name.replace(/ Skin$/, "")) ?? []) put("skin", s.id);
      if (out.size) return [...out.values()];
    }
    return [];
  };
}

// ── 4. Bundle contents from the wiki ("Contents" section links) ─────────────
async function loadBundleContents(names) {
  await mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, "gs-bundles.json");
  const cache = JSON.parse(await readFile(file, "utf8").catch(() => "{}"));
  const todo = names.filter((n) => !(n in cache));
  console.log(`Bundle pages to read: ${todo.length} (${names.length - todo.length} cached)`);
  const decode = (s) => s.replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  for (const [i, name] of todo.entries()) {
    const html = await parsePageHtml(name);
    await sleep(40);
    let links = null;
    if (html) {
      const a = html.indexOf('id="Contents"');
      if (a >= 0) {
        let seg = html.slice(a);
        const end = seg.slice(20).search(/<h2/);
        if (end > 0) seg = seg.slice(0, end + 20);
        links = [...new Set([...seg.matchAll(/<a href="\/wiki\/[^"#]+" title="([^"]+)"/g)].map((m) => decode(m[1])))].filter(
          (t) => !/^(API:|Category:|File:|Inventory|Wardrobe|Gem$|Gem Store)/.test(t)
        );
      }
    }
    cache[name] = links;
    if ((i + 1) % 50 === 0) process.stdout.write(`\r  ${i + 1}/${todo.length}`);
  }
  if (todo.length) {
    console.log();
    await writeFile(file, JSON.stringify(cache));
  }
  return cache;
}

async function main() {
  const entries = (await loadEntries()).filter((e) => SECTIONS.has(e.section));
  console.log(`In scope (${[...SECTIONS].join(" + ")}): ${entries.length} products, ${new Set(entries.map((e) => e.item)).size} distinct names`);

  const itemsByName = await loadItemIndex();
  console.log("Fetching wardrobe entity lists from the API...");
  const ents = {};
  for (const [kind, ep] of [["outfit", "outfits"], ["glider", "gliders"], ["finisher", "finishers"], ["mailcarrier", "mailcarriers"], ["novelty", "novelties"], ["mountskin", "mounts/skins"]]) {
    ents[kind] = await fetchAll(ep, await fetchJson(`${API}/${ep}`));
  }
  // Emotes: only the older ones are in the API (id is a string like "geargrind").
  ents.emote = (await fetchAll("emotes", await fetchJson(`${API}/emotes`))).map((e) => ({
    ...e,
    name: `/${String(e.commands?.[0] ?? e.id).replace(/^\//, "")}`,
  }));
  const minis = await fetchAll("minis", await fetchJson(`${API}/minis`));
  const skins = JSON.parse(await readFile(path.join(DATA, "skins.json"), "utf8"));
  const resolve = buildResolver({ itemsByName, ents, minis, skins });

  // Resolve directly; expand whatever's left as bundles.
  const names = [...new Set(entries.map((e) => e.item))];
  const direct = new Map(names.map((n) => [n, resolve(n)]));
  const bundleNames = names.filter((n) => !direct.get(n).length);
  const bundles = await loadBundleContents(bundleNames);
  const subsectionOf = new Map(entries.map((e) => [e.item, e.subsection]));
  const resolved = new Map(); // name -> { ents, bundle }
  const unresolved = [];
  for (const n of names) {
    if (direct.get(n).length) {
      resolved.set(n, { ents: direct.get(n), bundle: false });
      continue;
    }
    const pieces = new Map();
    for (const part of bundles[n] ?? []) for (const e of resolve(part)) pieces.set(`${e.kind}:${e.id}`, e);
    if (pieces.size) resolved.set(n, { ents: [...pieces.values()], bundle: true });
    else if (/^emotes?$/i.test(subsectionOf.get(n) ?? "")) {
      // An emote tome the API doesn't list. Keep it as an emote we can't verify
      // ownership of automatically (the account emote list may still include it).
      const slug = n.replace(/\bEmote Tome\b/i, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
      ents.emote.push({ id: slug, name: n.replace(/\s*Emote Tome\s*$/i, "").replace(/"/g, ""), unverified: true });
      resolved.set(n, { ents: [{ kind: "emote", id: slug }], bundle: false });
    } else unresolved.push(n);
  }
  console.log(`Resolved ${resolved.size} of ${names.length} product names (${[...resolved.values()].filter((r) => r.bundle).length} via bundle contents); ${unresolved.length} unresolved.`);

  // Entity-level pool.
  const pool = new Map();
  for (const e of entries) {
    const r = resolved.get(e.item);
    if (!r) continue;
    for (const ent of r.ents) {
      const key = `${ent.kind}:${ent.id}`;
      const p = pool.get(key) ?? { kind: ent.kind, id: ent.id, availability: "historical", cost: null, bundleOnly: true, sources: [] };
      if (AVAIL_RANK[e.availability] < AVAIL_RANK[p.availability]) p.availability = e.availability;
      if (!r.bundle) p.bundleOnly = false;
      if (e.cost && (p.cost == null || (!r.bundle && p.costBundle) || (r.bundle === !!p.costBundle && e.cost < p.cost))) {
        p.cost = e.cost;
        p.costBundle = r.bundle;
      }
      if (p.sources.length < 6) p.sources.push({ product: e.item, availability: e.availability, cost: e.cost, bundle: r.bundle, subsection: e.subsection });
      pool.set(key, p);
    }
  }
  for (const p of pool.values()) {
    p.bundleOnly = p.bundleOnly && p.sources.length > 0;
    delete p.costBundle;
  }

  // Attach display fields so the page build doesn't need the API.
  const byId = (list) => new Map(list.map((x) => [x.id, x]));
  const lookup = { skin: byId(skins), mini: byId(minis), ...Object.fromEntries(Object.entries(ents).map(([k, v]) => [k, byId(v)])) };
  const KIND_TYPE = { mini: "Mini", novelty: "Novelty", outfit: "Outfit", glider: "Glider", mountskin: "Mount skin", finisher: "Finisher", mailcarrier: "Mail carrier", emote: "Emote" };
  for (const [key, p] of [...pool]) {
    const src = lookup[p.kind]?.get(p.id);
    if (!src) {
      pool.delete(key);
      continue;
    }
    p.name = src.name;
    p.icon = src.icon ?? null;
    p.type = p.kind === "skin" ? src.type : KIND_TYPE[p.kind];
    if (src.unverified) p.unverified = true; // not in the API: ownership can't be checked automatically
    if (p.kind === "skin") {
      p.rarity = src.rarity ?? null;
      p.weight_class = src.details?.weight_class ?? null;
    } else if (p.kind === "novelty") {
      p.weight_class = src.slot ?? null;
    }
  }

  const counts = {};
  for (const p of pool.values()) {
    counts[p.kind] ??= { available: 0, unavailable: 0, historical: 0 };
    counts[p.kind][p.availability]++;
  }
  console.log("Pool entities by kind/availability:", JSON.stringify(counts));

  // Product list (store item name -> what it unlocks) for tools that read item
  // names off the screen (tools/gem-scout). Unresolved products are kept, with
  // no entities, so they can still be recognized by name.
  const productMap = new Map();
  for (const e of entries) {
    const r = resolved.get(e.item);
    const p = productMap.get(e.item) ?? {
      item: e.item,
      subsection: e.subsection,
      bundle: r?.bundle ?? false,
      entities: (r?.ents ?? []).map((x) => `${x.kind}:${x.id}`).filter((k) => pool.has(k)),
      listings: [],
    };
    p.listings.push({ availability: e.availability, cost: e.cost });
    productMap.set(e.item, p);
  }

  await writeFile(
    path.join(DATA, "gemstore.json"),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        note: "Availability comes from the wiki's hand-maintained Gem Store data pages; treat 'available' as 'listed as available'.",
        products: [...productMap.values()],
        entities: [...pool.values()],
        unresolved: entries.filter((e) => unresolved.includes(e.item)).map((e) => ({ item: e.item, subsection: e.subsection, availability: e.availability })),
      },
      null,
      2
    )
  );
  console.log(`Wrote ${path.join(DATA, "gemstore.json")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

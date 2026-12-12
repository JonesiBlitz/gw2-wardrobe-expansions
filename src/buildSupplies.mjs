// What the planned crafts are made of, down to raw materials, so the site can compare
// it with an account's inventory and wallet.
//
//   node src/buildSupplies.mjs      (after fetchCollections and fetchCraftedGen2)
//
// Crafting recipes come from the GW2 API. Mystic Forge gifts, what a requisition or
// book asks you to hand in, and vendor prices come from the wiki.
// Set SUPPLIES_REPORT to a file path to list the steps whose cost wasn't found.
// Writes web/supplies-data.js.

import { readdir, readFile, writeFile } from "node:fs/promises";
import crafted from "../web/crafted-data.js";

const UA = "gw2-wardrobe-expansions-collections/0.1 (non-commercial fan project)";
const DIR = new URL("../data/collections/", import.meta.url);
const OUT = new URL("../web/supplies-data.js", import.meta.url);

async function getJson(url, { allow404 = false } = {}) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.json();
    if (allow404 && res.status === 404) return null;
    if (attempt >= 5) throw new Error(`${res.status} for ${url}`);
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
}
const gw2 = (path, options) => getJson("https://api.guildwars2.com/v2/" + path, options);

/** Run `task` over `list`, a few at a time. */
async function each(list, task, width = 6) {
  const queue = [...list];
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await task(queue.shift()); }));
}

const wikiPages = new Map();
async function wikiText(titles) {
  const missing = [...new Set(titles)].filter((t) => !wikiPages.has(t));
  for (let i = 0; i < missing.length; i += 40) {
    const chunk = missing.slice(i, i + 40);
    const url = new URL("https://wiki.guildwars2.com/api.php");
    for (const [k, v] of Object.entries({ action: "query", format: "json", formatversion: "2", redirects: "1", prop: "revisions", rvprop: "content", rvslots: "main", titles: chunk.join("|") })) url.searchParams.set(k, v);
    const j = await getJson(url);
    const alias = new Map([...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])].map((m) => [m.from, m.to]));
    const pages = new Map((j.query?.pages ?? []).map((p) => [p.title, p.revisions?.[0]?.slots.main.content ?? ""]));
    for (const title of chunk) {
      let at = title;
      for (let hop = 0; hop < 3 && alias.has(at); hop++) at = alias.get(at);
      wikiPages.set(title, pages.get(at) ?? "");
    }
  }
}

const itemIdOf = async (name) => {
  await wikiText([name]);
  return Number(wikiPages.get(name).match(/^\|\s*id\s*=\s*(\d+)/m)?.[1]) || null;
};

const currencies = await gw2("currencies?ids=all");
const singular = (s) => s.toLowerCase().replace(/(shard|crest|geode|contract|part|crystal|lump|token)s\b/g, "$1").trim();
const currencyByName = new Map(currencies.map((c) => [singular(c.name), c.id]));
const COINS = { gold: 10000, silver: 100, copper: 1 }; // all are currency 1, counted in copper
const currencyId = (name) => (name in COINS ? 1 : (currencyByName.get(singular(name)) ?? null));

const roots = new Set(); // item ids whose recipes need following
const items = {}; // id -> name
const recipes = {}; // item id -> [{ out, in: [[id, count]] }]

// ── Collection crafting steps ───────────────────────────────────────────────

const steps = {}; // "achievementId:bit" -> { items: [[id, count]], money: [[currencyId, amount]] }
const unchecked = new Set(); // steps whose cost isn't known
const collectionFiles = (await readdir(DIR)).filter((f) => f.endsWith(".json") && !/plan\.json$/.test(f));
const workshop = [];
for (const file of collectionFiles) {
  const data = JSON.parse(await readFile(new URL(file, DIR), "utf8"));
  const own = new Set(data.collections.flatMap((c) => c.steps.map((s) => s.itemId)));
  for (const c of data.collections) for (const s of c.steps) workshop.push({ key: `${c.achievementId}:${s.bit}`, step: s, own });
}

const site = (await import("../web/legendary-data.js")).default;
const isWorkshop = new Set(site.weapons.flatMap((w) => w.collections.flatMap((c) => c.steps.filter((s) => !s.target).map((s) => `${c.achievementId}:${s.bit}`))));

// ── What a step costs, as its wiki page tells it ────────────────────────────

const decode = (t) => t.replace(/&#160;|&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&#34;|&quot;/g, '"').replace(/&amp;/g, "&");
const plural = (name) => [name, name.replace(/ies$/, "y"), name.replace(/s$/, ""), name.replace(/es$/, "")];

/** [["Mithril Ingot", 20]] style pairs -> { items, money }, or null if any name is unknown. */
async function resolve(pairs) {
  const cost = { items: [], money: [] };
  for (const [name, count] of pairs) {
    const currency = currencyId(name);
    if (currency) {
      cost.money.push([currency, count * (COINS[name] ?? 1)]);
      continue;
    }
    let id = null;
    for (const candidate of plural(name)) if ((id ??= await itemIdOf(candidate))) break;
    if (!id) return null;
    roots.add(id);
    cost.items.push([id, count]);
  }
  return cost.items.length || cost.money.length ? cost : null;
}

/** "Give 250 [[Basic Mithril Sword]]s", "Trade 250 {{item icon|X}}" or a list of "{{item icon|X}} (10)". */
function handIn(acquisition) {
  const pairs = [];
  const single = acquisition.match(/\b(?:Give|Trade|Deliver|Bring|Hand(?: in)?) (\d[\d,]*) (?:\[\[|\{\{item icon\|)([^\]|}#]+)/i);
  if (single) return [[single[2].trim(), Number(single[1].replace(/,/g, ""))]];
  if (!/\b(give|trade|deliver|hand) the following/i.test(acquisition)) return pairs;
  for (const line of acquisition.split("\n").filter((l) => /^\*/.test(l))) {
    const after = line.match(/\{\{item icon\|([^}|]+)[^}]*\}\}[^(\d]*\((\d[\d,]*)\)|\[\[([^\]|#]+)[^\]]*\]\][^(\d]*\((\d[\d,]*)\)/);
    const before = line.match(/\*+\s*(\d[\d,]*)\s*(?:x\s*)?(?:\{\{item icon\|([^}|]+)|\[\[([^\]|#]+))/);
    if (after) pairs.push([(after[1] ?? after[3]).trim(), Number((after[2] ?? after[4]).replace(/,/g, ""))]);
    else if (before) pairs.push([(before[2] ?? before[3]).trim(), Number(before[1].replace(/,/g, ""))]);
  }
  return pairs;
}

/** The price on the first vendor row of an item page's "Sold by" table. */
async function vendorPrice(title) {
  const url = new URL("https://wiki.guildwars2.com/api.php");
  for (const [k, v] of Object.entries({ action: "parse", page: title, prop: "text", disablelimitreport: "1", redirects: "1", format: "json", formatversion: "2" })) url.searchParams.set(k, v);
  const html = (await getJson(url)).parse?.text ?? "";
  const table = html.slice(Math.max(html.indexOf('id="Acquisition"'), 0)).match(/<table[\s\S]*?<\/table>/)?.[0] ?? "";
  const heads = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
  const column = heads.indexOf("Cost");
  if (column < 0) return [];
  const row = table.split(/<tr[\s>]/).slice(2)[0] ?? "";
  const cell = row.split(/<td[^>]*>/).slice(1)[column] ?? "";
  // Costs are "15 <icon>": turn each icon link into its title.
  const plain = decode(cell.replace(/<a [^>]*title="([^"]+)"[^>]*>\s*(?:<span[^>]*>\s*)*<img[^>]*>(?:\s*<\/span>)*\s*<\/a>/g, " {$1} ").replace(/<[^>]+>/g, " "));
  return [...plain.matchAll(/(\d[\d,]*)\s*\{([^}]+)\}/g)].map(([, n, unit]) => [unit.match(/^(Gold|Silver|Copper) coin$/)?.[1].toLowerCase() ?? unit, Number(n.replace(/,/g, ""))]);
}

const verbOf = new Map(site.weapons.flatMap((w) => w.collections.flatMap((c) => c.steps.filter((s) => !s.target).map((s) => [`${c.achievementId}:${s.bit}`, s.verb]))));

async function stepCost(key, step, own) {
  await wikiText([step.name]);
  const page = wikiPages.get(step.name);
  const acquisition = page.match(/^==\s*Acquisition\s*==\s*$([\s\S]*?)(?=^==[^=]|$(?![\s\S]))/m)?.[1] ?? "";

  const listed = handIn(acquisition);
  if (listed.length) return resolve(listed);

  // "(Requires 400 Geodes)", "(1000 Bandit Crests)" or "Requires 1000 Bandit Crests".
  const stated = step.note.match(/(?:\((?:Requires |Craft )?|Requires |\. )(\d[\d,]*) ([A-Z][^).]+?)\s*(?:\)|\.|$)/);
  if (stated) {
    const cost = await resolve([[stated[2].trim(), Number(stated[1].replace(/,/g, ""))]]);
    if (cost) return cost;
  }
  if (/\{\{\s*sold by/i.test(acquisition)) {
    const price = await resolve(await vendorPrice(step.name));
    if (price) return price;
  }
  const ids = step.itemId ? await gw2("recipes/search?output=" + step.itemId) : [];
  // Nothing to hand over: a drop, a gathering node, or a combination of other steps.
  if (!ids.length) return verbOf.get(key) === "Get" || /\b(combine|mix)\b/i.test(step.note) ? { items: [], money: [] } : null;
  const recipe = await gw2("recipes/" + ids[0]);
  // Ingredients that are themselves steps of this weapon are counted by their own step.
  const ingredients = recipe.ingredients.filter((i) => !own.has(i.item_id)).map((i) => [i.item_id, i.count]);
  for (const [id] of ingredients) roots.add(id);
  return { items: ingredients, money: [] };
}

let done = 0;
const todo = workshop.filter((w) => isWorkshop.has(w.key));
console.log(`${todo.length} collection crafting steps`);
const missed = [];
await each(todo, async ({ key, step, own }) => {
  if (++done % 100 === 0) console.log(`  ${done}`);
  const cost = await stepCost(key, step, own);
  if (cost) steps[key] = cost;
  else {
    unchecked.add(key);
    missed.push(`${step.name} | ${step.note.slice(0, 120)}`);
  }
});
if (process.env.SUPPLIES_REPORT) await writeFile(process.env.SUPPLIES_REPORT, [...new Set(missed)].sort().join("\n") + "\n");

// ── Crafted Generation 2 weapons ────────────────────────────────────────────

const MONEY = /([\d,]+) ([^+]+?)\s*(?=\+|$)/g;
const weapons = {};
console.log("crafted weapons");
for (const w of crafted.weapons) {
  const tiers = [];
  for (const t of w.tiers) {
    const id = await itemIdOf(t.item === "Vengeance" ? "Vengeance (weapon)" : t.item);
    const [recipeId] = await gw2("recipes/search?output=" + id);
    const money = [...t.sheetCost.matchAll(MONEY)].map(([, n, unit]) => [currencyId(unit), Number(n.replace(/,/g, "")) * (unit === "gold" ? 10000 : 1)]);
    if (!id || money.some(([c]) => !c)) throw new Error(`Couldn't read ${t.item}: id ${id}, cost ${t.sheetCost}`);
    const recipe = await gw2("recipes/" + recipeId);
    const ingredients = recipe.ingredients.map((i) => [i.item_id, i.count]);
    for (const [ing] of ingredients) roots.add(ing);
    items[id] = t.item;
    tiers.push({ item: t.item, id, recipeId, money, items: ingredients });
  }
  const gift = [];
  for (const i of w.gift.ingredients) {
    const id = await itemIdOf(i.name);
    if (!id) throw new Error(`No item id for ${i.name}`);
    items[id] = i.name;
    gift.push([id, i.count]);
    roots.add(id);
  }
  const tributeId = await itemIdOf(w.tribute);
  items[tributeId] = w.tribute;
  weapons[w.weapon] = { legendaryId: await itemIdOf(w.weapon), giftId: await itemIdOf(w.gift.item), tiers, gift, tributeId, tributeCost: w.tributeCost };
}

// ── Follow every ingredient down to things that aren't crafted ──────────────

async function nameItems(ids) {
  const missing = [...new Set(ids)].filter((id) => !items[id]);
  for (let i = 0; i < missing.length; i += 150) for (const it of await gw2("items?ids=" + missing.slice(i, i + 150).join(","))) items[it.id] = it.name;
}

const seen = new Set();
let frontier = [...roots];
while (frontier.length) {
  const layer = frontier.filter((id) => !seen.has(id));
  layer.forEach((id) => seen.add(id));
  await nameItems(layer);
  const next = [];
  console.log(`  following ${layer.length} items`);
  await each(layer, async (id) => {
    const ids = await gw2("recipes/search?output=" + id);
    const found = [];
    for (const recipeId of ids) {
      const r = await gw2("recipes/" + recipeId);
      found.push({ out: r.output_item_count, in: r.ingredients.filter((i) => (i.type ?? "Item") === "Item").map((i) => [i.item_id ?? i.id, i.count]) });
    }
    // Gifts are made in the Mystic Forge, which only the wiki describes.
    if (!found.length && /^Gift of /.test(items[id] ?? "")) {
      await wikiText([items[id]]);
      const body = wikiPages.get(items[id]).match(/\{\{\s*recipe\s*\n([\s\S]*?)\}\}/i)?.[1] ?? "";
      const ingredients = [];
      for (const [, n, name] of body.matchAll(/ingredient\d\s*=\s*(\d+)\s+([^\n|]+)/gi)) {
        const ingredient = await itemIdOf(name.trim());
        if (ingredient) ingredients.push([ingredient, Number(n)]);
      }
      if (ingredients.length) found.push({ out: 1, in: ingredients });
    }
    if (!found.length) return;
    recipes[id] = found;
    for (const r of found) for (const [ing] of r.in) next.push(ing);
  });
  frontier = next.filter((id) => !seen.has(id));
}
await nameItems(Object.values(recipes).flatMap((list) => list.flatMap((r) => r.in.map(([id]) => id))));

const currencyNames = Object.fromEntries(currencies.map((c) => [c.id, c.name]));
const mapCurrencies = [...new Set(crafted.vendors.map((v) => currencyId(v.currency)))];
await writeFile(
  OUT,
  `// Generated by src/buildSupplies.mjs\nexport default ${JSON.stringify({ generatedAt: new Date().toISOString(), items, recipes, steps, unchecked: [...unchecked], weapons, currencyNames, mapCurrencies })};\n`,
);
console.log(`wrote web/supplies-data.js: ${Object.keys(items).length} items, ${Object.keys(recipes).length} with recipes, ${Object.keys(steps).length} steps costed, ${unchecked.size} unknown`);

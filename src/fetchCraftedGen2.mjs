// The Generation 2 weapons without collections: three crafted tiers, a gift, and
// shards refined from a "Tribute" bought with map currency.
//
//   node src/fetchCraftedGen2.mjs
//
// Ingredient counts come from the GW2 API (`/v2/recipes`); which item each recipe
// sheet requires, what the sheet costs, the Mystic Forge gift and the Tribute
// vendors come from the wiki. Writes web/crafted-data.js.

import { writeFile } from "node:fs/promises";

const UA = "gw2-wardrobe-expansions-collections/0.1 (non-commercial fan project)";
const OUT = new URL("../web/crafted-data.js", import.meta.url);

// [legendary, precursor, gift]
const WEAPONS = [
  ["Claw of the Khan-Ur", "Claw of Resolution", "Gift of the Four Legions"],
  ["Eureka", "Endeavor", "Gift of Eureka"],
  ["Xiuquatl", "Tlehco", "Gift of Xiuquatl"],
  ["The Shining Blade", "Save the Queen", "Gift of the Blade"],
  ["The Binding of Ipos", "Ars Goetia", "Gift of Ipos"],
  ["Shooshadoo", "Friendship", "Gift of Shooshadoo"],
  ["Flames of War", "Liturgy", "Gift of Balthazar"],
  ["Verdarach", "Call of the Void", "Gift of Verdarach"],
  ["Exordium", "Exitare", "Gift of Exordium"],
  ["Sharur", "Might of Arah", "Gift of Arah"],
  ["Pharus", "Spero", "Gift of Pharus"],
  ["The HMS Divinity", "Man o' War", "Gift of Divinity"],
];

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.json();
    if (attempt >= 4) throw new Error(`${res.status} for ${url}`);
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
}
const gw2 = (path) => getJson("https://api.guildwars2.com/v2/" + path);
function wiki(params) {
  const url = new URL("https://wiki.guildwars2.com/api.php");
  for (const [k, v] of Object.entries({ format: "json", formatversion: "2", redirects: "1", ...params })) url.searchParams.set(k, v);
  return getJson(url);
}
const rendered = async (page) => (await wiki({ action: "parse", page, prop: "text", disablelimitreport: "1" })).parse?.text ?? "";
const source = async (title) => (await wiki({ action: "query", titles: title, prop: "revisions", rvprop: "content", rvslots: "main" })).query.pages[0].revisions?.[0].slots.main.content ?? "";

const decode = (s) => s.replace(/&#160;|&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&#34;|&quot;/g, '"').replace(/&amp;/g, "&");
// Currency icons become "{Karma}" so a cost stays readable once tags are gone.
const text = (html) =>
  decode(html.replace(/<a [^>]*title="([^"]+)"[^>]*>\s*(?:<span[^>]*>\s*)*<img[^>]*>(?:\s*<\/span>)*\s*<\/a>/g, " {$1} ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
const pageName = (name) => name.replace(/ \(weapon\)$/, "");

/** What a recipe sheet costs from Hobbs and which item you must own to buy it. */
async function sheet(item) {
  const html = await rendered("Recipe: " + pageName(item));
  const required = html.match(/Requires (?:the )?items?\s*([\s\S]*?)<\/td>/)?.[1];
  const row = text(html.match(/Grandmaster Craftsman Hobbs"[\s\S]*?<\/tr>/)?.[0] ?? "");
  const cost = [...row.matchAll(/([\d,]+) \{([^}]+)\}/g)].map((m) => `${m[1]} ${m[2] === "Gold coin" ? "gold" : m[2]}`).join(" + ");
  if (!cost) throw new Error(`No Hobbs price found for Recipe: ${item}`);
  return { cost, requires: required ? decode(required.match(/title="([^"]+)"/)?.[1] ?? text(required)) : null };
}

const itemNames = new Map();
async function nameItems(ids) {
  const missing = ids.filter((id) => !itemNames.has(id));
  if (missing.length) for (const i of await gw2("items?ids=" + missing.join(","))) itemNames.set(i.id, i.name);
}

/** Ingredients of the crafting recipe that makes `item`, as [{ name, count }]. */
async function recipe(item) {
  const search = await wiki({ action: "query", titles: item, prop: "revisions", rvprop: "content", rvslots: "main" });
  const id = Number(search.query.pages[0].revisions?.[0].slots.main.content.match(/^\|\s*id\s*=\s*(\d+)/m)?.[1]);
  const [recipeId] = await gw2("recipes/search?output=" + id);
  if (!recipeId) throw new Error(`No recipe for ${item} (item ${id})`);
  const r = await gw2("recipes/" + recipeId);
  await nameItems(r.ingredients.map((i) => i.item_id));
  return { disciplines: r.disciplines, rating: r.min_rating, ingredients: r.ingredients.map((i) => ({ name: itemNames.get(i.item_id), count: i.count })) };
}

/** Ingredients of a Mystic Forge recipe, which the API doesn't list. */
async function forge(item) {
  const body = (await source(item)).match(/\{\{\s*recipe\s*\n([\s\S]*?)\}\}/i)?.[1] ?? "";
  const ingredients = [...body.matchAll(/ingredient\d\s*=\s*(\d+)\s+([^\n|]+)/gi)].map((m) => ({ name: m[2].trim(), count: Number(m[1]) }));
  if (!ingredients.length) throw new Error(`No Mystic Forge recipe for ${item}`);
  return ingredients;
}

/** Vendors selling a Tribute, with the currency and amount each one asks. */
async function vendors(tribute) {
  const html = await rendered(tribute);
  const table = html.slice(html.indexOf('id="Acquisition"')).match(/<table[\s\S]*?<\/table>/)?.[0] ?? "";
  return table
    .split(/<tr[\s>]/)
    .slice(2)
    .map((row) => row.split(/<td[^>]*>/).slice(1))
    .filter((cells) => cells.length >= 4)
    .map(([who, area, zone, cost]) => {
      const price = text(cost).match(/([\d,]+) \{([^}]+)\}/);
      const links = (cell) => [...new Set([...cell.matchAll(/title="([^"]+)"/g)].map((m) => decode(m[1])))];
      return { vendor: text(who).replace(/\{[^}]+\}/g, "").trim(), areas: links(area), zones: links(zone), amount: Number(price?.[1].replace(/,/g, "")), currency: price?.[2] };
    })
    .filter((v) => v.currency);
}

const weapons = [];
let vendorList = null;
for (const [weapon, precursor, gift] of WEAPONS) {
  console.log(weapon);
  // Walk back from the precursor: each sheet names the item the one before it makes.
  const chain = [];
  for (let item = precursor; item; ) {
    const s = await sheet(item);
    chain.unshift({ item: pageName(item), page: item, sheetCost: s.cost });
    if (chain.length > 4) throw new Error(`Recipe chain for ${weapon} doesn't end`);
    item = s.requires;
  }
  const tiers = [];
  for (const t of chain) tiers.push({ item: t.item, sheetCost: t.sheetCost, ...(await recipe(t.page)) });

  const shard = tiers.at(-1).ingredients.find((i) => /^Shard /.test(i.name)).name;
  const shardRecipe = await recipe(shard);
  const tribute = shardRecipe.ingredients.find((i) => /^Tribute /.test(i.name)).name;
  const sellers = await vendors(tribute);
  if (!sellers.length) throw new Error(`No vendors found for ${tribute}`);
  vendorList ??= sellers.map(({ amount, ...v }) => v);
  // The same vendors sell every Tribute; only the price differs.
  const amounts = [...new Set(sellers.map((v) => v.amount))];
  if (amounts.length !== 1) throw new Error(`${tribute} costs differ between vendors: ${amounts}`);

  weapons.push({ weapon, precursor, tiers, gift: { item: gift, ingredients: await forge(gift) }, shard, shardRecipe: shardRecipe.ingredients, tribute, tributeCost: amounts[0] });
  console.log(`  ${tiers.map((t) => t.item).join(" -> ")} | ${tribute} @ ${amounts[0]} | ${sellers.length} vendors`);
}

await writeFile(OUT, `// Generated by src/fetchCraftedGen2.mjs\nexport default ${JSON.stringify({ generatedAt: new Date().toISOString(), weapons, vendors: vendorList })};\n`);
console.log("wrote web/crafted-data.js");

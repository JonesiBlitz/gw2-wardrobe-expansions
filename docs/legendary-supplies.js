// Compares what the planned crafts need with what an account holds.
import { el, wikiLink } from "./legendary-dom.js";

const API = "https://api.guildwars2.com/v2";
const COIN = 1;

// ── Reading the account ──────────────────────────────────────────────────────

/**
 * Item counts, wallet and learned recipes, limited to what `data` cares about.
 * Reads what the key allows and reports the permissions it lacked.
 */
export async function loadAccount(key, data) {
  const get = async (path) => {
    const res = await fetch(`${API}/${path}${path.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(key)}`);
    if (!res.ok) throw new Error(`The API refused ${path.split("?")[0]} (${(await res.json().catch(() => ({}))).text ?? res.status}).`);
    return res.json();
  };

  const granted = new Set((await get("tokeninfo")).permissions);
  const can = (...needed) => needed.every((p) => granted.has(p));
  const lacking = ["wallet", "inventories", "characters", "unlocks"].filter((p) => !granted.has(p));
  if (!can("wallet") && !can("inventories")) throw new Error("Your API key can't see your wallet or inventory. Make a new key with wallet, inventories, characters and unlocks, and save it in Settings.");

  const wanted = new Set(Object.keys(data.items).map(Number));
  const recipeIds = new Set();
  for (const w of Object.values(data.weapons)) {
    wanted.add(w.legendaryId).add(w.giftId);
    for (const t of w.tiers) recipeIds.add(t.recipeId);
  }

  const items = new Map();
  const hold = (slots) => {
    for (const s of slots ?? []) if (s && wanted.has(s.id)) items.set(s.id, (items.get(s.id) ?? 0) + (s.count ?? 1));
  };
  if (can("inventories")) {
    for (const slots of await Promise.all([get("account/materials"), get("account/bank"), get("account/inventory")])) hold(slots);
  }
  if (can("inventories", "characters")) {
    for (const name of await get("characters")) {
      const { bags } = await get(`characters/${encodeURIComponent(name)}/inventory`);
      for (const bag of bags ?? []) hold(bag?.inventory);
    }
  }
  if (can("unlocks", "inventories")) hold(await get("account/legendaryarmory"));

  return {
    at: Date.now(),
    lacking,
    items: [...items],
    wallet: can("wallet") ? (await get("account/wallet")).map((c) => [c.id, c.value]) : [],
    recipes: can("unlocks") ? (await get("account/recipes")).filter((id) => recipeIds.has(id)) : [],
  };
}

// ── Working it out ───────────────────────────────────────────────────────────

/** Crafts of a crafted weapon that the account shows were already made. */
export function madeOnAccount(data, weapon, snapshot) {
  const made = new Set();
  const w = data.weapons[weapon.weapon];
  if (!w || !snapshot) return made;
  const held = new Set(snapshot.items.map(([id]) => id));
  const learned = new Set(snapshot.recipes);
  const owned = held.has(w.legendaryId);
  // Holding a tier, or having bought the next recipe, means this tier and those before it are done.
  let top = owned ? w.tiers.length - 1 : -1;
  w.tiers.forEach((t, i) => {
    if (held.has(t.id) || (w.tiers[i + 1] && learned.has(w.tiers[i + 1].recipeId))) top = Math.max(top, i);
  });
  w.tiers.slice(0, top + 1).forEach((t) => made.add(t.item));
  if (owned || held.has(w.giftId)) made.add(weapon.gift.item);
  return made;
}

const add = (map, key, n) => map.set(key, (map.get(key) ?? 0) + n);

/**
 * @param needs { items: Map id -> count, money: Map currencyId -> amount }
 * @returns direct: what the crafts ask for; gather: what is still missing once
 *   everything craftable from stock has been broken down; money; mapCurrency
 */
export function tally(data, needs, snapshot) {
  const pool = new Map(snapshot.items);
  const wallet = new Map(snapshot.wallet);
  const use = (id, qty) => {
    const taken = Math.min(pool.get(id) ?? 0, qty);
    if (taken) pool.set(id, pool.get(id) - taken);
    return qty - taken;
  };

  // Everything already in hand is set aside before anything gets broken down.
  const direct = [...needs.items].map(([id, need]) => ({ id, need, short: use(id, need) }));
  for (const row of direct) row.have = row.need - row.short;

  const gather = new Map(); // item id, or "any:id,id" where several items will do
  // Recipes that differ in one material only (Mystic Curio takes 35 claws, or scales,
  // or fangs…): use whole batches of whichever is held, then ask for any mix.
  const interchangeable = (variants) => {
    if (variants.length < 2) return null;
    const key = ([id, c]) => `${id}x${c}`;
    const shared = variants[0].in.filter((part) => variants.every((r) => r.in.some((p) => key(p) === key(part))));
    const rest = variants.map((r) => r.in.filter((p) => !shared.some((q) => key(q) === key(p))));
    if (rest.some((r) => r.length !== 1 || r[0][1] !== rest[0][0][1]) || variants.some((r) => r.out !== variants[0].out)) return null;
    return { out: variants[0].out, shared, each: rest[0][0][1], choices: rest.map((r) => r[0][0]) };
  };
  const make = (id, qty, seen) => {
    const variants = data.recipes[id];
    if (!variants || seen.has(id)) return add(gather, id, qty);
    const any = interchangeable(variants);
    if (any) {
      let batches = Math.ceil(qty / any.out);
      const surplus = batches * any.out - qty;
      const parts = any.shared.map(([sub, c]) => [sub, c * batches]);
      for (const choice of any.choices) {
        const n = Math.min(batches, Math.floor((pool.get(choice) ?? 0) / any.each));
        use(choice, n * any.each);
        batches -= n;
      }
      if (batches) add(gather, `any:${any.choices.join(",")}`, batches * any.each);
      seen.add(id);
      for (const [sub, total] of parts) {
        const rest = use(sub, total);
        if (rest) make(sub, rest, seen);
      }
      seen.delete(id);
      if (surplus) add(pool, id, surplus);
      return;
    }
    // Of several recipes for one item, take the one best covered by what is left.
    const cover = (r) => Math.min(...r.in.map(([sub, c]) => (pool.get(sub) ?? 0) / c));
    const recipe = variants.reduce((best, r) => (cover(r) > cover(best) ? r : best));
    const batches = Math.ceil(qty / recipe.out);
    seen.add(id);
    for (const [sub, count] of recipe.in) {
      const rest = use(sub, count * batches);
      if (rest) make(sub, rest, seen);
    }
    seen.delete(id);
    if (batches * recipe.out > qty) add(pool, id, batches * recipe.out - qty);
  };
  for (const row of direct) if (row.short) make(row.id, row.short, new Set());

  // Tributes are bought with any one of the map currencies, at a price per weapon.
  const cost = new Map(Object.values(data.weapons).map((w) => [w.tributeId, w.tributeCost]));
  const mapNeed = [...gather].reduce((n, [id, qty]) => n + qty * (cost.get(id) ?? 0), 0);
  const balances = data.mapCurrencies.map((id) => [data.currencyNames[id], wallet.get(id) ?? 0]);

  return {
    direct,
    gather: [...gather].map(([key, qty]) => (typeof key === "string" ? { anyOf: key.slice(4).split(",").map(Number), qty } : { id: key, qty })),
    money: [...needs.money].map(([id, need]) => ({ id, need, have: wallet.get(id) ?? 0 })),
    mapCurrency: { need: mapNeed, have: balances.reduce((n, [, v]) => n + v, 0), balances },
  };
}

// ── Showing it ───────────────────────────────────────────────────────────────

const amount = (data, id, n) => {
  if (id !== COIN) return n.toLocaleString();
  const gold = Math.floor(n / 10000);
  const silver = Math.floor((n % 10000) / 100);
  const copper = n % 100;
  const parts = [gold && `${gold.toLocaleString()}g`, silver && `${silver}s`, copper && `${copper}c`].filter(Boolean);
  return parts.join(" ") || "0";
};

function table(heads, rows) {
  const tr = (cells, tag) => el("tr", {}, ...cells.map((c) => el(tag, {}, c)));
  return el("div", { className: "g-table-wrap" }, el("table", { className: "g-table g-compact leg-supply" }, el("thead", {}, tr(heads, "th")), el("tbody", {}, ...rows.map((r) => tr(r, "td")))));
}

const status = (short, text) => el("span", { className: short ? "leg-short" : "leg-ok", textContent: short ? text : "✓" });

export function suppliesResult(data, result, unchecked) {
  const { direct, gather, money, mapCurrency } = result;
  const name = (id) => data.items[id] ?? `Item ${id}`;
  const nodes = [];

  const currencyRows = money.map((m) => [data.currencyNames[m.id], amount(data, m.id, m.need), amount(data, m.id, m.have), status(m.need > m.have, amount(data, m.id, m.need - m.have))]);
  if (mapCurrency.need) {
    currencyRows.push(["Map currency (for Tributes)", mapCurrency.need.toLocaleString(), mapCurrency.have.toLocaleString(), status(mapCurrency.need > mapCurrency.have, (mapCurrency.need - mapCurrency.have).toLocaleString())]);
  }
  if (currencyRows.length) nodes.push(el("h4", { textContent: "Gold and currencies" }), table(["Currency", "Need", "Have", "Short"], currencyRows));
  if (mapCurrency.need) nodes.push(el("p", { className: "g-fine", textContent: `Map currency you hold: ${mapCurrency.balances.map(([n, v]) => `${v.toLocaleString()} ${n}`).join(", ")}. Each is only spent at its own vendors.` }));

  const short = direct.filter((r) => r.short).sort((a, b) => b.short - a.short);
  nodes.push(el("h4", { textContent: "Items the crafts ask for" }));
  if (!direct.length) nodes.push(el("p", { textContent: "Nothing with a known item cost is left to craft." }));
  else if (!short.length) nodes.push(el("p", { className: "leg-ok", textContent: `You hold all ${direct.length} of them.` }));
  else nodes.push(table(["Item", "Need", "Have", "Short"], short.map((r) => [wikiLink(name(r.id)), r.need.toLocaleString(), r.have.toLocaleString(), status(true, r.short.toLocaleString())])));
  const covered = direct.filter((r) => !r.short);
  if (short.length && covered.length) {
    nodes.push(el("details", {}, el("summary", { textContent: `${covered.length} you already have enough of` }), el("p", { textContent: covered.map((r) => `${r.need.toLocaleString()} ${name(r.id)}`).join(", ") })));
  }

  if (gather.length) {
    nodes.push(
      el(
        "details",
        {},
        el("summary", {}, el("strong", { textContent: `Still to gather, buy or earn (${gather.length})` }), " — after crafting everything you can from what you hold"),
        table(
          ["Item", "Still need"],
          gather.sort((a, b) => b.qty - a.qty).map((r) => [r.anyOf ? `Any mix of: ${r.anyOf.map(name).join(", ")}` : wikiLink(name(r.id)), r.qty.toLocaleString()]),
        ),
      ),
    );
  }
  if (unchecked) {
    nodes.push(el("p", { className: "g-fine", textContent: `${unchecked} collection crafting step${unchecked === 1 ? " has a cost" : "s have costs"} this check couldn't work out, so budget a little extra.` }));
  }
  return nodes;
}

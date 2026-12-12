// The Generation 2 weapons without collections. Nothing to route: the only tie to a
// map is the vendors who sell Tributes (shards) for that map's currency.
import { el, wikiLink } from "./legendary-dom.js";

export const craftKey = (w, item) => `craft:${w.weapon}:${item}`;

/** The crafts still to make for a weapon, in order: not ticked and not found on the account. */
export function craftsLeft(w, ticks, found = new Set()) {
  const tiers = w.tiers.map((t) => ({ ...t, forge: false }));
  return [...tiers, { item: w.gift.item, ingredients: w.gift.ingredients, forge: true }].filter((c) => !ticks.has(craftKey(w, c.item)) && !found.has(c.item));
}

const shardsIn = (w, craft) => craft.ingredients.find((i) => i.name === w.shard)?.count ?? 0;
const add = (totals, name, count) => totals.set(name, (totals.get(name) ?? 0) + count);
const amounts = (totals) => [...totals].map(([name, count]) => `${count.toLocaleString()} ${name}`).join(", ");
// The farming is in the big stacks; one-off crafted parts are folded away.
const BULK = 100;

/** Maps with a Tribute vendor -> "Itzel Mastery Vendor (Airship Part)", for the route. */
export function vendorsByMap(data) {
  const maps = new Map();
  for (const v of data.vendors) for (const zone of v.zones) maps.set(zone, [...(maps.get(zone) ?? []), `${v.vendor} (${v.currency})`]);
  return maps;
}

/** The card listing totals, each weapon's crafts and where Tributes are sold. */
export function craftedCard(data, chosen, ticks, onTick, foundFor = () => new Set()) {
  const sheets = new Map();
  const materials = new Map();
  let shards = 0;
  let currency = 0;
  const blocks = chosen.map((w) => {
    const found = foundFor(w);
    const left = craftsLeft(w, ticks, found);
    for (const craft of left) {
      const need = shardsIn(w, craft);
      shards += need;
      currency += need * w.tributeCost;
      for (const i of w.shardRecipe) if (i.name !== w.tribute) add(materials, i.name, i.count * need);
      for (const i of craft.ingredients) if (i.name !== w.shard) add(materials, i.name, i.count);
      for (const [, n, unit] of (craft.sheetCost ?? "").matchAll(/([\d,]+) ([^+]+)/g)) add(sheets, unit.trim(), Number(n.replace(/,/g, "")));
    }

    const rows = [...w.tiers, { item: w.gift.item, ingredients: w.gift.ingredients }].map((craft) => {
      const key = craftKey(w, craft.item);
      const onAccount = found.has(craft.item);
      const row = el("li", { className: ticks.has(key) || onAccount ? "leg-done" : "" });
      const box = el("input", { type: "checkbox", checked: ticks.has(key) || onAccount, disabled: onAccount, title: onAccount ? "Found on your account" : "Mark as made" });
      box.setAttribute("aria-label", `Mark as made: ${craft.item}`);
      box.onchange = () => onTick(key, box.checked);
      const how = craft.sheetCost
        ? `buy its recipe from Hobbs (${craft.sheetCost}), then craft (${craft.disciplines.join(" or ")} ${craft.rating})`
        : "Mystic Forge";
      row.append(box, " ", el("strong", {}, wikiLink(craft.item)), ` — ${how}: ${craft.ingredients.map((i) => `${i.count} ${i.name}`).join(", ")}`);
      return row;
    });
    const per = `Each ${w.shard} is crafted from ${w.shardRecipe.map((i) => `${i.count} ${i.name}`).join(", ")}; a ${w.tribute} costs ${w.tributeCost} currency.`;
    return el(
      "details",
      { className: "leg-craft", open: chosen.length === 1 },
      el("summary", {}, el("strong", { textContent: w.weapon }), ` — ${left.length ? `${left.length} of ${w.tiers.length + 1} crafts left` : "all made"}`),
      el("ul", { className: "leg-before" }, ...rows),
      el("p", { className: "g-fine", textContent: per }),
    );
  });

  const currencies = [...new Set(data.vendors.map((v) => v.currency))];
  const byCurrency = currencies.map((c) =>
    el("li", {}, el("strong", { textContent: c }), ` — ${data.vendors.filter((v) => v.currency === c).map((v) => (v.zones.length ? `${v.vendor} (${v.zones.join(", ")})` : v.vendor)).join("; ")}`),
  );

  return el(
    "section",
    { className: "g-section leg-trip" },
    el("h3", { textContent: "Crafted weapons: what to make and buy" }),
    el("p", {
      textContent:
        "These Generation 2 precursors have no collections or events. Each is three crafts in a row (a recipe can only be bought once you own the item before it), then the gift. Buy Tributes from any vendor below and craft them into shards.",
    }),
    shards
      ? el(
          "ul",
          { className: "leg-before" },
          el("li", {}, el("strong", { textContent: "Tributes" }), ` — ${shards.toLocaleString()}, costing ${currency.toLocaleString()} map currency (${currencies.join(", ")}; you can mix them)`),
          sheets.size ? el("li", {}, el("strong", { textContent: "Recipe sheets" }), ` — ${amounts(sheets)}`) : null,
          el("li", {}, el("strong", { textContent: "Bulk materials" }), ` — ${amounts([...materials].filter(([, n]) => n >= BULK))}`),
          el(
            "li",
            {},
            el("details", {}, el("summary", {}, el("strong", { textContent: "Parts and smaller amounts" })), amounts([...materials].filter(([, n]) => n < BULK))),
          ),
        )
      : null,
    ...blocks,
    el("details", { className: "leg-craft" }, el("summary", {}, el("strong", { textContent: "Where to buy Tributes" })), el("ul", { className: "leg-before" }, ...byCurrency)),
  );
}

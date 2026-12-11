// Builds web/guides-data.js: one guide per festival.
//  - festivals with a hand-written module in src/guides/ use that HTML;
//  - every other festival gets an auto-generated overview (set table from data/festivals.json)
//    plus a "detailed strategy coming" note.
// Trading Post item ids for "buy the whole set" totals are resolved from the wiki once and
// cached in data/guide-item-ids.json.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FESTIVALS = JSON.parse(fs.readFileSync(path.join(root, "data/festivals.json"), "utf8")).festivals;
const CACHE_FILE = path.join(root, "data/guide-item-ids.json");
const UA = "gw2-wardrobe-expansions/0.1 (local, non-commercial data mapping)";

const WEAPONS = ["Axe", "Dagger", "Focus", "Greatsword", "Hammer", "Longbow", "Mace", "Pistol", "Rifle", "Scepter", "Shield", "Short Bow", "Staff", "Sword", "Torch", "Warhorn"];

// Groups of tradable items whose prices are summed on the page (data-price-sum="<name>").
const PRICE_GROUPS = {
  snowdrift: [...WEAPONS.map((t) => `Snowdrift ${t}`), "Snowdrift Spear"],
  candycane: WEAPONS.map((t) => `Giver's Candy Cane ${t}`),
  wintergreen: WEAPONS.map((t) => `Giver's Wintergreen ${t}`), // the Custom Candy Cane Hammer is chest-only
};

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function wikiQuery(params) {
  const u = new URL("https://wiki.guildwars2.com/api.php");
  for (const [k, v] of Object.entries({ ...params, format: "json" })) u.searchParams.set(k, v);
  const res = await fetch(u, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`wiki ${res.status}`);
  return res.json();
}

async function resolveIds(titles, cache) {
  const todo = titles.filter((t) => cache[t] === undefined);
  for (let i = 0; i < todo.length; i += 15) {
    const batch = todo.slice(i, i + 15);
    const j = await wikiQuery({ action: "query", titles: batch.join("|"), prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1" });
    // map requested title -> final page title through normalisation/redirects
    const hop = new Map(batch.map((t) => [t, t]));
    for (const n of j.query.normalized ?? []) for (const [k, v] of hop) if (v === n.from) hop.set(k, n.to);
    for (const r of j.query.redirects ?? []) for (const [k, v] of hop) if (v === r.from) hop.set(k, r.to);
    const byTitle = new Map(Object.values(j.query.pages).map((p) => [p.title, p]));
    for (const t of batch) {
      const page = byTitle.get(hop.get(t));
      const m = (page?.revisions?.[0]?.slots?.main?.["*"] ?? "").match(/\|\s*id\s*=\s*(\d+)/);
      cache[t] = m ? Number(m[1]) : null;
    }
  }
}

function setTable(f) {
  const bySet = new Map();
  for (const s of f.skins) {
    const key = s.set ?? "Individual items";
    if (!bySet.has(key)) bySet.set(key, []);
    bySet.get(key).push(s);
  }
  const rows = [];
  for (const [set, skins] of [...bySet].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))) {
    const acq = new Set(skins.flatMap((s) => s.acq ?? []));
    const v = skins.find((s) => s.vendor)?.vendor;
    const how = [];
    if (v) how.push(`${esc(v.name)}${v.cost ? `: ${esc(v.cost)}` : ""}`);
    if (acq.has("achievement") || acq.has("achievement-reward") || acq.has("achievement-past")) how.push("Achievement reward");
    if (acq.has("black-lion")) how.push("Black Lion Trading Co.");
    if (acq.has("trick-or-treat")) how.push("Trick-or-Treat bag");
    if (acq.has("chest")) how.push("Festival chest");
    if (acq.has("prize-bag")) how.push("Festival prize bag");
    if (acq.has("mystic-forge")) how.push("Mystic Forge");
    if (acq.has("drop")) how.push("Drop");
    if (acq.has("collection")) how.push("Collection reward");
    const past = acq.has("vendor-past") || acq.has("achievement-past");
    rows.push(`<tr><td>${esc(set)}</td><td>${skins.length}</td><td>${how.join("; ") || "See the item's wiki page"}${past ? ' <span class="g-chip warn">includes past-year items</span>' : ""}</td></tr>`);
  }
  return `<div class="g-table-wrap"><table class="g-table"><thead><tr><th>Set</th><th>Skins</th><th>How to get it</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

function autoHtml(f) {
  const ach = f.skins.filter((s) => (s.acq ?? []).some((a) => a.startsWith("achievement"))).length;
  const vendor = f.skins.filter((s) => (s.acq ?? []).some((a) => a.startsWith("vendor"))).length;
  const bl = f.skins.filter((s) => (s.acq ?? []).includes("black-lion")).length;
  const perm = f.permanent ? "This content is available all year round." : "";
  return `
<div class="g-callout"><strong>Detailed strategy for ${esc(f.label)} is coming.</strong> The overview below is generated from the same data as the Browse tab; the time-gate and buy-or-farm notes will be added when this festival's guide is written. ${perm}</div>
<section class="g-section">
  <h2>At a glance</h2>
  <ul>
    <li><strong>${f.skins.length}</strong> skins${f.minis?.length ? `, <strong>${f.minis.length}</strong> minis` : ""}${f.novelties?.length ? `, <strong>${f.novelties.length}</strong> novelties` : ""}.</li>
    <li>${vendor} skins are sold by festival vendors, ${ach} come from achievements, ${bl} are Black Lion unlocks.</li>
  </ul>
</section>
<section class="g-section">
  <h2>Sets and how to get them</h2>
  ${setTable(f)}
  <p class="g-fine">See the ${esc(f.label)} tab under Browse for every skin, its vendor, cost and acquisition tag.</p>
</section>`;
}

async function main() {
  const cache = fs.existsSync(CACHE_FILE) ? JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")) : {};
  const allTitles = Object.values(PRICE_GROUPS).flat();
  await resolveIds(allTitles, cache);
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 1));

  const priceGroups = {};
  for (const [name, titles] of Object.entries(PRICE_GROUPS)) {
    priceGroups[name] = titles.map((t) => cache[t]).filter(Boolean);
    const missing = titles.filter((t) => !cache[t]);
    if (missing.length) console.warn(`  ! ${name}: no item id for ${missing.join(", ")}`);
  }

  const guides = [];
  for (const f of FESTIVALS) {
    const modPath = path.join(root, "src/guides", `${f.key}.mjs`);
    if (fs.existsSync(modPath)) {
      const mod = (await import(pathToFileUrl(modPath))).default;
      guides.push({ key: f.key, label: f.label, emoji: f.emoji, detailed: true, live: mod.live ?? null, html: mod.html });
    } else {
      guides.push({ key: f.key, label: f.label, emoji: f.emoji, detailed: false, live: null, html: autoHtml(f) });
    }
  }

  const out = `// generated by src/buildGuides.mjs - do not edit\nwindow.GW2_GUIDES = ${JSON.stringify({ generatedAt: new Date().toISOString(), priceGroups, guides })};\n`;
  fs.writeFileSync(path.join(root, "web/guides-data.js"), out);
  console.log(`Wrote web/guides-data.js (${guides.length} guides, ${guides.filter((g) => g.detailed).length} hand-written)`);
}

function pathToFileUrl(p) {
  return new URL("file:///" + p.replace(/\\/g, "/")).href;
}

main();

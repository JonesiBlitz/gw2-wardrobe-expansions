// The Legendaries view: pick weapons, load what is already done, get a route.
import { byAction, ROMAN } from "./legendary-core.js";
import { craftedCard, craftsLeft, vendorsByMap } from "./legendary-crafted.js";
import { el, wikiLink } from "./legendary-dom.js";
import { loadAccount, madeOnAccount, suppliesResult, tally } from "./legendary-supplies.js";

const API = "https://api.guildwars2.com/v2";
const KEY_STORAGE = "gw2-wardrobe-api-key"; // shared with the Browse view
const WEAPONS_STORAGE = "gw2-legendary-weapons";
const TICKS_STORAGE = "gw2-legendary-done";
const PROGRESS_STORAGE = "gw2-legendary-progress";
const SUPPLIES_STORAGE = "gw2-legendary-supplies";
const TRIPS_PER_PAGE = 15;

const view = document.getElementById("legendaryView");

let data = null; // legendary-data.js, loaded the first time the view opens
let crafted = null; // crafted-data.js: the weapons without collections
let supplies = null; // supplies-data.js: what each craft is made of
let notes = null; // notes-data.js: the wiki's note and directions for each step
let stock = read(SUPPLIES_STORAGE, null); // what the account held when last checked
let selected = new Set(read(WEAPONS_STORAGE, []));
let ticks = new Set(read(TICKS_STORAGE, [])); // "achievementId:bit" ticked by hand
let progress = read(PROGRESS_STORAGE, null); // { at, entries } from the API
let result = null;
let shown = TRIPS_PER_PAGE;
let worker = null;
let request = 0;
let parts = {}; // containers inside the view

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (e) {
    return fallback;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

const button = (text, onclick, className = "btn") => el("button", { type: "button", className, textContent: text, onclick });
const stageName = (x) => `${x.weapon} ${ROMAN[x.part]}`;

// ── What is left to do ───────────────────────────────────────────────────────

const account = () => new Map((progress?.entries ?? []).map((a) => [a.id, a]));

function stepsLeft(collection, byId) {
  const mine = byId.get(collection.achievementId);
  if (mine?.done) return [];
  const done = new Set(mine?.bits ?? []);
  const had = (bit) => done.has(bit) || ticks.has(`${collection.achievementId}:${bit}`);
  // An extra stop (`for`) fetches something for other steps: no need once they are all done.
  return collection.steps.filter((s) => !had(s.bit) && !s.for?.every(had));
}

const weaponLeft = (w, byId) => w.collections.reduce((n, c) => n + stepsLeft(c, byId).filter((s) => !s.for).length, 0);

/** The planner's input: chosen weapons with finished steps removed. */
function remaining() {
  const byId = account();
  const started = [];
  const weapons = [];
  for (const w of data.weapons) {
    if (!selected.has(w.weapon)) continue;
    const collections = w.collections.map((c) => {
      const steps = stepsLeft(c, byId);
      if (steps.length < c.steps.length || byId.get(c.achievementId)?.unlocked) started.push(c.achievementId);
      return { ...c, steps: steps.map((s) => ({ ...s })) };
    });
    if (collections.some((c) => c.steps.length)) weapons.push({ weapon: w.weapon, collections });
  }
  return { weapons, started };
}

// ── Crafted weapons ──────────────────────────────────────────────────────────

const chosenCrafted = () => crafted.weapons.filter((w) => selected.has(w.weapon));
const foundFor = (w) => madeOnAccount(supplies, w, stock);
const craftsToDo = (w) => craftsLeft(w, ticks, foundFor(w));

function renderCrafted() {
  const chosen = chosenCrafted();
  if (!chosen.length) return parts.crafted.replaceChildren();
  const open = [...parts.crafted.querySelectorAll("details")].map((d) => d.open);
  const onTick = (key, made) => {
    made ? ticks.add(key) : ticks.delete(key);
    write(TICKS_STORAGE, [...ticks]);
    renderCrafted();
    renderWeapons();
    renderProgress();
    renderSupplies();
  };
  const card = craftedCard(crafted, chosen, ticks, onTick, foundFor);
  // Keep whatever was unfolded before this redraw unfolded.
  card.querySelectorAll("details").forEach((d, i) => open.length && (d.open = open[i] ?? d.open));
  parts.crafted.replaceChildren(card);
}

// ── Supplies ─────────────────────────────────────────────────────────────────

/** Everything the chosen weapons still have to craft, pooled so stock is counted once. */
function plannedNeeds() {
  const items = new Map();
  const money = new Map();
  const add = (map, pairs) => pairs.forEach(([key, n]) => map.set(key, (map.get(key) ?? 0) + n));
  let unchecked = 0;

  const byId = account();
  for (const w of data.weapons.filter((w) => selected.has(w.weapon))) {
    for (const c of w.collections) {
      for (const s of stepsLeft(c, byId).filter((s) => !s.target)) {
        const cost = supplies.steps[`${c.achievementId}:${s.bit}`];
        if (!cost) unchecked++;
        else {
          add(items, cost.items);
          add(money, cost.money);
        }
      }
    }
  }

  const learned = new Set(stock?.recipes);
  for (const w of chosenCrafted()) {
    const info = supplies.weapons[w.weapon];
    for (const craft of craftsToDo(w)) {
      if (craft.forge) add(items, info.gift);
      else {
        const tier = info.tiers.find((t) => t.item === craft.item);
        add(items, tier.items);
        if (!learned.has(tier.recipeId)) add(money, tier.money); // the recipe sheet is still to buy
      }
    }
  }
  return { items, money, unchecked };
}

function renderSupplies(message) {
  const nodes = [
    el(
      "div",
      { className: "leg-actions" },
      button(stock ? "Check again" : "Check my supplies", loadSupplies, "btn btn-primary"),
      stock
        ? button("Forget supplies", () => {
            stock = null;
            write(SUPPLIES_STORAGE, null);
            renderAll();
          })
        : null,
    ),
  ];
  const lacking = stock?.lacking.length ? ` Your key lacks ${stock.lacking.join(", ")}, so those weren't counted.` : "";
  const loaded = stock
    ? `Checked ${new Date(stock.at).toLocaleString()}. The API can lag a few minutes behind the game, and guild storage isn't included.${lacking}`
    : "Compares your wallet, material storage, bank and bags with what the chosen weapons still have to craft. Needs wallet, inventories, characters and unlocks on your API key.";
  nodes.push(el("p", { className: "g-fine", textContent: message ?? loaded }));

  if (stock) {
    if (!selected.size) nodes.push(el("p", { textContent: "Pick one or more weapons above." }));
    else {
      const needs = plannedNeeds();
      nodes.push(...suppliesResult(supplies, tally(supplies, needs, stock), needs.unchecked));
    }
  }
  // Keep whatever was unfolded before this redraw unfolded.
  const open = [...parts.supplies.querySelectorAll("details")].map((d) => d.open);
  parts.supplies.replaceChildren(...nodes);
  parts.supplies.querySelectorAll("details").forEach((d, i) => (d.open = open[i] ?? false));
}

function apiKey() {
  try {
    return localStorage.getItem(KEY_STORAGE) || "";
  } catch (e) {
    return "";
  }
}

async function loadSupplies() {
  const key = apiKey();
  if (!key) {
    document.getElementById("settingsBtn").click();
    renderSupplies("Save an API key with wallet, inventories, characters and unlocks in Settings, then press this again.");
    return;
  }
  renderSupplies("Reading your wallet and inventory… this takes a moment with many characters.");
  try {
    stock = await loadAccount(key, supplies);
    write(SUPPLIES_STORAGE, stock);
    renderAll();
  } catch (err) {
    renderSupplies(err instanceof TypeError ? "Couldn't reach the Guild Wars 2 API. Try again in a moment." : err.message);
  }
}

// ── Route ────────────────────────────────────────────────────────────────────

function rebuild() {
  worker?.terminate();
  worker = null;
  result = null;
  shown = TRIPS_PER_PAGE;
  parts.stale.style.display = "none";
  renderCrafted();
  renderSupplies();

  const input = remaining();
  if (!input.weapons.length) {
    // Only crafted weapons picked: their card is the whole answer.
    if (chosenCrafted().length && !data.weapons.some((w) => selected.has(w.weapon))) return parts.route.replaceChildren();
    parts.route.replaceChildren(
      el("div", { className: "g-callout", textContent: selected.size ? "Nothing left to do for the weapons you picked." : "Pick one or more weapons above to get a route." }),
    );
    return;
  }
  parts.route.replaceChildren(el("div", { className: "g-callout", textContent: "Working out your route… with many weapons this can take several seconds." }));

  const id = ++request;
  worker = new Worker(new URL("./legendary-worker.js", import.meta.url), { type: "module" });
  worker.onmessage = ({ data: reply }) => {
    if (reply.id !== id) return;
    if (reply.error) return fail(reply.error);
    result = reply.result;
    renderRoute();
  };
  worker.onerror = (e) => fail(e.message);
  worker.postMessage({ id, places: data.places, ...input });
}

const fail = (message) => parts.route.replaceChildren(el("div", { className: "g-callout", textContent: `Couldn't build the route: ${message || "the planner failed to load."}` }));

/** A checkbox that marks steps done; the route is only rebuilt when asked. */
function tickBox(keys, label, row) {
  const box = el("input", { type: "checkbox", checked: keys.every((k) => ticks.has(k)), title: "Mark as done" });
  box.setAttribute("aria-label", `Mark as done: ${label}`);
  row.classList.toggle("leg-done", box.checked);
  box.onchange = () => {
    for (const k of keys) box.checked ? ticks.add(k) : ticks.delete(k);
    write(TICKS_STORAGE, [...ticks]);
    row.classList.toggle("leg-done", box.checked);
    parts.stale.style.display = "";
    renderWeapons();
    renderProgress();
    renderSupplies();
  };
  return box;
}

/** Text with each chat code in it turned into a click-to-copy chip. */
const withCodes = (text) => text.split(/(\[&[A-Za-z0-9+/]+=*\])/).map((part, i) => (i % 2 ? copyCode(part, "this place") : part));

/** The full wiki note and directions for some steps; identical ones are listed once. */
function stepNotes(steps) {
  const groups = new Map();
  for (const s of steps) {
    const found = notes[s.key];
    const id = found ? JSON.stringify([found.note, found.tip, found.how]) : s.key;
    if (!groups.has(id)) groups.set(id, { found, names: new Map() });
    groups.get(id).names.set(s.name, found?.page);
  }
  return [...groups.values()].map(({ found, names }) =>
    el(
      "div",
      { className: "leg-note" },
      el("div", { className: "leg-note-name" }, ...[...names].flatMap(([name, page], i) => [i ? " · " : null, page ? wikiLink(page, name) : name])),
      found?.note ? el("p", {}, ...withCodes(found.note)) : null,
      found?.tip ? el("p", { className: "leg-tip" }, el("strong", { textContent: "Tip: " }), ...withCodes(found.tip)) : null,
      ...(found?.how ?? []).map((line) => el("p", { className: "leg-how" }, ...withCodes(line))),
    ),
  );
}

function prepLine(lead, listing) {
  const row = el("li");
  const actions = byAction(listing.steps).map(([verb, names]) => `${verb}: ${names}`).join(" · ");
  row.append(tickBox(listing.steps.map((s) => s.key), `${lead} ${stageName(listing)}`, row), " ", el("strong", { textContent: `${lead} ${stageName(listing)}` }), ` — ${actions}`);
  row.append(el("details", { className: "leg-more" }, el("summary", { textContent: "Full notes" }), ...stepNotes(listing.steps)));
  return row;
}

/** Clipboard access is refused in some embedded browsers, so fall back to the old copy command. */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const box = el("textarea", { value: text, readOnly: true });
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    const copied = document.execCommand("copy");
    box.remove();
    if (!copied) throw new Error("copy refused");
  }
}

/** A waypoint's chat code; click to copy, then paste into game chat and click the link. */
function copyCode(code, name) {
  const chip = button(code, () => {
    const say = (text) => {
      chip.textContent = text;
      setTimeout(() => (chip.textContent = code), 1500);
    };
    copyText(code).then(() => say("Copied"), () => say("Select and copy"));
  }, "leg-code");
  chip.title = `Copy the chat code for ${name}`;
  chip.setAttribute("aria-label", chip.title);
  return chip;
}

function stopRow(stop) {
  const row = el("tr");
  const bring = stop.bring.map((b) => (b.how ? `${b.name} (${b.how})` : b.name)).join(", ");
  row.append(
    el("td", {}, tickBox(stop.steps.map((s) => s.key), stop.target, row)),
    el("td", { className: "leg-way" }, stop.waypoint ?? "—", stop.code ? copyCode(stop.code, stop.waypoint) : null),
    el("td", { className: "leg-do" }, wikiLink(stop.target), stop.returnVisit ? " (return visit)" : null, ...stepNotes(stop.steps)),
    el("td", { className: bring ? "leg-bring" : "leg-bring leg-empty", textContent: bring || "—" }),
    el("td", { className: "leg-ticks", textContent: stop.serves.map(stageName).join(", ") }),
  );
  return row;
}

function tripCard(trip, index) {
  const card = el("section", { className: "g-section leg-trip" }, el("h3", { textContent: `Trip ${index + 1} · ${trip.area}` }));
  if (trip.finish.length || trip.unlock.length || trip.make.length) {
    const list = el("ul", { className: "leg-before" });
    list.append(...trip.finish.map((l) => prepLine("Finish", l)));
    if (trip.unlock.length) list.append(el("li", {}, el("strong", { textContent: "Unlock" }), ` — ${trip.unlock.map(stageName).join(", ")}`));
    list.append(...trip.make.map((l) => prepLine("Make for", l)));
    card.append(el("h4", { textContent: "Before you go" }), list);
  }
  const sellers = chosenCrafted().some((w) => craftsToDo(w).length) && vendorsByMap(crafted).get(trip.area);
  if (sellers) card.append(el("p", { className: "g-fine", textContent: `Tributes for your crafted weapons are also sold on this map: ${sellers.join(", ")}.` }));
  const head = el("tr", {}, ...["Done", "Waypoint", "Do", "Bring", "Ticks off"].map((t) => el("th", { textContent: t })));
  card.append(el("div", { className: "g-table-wrap" }, el("table", { className: "g-table leg-stops" }, el("thead", {}, head), el("tbody", {}, ...trip.stops.map(stopRow)))));
  return card;
}

function renderRoute() {
  const { summary, trips, atTheEnd } = result;
  const n = (value, word) => `${value.toLocaleString()} ${word}${value === 1 ? "" : "s"}`;
  const alone = summary.weapons > 1 && summary.tripsSeparately > summary.tripsAligned;
  parts.route.replaceChildren(
    el(
      "div",
      { className: "g-callout" },
      el("strong", { textContent: `${n(summary.tripsAligned, "map trip")}, ${n(summary.visitsAligned, "stop")}` }),
      alone ? ` — doing each weapon on its own would take ${n(summary.tripsSeparately, "trip")} and ${n(summary.visitsSeparately, "stop")}.` : ".",
    ),
    ...trips.slice(0, shown).map(tripCard),
  );
  if (shown < trips.length) {
    parts.route.append(
      button(`Show more trips (${trips.length - shown} left)`, () => {
        shown += TRIPS_PER_PAGE * 2;
        renderRoute();
      }),
    );
  } else if (atTheEnd.length) {
    parts.route.append(el("section", { className: "g-section leg-trip" }, el("h3", { textContent: "Finish up" }), el("ul", { className: "leg-before" }, ...atTheEnd.map((l) => prepLine("Finish", l)))));
  }
}

// ── Weapons and progress ─────────────────────────────────────────────────────

function choose(names) {
  selected = new Set(names);
  write(WEAPONS_STORAGE, [...selected]);
  renderWeapons();
  rebuild();
}

function weaponPill(name, left, title) {
  const on = selected.has(name);
  const pill = button("", () => choose(on ? [...selected].filter((x) => x !== name) : [...selected, name]), "tab" + (on ? " active" : ""));
  pill.setAttribute("aria-pressed", String(on));
  pill.title = title;
  pill.append(name, el("span", { className: "count", textContent: left || "✓" }));
  return pill;
}

function renderWeapons() {
  const byId = account();
  const rows = [1, 2].map((gen) => {
    const group = data.weapons.filter((w) => w.gen === gen);
    const pills = group.map((w) => {
      const left = weaponLeft(w, byId);
      return weaponPill(w.weapon, left, `${left} collection steps left`);
    });
    return el("div", { className: "tabs leg-weapons" }, el("span", { className: "tabs-label", textContent: `Generation ${gen}` }), ...pills);
  });
  const craftedPills = crafted.weapons.map((w) => {
    const left = craftsToDo(w).length;
    return weaponPill(w.weapon, left, `${left} crafts left`);
  });
  rows.push(el("div", { className: "tabs leg-weapons" }, el("span", { className: "tabs-label", textContent: "Gen 2, crafted" }), ...craftedPills));
  const everything = [...data.weapons, ...crafted.weapons].map((w) => w.weapon);
  parts.weapons.replaceChildren(...rows, el("div", { className: "leg-actions" }, button("Select all", () => choose(everything)), button("Clear", () => choose([]))));
}

function renderProgress(message) {
  const loaded = progress ? `Progress loaded ${new Date(progress.at).toLocaleString()}.` : "No progress loaded: every step counts as still to do.";
  parts.progress.replaceChildren(
    el(
      "div",
      { className: "leg-actions" },
      button(progress ? "Refresh my progress" : "Load my progress", loadProgress, "btn btn-primary"),
      progress
        ? button("Forget progress", () => {
            progress = null;
            write(PROGRESS_STORAGE, null);
            renderAll();
          })
        : null,
      ticks.size
        ? button(`Clear my ticks (${ticks.size})`, () => {
            ticks = new Set();
            write(TICKS_STORAGE, null);
            renderAll();
          })
        : null,
    ),
    el("p", { className: "g-fine", textContent: message ?? loaded }),
  );
}

async function loadProgress() {
  const key = apiKey();
  if (!key) {
    document.getElementById("settingsBtn").click();
    renderProgress("Save an API key with the unlocks and progression permissions in Settings, then press Load again.");
    return;
  }
  renderProgress("Loading your progress…");
  try {
    const res = await fetch(`${API}/account/achievements?access_token=${encodeURIComponent(key)}`);
    if (!res.ok) {
      const text = (await res.json().catch(() => ({}))).text ?? "";
      throw new Error(
        /scope|progression/i.test(text)
          ? "Your API key doesn't have the progression permission. Make a new key with unlocks and progression, and save it in Settings."
          : `The API refused the request (${text || res.status}). Check your key in Settings.`,
      );
    }
    const wanted = new Set(data.weapons.flatMap((w) => w.collections.map((c) => c.achievementId)));
    const entries = (await res.json()).filter((a) => wanted.has(a.id)).map(({ id, done, bits, unlocked }) => ({ id, done, bits, unlocked }));
    progress = { at: Date.now(), entries };
    write(PROGRESS_STORAGE, progress);
    renderAll();
  } catch (err) {
    renderProgress(err instanceof TypeError ? "Couldn't reach the Guild Wars 2 API. Try again in a moment." : err.message);
  }
}

function renderAll() {
  renderWeapons();
  renderProgress();
  rebuild();
}

// ── Set up ───────────────────────────────────────────────────────────────────

async function open() {
  if (data) return;
  view.replaceChildren(el("div", { className: "g-callout", textContent: "Loading collection data…" }));
  try {
    const files = [import("./legendary-data.js"), import("./crafted-data.js"), import("./supplies-data.js"), import("./notes-data.js")];
    [data, crafted, supplies, notes] = (await Promise.all(files)).map((m) => m.default);
  } catch (e) {
    view.replaceChildren(el("div", { className: "g-callout", textContent: "Couldn't load the collection data. Reload the page to try again." }));
    return;
  }
  parts = {
    weapons: el("div"),
    progress: el("div"),
    stale: el("div", { className: "leg-stale" }, "Steps ticked. ", button("Rebuild route", rebuild, "btn btn-primary")),
    supplies: el("div"),
    crafted: el("div"),
    route: el("div"),
  };
  view.replaceChildren(
    el(
      "div",
      { className: "g-content leg-content" },
      el("h2", { className: "g-title", textContent: "Legendary precursor route" }),
      el("p", {
        textContent:
          "Lines up the precursor collections so one boss or event counts for as many weapons as possible, and each trip to a map does everything it can there. The Generation 2 weapons without collections get a crafting and shopping list instead.",
      }),
      el("section", { className: "g-section" }, el("h3", { textContent: "1. Pick your weapons" }), parts.weapons),
      el("section", { className: "g-section" }, el("h3", { textContent: "2. Your progress (optional)" }), parts.progress),
      el("section", { className: "g-section" }, el("h3", { textContent: "3. Do you have the supplies? (optional)" }), parts.supplies),
      el("p", {
        className: "g-fine",
        textContent:
          "Steps, notes and order come from the GW2 Wiki (GFDL). Boss timers and daily limits aren't considered, and a few ordering rules may be missing, so check a stop's wiki page if it looks out of order. You also need the Legendary Crafting mastery for each collection, unlocked from Grandmaster Craftsman Hobbs in Lion's Arch.",
      }),
      parts.crafted,
      parts.route,
      parts.stale,
    ),
  );
  parts.stale.style.display = "none";
  renderAll();
}

// Removing the key in Settings also drops the progress read with it.
document.getElementById("apiKeyClear")?.addEventListener("click", () => {
  progress = null;
  stock = null;
  write(PROGRESS_STORAGE, null);
  write(SUPPLIES_STORAGE, null);
  if (data) renderAll();
});

document.addEventListener("gw2:view", (e) => e.detail === "legendary" && open());
if (view.style.display !== "none") open();

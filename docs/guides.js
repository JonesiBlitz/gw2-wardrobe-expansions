(function () {
  "use strict";

  const G = window.GW2_GUIDES;
  const DATA = window.GW2_WARDROBE_DATA;
  const API = "https://api.guildwars2.com/v2";
  const SNOW_DIAMOND = 86627;
  const SNOWFLAKE = 86601;
  const JORBREAKER = 43320;
  const CANDY_CORN_COB = 47909;

  const els = {
    browseView: document.getElementById("browseView"),
    guidesView: document.getElementById("guidesView"),
    legendaryView: document.getElementById("legendaryView"),
    switchBar: document.getElementById("viewSwitch"),
    tabs: document.getElementById("guideTabs"),
    body: document.getElementById("guideBody"),
  };
  if (!G || !els.guidesView) return;

  const state = { view: "browse", guide: G.guides[0].key };
  let prices = null; // Map<id, {buy, sell, buyQty, sellQty}> once loaded, null on failure/while loading

  // ── formatting ───────────────────────────────────────────────────────
  function gold(copper) {
    const neg = copper < 0;
    copper = Math.abs(Math.round(copper));
    const g = Math.floor(copper / 10000);
    const s = Math.floor((copper % 10000) / 100);
    const text = g ? `${g.toLocaleString()}g${s ? ` ${s}s` : ""}` : `${s}s`;
    return (neg ? "-" : "") + text;
  }
  const sellPrice = (id) => prices?.get(id)?.sell ?? 0;

  // ── URL: ?view=guides&guide=wintersday (kept alongside the Browse params) ──
  function writeUrl() {
    const p = new URLSearchParams(location.search);
    if (state.view === "browse") p.delete("view");
    else p.set("view", state.view);
    if (state.view === "guides") p.set("guide", state.guide);
    else p.delete("guide");
    const qs = p.toString();
    const next = location.pathname + (qs ? `?${qs}` : "") + location.hash;
    if (next === location.pathname + location.search + location.hash) return;
    try {
      history.replaceState(null, "", next);
    } catch (e) {}
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    if (["guides", "legendary"].includes(p.get("view"))) state.view = p.get("view");
    const g = p.get("guide");
    if (g && G.guides.some((x) => x.key === g)) state.guide = g;
  }

  // ── view switch ──────────────────────────────────────────────────────
  function applyView() {
    const guides = state.view === "guides";
    els.browseView.style.display = state.view === "browse" ? "" : "none";
    els.guidesView.style.display = guides ? "" : "none";
    els.legendaryView.style.display = state.view === "legendary" ? "" : "none";
    for (const b of els.switchBar.querySelectorAll(".view-btn")) b.classList.toggle("active", b.dataset.view === state.view);
    if (guides) renderGuide();
    writeUrl();
    // legendary.js builds its view the first time it is shown.
    document.dispatchEvent(new CustomEvent("gw2:view", { detail: state.view }));
  }

  function renderTabs() {
    els.tabs.innerHTML = "";
    const label = document.createElement("span");
    label.className = "tabs-label";
    label.textContent = "Festival guides";
    els.tabs.appendChild(label);
    for (const g of G.guides) {
      const btn = document.createElement("button");
      btn.className = "tab" + (g.key === state.guide ? " active" : "");
      const live = g.live && isLive(g.live) ? ' <span class="count g-live">live</span>' : "";
      btn.innerHTML = `${g.emoji ? g.emoji + " " : ""}${g.label}${live}`;
      btn.addEventListener("click", () => {
        state.guide = g.key;
        renderGuide();
        writeUrl();
      });
      els.tabs.appendChild(btn);
    }
  }

  function isLive(live) {
    const now = Date.now();
    return now >= Date.parse(live.startAt) && now < Date.parse(live.endAt);
  }

  function renderGuide() {
    renderTabs();
    const g = G.guides.find((x) => x.key === state.guide) ?? G.guides[0];
    const head = `<h2 class="g-title">${g.emoji ? g.emoji + " " : ""}${g.label} guide</h2>`;
    els.body.innerHTML = head + `<div class="g-content">${g.html}</div>`;
    fillStatic();
    fillPrices();
  }

  // ── placeholders that need no network ────────────────────────────────
  function fillStatic() {
    for (const el of els.body.querySelectorAll("[data-countdown]")) {
      const end = Date.parse(el.dataset.countdown);
      const tick = () => {
        const ms = end - Date.now();
        if (ms <= 0) {
          el.textContent = "This festival has ended.";
          return;
        }
        const d = Math.floor(ms / 86400000);
        const h = Math.floor((ms % 86400000) / 3600000);
        const m = Math.floor((ms % 3600000) / 60000);
        el.textContent = `Ends in ${d} days, ${h} hours, ${m} minutes`;
      };
      tick();
      const timer = setInterval(() => {
        if (!document.body.contains(el)) return clearInterval(timer);
        tick();
      }, 30000);
    }

    for (const el of els.body.querySelectorAll("[data-weekly-plan]")) el.innerHTML = weeklyPlan(el.dataset.weeklyPlan);

    for (const el of els.body.querySelectorAll("[data-guide-minis]")) el.innerHTML = miniList(state.guide);
  }

  // Weekly reset is Monday 07:30 UTC.
  function weeklyPlan(spec) {
    const [startIso, endIso] = spec.split("|");
    const start = Date.parse(startIso);
    const end = Date.parse(endIso);
    const d = new Date(start);
    d.setUTCHours(7, 30, 0, 0);
    while (d.getUTCDay() !== 1 || d.getTime() <= start) d.setUTCDate(d.getUTCDate() + (d.getUTCDay() === 1 && d.getTime() <= start ? 7 : 1));
    const bounds = [start];
    while (d.getTime() < end) {
      bounds.push(d.getTime());
      d.setUTCDate(d.getUTCDate() + 7);
    }
    bounds.push(end);
    const fmt = (t) => new Date(t).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    const now = Date.now();
    const rows = [];
    for (let i = 0; i < bounds.length - 1; i++) {
      const cur = now >= bounds[i] && now < bounds[i + 1];
      const past = now >= bounds[i + 1];
      const last = i === bounds.length - 2;
      rows.push(
        `<tr class="${cur ? "g-now" : past ? "g-past" : ""}"><td>Week ${i + 1}${cur ? ' <span class="g-chip good">now</span>' : ""}${last && bounds.length > 2 ? ' <span class="g-chip warn">last chance</span>' : ""}</td><td>${fmt(bounds[i])}</td><td>${fmt(bounds[i + 1])}</td></tr>`,
      );
    }
    return `<div class="g-table-wrap"><table class="g-table g-compact"><thead><tr><th>Window</th><th>Opens</th><th>Closes or resets</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  }

  function miniList(key) {
    const win = DATA.windows.find((w) => w.key === "festival-" + key) || DATA.windows.find((w) => w.key === key);
    if (!win) return "";
    const minis = win.skins.filter((s) => s.kind === "mini" || s.kind === "novelty");
    if (!minis.length) return "";
    const items = minis
      .map((m) => {
        const v = m.vendor;
        const how = v ? ` <span class="g-fine">${v.cost ? v.cost + ", " : ""}${v.name}</span>` : "";
        return `<li>${m.name}${how}</li>`;
      })
      .join("");
    return `<ul class="g-minis">${items}</ul>`;
  }

  // ── live Trading Post prices ─────────────────────────────────────────
  function collectIds() {
    const ids = new Set([SNOW_DIAMOND, SNOWFLAKE, JORBREAKER, CANDY_CORN_COB]);
    for (const el of els.body.querySelectorAll("[data-price]")) ids.add(Number(el.dataset.price));
    for (const el of els.body.querySelectorAll("[data-verdict]")) {
      const m = el.dataset.verdict.match(/price:(\d+)/);
      if (m) ids.add(Number(m[1]));
    }
    for (const el of els.body.querySelectorAll("[data-price-sum]")) for (const id of G.priceGroups[el.dataset.priceSum] ?? []) ids.add(id);
    return [...ids];
  }

  async function loadPrices(ids) {
    const map = new Map();
    for (let i = 0; i < ids.length; i += 150) {
      const chunk = ids.slice(i, i + 150);
      const res = await fetch(`${API}/commerce/prices?ids=${chunk.join(",")}`);
      if (!res.ok && res.status !== 206) continue;
      for (const p of await res.json()) map.set(p.id, { buy: p.buys.unit_price, buyQty: p.buys.quantity, sell: p.sells.unit_price, sellQty: p.sells.quantity });
    }
    return map;
  }

  function parseCost(spec) {
    let copper = 0;
    let missing = false;
    for (const part of spec.split(",")) {
      const [k, v] = part.split(":");
      const n = Number(v);
      if (k === "gold") copper += n * 10000;
      else if (k === "sd") (sellPrice(SNOW_DIAMOND) ? (copper += n * sellPrice(SNOW_DIAMOND)) : (missing = true));
      else if (k === "jorb") (sellPrice(JORBREAKER) ? (copper += n * sellPrice(JORBREAKER)) : (missing = true));
      else if (k === "cob") (sellPrice(CANDY_CORN_COB) ? (copper += n * sellPrice(CANDY_CORN_COB)) : (missing = true));
      else if (k === "flake") (sellPrice(SNOWFLAKE) ? (copper += n * sellPrice(SNOWFLAKE)) : (missing = true));
    }
    return missing ? null : copper;
  }

  function fillPrices() {
    const need = els.body.querySelector("[data-price],[data-cost],[data-price-sum],[data-verdict]");
    if (!need) return;
    const myGuide = state.guide;
    const apply = () => {
      if (state.guide !== myGuide) return;
      for (const el of els.body.querySelectorAll("[data-price]")) {
        const id = Number(el.dataset.price);
        const times = Number(el.dataset.times || 1);
        const p = prices?.get(id);
        if (!prices) el.textContent = "price unavailable";
        else if (!p || !p.sell) el.innerHTML = p?.buy ? `no sellers (buy orders ~${gold(p.buy)})` : "not on the Trading Post";
        else el.textContent = times > 1 ? `${gold(p.sell * times)} (${times} x ${gold(p.sell)})` : gold(p.sell);
      }
      for (const el of els.body.querySelectorAll("[data-cost]")) {
        const times = Number(el.dataset.times || 1);
        const c = prices ? parseCost(el.dataset.cost) : null;
        el.textContent = c == null ? "price unavailable" : times > 1 ? `${gold(c * times)} (${times} x ${gold(c)})` : gold(c);
      }
      for (const el of els.body.querySelectorAll("[data-price-sum]")) {
        const ids = G.priceGroups[el.dataset.priceSum] ?? [];
        if (!prices) {
          el.textContent = "price unavailable";
          continue;
        }
        const listed = ids.filter((id) => sellPrice(id) > 0);
        const total = listed.reduce((s, id) => s + sellPrice(id), 0);
        el.textContent = listed.length === ids.length ? `about ${gold(total)}` : `about ${gold(total)} for the ${listed.length} currently listed of ${ids.length}`;
      }
      for (const el of els.body.querySelectorAll("[data-verdict]")) {
        const m = el.dataset.verdict.match(/cost:([^|]+)\|price:(\d+)/);
        if (!m || !prices) continue;
        const vendor = parseCost(m[1]);
        const tp = sellPrice(Number(m[2]));
        if (!tp) el.textContent = "No sellers on the Trading Post right now: the vendor is the only way in.";
        else if (vendor == null) el.textContent = "";
        else if (tp < vendor) el.innerHTML = `Trading Post is <strong>${gold(vendor - tp)} cheaper</strong> and has no weekly limit.`;
        else el.innerHTML = `Vendor is <strong>${gold(tp - vendor)} cheaper</strong>, but limited to 1 per week. The Trading Post gets around the limit.`;
      }
    };
    const ids = collectIds();
    const known = prices ?? new Map();
    const missing = ids.filter((id) => !known.has(id));
    if (prices && !missing.length) return apply();
    const wait = els.body.querySelectorAll("[data-price],[data-cost],[data-price-sum]");
    for (const el of wait) el.textContent = "loading price…";
    loadPrices(missing)
      .then((m) => {
        prices = new Map([...known, ...m]);
        if (!prices.size) prices = null;
      })
      .catch(() => {
        if (!prices) prices = null;
      })
      .finally(apply);
  }

  // ── wiring ───────────────────────────────────────────────────────────
  for (const b of els.switchBar.querySelectorAll(".view-btn")) {
    b.addEventListener("click", () => {
      state.view = b.dataset.view;
      applyView();
    });
  }

  readUrl();
  applyView();
})();

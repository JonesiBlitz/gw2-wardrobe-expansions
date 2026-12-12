// Route planning for the legendary precursor collections. Pure functions, shared by
// the browser (legendary-worker.js) and the report (src/planCollections.mjs).
//
// Each weapon is a chain: stage II opens after stage I is finished. Overlap is
// ranked in three levels:
//   1. the same boss, event, NPC or place: one visit serves every weapon whose
//      open stage needs it, so a weapon that is ahead is held until others arrive;
//   2. the same nearest waypoint: listed together within a trip;
//   3. the same map: done in one trip instead of travelling back.
// Finding the best order is a hard scheduling problem, so this keeps the best of
// many randomised greedy runs (fewest visits first, then fewest map trips).
//
// One kill or event completion counts for every open collection that needs it. A
// stop waits until the items it needs from other steps are in hand, and a stage you
// finish during a trip only opens the next one after it (you craft in between).
//
// Input weapons: [{ weapon, collections: [{ achievementId, part, steps: [
//   { bit, name, target, needs: [{ name, how }], verb, extra } ] }] }], holding only
// the steps still to do. `places` maps a target to { area, waypoint, code }.

export const ROMAN = ["", "I", "II", "III", "IV"];

// ── Order inside a stage ────────────────────────────────────────────────────

// Order the wiki describes in prose rather than by naming an item: [step, waits for].
const PROSE_ORDER = [
  [/^The Hatching$/, /^(Blessed by Raven|Consecrated by Raven|(Chaos|Artesian|Ley-Line|Forgotten|Mineral) Treatment|Incubation Box|Spider Silk Insulation|Warming Stone)$/],
  [/^(Flight Lessons|Feed .* Raven Chick)/, /^The Hatching$/],
  [/^Prepare Raven$/, /^(Flight Lessons|Feed .* Raven Chick|Bird House|Nesting Materials)/],
  [/^Primed Raven$/, /^Prepare Raven$/],
  [/^Combine Raven and Spirit$/, /^(Primed Raven|Raven's Power|Tamed Spirit)$/],
];

const partsOf = (w) => [...new Set(w.collections.map((c) => c.part))].sort((a, b) => a - b);
const stageSteps = (w, part) => w.collections.filter((c) => c.part === part).flatMap((c) => c.steps);

/** Give each step the other steps of its stage that it can't be done without. */
function linkSteps(weapons) {
  for (const w of weapons)
    for (const part of partsOf(w)) {
      const steps = stageSteps(w, part);
      const byName = new Map(steps.map((s) => [s.name, s]));
      for (const s of steps) {
        const named = (s.needs ?? []).map((n) => byName.get(n.name)).filter(Boolean);
        for (const [step, waitsFor] of PROSE_ORDER) if (step.test(s.name)) named.push(...steps.filter((o) => waitsFor.test(o.name)));
        s.deps = new Set(named.filter((d) => d !== s && !d.name.startsWith("Completed ")));
      }
      const seen = new Map(); // break loops: two steps that each mention the other
      const walk = (s) => {
        seen.set(s, "open");
        for (const d of s.deps) {
          if (seen.get(d) === "open") s.deps.delete(d);
          else if (!seen.has(d)) walk(d);
        }
        seen.set(s, "done");
      };
      for (const s of steps) if (!seen.has(s)) walk(s);
      splitReturns(steps);
    }
}

// A step's `task` is its target, or "target#2" when the same place is needed again
// only after going elsewhere (the Raven Egg, then much later the Tamed Spirit).
const base = (task) => task.replace(/#\d+$/, "");

function splitReturns(steps) {
  const next = new Map(); // task -> tasks that wait for it
  const reaches = (from, to, seen = new Set()) =>
    from === to || (!seen.has(from) && seen.add(from) && [...(next.get(from) ?? [])].some((n) => reaches(n, to, seen)));
  const inOrder = new Set();
  for (const s of steps) {
    for (const a of ancestors(s)) inOrder.add(a);
    inOrder.add(s);
  }
  for (const s of inOrder) {
    if (!s.target) continue;
    const before = [...ancestors(s)].filter((a) => a.task);
    let task = s.target;
    for (let n = 2; before.some((a) => a.task !== task && reaches(task, a.task)); n++) task = `${s.target}#${n}`;
    s.task = task;
    for (const a of before) if (a.task !== task) next.set(a.task, (next.get(a.task) ?? new Set()).add(task));
  }
}

/** Every step needed before this one, earliest first. */
function ancestors(step, found = new Set()) {
  for (const d of step.deps) {
    if (found.has(d)) continue;
    ancestors(d, found);
    found.add(d);
  }
  return found;
}

/** target -> targets of the same stage that must be visited first. */
function targetOrder(steps) {
  const after = new Map();
  for (const s of steps) {
    if (!s.task) continue;
    const set = after.get(s.task) ?? new Set();
    for (const a of ancestors(s)) if (a.task && a.task !== s.task) set.add(a.task);
    after.set(s.task, set);
  }
  return after;
}

// ── Scheduling ──────────────────────────────────────────────────────────────

/** [{ weapon, stages: [{ part, targets, after }], last: target -> last stage index }] */
function chains(weapons) {
  return weapons.map((w) => {
    const stages = partsOf(w).map((part) => {
      const steps = stageSteps(w, part);
      return { part, targets: new Set(steps.map((s) => s.task).filter(Boolean)), after: targetOrder(steps) };
    });
    const last = new Map();
    stages.forEach((st, i) => st.targets.forEach((t) => last.set(t, i)));
    return { weapon: w.weapon, stages, last };
  });
}

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Level 1: decide which stages share each visit. */
function mergeVisits(list, random, noise) {
  // remaining: left in the open stage; pending: the part of it that can be done now.
  const state = list.map((c) => ({ ...c, at: -1, remaining: new Set(), pending: new Set() }));
  const advance = (s) => {
    while (!s.remaining.size && s.at + 1 < s.stages.length) s.remaining = new Set(s.stages[++s.at].targets);
    const after = s.stages[s.at]?.after;
    s.pending = new Set([...s.remaining].filter((t) => ![...after.get(t)].some((d) => s.remaining.has(d))));
  };
  state.forEach(advance);
  const visits = [];
  const visit = (target) => {
    const serves = state.filter((s) => s.pending.has(target));
    if (!serves.length) return;
    visits.push({ target, serves: serves.map((s) => ({ weapon: s.weapon, part: s.stages[s.at].part })) });
    for (const s of serves) s.remaining.delete(target);
    serves.forEach(advance);
  };

  for (;;) {
    const open = new Set();
    for (const s of state) for (const t of s.pending) open.add(t);
    if (!open.size) return visits;
    const free = [];
    let best = null;
    let bestScore = -Infinity;
    for (const target of open) {
      let now = 0;
      let later = 0; // weapons not at it yet that still have this target ahead
      for (const s of state) {
        if (s.pending.has(target)) now++;
        else if (s.remaining.has(target) || s.last.get(target) > s.at) later++;
      }
      // Nobody left to wait for, so going now can't cost an extra visit.
      if (!later) free.push(target);
      else {
        const score = now / (now + later) + noise * random();
        if (score > bestScore) [best, bestScore] = [target, score];
      }
    }
    if (free.length) free.forEach(visit);
    else visit(best);
  }
}

/** Levels 2 and 3: order those visits into as few single-map trips as possible. */
function groupTrips(visits, places, order, random, noise) {
  const key = (s) => `${s.weapon}|${s.part}`;
  const open = new Map(); // weapon stage -> visits still to do
  for (const v of visits) for (const s of v.serves) open.set(key(s), (open.get(key(s)) ?? 0) + 1);
  const parts = new Map();
  for (const v of visits) for (const s of v.serves) parts.set(s.weapon, [...new Set([...(parts.get(s.weapon) ?? []), s.part])].sort((a, b) => a - b));

  const done = new Set(); // "weapon|part|target"
  const isReady = (v) =>
    v.serves.every(
      (s) =>
        parts.get(s.weapon).every((p) => p >= s.part || !open.get(`${s.weapon}|${p}`)) &&
        [...order.get(key(s)).after.get(v.target)].every((d) => done.has(`${key(s)}|${d}`)),
    );
  const needsNothingMade = (v) => v.serves.every((s) => !order.get(key(s)).made.has(v.target));
  const finish = (v) => v.serves.forEach((s) => done.add(`${key(s)}|${v.target}`));

  let remaining = visits;
  const trips = [];
  while (remaining.length) {
    const ready = new Map();
    const total = new Map();
    for (const v of remaining) {
      const area = places[base(v.target)].area;
      total.set(area, (total.get(area) ?? 0) + 1);
      if (isReady(v)) ready.set(area, [...(ready.get(area) ?? []), v]);
    }
    let best = null;
    let bestScore = -Infinity;
    for (const [area, list] of ready) {
      const score = list.length / total.get(area) + list.length * 0.001 + noise * random();
      if (score > bestScore) [best, bestScore] = [area, score];
    }
    const inTrip = [...ready.get(best)];
    inTrip.forEach(finish);
    // Anything those unlock on the same map, with nothing to craft in between, comes too.
    for (;;) {
      const more = remaining.filter((v) => !inTrip.includes(v) && places[base(v.target)].area === best && needsNothingMade(v) && isReady(v));
      if (!more.length) break;
      inTrip.push(...more);
      more.forEach(finish);
    }
    trips.push({ area: best, visits: inTrip });
    for (const v of inTrip) for (const s of v.serves) open.set(key(s), open.get(key(s)) - 1);
    const gone = new Set(inTrip);
    remaining = remaining.filter((v) => !gone.has(v));
  }
  return trips;
}

function bestPlan(list, places, order, runs, tripTries) {
  const random = seeded(1);
  let best = null;
  for (let i = 0; i <= runs; i++) {
    const noise = i === 0 ? 0 : i % 2 ? 0.15 : 0.6;
    const visits = mergeVisits(list, random, noise);
    if (best && visits.length > best.visits.length) continue;
    // Trip order is much noisier than visit count, so try several for each.
    for (let j = 0; j < tripTries; j++) {
      const trips = groupTrips(visits, places, order, random, j % 2 ? 0.05 : 0.25);
      if (!best || visits.length < best.visits.length || trips.length < best.trips.length) best = { visits, trips };
    }
  }
  return best;
}

// ── Preparation ─────────────────────────────────────────────────────────────

/**
 * Walk the trips in order and work out what has to happen before each one: stages to
 * finish (craft, buy, salvage) before the next can open, and things to make for a
 * stop. Returns the preparation per trip and whatever is left at the end.
 */
function preparation(weapons, trips, started) {
  const byName = new Map(weapons.map((w) => [w.weapon, w]));
  const listed = new Set();
  const opened = new Set();
  const listing = (weapon, part, steps) => ({
    weapon,
    part,
    steps: steps.map((s) => ({ key: s.key, name: s.name, verb: s.verb, extra: s.extra })),
  });
  // Workshop steps (nothing to visit) not yet listed, earliest requirement first.
  const workshop = (steps) => {
    const ordered = new Set();
    for (const s of steps) {
      for (const a of ancestors(s)) ordered.add(a);
      ordered.add(s);
    }
    const fresh = [...ordered].filter((s) => !s.target && !listed.has(s));
    fresh.forEach((s) => listed.add(s));
    return fresh;
  };

  const before = trips.map((trip) => {
    const finish = [];
    const unlock = [];
    const make = [];
    for (const v of trip.visits)
      for (const { weapon, part } of v.serves) {
        const w = byName.get(weapon);
        for (const p of partsOf(w).filter((p) => p < part)) {
          const steps = workshop(stageSteps(w, p));
          if (steps.length) finish.push(listing(weapon, p, steps));
        }
        const underway = w.collections.filter((c) => c.part === part).every((c) => started.has(c.achievementId));
        if (!opened.has(`${weapon}|${part}`) && !underway) unlock.push({ weapon, part });
        opened.add(`${weapon}|${part}`);
        const steps = workshop(stageSteps(w, part).filter((s) => s.task === v.target).flatMap((s) => [...ancestors(s)]));
        if (steps.length) make.push(listing(weapon, part, steps));
      }
    return { finish, unlock, make };
  });

  const atTheEnd = [];
  for (const w of weapons)
    for (const p of partsOf(w)) {
      const steps = workshop(stageSteps(w, p));
      if (steps.length) atTheEnd.push(listing(w.weapon, p, steps));
    }
  return { before, atTheEnd };
}

/** The API steps a stop ticks off, as in `/v2/account/achievements`. */
const coveredSteps = (weapons, visit) =>
  visit.serves.flatMap(({ weapon, part }) =>
    weapons
      .find((w) => w.weapon === weapon)
      .collections.filter((c) => c.part === part)
      .flatMap((c) => c.steps.filter((s) => s.task === visit.target).map((s) => ({ achievementId: c.achievementId, bit: s.bit, key: s.key, name: s.name, weapon }))),
  );

// Items a step gives you under a different name from the step.
const HANDS_OUT = { "The Hatching": ["Raven Chick"] };

/** Things to have with you at a stop. */
function carry(weapons, visit) {
  const items = new Map();
  for (const { weapon, part } of visit.serves) {
    const all = stageSteps(weapons.find((w) => w.weapon === weapon), part);
    const steps = all.filter((s) => s.task === visit.target);
    const gained = new Set(steps.flatMap((s) => [s.name, ...(HANDS_OUT[s.name] ?? [])]));
    // An item that is itself a step comes from earlier in the route, so no "craft" or "buy".
    const collected = new Set(all.map((s) => s.name));
    for (const need of steps.flatMap((s) => s.needs ?? []))
      if (!gained.has(need.name)) items.set(need.name, collected.has(need.name) ? null : need.how);
  }
  return [...items].map(([name, how]) => ({ name, how }));
}


// ── Entry point ─────────────────────────────────────────────────────────────

const distinct = (values) => [...new Set(values)];

/**
 * @param weapons steps still to do; these objects are annotated, so pass a copy
 * @param started achievement ids already unlocked (no "unlock this" reminder)
 */
export function plan(weapons, places, { runs = 600, tripTries = 8, started = new Set() } = {}) {
  for (const w of weapons) for (const c of w.collections) for (const s of c.steps) s.key = `${c.achievementId}:${s.bit}`;
  linkSteps(weapons);
  const list = chains(weapons);
  // Per weapon stage: visit order, and which targets need something made first.
  const order = new Map();
  for (const w of weapons)
    for (const part of partsOf(w)) {
      const steps = stageSteps(w, part);
      const made = new Set(steps.filter((s) => s.task && [...ancestors(s)].some((a) => !a.target)).map((s) => s.task));
      order.set(`${w.weapon}|${part}`, { after: targetOrder(steps), made });
    }
  const { visits, trips } = bestPlan(list, places, order, runs, tripTries);
  const { before, atTheEnd } = preparation(weapons, trips, started);

  const needs = new Map(); // target -> [{ weapon, part }]
  for (const c of list)
    for (const stage of c.stages)
      for (const target of distinct([...stage.targets].map(base))) needs.set(target, [...(needs.get(target) ?? []), { weapon: c.weapon, part: stage.part }]);

  const summary = {
    weapons: weapons.length,
    visitsSeparately: [...needs.values()].reduce((n, x) => n + x.length, 0),
    visitsAligned: visits.length,
    visitsMinimumPossible: list.reduce((set, c) => (c.stages.forEach((st) => st.targets.forEach((t) => set.add(t))), set), new Set()).size,
    tripsSeparately: list.reduce((n, c) => n + c.stages.reduce((m, st) => m + new Set([...st.targets].map((t) => places[base(t)].area)).size, 0), 0),
    tripsAligned: trips.length,
  };

  const route = trips.map((trip, i) => {
    // Keep stops that wait on another stop in this trip below it, then group by waypoint.
    const depth = new Map();
    for (const v of trip.visits) {
      const waits = trip.visits.filter(
        (o) => depth.has(o) && v.serves.some((s) => o.serves.some((x) => x.weapon === s.weapon && x.part === s.part) && order.get(`${s.weapon}|${s.part}`).after.get(v.target).has(o.target)),
      );
      depth.set(v, waits.length ? Math.max(...waits.map((o) => depth.get(o))) + 1 : 0);
    }
    const point = (v) => places[base(v.target)].waypoint ?? "~";
    const stops = [...trip.visits]
      .sort((a, b) => depth.get(a) - depth.get(b) || point(a).localeCompare(point(b)))
      .map((v) => ({
        target: base(v.target),
        returnVisit: v.target !== base(v.target),
        waypoint: places[base(v.target)].waypoint,
        code: places[base(v.target)].code,
        bring: carry(weapons, v),
        serves: v.serves,
        steps: coveredSteps(weapons, v),
      }));
    return { area: trip.area, ...before[i], stops };
  });

  return { summary, trips: route, atTheEnd, needs: [...needs], visits: visits.map((v) => ({ ...v, target: base(v.target) })) };
}

/** [["Craft", "A, B"], ["Buy", "C (Requires 100 Obsidian Shards)"]] */
export function byAction(steps) {
  const groups = new Map();
  for (const s of steps) groups.set(s.verb, [...(groups.get(s.verb) ?? []), s.extra ? `${s.name} ${s.extra}` : s.name]);
  return [...groups].map(([verb, names]) => [verb, names.join(", ")]);
}

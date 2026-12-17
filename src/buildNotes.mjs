// Writes web/notes-data.js: the full wiki note for every collection step, plus the
// "Acquisition" and "Notes" sections of the step's own wiki page. Both are read
// from the wiki's rendered HTML, so templates (vendor costs, waypoint chat codes)
// come through as words instead of being dropped.
//
// Run after fetch:collections:  node src/buildNotes.mjs
// Set NOTES_CACHE to a file path to reuse fetched pages between runs.

import { readdir, readFile, writeFile } from "node:fs/promises";
import { EXTRA_STOPS, EXTRA_TIPS, stopId } from "./extraStops.mjs";

const UA = "gw2-wardrobe-expansions-notes/0.1 (non-commercial fan project)";
const DATA = new URL("../data/collections/", import.meta.url);
const OUT = new URL("../web/notes-data.js", import.meta.url);
const CACHE_FILE = process.env.NOTES_CACHE;
const TABLE_ROWS = 10;
const HOW_CHARS = 3000;

// Directions from playing, for steps where the wiki's note isn't enough to find the
// spot. Keyed by "achievementId:bit".
const GROTTO = "The way into the hidden garden is a pool of water just east of Warden's Watchgate [&BIQEAAA=]. Swim through it; you don't stop at The House of Aife itself.";
const TIPS = {
  "2441:8": GROTTO, // Meteorlogicus I, Soothing Mist
  "2630:19": GROTTO, // Sunrise, Misty Glow
  "2270:0": "It takes an Alpha Wolf Spirit and a Jar of Wolf Pheromones. The route sends you for both first.", // Wolf Totem
};

// Wiki upkeep remarks, stray headings and advice on throwing the item away, none of
// which helps anyone find it.
const NOISE = /safely (be )?(sold|destroyed|salvaged|deleted|discarded)|can be (safely )?(sold|destroyed|deleted|discarded|salvaged)|destroyed or sold|\[(verification|citation) (requested|needed)\]|^Anomaly:|^(Waypoint|Sold by|Recipe)$/i;

// The same, for every step whose note says it needs something first.
const NOTE_TIPS = [
  [/transformed by the Wolf Totem/i, "Craft the Wolf Totem first. Grandmaster Craftsman Hobbs in Lion's Arch sells the recipe, and it takes an Alpha Wolf Spirit and a Jar of Wolf Pheromones."],
  [/while carrying a tiger cub/i, "Pick up a tiger cub first: travel to your Tiger Den from the Tiger Den Map, Baby Book or Tiger Training Guide."],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cache = new Map(); // page title -> rendered HTML | null

async function loadCache() {
  if (!CACHE_FILE) return;
  try {
    for (const [title, html] of JSON.parse(await readFile(CACHE_FILE, "utf8"))) cache.set(title, html);
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
}
let unsaved = false;
async function saveCache() {
  if (!CACHE_FILE || !unsaved) return;
  await writeFile(CACHE_FILE, JSON.stringify([...cache]));
  unsaved = false;
}

async function render(title) {
  if (cache.has(title)) return cache.get(title);
  const url = new URL("https://wiki.guildwars2.com/api.php");
  const params = { action: "parse", page: title, prop: "text", redirects: "1", disableeditsection: "1", disablelimitreport: "1", format: "json", formatversion: "2" };
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  for (let attempt = 1; ; attempt++) {
    let reply = null;
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.ok) reply = await res.json();
    } catch {
      // A dropped connection or an error page instead of JSON: try again.
    }
    if (reply) {
      if (reply.error && reply.error.code !== "missingtitle") throw new Error(`${title}: ${reply.error.info}`);
      const html = reply.parse?.text ?? null;
      cache.set(title, html);
      unsaved = true;
      await sleep(250);
      return html;
    }
    if (attempt === 6) throw new Error(`The wiki kept refusing "${title}"`);
    await sleep(5000 * attempt);
  }
}

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/** The wiki draws map chat codes with a script; work them out the same way. */
function chatCode(id) {
  const bytes = Buffer.alloc(5);
  bytes[0] = 4;
  bytes.writeUInt32LE(Number(id), 1);
  return `[&${bytes.toString("base64")}]`;
}

/** One line of text. An image is kept (by its alt) only as the unit after a number. */
const inline = (html) =>
  decode(
    html
      .replace(/<\/?(br|p|li|div|dd|dl|ul|small)\b[^>]*>/g, " ") // keep sentences apart
      .replace(/<img[^>]*?alt="([^"]*)"[^>]*>/g, "\u0001$1\u0001")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/(\d)\s*\u0001([^\u0001]*)\u0001/g, "$1 $2")
    .replace(/\u0001[^\u0001]*\u0001/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Chat codes spelled out, then everything that isn't prose removed. */
const prose = (html) =>
  html
    .replace(/<span class="gamelink"[^>]*data-type="map" data-id="(\d+)"[^>]*><\/span>/g, (_, id) => chatCode(id))
    .replace(/<(script|style|figure|blockquote)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<span[^>]*style="display: ?none[^"]*"[^>]*>[^<]*<\/span>/g, "") // table sort keys
    .replace(/<ul class="gallery[\s\S]*?<\/ul>/g, "");

function tableLines(table) {
  const rows = table.match(/<tr[\s\S]*?<\/tr>/g) ?? [];
  const vendor = /<th[^>]*>\s*Vendor/.test(table);
  const lines = rows
    .filter((r) => /<td/.test(r))
    .map((r) => r.split(/<td[^>]*>/).slice(1).map(inline).filter(Boolean).join(" · "))
    .filter(Boolean)
    .map((l) => (vendor ? `Sold by ${l}` : l));
  return lines.length > TABLE_ROWS ? [...lines.slice(0, TABLE_ROWS), "More on the wiki page."] : lines;
}

/** A recipe box as one line: who can make it, from what recipe, out of what. */
function recipeLine(box) {
  const [head, parts = ""] = box.split(/<div class="ingredients">/);
  const pairs = (html) => [...html.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((m) => [inline(m[1]), inline(m[2])]);
  const fields = new Map(pairs(head));
  const name = inline(head.match(/class="heading"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? "");
  const who = [fields.get("Discipline"), fields.get("Req. rating")].filter(Boolean).join(" ");
  const source = fields.get("Source");
  const from = [who, source && `recipe: ${source}`].filter(Boolean).join(", ");
  const needs = pairs(parts.split("</dl>")[0]).map(([count, item]) => `${count} ${item}`);
  return `Craft ${name}${from ? ` (${from})` : ""}: ${needs.join(", ")}`;
}

/** Swaps every recipe box, which nests several divs, for whatever `use` returns. */
function replaceRecipes(html, use) {
  for (let start; (start = html.indexOf('<div class="recipe-box')) >= 0; ) {
    const tags = /<div\b|<\/div>/g;
    tags.lastIndex = start;
    let depth = 0;
    let end = html.length;
    for (let m; (m = tags.exec(html)); ) {
      depth += m[0] === "</div>" ? -1 : 1;
      if (!depth) {
        end = tags.lastIndex;
        break;
      }
    }
    html = html.slice(0, start) + use(html.slice(start, end)) + html.slice(end);
  }
  return html;
}

function sectionLines(html, heading) {
  const start = html.search(new RegExp(`<h2[^>]*id="${heading}"`));
  if (start < 0) return [];
  let body = html.slice(html.indexOf("</h2>", start) + 5);
  // The section ends at the next heading, or at the collection navigation box.
  for (const end of [/<h2[\s>]/, /<div class="nav[\s"]/, /<div class="mw-heading mw-heading2/]) {
    const i = body.search(end);
    if (i >= 0) body = body.slice(0, i);
  }
  // Tables and recipe boxes are laid out first and put back as whole lines.
  const blocks = [];
  const hold = (lines) => `\n\u0002${blocks.push(lines) - 1}\n`;
  body = replaceRecipes(prose(body), (box) => hold([recipeLine(box)])).replace(/<table[\s\S]*?<\/table>/g, (t) => hold(tableLines(t)));
  return body
    .replace(/<\/(li|p|div|dd|dt|h3|h4|h5)>|<br\s*\/?>|<(ul|ol|dl)[^>]*>/g, "\n")
    .split("\n")
    .flatMap((l) => (l.startsWith("\u0002") ? blocks[Number(l.slice(1))] : [inline(l)]))
    .filter(Boolean)
    .reduce((out, line) => (/^(Bug|Anomaly):$/.test(out.at(-1)) ? [...out.slice(0, -1), `${out.at(-1)} ${line}`] : [...out, line]), []);
}

/** Collection table rows by API bit index: the note and the step's own wiki page. */
async function collectionRows(pageTitle, achievementId) {
  const html = await render(pageTitle);
  if (!html) throw new Error(`Wiki page "${pageTitle}" is missing`);
  const rows = new Map();
  const pattern = new RegExp(`data-id="achievement${achievementId}-bit(\\d+)"[^>]*>([\\s\\S]*?)</tr>`, "g");
  for (const [, bit, row] of html.matchAll(pattern)) {
    const cells = row.split(/<td[^>]*>/).slice(1);
    const link = (cells[1] ?? "").match(/<a href="\/wiki\/[^"]*"[^>]*?title="(?!File:|Category:)([^"]+)"/);
    rows.set(Number(bit), { note: inline(prose(cells.at(-1) ?? "")), page: link ? decode(link[1]) : null });
  }
  return rows;
}

const letters = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Keeps the lines that add something to the note, up to a readable length. */
function trimmed(lines, note) {
  const out = [];
  let size = 0;
  for (const line of lines) {
    if (NOISE.test(line) || letters(note).includes(letters(line))) continue; // already said
    if ((size += line.length) > HOW_CHARS) return [...out, "More on the wiki page."];
    out.push(line);
  }
  return out;
}

async function main() {
  await loadCache();
  const files = (await readdir(DATA)).filter((f) => f.endsWith(".json") && !/plan/.test(f)).sort();
  const notes = {};
  let done = 0;
  for (const file of files) {
    const { weapon, collections } = JSON.parse(await readFile(new URL(file, DATA), "utf8"));
    for (const c of collections) {
      const rows = await collectionRows(c.name, c.achievementId);
      for (const s of c.steps) {
        const row = rows.get(s.bit);
        if (!row) continue;
        const html = row.page ? await render(row.page) : null;
        const how = html ? trimmed([...sectionLines(html, "Acquisition"), ...sectionLines(html, "Notes")], row.note) : [];
        const key = `${c.achievementId}:${s.bit}`;
        const tip = TIPS[key] ?? EXTRA_TIPS[s.name] ?? NOTE_TIPS.find(([when]) => when.test(row.note))?.[1];
        notes[key] = { note: row.note, ...(tip ? { tip } : {}), ...(how.length ? { how } : {}), ...(row.page ? { page: row.page } : {}) };
      }
      for (const stop of EXTRA_STOPS.filter((x) => x.collection === c.name)) notes[`${c.achievementId}:${stopId(stop)}`] = { note: stop.note };
      await saveCache();
    }
    console.log(`${weapon}: done (${++done}/${files.length})`);
  }
  await writeFile(OUT, `// Generated by src/buildNotes.mjs from the Guild Wars 2 Wiki (GFDL).\nexport default ${JSON.stringify(notes)};\n`);
  console.log(`${Object.keys(notes).length} steps written`);
}

await main();

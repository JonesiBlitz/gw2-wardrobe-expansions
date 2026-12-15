// Thin helper around the GW2 Wiki's MediaWiki API (api.php).
const API = "https://wiki.guildwars2.com/api.php";
const UA = "gw2-wardrobe-expansions-research-script/0.1 (local, non-commercial data mapping)";

async function apiGet(params) {
  const url = new URL(API);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("format", "json");
  // The wiki occasionally answers with an HTML error/challenge page under load;
  // back off and retry instead of crashing a long crawl.
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok && attempt >= 3) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    if (res.ok) {
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch (err) {
        if (attempt >= 3) throw new Error(`non-JSON response from the wiki for ${url}`);
      }
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
}

/** Raw wikitext of a page, or null if it doesn't exist. */
export async function getWikitext(title) {
  const json = await apiGet({ action: "query", titles: title, prop: "revisions", rvprop: "content", rvslots: "main" });
  const page = Object.values(json?.query?.pages ?? {})[0];
  return !page || page.missing !== undefined ? null : (page.revisions?.[0]?.slots?.main?.["*"] ?? null);
}

/**
 * Returns all members of a category, optionally filtered by cmtype
 * ("page", "subcat", "file", or comma-separated combo). Handles continuation.
 */
export async function getCategoryMembers(categoryTitle, { cmtype = "page|subcat" } = {}) {
  const members = [];
  let cmcontinue;
  do {
    const params = {
      action: "query",
      list: "categorymembers",
      cmtitle: categoryTitle.startsWith("Category:") ? categoryTitle : `Category:${categoryTitle}`,
      cmlimit: "500",
      cmtype,
    };
    if (cmcontinue) params.cmcontinue = cmcontinue;
    const json = await apiGet(params);
    const batch = json?.query?.categorymembers ?? [];
    members.push(...batch);
    cmcontinue = json?.continue?.cmcontinue;
  } while (cmcontinue);
  return members;
}

/** One page of mainspace full-text search results: { titles, next } (next is null on the last page). */
export async function searchTitles(query, offset = 0) {
  const json = await apiGet({ action: "query", list: "search", srsearch: query, srnamespace: "0", srlimit: "500", sroffset: String(offset) });
  return { titles: (json?.query?.search ?? []).map((s) => s.title), next: json?.continue?.sroffset ?? null };
}

/** Which of the given titles exist as wiki pages (redirects resolve to their target title). */
export async function existingTitles(titles) {
  const found = new Set();
  for (let i = 0; i < titles.length; i += 50) {
    const json = await apiGet({ action: "query", titles: titles.slice(i, i + 50).join("|"), redirects: "1" });
    for (const p of Object.values(json?.query?.pages ?? {})) if (p.missing === undefined) found.add(p.title);
  }
  return found;
}

/** Rendered HTML of a wiki article (needed for template-driven tables like "Sold by"). */
export async function parsePageHtml(title) {
  const json = await apiGet({ action: "parse", page: title, prop: "text", disablelimitreport: "1" });
  return json?.parse?.text?.["*"] ?? null;
}

/**
 * For a list of article titles, returns a Map from title to
 * { missing: false, timestamp } (ISO timestamp of that page's first ever
 * revision - a proxy for "when this was added to the game") or
 * { missing: true } if no such wiki page exists.
 *
 * Note: MediaWiki's `rvlimit`/`rvdir=newer` combo (needed to get the FIRST
 * revision instead of the latest) only works for a single page per query
 * ("invalidparammix" otherwise), so this issues one request per title,
 * `concurrency` at a time, with basic retry on transient failures.
 */
export async function getFirstRevisionTimestamps(titles, { concurrency = 8, onProgress } = {}) {
  const result = new Map();
  let idx = 0;
  let done = 0;

  async function fetchOne(title) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const json = await apiGet({
          action: "query",
          titles: title,
          prop: "revisions",
          rvlimit: "1",
          rvdir: "newer",
          rvprop: "timestamp",
          redirects: "1",
        });
        const page = Object.values(json?.query?.pages ?? {})[0];
        if (!page || page.missing !== undefined) return { missing: true };
        return { missing: false, timestamp: page.revisions?.[0]?.timestamp ?? null };
      } catch (err) {
        if (attempt === 2) return { missing: true, error: String(err) };
        await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
      }
    }
  }

  async function worker() {
    while (idx < titles.length) {
      const title = titles[idx++];
      result.set(title, await fetchOne(title));
      done++;
      if (onProgress) onProgress(done, titles.length);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker));
  return result;
}

// Compares content/courses.json with what GAU's live course sites list today. Read-only on the live sites: it only
// loads public catalog pages.
//   npm run catalog:check                 report only
//   npm run catalog:check -- --update     also writes the live price, description, Kajabi offer link and a fresh
//                                         link check into content/courses.json (review the diff before committing)
// Thinkific: every page of /collections (name, type, price, address of each card).
// Kajabi: the American Elite University store page (each card pairs a course title with its checkout offer).
// Report: qa-report/catalog/CATALOG.md and catalog.json (the raw live listing).
// Courses that are new on the live sites are reported, never added automatically (each needs a school and approval).
// Backend phase B2: .github/workflows/catalog-sync.yml runs this with --update every week and, when something
// changed, opens a pull request for a super admin to review. With --update it also lists what it changed, and on
// GitHub Actions writes review=true|false and the counts to $GITHUB_OUTPUT.

import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COURSES_FILE = path.join(root, "content", "courses.json");
const courses = JSON.parse(readFileSync(COURSES_FILE, "utf8")).courses;
const before = new Map(courses.map((c) => [c.slug, structuredClone(c)]));
const UPDATE = process.argv.includes("--update");
const today = new Date().toLocaleDateString("en-CA");
const site = JSON.parse(readFileSync(path.join(root, "content", "site.json"), "utf8"));
const THINKIFIC = site.platforms.thinkific.siteUrl.replace(/\/$/, "");
const KAJABI = site.platforms.kajabi.siteUrl.replace(/\/$/, "");
const UA = { "user-agent": "GAU website catalog check (read-only)" };

const decode = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;|&#x27;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/\s+/g, " ")
    .trim();
const price = (s) => (/free/i.test(s) ? 0 : Number(s.replace(/[^0-9.]/g, "")) || null);
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function get(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

// ---- Thinkific ----
const live = [];
for (let page = 1; page <= 40; page++) {
  const html = await get(`${THINKIFIC}/collections?page=${page}`);
  const cards = [...html.matchAll(/<a [^>]*class="card card--published ([^"]*)"[^>]*href="([^"]+)"[\s\S]*?<\/a>/g)];
  if (!cards.length) break;
  for (const [block, kind, href] of cards) {
    live.push({
      platform: "thinkific",
      kind: kind.replace("card--", ""),
      path: href.split("?")[0],
      url: THINKIFIC + href.split("?")[0],
      title: decode(block.match(/class="card__name"[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? ""),
      type: decode(block.match(/class="card__product-info"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? ""),
      description: decode(block.match(/class="card__description"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ""),
      priceUsd: price(block.match(/card__badge--(?:price|free)"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? ""),
      page,
    });
  }
  process.stdout.write(`Thinkific page ${page}: ${cards.length} cards\n`);
}

// ---- Kajabi store ----
const store = await get(`${KAJABI}/store`);
for (const [, href, body] of store.matchAll(/<a class="card" href="([^"]+)"\s*>([\s\S]*?)<\/a>/g)) {
  if (live.some((l) => l.platform === "kajabi" && l.path === href)) continue; // same offer shown twice (featured + grid)
  live.push({
    platform: "kajabi",
    kind: "offer",
    path: href,
    url: KAJABI + href,
    title: decode(body.match(/class="card__title"[^>]*>([\s\S]*?)<\/h4>/)?.[1] ?? ""),
    description: decode(body.match(/class="card__text"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ""),
    priceUsd: price(body.match(/class="card__price"[^>]*>([\s\S]*?)<\/h5>/)?.[1] ?? ""),
  });
}
console.log(`Kajabi store: ${live.filter((l) => l.platform === "kajabi").length} cards`);

// ---- Compare ----
const pathOf = (u) => (u ? new URL(u).pathname : null);
const matched = new Set();
const matchOf = new Map();
const rows = { priceChanged: [], titleChanged: [], gone: [], added: [] };
for (const c of courses) {
  const candidates = live.filter((l) => l.platform === c.platform);
  const m =
    c.platform === "thinkific"
      ? candidates.find((l) => l.path === pathOf(c.listingUrl) || l.path === pathOf(c.altListingUrl))
      : candidates.find((l) => norm(l.title) === norm(c.title));
  if (!m) {
    rows.gone.push(c);
    continue;
  }
  matched.add(m);
  matchOf.set(c, m);
  if (m.priceUsd !== c.priceUsd) rows.priceChanged.push({ c, m });
  if (norm(m.title) !== norm(c.title)) rows.titleChanged.push({ c, m });
}
rows.added = live.filter((l) => !matched.has(l));

const dir = path.join(root, "qa-report", "catalog");
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "catalog.json"), JSON.stringify({ checkedOn: new Date().toLocaleDateString("en-CA"), live }, null, 1));
const money = (n) => (n === 0 ? "Free" : n == null ? "?" : `$${n.toLocaleString("en-US")}`);
const md = [
  `# Catalog check, ${new Date().toLocaleDateString("en-CA")}`,
  "",
  `Live: ${live.filter((l) => l.platform === "thinkific").length} Thinkific cards, ${live.filter((l) => l.platform === "kajabi").length} Kajabi store cards. Site list: ${courses.length} courses.`,
  "",
  `## On the live sites, not on the website (${rows.added.length})`,
  ...rows.added.map((l) => `- ${l.platform} ${l.kind}: **${l.title}** ${money(l.priceUsd)} (${l.path})`),
  "",
  `## On the website, no longer listed live (${rows.gone.length})`,
  ...rows.gone.map((c) => `- ${c.platform}: **${c.title}** ${money(c.priceUsd)} (${c.slug})`),
  "",
  `## Price differs (${rows.priceChanged.length})`,
  ...rows.priceChanged.map(({ c, m }) => `- ${c.title}: website ${money(c.priceUsd)}, live ${money(m.priceUsd)}`),
  "",
  `## Title differs (${rows.titleChanged.length})`,
  ...rows.titleChanged.map(({ c, m }) => `- website "${c.title}", live "${m.title}"`),
  "",
];
writeFileSync(path.join(dir, "CATALOG.md"), md.join("\n"));
console.log("\n" + md.join("\n"));

// ---- --update: write what the live sites show into courses.json ----
if (UPDATE) {
  // Load every listing page and Kajabi offer page once, a few at a time, and keep the HTTP status. Kajabi briefly
  // refuses (403) when asked too quickly, so a refusal or server error is retried after a pause before it counts.
  const RETRY = new Set([403, 429, 500, 502, 503, 504]);
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  async function statusOf(u) {
    for (let attempt = 1; ; attempt++) {
      try {
        const res = await fetch(u, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(20000) });
        await res.body?.cancel();
        if (!RETRY.has(res.status) || attempt === 3) return res.status;
      } catch {
        if (attempt === 3) return null;
      }
      await pause(5000 * attempt);
    }
  }
  const urls = [...new Set(courses.flatMap((c) => [c.listingUrl, matchOf.get(c)?.platform === "kajabi" ? matchOf.get(c).url : null]).filter(Boolean))];
  const status = new Map();
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const u = urls[next++];
      status.set(u, await statusOf(u));
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));

  for (const c of courses) {
    const m = matchOf.get(c);
    if (m) {
      if (m.priceUsd != null) c.priceUsd = m.priceUsd;
      if (m.description) c.description = m.description;
      if (m.platform === "kajabi") {
        c.offerUrl = m.url; // the checkout offer the store's own card for this title links to
        delete c.checkoutUrlToVerify;
      }
      c.source = { checkedOn: today, page: m.platform === "thinkific" ? `${THINKIFIC}/collections?page=${m.page}` : `${KAJABI}/store` };
    }
    c.linkCheck = {
      checkedOn: today,
      listingStatus: status.get(c.listingUrl) ?? null,
      ...(c.offerUrl ? { offerStatus: status.get(c.offerUrl) ?? null } : {}),
      ...(m ? {} : { note: "Not found on the live catalog pages." }),
    };
  }
  writeFileSync(COURSES_FILE, JSON.stringify({ courses }, null, 2) + "\n");
  const bad = courses.filter((c) => c.linkCheck.listingStatus !== 200 || (c.offerUrl && c.linkCheck.offerStatus !== 200));
  console.log(`\nUpdated content/courses.json: ${courses.length} courses, ${urls.length} links loaded, ${bad.length} not answering 200.`);
  bad.forEach((c) => console.log(`  ! ${c.slug}: listing ${c.linkCheck.listingStatus}${c.offerUrl ? `, offer ${c.linkCheck.offerStatus}` : ""}`));

  // What actually changed (check dates alone do not count)
  const short = (v) => (v == null ? "none" : JSON.stringify(v).length > 90 ? JSON.stringify(v).slice(0, 87) + "…\"" : JSON.stringify(v));
  const changes = [];
  for (const c of courses) {
    const o = before.get(c.slug);
    for (const [label, get] of [
      ["price", (x) => x.priceUsd],
      ["description", (x) => x.description],
      ["checkout link", (x) => x.offerUrl],
      ["listing link status", (x) => x.linkCheck?.listingStatus],
      ["checkout link status", (x) => x.linkCheck?.offerStatus],
    ]) {
      if (JSON.stringify(get(o)) !== JSON.stringify(get(c))) changes.push(`- ${c.title}: ${label} ${short(get(o))} → ${short(get(c))}`);
    }
  }
  const extra = [
    `## Changes written to content/courses.json (${changes.length})`,
    ...changes,
    "",
    `## Links not answering 200 (${bad.length})`,
    ...bad.map((c) => `- ${c.title}: listing ${c.linkCheck.listingStatus}${c.offerUrl ? `, checkout ${c.linkCheck.offerStatus}` : ""}`),
    "",
  ];
  writeFileSync(path.join(dir, "CATALOG.md"), [...md, ...extra].join("\n"));
  console.log("\n" + extra.join("\n"));

  const review = changes.length + bad.length + rows.added.length + rows.gone.length + rows.titleChanged.length > 0;
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      [`review=${review}`, `changes=${changes.length}`, `broken=${bad.length}`, `added=${rows.added.length}`, `gone=${rows.gone.length}`].join("\n") + "\n",
    );
  }
  console.log(review ? "\nSomething needs review." : "\nNothing changed.");
}

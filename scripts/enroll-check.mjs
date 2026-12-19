// Checks that every course's Enroll button lands where it should. Read-only: it loads the same public pages a visitor
// would, never signs in, never buys and never submits a form.
//   npm run enroll:check
// Thinkific: the course page must load at its own address (not the store home or a sign-in page) and show the course's
// title. Kajabi: the checkout must load, name an offer, and charge the course's price. The offer's name can differ
// from the course title (one offer can be a program), so both are listed for a person to compare.
// Report: qa-report/enroll/ENROLL.md and enroll.json. Exits with code 1 if any button needs attention.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const courses = JSON.parse(readFileSync(path.join(root, "content", "courses.json"), "utf8")).courses;
const UA = { "user-agent": "GAU website catalog check (read-only)" };
const today = new Date().toLocaleDateString("en-CA");

/** The address the course page's Enroll button opens (the same rule as enrollUrl in src/lib/content.ts) */
const enrollUrl = (c) => c.offerUrl ?? c.listingUrl;
const norm = (s) =>
  (s ?? "")
    .toLowerCase()
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;|’/g, "'")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const RETRY = new Set([403, 429, 500, 502, 503, 504]);

/** Loads a page like a visitor would; a brief refusal or server error is tried again after a pause */
async function load(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(20000) });
      const html = await res.text();
      if (!RETRY.has(res.status) || attempt === 3) return { status: res.status, finalUrl: res.url, html };
    } catch (e) {
      if (attempt === 3) return { status: null, finalUrl: url, html: "", error: e.message };
    }
    await pause(5000 * attempt);
  }
}

function judge(c, page) {
  const url = enrollUrl(c);
  if (page.status !== 200) return { ok: false, problem: page.status ? `answered ${page.status}` : `did not answer (${page.error})` };
  const path = new URL(page.finalUrl).pathname;
  if (/sign_in|login|users\/sign/i.test(path)) return { ok: false, problem: "goes to a sign-in page" };
  if (c.offerUrl) {
    // Kajabi checkout: the offer's name and price are in the page's checkout tracking code
    const name = page.html.match(/content_name:\s*"([^"]*)"/)?.[1] ?? null;
    const value = page.html.match(/InitiateCheckout[\s\S]{0,300}?value:\s*"([\d.]+)"/)?.[1];
    const price = value == null ? null : Number(value);
    if (!/\/checkout\/?$/.test(path)) return { ok: false, problem: `opens ${path} instead of a checkout`, offerName: name, price };
    if (!name) return { ok: false, problem: "the checkout names no offer", price };
    if (price !== c.priceUsd) return { ok: false, problem: `checkout price $${price} differs from the course price $${c.priceUsd}`, offerName: name, price };
    return { ok: true, offerName: name, price, sameName: norm(name) === norm(c.title) };
  }
  // Thinkific course page
  if (new URL(page.finalUrl).href.replace(/\/$/, "") !== new URL(url).href.replace(/\/$/, "")) {
    if (path === "/" || path === "/collections" || path === "/courses") return { ok: false, problem: `sends visitors to ${path} instead of the course` };
  }
  const title = page.html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? "";
  const og = page.html.match(/property="og:title" content="([^"]*)"/i)?.[1] ?? "";
  const want = norm(c.title);
  if (![title, og].some((t) => norm(t).includes(want) || (want.includes(norm(t)) && norm(t).length > 12)))
    return { ok: false, problem: `the page is titled "${title || og || "nothing"}"` };
  return { ok: true };
}

const results = [];
let next = 0;
const worker = async () => {
  while (next < courses.length) {
    const c = courses[next++];
    const page = await load(enrollUrl(c));
    results.push({ slug: c.slug, title: c.title, platform: c.platform, priceUsd: c.priceUsd, url: enrollUrl(c), status: page.status, finalUrl: page.finalUrl, ...judge(c, page) });
    await pause(400); // gentle on the platforms
  }
};
await Promise.all(Array.from({ length: 3 }, worker));
results.sort((a, b) => a.title.localeCompare(b.title));

const bad = results.filter((r) => !r.ok);
const renamed = results.filter((r) => r.ok && r.offerName && !r.sameName);
const md = [
  `# Enroll button check, ${today}`,
  "",
  `${results.length} courses checked (read-only). ${results.length - bad.length} buttons land on the right page; ${bad.length} need attention.`,
  "",
  "## Need attention",
  "",
  ...(bad.length ? bad.map((r) => `- **${r.title}** (${r.platform}): ${r.problem}. Button: ${r.url}`) : ["None."]),
  "",
  "## Kajabi checkouts whose offer name differs from the course title",
  "",
  "The price matches in each case. Please confirm that each offer is the right one for its course.",
  "",
  ...(renamed.length ? ["| Course on this website | Offer name at checkout | Price |", "|---|---|---|", ...renamed.map((r) => `| ${r.title} | ${r.offerName} | $${r.price} |`)] : ["None."]),
  "",
];
const dir = path.join(root, "qa-report", "enroll");
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "ENROLL.md"), md.join("\n"));
writeFileSync(path.join(dir, "enroll.json"), JSON.stringify({ checkedOn: today, results }, null, 2));
console.log(md.join("\n"));
process.exitCode = bad.length ? 1 : 0;

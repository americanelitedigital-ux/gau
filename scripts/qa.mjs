// Quality checks on the built site in /out. Run: npm run qa   (after npm run build)
//
//  1. Link check: every internal link and in-page anchor in every page resolves.
//  2. Browser checks (Microsoft Edge, headless) on key pages at phone, tablet and desktop widths:
//     page loads, no browser errors, no sideways scrolling, accessibility scan (axe-core, WCAG 2.2 A/AA).
//  3. Feature checks: search, school filter, hero search, Schools menu, mobile menu, review-marks switch,
//     browser-tab icons.
//
// Results: qa-report/REPORT.md and screenshots in qa-report/screens/. Nothing leaves this computer.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
const reportDir = path.join(root, "qa-report");
const PORT = 4174;
const BASE = `http://localhost:${PORT}`;
const require = createRequire(import.meta.url);

if (!existsSync(out)) {
  console.error('No "out" folder. Run "npm run build" first.');
  process.exit(1);
}
rmSync(reportDir, { recursive: true, force: true });
mkdirSync(path.join(reportDir, "screens"), { recursive: true });

const lines = [];
const log = (s = "") => {
  lines.push(s);
  console.log(s);
};
let failures = 0;

// ---------- 1. Link check ----------
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : f.endsWith(".html") ? [p] : [];
  });
}
const files = htmlFiles(out);
const idsByFile = new Map(files.map((f) => [f, new Set([...readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const broken = [];
let linkCount = 0;
for (const file of files) {
  const html = readFileSync(file, "utf8");
  for (const m of html.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (/^(https?:|mailto:|tel:)/.test(href) || href.startsWith("/_next/")) continue;
    linkCount++;
    const [pathPart, hash] = href.split("#");
    const clean = pathPart.split("?")[0];
    let target = file;
    if (clean) {
      const rel = clean.startsWith("/") ? clean : path.posix.join(path.relative(out, path.dirname(file)).replaceAll("\\", "/"), clean);
      const p = path.join(out, rel);
      target = [p, path.join(p, "index.html"), p + ".html"].find((x) => existsSync(x) && statSync(x).isFile());
      if (!target) {
        broken.push(`${path.relative(out, file)} -> ${href}`);
        continue;
      }
    }
    if (hash && target.endsWith(".html") && !idsByFile.get(target)?.has(hash)) broken.push(`${path.relative(out, file)} -> ${href} (missing #${hash})`);
  }
}
// Which build is in /out: staging pages carry a no-index tag, production pages do not
const STAGING = /<meta name="robots" content="noindex/.test(readFileSync(path.join(out, "index.html"), "utf8"));
const MODE = STAGING ? "staging" : "production";
const courseData = JSON.parse(readFileSync(path.join(root, "content", "courses.json"), "utf8")).courses;
const kajabiCourse = courseData.find((c) => c.slug === "aeu-telehealth-program-operations");

log("# GAU website quality report");
log(`\nRun on ${new Date().toISOString().slice(0, 16).replace("T", " ")} against the ${MODE} build in /out.\n`);
log("## 1. Link check");
log(`- Pages scanned: ${files.length}`);
log(`- Internal links checked: ${linkCount}`);
log(`- Broken: ${[...new Set(broken)].length}`);
[...new Set(broken)].slice(0, 30).forEach((b) => log(`  - ${b}`));
if (broken.length) failures++;

// ---------- Start a local server for the browser checks ----------
const server = spawn(process.execPath, [path.join(root, "scripts", "preview.mjs")], { env: { ...process.env, PORT: String(PORT) }, stdio: "pipe" });
await new Promise((resolve) => server.stdout.on("data", (d) => String(d).includes("Preview") && resolve()));

const { chromium } = require("playwright-core");
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const browser = await chromium.launch({ channel: "msedge", headless: true });

const PAGES = [
  "/", "/courses/", "/courses/guhs-mapping-who-owns-what/", "/courses/aeu-telehealth-program-operations/",
  "/courses/weekend-ai-workflow-implementation-specialist/", "/courses/lion-pride-leadership-certification/", "/programs/", "/weekend-university/", "/free-education/", "/schools/",
  ...JSON.parse(readFileSync(path.join(root, "content", "pages.json"), "utf8")).pages.filter((p) => STAGING || p.status === "approved").map((p) => `/${p.slug}/`),
  "/schools/aeu/", "/schools/iulhd/", "/schools/aeit/", "/schools/aacela/", "/schools/guhs/", "/schools/psm/",
  "/admissions/", "/online-learning/", "/about/", "/institutions/", "/sign-in/", "/contact/",
  "/legal/disclosures/", "/legal/terms/", "/legal/privacy/", "/legal/refunds/", "/legal/accessibility/",
  ...(STAGING ? ["/review/"] : []),
];
const WIDTHS = [
  ["phone", 390, 844],
  ["tablet", 820, 1180],
  ["desktop", 1440, 900],
];

log("\n## 2. Page checks (phone 390px, tablet 820px, desktop 1440px)");
log("\n| Page | Loads | Browser errors | Sideways scroll | Accessibility issues (desktop) |");
log("|---|---|---|---|---|");
const axeDetails = [];
const imageRows = [];
for (const url of PAGES) {
  let loads = true;
  const errors = [];
  const overflow = [];
  let axeCount = "n/a";
  for (const [name, w, h] of WIDTHS) {
    // Reduced motion: scroll fade-ins are skipped, so the scan measures sections in their final, fully shown state
    const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && errors.push(`${name}: ${m.text()}`));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${name}: HTTP ${r.status()} ${r.url().replace(BASE, "")}`));
    const res = await page.goto(BASE + url, { waitUntil: "networkidle" });
    if (!res || res.status() !== 200) loads = false;
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > w) overflow.push(`${name} ${sw}px`);
    if (name !== "tablet") {
      // Images: scroll through the page so lazy images load, then check each one
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle");
      const img = await page.evaluate(() => {
        // Photos need alt text; logos (data-logo) are decorative beside the name they belong to, so their alt is empty
        const imgs = [...document.querySelectorAll("main img:not([data-logo])")];
        // Seals in closed menus load only when opened (checked separately in the Schools menu feature check)
        const logos = [...document.querySelectorAll("img[data-logo]")].filter((i) => i.checkVisibility());
        return {
          count: imgs.length,
          logos: logos.length,
          broken: [...imgs, ...logos].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute("src")),
          noAlt: imgs.filter((i) => !i.getAttribute("alt")).length,
          illustrations: document.querySelectorAll("main [data-art]").length,
          chosenFiles: [...imgs, ...logos].map((i) => new URL(i.currentSrc || i.src).pathname),
        };
      });
      // Size of the files the browser actually chose for this screen width
      img.kb = Math.round(
        img.chosenFiles.reduce((a, p) => a + (existsSync(path.join(out, p)) ? statSync(path.join(out, p)).size : 0), 0) / 1024,
      );
      img.chosen = img.chosenFiles.filter((p) => /-900\.webp$/.test(p)).length;
      // Screenshot after the scroll-through, so lazy-loaded photos appear in it
      const shot = (url === "/" ? "home" : url.replace(/^\/|\/$/g, "").replaceAll("/", "_")) + `-${name}.png`;
      await page.screenshot({ path: path.join(reportDir, "screens", shot), fullPage: name === "desktop" });
      if (img.broken.length || img.noAlt || img.illustrations) failures++;
      imageRows.push(
        `| ${url} | ${name} | ${img.count} | ${img.logos} | ${img.broken.length ? img.broken.join(", ") : 0} | ${img.noAlt} | ${img.illustrations} | ${img.kb} | ${img.chosen} |`,
      );
    }
    if (name === "desktop") {
      await page.addScriptTag({ content: axeSource });
      const result = await page.evaluate(async () =>
        axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }),
      );
      axeCount = String(result.violations.length);
      for (const v of result.violations) axeDetails.push(`${url}: [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element${v.nodes.length === 1 ? "" : "s"})`);
    }
    await page.close();
  }
  if (!loads || errors.length || overflow.length || axeCount !== "0") failures++;
  log(`| ${url} | ${loads ? "yes" : "NO"} | ${errors.length ? errors.slice(0, 2).join("; ") : "none"} | ${overflow.length ? overflow.join(", ") : "none"} | ${axeCount} |`);
}
if (axeDetails.length) {
  log("\nAccessibility issues found:");
  axeDetails.forEach((d) => log(`- ${d}`));
}

log("\n### Images (phone and desktop)");
log("\nEvery photo and logo must load, every photo must have alt text, and no illustration may remain. Logos are the GAU and school seals (decorative, beside their names). \"Small files\" = images the browser chose at 900px.");
log("\n| Page | Width | Photos | Logos | Broken | Missing alt | Illustrations left | Image KB loaded | Small files |");
log("|---|---|---|---|---|---|---|---|---|");
imageRows.forEach((r) => log(r));

// ---------- 3. Feature checks ----------
log("\n## 3. Feature checks");
const checks = [];
async function check(name, fn) {
  try {
    const detail = await fn();
    checks.push(`- PASS ${name}${detail ? `: ${detail}` : ""}`);
  } catch (e) {
    failures++;
    checks.push(`- FAIL ${name}: ${e.message.split("\n")[0]}`);
  }
}
const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await check("404 page for an unknown address", async () => {
  const r = await desk.goto(BASE + "/no-such-page/");
  if (r.status() !== 404) throw new Error(`status ${r.status()}`);
  if (!(await desk.getByRole("heading", { name: /couldn.t find/i }).count())) throw new Error("404 heading missing");
});
await check("Catalog search finds courses", async () => {
  await desk.goto(BASE + "/courses/", { waitUntil: "networkidle" });
  await desk.getByRole("searchbox", { name: /search courses/i }).fill("handoffs");
  const text = await desk.locator("[aria-live=polite]").first().innerText();
  if (!/^\d+ of \d+ courses match/.test(text) || text.startsWith("0 ")) throw new Error(text);
  return text;
});
await check("Catalog school filter from a link (?school=guhs)", async () => {
  await desk.goto(BASE + "/courses/?school=guhs", { waitUntil: "networkidle" });
  const text = await desk.locator("[aria-live=polite]").first().innerText();
  if (!text.startsWith("5 of")) throw new Error(text);
  return text;
});
await check("Home search box sends the query to the catalog", async () => {
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  await desk.locator("#hero-q").fill("decision rights");
  await Promise.all([desk.waitForURL(/\/courses\/\?q=decision/), desk.getByRole("button", { name: "Search", exact: true }).click()]);
  await desk.waitForLoadState("networkidle");
  const text = await desk.locator("[aria-live=polite]").first().innerText();
  if (text.startsWith("0 ")) throw new Error(text);
  return text;
});
await check("Every menu link opens a page, and links to a section find that section", async () => {
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  const hrefs = await desk.evaluate(() => [...new Set([...document.querySelectorAll("header a[href^='/']")].map((a) => a.getAttribute("href")))]);
  for (const href of hrefs) {
    const [page, id] = href.split("#");
    const r = await desk.request.get(BASE + page);
    if (!r.ok()) throw new Error(`${href}: ${r.status()}`);
    if (id && !(await r.text()).includes(`id="${id}"`)) throw new Error(`${href}: no section "${id}"`);
  }
  return `${hrefs.length} links`;
});
await check("Student portal links: menu, footer, sign-in, help and verification pages", async () => {
  const portal = "https://portal.globalallieduniversities.com";
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  if (!(await desk.locator(`header a[href='${portal}']`).count())) throw new Error("not in the menu");
  if (!(await desk.locator(`footer a[href='${portal}']`).count())) throw new Error("not in the footer");
  for (const [url, href] of [["/sign-in/", portal], ["/help/", portal], ["/credential-verification/", `${portal}/verify`], ["/certificates/", `${portal}/verify`]]) {
    await desk.goto(BASE + url, { waitUntil: "networkidle" });
    if (!(await desk.locator(`main a[href='${href}']`).count())) throw new Error(`${url}: no link to ${href}`);
  }
});
// Image sliders (src/components/image-carousel.tsx): home illustration gallery and online learning photos
const activeSlide = (p, sel) => p.locator(`${sel} [aria-roledescription=slide]`).evaluateAll((els) => els.findIndex((e) => e.dataset.active === "true"));
await check("Image slider: arrows, dots, keyboard and pause work; only nearby pictures load", async () => {
  const sel = "[aria-roledescription=carousel][aria-label='Campus illustrations']";
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  const slider = desk.locator(sel);
  const slides = await slider.locator("[aria-roledescription=slide]").count();
  if (slides !== 10) throw new Error(`${slides} slides, expected 10`);
  // Every slide is an AI illustration, so every one carries the visible tag
  const tags = await slider.locator("[aria-roledescription=slide] span", { hasText: /^Illustration$/ }).count();
  if (tags !== slides) throw new Error(`${tags} Illustration tags for ${slides} slides`);
  const imgsBefore = await slider.locator("img").count();
  if (imgsBefore > 3) throw new Error(`${imgsBefore} pictures loaded before the slider moved (expected 3 at most)`);
  await slider.scrollIntoViewIfNeeded();
  await slider.getByRole("button", { name: "Next slide" }).click();
  if ((await activeSlide(desk, sel)) !== 1) throw new Error("Next did not move to slide 2");
  await slider.getByRole("button", { name: "Previous slide" }).click();
  if ((await activeSlide(desk, sel)) !== 0) throw new Error("Previous did not move back to slide 1");
  await slider.getByRole("button", { name: /^Show slide 5 of 10/ }).click();
  if ((await activeSlide(desk, sel)) !== 4) throw new Error("Dot 5 did not show slide 5");
  await slider.getByRole("button", { name: "Next slide" }).focus();
  await desk.keyboard.press("ArrowRight");
  if ((await activeSlide(desk, sel)) !== 5) throw new Error("Right arrow key did not move to slide 6");
  await desk.keyboard.press("ArrowLeft");
  if ((await activeSlide(desk, sel)) !== 4) throw new Error("Left arrow key did not move back");
  await slider.getByRole("button", { name: "Pause slideshow" }).click();
  if ((await slider.getAttribute("data-running")) !== "false") throw new Error("still playing after Pause");
  await slider.getByRole("button", { name: "Play slideshow" }).click();
  return `${slides} slides, ${imgsBefore} pictures loaded at first`;
});
await check("Image slider plays on its own, and stops for reduced motion", async () => {
  const sel = "[aria-roledescription=carousel][aria-label='Studying online']";
  await desk.goto(BASE + "/online-learning/", { waitUntil: "networkidle" });
  await desk.locator(sel).scrollIntoViewIfNeeded();
  await desk.mouse.move(5, 5); // pointer away from the slider, which pauses while pointed at
  await desk.evaluate(() => document.activeElement?.blur()); // no keyboard focus inside it either
  const start = await activeSlide(desk, sel);
  await desk.waitForTimeout(7200);
  const later = await activeSlide(desk, sel);
  if (later === start) throw new Error("did not move on after 7 seconds");
  const calm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await calm.goto(BASE + "/online-learning/", { waitUntil: "networkidle" });
  await calm.locator(sel).scrollIntoViewIfNeeded();
  const label = await calm.locator(`${sel} button[aria-label$='slideshow']`).getAttribute("aria-label");
  await calm.close();
  if (label !== "Play slideshow") throw new Error(`with reduced motion the button says "${label}"`);
  return `moved from slide ${start + 1} to ${later + 1}`;
});
await check("Image slider swipes on a phone", async () => {
  const sel = "[aria-roledescription=carousel][aria-label='Campus illustrations']";
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await mobile.goto(BASE + "/", { waitUntil: "networkidle" });
  const stage = mobile.locator(`${sel} > div`).first();
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  const y = box.y + box.height / 2;
  await mobile.mouse.move(box.x + box.width * 0.8, y);
  await mobile.mouse.down();
  await mobile.mouse.move(box.x + box.width * 0.2, y, { steps: 6 });
  await mobile.mouse.up();
  const after = await activeSlide(mobile, sel);
  await mobile.close();
  if (after !== 1) throw new Error(`swipe left showed slide ${after + 1}, expected 2`);
});
await check("Homepage ends with Dr. Davidson's AI disclaimer in font size 9", async () => {
  const text = JSON.parse(readFileSync(path.join(root, "content", "home.json"), "utf8")).aiNotice.text;
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  const last = await desk.evaluate(() => {
    const ps = [...document.querySelectorAll("main p")].filter((p) => p.checkVisibility());
    const p = ps[ps.length - 1];
    return { text: p.textContent.trim(), size: getComputedStyle(p).fontSize };
  });
  if (last.text !== text) throw new Error(`last line is "${last.text.slice(0, 60)}"`);
  if (last.size !== "12px") throw new Error(`font size ${last.size}, expected 9pt (12px)`);
  return "9pt";
});
await check("Link previews and canonical addresses: each page has its own", async () => {
  const course = JSON.parse(readFileSync(path.join(root, "content", "courses.json"), "utf8")).courses[0].slug;
  const paths = ["/", "/about/", "/schools/", "/schools/aeu/", "/alliance/", "/legal/privacy/", `/courses/${course}/`];
  for (const p of paths) {
    await desk.goto(BASE + p, { waitUntil: "domcontentloaded" });
    const head = await desk.evaluate(() => {
      const m = (sel) => document.querySelector(sel)?.getAttribute("content") ?? document.querySelector(sel)?.getAttribute("href") ?? null;
      return { canonical: m('link[rel="canonical"]'), url: m('meta[property="og:url"]'), title: m('meta[property="og:title"]'), image: m('meta[property="og:image"]'), card: m('meta[name="twitter:card"]'), title2: document.title };
    });
    const want = "https://globalallieduniversities.com" + p;
    if (head.canonical !== want || head.url !== want) throw new Error(`${p}: canonical ${head.canonical}, og:url ${head.url}`);
    if (!head.title || !head.image?.endsWith("/og/gau-share.png") || head.card !== "summary_large_image") throw new Error(`${p}: preview tags missing`);
  }
  const img = await desk.request.get(BASE + "/og/gau-share.png");
  if (img.status() !== 200) throw new Error(`share image answered ${img.status()}`);
  // Structured data: GAU on the home page, the course on a course page
  await desk.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  const org = JSON.parse(await desk.locator('script[type="application/ld+json"]').first().textContent());
  if (org[0]["@type"] !== "EducationalOrganization") throw new Error("no organization data on the home page");
  await desk.goto(BASE + `/courses/${course}/`, { waitUntil: "domcontentloaded" });
  const c = JSON.parse(await desk.locator('script[type="application/ld+json"]').first().textContent());
  if (c["@type"] !== "Course" || !c.offers?.url) throw new Error("no course data on the course page");
  return `${paths.length} pages`;
});
await check("All GAU institutions are listed the same way on the home, schools and alliance pages", async () => {
  const groups = JSON.parse(readFileSync(path.join(root, "content", "home.json"), "utf8")).structure.groups;
  const names = groups.flatMap((g) => g.items.map((i) => i.name));
  for (const url of ["/", "/schools/", "/alliance/"]) {
    await desk.goto(BASE + url, { waitUntil: "networkidle" });
    const found = await desk.locator("#family li span.font-semibold").allTextContents();
    const missing = names.filter((n) => !found.includes(n));
    if (missing.length || found.length !== names.length) throw new Error(`${url}: ${found.length} names, missing ${missing.join(", ")}`);
    // The total counts up once it scrolls into view
    await desk.locator("#family .text-5xl").scrollIntoViewIfNeeded();
    await desk.waitForFunction((n) => document.querySelector("#family .text-5xl")?.textContent?.trim() === n, String(names.length), { timeout: 5000 });
  }
  return `${names.length} institutions on 3 pages`;
});
await check("Pages with a picture beside the title: illustrations carry their tag", async () => {
  const media = JSON.parse(readFileSync(path.join(root, "content", "media.json"), "utf8")).slots;
  const pages = JSON.parse(readFileSync(path.join(root, "content", "pages.json"), "utf8")).pages.filter((p) => p.image && (STAGING || p.status === "approved"));
  for (const p of pages) {
    const slot = media.find((m) => m.id === p.image);
    await desk.goto(BASE + `/${p.slug}/`, { waitUntil: "networkidle" });
    const img = desk.locator(`main img[src='/images/${slot.file}']`);
    if (!(await img.count())) throw new Error(`/${p.slug}/: picture ${slot.file} missing`);
    if (!(await img.first().evaluate((i) => i.complete && i.naturalWidth > 0))) throw new Error(`/${p.slug}/: picture did not load`);
    if (slot.label && !(await desk.locator("main span", { hasText: new RegExp(`^${slot.label}$`) }).count()))
      throw new Error(`/${p.slug}/: no "${slot.label}" tag`);
  }
  return `${pages.length} pages`;
});
await check("Inquiry pages open an email to GAU with a subject", async () => {
  for (const url of ["/partnerships/", "/invite-our-founder/", "/help/"]) {
    await desk.goto(BASE + url, { waitUntil: "networkidle" });
    const href = await desk.getByRole("link", { name: "Write an email" }).getAttribute("href");
    if (!/^mailto:info@globalallieduniversities\.com\?subject=\S+&body=\S+$/.test(href ?? "")) throw new Error(`${url}: ${href}`);
  }
});
if (!STAGING)
  await check("Draft policies are not on the live site", async () => {
    for (const url of ["/academic-integrity/", "/quality-assurance/", "/nondiscrimination/", "/intellectual-property/"]) {
      const r = await desk.request.get(BASE + url);
      if (r.status() !== 404) throw new Error(`${url}: ${r.status()}`);
    }
  });
await check("Dropdowns open one at a time, and Escape returns focus", async () => {
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  const about = desk.getByRole("button", { name: "About us" });
  const education = desk.getByRole("button", { name: "Our education" });
  await about.click();
  await education.click();
  if ((await about.getAttribute("aria-expanded")) !== "false") throw new Error("two menus open");
  if (!(await desk.locator("header").getByRole("link", { name: "Weekend University" }).first().isVisible())) throw new Error("menu links not visible");
  await desk.keyboard.press("Escape");
  if ((await education.getAttribute("aria-expanded")) !== "false") throw new Error("still open after Escape");
  if (!(await education.evaluate((el) => el === document.activeElement))) throw new Error("focus lost");
});
await check("Institutions menu opens and lists every school", async () => {
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  await desk.getByRole("button", { name: "Our institutions" }).click();
  const n = await desk.locator("header [id] a[href^='/schools/']:visible").count();
  if (n < 6) throw new Error(`${n} links`);
  // Each school shows its seal (lazy-loaded when the menu opens); the header shows the GAU seal
  await desk
    .waitForFunction(() => [...document.querySelectorAll("header [id] a[href^='/schools/'] img[data-logo]")].every((i) => i.complete), null, { timeout: 5000 })
    .catch(() => {});
  const seals = await desk.evaluate(() =>
    [...document.querySelectorAll("header [id] a[href^='/schools/'] img[data-logo]")].filter((i) => i.complete && i.naturalWidth > 0).length,
  );
  if (seals < 6) throw new Error(`${seals} of 6 school seals loaded`);
  if (!(await desk.locator("header a[href='/'] img[data-logo]").count())) throw new Error("GAU seal missing in header");
  await desk.keyboard.press("Escape");
  return `${n} school links, ${seals} seals`;
});
if (STAGING)
  await check("Review-marks switch hides staging markers", async () => {
    await desk.getByRole("button", { name: /hide review marks/i }).click();
    const hidden = await desk.evaluate(() => document.documentElement.classList.contains("hide-review"));
    if (!hidden) throw new Error("class not set");
  });
await check("Course page enroll button points to the platform", async () => {
  await desk.goto(BASE + "/courses/guhs-mapping-who-owns-what/", { waitUntil: "networkidle" });
  const href = await desk.getByRole("link", { name: /enroll on thinkific/i }).getAttribute("href");
  if (!href?.startsWith("https://professor-daniel-s-site.thinkific.com/courses/guhs-mapping-who-owns-what")) throw new Error(href);
});
await check("Kajabi course button goes to the offer the store's own card links to", async () => {
  await desk.goto(BASE + "/courses/aeu-telehealth-program-operations/", { waitUntil: "networkidle" });
  const href = await desk.getByRole("link", { name: /enroll on kajabi/i }).getAttribute("href");
  if (!kajabiCourse?.offerUrl || href !== kajabiCourse.offerUrl) throw new Error(`${href}, expected ${kajabiCourse?.offerUrl}`);
  return href;
});
await check("Free course shows Free and an enroll-free button", async () => {
  await desk.goto(BASE + "/courses/lion-pride-leadership-certification/", { waitUntil: "networkidle" });
  if (!(await desk.getByText("Free", { exact: true }).count())) throw new Error("no Free price");
  await desk.getByRole("link", { name: /enroll free on thinkific/i }).waitFor({ timeout: 3000 });
});
if (STAGING)
  await check("Staging pages tell search engines not to index", async () => {
    const robots = await desk.locator('meta[name="robots"]').getAttribute("content");
    if (!/noindex/.test(robots ?? "")) throw new Error(robots);
  });
else
  await check("Production pages may be indexed; robots.txt points to the sitemap", async () => {
    if (await desk.locator('meta[name="robots"]').count()) throw new Error("a robots meta tag is still on the page");
    const robots = await (await desk.request.get(BASE + "/robots.txt")).text();
    if (!/Allow: \//.test(robots) || !/Sitemap: https:\/\/globalallieduniversities\.com\/sitemap\.xml/.test(robots)) throw new Error(robots);
    if (await desk.locator(".pending-box, .review-only").count()) throw new Error("review markers on a production page");
  });
await check("Contact details and policy links in the footer", async () => {
  for (const href of ["mailto:info@globalallieduniversities.com", "tel:+13107666600", "/legal/terms/", "/legal/privacy/", "/legal/refunds/", "/legal/accessibility/"])
    if (!(await desk.locator(`footer a[href='${href}']`).count())) throw new Error(`footer link ${href} missing`);
});
await check("Browser-tab and home-screen icons (GAU seal) load", async () => {
  const icons = await desk.evaluate(() =>
    [...document.querySelectorAll("link[rel='icon'], link[rel='apple-touch-icon']")].map((l) => `${l.rel} ${l.getAttribute("href")}`),
  );
  for (const want of [/^icon \/favicon\.ico/, /^icon \/icon\.png/, /^apple-touch-icon \/apple-icon\.png/]) {
    const found = icons.find((i) => want.test(i));
    if (!found) throw new Error(`missing ${want} (found: ${icons.join(", ") || "none"})`);
    const r = await desk.request.get(BASE + found.split(" ")[1]);
    if (!r.ok() || !/^image\//.test(r.headers()["content-type"] ?? "")) throw new Error(`${found}: ${r.status()} ${r.headers()["content-type"]}`);
  }
  return `${icons.length} icons`;
});
const FORM_SHOWN = STAGING || process.env.NEXT_PUBLIC_CONTACT_FORM === "live";
if (!FORM_SHOWN)
  await check("Contact page shows email and phone, and no form until the form is live", async () => {
    await desk.goto(BASE + "/contact/", { waitUntil: "networkidle" });
    if (await desk.locator("form").filter({ has: desk.getByRole("button", { name: "Send message" }) }).count()) throw new Error("form shown");
    if (!(await desk.locator("main a[href='mailto:info@globalallieduniversities.com']").count())) throw new Error("email link missing");
  });
else await check("Contact form checks the fields, then answers in test mode", async () => {
  await desk.goto(BASE + "/contact/", { waitUntil: "networkidle" });
  const send = desk.getByRole("button", { name: "Send message" });
  await send.click();
  const errors = await desk.locator("form [id$='-error']").count();
  if (errors !== 4) throw new Error(`${errors} field errors shown for an empty form, expected 4`);
  const focused = await desk.evaluate(() => document.activeElement?.getAttribute("name"));
  if (focused !== "name") throw new Error(`focus on ${focused}, expected the first invalid field`);
  await desk.getByLabel(/^Your name/).fill("QA check");
  await desk.getByLabel(/^Email address/).fill("qa@example.com");
  await desk.getByLabel(/^Topic/).selectOption("courses");
  await desk.getByLabel(/^Message/).fill("Automated quality check of the contact form.");
  await desk.waitForTimeout(3200); // the server refuses forms sent within 3 seconds of opening
  const [res] = await Promise.all([desk.waitForResponse((r) => r.url().includes("/api/contact")), send.click()]);
  const body = await res.json();
  if (res.status() !== 200 || body.mode !== "test") throw new Error(`server answered ${res.status()} ${JSON.stringify(body)}`);
  await desk.getByText(/passed every check/).waitFor({ timeout: 3000 });
  return "4 field errors for an empty form, then accepted in test mode (nothing sent)";
});

// "Ask GAU" (backend B6): the free search by default. QA asks one question in "basic" and "test" mode (no AI
// call). In "on" mode QA only opens and closes the panel, so it never spends money.
const ASSISTANT_SHOWN = /Ask GAU/.test(readFileSync(path.join(out, "index.html"), "utf8"));
if (!ASSISTANT_SHOWN)
  await check("Ask GAU is hidden when switched off; its function loads the approved content", async () => {
    await desk.goto(BASE + "/", { waitUntil: "networkidle" });
    if (await desk.getByRole("button", { name: "Ask GAU" }).count()) throw new Error("chat button shown");
    const status = await (await desk.request.get(BASE + "/api/assistant/")).json();
    if (status.mode !== "off" || !(status.courses > 0)) throw new Error(`function answered ${JSON.stringify(status)}`);
    return `mode off, ${status.courses} approved courses loaded`;
  });
else
  await check("Ask GAU opens, answers and closes with Escape", async () => {
    await desk.goto(BASE + "/courses/", { waitUntil: "networkidle" });
    const { mode } = await (await desk.request.get(BASE + "/api/assistant/")).json();
    const launcher = desk.getByRole("button", { name: "Ask GAU" });
    await launcher.click();
    const dialog = desk.getByRole("dialog", { name: "Ask about GAU courses" });
    await dialog.waitFor();
    if (!(await dialog.getByLabel("Your question").evaluate((el) => el === document.activeElement)))
      throw new Error("question box not focused on open");
    if (mode === "test") {
      await dialog.getByRole("button", { name: "Which courses are free?" }).click();
      await dialog.getByText(/^Test mode: this is a sample reply/).waitFor({ timeout: 5000 });
    }
    if (mode === "basic") {
      if (await dialog.getByText(/\bAI\b/).count()) throw new Error("the free version must not be described as AI");
      await dialog.getByRole("button", { name: "What is the refund policy?" }).click();
      await dialog.getByText(/Exchange only, no refunds/).waitFor({ timeout: 5000 });
    }
    await desk.keyboard.press("Escape");
    await launcher.waitFor();
    if ((await desk.evaluate(() => document.activeElement?.textContent?.trim())) !== "Ask GAU")
      throw new Error("focus not returned to the chat button");
    if (mode === "basic") return "refund question answered from the FAQ (free version, no AI)";
    return mode === "test" ? "sample reply in test mode (no AI call)" : `mode ${mode}: opened and closed only (no question sent)`;
  });
const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
await check("Mobile menu opens and closes", async () => {
  await phone.goto(BASE + "/", { waitUntil: "networkidle" });
  await phone.getByRole("button", { name: /open menu/i }).click();
  const menu = phone.locator("header nav:visible");
  if (!(await menu.getByRole("link", { name: "Enroll now" }).isVisible())) throw new Error("menu links not visible");
  await menu.locator("summary", { hasText: "Our education" }).click();
  if (!(await menu.getByRole("link", { name: "Programs by topic" }).isVisible())) throw new Error("section did not open");
  await phone.getByRole("button", { name: /close menu/i }).click();
});
checks.forEach((c) => log(c));

await browser.close();
server.kill();

log(`\n## Summary\n\n${failures ? `${failures} check group(s) need attention.` : "All checks passed."}`);
writeFileSync(path.join(reportDir, "REPORT.md"), lines.join("\n") + "\n");
console.log(`\nReport written to qa-report/REPORT.md`);
process.exit(failures ? 1 : 0);

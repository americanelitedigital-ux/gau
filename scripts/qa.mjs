// Quality checks on the built site in /out. Run: npm run qa   (after npm run build)
//
//  1. Link check: every internal link and in-page anchor in every page resolves.
//  2. Browser checks (Microsoft Edge, headless) on key pages at phone, tablet and desktop widths:
//     page loads, no browser errors, no sideways scrolling, accessibility scan (axe-core, WCAG 2.2 A/AA).
//  3. Feature checks: search, school filter, hero search, Schools menu, mobile menu, review-marks switch,
//     browser-tab icons.
//
// To save time the two halves can run side by side: QA_PART=pages (1 and 2) and QA_PART=features (3); each writes its
// own report in qa-report/pages/ or qa-report/features/.
//
// Results: qa-report/REPORT.md and screenshots in qa-report/screens/. Nothing leaves this computer.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
const PART = process.env.QA_PART; // "pages", "features" or unset for everything
const reportDir = path.join(root, "qa-report", PART ?? "");
const PORT = PART === "features" ? 4175 : 4174;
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
// Like a visitor's own browser: no sound before the first click
const browser = await chromium.launch({ channel: "msedge", headless: true, args: ["--autoplay-policy=document-user-activation-required"] });

const PAGES = [
  "/", "/courses/", "/courses/guhs-mapping-who-owns-what/", "/courses/aeu-telehealth-program-operations/",
  "/courses/weekend-ai-workflow-implementation-specialist/", "/courses/lion-pride-leadership-certification/", "/programs/", "/weekend-university/", "/free-education/", "/schools/",
  ...JSON.parse(readFileSync(path.join(root, "content", "pages.json"), "utf8")).pages.filter((p) => STAGING || p.status === "approved").map((p) => `/${p.slug}/`),
  "/schools/aeu/", "/schools/iulhd/", "/schools/aeit/", "/schools/aacela/", "/schools/guhs/", "/schools/psm/",
  "/gallery/", "/admissions/", "/online-learning/", "/about/", "/institutions/", "/sign-in/", "/contact/",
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
const pageRows = [];
async function checkPage(url, order) {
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
        // Ask for any picture the scroll passed too quickly, so a slow computer is not mistaken for a broken file
        document.querySelectorAll("img[loading=lazy]").forEach((i) => i.checkVisibility() && (i.loading = "eager"));
      });
      await page.waitForFunction(() => [...document.images].every((i) => i.complete || !i.checkVisibility()), null, { timeout: 45000 }).catch(() => {});
      const img = await page.evaluate(() => {
        // Photos need alt text; logos (data-logo) are decorative beside the name they belong to, so their alt is empty
        const imgs = [...document.querySelectorAll("main img:not([data-logo])")];
        // Seals in closed menus load only when opened (checked separately in the Schools menu feature check)
        const logos = [...document.querySelectorAll("img[data-logo]")].filter((i) => i.checkVisibility());
        return {
          count: imgs.length,
          logos: logos.length,
          broken: [...imgs, ...logos].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute("src")),
          // data-double: the sharp copy laid over a gallery picture that already has its alt text
          noAlt: imgs.filter((i) => !i.getAttribute("alt") && !i.closest("[aria-hidden=true], [data-double]")).length,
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
      imageRows.push([
        order,
        `| ${url} | ${name} | ${img.count} | ${img.logos} | ${img.broken.length ? img.broken.join(", ") : 0} | ${img.noAlt} | ${img.illustrations} | ${img.kb} | ${img.chosen} |`,
      ]);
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
  pageRows[order] = `| ${url} | ${loads ? "yes" : "NO"} | ${errors.length ? errors.slice(0, 2).join("; ") : "none"} | ${overflow.length ? overflow.join(", ") : "none"} | ${axeCount} |`;
}
// Three pages at a time
const queue = PART === "features" ? [] : PAGES.map((url, order) => [url, order]);
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await checkPage(...next);
  }),
);
pageRows.forEach((r) => log(r));
if (axeDetails.length) {
  log("\nAccessibility issues found:");
  axeDetails.forEach((d) => log(`- ${d}`));
}

log("\n### Images (phone and desktop)");
log("\nEvery photo and logo must load, every photo must have alt text, and no illustration may remain. Logos are the GAU and school seals (decorative, beside their names). \"Small files\" = images the browser chose at 900px.");
log("\n| Page | Width | Photos | Logos | Broken | Missing alt | Illustrations left | Image KB loaded | Small files |");
log("|---|---|---|---|---|---|---|---|---|");
imageRows.sort((a, b) => a[0] - b[0]).forEach(([, row]) => log(row));

// ---------- 3. Feature checks ----------
log("\n## 3. Feature checks");
const checks = [];
async function check(name, fn) {
  if (PART === "pages") return;
  try {
    const detail = await fn();
    checks.push(`- PASS ${name}${detail ? `: ${detail}` : ""}`);
  } catch (e) {
    failures++;
    checks.push(`- FAIL ${name}: ${e.message.split("\n")[0]}`);
  }
}
const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
// Music has checks of its own; here it would keep the network busy and "networkidle" would never come
await desk.addInitScript(() => localStorage.setItem("gau-music", "off"));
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
// Illustration gallery (src/components/gallery-stage.tsx)
const galleryData = JSON.parse(readFileSync(path.join(root, "content", "gallery.json"), "utf8"));
const galleryItems = galleryData.chapters.flatMap((c) => c.items);
const galleryName = (p) => p.locator("[data-gallery] [data-picture-name]").textContent();
await check("Gallery: every picture supplied is on the gallery page with its name, its tag and a working file", async () => {
  await desk.goto(BASE + "/gallery/", { waitUntil: "networkidle" });
  const shown = await desk.locator("main ul button").evaluateAll((bs) => bs.map((b) => ({ name: b.lastElementChild.textContent.trim(), src: b.querySelector("img").getAttribute("src"), tag: b.querySelector("span span").textContent.trim(), plaque: b.querySelector(".gallery-plaque img") ? b.querySelector(".gallery-plaque").textContent.trim() : "" })));
  if (shown.length !== galleryItems.length) throw new Error(`${shown.length} pictures, expected ${galleryItems.length}`);
  for (const [i, item] of galleryItems.entries()) {
    if (shown[i].name !== item.name) throw new Error(`"${shown[i].name}" shown, expected "${item.name}"`);
    if (shown[i].tag !== galleryData.tag) throw new Error(`${item.id}: tag missing`);
    if (shown[i].plaque !== "Global Allied Universities") throw new Error(`${item.id}: no plaque with the GAU seal and name`);
  }
  // Both files of every picture really decode in the browser
  const bad = await desk.evaluate(async (files) => {
    const failed = [];
    const queue = [...files];
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (let f = queue.shift(); f; f = queue.shift()) {
        const img = new Image();
        img.src = `/images/${f}`;
        await img.decode().then(() => Math.abs(img.naturalWidth / img.naturalHeight - 16 / 9) > 0.02 && failed.push(`${f} is not 16:9`), () => failed.push(f));
      }
    }));
    return failed;
  }, galleryItems.flatMap((i) => [`${i.file}.webp`, `${i.file}-640.webp`]));
  if (bad.length) throw new Error(`did not load: ${bad.join(", ")}`);
  await desk.locator("main ul button").nth(50).click();
  await desk.waitForFunction((n) => document.querySelector("[data-picture-name]").textContent.trim() === n, galleryItems[50].name, { timeout: 5000 });
  return `${shown.length} pictures, ${galleryItems.length * 2} files`;
});
await check("Gallery: arrows, keyboard, chapters and pause work; only nearby pictures are on the page", async () => {
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  const g = desk.locator("[data-gallery]");
  if (await g.locator("img").count()) throw new Error("gallery pictures loaded before the visitor came near");
  await g.scrollIntoViewIfNeeded();
  await g.locator("figure[data-active] img").first().waitFor();
  const cards = await g.locator("figure").count();
  if (cards !== 5) throw new Error(`${cards} pictures on the page at once, expected 5`);
  if ((await g.locator(".gallery-tag").count()) !== cards) throw new Error("a picture has no AI illustration tag");
  if ((await g.locator(".gallery-plaque img").count()) !== cards) throw new Error("a picture has no plaque with the GAU seal and name");
  const at = async () => Number(await g.getAttribute("data-index"));
  await g.getByRole("button", { name: "Pause the gallery" }).click();
  const start = await at();
  await g.getByRole("button", { name: "Next picture" }).click();
  if ((await at()) !== start + 1) throw new Error("Next did not move on");
  await g.getByRole("button", { name: "Previous picture" }).click();
  if ((await at()) !== start) throw new Error("Previous did not move back");
  await desk.keyboard.press("ArrowRight");
  if ((await at()) !== start + 1) throw new Error("Right arrow key did not move on");
  if ((await g.getAttribute("data-running")) !== "false") throw new Error("still playing after Pause");
  for (const c of galleryData.chapters) {
    await g.getByRole("button", { name: new RegExp(`^${c.title}`) }).click();
    if ((await galleryName(desk)).trim() !== c.items[0].name) throw new Error(`chapter ${c.title} does not start with ${c.items[0].name}`);
  }
  return `${galleryData.chapters.length} chapters`;
});
await check("Gallery plays on its own with real depth, and stays still for reduced motion", async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.locator("[data-gallery]").scrollIntoViewIfNeeded();
  const before = await galleryName(p);
  await p.waitForFunction((n) => document.querySelector("[data-picture-name]").textContent !== n, before, { timeout: 16000 });
  // Waiting pictures hang at different depths (the z part of their 3D position)
  const depths = await p.locator("figure.gallery-card").evaluateAll((els) => els.map((e) => Math.round(new DOMMatrix(getComputedStyle(e).transform).m43)));
  if (new Set(depths).size < 4) throw new Error(`depths ${depths.join(", ")}`);
  await p.close();
  const calm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await calm.goto(BASE + "/", { waitUntil: "networkidle" });
  await calm.locator("[data-gallery]").scrollIntoViewIfNeeded();
  if (!(await calm.getByRole("button", { name: "Play the gallery" }).count())) throw new Error("plays although reduced motion is set");
  if ((await calm.locator("[data-gallery]").getAttribute("data-running")) !== "false") throw new Error("running with reduced motion");
  await calm.close();
  return `depths ${depths.join(", ")}`;
});
await check("Gallery swipes on a phone", async () => {
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await mobile.goto(BASE + "/", { waitUntil: "networkidle" });
  const room = mobile.locator(".gallery-room");
  await room.scrollIntoViewIfNeeded();
  await mobile.getByRole("button", { name: "Pause the gallery" }).click();
  await room.scrollIntoViewIfNeeded();
  const start = Number(await mobile.locator("[data-gallery]").getAttribute("data-index"));
  const box = await room.boundingBox();
  const y = box.y + box.height * 0.4;
  await mobile.mouse.move(box.x + box.width * 0.8, y);
  await mobile.mouse.down();
  await mobile.mouse.move(box.x + box.width * 0.2, y, { steps: 6 });
  await mobile.mouse.up();
  const after = Number(await mobile.locator("[data-gallery]").getAttribute("data-index"));
  await mobile.close();
  if (after !== start + 1) throw new Error(`swipe left showed picture ${after + 1}, expected ${start + 2}`);
});
await check("Dr. Davidson's gallery disclaimer stands directly above the pictures, on the home and gallery pages", async () => {
  const text = JSON.parse(readFileSync(path.join(root, "content", "home.json"), "utf8")).gallery.disclaimer;
  for (const url of ["/", "/gallery/"]) {
    await desk.goto(BASE + url, { waitUntil: "networkidle" });
    const n = await desk.getByText(text, { exact: true }).count();
    if (n !== 1) throw new Error(`${url}: disclaimer shown ${n} times`);
    const gap = await desk.evaluate(() => document.querySelector(".gallery").getBoundingClientRect().top - document.querySelector("[data-gallery-disclaimer]").getBoundingClientRect().bottom);
    if (gap < 0 || gap > 80) throw new Error(`${url}: ${Math.round(gap)}px between the disclaimer and the pictures`);
  }
});
// Music is on by default (client's instruction of 24 Dec 2026). Browsers differ in whether they let a page play before
// the first click, so both cases are tested, each in its own browser.
const musicBrowser = (policy) => chromium.launch({ channel: "msedge", args: [`--autoplay-policy=${policy}`] });
await check("Music, browser that allows it: plays on arrival, carries on to the next page, and stays off once turned off", async () => {
  const own = await musicBrowser("no-user-gesture-required");
  try {
    const p = await (await own.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    const dock = p.locator("button[data-music-dock]");
    const playing = () => p.locator("[data-music-dock] .music-bars[data-playing]").waitFor({ timeout: 8000 });
    await p.goto(BASE + "/", { waitUntil: "load" });
    await playing();
    if (!/ON/.test(await dock.innerText())) throw new Error(`switch reads "${await dock.innerText()}"`);
    await p.locator("header").getByRole("link", { name: "Free education" }).click();
    await p.waitForURL("**/free-education/");
    await playing();
    await dock.click();
    await dock.waitFor({ state: "detached" }); // off: the switch only stays on pages with the gallery
    await p.goto(BASE + "/", { waitUntil: "load" });
    await dock.waitFor();
    await p.waitForTimeout(800);
    if ((await dock.getAttribute("aria-pressed")) !== "false" || !/OFF/.test(await dock.innerText())) throw new Error("on again after the visitor turned it off");
    const tracks = [...readFileSync(path.join(root, "src", "lib", "music.ts"), "utf8").matchAll(/src: "([^"]+)"/g)].map((m) => m[1]);
    for (const f of tracks) if ((await p.request.head(BASE + f)).status() !== 200) throw new Error(`${f} missing`);
    return `${tracks.length} recordings`;
  } finally {
    await own.close();
  }
});
await check("Music, browser that blocks it: a Start music button, nothing downloaded, and it begins at the first click", async () => {
  const own = await musicBrowser("document-user-activation-required");
  try {
    const p = await (await own.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    const files = [];
    p.on("request", (r) => /\.mp3/.test(r.url()) && files.push(r.url()));
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.locator("[data-music-dock][data-invite]", { hasText: "Start music" }).waitFor({ timeout: 5000 });
    if (files.length) throw new Error("music downloaded although the browser does not play it");
    await p.locator("main h1").click();
    await p.locator("[data-music-dock] .music-bars[data-playing]").waitFor({ timeout: 8000 });
    // The button itself starts it too, rather than turning it off
    const q = await (await own.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
    await q.goto(BASE + "/", { waitUntil: "networkidle" });
    await q.locator("[data-music-dock][data-invite]").tap();
    await q.locator("[data-music-dock] .music-bars[data-playing]").waitFor({ timeout: 8000 });
  } finally {
    await own.close();
  }
});
await check("Gallery picture is large: nearly the whole width on phones and tablets, the whole view on wide screens", async () => {
  const p = await browser.newPage();
  const seen = [];
  try {
    for (const [width, height] of [[390, 844], [820, 1180], [1366, 768], [1440, 900], [1920, 1080]]) {
      await p.setViewportSize({ width, height });
      await p.goto(BASE + "/", { waitUntil: "load" });
      const m = await p.evaluate(() => {
        const f = document.querySelector(".gallery-card[data-active]");
        return { w: f.offsetWidth, h: f.offsetHeight, head: document.querySelector("header").offsetHeight };
      });
      const wide = m.w / width;
      const tall = m.h / (height - m.head);
      if (wide < 0.9 && tall < 0.94) throw new Error(`${width}x${height}: ${Math.round(wide * 100)}% of the width, ${Math.round(tall * 100)}% of the height`);
      seen.push(`${width}: ${Math.round(wide * 100)}%`);
    }
  } finally {
    await p.close();
  }
  return seen.join(", ");
});
await check("Institution nameplate: seal, exact name, alliance and 15 Institutions, at the top of the home page and in the wider family", async () => {
  const s = JSON.parse(readFileSync(path.join(root, "content", "home.json"), "utf8")).structure;
  const total = s.groups.reduce((n, g) => n + g.items.length, 0);
  for (const [url, n] of [["/", 2], ["/schools/", 1], ["/alliance/", 1]]) {
    await desk.goto(BASE + url, { waitUntil: "networkidle" });
    const plates = desk.locator("[data-institution-brand]");
    if ((await plates.count()) !== n) throw new Error(`${url}: ${await plates.count()} nameplates`);
    for (let i = 0; i < n; i++) {
      await plates.nth(i).scrollIntoViewIfNeeded();
      const m = await plates.nth(i).evaluate(async (el) => {
        const img = el.querySelector("img");
        await img.decode();
        const name = el.querySelector(".nameplate-name"), sub = el.querySelector(".nameplate-alliance");
        return { text: el.textContent.replace(/\s+/g, " "), seal: img.naturalWidth, left: img.getBoundingClientRect().right <= name.getBoundingClientRect().left, under: sub.getBoundingClientRect().top >= name.getBoundingClientRect().bottom - 2 };
      });
      if (!m.text.includes("Global Allied Educational Institutions") || !m.text.includes("Global Educational Alliance") || !m.text.includes(`${total} Institutions`)) throw new Error(`${url}: "${m.text}"`);
      if (m.seal < 400 || !m.left || !m.under) throw new Error(`${url}: seal ${m.seal}px, left ${m.left}, alliance underneath ${m.under}`);
    }
  }
});
await check("The online education statement is word for word, once, and the old paragraph is gone", async () => {
  await desk.goto(BASE + "/", { waitUntil: "networkidle" });
  const n = await desk.getByText("Six of our institutions offer courses online today.", { exact: true }).count();
  if (n !== 1) throw new Error(`shown ${n} times`);
  if (await desk.getByText(/each writing for a different audience/).count()) throw new Error("old paragraph still there");
});
// Image slider (src/components/image-carousel.tsx): online learning photos
const activeSlide = (p, sel) => p.locator(`${sel} [aria-roledescription=slide]`).evaluateAll((els) => els.findIndex((e) => e.dataset.active === "true"));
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
    const found = await desk.locator("#family h3 a, #family li p, #family li:not(:has(p))").allTextContents();
    const missing = names.filter((n) => !found.includes(n));
    if (missing.length || found.length !== names.length) throw new Error(`${url}: ${found.length} names, missing ${missing.join(", ")}`);
    const text = await desk.locator("#family").textContent();
    if (!text.includes(`${names.length} Institutions`) || !text.includes("Six private universities so far")) throw new Error(`${url}: totals missing`);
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
  for (const href of ["mailto:info@globalallieduniversities.com", "tel:+12132694000", "/legal/terms/", "/legal/privacy/", "/legal/refunds/", "/legal/accessibility/"])
    if (!(await desk.locator(`footer a[href='${href}']`).count())) throw new Error(`footer link ${href} missing`);
  const footer = await desk.locator("footer").innerText();
  if (!/Global Allied Educational Institutions\s+213-269-4000/.test(footer)) throw new Error("the name and phone number are not together in the footer");
});
await check("Floating buttons never cover the last lines of the footer", async () => {
  const p = await browser.newPage();
  const widths = [360, 390, 640, 820, 1024, 1280, 1440, 1920];
  try {
    for (const width of widths) {
      await p.setViewportSize({ width, height: 844 });
      await p.goto(BASE + "/", { waitUntil: "load" }); // the home page shows all three buttons
      await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await p.waitForTimeout(700);
      const hits = await p.evaluate(() => {
        const texts = [...document.querySelectorAll("[data-footer-end] p")].flatMap((el) => {
          const r = document.createRange();
          r.selectNodeContents(el);
          return [...r.getClientRects()].map((b) => ({ b, t: el.textContent.slice(0, 30) }));
        });
        if (!texts.length) return ["no footer text found"];
        const floats = [...document.querySelectorAll("button, a")].filter((el) => getComputedStyle(el).position === "fixed" && el.getBoundingClientRect().width > 0);
        if (floats.length < 3) return [`only ${floats.length} floating buttons found`];
        const name = (el) => el.textContent.trim() || el.getAttribute("aria-label");
        for (const [i, one] of floats.entries())
          for (const two of floats.slice(i + 1)) {
            const a = one.getBoundingClientRect(), b = two.getBoundingClientRect();
            if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) return [`"${name(one)}" and "${name(two)}" are on top of each other`];
          }
        return floats.flatMap((el) => {
          const f = el.getBoundingClientRect();
          return texts.filter(({ b }) => b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top).map(({ t }) => `"${el.textContent.trim() || el.getAttribute("aria-label")}" covers "${t}"`);
        });
      });
      if (hits.length) throw new Error(`${width}px: ${hits.join("; ")}`);
    }
  } finally {
    await p.close();
  }
  return `${widths.length} screen widths`;
});
await check("Home banner: the campus picture loads, and nothing floats over the headline, buttons or search on the first screen", async () => {
  const p = await browser.newPage();
  const sizes = [[360, 740], [390, 844], [820, 1180], [1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]];
  try {
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.goto(BASE + "/", { waitUntil: "load" });
      await p.waitForSelector("[data-music-dock]");
      await p.getByRole("button", { name: /Ask GAU/i }).first().waitFor();
      const problem = await p.evaluate(() => {
        const img = document.querySelector(".hero-scene img");
        if (!img.currentSrc.includes("gau-campus-banner") || !img.naturalWidth) return "the banner picture did not load";
        if (!document.querySelector("h1").getBoundingClientRect().height) return "no headline";
        const main = [...document.querySelectorAll("h1, [data-hero-main] a, [data-hero-main] form")];
        const floats = [...document.querySelectorAll("button, a")].filter((el) => getComputedStyle(el).position === "fixed" && getComputedStyle(el).opacity !== "0" && el.getBoundingClientRect().width > 0);
        for (const f of floats)
          for (const m of main) {
            const a = f.getBoundingClientRect(), b = m.getBoundingClientRect();
            if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) return `"${f.textContent.trim() || f.getAttribute("aria-label")}" covers "${m.textContent.trim().slice(0, 30)}"`;
          }
        return "";
      });
      if (problem) throw new Error(`${width}x${height}: ${problem}`);
    }
  } finally {
    await p.close();
  }
  return `${sizes.length} screen sizes`;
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
console.log(`\nReport written to ${path.relative(root, path.join(reportDir, "REPORT.md"))}`);
process.exit(failures ? 1 : 0);

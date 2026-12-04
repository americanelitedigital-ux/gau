// Page-speed check with Lighthouse (performance only), run in the installed Microsoft Edge.
//   npm run speed                         -> the online preview, https://gau-chi.vercel.app
//   npm run speed -- http://localhost:4173 -> a local preview (npm run preview)
// Each page is measured as a phone (Lighthouse's mobile setting: slow 4G and a slower processor, simulated)
// and as a desktop. Lighthouse is fetched by npx on first use; it is not a project dependency.
// Results: qa-report/speed/SPEED.md plus the full Lighthouse JSON per run. Only page loads are made; nothing is changed.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.argv[2] ?? "https://gau-chi.vercel.app").replace(/\/$/, "");
const PAGES = ["/", "/courses/", "/courses/guhs-mapping-who-owns-what/", "/schools/aeu/", "/about/"];
const EDGE = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].find(existsSync);
if (!EDGE) {
  console.error("Microsoft Edge not found.");
  process.exit(1);
}
const NPX = path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npx-cli.js");
if (!existsSync(NPX)) {
  console.error(`npx not found at ${NPX}`);
  process.exit(1);
}
const dir = path.join(root, "qa-report", "speed");
mkdirSync(dir, { recursive: true });

const rows = [];
for (const page of PAGES) {
  for (const device of ["mobile", "desktop"]) {
    const name = `${page.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home"}-${device}`;
    const file = path.join(dir, `${name}.json`);
    const args = [
      "--yes", "lighthouse@13", BASE + page,
      "--only-categories=performance", "--output=json", `--output-path=${file}`,
      "--chrome-flags=--headless=new --no-first-run", "--quiet",
      ...(device === "desktop" ? ["--preset=desktop"] : []),
    ];
    process.stdout.write(`${page} (${device}) ... `);
    // Run npx through Node itself (no shell), so paths with spaces stay one argument
    const r = spawnSync(process.execPath, [NPX, ...args], { cwd: root, env: { ...process.env, CHROME_PATH: EDGE }, encoding: "utf8" });
    if (r.status !== 0 || !existsSync(file)) {
      console.log("failed");
      console.error(r.stderr?.split("\n").slice(-5).join("\n"));
      rows.push({ page, device, error: true });
      continue;
    }
    const lh = JSON.parse(readFileSync(file, "utf8"));
    const a = lh.audits;
    const row = {
      page,
      device,
      score: Math.round(lh.categories.performance.score * 100),
      fcp: a["first-contentful-paint"].numericValue / 1000,
      lcp: a["largest-contentful-paint"].numericValue / 1000,
      tbt: a["total-blocking-time"].numericValue,
      cls: a["cumulative-layout-shift"].numericValue,
      si: a["speed-index"].numericValue / 1000,
      kb: a["total-byte-weight"].numericValue / 1024,
    };
    rows.push(row);
    console.log(`${row.score}`);
  }
}

const fmt = (r) =>
  r.error
    ? `| ${r.page} | ${r.device} | failed | | | | | | |`
    : `| ${r.page} | ${r.device} | **${r.score}** | ${r.fcp.toFixed(1)} s | ${r.lcp.toFixed(1)} s | ${Math.round(r.tbt)} ms | ${r.cls.toFixed(3)} | ${r.si.toFixed(1)} s | ${Math.round(r.kb)} KB |`;
const md = [
  `# Page speed: ${BASE}`,
  "",
  `Lighthouse 13, performance only, in Microsoft Edge (headless) on ${new Date().toLocaleDateString("en-CA")}.`,
  "Phone = Lighthouse mobile setting (simulated slow 4G and slower processor). Scores: 90 to 100 good, 50 to 89 needs work.",
  "Targets for a good experience: LCP 2.5 s or less, TBT 200 ms or less, CLS 0.1 or less.",
  "",
  "| Page | Device | Score | First paint (FCP) | Main content (LCP) | Blocking time (TBT) | Layout shift (CLS) | Speed Index | Page weight |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ...rows.map(fmt),
  "",
];
writeFileSync(path.join(dir, "SPEED.md"), md.join("\n"));
console.log("\n" + md.join("\n"));
console.log("Report written to qa-report/speed/SPEED.md");
process.exit(rows.some((r) => r.error) ? 1 : 0);

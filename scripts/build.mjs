// Builds the site as plain files in /out.
//   npm run build              -> staging build (all content, review markers, hidden from search engines)
//   npm run build:production   -> production build (approved content only; refuses to run while anything is unapproved)
// On Vercel, "npm run build" builds production for the production deployment (the main branch) and staging for
// preview deployments (other branches). SITE_MODE=staging or SITE_MODE=production overrides this.

import { spawnSync } from "node:child_process";
import { copyFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { modeOf as assistantMode } from "../server/assistant.mjs";
import { checkContent } from "./check-content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const production =
  process.env.SITE_MODE === "production" ||
  (process.env.SITE_MODE !== "staging" && (process.argv.includes("--production") || process.env.VERCEL_ENV === "production"));
const mode = production ? "production" : "staging";

console.log(`\n== Content check (${mode}) ==`);
if (!checkContent({ production })) {
  console.error(`\nBuild stopped: fix the items above first.${production ? " Nothing was built." : ""}`);
  process.exit(1);
}

// The AI assistant's chat button shows only when its function will answer (ASSISTANT_ENABLED "test", or "on"
// with an API key); see server/assistant.mjs. Only the mode reaches the browser, never the key.
const assistant = assistantMode(process.env);
console.log(`\n== Building ${mode} site (AI assistant: ${assistant}) ==`);
const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const result = spawnSync(process.execPath, [nextBin, "build"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_SITE_MODE: mode, NEXT_PUBLIC_ASSISTANT: assistant },
});
if (result.status !== 0) process.exit(result.status ?? 1);

// Next.js 16 static export writes navigation-prefetch files in nested folders
// (courses/x/__next.courses/$d$slug/__PAGE__.txt) but the browser requests a flat name
// (courses/x/__next.courses.$d$slug.__PAGE__.txt). Copy each one to the flat name so plain hosting serves it.
let flattened = 0;
function flatten(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith("__next.")) {
      const walk = (d, parts) => {
        for (const e of readdirSync(d, { withFileTypes: true })) {
          const p = path.join(d, e.name);
          if (e.isDirectory()) walk(p, [...parts, e.name]);
          else if (e.name.endsWith(".txt")) {
            copyFileSync(p, path.join(dir, [entry.name, ...parts, e.name].join(".")));
            flattened++;
          }
        }
      };
      walk(full, []);
    } else {
      flatten(full);
    }
  }
}
flatten(path.join(root, "out"));

// Apache settings for Hostinger: 404 page, no folder listings, basic security headers.
// Staging also sends a no-index header, in case the files are ever uploaded to a public address.
// Vercel ignores this file: vercel.json sends the same headers, with no-index on every address except
// globalallieduniversities.com and www. Keep the two in step.
const htaccess = [
  "ErrorDocument 404 /404.html",
  "Options -Indexes",
  "<IfModule mod_headers.c>",
  '  Header set X-Content-Type-Options "nosniff"',
  '  Header set Referrer-Policy "strict-origin-when-cross-origin"',
  '  Header set X-Frame-Options "SAMEORIGIN"',
  ...(production ? [] : ['  Header set X-Robots-Tag "noindex, nofollow"']),
  "</IfModule>",
  "",
].join("\n");
writeFileSync(path.join(root, "out", ".htaccess"), htaccess);

console.log(`\nPrefetch files copied to flat names: ${flattened}`);
console.log(`Done. The ${mode} site is in the "out" folder. Preview it with: npm run preview`);

// Makes the picture shown when a website link is shared (WhatsApp, LinkedIn, Facebook, X): public/og/gau-share.png,
// 1200 x 630. Run again after changing the brand name or tagline: npm run og-image
// Uses the approved GAU seal (content/logos.json, "gau") and the client's tagline (content/home.json).

import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(readFileSync(path.join(root, "content", "site.json"), "utf8"));
const home = JSON.parse(readFileSync(path.join(root, "content", "home.json"), "utf8"));
const out = path.join(root, "public", "og", "gau-share.png");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const W = 1200;
const H = 630;
const font = "Segoe UI, Arial, Helvetica, sans-serif";
// The same deep indigo band as the website, with the orange and pink glows
const background = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#120c40"/><stop offset=".5" stop-color="#1d155b"/><stop offset="1" stop-color="#2d2487"/>
    </linearGradient>
    <radialGradient id="orange" cx="0" cy="0" r=".75"><stop offset="0" stop-color="#dc8215" stop-opacity=".45"/><stop offset="1" stop-color="#dc8215" stop-opacity="0"/></radialGradient>
    <radialGradient id="pink" cx="1" cy="1" r=".75"><stop offset="0" stop-color="#d62976" stop-opacity=".4"/><stop offset="1" stop-color="#d62976" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#base)"/>
  <rect width="${W}" height="${H}" fill="url(#orange)"/>
  <rect width="${W}" height="${H}" fill="url(#pink)"/>
  <circle cx="1010" cy="315" r="190" fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="2"/>
  <circle cx="1010" cy="315" r="150" fill="none" stroke="#ffffff" stroke-opacity=".08" stroke-width="2"/>
  <text x="80" y="150" font-family="${font}" font-size="24" font-weight="700" letter-spacing="5" fill="#ffb347">${esc(home.identity.toUpperCase())}</text>
  <text x="80" y="250" font-family="${font}" font-size="76" font-weight="800" fill="#ffffff">Global Allied</text>
  <text x="80" y="340" font-family="${font}" font-size="76" font-weight="800" fill="#ffffff">Universities</text>
  <text x="80" y="420" font-family="${font}" font-size="32" font-weight="600" fill="#ffb347">${esc(home.tagline)}</text>
  <text x="80" y="540" font-family="${font}" font-size="24" fill="#ffffff" fill-opacity=".75">Online, non-degree professional courses · globalallieduniversities.com</text>
</svg>`;
if (site.brand.name !== "Global Allied Universities") throw new Error("The brand name changed: update the two title lines in scripts/og-image.mjs");

const seal = await sharp(path.join(root, "public", "images", "logos", "gau.webp")).resize(240, 240).png().toBuffer();
mkdirSync(path.dirname(out), { recursive: true });
await sharp(Buffer.from(background))
  .composite([{ input: seal, left: 1010 - 120, top: 315 - 120 }])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile(out);
console.log(`Wrote ${path.relative(root, out)}`);

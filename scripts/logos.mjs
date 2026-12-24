// Downloads GAU's own seals listed in content/logos.json (from GAU's live Thinkific and Kajabi sites; read-only),
// trims the background, cuts each seal to a circle where needed, and saves a small transparent WebP.
// Also writes the logo source register (docs/LOGO-SOURCES.md).
//   npm run logos
// Output per logo: public/images/<file> (192 x 192, enough for the largest 80px badge on a high-density screen).
// Downloads are cached in .photo-cache/logos/ (not committed).

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { logos } = JSON.parse(readFileSync(path.join(root, "content", "logos.json"), "utf8"));
const cache = path.join(root, ".photo-cache", "logos");
mkdirSync(cache, { recursive: true });

const SIZE = 192;
// Only GAU's own sites (and the Google Drive file the Kajabi page shows) are fetched
const ALLOWED = /^https:\/\/(import\.cdn\.thinkific\.com|files\.cdn\.thinkific\.com|kajabi-storefronts-production\.kajabi-cdn\.com|drive\.google\.com)\//;
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

let total = 0;
for (const logo of logos) {
  const url = logo.original?.url;
  if (!url || !ALLOWED.test(url)) throw new Error(`Logo ${logo.id}: source must be one of GAU's own sites (${url})`);

  const raw = path.join(cache, `${logo.id}.img`);
  if (!existsSync(raw)) {
    const res = await fetch(url, { headers: { "user-agent": "GAU staging build (logo download)" } });
    if (!res.ok || !/^image\//.test(res.headers.get("content-type") ?? "")) throw new Error(`Download failed (${res.status}) for ${logo.id}`);
    writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  }

  // 1. Trim the plain margin around the seal (cream, black or navy), then centre it on a transparent square
  const trimmed = await sharp(raw).ensureAlpha().trim({ threshold: 24 }).png().toBuffer();
  let img = await sharp(trimmed).resize(SIZE, SIZE, { fit: "contain", background: transparent }).png().toBuffer();

  // 2. Seals on a square background: keep only the round seal, so no background corners show
  if (logo.mask === "circle") {
    const r = SIZE / 2 - 1;
    const mask = Buffer.from(`<svg width="${SIZE}" height="${SIZE}"><circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${r}" fill="#fff"/></svg>`);
    img = await sharp(img).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  }

  const out = path.join(root, "public", "images", logo.file);
  mkdirSync(path.dirname(out), { recursive: true });
  await sharp(img).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(out);
  // The GAU seal also stands large in the institution panel (src/components/institution-brand.tsx)
  if (logo.large) await sharp(trimmed).resize(480, 480, { fit: "contain", background: transparent }).webp({ quality: 88, alphaQuality: 92, effort: 6 }).toFile(path.join(root, "public", "images", logo.large));
  total += statSync(out).size;
  console.log(`${logo.id}: ${logo.file} (${Math.round(statSync(out).size / 1024)} KB)`);
}
console.log(`\n${logos.length} logos, ${Math.round(total / 1024)} KB in total`);

// ---------- Browser icons from the GAU seal ----------
// The GAU seal source is GAU's own browser-tab icon on Thinkific (512px, transparent). From it:
//   src/app/favicon.ico     16, 32 and 48px, for the browser tab
//   src/app/icon.png        192px, for browsers that prefer a PNG icon
//   src/app/apple-icon.png  180px on white, for phone home screens (iOS shows transparency as black)
// Next.js adds the <link> tags for these automatically.
const gauLogo = logos.find((l) => l.id === "gau");
if (gauLogo) {
  const seal = await sharp(path.join(cache, "gau.img")).ensureAlpha().trim({ threshold: 24 }).png().toBuffer();
  // Seal centred on a square; with a background colour, flattened onto it with `pad` px of margin
  const square = async (size, background = null, pad = 0) => {
    const inner = await sharp(seal)
      .resize(size - pad * 2, size - pad * 2, { fit: "contain", background: transparent })
      .png()
      .toBuffer();
    if (!background) return inner;
    return sharp(inner)
      .flatten({ background })
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background })
      .png()
      .toBuffer();
  };

  // An .ico file is a small directory followed by the images; modern browsers accept PNG images inside it
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map((s) => square(s)));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(0, 0); // reserved
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((s, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(s, e); // width
    head.writeUInt8(s, e + 1); // height
    head.writeUInt16LE(1, e + 4); // colour planes
    head.writeUInt16LE(32, e + 6); // bits per pixel
    head.writeUInt32LE(pngs[i].length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  const app = path.join(root, "src", "app");
  writeFileSync(path.join(app, "favicon.ico"), Buffer.concat([head, ...pngs]));
  // 256-colour PNG: a quarter of the size, no visible difference at icon sizes
  const small = (buf) => sharp(buf).png({ palette: true, quality: 90, effort: 10, compressionLevel: 9 }).toBuffer();
  writeFileSync(path.join(app, "icon.png"), await small(await square(192)));
  writeFileSync(path.join(app, "apple-icon.png"), await small(await square(180, { r: 255, g: 255, b: 255, alpha: 1 }, 10)));
  console.log("Browser icons: src/app/favicon.ico (16, 32, 48px), icon.png (192px), apple-icon.png (180px)");
}

// ---------- docs/LOGO-SOURCES.md ----------
const esc = (s) => String(s ?? "").replace(/\|/g, "\\|");
const lines = [
  "# Logo sources",
  "",
  "Generated by `npm run logos` from `content/logos.json`. Do not edit by hand.",
  "",
  "These are GAU's own seals, downloaded read-only from GAU's live Thinkific and Kajabi sites, where GAU publishes",
  "them. Nothing on those sites was changed. They are not stock images. Each one is trimmed, cut to a circle where",
  "its square background would show, and saved as a 192px transparent WebP in `public/images/logos/` (the GAU seal also at 480px).",
  "",
  "| Logo | File (public/images/) | Name on the logo | Found on | Original | Retrieved | Status | Note |",
  "| --- | --- | --- | --- | --- | --- | --- | --- |",
  ...logos.map(
    (l) =>
      `| ${esc(l.title)} | \`${l.file}\` | ${esc(l.nameOnLogo)} | ${l.original.foundOn} (${esc(l.original.usedThereAs)}) | [${l.original.size} image](${l.original.url}) | ${l.original.retrievedOn} | ${l.status} | ${esc(l.note ?? "")} |`,
  ),
  "",
  "## Still requested from GAU",
  "",
  "- Vector (SVG) versions of the GAU seal and each school seal, for sharp printing and very small sizes.",
  "- IUPMBS was dropped from the website on 6 Dec 2026; its seal entry is kept in content/retired.json.",
  "",
  "## Approval",
  "",
  "Every logo above has status `supplied`: in place on staging, not yet approved. A production build refuses a",
  "supplied logo until Dr. Davidson approves it and its status is changed to `approved` in `content/logos.json`.",
  "The AEIT and GUHS seals carry the school names that are still to be confirmed.",
  "",
];
writeFileSync(path.join(root, "docs", "LOGO-SOURCES.md"), lines.join("\n"));
console.log("Wrote docs/LOGO-SOURCES.md");

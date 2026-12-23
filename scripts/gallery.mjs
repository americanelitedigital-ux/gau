// Makes the web versions of the illustration gallery (content/gallery.json) from assets/originals/gallery/.
//   npm run gallery              every picture that has no web version yet
//   npm run gallery -- --all     every picture again
// Output per picture: public/images/<file>.webp (up to 1,400px wide) and public/images/<file>-640.webp.
// Also writes content/gallery-tones.json: three colours per picture (top, middle, foot), painted in the frame until the
// picture has loaded, so a frame is never empty.
// A picture that is also used elsewhere on the site names its original in "original".
// The ten pictures of the first collection keep the large files made by "npm run photos"; only the 640px one is added.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chapters } = JSON.parse(readFileSync(path.join(root, "content", "gallery.json"), "utf8"));
const all = process.argv.includes("--all");
const images = path.join(root, "public", "images");
mkdirSync(path.join(images, "gallery"), { recursive: true });

const tones = {};
let total = 0;
let made = 0;
async function make(item) {
  const own = item.file.startsWith("gallery/");
  const raw = own ? path.join(root, item.original ?? `assets/originals/${item.file}.jpg`) : path.join(images, `${item.file}.webp`);
  if (!existsSync(raw)) throw new Error(`Original not found for ${item.id}: ${raw}`);
  const { width } = await sharp(raw).metadata();
  const px = await sharp(raw).resize(1, 3, { fit: "fill" }).removeAlpha().raw().toBuffer();
  tones[item.id] = [0, 3, 6].map((o) => `#${px.subarray(o, o + 3).toString("hex")}`);
  const jobs = [[Math.min(640, width), `${item.file}-640.webp`, 54]];
  if (own) jobs.push([Math.min(1400, width), `${item.file}.webp`, 56]);
  for (const [w, name, quality] of jobs) {
    const out = path.join(images, name);
    if (all || !existsSync(out)) {
      await sharp(raw).resize(w, Math.round((w * 9) / 16), { fit: "cover" }).webp({ quality, effort: 5 }).toFile(out);
      made++;
    }
    total += statSync(out).size;
  }
}
const items = chapters.flatMap((c) => c.items);
for (let i = 0; i < items.length; i += 8) await Promise.all(items.slice(i, i + 8).map(make));
const sorted = Object.fromEntries(items.map((i) => [i.id, tones[i.id]]));
writeFileSync(path.join(root, "content", "gallery-tones.json"), JSON.stringify(sorted, null, 1) + "\n");
console.log(`${items.length} pictures, ${made} files made, ${(total / 1048576).toFixed(1)} MB in total`);

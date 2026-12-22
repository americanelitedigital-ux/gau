// The illustration gallery (content/gallery.json): AI-generated pictures of an imagined campus, in chapters.
// Web files are made by scripts/gallery.mjs; every picture has a large file and a 640px one.

import galleryData from "../../content/gallery.json";
import tonesData from "../../content/gallery-tones.json";
import { assertPublishable } from "./site-mode";

export type GalleryPicture = { id: string; name: string; alt: string; file: string; chapter: string; tones: string[] };
const tones: Record<string, string[]> = tonesData;

export type GalleryChapter = { id: string; title: string; count: number };

export function getGallery(): { tag: string; chapters: GalleryChapter[]; pictures: GalleryPicture[] } {
  if (galleryData.status !== "approved") assertPublishable("the illustration gallery (content/gallery.json)", "Image approval");
  return {
    tag: galleryData.tag,
    chapters: galleryData.chapters.map((c) => ({ id: c.id, title: c.title, count: c.items.length })),
    pictures: galleryData.chapters.flatMap((c) => c.items.map((i) => ({ id: i.id, name: i.name, alt: i.alt, file: i.file, chapter: c.id, tones: tones[i.id] ?? ["#17123d", "#17123d", "#17123d"] }))),
  };
}

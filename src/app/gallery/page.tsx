import type { Metadata } from "next";
import { GalleryIntro, GalleryStory } from "@/components/gallery-intro";
import { GalleryPage } from "@/components/gallery-page";
import { getGallery } from "@/lib/gallery";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Illustration gallery",
  description: "AI-generated artistic illustrations of an imagined campus, each with its name. Global Allied Universities currently operates online.",
  path: "/gallery/",
});

export default function Page() {
  return (
    <>
      <section aria-labelledby="gallery-title" className="on-dark bg-night text-white">
        <GalleryIntro as="h1" id="gallery-title" />
      </section>
      <GalleryPage {...getGallery()}>
        <GalleryStory />
      </GalleryPage>
    </>
  );
}

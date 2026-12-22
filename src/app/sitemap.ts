import type { MetadataRoute } from "next";
import { getCourses, getPages, getSchools } from "@/lib/content";

export const dynamic = "force-static";

const BASE = "https://globalallieduniversities.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/",
    "/courses/",
    "/programs/",
    "/weekend-university/",
    "/free-education/",
    "/schools/",
    "/admissions/",
    "/online-learning/",
    "/about/",
    "/gallery/",
    "/institutions/",
    "/sign-in/",
    "/contact/",
    "/legal/disclosures/",
    "/legal/terms/",
    "/legal/privacy/",
    "/legal/refunds/",
    "/legal/accessibility/",
  ];
  return [
    ...pages.map((p) => ({ url: BASE + p })),
    ...getPages().map((p) => ({ url: `${BASE}/${p.slug}/` })),
    ...getSchools().map((s) => ({ url: `${BASE}/schools/${s.slug}/` })),
    ...getCourses().map((c) => ({ url: `${BASE}/courses/${c.slug}/` })),
  ];
}

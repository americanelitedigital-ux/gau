import type { MetadataRoute } from "next";
import { isStaging } from "@/lib/site-mode";

export const dynamic = "force-static";

// Staging: keep every search engine out. Production: allow indexing and point to the sitemap.
export default function robots(): MetadataRoute.Robots {
  if (isStaging) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://globalallieduniversities.com/sitemap.xml",
  };
}

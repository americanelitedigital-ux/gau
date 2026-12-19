import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog-browser";
import { toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ImageSlot } from "@/components/image-slot";
import { PageHero } from "@/components/page-hero";
import { coursesForSchool, getCourses, getSchool, getSchools } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Course catalog",
  description: "Search and filter every course by school and price.",
  path: "/courses/",
});

export default function CatalogPage() {
  const courses = getCourses().map((c) => toSummary(c, getSchool(c.schoolSlug)?.name ?? null));
  const schools = getSchools()
    .map((s) => ({ slug: s.slug, name: s.name, count: coursesForSchool(s.slug).length }))
    .filter((s) => s.count > 0);

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Courses" }]}
        eyebrow="Course catalog"
        title={
          <>
            Every course, <em>one place</em>
          </>
        }
        lead={`${courses.length} courses from ${schools.length} schools. Each course page links to its enrollment page on Kajabi or Thinkific.`}
        aside={
          <div className="hidden w-80 shadow-card overflow-hidden rounded-2xl ring-1 ring-black/5 lg:block">
            <ImageSlot id="courses-hero" className="aspect-[4/3]" sizes="320px" priority />
          </div>
        }
      />
      <div className="relative mx-auto -mt-8 max-w-7xl px-4 pb-24 sm:px-6">
        <CatalogBrowser courses={courses} schools={schools} />
        <div className="mt-16">
          <DisclosurePanel ids={["no-credit"]} heading="Before you enroll" />
        </div>
      </div>
    </>
  );
}

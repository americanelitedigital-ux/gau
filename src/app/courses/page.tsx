import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog-browser";
import { toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { PageHero } from "@/components/page-hero";
import { coursesForSchool, getCourses, getSchool, getSchools } from "@/lib/content";

export const metadata: Metadata = {
  title: "Course catalog",
  description: "Search and filter every course by school and price.",
};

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
            Every course, <em className="text-gradient-gold pr-1">one place</em>
          </>
        }
        lead={`${courses.length} courses from ${schools.length} schools. Each course page links to its enrollment page on Kajabi or Thinkific.`}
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

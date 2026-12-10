import type { Metadata } from "next";
import { DisclosurePanel } from "@/components/disclosure";
import { ImageSlot } from "@/components/image-slot";
import { PageHero } from "@/components/page-hero";
import { ReviewTag } from "@/components/review";
import { SchoolCard } from "@/components/school-card";
import { coursesForSchool, getSchools } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our schools",
  description: "The six universities and schools of Global Allied Universities, and the audience each one serves.",
};

export default function SchoolsPage() {
  const schools = getSchools().map((s) => ({ school: s, count: coursesForSchool(s.slug).length }));
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Schools" }]}
        eyebrow="Our universities and schools"
        title={
          <>
            {["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][schools.length] ?? schools.length} universities and schools,{" "}
            <em>one alliance</em>
          </>
        }
        lead={`${schools.find(({ school }) => school.kind === "flagship")?.school.name ?? "The flagship"}, the flagship, and ${["no", "one", "two", "three", "four", "five", "six", "seven"][schools.filter(({ school }) => school.kind === "school").length] ?? schools.filter(({ school }) => school.kind === "school").length} schools, each applying the same practical method to its own field. Choose the school closest to your work.`}
        aside={
          <div className="hidden w-80 space-y-3 lg:block">
            <div className="shadow-card overflow-hidden rounded-2xl ring-1 ring-black/5">
              <ImageSlot id="schools-hero" className="aspect-[4/3]" sizes="320px" priority />
            </div>
            {schools.some(({ school }) => school.status !== "approved") ? (
              <ReviewTag label="Pending classification by Prof. Davidson" reviewRef="Q2; S2 register" />
            ) : null}
          </div>
        }
      />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <DisclosurePanel ids={["namesake"]} />
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {schools.map(({ school, count }) => (
            <li key={school.slug} className="reveal">
              <SchoolCard school={school} count={count} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

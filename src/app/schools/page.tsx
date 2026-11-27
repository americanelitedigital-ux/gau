import type { Metadata } from "next";
import { DisclosurePanel } from "@/components/disclosure";
import { PageHero } from "@/components/page-hero";
import { ReviewTag } from "@/components/review";
import { SchoolCard } from "@/components/school-card";
import { coursesForSchool, getSchools } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our schools",
  description: "The schools that offer courses, and the audience each one serves.",
};

export default function SchoolsPage() {
  const schools = getSchools().map((s) => ({ school: s, count: coursesForSchool(s.slug).length }));
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Schools" }]}
        eyebrow="Our schools"
        title={
          <>
            Schools for <em className="text-gradient-gold pr-1">different audiences</em>
          </>
        }
        lead="Each school offers courses for a different audience. Many core topics are offered in a version for each."
        aside={<ReviewTag label="Pending classification by Prof. Davidson" reviewRef="Q2; S2 register" tone="dark" />}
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

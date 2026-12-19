import type { Metadata } from "next";
import Link from "next/link";
import { DisclosurePanel } from "@/components/disclosure";
import { ImageSlot } from "@/components/image-slot";
import { InstitutionFamily } from "@/components/institution-family";
import { PageHero } from "@/components/page-hero";
import { ReviewTag } from "@/components/review";
import { SchoolCard } from "@/components/school-card";
import { coursesForSchool, getSchools } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Our schools",
  description: "The Global Allied Universities schools that offer courses online today, the audience each one serves, and all 15 GAU institutions.",
  path: "/schools/",
});

// The client's site plan lists universities, academies and institutes separately. Each school is placed by its own name.
const KINDS = [
  { id: "universities", heading: "Universities", match: /university/i },
  { id: "academies", heading: "Academies", match: /academy/i },
  { id: "institutes", heading: "Institutes", match: /institute/i },
];

export default function SchoolsPage() {
  const schools = getSchools().map((s) => ({ school: s, count: coursesForSchool(s.slug).length }));
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Schools" }]}
        eyebrow="Schools with courses today"
        title={
          <>
            {["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][schools.length] ?? schools.length} schools,{" "}
            <em>one alliance</em>
          </>
        }
        lead={`These GAU institutions offer courses online today: ${schools.find(({ school }) => school.kind === "flagship")?.school.name ?? "the flagship"}, the flagship, and ${["no", "one", "two", "three", "four", "five", "six", "seven"][schools.filter(({ school }) => school.kind === "school").length] ?? schools.filter(({ school }) => school.kind === "school").length} more, each applying the same practical method to its own field. Choose the school closest to your work.`}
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
        {KINDS.map((k) => {
          const list = schools.filter(({ school }) => k.match.test(school.name));
          return list.length ? (
            <section key={k.id} aria-labelledby={k.id} className="mt-14">
              <h2 id={k.id} className="scroll-mt-32 text-4xl text-ink">
                {k.heading}
              </h2>
              <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {list.map(({ school, count }) => (
                  <li key={school.slug} className="reveal">
                    <SchoolCard school={school} count={count} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null;
        })}
        <div className="mt-20">
          <InstitutionFamily />
        </div>
        <p className="mt-14 text-ink-muted">
          <Link href="/alliance/" className="font-semibold text-ink underline underline-offset-2">
            About our alliance
          </Link>{" "}
          ·{" "}
          <Link href="/partnerships/" className="font-semibold text-ink underline underline-offset-2">
            Ask about a partnership
          </Link>
        </p>
      </div>
    </>
  );
}

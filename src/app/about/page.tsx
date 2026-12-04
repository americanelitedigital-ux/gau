import type { Metadata } from "next";
import Link from "next/link";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { Monogram } from "@/components/monogram";
import { PageHero } from "@/components/page-hero";
import { Claim, Pending } from "@/components/review";
import { coursesForSchool, getCourses, getSchools, site } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "Who runs Global Allied Universities Online, and what it is and is not.",
};

export default function AboutPage() {
  const courses = getCourses();
  const schools = getSchools();
  const glance: [string, string][] = [
    ["Online courses", String(courses.length)],
    ["Named schools", String(schools.length)],
    ["Learning platforms", "Kajabi and Thinkific"],
    ["Enrollment", "Open online, no application"],
  ];

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "About" }]}
        eyebrow="About GAU"
        title={
          <Claim status={site.brand.status as "pending"} reviewRef={site.brand.reviewRef}>
            {site.brand.name}
          </Claim>
        }
        lead={
          <Claim status={site.operator.status as "pending"} reviewRef={site.operator.reviewRef}>
            {site.operator.text}.
          </Claim>
        }
      />

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6">
        {/* At a glance + image */}
        <section aria-labelledby="glance" className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <ImageSlot id="about-hero" className="aspect-[16/11] rounded-2xl shadow-[0_30px_60px_-30px_rgb(12_26_51/0.45)]" priority />
          <div className="min-w-0">
            <h2 id="glance" className="text-4xl text-ink">
              GAU at a <em>glance</em>
            </h2>
            <dl className="mt-8 grid grid-cols-2 gap-3">
              {glance.map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-line bg-white p-5">
                  <dt className="text-sm text-ink-muted">{k}</dt>
                  <dd className="mt-1 font-display text-3xl leading-tight text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="status">
          <h2 id="status" className="text-4xl text-ink">
            What GAU is, and <em>is not</em>
          </h2>
          <div className="mt-8">
            <DisclosurePanel ids={["namesake", "footer", "no-credit"]} heading="Legal status" />
          </div>
        </section>

        <section aria-labelledby="mission" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="mission" className="text-4xl text-ink">
            Mission
          </h2>
          <Pending what="mission statement and Lion Pride Leadership philosophy" reviewRef="S5 sitemap; Q1" />
        </section>

        <section aria-labelledby="founder" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="founder" className="text-4xl text-ink">
            Founder
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-[12rem_1fr]">
            <ImageSlot id="founder-portrait" className="aspect-[4/5] rounded-2xl" sizes="192px" />
            <Pending what={`biography of ${site.founder.name}`} reviewRef={site.founder.reviewRef}>
              Titles and credentials appear only after they are verified.
            </Pending>
          </div>
        </section>

        <section aria-labelledby="faculty" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="faculty" className="text-4xl text-ink">
            Faculty
          </h2>
          <Pending what="faculty list" reviewRef="R-10 credential verification" />
        </section>

        <section aria-labelledby="schools-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="schools-h" className="text-4xl text-ink">
              Our <em>schools</em>
            </h2>
            <Link href="/institutions/" className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              Institutions directory <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {schools.map((s) => (
              <li key={s.slug}>
                <Link href={`/schools/${s.slug}/`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 no-underline transition hover:shadow-md">
                  <Monogram slug={s.slug} />
                  <span>
                    <span className="block font-semibold text-ink">{s.name}</span>
                    <span className="block text-sm text-ink-muted">
                      {s.role} · {coursesForSchool(s.slug).length} courses
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { Monogram } from "@/components/monogram";
import { PageHero } from "@/components/page-hero";
import { ReviewTag } from "@/components/review";
import { coursesForSchool, getCourses, getSchools, getTopicFamilies } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { schoolStyle } from "@/lib/school-style";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Programs",
  description: "Core topics and the audience versions each one is offered in, plus every school's programs.",
  path: "/programs/",
});

// Short audience labels for the version chips
const AUDIENCE: Record<string, string> = {
  iulhd: "Leaders and teams",
  guhs: "Health services",
  aeit: "Tech-enabled teams",
  aacela: "Executive administrators",
};

export default function ProgramsPage() {
  const families = getTopicFamilies().filter((f) => f.versions.length > 1);
  const courses = getCourses();
  const intensives = courses.filter((c) => c.typeLabel === "Certification");
  const flagship = getSchools().filter((s) => s.kind === "flagship");
  const other = courses.filter((c) => !c.schoolSlug && c.typeLabel !== "Certification");

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Programs" }]}
        eyebrow="Programs"
        title={
          <>
            Learn by <em>topic</em>
          </>
        }
        lead={`${families.length} core topics are offered in versions for different audiences. Pick a topic, then the version written for your work.`}
        aside={
          <div className="hidden w-80 shadow-card overflow-hidden rounded-2xl ring-1 ring-black/5 lg:block">
            <ImageSlot id="programs-hero" className="aspect-[4/3]" sizes="320px" priority />
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        {/* Jump links */}
        <nav aria-label="On this page" className="flex flex-wrap gap-2">
          {[
            ["#core-topics", "Core topics"],
            ["#intensives", "Weekend intensives"],
            ["#flagship", "Flagship programs"],
            ["#more", "More courses"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-medium text-ink no-underline hover:border-ink-muted/50">
              {label}
            </a>
          ))}
        </nav>

        {/* Core topics */}
        <section aria-labelledby="core-topics" className="mt-14">
          <h2 id="core-topics" className="text-4xl text-ink">
            Core <em>topics</em>
          </h2>
          <p className="mt-3 max-w-2xl text-ink-muted">Each topic is one course, written separately for each audience below.</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {families.map((f) => (
              <li key={f.key} className="reveal rounded-2xl border border-line bg-white p-5">
                <h3 className="text-lg text-ink">{f.topic}</h3>
                <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Versions of ${f.topic}`}>
                  {f.versions.map((v) => (
                    <li key={v.slug}>
                      <Link
                        href={`/courses/${v.slug}/`}
                        className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line px-3 text-sm text-ink no-underline transition hover:border-transparent hover:bg-paper-deep"
                      >
                        <span aria-hidden="true" className="size-2 rounded-full" style={{ background: schoolStyle(v.schoolSlug).accent }} />
                        {AUDIENCE[v.schoolSlug ?? ""] ?? "General"}
                        <span className="text-ink-muted">{formatPrice(v.priceUsd)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {/* Weekend intensives */}
        {intensives.length ? (
          <section aria-labelledby="intensives" className="mt-20">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="intensives" className="text-4xl text-ink">
                Weekend <em>intensives</em>
              </h2>
              <ReviewTag label="“Two-Day” wording under review" reviewRef="S7 issue 8" />
            </div>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {intensives.map((c) => (
                <li key={c.slug}>
                  <ProgramLink href={`/courses/${c.slug}/`} title={c.title.split(":")[0]} meta={`${formatPrice(c.priceUsd)} · ${c.facts.lessons ?? "—"} lessons`} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* Flagship */}
        {flagship.map((s) => {
          const list = coursesForSchool(s.slug);
          return (
            <section key={s.slug} aria-labelledby="flagship" className="mt-20">
              <div className="flex flex-wrap items-center gap-4">
                <Monogram slug={s.slug} />
                <h2 id="flagship" className="text-4xl text-ink">
                  {s.name}
                </h2>
              </div>
              <p className="mt-3 text-ink-muted">
                {list.length} programs on Kajabi, for {s.audience?.toLowerCase()}.
              </p>
              <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {list.map((c) => (
                  <li key={c.slug}>
                    <ProgramLink href={`/courses/${c.slug}/`} title={c.title} meta={formatPrice(c.priceUsd)} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        {/* Other courses */}
        {other.length ? (
          <section aria-labelledby="more" className="mt-20">
            <h2 id="more" className="text-4xl text-ink">
              More <em>courses</em>
            </h2>
            <p className="mt-3 text-ink-muted">Courses not yet assigned to a school.</p>
            <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {other.map((c) => (
                <li key={c.slug}>
                  <ProgramLink href={`/courses/${c.slug}/`} title={c.title} meta={formatPrice(c.priceUsd)} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="mt-16 text-ink-muted">
          Looking for a school instead?{" "}
          <Link href="/schools/" className="font-semibold text-ink underline">
            See all schools
          </Link>{" "}
          ·{" "}
          <Link href="/courses/" className="font-semibold text-ink underline">
            Search the full catalog
          </Link>
        </p>
      </div>
    </>
  );
}

function ProgramLink({ href, title, meta }: { href: string; title: string; meta: string }) {
  return (
    <Link href={href} className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-line bg-white p-5 no-underline transition hover:-translate-y-0.5 hover:shadow-md">
      <span>
        <span className="block font-semibold leading-snug text-ink">{title}</span>
        <span className="mt-1.5 block text-sm text-ink-muted">{meta}</span>
      </span>
      <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-brand-ink transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}

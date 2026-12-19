import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, CheckCircle, ExternalLink } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { InstitutionFamily } from "@/components/institution-family";
import { PageHero } from "@/components/page-hero";
import { ReviewTag } from "@/components/review";
import { about, getCourse, getMediaSlot, getPage, getPages, getSchool, site, type PageLink } from "@/lib/content";
import { inquiryHref } from "@/lib/inquiry";
import { pageMeta } from "@/lib/seo";

// One template for the pages in content/pages.json (from the client's 60-page content package, 13 Dec 2026).
// Only approved pages are built for the live site; pending ones appear on preview builds with a review tag.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPages().map((p) => ({ page: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const p = getPage((await params).page);
  return p ? pageMeta({ title: p.title, description: p.description, path: `/${p.slug}/` }) : {};
}

export default async function ContentPage({ params }: PageProps<"/[page]">) {
  const p = getPage((await params).page);
  if (!p) notFound();
  const courses = (p.courses?.slugs ?? []).map((s) => getCourse(s)).filter((c) => c !== undefined);
  const founder = p.quote === "founder" ? about().founder : null;
  // A portrait (the founder) is shown small and upright; other pictures, landscape beside the title
  const portrait = p.image ? getMediaSlot(p.image).aspect === "4/5" : false;

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: p.title }]}
        eyebrow={p.group}
        title={
          <>
            {p.heading.lead} <em>{p.heading.emphasis}</em>
          </>
        }
        lead={p.lead}
        asideClassName={p.image && !portrait ? "w-full sm:w-[26rem]" : ""}
        aside={
          p.image ? (
            portrait ? (
              <div className="w-56 overflow-hidden rounded-2xl shadow-card ring-1 ring-black/5 sm:w-64">
                <ImageSlot id={p.image} className="aspect-[4/5]" sizes="256px" priority />
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl shadow-[0_30px_60px_-30px_rgb(12_26_51/0.45)] ring-1 ring-black/5">
                <ImageSlot id={p.image} className="aspect-[4/3]" sizes="(min-width: 640px) 416px, 100vw" priority />
              </div>
            )
          ) : null
        }
      >
        {p.status !== "approved" ? (
          <div className="mt-6">
            <ReviewTag label="Draft, not on the live site" reviewRef="content/pages.json" />
          </div>
        ) : null}
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6">
        {founder ? (
          <figure className="rounded-3xl bg-paper-deep p-7 sm:p-12">
            <blockquote className="max-w-4xl font-display text-2xl leading-snug text-ink sm:text-3xl">“{founder.quote}”</blockquote>
            <figcaption className="mt-6 text-ink-muted">{founder.name}</figcaption>
          </figure>
        ) : null}

        {courses.length && p.courses ? (
          <section aria-labelledby="page-courses">
            <h2 id="page-courses" className="text-4xl text-ink">
              {p.courses.heading}
            </h2>
            {p.courses.intro ? <p className="mt-3 max-w-2xl text-ink-muted">{p.courses.intro}</p> : null}
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <li key={c.slug}>
                  <CourseCard course={toSummary(c, getSchool(c.schoolSlug)?.name ?? null)} />
                </li>
              ))}
            </ul>
            {p.courses.more ? (
              <p className="mt-8">
                <TextLink link={p.courses.more} />
              </p>
            ) : null}
          </section>
        ) : null}

        {p.family ? (
          <div className="mb-14">
            <InstitutionFamily />
          </div>
        ) : null}

        <div className={`grid grid-cols-1 items-start gap-10 ${p.inquiry ? "lg:grid-cols-[1fr_24rem] lg:gap-14" : ""}`}>
          <div className={`grid min-w-0 gap-5 ${p.inquiry ? "" : "md:grid-cols-2"}`}>
            {p.sections.map((s) => (
              <section key={s.heading} className={`rounded-2xl border border-line bg-white p-6 sm:p-7 ${p.inquiry ? "" : "md:last:odd:col-span-2"}`}>
                <h2 id={s.id} className="scroll-mt-32 text-2xl text-ink">
                  {s.heading}
                </h2>
                {s.paragraphs?.map((t) => (
                  <p key={t.slice(0, 32)} className="mt-3 text-ink-muted">
                    {t}
                  </p>
                ))}
                {s.bullets?.length ? (
                  <ul className="mt-4 space-y-2.5">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex gap-3 text-ink">
                        <CheckCircle className="mt-0.5 size-5 shrink-0 text-emerald" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {s.links?.length ? (
                  <ul className="mt-3">
                    {s.links.map((l) => (
                      <li key={l.href}>
                        <TextLink link={l} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          {p.inquiry ? (
            <aside aria-labelledby="inquiry" className="shadow-card rounded-2xl border border-line bg-white p-6 sm:p-7 lg:sticky lg:top-32">
              <h2 id="inquiry" className="text-2xl text-ink">
                {p.inquiry.heading}
              </h2>
              <p className="mt-3 text-ink-muted">Please include:</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-ink">
                {p.inquiry.include.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
              {p.inquiry.note ? <p className="mt-4 text-sm font-semibold text-ink">{p.inquiry.note}</p> : null}
              <a
                href={inquiryHref(p.inquiry.subject, p.inquiry.include)}
                className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-ink px-5 font-semibold text-white no-underline transition hover:bg-brand-press"
              >
                Write an email <ArrowRight className="size-4" />
              </a>
              <p className="mt-4 text-sm text-ink-muted">
                The button opens your email program. You can also write to{" "}
                <a href={`mailto:${site.contact.email}`} className="font-medium break-all text-ink underline underline-offset-2">
                  {site.contact.email}
                </a>{" "}
                or call{" "}
                <a href={site.contact.phoneHref} className="font-medium whitespace-nowrap text-ink underline underline-offset-2">
                  {site.contact.phone}
                </a>
                . See our{" "}
                <Link href="/legal/privacy/" className="font-medium text-ink underline underline-offset-2">
                  Privacy Policy
                </Link>
                .
              </p>
            </aside>
          ) : null}
        </div>

        {p.disclosures?.length ? <DisclosurePanel ids={p.disclosures} heading="Please read" /> : null}
      </div>
    </>
  );
}

function TextLink({ link }: { link: PageLink }) {
  const style = "inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline";
  return link.href.startsWith("/") ? (
    <Link href={link.href} className={style}>
      {link.label} <ArrowRight className="size-4 shrink-0" />
    </Link>
  ) : (
    <a href={link.href} rel="noopener" className={style}>
      {link.label} <ExternalLink className="size-4 shrink-0" />
    </a>
  );
}

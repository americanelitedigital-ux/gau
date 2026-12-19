import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkedText } from "@/components/linked-text";
import { PageHero } from "@/components/page-hero";
import { PolicyNav } from "@/components/policy-nav";
import { ReviewTag } from "@/components/review";
import { getLegalPage, legalPageIds } from "@/lib/content";
import { isStaging } from "@/lib/site-mode";
import { pageMeta } from "@/lib/seo";

// Terms, Privacy, Refunds and Accessibility, from content/legal.json. Disclosures has its own page.
export const dynamicParams = false;

export function generateStaticParams() {
  return legalPageIds.map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[page]">): Promise<Metadata> {
  const { page } = await params;
  const p = getLegalPage(page);
  return p ? pageMeta({ title: p.title, description: p.lead, path: `/legal/${page}/` }) : {};
}

export default async function LegalPage({ params }: PageProps<"/legal/[page]">) {
  const { page } = await params;
  const p = getLegalPage(page);
  if (!p) notFound();
  const numbered = p.sections.length > 5;

  return (
    <>
      <PageHero crumbs={[{ href: "/", label: "Home" }, { label: p.title }]} eyebrow="Policies" title={p.title} lead={p.lead} />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_15rem]">
        <article className="min-w-0">
          <p className="text-sm text-ink-muted">Last updated: {p.updated}</p>
          {isStaging ? (
            <p className="review-only mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              <ReviewTag label="Reviewer note" /> Source: {p.source}
            </p>
          ) : null}
          <ol className="mt-8 space-y-8">
            {p.sections.map((s, i) => (
              <li key={s.heading} id={`s${i + 1}`} className="scroll-mt-28">
                <h2 className="font-sans text-xl font-semibold tracking-normal text-ink">
                  {numbered ? `${i + 1}. ` : ""}
                  {s.heading}
                </h2>
                <div className="mt-2 space-y-3 leading-relaxed text-ink-muted">
                  {s.body.map((b) => (
                    <p key={b.slice(0, 32)}>
                      <LinkedText text={b} />
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </article>
        <PolicyNav current={`/legal/${page}/`} />
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ImageSlot } from "@/components/image-slot";
import { Monogram } from "@/components/monogram";
import { PageHero } from "@/components/page-hero";
import { ReviewTag } from "@/components/review";
import { getInstitutions, getSchools, isConfirmedRelationship, relationshipLabel } from "@/lib/content";
import { isStaging } from "@/lib/site-mode";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Institutions",
  description: "GAU's schools, and any outside institutions GAU has a documented relationship with.",
  path: "/institutions/",
});

export default function InstitutionsPage() {
  const schools = getSchools();
  const outside = getInstitutions();
  const confirmed = outside.filter((i) => isConfirmedRelationship(i.relationship) && i.evidence && i.status === "approved");
  const notConfirmed = outside.filter((i) => !confirmed.includes(i));

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Institutions" }]}
        eyebrow="Institutions"
        title={
          <>
            Schools and <em>institutions</em>
          </>
        }
        lead="GAU's own schools, and outside institutions only where a relationship is documented and approved."
        aside={
          <div className="hidden w-80 shadow-card overflow-hidden rounded-2xl ring-1 ring-black/5 lg:block">
            <ImageSlot id="institutions-hero" className="aspect-[4/3]" sizes="320px" priority />
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        {/* GAU schools */}
        <section aria-labelledby="gau-schools">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="gau-schools" className="text-4xl text-ink">
              GAU <em>schools</em>
            </h2>
            <ReviewTag label="Classification pending (Q2)" reviewRef="S2 register" />
          </div>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {schools.map((s) => (
              <li key={s.slug}>
                <Link href={`/schools/${s.slug}/`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 no-underline transition hover:shadow-md">
                  <Monogram slug={s.slug} />
                  <span>
                    <span className="block font-semibold text-ink">{s.name}</span>
                    <span className="block text-sm text-ink-muted">{s.role} · namesake school</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Outside institutions */}
        <section aria-labelledby="partners" className="mt-20">
          <h2 id="partners" className="text-4xl text-ink">
            Partner <em>institutions</em>
          </h2>
          {confirmed.length ? (
            <ul className="mt-8 grid gap-3 md:grid-cols-2">
              {confirmed.map((i) => (
                <li key={i.slug} className="rounded-2xl border border-line bg-white p-5">
                  <p className="font-semibold text-ink">{i.name}</p>
                  <p className="text-sm text-ink-muted">
                    {relationshipLabel(i.relationship)} · {i.country}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 max-w-2xl text-lg text-ink-muted">
              No outside partnerships are listed at this time. Institutions appear here only after a signed agreement is on
              file and the listing is approved.
            </p>
          )}
        </section>

        {/* Staging only: names under consideration, never shown publicly */}
        {isStaging && notConfirmed.length ? (
          <section aria-labelledby="not-confirmed" className="review-only pending-box mt-16 rounded-2xl p-6 sm:p-8">
            <h2 id="not-confirmed" className="font-sans text-xl font-semibold tracking-normal text-ink">
              Not confirmed: staging only, never published
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              These names come from planning notes or legal context. None has a documented relationship with GAU. A
              production build leaves them out automatically.
            </p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-white">
              <table className="w-full text-sm">
                <thead className="bg-paper-deep text-left">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Institution</th>
                    <th className="px-4 py-3 font-semibold">Country</th>
                    <th className="px-4 py-3 font-semibold">Recorded relationship</th>
                    <th className="px-4 py-3 font-semibold">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {notConfirmed.map((i) => (
                    <tr key={i.slug}>
                      <td className="px-4 py-3 font-semibold">{i.name}</td>
                      <td className="px-4 py-3">{i.country}</td>
                      <td className="px-4 py-3">{relationshipLabel(i.relationship)}</td>
                      <td className="px-4 py-3 text-ink-muted">{i.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}

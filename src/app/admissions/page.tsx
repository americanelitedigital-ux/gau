import type { Metadata } from "next";
import Link from "next/link";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { ReviewTag } from "@/components/review";
import { ImageSlot } from "@/components/image-slot";
import { LinkedText } from "@/components/linked-text";
import { faq, getCourses, platformLabel, site } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Admissions and enrollment",
  description: "How enrollment works, what you receive, and the exchange policy.",
  path: "/admissions/",
});

export default function AdmissionsPage() {
  const steps = site.enrollmentSteps;
  // Price summary built from the course data
  const byPrice = new Map<number, { count: number; platforms: Set<string> }>();
  for (const c of getCourses()) {
    const row = byPrice.get(c.priceUsd) ?? { count: 0, platforms: new Set<string>() };
    row.count++;
    row.platforms.add(platformLabel(c.platform));
    byPrice.set(c.priceUsd, row);
  }
  const priceRows = [...byPrice.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([price, r]) => ({ price, count: r.count, platforms: [...r.platforms].join(", ") }));
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Admissions" }]}
        eyebrow="Admissions and enrollment"
        title={
          <>
            Enrollment is open. <em>No application.</em>
          </>
        }
        lead="Choose a course, enroll online, and learn at your own pace."
        aside={
          <div className="hidden w-80 shadow-card overflow-hidden rounded-2xl ring-1 ring-black/5 lg:block">
            <ImageSlot id="admissions-hero" className="aspect-[4/3]" sizes="320px" priority />
          </div>
        }
      />

      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <section aria-labelledby="how">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="how" className="text-4xl text-ink">
              How it works
            </h2>
            {steps.status !== "approved" ? <ReviewTag label="Wording from the live site, pending review" reviewRef="S7" /> : null}
          </div>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {steps.steps.map((s, i) => (
              <li key={s.title} className="flex gap-5 rounded-2xl border border-line bg-white p-6">
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-ink font-display text-lg text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg text-ink">
                    <span className="sr-only">Step {i + 1}: </span>
                    {s.title}
                  </h3>
                  <p className="mt-1 text-ink-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="where" className="mt-16 grid gap-8 rounded-2xl bg-paper-deep p-8 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 id="where" className="text-4xl text-ink">
              Where you enroll
            </h2>
            <p className="mt-4 text-lg text-ink-muted">
              Courses are sold on two platforms. American Elite University courses are on Kajabi. The other schools’
              courses are on Thinkific. Each course page shows which one, and each platform has its own account.
            </p>
          </div>
          <Link
            href="/sign-in/"
            className="inline-flex min-h-12 items-center gap-2 justify-self-start rounded-lg bg-ink px-6 font-semibold text-white no-underline hover:bg-black"
          >
            Find your sign-in page <ArrowRight className="size-4" />
          </Link>
        </section>

        <section aria-labelledby="prices" className="mt-16">
          <h2 id="prices" className="text-4xl text-ink">
            Prices at a glance
          </h2>
          <p className="mt-3 text-ink-muted">Prices are set on Kajabi and Thinkific. This summary is built from the current listings.</p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full text-left">
              <thead className="bg-paper-deep text-sm">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Price</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Courses</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {priceRows.map((r) => (
                  <tr key={r.price}>
                    <td className="px-5 py-3 font-semibold">{formatPrice(r.price)}</td>
                    <td className="px-5 py-3">{r.count}</td>
                    <td className="px-5 py-3 text-ink-muted">{r.platforms}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="receive" className="mt-16">
          <h2 id="receive" className="text-4xl text-ink">
            What you receive, and the exchange policy
          </h2>
          <div className="mt-8 grid gap-4">
            <DisclosurePanel ids={["certificate"]} heading="What you receive on Thinkific courses" />
            <DisclosurePanel ids={["skills-only"]} heading="American Elite University courses on Kajabi" />
            <DisclosurePanel ids={["no-credit"]} heading="All courses" />
            <DisclosurePanel ids={["exchange"]} heading="Exchanges and refunds, all courses" />
          </div>
          <Link href="/legal/refunds/" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
            Read the full refund policy <ArrowRight className="size-4" />
          </Link>
        </section>

        <section aria-labelledby="faq" className="mt-16">
          <h2 id="faq" className="text-4xl text-ink">
            Frequently asked <em>questions</em>
          </h2>
          <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {faq().items.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink hover:bg-paper-deep [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden="true" className="text-2xl leading-none text-brand-ink transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="px-5 pb-5 text-ink-muted">
                  <p>
                    <LinkedText text={item.a} />
                  </p>
                  {"link" in item && item.link ? (
                    <Link href={item.link.href} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
                      {item.link.label} <ArrowRight className="size-4" />
                    </Link>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

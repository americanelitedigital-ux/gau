import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import {
  FLAGS,
  coursesForSchool,
  getAllCoursesForReview,
  getAllDisclosures,
  getAllMediaSlots,
  getAllSchoolsForReview,
  site,
  type FlagId,
} from "@/lib/content";
import { getAllLogos } from "@/lib/logos";
import { isProduction } from "@/lib/site-mode";

// Staging only: a reviewer's checklist of everything that blocks publication.
export const metadata: Metadata = { title: "Review status" };

export default function ReviewPage() {
  if (isProduction) notFound();

  const courses = getAllCoursesForReview();
  const schools = getAllSchoolsForReview();
  const disclosures = getAllDisclosures();
  const media = getAllMediaSlots();
  const logos = getAllLogos();

  const approved = courses.filter((c) => c.review.status === "approved").length;
  const checkoutTested = courses.filter((c) => c.review.checkoutVerifiedOn).length;
  const flagged = courses.filter((c) => c.flags.length).length;
  const flagCounts = (Object.keys(FLAGS) as FlagId[])
    .map((f) => ({ id: f, ...FLAGS[f], count: courses.filter((c) => c.flags.includes(f)).length }))
    .filter((f) => f.count > 0);
  const siteClaims = [
    { label: "Brand name", value: site.brand.name, status: site.brand.status, ref: site.brand.reviewRef },
    { label: "Operator line", value: site.operator.text, status: site.operator.status, ref: site.operator.reviewRef },
    { label: "Founder titles", value: site.founder.titleAsShownOnLiveSites, status: site.founder.status, ref: site.founder.reviewRef },
    { label: "Enrollment steps", value: "Four steps from GAU's Admissions page", status: site.enrollmentSteps.status, ref: "S7" },
    { label: "Contact details", value: `${site.contact.email}, ${site.contact.phone}`, status: site.contact.status, ref: "S5" },
  ];

  const tiles = [
    { label: "Courses approved to publish", value: `${approved} of ${courses.length}` },
    { label: "Purchase tests recorded (recommended)", value: `${checkoutTested} of ${courses.length}` },
    { label: "Courses with open review items", value: String(flagged) },
    { label: "Courses with items accepted as published", value: String(courses.filter((c) => c.review.acceptedFlags?.length).length) },
    { label: "Disclosures approved", value: `${disclosures.filter((d) => d.status === "approved").length} of ${disclosures.length}` },
    { label: "Schools classified", value: `${schools.filter((s) => s.classification).length} of ${schools.length}` },
    { label: "School names to confirm", value: String(schools.filter((s) => s.nameStatus === "conflict").length) },
    { label: "Photos approved", value: `${media.filter((m) => m.status === "approved").length} of ${media.length}` },
    { label: "Logos approved", value: `${logos.filter((l) => l.status === "approved").length} of ${logos.length}` },
    {
      label: "Kajabi checkout links matched",
      value: `${courses.filter((c) => c.platform === "kajabi" && c.offerUrl).length} of ${courses.filter((c) => c.platform === "kajabi").length}`,
    },
  ];

  const th = "px-4 py-3 text-left text-sm font-bold text-ink";
  const td = "px-4 py-3 align-top text-sm";

  return (
    <>
    <PageHero
      crumbs={[{ href: "/", label: "Home" }, { label: "Review status" }]}
      eyebrow="Staging only"
      title="Review status"
      lead="What still has to be approved before this site can be published. A production build stops if anything below is unapproved and still on a page."
    />
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label} className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm text-ink-muted">{t.label}</p>
            <p className="mt-2 font-display text-4xl text-ink">{t.value}</p>
          </li>
        ))}
      </ul>

      <Section id="claims" title="Site-wide wording">
        <table className="w-full">
          <thead className="bg-paper-deep">
            <tr>
              <th className={th}>Item</th>
              <th className={th}>Current wording</th>
              <th className={th}>Status</th>
              <th className={th}>Tracked under</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {siteClaims.map((c) => (
              <tr key={c.label}>
                <td className={`${td} font-semibold`}>{c.label}</td>
                <td className={td}>{c.value}</td>
                <td className={td}>{c.status}</td>
                <td className={td}>{c.ref}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="flags" title="Open review items on courses">
        <table className="w-full">
          <thead className="bg-paper-deep">
            <tr>
              <th className={th}>Item</th>
              <th className={th}>Courses</th>
              <th className={th}>Tracked under</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <tr>
              <td className={td}>Checkout not yet tested</td>
              <td className={td}>{courses.length - checkoutTested}</td>
              <td className={td}>R-04</td>
            </tr>
            {flagCounts.map((f) => (
              <tr key={f.id}>
                <td className={td}>{f.label}</td>
                <td className={td}>{f.count}</td>
                <td className={td}>{f.ref}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="disclosures" title="Disclosures">
        <table className="w-full">
          <thead className="bg-paper-deep">
            <tr>
              <th className={th}>Notice</th>
              <th className={th}>Proposed level</th>
              <th className={th}>Status</th>
              <th className={th}>Tracked under</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {disclosures.map((d) => (
              <tr key={d.id}>
                <td className={`${td} font-semibold`}>{d.label}</td>
                <td className={td}>Level {d.level}</td>
                <td className={td}>{d.status}</td>
                <td className={td}>{d.reviewRef}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="schools" title="Schools">
        <table className="w-full">
          <thead className="bg-paper-deep">
            <tr>
              <th className={th}>School</th>
              <th className={th}>Courses</th>
              <th className={th}>Classification</th>
              <th className={th}>Name check</th>
              <th className={th}>How courses were matched</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {schools.map((s) => (
              <tr key={s.slug}>
                <td className={`${td} font-semibold`}>
                  <Link href={`/schools/${s.slug}/`} className="underline">
                    {s.name}
                  </Link>
                </td>
                <td className={td}>{coursesForSchool(s.slug).length}</td>
                <td className={td}>{s.classification ?? "Not yet chosen (Q2)"}</td>
                <td className={td}>{s.nameStatus === "conflict" ? `Conflict: brief says “${s.nameInBrief}”` : "Matches live sites"}</td>
                <td className={td}>{s.mappingNote}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="images" title="Images">
        <table className="w-full">
          <thead className="bg-paper-deep">
            <tr>
              <th className={th}>Slot</th>
              <th className={th}>Needed for</th>
              <th className={th}>Brief</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {media.map((m) => (
              <tr key={m.id}>
                <td className={`${td} font-semibold`}>
                  {m.title}
                  <span className="block font-normal text-ink-muted">{m.id}</span>
                </td>
                <td className={td}>{m.placements.join(", ")}</td>
                <td className={td}>{m.brief}</td>
                <td className={td}>
                  {m.status}
                  {m.required ? " (required)" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="logos" title="Logos">
        <p className="mb-4 max-w-3xl text-ink-muted">
          GAU&rsquo;s own seals, taken from GAU&rsquo;s live Thinkific and Kajabi sites. They replace the letter
          badges and the placeholder shield. Each needs Dr. Davidson&rsquo;s approval before publication.
        </p>
        <table className="w-full">
          <thead className="bg-paper-deep">
            <tr>
              <th className={th}>Logo</th>
              <th className={th}>Name on the logo</th>
              <th className={th}>Found on</th>
              <th className={th}>Note</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {logos.map((l) => (
              <tr key={l.id}>
                <td className={`${td} font-semibold`}>
                  <span className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/images/${l.file}`} alt={l.alt} width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-full" />
                    <span>
                      {l.title}
                      <span className="block font-normal text-ink-muted">{l.id}</span>
                    </span>
                  </span>
                </td>
                <td className={td}>{l.nameOnLogo}</td>
                <td className={`${td} break-all`}>{l.original.foundOn}</td>
                <td className={td}>{l.note ?? "None"}</td>
                <td className={td}>{l.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section id="how" title="How to approve an item">
        <ol className="list-decimal space-y-2 pl-5 text-ink">
          <li>The reviewer named in the assessment doc approves the item in writing.</li>
          <li>
            The developer changes its <code>status</code> from <code>pending</code> to <code>approved</code> in the{" "}
            <code>content</code> folder, adding who approved it and when. For a course, all review items must be
            cleared and the checkout tested within the last 7 days.
          </li>
          <li>
            <code>npm run check:production</code> lists anything still blocking a production build.
          </li>
        </ol>
      </Section>
    </div>
    </>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="text-4xl text-ink">
        {title}
      </h2>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-white">{children}</div>
    </section>
  );
}

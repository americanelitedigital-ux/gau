import type { Metadata } from "next";
import { ShieldInfo } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { PolicyNav } from "@/components/policy-nav";
import { ReviewTag } from "@/components/review";
import { getAllDisclosures } from "@/lib/content";
import { assertPublishable, isStaging } from "@/lib/site-mode";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Disclosures",
  description: "Accreditation status, credit, results and exchange terms. Please read before you enroll.",
  path: "/legal/disclosures/",
});

// The footer notice repeats others in one line, so it is not listed again here
const ORDER = ["transparency", "namesake", "bppe", "no-credit", "certificate", "results", "educational", "health", "skills-only", "author", "exchange"];

export default function DisclosuresPage() {
  const all = getAllDisclosures();
  for (const d of all) if (d.status !== "approved") assertPublishable(`disclosure "${d.id}"`, d.reviewRef);
  const shown = ORDER.map((id) => all.find((d) => d.id === id)).filter((d) => d !== undefined);

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Disclosures" }]}
        eyebrow="Policies"
        title="Disclosures"
        lead="Please read before you enroll. Do not assume accreditation, transferability, licensure eligibility or degree authorization. Verify the issuing institution and program independently."
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_15rem]">
        <ol className="grid min-w-0 gap-4">
          {shown.map((d, i) => (
            <li key={d.id} className="flex gap-4 rounded-2xl border border-line bg-white p-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-burgundy-tint text-burgundy">
                <ShieldInfo className="size-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-sans text-lg font-semibold tracking-normal text-ink">
                    {i + 1}. {d.label}
                  </h2>
                  {d.status !== "approved" ? <ReviewTag label={`Proposed Level ${d.level}, pending legal review`} reviewRef={d.reviewRef} /> : null}
                </div>
                <p className="mt-2 text-ink-muted">{d.text}</p>
                {isStaging ? (
                  <p className="review-only mt-2 text-sm text-ink-muted">
                    Source: {d.source}. Review: {d.reviewRef}.
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <PolicyNav current="/legal/disclosures/" />
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { ShieldInfo } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { Pending, ReviewTag } from "@/components/review";
import { getAllDisclosures } from "@/lib/content";
import { assertPublishable, isStaging } from "@/lib/site-mode";

export const metadata: Metadata = {
  title: "Disclosures",
  description: "Accreditation status, credit, results and exchange terms.",
};

export default function DisclosuresPage() {
  const all = getAllDisclosures();
  for (const d of all) if (d.status !== "approved") assertPublishable(`disclosure "${d.id}"`, d.reviewRef);

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Disclosures" }]}
        eyebrow="Policies"
        title="Disclosures"
        lead="The notices that apply to every course and school."
      />
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <ul className="grid gap-4">
          {all.map((d) => (
            <li key={d.id} className="flex gap-4 rounded-2xl border border-line bg-white p-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-burgundy-tint text-burgundy">
                <ShieldInfo className="size-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-sans text-lg font-semibold tracking-normal text-ink">{d.label}</h2>
                  {d.status !== "approved" ? <ReviewTag label={`Proposed Level ${d.level}, pending legal review`} reviewRef={d.reviewRef} /> : null}
                </div>
                <p className="mt-2 text-ink-muted">{d.text}</p>
                {isStaging ? (
                  <p className="review-only mt-2 text-sm text-ink-muted/80">
                    Source: {d.source}. Review: {d.reviewRef}.
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <Pending
            what="terms of use, privacy policy, refund and exchange policy, accessibility statement and cookie notice"
            reviewRef="S5 legal pages; legal sign-off"
          />
        </div>
      </div>
    </>
  );
}

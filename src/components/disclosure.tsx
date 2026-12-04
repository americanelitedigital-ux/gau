// Disclosure notices. The wording comes only from content/disclosures.json, so every page shows
// the same text, and pages cannot leave it out by accident: course and school templates include it.
// A disclosure that is still "pending" shows a review tag on staging and stops a production build.

import { getDisclosure } from "@/lib/content";
import { assertPublishable } from "@/lib/site-mode";
import { ShieldInfo } from "./icons";
import { ReviewTag } from "./review";

function check(id: string) {
  const d = getDisclosure(id);
  if (d.status !== "approved") assertPublishable(`disclosure "${d.id}" (Level ${d.level})`, d.reviewRef);
  return d;
}

/** A notice card with one or more disclosures, used on course, school and home pages. */
export function DisclosurePanel({
  ids,
  heading = "Important notice",
  tone = "light",
}: {
  ids: string[];
  heading?: string;
  tone?: "light" | "dark";
}) {
  const items = ids.map(check);
  const dark = tone === "dark";
  const pending = items.some((d) => d.status !== "approved");
  return (
    <aside
      aria-label={heading}
      className={
        dark
          ? "on-dark rounded-2xl border border-white/12 bg-white/[0.04] p-5 text-white/80 backdrop-blur-md sm:p-6"
          : "shadow-card rounded-2xl border border-line bg-white p-5 sm:p-6"
      }
    >
      <div className="flex gap-4">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-full ${
            dark ? "bg-brand/15 text-brand-soft" : "bg-brand-tint text-brand-ink"
          }`}
        >
          <ShieldInfo className="size-5" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className={`font-sans text-base font-semibold tracking-normal ${dark ? "text-white" : "text-ink"}`}>{heading}</h2>
            {pending ? <ReviewTag label="Wording pending legal review" reviewRef="S7" tone={dark ? "dark" : "light"} /> : null}
          </div>
          <ul className={`mt-2 space-y-2 text-[0.94rem] leading-relaxed ${dark ? "text-white/75" : "text-ink-muted"}`}>
            {items.map((d) => (
              <li key={d.id}>
                <span className="sr-only">{d.label}: </span>
                {d.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}

/** One disclosure as plain text, for footers and small spaces. */
export function DisclosureText({ id, className }: { id: string; className?: string }) {
  const d = check(id);
  return <p className={className}>{d.text}</p>;
}

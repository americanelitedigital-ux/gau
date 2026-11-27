// Review markers. On staging they make unapproved content visible to reviewers
// (the staging bar can hide them to preview the clean design).
// On a production build each of them stops the build, so unapproved words cannot go live.

import type { ReactNode } from "react";
import { assertPublishable, isStaging } from "@/lib/site-mode";
import { AlertTriangle } from "./icons";

type Status = "pending" | "approved";

/** Inline words that need approval, such as a title, a name or a claim. */
export function Claim({ status, reviewRef, children }: { status: Status; reviewRef: string; children: ReactNode }) {
  if (status === "approved") return <>{children}</>;
  assertPublishable(`inline claim "${String(children)}"`, reviewRef);
  return (
    <span className="claim-pending" title={`Pending review: ${reviewRef}`}>
      {children}
      <span className="review-only sr-only"> (pending review: {reviewRef})</span>
    </span>
  );
}

/** A small tag that says an item still needs approval. Renders nothing on production. */
export function ReviewTag({
  reviewRef,
  label = "Pending review",
  tone = "light",
}: {
  reviewRef?: string;
  label?: string;
  tone?: "light" | "dark";
}) {
  if (!isStaging) return null;
  return (
    <span
      className={`review-only inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        tone === "dark"
          ? "border border-amber-300/40 bg-amber-300/10 text-amber-100"
          : "border border-review-line/30 bg-review text-ink"
      }`}
      title={reviewRef ? `Tracked under ${reviewRef}` : undefined}
    >
      <AlertTriangle className="size-3.5" />
      {label}
      {reviewRef ? <span className="sr-only">, tracked under {reviewRef}</span> : null}
    </span>
  );
}

/**
 * A placeholder for content that has not been written or approved yet.
 * It says what is missing and which task in the assessment doc covers it. Nothing is invented in its place.
 */
export function Pending({ what, reviewRef, children }: { what: string; reviewRef: string; children?: ReactNode }) {
  assertPublishable(`placeholder "${what}"`, reviewRef);
  return (
    <div className="pending-box rounded-2xl p-5" role="note">
      <p className="flex items-start gap-2 font-medium text-ink">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-review-line" />
        <span>Content pending: {what}</span>
      </p>
      <p className="review-only mt-1 pl-7 text-sm text-ink-muted">Tracked under {reviewRef} in the GAU Phase 1 assessment.</p>
      {children ? <div className="mt-2 pl-7 text-sm text-ink-muted">{children}</div> : null}
    </div>
  );
}

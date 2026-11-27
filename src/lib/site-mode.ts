// "staging" (the default) shows every item, with review markers, and tells search engines to stay away.
// "production" builds only approved content and stops the build if anything unapproved is still on a page.
// Production builds are started with `npm run build:production`, which runs the content check first.

export const SITE_MODE: "staging" | "production" =
  process.env.NEXT_PUBLIC_SITE_MODE === "production" ? "production" : "staging";

export const isProduction = SITE_MODE === "production";
export const isStaging = !isProduction;

/** Stops a production build when a page still holds content that has not been approved. */
export function assertPublishable(what: string, reviewRef: string): void {
  if (isProduction) {
    throw new Error(
      `Unapproved content on a production build: ${what} (tracked under ${reviewRef}). ` +
        `Approve it in /content or remove it from the page before publishing.`,
    );
  }
}

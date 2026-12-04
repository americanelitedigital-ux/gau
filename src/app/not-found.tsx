import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-hero-light relative overflow-hidden">
      <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-4 py-32 text-center sm:px-6">
        <p className="font-display text-8xl text-brand-deep">404</p>
        <h1 className="mt-4 text-4xl text-ink sm:text-5xl">We couldn’t find that page</h1>
        <p className="mt-5 text-lg text-ink-muted">It may have moved, or the address may be mistyped.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/courses/"
            className="inline-flex min-h-12 items-center btn-shine rounded-lg bg-brand-ink px-7 font-semibold text-white no-underline shadow-[0_10px_24px_-10px_rgb(168_95_12/0.8)] hover:bg-brand-press"
          >
            Browse the catalog
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center rounded-lg border border-ink px-7 font-semibold text-ink no-underline hover:bg-ink hover:text-white"
          >
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  );
}

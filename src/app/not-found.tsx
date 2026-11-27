import Link from "next/link";

export default function NotFound() {
  return (
    <section className="on-dark bg-mesh relative overflow-hidden text-white">
      <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-4 py-32 text-center sm:px-6">
        <p className="font-display text-8xl text-gradient-gold">404</p>
        <h1 className="mt-4 text-5xl text-white sm:text-6xl">We couldn’t find that page</h1>
        <p className="mt-5 text-lg text-white/70">It may have moved, or the address may be mistyped.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/courses/" className="inline-flex min-h-12 items-center rounded-full bg-gold px-7 font-semibold text-navy-950 no-underline hover:bg-gold-soft">
            Browse the catalog
          </Link>
          <Link href="/" className="inline-flex min-h-12 items-center rounded-full border border-white/25 px-7 font-semibold text-white no-underline hover:bg-white/10">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  );
}

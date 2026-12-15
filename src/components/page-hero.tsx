import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";

/** The light header band at the top of inner pages: heavy black title, orange eyebrow, grey lead. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  aside,
  asideClassName = "",
  children,
}: {
  crumbs: { href?: string; label: string }[];
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
  /** Width of the aside, e.g. "w-full sm:w-[26rem]" for a landscape picture */
  asideClassName?: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-hero-light relative overflow-hidden border-b border-line">
      <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-14 sm:px-6 sm:pb-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            {eyebrow ? (
              <div className="animate-rise inline-flex items-center gap-2 rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">
                {eyebrow}
              </div>
            ) : null}
            <h1 className="animate-rise mt-4 text-4xl text-ink [--d:90ms] sm:text-5xl lg:text-6xl">{title}</h1>
            {lead ? <p className="animate-rise mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted [--d:180ms]">{lead}</p> : null}
          </div>
          {aside ? <div className={`animate-zoom-in [--d:200ms] ${asideClassName}`}>{aside}</div> : null}
        </div>
        {children}
      </div>
    </section>
  );
}

import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";

/** The dark header band used at the top of inner pages. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  aside,
  children,
}: {
  crumbs: { href?: string; label: string }[];
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="on-dark bg-mesh relative overflow-hidden text-white">
      <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-14 sm:px-6 sm:pb-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            {eyebrow ? <div className="text-sm font-medium tracking-[0.16em] text-gold uppercase">{eyebrow}</div> : null}
            <h1 className="mt-3 text-5xl text-white sm:text-6xl">{title}</h1>
            {lead ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{lead}</p> : null}
          </div>
          {aside}
        </div>
        {children}
      </div>
    </section>
  );
}

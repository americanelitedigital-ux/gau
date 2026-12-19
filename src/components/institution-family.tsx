import { CountUp } from "@/components/count-up";
import { AwardIcon, BookIcon, BuildingIcon } from "@/components/icons";
import { home } from "@/lib/content";

// GAU's family of institutions: the client's list of 20 Dec 2026 (content/home.json, "structure").
// Shown on the homepage, the Schools page and the Alliance page, so all three always list the same institutions.
// Only some of these offer courses today; those have their own school pages (content/schools.json).

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

export function InstitutionFamily({ id = "family" }: { id?: string }) {
  const s = home().structure;
  const total = s.groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-32">
      <div className="reveal on-dark bg-mesh relative overflow-hidden rounded-3xl px-6 py-10 text-white sm:px-10 sm:py-12">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div className="min-w-0">
            <p className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-soft uppercase">
              {s.eyebrow}
            </p>
            <h2 id={`${id}-heading`} className="mt-4 text-4xl text-white sm:text-5xl">
              {s.platform}
            </h2>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3 text-lg text-white/80">
              <span className="font-display text-5xl font-extrabold text-brand-soft">
                <CountUp value={total} />
              </span>
              {s.totalLabel}
            </p>
          </div>
          <ul className="grid grid-cols-3 gap-3" aria-label="Institutions by type">
            {s.groups.map((g) => (
              <li key={g.key} className="rounded-2xl border border-white/15 bg-white/5 p-4 text-center">
                <span className="block font-display text-3xl font-extrabold text-white">{g.items.length}</span>
                <span className="mt-1 block text-sm text-white/75">{g.kind}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {s.groups.map((g) => {
          const Icon = g.key === "universities" ? BuildingIcon : g.key === "academies" ? AwardIcon : BookIcon;
          return (
            <section key={g.key} aria-labelledby={`${id}-${g.key}`} className="reveal shadow-card rounded-3xl border border-line bg-white p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand-ink">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 id={`${id}-${g.key}`} className="text-xl text-ink">
                    {g.title}
                  </h3>
                  <p className="text-sm text-ink-muted">
                    {WORDS[g.items.length] ?? g.items.length} {g.kind.toLowerCase()} so far
                  </p>
                </div>
              </div>
              <ol className="mt-5 space-y-3">
                {g.items.map((it, i) => (
                  <li key={it.name} className="flex gap-3">
                    <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-paper-deep text-xs font-bold text-ink-muted">
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      {"label" in it && it.label ? (
                        <span className="mb-0.5 block text-[11px] font-bold tracking-[0.12em] text-brand-ink uppercase">{it.label}</span>
                      ) : null}
                      <span className="block leading-snug font-semibold text-ink">{it.name}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
      <p className="mt-5 text-sm text-ink-muted">
        Institution names are used as namesakes only. GAU is not an accredited university, and its courses are taught online.
      </p>
    </section>
  );
}

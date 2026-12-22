import Link from "next/link";
import { ImageSlot } from "@/components/image-slot";
import { Monogram } from "@/components/monogram";
import { getSchools, home } from "@/lib/content";

// GAU's family of institutions (content/home.json, "structure"): Global Allied Universities as a group of private
// universities led by its flagship, then the academies and institutes. Shown on the homepage, the Schools page and the
// Alliance page, so all three always list the same institutions. Only some of these offer courses today; those have
// their own school pages (content/schools.json) and are linked.

export function InstitutionFamily({ id = "family", note = true }: { id?: string; note?: boolean }) {
  const s = home().structure;
  const total = s.groups.reduce((n, g) => n + g.items.length, 0);
  const universities = s.groups.find((g) => g.key === "universities");
  const others = s.groups.filter((g) => g.key !== "universities");
  if (!universities) return null;
  const [flagship, ...rest] = universities.items as { name: string; label?: string }[];
  const schools = getSchools();
  const slugOf = (name: string) => schools.find((x) => x.name === name)?.slug;
  const flagshipSlug = slugOf(flagship.name);

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-32">
      <div className="reveal max-w-3xl">
        <h2 id={`${id}-heading`} className="text-5xl text-ink sm:text-6xl">
          {universities.title}
        </h2>
        <p className="mt-3 text-xl text-ink-muted">{s.lead}</p>
      </div>

      <div className="mt-10 grid gap-x-12 gap-y-8 lg:grid-cols-[1.05fr_1fr]">
        {/* The flagship */}
        <div className="reveal on-dark relative isolate flex min-h-96 flex-col justify-end overflow-hidden rounded-xl bg-night p-7 text-white sm:p-9">
          <ImageSlot id="flagship-scene" sizes="(min-width: 1024px) 640px, 100vw" className="kenburns absolute inset-0 -z-10" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/5" />
          {flagshipSlug ? <Monogram slug={flagshipSlug} size="lg" /> : null}
          <p className="mt-5 text-base text-brand-soft">{flagship.label} university</p>
          <h3 className="mt-1 font-display text-4xl leading-tight text-white sm:text-5xl">
            {flagshipSlug ? (
              <Link href={`/schools/${flagshipSlug}/`} className="text-white no-underline after:absolute after:inset-0 hover:text-brand-soft">
                {flagship.name}
              </Link>
            ) : (
              flagship.name
            )}
          </h3>
        </div>

        {/* The other universities, each under its field */}
        <ul className="self-center">
          {rest.map((u) => {
            const slug = slugOf(u.name);
            return (
              <li key={u.name} className="reveal border-b border-line py-5 first:pt-0 last:border-b-0 last:pb-0">
                {u.label ? <h3 className="font-display text-2xl leading-tight font-normal text-brand-ink">{u.label}</h3> : null}
                <p className="mt-1 leading-snug text-ink">
                  {slug ? (
                    <Link href={`/schools/${slug}/`} className="font-semibold text-ink underline decoration-line underline-offset-4 hover:text-brand-ink hover:decoration-brand-ink">
                      {u.name}
                    </Link>
                  ) : (
                    <span className="font-semibold">{u.name}</span>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      {/* The academies and institutes */}
      <div className="reveal mt-14 grid gap-x-12 gap-y-10 rounded-xl bg-paper-deep p-7 sm:p-9 lg:grid-cols-[0.8fr_1.3fr_1fr]">
        <div>
          <h3 className="font-display text-3xl leading-tight font-normal text-ink">{s.wider}</h3>
          <p className="mt-3 text-ink-muted">
            {s.platform}: {total} {s.totalLabel}.
          </p>
        </div>
        {others.map((g) => (
          <div key={g.key}>
            <h4 className="text-lg text-ink">
              {g.title} <span className="font-normal text-ink-muted">({g.items.length})</span>
            </h4>
            <ul className="mt-3 space-y-2.5">
              {g.items.map((it) => {
                const slug = slugOf(it.name);
                return (
                  <li key={it.name} className="leading-snug text-ink">
                    {slug ? (
                      <Link href={`/schools/${slug}/`} className="text-ink underline decoration-ink/25 underline-offset-4 hover:text-brand-ink hover:decoration-brand-ink">
                        {it.name}
                      </Link>
                    ) : (
                      it.name
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {note ? (
        <p className="mt-5 text-sm text-ink-muted">
          Institution names are used as namesakes only. GAU is not an accredited university, and its courses are taught online.
        </p>
      ) : null}
    </section>
  );
}

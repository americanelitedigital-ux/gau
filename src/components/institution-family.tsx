import Link from "next/link";
import { ImageSlot } from "@/components/image-slot";
import { InstitutionBrand } from "@/components/institution-brand";
import { Monogram } from "@/components/monogram";
import { getSchools, home } from "@/lib/content";

// GAU's family of institutions (content/home.json, "structure"): Global Allied Universities as a group of private
// universities led by its flagship, then the academies and institutes under the institution's nameplate. Shown on the
// homepage, the Schools page and the Alliance page, so all three always list the same institutions. Only some of these
// offer courses today; those have their own school pages (content/schools.json) and are linked.

export function InstitutionFamily({ id = "family", note = true }: { id?: string; note?: boolean }) {
  const s = home().structure;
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

      <div className="mt-10 grid gap-x-12 gap-y-8 lg:grid-cols-[1.25fr_1fr]">
        {/* The flagship: the picture stays clear, only its foot is shaded, behind the name */}
        <div className="reveal on-dark relative isolate flex min-h-[27rem] flex-col justify-end overflow-hidden rounded-xl bg-night text-white lg:min-h-[34rem]">
          <ImageSlot id="flagship-scene" sizes="(min-width: 1024px) 680px, 100vw" className="kenburns absolute inset-0 -z-10" />
          <div className="halo-words relative bg-gradient-to-t from-night/45 via-night/30 to-transparent p-7 pt-20 sm:p-9 sm:pt-24">
            {flagshipSlug ? <Monogram slug={flagshipSlug} size="lg" /> : null}
            <p className="halo-gold mt-4 text-lg font-semibold">{flagship.label} university</p>
            <h3 className="mt-1 font-display text-4xl leading-tight text-white sm:text-5xl">
              {flagshipSlug ? (
                <Link href={`/schools/${flagshipSlug}/`} className="text-white no-underline hover:text-gold-light">
                  {flagship.name}
                </Link>
              ) : (
                flagship.name
              )}
            </h3>
          </div>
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

      {/* The wider family: the institution's nameplate, then the academies and institutes */}
      <h3 className="reveal mt-20 font-display text-4xl leading-tight font-normal text-ink sm:text-5xl">{s.wider}</h3>
      <div className="reveal on-dark nameplate-framed relative mt-8 text-white">
        <InstitutionBrand framed={false} />
        <div className="mt-9 grid gap-x-14 gap-y-9 border-t border-[rgb(255_200_120/0.35)] pt-9 md:grid-cols-2">
          {others.map((g) => (
            <div key={g.key}>
              <h4 className="font-display text-2xl font-normal text-gold-light">{g.title}</h4>
              <ul className="mt-4 space-y-3">
                {g.items.map((it) => {
                  const slug = slugOf(it.name);
                  return (
                    <li key={it.name} className="text-lg leading-snug text-white">
                      {slug ? (
                        <Link href={`/schools/${slug}/`} className="text-white underline decoration-white/40 underline-offset-4 hover:text-gold-light hover:decoration-gold-light">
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
      </div>
      {note ? (
        <p className="mt-5 text-sm text-ink-muted">
          Institution names are used as namesakes only. GAU is not an accredited university, and its courses are taught online.
        </p>
      ) : null}
    </section>
  );
}

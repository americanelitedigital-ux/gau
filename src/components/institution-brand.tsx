import { home } from "@/lib/content";
import { logoFor } from "@/lib/logos";

// The institution's nameplate: the official seal on the left, "Global Allied Educational Institutions" beside it in gold,
// "Global Educational Alliance" underneath, and how many institutions belong to it (counted from content/home.json).
// Framed (home page, below the banner) it is a panel of its own; unframed it heads "The wider family".

export function InstitutionBrand({ as: Name = "p", id, framed = true }: { as?: "h2" | "p"; id?: string; framed?: boolean }) {
  const s = home().structure;
  const seal = logoFor("gau");
  const total = s.groups.reduce((n, g) => n + g.items.length, 0);
  // A line break before the last two words, so the name never leaves one word alone
  const words = s.platform.split(" ");
  return (
    <div data-institution-brand="" className={`nameplate ${framed ? "nameplate-framed" : ""}`}>
      {seal ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img data-logo="" src={`/images/${seal.large ?? seal.file}`} alt={seal.alt} width={480} height={480} decoding="async" className="nameplate-seal" />
      ) : null}
      <div className="min-w-0">
        <Name id={id} className="nameplate-name">
          {words.slice(0, -2).join(" ")} <span className="sm:inline-block">{words.slice(-2).join(" ")}</span>
        </Name>
        <p className="nameplate-alliance">{s.alliance}</p>
      </div>
      <p className="nameplate-count">
        <span className="nameplate-number">{total}</span> <span className="nameplate-label">{s.totalLabel}</span>
        <span className="nameplate-parts">
          {s.groups.map((g) => (
            <span key={g.key}>
              {g.items.length} {g.short}
            </span>
          ))}
        </span>
      </p>
    </div>
  );
}

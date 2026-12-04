// Visual identity per school: an accent colour and a monogram. Accents are drawn from the site palette
// (orange, indigo, and the reference site's pink/violet/blue gradient), each checked for at least 3:1 on white
// for the large numbers they colour. Presentation only; school names and facts live in content/schools.json.

import type { CSSProperties } from "react";

export type SchoolStyle = { accent: string; tint: string; code: string };

const STYLES: Record<string, SchoolStyle> = {
  aeu: { accent: "#b86a10", tint: "#fdf3e6", code: "AEU" },
  aacela: { accent: "#962fbf", tint: "#f6edfb", code: "AA" },
  aeit: { accent: "#1a7fb4", tint: "#e8f4fb", code: "AEIT" },
  iulhd: { accent: "#4f5bd5", tint: "#eef0fc", code: "IU" },
  guhs: { accent: "#0f766e", tint: "#e6f4f2", code: "GU" },
  psm: { accent: "#d62976", tint: "#fdeaf3", code: "PSM" },
  iupmbs: { accent: "#2d2487", tint: "#ecebf8", code: "IUP" },
};

const FALLBACK: SchoolStyle = { accent: "#5f6673", tint: "#f1f2f4", code: "GAU" };

export function schoolStyle(slug: string | null | undefined): SchoolStyle {
  return (slug && STYLES[slug]) || FALLBACK;
}

/** CSS custom properties for a school's colours, used as `style={accentVars(slug)}`. */
export function accentVars(slug: string | null | undefined): CSSProperties {
  const s = schoolStyle(slug);
  return { "--accent": s.accent, "--accent-tint": s.tint } as CSSProperties;
}

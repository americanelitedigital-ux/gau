// Visual identity per school: an accent colour (all within the brief's navy, gold, burgundy and emerald
// families) and a monogram. Presentation only; school names and facts live in content/schools.json.

import type { CSSProperties } from "react";

export type SchoolStyle ={ accent: string; tint: string; code: string };

const STYLES: Record<string, SchoolStyle> = {
  aeu: { accent: "#b08d57", tint: "#f6eedd", code: "AEU" },
  aacela: { accent: "#7b1e2b", tint: "#f8ecee", code: "AA" },
  aeit: { accent: "#1f3d7a", tint: "#e8eef8", code: "AEIT" },
  iulhd: { accent: "#0f5c45", tint: "#e6f2ec", code: "IU" },
  guhs: { accent: "#2f7a6a", tint: "#e5f2ef", code: "GU" },
  psm: { accent: "#8c4a5a", tint: "#f5eaed", code: "PSM" },
  iupmbs: { accent: "#6b5b3e", tint: "#f2ede4", code: "IUP" },
};

const FALLBACK: SchoolStyle = { accent: "#4b5468", tint: "#eef0f4", code: "GAU" };

export function schoolStyle(slug: string | null | undefined): SchoolStyle {
  return (slug && STYLES[slug]) || FALLBACK;
}

/** CSS custom properties for a school's colours, used as `style={accentVars(slug)}`. */
export function accentVars(slug: string | null | undefined): CSSProperties {
  const s = schoolStyle(slug);
  return { "--accent": s.accent, "--accent-tint": s.tint } as CSSProperties;
}

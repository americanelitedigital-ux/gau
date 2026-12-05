// Small helpers with no data imports, safe to use in browser components.

export function formatPrice(usd: number): string {
  if (usd === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(usd);
}

export function platformLabel(p: "kajabi" | "thinkific"): string {
  return p === "kajabi" ? "Kajabi" : "Thinkific";
}

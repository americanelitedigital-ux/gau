import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StagingBanner } from "@/components/staging-banner";
import { getSchools, site } from "@/lib/content";
import { isStaging } from "@/lib/site-mode";

// Display serif for headings (as the brief specifies) and a modern sans-serif for everything else
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://globalallieduniversities.com"),
  title: { default: site.brand.name, template: `%s · ${site.brand.name}` },
  description: "Online, non-degree professional courses. Enrollment and payment take place on Kajabi and Thinkific.",
  // Staging builds tell search engines not to index anything
  robots: isStaging ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-gold px-5 py-3 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <SiteHeader
          brandName={site.brand.shortName}
          schools={getSchools().map((s) => ({ slug: s.slug, name: s.name, role: s.role }))}
        />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <StagingBanner />
      </body>
    </html>
  );
}

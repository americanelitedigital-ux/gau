import type { Metadata } from "next";
import "./globals.css";
import { AssistantWidget } from "@/components/assistant-widget";
import { BackToTop } from "@/components/back-to-top";
import { MusicDock } from "@/components/music-control";
import { InteractiveEffects } from "@/components/interactive-effects";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StagingBanner } from "@/components/staging-banner";
import { getSchools, home, site } from "@/lib/content";
import { isStaging } from "@/lib/site-mode";
import { shareDefaults } from "@/lib/seo";

// "Ask GAU" (backend B6): "basic" (free search), "on" (AI), "test" or "off"; set by the build, see server/assistant.mjs
const assistantMode = process.env.NEXT_PUBLIC_ASSISTANT;

// Fonts: headings use the self-hosted font declared in globals.css; everything else is the system font.

export const metadata: Metadata = {
  metadataBase: new URL("https://globalallieduniversities.com"),
  title: { default: site.brand.name, template: `%s · ${site.brand.name}` },
  description: "Online, non-degree professional courses. Enrollment and payment take place on Kajabi and Thinkific.",
  // Link previews for pages without their own (each page normally sets its own with pageMeta in src/lib/seo.ts)
  ...shareDefaults,
  // Staging builds tell search engines not to index anything
  robots: isStaging ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-[60] rounded-lg bg-brand-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <SiteHeader
          brandName={site.brand.shortName}
          identity={home().identity}
          schools={getSchools().map((s) => ({ slug: s.slug, name: s.name, role: s.role }))}
        />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <BackToTop />
        {(assistantMode === "basic" || assistantMode === "test" || assistantMode === "on") && <AssistantWidget mode={assistantMode} />}
        <MusicDock />
        <InteractiveEffects />
        <StagingBanner />
      </body>
    </html>
  );
}

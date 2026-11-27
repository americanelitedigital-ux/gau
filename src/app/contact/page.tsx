import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Pending } from "@/components/review";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach Global Allied Universities Online.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
        eyebrow="Contact"
        title={
          <>
            Get in <em className="text-gradient-gold pr-1">touch</em>
          </>
        }
      />
      <div className="mx-auto grid max-w-5xl gap-5 px-4 py-16 sm:px-6 md:grid-cols-2">
        <Pending what="contact email, phone and support hours" reviewRef="S5 sitemap; to be confirmed by Prof. Davidson">
          The live sites list contact details. They will be copied here once confirmed as current.
        </Pending>
        <Pending what="enquiry form connected to Brevo" reviewRef="Phase 5 integration; consent wording needs approval" />
      </div>
    </>
  );
}

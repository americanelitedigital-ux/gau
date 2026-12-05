import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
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
            Get in <em>touch</em>
          </>
        }
      />
      <div className="mx-auto grid max-w-5xl items-start gap-6 px-4 py-16 sm:px-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <ContactForm />
        <div className="grid gap-5">
          <Pending what="contact email, phone and support hours" reviewRef="S5 sitemap; to be confirmed by Prof. Davidson">
            The live sites list contact details. They will be copied here once confirmed as current.
          </Pending>
          <Pending
            what="privacy notice for this form, and the consent wording for an optional “send me updates” box"
            reviewRef="Backend phase B1; legal review"
          >
            The form runs in test mode until both are approved and GAU&apos;s Brevo account is connected.
          </Pending>
        </div>
      </div>
    </>
  );
}

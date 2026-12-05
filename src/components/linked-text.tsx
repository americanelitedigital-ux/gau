// Plain text from /content with the site's contact email and phone number turned into links.

import { Fragment } from "react";
import { site } from "@/lib/content";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PATTERN = new RegExp(`(${escape(site.contact.email)}|${escape(site.contact.phone)})`);

export function LinkedText({ text }: { text: string }) {
  return (
    <>
      {text.split(PATTERN).map((part, i) =>
        part === site.contact.email ? (
          <a key={i} href={`mailto:${site.contact.email}`} className="font-medium text-ink underline underline-offset-2">
            {part}
          </a>
        ) : part === site.contact.phone ? (
          <a key={i} href={site.contact.phoneHref} className="font-medium whitespace-nowrap text-ink underline underline-offset-2">
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

import { site } from "@/lib/content";

/** An email link to GAU with the subject filled in and, if given, the points to answer already in the message. */
export function inquiryHref(subject: string, include: readonly string[] = []): string {
  const body = include.length ? `&body=${encodeURIComponent(include.map((i) => `${i}:\r\n\r\n`).join(""))}` : "";
  return `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}${body}`;
}

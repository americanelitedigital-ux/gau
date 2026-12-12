// What the AI assistant (backend phase B6) is allowed to know: the website's own APPROVED content, turned into
// one plain-text reference. The assistant answers only from this text, so it can never say more than the site
// already says. Anything still pending approval is left out, exactly as the production build leaves it out.
//
// The text must come out byte-for-byte the same on every request (no dates, no random order), because it is
// sent as a cached prompt: an identical prefix is billed at about a twentieth of the normal input price.

import about from "../content/about.json" with { type: "json" };
import coursesFile from "../content/courses.json" with { type: "json" };
import disclosuresFile from "../content/disclosures.json" with { type: "json" };
import faq from "../content/faq.json" with { type: "json" };
import home from "../content/home.json" with { type: "json" };
import legal from "../content/legal.json" with { type: "json" };
import pagesFile from "../content/pages.json" with { type: "json" };
import schoolsFile from "../content/schools.json" with { type: "json" };
import site from "../content/site.json" with { type: "json" };

/** Main pages the assistant may link to. Course and school pages are added from the content. */
export const MAIN_PAGES = [
  ["/", "Home"],
  ["/courses/", "Course catalog"],
  ["/programs/", "Programs"],
  ["/weekend-university/", "Weekend University"],
  ["/free-education/", "Free education"],
  ["/schools/", "Schools"],
  ["/admissions/", "Admissions and FAQ"],
  ["/online-learning/", "Online learning"],
  ["/about/", "About GAU"],
  ["/contact/", "Contact"],
  ["/sign-in/", "Student sign-in"],
  ["/legal/disclosures/", "Important notices"],
  ["/legal/terms/", "Terms of Use"],
  ["/legal/privacy/", "Privacy Policy"],
  ["/legal/refunds/", "Refund Policy"],
  ["/legal/accessibility/", "Accessibility"],
];

const approved = (x) => x?.status === "approved";

/** Every string inside a value (string, array or object), in order, skipping notes meant for editors. */
function strings(value) {
  if (value == null) return [];
  if (typeof value === "string") return value.trim() ? [value.trim()] : [];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (typeof value === "object")
    return Object.entries(value)
      .filter(([k]) => !k.startsWith("_") && !["status", "approval", "reviewRef", "source", "sources"].includes(k))
      .flatMap(([, v]) => strings(v));
  return [];
}

const price = (usd) => (usd === 0 ? "Free" : `$${Number(usd).toLocaleString("en-US")}`);

/**
 * Builds the reference text and the set of page paths the assistant may link to.
 * Takes the content as an argument so tests can pass their own.
 */
export function buildKnowledge(content) {
  const { about, courses, disclosures, faq, home, legal, pages = [], schools, site } = content;
  const paths = new Set(MAIN_PAGES.map(([p]) => p));
  const out = [];
  const section = (title) => out.push("", `# ${title}`);

  section("Global Allied Universities (GAU)");
  out.push(
    `${site.brand.name} is a family of six online universities and schools: the flagship, American Elite University, and five schools. Courses are online and non-degree. Enrollment and payment happen on GAU's course platforms (Kajabi and Thinkific), reached from each course's page on this website.`,
  );
  if (approved(site.operator)) out.push(`Operator: ${site.operator.legal || site.operator.text}`);

  if (approved(site.contact)) {
    section("Contact GAU (page: /contact/)");
    out.push(`Email: ${site.contact.email}`, `Phone: ${site.contact.phone}`);
  }

  if (approved(home)) {
    section("Who we are, mission and vision (page: /about/)");
    out.push(...strings([home.intro, home.who, home.mission, home.vision, home.philosophy, home.realWorld.paragraphs]));
  }

  if (approved(about)) {
    section("About GAU (page: /about/)");
    out.push(...strings({ mission: about.mission, formula: about.formula, philosophy: about.philosophy }));
    out.push("", "## Founder and lead author", ...strings(about.founder), ...strings(about.faculty));
    if (about.motto) out.push("", ...strings(about.motto));
  }

  if (approved(site.enrollmentSteps)) {
    section("How to enroll (page: /admissions/)");
    site.enrollmentSteps.steps.forEach((s, i) => out.push(`${i + 1}. ${s.title}: ${s.text}`));
  }

  if (approved(faq)) {
    section("Frequently asked questions (page: /admissions/)");
    for (const item of faq.items) {
      out.push(`Q: ${item.q}`, `A: ${item.a}${item.link?.href ? ` (page: ${item.link.href})` : ""}`);
    }
  }

  const notices = disclosures.filter(approved);
  if (notices.length) {
    section("Important notices (page: /legal/disclosures/)");
    for (const d of notices) out.push(`- ${d.label}: ${d.text}`);
  }

  if (approved(legal)) {
    section("Policies");
    for (const [slug, page] of Object.entries(legal.pages)) {
      out.push("", `## ${page.title} (page: /legal/${slug}/; updated ${page.updated})`);
      if (page.lead) out.push(page.lead);
      for (const s of page.sections) out.push(`${s.heading}: ${strings(s.body).join(" ")}`);
    }
  }

  for (const p of pages.filter(approved)) {
    paths.add(`/${p.slug}/`);
    section(`${p.title} (page: /${p.slug}/)`);
    out.push(p.lead);
    for (const s of p.sections) {
      const text = [...(s.paragraphs ?? []), ...(s.bullets ?? [])].join(" ");
      if (text) out.push(`${s.heading}: ${text}`);
    }
    if (p.inquiry) out.push(`To ask, email GAU and include: ${p.inquiry.include.join("; ")}.`);
  }

  const liveSchools = schools.filter(approved);
  const schoolName = new Map(liveSchools.map((s) => [s.slug, s.name]));
  section("Universities and schools (page: /schools/)");
  for (const s of liveSchools) {
    paths.add(`/schools/${s.slug}/`);
    const p = s.profile ?? {};
    out.push("", `## ${s.name} (${s.role}; page: /schools/${s.slug}/)`);
    out.push(...strings([s.audience && `For: ${s.audience}`, p.tagline, p.overview, p.mission, p.whoIntro]));
    if (p.whoFor?.length) out.push(...p.whoFor.map((w) => `- ${w}`));
    if (p.outcomes?.length) out.push("What you learn to do:", ...p.outcomes.map((o) => `- ${o}`));
    out.push(...strings([p.note, p.faculty]));
  }

  const liveCourses = courses.filter((c) => c.review?.status === "approved");
  const platformName = { kajabi: "Kajabi", thinkific: "Thinkific" };
  section(`Courses (${liveCourses.length} in the catalog; page: /courses/)`);
  out.push("Each line: title | school | price in US dollars | type and format | checkout platform | page | description");
  for (const c of liveCourses) {
    const page = `/courses/${c.slug}/`;
    paths.add(page);
    const school = schoolName.get(c.schoolSlug) ?? "Global Allied Universities";
    const parts = [c.title, school, price(c.priceUsd), `${c.typeLabel}, ${c.format}`, platformName[c.platform] ?? c.platform, page];
    if (c.description) parts.push(c.description.replace(/\s+/g, " ").trim());
    out.push(`- ${parts.join(" | ")}`);
  }

  return { text: out.join("\n").trim() + "\n", paths, courseCount: liveCourses.length };
}

/** This deployment's content, as it stands in content/. Pending items are still in it: filter before use. */
export const siteContent = {
  about,
  courses: coursesFile.courses,
  disclosures: disclosuresFile.disclosures,
  faq,
  home,
  legal,
  pages: pagesFile.pages,
  schools: schoolsFile.schools,
  site,
};

let cached;
/** The reference built from this deployment's content, made once per server instance. */
export function knowledge() {
  cached ??= buildKnowledge(siteContent);
  return cached;
}

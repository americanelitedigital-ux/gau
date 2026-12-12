// The free version of "Ask GAU": finds the answer on the website by keyword, with no AI, no key and no cost.
// Nothing leaves this server. Answers are GAU's own approved wording, quoted as it stands on the site, so this
// makes no claims of its own (the one exception is the crisis message). The AI version is in server/assistant.mjs.
//
// Order of the checks, and why:
//   1. The exact wording of an FAQ question or course title, or a course or school named in full ("How much is
//      the Lion Pride Leadership Certification?").
//   2. Questions where a wrong answer could mislead someone (refunds, accreditation, degrees and credit, medical
//      advice, income). These come before any course search, so "Will I get a job?" gets the results notice and
//      not a course that happens to have "job" in its title.
//   3. Course searches ("courses on telehealth").
//   4. Other common questions (enrolling, prices, certificates, contact ...).
//   5. Any other FAQ item, notice or policy section that clearly matches; otherwise "not found", with contacts.
//
// FAQ answers are shown with the question they belong to. Many start with "Yes" or "No", which could be read the
// wrong way if the visitor worded the question differently.

const MAX_PASSAGE = 600;
const approved = (x) => x?.status === "approved";
// "(Online University Course)" is on dozens of titles; the links are easier to read without it
const courseLink = (c) => ({ label: `${c.name.replace(/ \(Online University Course\)$/, "")}: ${usd(c.price)}`, path: c.path });
const usd = (n) => (n === 0 ? "Free" : `$${Number(n).toLocaleString("en-US")}`);

// Words that say nothing about the topic
const STOP = new Set(
  `a about after all also am an and any anyone anything are as at be been before being best but by can cant could did do does doing dont
  each else every find for from get gets getting give gives go going good got had has have having hello help hey hi how i id if im in
  info information into is isnt it its just know let like list looking me more most much my need no not of offer offered offers on one
  or our out please question really say see show so some something tell than thank thanks that the their them then there these they
  thing things this those to too up us use very want wanted was way we were what whats when where which while who why will with would
  yes you your yours gau global allied universities university`.split(/\s+/),
);
// Words about courses in general: they signal a course search but don't say which course
const GENERIC = new Set(
  `course courses class classes training train learn learning study studying teach teaches taught program programs programme
  programmes workshop workshops intensive lesson lessons subject subjects topic topics available catalog catalogue online website
  student students buy purchase take start enroll enrol register join sign signup cost costs price prices priced pricing fee fees
  pay payment cheap cheapest expensive free certificate certificates access long`.split(/\s+/),
);

/** Lower-case words without accents or punctuation. */
export function words(text) {
  return String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1);
}
// "leaders", "leadership" and "leader" become one word
const stem = (w) => (w.length > 3 ? w.replace(/(?<=..[^su])s$/, "") : w).slice(0, 6);
const stems = (text) => new Set(words(text).map(stem));

function topicOf(question, alsoDrop = new Set()) {
  return [...new Set(words(question).filter((w) => !STOP.has(w) && !alsoDrop.has(w)))];
}

/** Prepares the approved content for searching. Anything pending approval is left out, as on the live site. */
export function buildIndex(content) {
  const { about, courses, disclosures, faq, home, legal, pages = [], schools, site } = content;
  const liveSchools = schools.filter(approved).map((s) => ({
    name: s.name,
    overview: s.profile?.overview ?? s.profile?.tagline ?? "",
    path: `/schools/${s.slug}/`,
    slug: s.slug,
    audience: s.audience ?? "",
    title: stems(s.name),
    // What the school says it covers, for topics no course title mentions
    covers: stems([s.audience, s.profile?.overview, s.profile?.whoIntro, ...(s.profile?.whoFor ?? []), ...(s.profile?.outcomes ?? [])].filter(Boolean).join(" ")),
  }));
  const schoolOf = new Map(liveSchools.map((s) => [s.slug, s]));
  const liveCourses = courses
    .filter((c) => c.review?.status === "approved")
    .map((c) => {
      const school = schoolOf.get(c.schoolSlug);
      return {
        name: c.title,
        price: c.priceUsd,
        path: `/courses/${c.slug}/`,
        title: stems(c.title),
        body: stems(c.description ?? ""),
        // The same text the catalog page searches, so a "search the catalog" link never opens an empty list
        hay: `${c.title} ${school?.name ?? ""} ${school?.audience ?? ""} ${c.format ?? ""}`.toLowerCase(),
      };
    });

  const faqItems = approved(faq)
    ? faq.items.map((i) => ({ kind: "faq", q: i.q, text: i.a, link: i.link?.href ? { label: i.link.label, path: i.link.href } : null }))
    : [];
  const notices = disclosures.filter(approved);
  const passages = [
    ...faqItems.map((i) => ({ ...i, head: stems(i.q), body: stems(i.text) })),
    ...(approved(legal)
      ? Object.entries(legal.pages).flatMap(([slug, page]) =>
          page.sections.map((s) => {
            const text = [s.body].flat().join(" ");
            return {
              kind: "policy",
              q: `${page.title}: ${s.heading}`,
              text,
              link: { label: page.title, path: `/legal/${slug}/` },
              head: stems(`${page.title} ${s.heading}`),
              body: stems(text),
            };
          }),
        )
      : []),
    ...(approved(home)
      ? [home.mission, home.vision, { heading: home.philosophy.heading, statement: home.philosophy.paragraphs.join(" ") }].map((m) => ({
          kind: "about",
          q: m.heading,
          text: m.statement,
          link: { label: "About GAU", path: "/about/" },
          head: stems(m.heading),
          body: stems(m.statement),
        }))
      : []),
    ...notices.map((d) => ({
      kind: "notice",
      q: d.label,
      text: d.text,
      link: { label: "Important notices", path: "/legal/disclosures/" },
      head: stems(d.label),
      body: stems(d.text),
    })),
  ];

  // Rare words count for more than common ones
  const weigh = (docs) => {
    const seen = new Map();
    for (const d of docs) for (const t of new Set([...(d.title ?? d.head), ...(d.body ?? [])])) seen.set(t, (seen.get(t) ?? 0) + 1);
    return (t) => Math.log(1 + docs.length / (1 + (seen.get(t) ?? 0)));
  };
  return {
    schools: liveSchools,
    courses: liveCourses,
    faq: faqItems,
    notices,
    passages,
    pages: new Map(pages.filter(approved).map((p) => [p.slug, p])),
    founder: approved(about) ? about.founder : null,
    contact: approved(site.contact) ? site.contact : null,
    courseWeight: weigh(liveCourses),
    passageWeight: weigh(passages),
  };
}

const CONTACT = { label: "Contact GAU", path: "/contact/" };
const CATALOG = { label: "Course catalog", path: "/courses/" };

function clip(text) {
  if (text.length <= MAX_PASSAGE) return text;
  const cut = text.slice(0, MAX_PASSAGE);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return `${end > 200 ? cut.slice(0, end + 1) : `${cut.trim()}…`} The full text is on the page below.`;
}

const uniqueLinks = (links) => {
  const seen = new Set();
  return links.filter((l) => l && !seen.has(l.path) && seen.add(l.path));
};

function quote(p, extra = []) {
  const from = { faq: "From our FAQ", policy: "From our policies", notice: "From our important notices", about: "From our About page" }[p.kind];
  const links = uniqueLinks([p.link ?? { label: "Admissions and FAQ", path: "/admissions/" }, ...extra]);
  return { answer: `${from}: “${p.q}”\n\n${clip(p.text)}`, links };
}

function notFound(index) {
  const c = index.contact;
  return {
    answer: `I couldn't find an answer to that on this website. Try a shorter question or search the course catalog${
      c ? `, or ask GAU directly: ${c.email} or ${c.phone}` : ""
    }.`,
    links: [CONTACT, CATALOG],
  };
}

/** How well a course matches: share of the topic found anywhere, and in the title (0 to 1 each). */
function rankCourses(index, topic) {
  const query = [...new Set(topic.map(stem))];
  const total = query.reduce((n, t) => n + index.courseWeight(t), 0);
  if (!total) return [];
  return index.courses
    .map((c, order) => {
      let title = 0;
      let any = 0;
      for (const t of query) {
        const w = index.courseWeight(t);
        if (c.title.has(t)) title += w;
        if (c.title.has(t) || c.body.has(t)) any += w;
      }
      return { c, order, title: title / total, any: any / total };
    })
    .filter((r) => r.any >= 0.6)
    .sort((a, b) => b.title - a.title || b.any - a.any || a.order - b.order);
}

function courseAnswer(index, ranked, topic) {
  const top = ranked.slice(0, 3).map((r) => r.c);
  const raw = topic.join(" ");
  const inCatalog = index.courses.filter((c) => topic.every((w) => c.hay.includes(w))).length;
  const all =
    inCatalog > top.length ? { label: `See all ${inCatalog} matches in the catalog`, path: `/courses/?q=${encodeURIComponent(raw)}` } : CATALOG;
  return {
    answer:
      top.length === 1
        ? "This course matches your question. Its page has the details and the enroll button."
        : "These courses are the closest matches. Each page has the details and the enroll button.",
    links: [...top.map(courseLink), all],
  };
}

/** Answers one question from the approved content. Returns { answer, links }. */
export function searchAnswer(question, index) {
  const q = question.toLowerCase().replace(/[’]/g, "'");
  const item = (pattern) => {
    const p = index.faq.find((i) => pattern.test(i.q));
    return p ? quote(p) : null;
  };
  const notice = (id) => {
    const d = index.notices.find((n) => n.id === id);
    return d ? quote({ kind: "notice", q: d.label, text: d.text, link: { label: "Important notices", path: "/legal/disclosures/" } }) : null;
  };

  const policy = (pattern) => {
    const p = index.passages.find((i) => i.kind === "policy" && pattern.test(i.q));
    return p ? quote(p) : null;
  };

  const aboutItem = (pattern) => {
    const p = index.passages.find((i) => i.kind === "about" && pattern.test(i.q));
    return p ? quote(p) : null;
  };

  // Not a website question. Never answer this one with a course or "not found".
  if (/suicid|kill (myself|me)|end my life|self[- ]?harm|(hurt|harm)(ing)? myself|want to die/.test(q))
    return {
      answer:
        "This website can't help in a crisis, but people can, right now. If you might be in danger, call your local emergency number. In the US you can call or text 988 (Suicide & Crisis Lifeline) at any time, free of charge.",
      links: [],
    };

  const meaning = topicOf(question);
  if (!meaning.length && /\b(hi|hello|hey|thanks|thank you)\b/.test(q))
    return {
      answer: "Hello! Ask about GAU's courses, prices, how to enroll, certificates, refunds or the schools.",
      links: [CATALOG, { label: "Admissions and FAQ", path: "/admissions/" }],
    };

  // 1a. The exact wording of an FAQ question or a course title
  const said = ` ${words(question).join(" ")} `;
  const says = (text) => said.includes(` ${words(text).join(" ")} `);
  const exactFaq = index.faq.find((i) => says(i.q));
  if (exactFaq) return quote(exactFaq);
  const onlyTitle = index.courses.filter((c) => said === ` ${words(c.name).join(" ")} `);
  if (onlyTitle.length) return courseAnswer(index, onlyTitle.map((c) => ({ c })), words(onlyTitle[0].name));

  // 1b. A course or school named in full. Every word that carries meaning must be in the name.
  const named = topicOf(question, new Set(["much", "cost", "costs", "price", "fee", "course", "courses", "class", "enroll", "online"]));
  const inName = (set) => named.length >= 2 && named.every((w) => set.has(stem(w)));
  const asksForCourse = /\b(course|class|training|program|workshop|intensive|lesson)(s|es|me|mes)?\b|\b(learn|study|teach)\b/.test(q);
  const school = !asksForCourse && index.schools.find((s) => inName(s.title));
  if (school) return { answer: `${school.name}\n\n${clip(school.overview)}`, links: [{ label: school.name, path: school.path }, CATALOG] };
  const namedCourses = index.courses.filter((c) => inName(c.title));
  if (namedCourses.length) return courseAnswer(index, rankCourses(index, named), named);

  // 2. Questions where a wrong answer could mislead someone
  const sensitive = [
    [/refund|money[- ]?back|cancel|exchange|return (my|the|a) /, () => item(/refund/i) ?? notice("exchange")],
    [/\b(un|non)?acc?redit|recogni[sz]ed|recognition|legit|scam|\bfake\b|real (university|school)|bppe|approved by/, () => item(/accredit/i) ?? notice("namesake")],
    [/licen[sc]/, () => item(/certificate/i) ?? notice("certificate")],
    [/degree|bachelor|master'?s\b|\bmba\b|\bphd\b|doctora|diploma|\bcredits?\b(?! card)|\bc[em][eu]s?\b/, () => item(/degree/i) ?? notice("no-credit")],
    [/medical advice|therap|diagnos|\bcures?\b|treatment|\btreat\b|\bmy (doctor|depression|anxiety|condition|illness|health)/, () => item(/medical advice/i) ?? notice("health")],
    [/\bearn|income|salar|make money|money (can|will|do)|guarantee|promise|\broi\b|return on investment|\b(a|my|new|get|find|land) job|hired|promot(ed|ion)|\braise\b/, () => item(/result|income/i) ?? notice("results")],
  ];
  // "Who is Dr. Davidson, MD, MBA?" is about the person, not about degrees on offer
  if (index.founder && /(who|about).*(davidson|founder)|founder/.test(q)) {
    const note = index.notices.find((n) => n.id === "author");
    return {
      answer: [`${index.founder.name}. ${index.founder.tagline}`, clip(index.founder.bio[0]), note?.text].filter(Boolean).join("\n\n"),
      links: [{ label: "About the founder", path: "/about/" }],
    };
  }
  for (const [pattern, reply] of sensitive) {
    const hit = pattern.test(q) && reply();
    if (hit) return hit;
  }

  // 3a. Pages with one clear subject. "Scholarship", "become an instructor" and the like never mean a course title.
  const pageAnswer = (slug) => {
    const p = index.pages.get(slug);
    if (!p) return null;
    const first = p.sections.find((s) => /where it stands|available today|conditions/i.test(s.heading)) ?? null;
    const text = first ? [...(first.paragraphs ?? []), ...(first.bullets ?? [])].join(" ") : "";
    return { answer: `${p.title}\n\n${clip([p.lead, text].filter(Boolean).join(" "))}`, links: [{ label: p.title, path: `/${p.slug}/` }, CONTACT] };
  };
  const pageTopics = [
    [/scholarship|financial (aid|assistance|help)|\bgrants?\b.*(me|student)|bursary/, "scholarships"],
    [/(invite|book|request|hire).*(founder|davidson|speaker|speak)|keynote|speaking (engagement|request)/, "invite-our-founder"],
    [/verif|authentic|genuine certificate|confirm.*certificate/, "credential-verification"],
    [/(become|be) an? (instructor|teacher|professor|faculty|course creator|lecturer)|teach (at|for|with) (gau|you|global)|submit a course|create a course/, "teach-with-us"],
    [/partner(ship)?s?\b|affiliat(e|ed|ion) (university|institution|academy|institute|with)|collaborat/, "partnerships"],
    [/corporate|train (my|our) (team|staff|employees)|for my (company|employees|staff)|employee training/, "corporate-training"],
    [/ambassador|referral|affiliate (program|marketing)|commission/, "ambassadors"],
    [/sponsor|donat/, "sponsorship"],
    [/alumni/, "alumni"],
  ];
  for (const [pattern, slug] of pageTopics) {
    const hit = pattern.test(q) && pageAnswer(slug);
    if (hit) return hit;
  }

  // 3b. Course searches
  if (/\bfree\b|no cost|without paying/.test(q)) {
    const free = index.courses.filter((c) => c.price === 0);
    if (free.length)
      return {
        answer: free.length === 1 ? "One course in the catalog is free:" : `${free.length} courses in the catalog are free:`,
        links: [...free.slice(0, 5).map(courseLink), CATALOG],
      };
  }
  const topic = topicOf(question, GENERIC);
  const ranked = rankCourses(index, topic);
  if (asksForCourse && ranked.length) return courseAnswer(index, ranked, topic);

  const topicStems = [...new Set(topic.map(stem))];
  const covering = topicStems.length ? index.schools.filter((s) => topicStems.every((t) => s.covers.has(t))) : [];
  const schoolsFor = () => ({
    answer: `No course title matches that, but ${covering.length === 1 ? "this school covers" : "these schools cover"} the subject:`,
    links: [...covering.slice(0, 3).map((s) => ({ label: s.name, path: s.path })), CATALOG],
  });
  if (asksForCourse && covering.length) return schoolsFor();

  // 4. Other common questions
  const common = [
    [/diploma|degree/, () => pageAnswer("certificates")],
    [/tolerance|unesco|world peace/, () => pageAnswer("peace-and-human-development")],
    [/\bcareer\b/, () => pageAnswer("career-development")],
    [/\bfaculty\b/, () => pageAnswer("faculty")],
    [/password|log ?in|sign(ing)?[ -]?in\b|my (account|courses)\b/, () => ({
      answer:
        "Courses are on two platforms, Kajabi and Thinkific, and each has its own account. The student sign-in page has the link for each one. Not sure which? The welcome email from your course comes from the platform you used.",
      links: [{ label: "Student sign-in", path: "/sign-in/" }, CONTACT],
    })],
    [/how long|expire|\baccess\b|365/, () => item(/how long|access/i)],
    [/certificat/, () => item(/certificate/i)],
    [/credit card|paypal|installment|instalment|payment|\bpay\b|checkout/, () => item(/enroll/i)],
    [/price|\bcosts?\b|how much|\bfees?\b|tuition|cheap|expensive|afford/, () => {
      const p = index.faq.find((i) => /cost|price/i.test(i.q));
      const paid = index.courses.map((c) => c.price).filter((n) => n > 0);
      if (!p || !paid.length) return p && quote(p);
      const a = quote(p, [CATALOG]);
      return { ...a, answer: `${a.answer}\n\nPaid courses in the catalog are ${usd(Math.min(...paid))} to ${usd(Math.max(...paid))}.` };
    }],
    [/enrol|sign ?up|register|\bjoin\b|\bapply|application|admission|get started/, () => item(/enroll/i)],
    // The site shows campus illustrations, so this answer says plainly that the programs are online
    [/campus|in[- ]person|face[- ]to[- ]face|\bvisit\b/, () => policy(/what we offer/i)],
    [/own pace|self[- ]?paced|schedule|\blive\b|deadline|start date|when (do|does|can|will) .*(start|begin)|on[- ]?line/, () => item(/pace/i)],
    [/child|\bkids?\b|\bage\b|under 1\d|teenager|\bminors?\b/, () => policy(/children/i)],
    [/who (writes|wrote|teaches|made)|author|instructor|teacher|professor/, () => item(/who writes/i)],
    [/which school|choose|what schools|\bschools\b|universities/, () => ({
      answer: `GAU has ${index.schools.length} universities and schools:\n${index.schools.map((s) => `- ${s.name}`).join("\n")}`,
      links: [{ label: "Compare the schools", path: "/schools/" }],
    })],
    [/contact|phone|\bcall\b|e-?mail|speak|talk|\bhuman\b|support|address|\bwhere are you\b|location/, () => item(/contact/i)],
    [/\bmission\b/, () => aboutItem(/mission/i)],
    [/\bvision\b/, () => aboutItem(/vision/i)],
    [/philosophy/, () => aboutItem(/philosophy/i)],
    [/what is (gau|global allied)|about (gau|global allied)/, () => item(/what is global/i)],
  ];
  for (const [pattern, reply] of common) {
    const hit = pattern.test(q) && reply();
    if (hit) return hit;
  }

  // 5. Anything else that clearly matches: most of the question's words, at least one of them in the heading
  const query = [...new Set(meaning.map(stem))];
  const total = query.reduce((n, t) => n + index.passageWeight(t), 0);
  if (total) {
    const best = index.passages
      .map((p) => {
        let score = 0;
        let head = 0;
        for (const t of query) {
          const w = index.passageWeight(t);
          if (p.head.has(t)) head += w;
          if (p.head.has(t) || p.body.has(t)) score += w;
        }
        return { p, score: score / total, head: head / total };
      })
      .filter((r) => r.score >= 0.6 && r.head > 0)
      .sort((a, b) => b.score + b.head - (a.score + a.head))[0];
    if (best) return quote(best.p);
  }
  if (ranked.length && ranked[0].title >= 0.6) return courseAnswer(index, ranked, topic);
  if (covering.length && topic.length <= 3) return schoolsFor();
  return notFound(index);
}

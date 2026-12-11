// Tests for the AI assistant (backend phase B6). Run: npm test
// Claude is never called: "on" mode tests use a stand-in client that records the request and returns a set reply.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import Anthropic from "@anthropic-ai/sdk";
import about from "../content/about.json" with { type: "json" };
import coursesFile from "../content/courses.json" with { type: "json" };
import disclosuresFile from "../content/disclosures.json" with { type: "json" };
import faq from "../content/faq.json" with { type: "json" };
import legal from "../content/legal.json" with { type: "json" };
import schoolsFile from "../content/schools.json" with { type: "json" };
import site from "../content/site.json" with { type: "json" };
import { buildKnowledge, knowledge } from "./assistant-knowledge.mjs";
import {
  ANSWER_SCHEMA,
  DEFAULT_MODEL,
  LIMITS,
  TEST_REPLY,
  assistantRoute,
  buildRequest,
  modeOf,
  readAnswer,
  validateConversation,
} from "./assistant.mjs";

const NOW = 1_800_000_000_000;
const SITE = "https://globalallieduniversities.com";
const ON = { ASSISTANT_ENABLED: "on", ANTHROPIC_API_KEY: "test-key" };
const kb = knowledge();
const COURSE = [...kb.paths].find((p) => p.startsWith("/courses/") && p !== "/courses/");
const allow = () => true;

function post(body, { origin = SITE, headers = {}, raw } = {}) {
  return new Request(`${SITE}/api/assistant/`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(origin ? { origin } : {}), ...headers },
    body: raw ?? JSON.stringify(body),
  });
}
const ask = (text) => ({ messages: [{ role: "user", text }] });

/** Stand-in for the Anthropic client: records each request, answers with `reply` (or throws it). */
function fakeClient(reply) {
  const calls = [];
  return {
    calls,
    beta: {
      messages: {
        create: async (params) => {
          calls.push(params);
          if (reply instanceof Error) throw reply;
          return reply;
        },
      },
    },
  };
}
const claudeSays = (obj, extra = {}) => ({
  model: DEFAULT_MODEL,
  stop_reason: "end_turn",
  content: [{ type: "thinking", thinking: "" }, { type: "text", text: JSON.stringify(obj) }],
  usage: { input_tokens: 40, cache_read_input_tokens: 20000, cache_creation_input_tokens: 0, output_tokens: 120 },
  ...extra,
});

function run(request, env, deps = {}) {
  const logs = [];
  const res = assistantRoute(request, env, {
    now: () => NOW,
    limiter: allow,
    hourly: allow,
    log: (m) => logs.push(m),
    info: (m) => logs.push(m),
    ...deps,
  });
  return res.then(async (r) => ({ status: r.status, body: r.status === 204 ? null : await r.json(), headers: r.headers, logs }));
}

describe("knowledge", () => {
  it("contains only approved content, with every course and school page", () => {
    assert.ok(kb.courseCount > 100);
    assert.ok(kb.text.includes("info@globalallieduniversities.com"));
    assert.ok(kb.text.includes("/legal/refunds/"));
    assert.ok(kb.paths.has("/schools/aeu/"));
    assert.equal([...kb.paths].filter((p) => /^\/courses\/.+\//.test(p)).length, kb.courseCount);
    // The course hidden on 11 Dec 2026 (pending) must not be known
    assert.ok(!kb.text.includes("Purpose, Peace, and the Lion Leader Life"));
    assert.ok(!kb.paths.has("/courses/aeu-purpose-peace-and-the-lion-leader-life/"));
  });

  it("leaves out anything not approved", () => {
    const base = {
      about: { status: "pending", mission: { headline: "SECRET-ABOUT" } },
      courses: [
        { slug: "a", title: "Shown Course", schoolSlug: "s1", priceUsd: 0, typeLabel: "Course", format: "Online", platform: "kajabi", review: { status: "approved" } },
        { slug: "b", title: "SECRET-COURSE", schoolSlug: "s1", priceUsd: 10, typeLabel: "Course", format: "Online", platform: "kajabi", review: { status: "pending" } },
      ],
      disclosures: [{ label: "SECRET-NOTICE", text: "x", status: "pending" }],
      faq: { status: "pending", items: [{ q: "SECRET-FAQ", a: "x" }] },
      legal: { status: "pending", pages: {} },
      schools: [
        { slug: "s1", name: "School One", role: "School", status: "approved", profile: {} },
        { slug: "s2", name: "SECRET-SCHOOL", role: "School", status: "pending", profile: {} },
      ],
      site: { brand: { name: "Global Allied Universities" }, contact: { status: "pending", email: "SECRET-EMAIL" }, enrollmentSteps: { status: "pending", steps: [] } },
    };
    const k = buildKnowledge(base);
    assert.ok(k.text.includes("Shown Course | School One | Free"));
    for (const secret of ["SECRET-ABOUT", "SECRET-COURSE", "SECRET-NOTICE", "SECRET-FAQ", "SECRET-SCHOOL", "SECRET-EMAIL"])
      assert.ok(!k.text.includes(secret), secret);
    assert.ok(k.paths.has("/courses/a/") && !k.paths.has("/courses/b/") && !k.paths.has("/schools/s2/"));
  });

  it("is identical every time it is built, so the prompt cache can be reused", () => {
    const content = () =>
      structuredClone({
        about,
        courses: coursesFile.courses,
        disclosures: disclosuresFile.disclosures,
        faq,
        legal,
        schools: schoolsFile.schools,
        site,
      });
    assert.equal(buildKnowledge(content()).text, buildKnowledge(content()).text);
    assert.equal(buildKnowledge(content()).text, kb.text);
    assert.ok(!/\b20\d\d-\d\d-\d\dT/.test(kb.text), "no timestamps");
  });
});

describe("modes", () => {
  it("is off unless switched on, and 'on' needs the API key", () => {
    assert.equal(modeOf({}), "off");
    assert.equal(modeOf({ ASSISTANT_ENABLED: "yes" }), "off");
    assert.equal(modeOf({ ASSISTANT_ENABLED: "on" }), "off");
    assert.equal(modeOf({ ASSISTANT_ENABLED: " TEST " }), "test");
    assert.equal(modeOf(ON), "on");
  });

  it("off: refuses questions without calling Claude", async () => {
    const client = fakeClient(claudeSays({ answer: "x", links: [] }));
    const r = await run(post(ask("Hello")), {}, { client });
    assert.equal(r.status, 503);
    assert.equal(r.body.mode, "off");
    assert.equal(client.calls.length, 0);
  });

  it("GET reports the mode and course count without calling Claude", async () => {
    const client = fakeClient(claudeSays({ answer: "x", links: [] }));
    const r = await run(new Request(`${SITE}/api/assistant/`), ON, { client });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true, mode: "on", courses: kb.courseCount });
    assert.equal(client.calls.length, 0);
  });

  it("test: answers with the sample reply and never calls Claude", async () => {
    const client = fakeClient(claudeSays({ answer: "x", links: [] }));
    const r = await run(post(ask("Which courses are free?")), { ASSISTANT_ENABLED: "test" }, { client });
    assert.equal(r.status, 200);
    assert.equal(r.body.mode, "test");
    assert.equal(r.body.answer, TEST_REPLY.answer);
    assert.equal(client.calls.length, 0);
  });
});

describe("checks before any AI call", () => {
  it("refuses other websites and requests without an origin", async () => {
    const client = fakeClient(claudeSays({ answer: "x", links: [] }));
    for (const origin of ["https://evil.example", null]) {
      const r = await run(post(ask("Hi"), { origin }), ON, { client });
      assert.equal(r.status, 403);
    }
    assert.equal(client.calls.length, 0);
  });

  it("checks the conversation", () => {
    assert.equal(validateConversation({}).ok, false);
    assert.equal(validateConversation({ messages: [] }).ok, false);
    assert.equal(validateConversation(ask("   ")).error, "Please type a question.");
    assert.match(validateConversation(ask("x".repeat(LIMITS.question + 1))).error, /under 600 characters/);
    assert.equal(validateConversation({ messages: [{ role: "assistant", text: "hi" }] }).ok, false);
    assert.equal(validateConversation({ messages: [{ role: "user", text: "a" }, { role: "user", text: "b" }] }).ok, false);
    assert.equal(validateConversation({ messages: [{ role: "user", text: "a" }, { role: "assistant", text: "b" }] }).ok, false);
    assert.equal(validateConversation({ messages: Array.from({ length: 13 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: "q" })) }).ok, false);
  });

  it("keeps only the latest turns, still starting with the visitor", () => {
    const messages = Array.from({ length: 11 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: `m${i}` }));
    const { ok, history } = validateConversation({ messages });
    assert.ok(ok);
    assert.equal(history[0].role, "user");
    assert.equal(history.at(-1).text, "m10");
    assert.ok(history.length <= LIMITS.keep);
  });

  it("refuses oversized and unreadable requests", async () => {
    const big = await run(post(null, { raw: JSON.stringify({ messages: [{ role: "user", text: "x".repeat(30000) }] }) }), ON);
    assert.equal(big.status, 413);
    const junk = await run(post(null, { raw: "{nope" }), ON);
    assert.equal(junk.status, 400);
    const form = await run(post(null, { raw: "q=hi", headers: { "content-type": "application/x-www-form-urlencoded" } }), ON);
    assert.equal(form.status, 415);
  });

  it("limits questions per visitor and per hour", async () => {
    const client = fakeClient(claudeSays({ answer: "x", links: [] }));
    const perVisitor = await run(post(ask("Hi")), ON, { client, limiter: () => false });
    assert.equal(perVisitor.status, 429);
    const perHour = await run(post(ask("Hi")), ON, { client, hourly: () => false });
    assert.equal(perHour.status, 503);
    assert.equal(client.calls.length, 0);
  });
});

describe("on: asking Claude", () => {
  it("sends the rules and the cached reference, with the safety fallback", async () => {
    const client = fakeClient(claudeSays({ answer: "Yes.", links: [] }));
    await run(post({ messages: [{ role: "user", text: "First" }, { role: "assistant", text: "Reply" }, { role: "user", text: "Second" }] }), ON, { client });
    assert.equal(client.calls.length, 1);
    const p = client.calls[0];
    assert.equal(p.model, "claude-opus-5-5");
    assert.deepEqual(p.betas, ["server-side-fallback-2026-07-01"]);
    assert.equal(p.fallbacks, "default");
    assert.deepEqual(p.thinking, { type: "adaptive" });
    assert.equal(p.output_config.effort, "low");
    assert.deepEqual(p.output_config.format, { type: "json_schema", schema: ANSWER_SCHEMA });
    assert.equal(p.system.length, 2);
    assert.deepEqual(p.system[1].cache_control, { type: "ephemeral" });
    assert.ok(p.system[1].text.includes(kb.text));
    assert.deepEqual(p.messages, [
      { role: "user", content: "First" },
      { role: "assistant", content: "Reply" },
      { role: "user", content: "Second" },
    ]);
    assert.ok(!("temperature" in p) && !("budget_tokens" in p.thinking));
    assert.match(p.metadata.user_id, /^[\w-]{16}$/);
  });

  it("builds the same cached prefix for every question", () => {
    const a = buildRequest({ env: ON, history: [{ role: "user", text: "A" }], kb, userKey: "k1" });
    const b = buildRequest({ env: ON, history: [{ role: "user", text: "B" }], kb, userKey: "k2" });
    assert.deepEqual(a.system, b.system);
  });

  it("uses another model only when ASSISTANT_MODEL says so", () => {
    const p = buildRequest({ env: { ...ON, ASSISTANT_MODEL: "claude-haiku-5-5" }, history: [{ role: "user", text: "A" }], kb, userKey: "k" });
    assert.equal(p.model, "claude-haiku-5-5");
  });

  it("returns the answer and keeps only links to real pages of this site", async () => {
    const client = fakeClient(
      claudeSays({
        answer: "  Here is the course.  ",
        links: [
          { label: "The course", path: COURSE },
          { label: "Same again", path: `https://globalallieduniversities.com${COURSE}` },
          { label: "Refunds", path: "/legal/refunds" },
          { label: "Made up", path: "/courses/not-a-real-course/" },
          { label: "Elsewhere", path: "https://evil.example/" },
          { label: "Contact", path: "/contact/" },
        ],
      }),
    );
    const r = await run(post(ask("Tell me about a course")), ON, { client });
    assert.equal(r.status, 200);
    assert.equal(r.body.answer, "Here is the course.");
    assert.deepEqual(r.body.links, [
      { label: "The course", path: COURSE },
      { label: "Refunds", path: "/legal/refunds/" },
      { label: "Contact", path: "/contact/" },
    ]);
  });

  it("logs token counts only, never the question or the answer", async () => {
    const client = fakeClient(claudeSays({ answer: "PRIVATE-ANSWER", links: [] }));
    const r = await run(post(ask("PRIVATE-QUESTION about my health")), ON, { client });
    assert.equal(r.logs.length, 1);
    assert.match(r.logs[0], /cache_read=20000/);
    assert.ok(!r.logs.join(" ").includes("PRIVATE"));
  });

  it("handles a refusal, a cut-off reply and a reply that is not JSON", () => {
    const refused = readAnswer({ stop_reason: "refusal", content: [] }, kb.paths);
    assert.match(refused.answer, /can't help with that/);
    const cut = readAnswer({ stop_reason: "max_tokens", content: [{ type: "text", text: '{"answer": "Hal' }] }, kb.paths);
    assert.match(cut.answer, /could not answer/);
    const notJson = readAnswer({ stop_reason: "end_turn", content: [{ type: "text", text: "Hello!" }] }, kb.paths);
    assert.match(notJson.answer, /could not answer/);
    const empty = readAnswer(claudeSays({ answer: "   ", links: [] }), kb.paths);
    assert.match(empty.answer, /could not answer/);
  });

  it("turns API errors into friendly messages without leaking details", async () => {
    const rate = Anthropic.APIError.generate(429, { type: "error", error: { type: "rate_limit_error", message: "slow down" } }, "slow down", new Headers());
    const r1 = await run(post(ask("Hi")), ON, { client: fakeClient(rate) });
    assert.equal(r1.status, 503);
    assert.match(r1.body.error, /busy/);

    const server = Anthropic.APIError.generate(500, { type: "error", error: { type: "api_error", message: "boom" } }, "boom", new Headers());
    const r2 = await run(post(ask("Hi")), ON, { client: fakeClient(server) });
    assert.equal(r2.status, 502);
    assert.ok(!JSON.stringify(r2.body).includes("boom"));
    assert.deepEqual(r2.logs, ["assistant: Claude API error 500"]);

    const r3 = await run(post(ask("Hi")), ON, { client: fakeClient(new Anthropic.APIConnectionError({ message: "offline" })) });
    assert.equal(r3.status, 502);
  });
});

// Tests for the contact form server (backend phase B1). Run: npm test
// Brevo is never called: live-mode tests use a stand-in fetch that records what would have been sent.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateContact } from "../shared/contact-rules.mjs";
import { contactRoute, createRateLimiter, isLive } from "./contact.mjs";

const NOW = 1_800_000_000_000;
const SITE = "https://gau-chi.vercel.app";
const good = {
  name: "Test Person",
  email: "test.person@example.com",
  topic: "courses",
  message: "Which course suits a new clinic manager?",
  website: "",
  startedAt: NOW - 10_000,
};
const LIVE = {
  CONTACT_MODE: "live",
  BREVO_API_KEY: "test-key",
  CONTACT_TO_EMAIL: "inbox@example.org",
  CONTACT_FROM_EMAIL: "website@example.org",
};
const UPDATES = { BREVO_LIST_ID: "7", BREVO_DOI_TEMPLATE_ID: "12", BREVO_DOI_REDIRECT_URL: `${SITE}/contact/confirmed/` };

function post(body, { origin = SITE, headers = {}, raw } = {}) {
  return new Request(`${SITE}/api/contact/`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(origin ? { origin } : {}), ...headers },
    body: raw ?? JSON.stringify(body),
  });
}

/** Stand-in for fetch that records calls and answers with the given statuses in turn. */
function fakeFetch(...statuses) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    const status = statuses[calls.length - 1] ?? 201;
    return new Response(status === 204 ? null : "{}", { status });
  };
  fn.calls = calls;
  return fn;
}

const quiet = { now: () => NOW, limiter: () => true, log: () => {} };

async function run(request, env = {}, deps = {}) {
  const res = await contactRoute(request, env, { ...quiet, ...deps });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

describe("validateContact (shared by browser and server)", () => {
  it("accepts a complete message and tidies it", () => {
    const r = validateContact({ ...good, name: "  Test \n Person ", message: "Hello there,\r\nmore text." });
    assert.equal(r.ok, true);
    assert.equal(r.value.name, "Test Person");
    assert.equal(r.value.message, "Hello there,\nmore text.");
    assert.equal(r.value.updates, false);
  });
  it("reports every missing field with a message for the visitor", () => {
    const r = validateContact({});
    assert.equal(r.ok, false);
    assert.deepEqual(Object.keys(r.errors).sort(), ["email", "message", "name", "topic"]);
  });
  it("rejects malformed email addresses", () => {
    for (const email of ["name", "name@", "@example.com", "name@example", "a b@example.com", "name@example.c"]) {
      assert.ok(validateContact({ ...good, email }).errors.email, email);
    }
    assert.equal(validateContact({ ...good, email: "first.last+tag@mail.example.co.uk" }).errors.email, undefined);
  });
  it("enforces length limits and known topics", () => {
    assert.ok(validateContact({ ...good, name: "A" }).errors.name);
    assert.ok(validateContact({ ...good, message: "short" }).errors.message);
    assert.ok(validateContact({ ...good, message: "x".repeat(5001) }).errors.message);
    assert.ok(validateContact({ ...good, topic: "anything" }).errors.topic);
  });
  it("removes control characters and ignores non-text values", () => {
    const r = validateContact({ ...good, name: "Test\u0000 Person\u0007", email: 42 });
    assert.equal(r.value.name, "Test Person");
    assert.ok(r.errors.email);
  });
  it("treats updates as opted in only when exactly true", () => {
    assert.equal(validateContact({ ...good, updates: "yes" }).value.updates, false);
    assert.equal(validateContact({ ...good, updates: true }).value.updates, true);
  });
});

describe("contactRoute: test mode (the default)", () => {
  it("accepts a valid message, calls nothing and says it is test mode", async () => {
    const f = fakeFetch();
    const r = await run(post(good), {}, { fetch: f });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true, mode: "test" });
    assert.equal(f.calls.length, 0);
    assert.equal(r.headers.get("cache-control"), "no-store");
  });
  it("stays in test mode when CONTACT_MODE is live but a setting is missing", async () => {
    const f = fakeFetch();
    const r = await run(post(good), { ...LIVE, BREVO_API_KEY: "" }, { fetch: f });
    assert.equal(r.body.mode, "test");
    assert.equal(f.calls.length, 0);
    assert.equal(isLive({ ...LIVE, CONTACT_MODE: "test" }), false);
    assert.equal(isLive(LIVE), true);
  });
  it("returns field errors for an invalid message", async () => {
    const r = await run(post({ ...good, email: "nope" }));
    assert.equal(r.status, 400);
    assert.ok(r.body.errors.email);
  });
});

describe("contactRoute: protection", () => {
  it("only accepts POST (and OPTIONS)", async () => {
    const r = await run(new Request(`${SITE}/api/contact/`, { method: "GET", headers: { origin: SITE } }));
    assert.equal(r.status, 405);
    assert.equal(r.headers.get("allow"), "POST, OPTIONS");
  });
  it("refuses requests without an Origin or from another site", async () => {
    assert.equal((await run(post(good, { origin: null }))).status, 403);
    assert.equal((await run(post(good, { origin: "https://evil.example" }))).status, 403);
  });
  it("allows sites listed in CONTACT_ALLOWED_ORIGINS, with CORS headers", async () => {
    const env = { CONTACT_ALLOWED_ORIGINS: "https://www.example.org/, https://example.org" };
    const r = await run(post(good, { origin: "https://www.example.org" }), env);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("access-control-allow-origin"), "https://www.example.org");
    const pre = await contactRoute(
      new Request(`${SITE}/api/contact/`, { method: "OPTIONS", headers: { origin: "https://example.org" } }),
      env,
      quiet,
    );
    assert.equal(pre.status, 204);
    assert.match(pre.headers.get("access-control-allow-methods"), /POST/);
  });
  it("uses the forwarded host when the site sits behind a proxy", async () => {
    const r = await run(
      post(good, { origin: "https://gau.example.org", headers: { "x-forwarded-host": "gau.example.org" } }),
    );
    assert.equal(r.status, 200);
  });
  it("rejects other content types, oversized bodies and unreadable JSON", async () => {
    assert.equal((await run(post(good, { headers: { "content-type": "text/plain" } }))).status, 415);
    assert.equal((await run(post({ ...good, message: "x".repeat(20000) }))).status, 413);
    assert.equal((await run(post(null, { raw: "{not json" }))).status, 400);
    assert.equal((await run(post(null, { raw: "[1,2]" }))).status, 400);
  });
  it("silently drops messages that fill the hidden field, even in live mode", async () => {
    const f = fakeFetch();
    const r = await run(post({ ...good, website: "http://spam.example" }), LIVE, { fetch: f });
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
    assert.equal(f.calls.length, 0);
  });
  it("rejects forms sent too fast, with no start time, or from the future", async () => {
    assert.equal((await run(post({ ...good, startedAt: NOW - 500 }))).status, 400);
    assert.equal((await run(post({ ...good, startedAt: undefined }))).status, 400);
    assert.equal((await run(post({ ...good, startedAt: NOW + 120000 }))).status, 400);
  });
  it("limits valid messages per connection, without counting failed attempts", async () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 60000 });
    const ip = { headers: { "x-forwarded-for": "203.0.113.9" } };
    const send = (body, t = NOW) => run(post(body, ip), {}, { limiter, now: () => t });
    assert.equal((await send({ ...good, email: "bad" })).status, 400); // not counted
    assert.equal((await send(good)).status, 200);
    assert.equal((await send(good)).status, 200);
    const blocked = await send(good);
    assert.equal(blocked.status, 429);
    assert.equal(blocked.headers.get("retry-after"), "600");
    assert.equal((await send(good, NOW + 61000)).status, 200); // window passed
    const other = await run(post(good, { headers: { "x-forwarded-for": "198.51.100.4" } }), {}, { limiter });
    assert.equal(other.status, 200);
  });
});

describe("contactRoute: live mode (Brevo stand-in)", () => {
  it("emails the enquiry to GAU with the visitor as reply-to", async () => {
    const f = fakeFetch(201);
    const r = await run(post(good), LIVE, { fetch: f });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true, mode: "live", updates: false });
    assert.equal(f.calls.length, 1);
    const [{ url, init, body }] = f.calls;
    assert.equal(url, "https://api.brevo.com/v3/smtp/email");
    assert.equal(init.headers["api-key"], "test-key");
    assert.deepEqual(body.to, [{ email: "inbox@example.org" }]);
    assert.deepEqual(body.replyTo, { email: good.email, name: good.name });
    assert.equal(body.sender.email, "website@example.org");
    assert.equal(body.subject, "Website enquiry: Choosing a course");
    assert.match(body.textContent, /Which course suits a new clinic manager\?/);
    assert.match(body.textContent, /Asked for updates: No/);
  });
  it("starts double opt-in only when asked and configured", async () => {
    const f = fakeFetch(201, 204);
    const r = await run(post({ ...good, updates: true }), { ...LIVE, ...UPDATES }, { fetch: f });
    assert.deepEqual(r.body, { ok: true, mode: "live", updates: true });
    assert.equal(f.calls.length, 2);
    assert.equal(f.calls[1].url, "https://api.brevo.com/v3/contacts/doubleOptinConfirmation");
    assert.deepEqual(f.calls[1].body, {
      email: good.email,
      includeListIds: [7],
      templateId: 12,
      redirectionUrl: UPDATES.BREVO_DOI_REDIRECT_URL,
    });
  });
  it("does not add anyone to a list when the list is not configured", async () => {
    const f = fakeFetch(201);
    const r = await run(post({ ...good, updates: true }), LIVE, { fetch: f });
    assert.equal(r.body.updates, false);
    assert.equal(f.calls.length, 1);
  });
  it("reports a failure when Brevo refuses, without logging personal data", async () => {
    const logs = [];
    const r = await run(post(good), LIVE, { fetch: fakeFetch(401), log: (m) => logs.push(m) });
    assert.equal(r.status, 502);
    assert.equal(r.body.ok, false);
    assert.equal(logs.length, 1);
    assert.match(logs[0], /status 401/);
    assert.ok(!logs.join(" ").includes(good.email) && !logs.join(" ").includes(good.message));
  });
  it("reports a failure when Brevo cannot be reached", async () => {
    const down = async () => {
      throw new TypeError("fetch failed");
    };
    const r = await run(post(good), LIVE, { fetch: down });
    assert.equal(r.status, 502);
  });
  it("still succeeds when the enquiry is sent but the opt-in step fails", async () => {
    const r = await run(post({ ...good, updates: true }), { ...LIVE, ...UPDATES }, { fetch: fakeFetch(201, 400) });
    assert.deepEqual(r.body, { ok: true, mode: "live", updates: false });
  });
});

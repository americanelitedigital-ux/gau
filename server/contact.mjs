// The contact form's server side (backend phase B1). Standard web Request in, Response out, so the same code
// runs as a Vercel Function (api/contact.mjs), in the local preview (scripts/preview.mjs) and in tests.
//
// TEST MODE (the default): every check runs exactly as in live mode, then the message is dropped.
// Nothing is sent, stored or logged.
//
// LIVE MODE: only when CONTACT_MODE is "live" AND the Brevo settings below are present. It emails the enquiry to
// GAU's inbox through Brevo and, only if the visitor ticked the updates box, starts Brevo's double opt-in (the
// person must confirm by email before being added to the list). Switch it on only after Dr. Davidson and the
// legal reviewer approve the consent wording and privacy policy.
//
// Settings: Vercel project environment variables. Never put them in code or git.
//   CONTACT_MODE             "live" to send; anything else means test mode
//   BREVO_API_KEY            Brevo API key
//   CONTACT_TO_EMAIL         GAU inbox that receives enquiries
//   CONTACT_FROM_EMAIL       sender address verified in Brevo
//   BREVO_LIST_ID            } optional, for the updates list:
//   BREVO_DOI_TEMPLATE_ID    } Brevo list, double opt-in email template,
//   BREVO_DOI_REDIRECT_URL   } and the page people see after confirming
//   CONTACT_ALLOWED_ORIGINS  optional, comma-separated sites allowed to post here besides this one
//                            (for example the final domain, if the site and this function are hosted apart)
//
// Privacy: message content and email addresses are never logged. The rate limit keeps a short-lived, hashed
// fingerprint of the sender's IP address in memory only.

import { createHash } from "node:crypto";
import { MAX_BODY_BYTES, MIN_FILL_MS, topicLabel, validateContact } from "../shared/contact-rules.mjs";

const BREVO = "https://api.brevo.com/v3";
const SEND_FAILED = "Your message could not be sent just now. Please try again later.";

/** True only when live mode is switched on and everything it needs is configured. */
export function isLive(env) {
  return env.CONTACT_MODE === "live" && Boolean(env.BREVO_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL);
}

/**
 * Allows a few messages per sender in a time window. Best effort: each server instance keeps its own memory,
 * which is cleared when the instance stops. If spam gets through, add Cloudflare Turnstile (free).
 */
export function createRateLimiter({ limit = 5, windowMs = 10 * 60 * 1000 } = {}) {
  const hits = new Map();
  return (key, now) => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    const allowed = recent.length < limit;
    if (allowed) recent.push(now);
    if (hits.size > 10000) hits.clear(); // memory guard under a flood
    hits.set(key, recent);
    return allowed;
  };
}

const sharedLimiter = createRateLimiter();

function json(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

/** CORS headers when the request comes from an allowed site; null when the site is not allowed. */
export function corsFor(request, env) {
  const origin = request.headers.get("origin");
  if (!origin) return null; // browsers always send Origin on a form POST; anything without it is not our form
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    return null;
  }
  const ownHost = request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host;
  if (originHost === ownHost) return {};
  const extra = (env.CONTACT_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim().replace(/\/$/, ""))
    .filter(Boolean);
  if (extra.includes(origin)) return { "access-control-allow-origin": origin, vary: "Origin" };
  return null;
}

export function clientKey(request) {
  const ip =
    request.headers.get("x-real-ip") ||
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    "unknown";
  return createHash("sha256").update(ip).digest("base64url").slice(0, 16);
}

async function brevo(env, doFetch, pathname, body) {
  return doFetch(`${BREVO}${pathname}`, {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
}

/**
 * Handles one request to /api/contact.
 * @param {Request} request
 * @param {Record<string, string | undefined>} env  usually process.env
 * @param {{ fetch?: typeof fetch, now?: () => number, limiter?: (key: string, now: number) => boolean, log?: (msg: string) => void }} [deps]
 */
export async function contactRoute(request, env, deps = {}) {
  const doFetch = deps.fetch ?? fetch;
  const now = (deps.now ?? Date.now)();
  const limiter = deps.limiter ?? sharedLimiter;
  const log = deps.log ?? ((msg) => console.error(msg));

  const cors = corsFor(request, env);

  if (request.method === "OPTIONS") {
    if (!cors) return new Response(null, { status: 403 });
    return new Response(null, {
      status: 204,
      headers: {
        ...cors,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "content-type",
        "access-control-max-age": "600",
      },
    });
  }
  if (request.method !== "POST") return json(405, { ok: false, error: "Use POST." }, { allow: "POST, OPTIONS" });
  if (!cors) return json(403, { ok: false, error: "This form only accepts messages from the GAU website." });

  if (!(request.headers.get("content-type") ?? "").includes("application/json"))
    return json(415, { ok: false, error: "Send the form as JSON." }, cors);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES)
    return json(413, { ok: false, error: "The message is too long." }, cors);
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) return json(413, { ok: false, error: "The message is too long." }, cors);

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return json(400, { ok: false, error: "The form data could not be read." }, cors);
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    return json(400, { ok: false, error: "The form data could not be read." }, cors);

  const live = isLive(env);
  const mode = live ? "live" : "test";

  // Hidden field that people never see or fill in: if it has a value, a bot filled it. Answer as if all went
  // well, so the bot learns nothing, and drop the message.
  if (typeof data.website === "string" && data.website.trim() !== "") return json(200, { ok: true, mode }, cors);

  const startedAt = Number(data.startedAt);
  if (!Number.isFinite(startedAt) || now - startedAt < MIN_FILL_MS || startedAt > now + 60000)
    return json(400, { ok: false, error: "Please wait a few seconds, then send the form again." }, cors);

  const { ok, errors, value } = validateContact(data);
  if (!ok) return json(400, { ok: false, errors }, cors);

  // Counted only for valid messages, so a visitor correcting mistakes is never locked out
  if (!limiter(clientKey(request), now))
    return json(429, { ok: false, error: "Too many messages from this connection. Please try again in a few minutes." }, {
      ...cors,
      "retry-after": "600",
    });

  if (!live) return json(200, { ok: true, mode: "test" }, cors);

  // ---- Live: email the enquiry to GAU ----
  const wantsUpdates =
    value.updates && Boolean(env.BREVO_LIST_ID && env.BREVO_DOI_TEMPLATE_ID && env.BREVO_DOI_REDIRECT_URL);
  const topic = topicLabel(value.topic);
  const textContent = [
    "New enquiry from the GAU website contact form.",
    "",
    `Name: ${value.name}`,
    `Email: ${value.email}`,
    `Topic: ${topic}`,
    `Asked for updates: ${wantsUpdates ? "Yes (a confirmation email was sent; they join the list only after confirming)" : "No"}`,
    `Received: ${new Date(now).toISOString()}`,
    "",
    "Message:",
    value.message,
    "",
    "Reply to this email to answer the sender directly.",
  ].join("\n");

  try {
    const res = await brevo(env, doFetch, "/smtp/email", {
      sender: { name: "GAU website", email: env.CONTACT_FROM_EMAIL },
      to: [{ email: env.CONTACT_TO_EMAIL }],
      replyTo: { email: value.email, name: value.name },
      subject: `Website enquiry: ${topic}`,
      textContent,
    });
    if (!res.ok) {
      log(`contact: Brevo email failed with status ${res.status}`);
      return json(502, { ok: false, error: SEND_FAILED }, cors);
    }
  } catch (e) {
    log(`contact: Brevo email request failed (${e instanceof Error ? e.name : "error"})`);
    return json(502, { ok: false, error: SEND_FAILED }, cors);
  }

  // ---- Live, optional: double opt-in for updates. The enquiry is already sent, so a failure here only
  // means no confirmation email; the visitor still gets a success answer. ----
  let updates = false;
  if (wantsUpdates) {
    try {
      const res = await brevo(env, doFetch, "/contacts/doubleOptinConfirmation", {
        email: value.email,
        includeListIds: [Number(env.BREVO_LIST_ID)],
        templateId: Number(env.BREVO_DOI_TEMPLATE_ID),
        redirectionUrl: env.BREVO_DOI_REDIRECT_URL,
      });
      updates = res.ok;
      if (!res.ok) log(`contact: Brevo double opt-in failed with status ${res.status}`);
    } catch (e) {
      log(`contact: Brevo double opt-in request failed (${e instanceof Error ? e.name : "error"})`);
    }
  }

  return json(200, { ok: true, mode: "live", updates }, cors);
}

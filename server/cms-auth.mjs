// Staff sign-in for the content editor at /admin/ (backend phase B3). Standard web Request in, Response out, so
// the same code runs as a Vercel Function (api/cms-auth.mjs), in the local preview and in tests.
//
// The editor (Decap CMS) saves changes as commits to the GitHub repository, so staff sign in with GitHub:
//   1. /admin/ opens a pop-up at /api/cms-auth/?provider=github. This sends the person to GitHub to sign in,
//      with a one-time "state" value kept in a short-lived cookie to block forged sign-ins.
//   2. GitHub sends them back to /api/cms-auth/?code=…&state=…. The code is swapped for an access token, and the
//      token is only accepted if the GitHub account is named as a super admin or admin below AND may write to
//      the website's repository. Everyone else is turned away, even other people with access to the repository.
//   3. The pop-up hands the token to the /admin/ window (same site only) and closes.
//
// Roles (decided 11 Dec 2026: only super admins and admins may edit):
//   super admin  edits and publishes; manages who is an admin (these lists in Vercel, and GitHub access)
//   admin        edits and publishes; with the recommended GitHub rule (docs/STAFF-EDITING.md) an admin's
//                change needs a super admin's approval before it goes live
//
// Settings: Vercel project environment variables. Never put them in code or git.
//   CMS_GITHUB_CLIENT_ID      } from the GitHub OAuth App created for the editor; its callback URL must be
//   CMS_GITHUB_CLIENT_SECRET  } https://globalallieduniversities.com/api/cms-auth/
//   CMS_SUPER_ADMINS          GitHub usernames of the super admins, comma-separated (at least one, or sign-in is off)
//   CMS_ADMINS                GitHub usernames of the admins, comma-separated (may be empty)
//   CMS_GITHUB_REPO           optional, default americanelitedigital-ux/gau
//   CMS_GITHUB_SCOPE          optional, default public_repo; set to "repo" if the repository is made private
//
// Privacy: nothing is stored or logged. The access token goes only to the /admin/ window of this same site.

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const STATE_COOKIE = "gau_cms_state";
const DEFAULT_REPO = "americanelitedigital-ux/gau";
const NO_ACCESS =
  "Only the website's super admins and admins can use the editor. Ask a super admin to add this GitHub account.";
const FAILED = "Sign-in did not complete. Close this window and try again.";

/** A comma- or space-separated list of GitHub usernames, compared without case and without a leading "@". */
function names(value) {
  return new Set(
    String(value ?? "")
      .split(/[\s,]+/)
      .map((n) => n.trim().replace(/^@/, "").toLowerCase())
      .filter(Boolean),
  );
}

/** "super admin", "admin", or null for anyone else. */
export function roleOf(login, env) {
  const who = String(login ?? "").toLowerCase();
  if (!who) return null;
  if (names(env.CMS_SUPER_ADMINS).has(who)) return "super admin";
  if (names(env.CMS_ADMINS).has(who)) return "admin";
  return null;
}

/** Sign-in is on only with the GitHub app settings and at least one super admin. */
export function isConfigured(env) {
  return Boolean(env.CMS_GITHUB_CLIENT_ID && env.CMS_GITHUB_CLIENT_SECRET && names(env.CMS_SUPER_ADMINS).size > 0);
}

function readCookie(request, name) {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return "";
}

function sameSecret(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}

const clearCookie = `${STATE_COOKIE}=; Path=/api/cms-auth; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

function page(status, title, body, { script = "", headers = {} } = {}) {
  const hash = script ? `'sha256-${createHash("sha256").update(script).digest("base64")}'` : "'none'";
  const html =
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">` +
    `<title>${title}</title></head><body style="font-family:system-ui,sans-serif;margin:2rem;line-height:1.5">` +
    `<p>${body}</p>${script ? `<script>${script}</script>` : ""}</body></html>`;
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "referrer-policy": "no-referrer",
      "x-robots-tag": "noindex, nofollow",
      "content-security-policy": `default-src 'none'; script-src ${hash}; style-src 'unsafe-inline'; frame-ancestors 'none'`,
      ...headers,
    },
  });
}

/**
 * The page GitHub returns to. It speaks Decap CMS's pop-up handshake: it announces itself to the window that
 * opened it, waits for that window to answer, then sends the result. Both directions are limited to this site's
 * own address, so no other site can receive the token.
 */
function handOff(status, content, role) {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const script =
    `(function(){var o=location.origin,m=${JSON.stringify(message).replace(/</g, "\\u003c")};` +
    `function r(e){if(e.origin!==o)return;window.removeEventListener("message",r);e.source.postMessage(m,o);}` +
    `window.addEventListener("message",r);if(window.opener){window.opener.postMessage("authorizing:github",o);}})();`;
  const text = status === "success" ? `Signed in as ${role}. This window will close.` : content.message;
  return page(status === "success" ? 200 : 403, "Staff sign-in", text, { script, headers: { "set-cookie": clearCookie } });
}

/** Handles /api/cms-auth/: starts the GitHub sign-in, or finishes it when GitHub returns with a code. */
export async function cmsAuthRoute(request, env, { fetchImpl = fetch } = {}) {
  if (request.method !== "GET") return new Response(null, { status: 405, headers: { allow: "GET" } });
  if (!isConfigured(env)) {
    return page(503, "Staff sign-in", "Staff sign-in is not set up yet. Ask the site administrator.");
  }
  const url = new URL(request.url);
  const callback = `${url.origin}${url.pathname}`;
  const q = url.searchParams;

  // Step 1: send the person to GitHub.
  if (!q.has("code") && !q.has("error")) {
    if ((q.get("provider") ?? "github") !== "github") return page(400, "Staff sign-in", "Unknown sign-in provider.");
    const state = randomBytes(24).toString("hex");
    const github = new URL("https://github.com/login/oauth/authorize");
    github.searchParams.set("client_id", env.CMS_GITHUB_CLIENT_ID);
    github.searchParams.set("redirect_uri", callback);
    github.searchParams.set("scope", env.CMS_GITHUB_SCOPE || "public_repo");
    github.searchParams.set("state", state);
    github.searchParams.set("allow_signup", "false");
    return new Response(null, {
      status: 302,
      headers: {
        location: github.toString(),
        "cache-control": "no-store",
        "set-cookie": `${STATE_COOKIE}=${state}; Path=/api/cms-auth; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      },
    });
  }

  // Step 2: GitHub sent the person back.
  if (!sameSecret(q.get("state") ?? "", readCookie(request, STATE_COOKIE))) return handOff("error", { message: FAILED });
  if (q.has("error")) return handOff("error", { message: "Sign-in was cancelled. Close this window and try again." });

  try {
    const tokenResponse = await fetchImpl("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        client_id: env.CMS_GITHUB_CLIENT_ID,
        client_secret: env.CMS_GITHUB_CLIENT_SECRET,
        code: q.get("code"),
        redirect_uri: callback,
      }),
    });
    const token = tokenResponse.ok ? (await tokenResponse.json()).access_token : undefined;
    if (!token) {
      console.error(`cms-auth: token exchange failed (${tokenResponse.status})`);
      return handOff("error", { message: FAILED });
    }

    const github = {
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${token}`,
        "user-agent": "gau-website-cms",
        "x-github-api-version": "2022-11-28",
      },
    };

    // Only the named super admins and admins get into the editor...
    const userResponse = await fetchImpl("https://api.github.com/user", github);
    const role = userResponse.ok ? roleOf((await userResponse.json()).login, env) : null;
    if (!role) return handOff("error", { message: NO_ACCESS });

    // ...and only if GitHub also lets that account write to the repository (needed to save changes).
    const repo = env.CMS_GITHUB_REPO || DEFAULT_REPO;
    const repoResponse = await fetchImpl(`https://api.github.com/repos/${repo}`, github);
    const canWrite = repoResponse.ok && (await repoResponse.json()).permissions?.push === true;
    if (!canWrite) return handOff("error", { message: NO_ACCESS });

    return handOff("success", { token, provider: "github" }, role);
  } catch (e) {
    console.error(`cms-auth: ${e instanceof Error ? e.name : "error"}`);
    return handOff("error", { message: FAILED });
  }
}

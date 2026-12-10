// Tests for staff sign-in to the content editor (backend phase B3). Run: npm test
// GitHub is never called: a stand-in fetch answers instead.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cmsAuthRoute, isConfigured } from "./cms-auth.mjs";

const SITE = "https://globalallieduniversities.com";
const ENV = { CMS_GITHUB_CLIENT_ID: "client-id", CMS_GITHUB_CLIENT_SECRET: "client-secret" };

function get(query = "", cookie) {
  return new Request(`${SITE}/api/cms-auth/${query}`, { headers: cookie ? { cookie } : {} });
}

/** Stand-in for GitHub: answers the token exchange, then the repository permission check. */
function fakeGitHub({ token = "gho_test", push = true, tokenStatus = 200, repoStatus = 200 } = {}) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push({ url, init });
    if (url.startsWith("https://github.com/login/oauth/access_token")) {
      return new Response(JSON.stringify(token ? { access_token: token } : { error: "bad_verification_code" }), {
        status: tokenStatus,
      });
    }
    return new Response(JSON.stringify({ permissions: { push } }), { status: repoStatus });
  };
  fn.calls = calls;
  return fn;
}

async function startSignIn(env = ENV) {
  const res = await cmsAuthRoute(get("?provider=github&site_id=globalallieduniversities.com&scope=repo"), env);
  const state = new URL(res.headers.get("location")).searchParams.get("state");
  return { res, state, cookie: `gau_cms_state=${state}` };
}

describe("staff sign-in", () => {
  it("is off until both GitHub settings exist", async () => {
    assert.equal(isConfigured({}), false);
    assert.equal(isConfigured({ CMS_GITHUB_CLIENT_ID: "x" }), false);
    assert.equal(isConfigured(ENV), true);
    const res = await cmsAuthRoute(get("?provider=github"), {});
    assert.equal(res.status, 503);
    assert.match(await res.text(), /not set up yet/);
  });

  it("only answers GET", async () => {
    const res = await cmsAuthRoute(new Request(`${SITE}/api/cms-auth/`, { method: "POST" }), ENV);
    assert.equal(res.status, 405);
  });

  it("sends the person to GitHub with a one-time state kept in a secure cookie", async () => {
    const { res, state } = await startSignIn();
    assert.equal(res.status, 302);
    const to = new URL(res.headers.get("location"));
    assert.equal(to.origin + to.pathname, "https://github.com/login/oauth/authorize");
    assert.equal(to.searchParams.get("client_id"), "client-id");
    assert.equal(to.searchParams.get("redirect_uri"), `${SITE}/api/cms-auth/`);
    assert.equal(to.searchParams.get("scope"), "public_repo", "ignores the scope the browser asks for");
    assert.equal(state.length, 48);
    const cookie = res.headers.get("set-cookie");
    assert.match(cookie, new RegExp(`^gau_cms_state=${state};`));
    for (const flag of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/api/cms-auth", "Max-Age=600"]) {
      assert.ok(cookie.includes(flag), flag);
    }
    assert.equal(to.searchParams.has("client_secret"), false);
    assert.ok(!res.headers.get("location").includes("client-secret"));
  });

  it("uses a different state each time", async () => {
    const a = await startSignIn();
    const b = await startSignIn();
    assert.notEqual(a.state, b.state);
  });

  it("allows the scope to be widened by setting, for a private repository", async () => {
    const { res } = await startSignIn({ ...ENV, CMS_GITHUB_SCOPE: "repo" });
    assert.equal(new URL(res.headers.get("location")).searchParams.get("scope"), "repo");
  });

  it("refuses other providers", async () => {
    const res = await cmsAuthRoute(get("?provider=gitlab"), ENV);
    assert.equal(res.status, 400);
  });

  it("hands the token to the editor window when the account may write to the repository", async () => {
    const { state, cookie } = await startSignIn();
    const github = fakeGitHub();
    const res = await cmsAuthRoute(get(`?code=abc&state=${state}`, cookie), ENV, { fetchImpl: github });
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('authorization:github:success:{\\"token\\":\\"gho_test\\",\\"provider\\":\\"github\\"}'));
    assert.match(res.headers.get("set-cookie"), /Max-Age=0/, "state cookie is cleared");
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");

    const exchange = github.calls[0];
    assert.equal(exchange.url, "https://github.com/login/oauth/access_token");
    assert.deepEqual(JSON.parse(exchange.init.body), {
      client_id: "client-id",
      client_secret: "client-secret",
      code: "abc",
      redirect_uri: `${SITE}/api/cms-auth/`,
    });
    assert.equal(github.calls[1].url, "https://api.github.com/repos/americanelitedigital-ux/gau");
    assert.equal(github.calls[1].init.headers.authorization, "Bearer gho_test");
  });

  it("only posts the token to this same site, and only to the window that answers", async () => {
    const { state, cookie } = await startSignIn();
    const res = await cmsAuthRoute(get(`?code=abc&state=${state}`, cookie), ENV, { fetchImpl: fakeGitHub() });
    const html = await res.text();
    assert.ok(html.includes("var o=location.origin"));
    assert.ok(html.includes("if(e.origin!==o)return"));
    assert.ok(!/postMessage\([^)]*["']\*["']/.test(html), "never posts to any origin");
    const csp = res.headers.get("content-security-policy");
    assert.match(csp, /script-src 'sha256-[A-Za-z0-9+/=]+'/);
    assert.match(csp, /frame-ancestors 'none'/);
  });

  it("keeps script-breaking characters out of the page", async () => {
    const { state, cookie } = await startSignIn();
    const res = await cmsAuthRoute(get(`?code=abc&state=${state}`, cookie), ENV, {
      fetchImpl: fakeGitHub({ token: "</script><script>alert(1)</script>" }),
    });
    const html = await res.text();
    assert.equal(html.match(/<script>/g).length, 1);
    assert.equal(html.match(/<\/script>/g).length, 1);
  });

  it("refuses an account that cannot write to the repository", async () => {
    const { state, cookie } = await startSignIn();
    const res = await cmsAuthRoute(get(`?code=abc&state=${state}`, cookie), ENV, {
      fetchImpl: fakeGitHub({ push: false }),
    });
    assert.equal(res.status, 403);
    const html = await res.text();
    assert.match(html, /does not have permission/);
    assert.ok(!html.includes("gho_test"), "token is not handed over");
    assert.ok(html.includes("authorization:github:error:"));
  });

  it("refuses a return from GitHub without the matching state cookie", async () => {
    const { state } = await startSignIn();
    const github = fakeGitHub();
    for (const cookie of [undefined, "gau_cms_state=wrong", `gau_cms_state=${state}x`]) {
      const res = await cmsAuthRoute(get(`?code=abc&state=${state}`, cookie), ENV, { fetchImpl: github });
      assert.equal(res.status, 403);
      assert.ok(!(await res.text()).includes("gho_test"));
    }
    const empty = await cmsAuthRoute(get(`?code=abc&state=`, "gau_cms_state="), ENV, { fetchImpl: github });
    assert.equal(empty.status, 403);
    assert.equal(github.calls.length, 0, "GitHub is never asked for a token");
  });

  it("reports a cancelled sign-in", async () => {
    const { state, cookie } = await startSignIn();
    const res = await cmsAuthRoute(get(`?error=access_denied&state=${state}`, cookie), ENV);
    assert.equal(res.status, 403);
    assert.match(await res.text(), /cancelled/);
  });

  it("fails safely when GitHub refuses the code or cannot be reached, without logging secrets", async () => {
    const logged = [];
    const original = console.error;
    console.error = (...a) => logged.push(a.join(" "));
    try {
      for (const fetchImpl of [
        fakeGitHub({ token: null }),
        fakeGitHub({ tokenStatus: 500 }),
        fakeGitHub({ repoStatus: 404 }),
        async () => {
          throw new TypeError("network down");
        },
      ]) {
        const { state, cookie } = await startSignIn();
        const res = await cmsAuthRoute(get(`?code=secret-code&state=${state}`, cookie), ENV, { fetchImpl });
        assert.equal(res.status, 403);
        assert.ok(!(await res.text()).includes("gho_test"));
      }
    } finally {
      console.error = original;
    }
    const all = logged.join("\n");
    for (const secret of ["secret-code", "client-secret", "gho_test"]) assert.ok(!all.includes(secret), secret);
  });
});

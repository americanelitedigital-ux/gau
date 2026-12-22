// Serves the built /out folder on this computer only (http://localhost:4173), so the build can be checked
// exactly as plain hosting would serve it. Nothing is uploaded anywhere.
// /api/contact/ runs the contact form function (server/contact.mjs) as Vercel would, and /api/cms-auth/ the staff
// sign-in (server/cms-auth.mjs), which answers "not set up" unless its GitHub settings are set in this shell. It stays in test mode
// unless CONTACT_MODE and the Brevo settings are set in this shell, so nothing is sent from here by default.

import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assistantRoute } from "../server/assistant.mjs";
import { cmsAuthRoute } from "../server/cms-auth.mjs";
import { contactRoute } from "../server/contact.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const port = Number(process.env.PORT) || 4173;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
};

/** Hands a Node request to a function as a standard web Request, and writes its Response back. */
async function serveFunction(route, req, res) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (["connection", "keep-alive", "transfer-encoding", "host"].includes(k) || v === undefined) continue;
    headers.set(k, Array.isArray(v) ? v.join(", ") : v);
  }
  headers.set("x-forwarded-host", req.headers.host ?? "");
  headers.set("x-forwarded-for", req.socket.remoteAddress ?? "");
  const body = ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks);
  const response = await route(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers, body }), process.env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}

if (!existsSync(root)) {
  console.error('No "out" folder yet. Run "npm run build" first.');
  process.exit(1);
}

createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const fn = { "/api/contact": contactRoute, "/api/cms-auth": cmsAuthRoute, "/api/assistant": assistantRoute }[urlPath.replace(/\/$/, "")];
  if (fn) {
    serveFunction(fn, req, res).catch((e) => {
      console.error(`function error: ${e instanceof Error ? e.message : e}`);
      if (!res.headersSent) res.writeHead(500).end();
    });
    return;
  }
  let file = path.join(root, urlPath);
  if (!file.startsWith(root)) {
    res.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!existsSync(file)) {
    res.writeHead(404, { "Content-Type": types[".html"] }).end(readFileSync(path.join(root, "404.html")));
    return;
  }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" }).end(readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log(`Preview: http://localhost:${port}  (Ctrl+C to stop)`));

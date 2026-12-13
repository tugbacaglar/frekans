// Tarayıcı testleri için yerel sunucu: vercel.json başlıklarını ve yönlendirmelerini uygular, /api uçlarını taklit eder.
// Gönderilen istekler /__posts adresinden okunabilir (testler onay olmadan veri gitmediğini böyle doğrular).
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
const PORT = +process.env.PORT || 8771;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain", ".ico": "image/x-icon" };
const posts = [];
const hours = Array.from({ length: 24 }, (_, h) => ({ m: 200 + h * 3, n: h % 5 }));
const pulse = { all: { n24: 42, avg24: 236, hours }, tr: { n24: 30, avg24: 241, hours } };
const body = (req) => new Promise((ok) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => ok(b)); });
http.createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/__posts") { res.setHeader("Content-Type", "application/json"); return res.end(JSON.stringify(posts)); }
  if (p.startsWith("/api/")) {
    res.setHeader("Content-Type", "application/json");
    if (req.method === "POST") { const b = await body(req); posts.push({ url: p, body: JSON.parse(b || "{}") }); return res.end(p === "/api/pulse" ? JSON.stringify(pulse) : '{"ok":true}'); }
    if (p === "/api/pulse") return res.end(JSON.stringify(pulse));
    res.writeHead(404); return res.end("{}");
  }
  for (const r of cfg.rewrites || []) if (new RegExp("^" + r.source + "$").test(p)) p = r.destination;
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }); return res.end(fs.readFileSync(path.join(root, "404.html"))); } // Vercel de 404.html sunar
  for (const h of cfg.headers || []) if (new RegExp("^" + h.source.replace(/\(\.\*\)/g, ".*") + "$").test(p)) for (const x of h.headers) res.setHeader(x.key, x.value);
  res.setHeader("Content-Type", types[path.extname(f)] || "application/octet-stream");
  res.end(fs.readFileSync(f));
}).listen(PORT, () => console.log("e2e sunucu :" + PORT));

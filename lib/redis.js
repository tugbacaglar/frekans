// Upstash Redis REST istemcisi (bağımlılık yok).
// Vercel Marketplace'ten Upstash eklendiğinde KV_REST_API_URL / KV_REST_API_TOKEN
// ya da UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN değişkenleri otomatik gelir.
// Vercel, bağlantı sırasında bir ön ek seçildiyse adları değiştirir (ör. FREKANS_KV_REST_API_URL).
// Bu yüzden sonu bu adlarla biten herhangi bir değişkeni kabul ediyoruz.
function envEnding(names) {
  for (const n of names) if (process.env[n]) return process.env[n];
  const keys = Object.keys(process.env);
  for (const n of names) {
    const k = keys.find((k) => k.endsWith("_" + n) && process.env[k]);
    if (k) return process.env[k];
  }
  return undefined;
}
const URL_ = envEnding(["KV_REST_API_URL", "UPSTASH_REDIS_REST_URL"]);
const TOKEN = envEnding(["KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN"]);

export const hasRedis = Boolean(URL_ && TOKEN);

export async function pipeline(cmds) {
  if (!hasRedis) throw new Error("redis yok");
  const r = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error("redis " + r.status);
  const out = await r.json();
  return out.map((x) => x.result);
}

// Basit sabit pencere hız sınırı. Redis yoksa bellek içi yedek kullanılır.
const mem = new Map();
export async function limited(key, max, windowSec) {
  if (!hasRedis) {
    const now = Date.now(), e = mem.get(key);
    if (!e || e.until < now) { mem.set(key, { n: 1, until: now + windowSec * 1000 }); return false; }
    e.n++; return e.n > max;
  }
  const [n] = await pipeline([["INCR", key], ["EXPIRE", key, String(windowSec), "NX"]]);
  return n > max;
}

// IP adresi hiçbir yerde açık olarak saklanmaz: hız sınırı anahtarı için
// geri döndürülemez bir özet (SHA-256, kısaltılmış) kullanılır ve en fazla 1 saat tutulur.
import { createHash } from "node:crypto";
export function clientIp(req) {
  const f = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(f) ? f[0] : (f || "")).split(",")[0].trim() || "anon";
  return createHash("sha256").update("frekans:" + ip).digest("hex").slice(0, 16);
}

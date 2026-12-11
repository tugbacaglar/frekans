// Upstash Redis REST istemcisi (bağımlılık yok).
// Vercel Marketplace'ten Upstash eklendiğinde KV_REST_API_URL / KV_REST_API_TOKEN
// ya da UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN değişkenleri otomatik gelir.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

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

export function clientIp(req) {
  const f = req.headers["x-forwarded-for"];
  return (Array.isArray(f) ? f[0] : (f || "")).split(",")[0].trim() || "anon";
}

import { hasRedis, pipeline, limited, clientIp } from "../lib/redis.js";
import { appCors } from "../lib/cors.js";

// Anonim topluluk ortalaması. Saklananlar: anonim cihaz kimliği, sonuç (sayı), zaman, ülke kodu.
const DAY = 864e5;

function stats(last, log, filter) {
  const now = Date.now();
  const day = last.filter((x) => now - x.t < DAY && filter(x)).map((x) => x.mid);
  const hours = [...Array(24)].map(() => []);
  log.filter((x) => now - x.t < 30 * DAY && filter(x)).forEach((x) => hours[new Date(x.t).getUTCHours()].push(x.mid));
  const avg = (a) => Math.round(a.reduce((s, v) => s + v, 0) / a.length);
  return {
    n24: day.length,
    avg24: day.length ? avg(day) : 0,
    hours: hours.map((a) => ({ m: a.length ? avg(a) : 0, n: a.length })), // UTC saatleri
  };
}

async function summary() {
  const [lastRaw, logRaw] = await pipeline([["HVALS", "pulse:last"], ["LRANGE", "pulse:log", "0", "9999"]]);
  const parse = (a) => (a || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
  const last = parse(lastRaw), log = parse(logRaw);
  return { all: stats(last, log, () => true), tr: stats(last, log, (x) => x.c === "TR") };
}

export default async function handler(req, res) {
  if (appCors(req, res)) return;
  if (!hasRedis) {
    const empty = { n24: 0, avg24: 0, hours: [] };
    return res.status(200).json({ all: empty, tr: empty, disabled: true });
  }
  try {
    if (req.method === "POST") {
      if (Number(req.headers["content-length"] || 0) > 2000) return res.status(413).json({ error: "çok büyük" });
      const b = req.body || {};
      const id = typeof b.id === "string" && /^[A-Za-z0-9.-]{6,64}$/.test(b.id) ? b.id : null;
      const mid = Math.round(Number(b.mid));
      if (!id || !(mid >= 20 && mid <= 1000)) return res.status(400).json({ error: "geçersiz" });
      if (await limited(`rl:pulse:${clientIp(req)}`, 20, 3600)) return res.status(429).json({ error: "çok sık" });
      const c = String(req.headers["x-vercel-ip-country"] || "").slice(0, 2).toUpperCase();
      const row = JSON.stringify({ t: Date.now(), mid, c });
      await pipeline([["HSET", "pulse:last", id, row], ["LPUSH", "pulse:log", row], ["LTRIM", "pulse:log", "0", "9999"]]);
      return res.status(200).json(await summary());
    }
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json(await summary());
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "topluluk verisi alınamadı" });
  }
}

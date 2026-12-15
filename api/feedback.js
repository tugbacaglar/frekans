import { hasRedis, pipeline, limited, clientIp } from "../lib/redis.js";
import { appCors } from "../lib/cors.js";
import { communityStats, reportStats } from "../lib/stats.js";
import { timingSafeEqual, createHash } from "node:crypto";

// Yönetim anahtarı adres çubuğunda (ve sunucu kayıtlarında) görünmesin diye başlıkla gelir; zamanlamaya dayanıklı karşılaştırılır.
const h = (x) => createHash("sha256").update(String(x)).digest();
const keyOk = (k) => !!process.env.ADMIN_KEY && !!k && timingSafeEqual(h(k), h(process.env.ADMIN_KEY));

// İletişim mesajları ve "sonuç yanlış" bildirimleri.
// POST {type:"message", message, name?, contact?}  |  POST {type:"report", text, predicted[], correct, note?}
// GET  /api/feedback  (başlık: X-Admin-Key: ADMIN_KEY)  -> son kayıtlar ve topluluk istatistikleri (yalnızca site sahibi)
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const LABELS = ["mutluluk", "üzüntü", "korku", "öfke", "tiksinme", "şaşırma", "nötr", "diğer"];

export default async function handler(req, res) {
  if (appCors(req, res)) return;
  res.setHeader("Cache-Control", "no-store");
  if (!hasRedis) return res.status(503).json({ error: "veritabanı bağlı değil" });
  try {
    if (req.method === "GET") {
      const key = String(req.headers["x-admin-key"] || "");
      if (!keyOk(key)) { await new Promise((r) => setTimeout(r, 400)); return res.status(401).json({ error: "yetkisiz" }); }
      const [m, r, log] = await pipeline([["LRANGE", "fb:messages", "0", "499"], ["LRANGE", "fb:reports", "0", "4999"], ["LRANGE", "pulse:log", "0", "9999"]]);
      const parse = (a) => (a || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
      const reports = parse(r);
      return res.status(200).json({ messages: parse(m), reports, stats: communityStats(parse(log)), reportStats: reportStats(reports) });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "POST" });
    if (!String(req.headers["content-type"] || "").includes("application/json")) return res.status(415).json({ error: "json bekleniyor" });
    if (Number(req.headers["content-length"] || 0) > 8000) return res.status(413).json({ error: "çok büyük" });
    if (await limited(`rl:fb:${clientIp(req)}`, 10, 3600)) return res.status(429).json({ error: "çok sık" });
    const b = req.body || {}, t = Date.now(), c = String(req.headers["x-vercel-ip-country"] || "").slice(0, 2);
    if (b.type === "message") {
      const message = str(b.message, 2000);
      if (message.length < 3) return res.status(400).json({ error: "mesaj boş" });
      const row = { t, c, message, name: str(b.name, 80), contact: str(b.contact, 120) };
      await pipeline([["LPUSH", "fb:messages", JSON.stringify(row)], ["LTRIM", "fb:messages", "0", "999"]]);
      return res.status(200).json({ ok: true });
    }
    if (b.type === "report") {
      const text = str(b.text, 500);
      const correct = LABELS.includes(b.correct) ? b.correct : null;
      if (!text || !correct) return res.status(400).json({ error: "eksik" });
      const predicted = (Array.isArray(b.predicted) ? b.predicted : []).slice(0, 6).map((x) => str(x, 40));
      const row = { t, c, text, predicted, correct, note: str(b.note, 200) };
      await pipeline([["LPUSH", "fb:reports", JSON.stringify(row)], ["LTRIM", "fb:reports", "0", "4999"]]);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "bilinmeyen tür" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "kaydedilemedi" });
  }
}

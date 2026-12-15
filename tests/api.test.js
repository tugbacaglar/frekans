// API uçlarının sözleşme testleri: Redis'in REST uç noktası bellek içi sahte bir sunucuyla değiştirilir.
import { test, before } from "node:test";
import assert from "node:assert/strict";

process.env.KV_REST_API_URL = "https://redis.test";
process.env.KV_REST_API_TOKEN = "t";
process.env.ADMIN_KEY = "dogru-anahtar";

const db = new Map();
globalThis.fetch = async (url, opt) => {
  const cmds = JSON.parse(opt.body);
  const out = cmds.map(([c, k, ...a]) => {
    const list = () => db.get(k) || db.set(k, []).get(k);
    if (c === "LPUSH") { list().unshift(a[0]); return { result: list().length }; }
    if (c === "LTRIM") { db.set(k, list().slice(+a[0], +a[1] + 1)); return { result: "OK" }; }
    if (c === "LRANGE") return { result: list().slice(+a[0], +a[1] + 1) };
    if (c === "HSET") { const h = db.get(k) || db.set(k, {}).get(k); h[a[0]] = a[1]; return { result: 1 }; }
    if (c === "HVALS") return { result: Object.values(db.get(k) || {}) };
    if (c === "INCR") { db.set(k, (db.get(k) || 0) + 1); return { result: db.get(k) }; }
    return { result: 1 };
  });
  return { ok: true, json: async () => out };
};

let feedback, pulse;
before(async () => { feedback = (await import("../api/feedback.js")).default; pulse = (await import("../api/pulse.js")).default; });

function call(handler, { method = "GET", headers = {}, body, query = {} } = {}) {
  return new Promise((resolve) => {
    const res = { code: 200, h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(j) { resolve({ code: this.code, json: j, h: this.h }); }, end() { resolve({ code: this.code, h: this.h }); } };
    const raw = body ? JSON.stringify(body) : "";
    handler({ method, query, body, headers: { "x-forwarded-for": "1.2.3." + Math.floor(Math.random() * 250), ...(body ? { "content-type": "application/json", "content-length": String(raw.length) } : {}), ...headers } }, res);
  });
}

test("mesaj gönderilir, rıza dışı alanlar kırpılır", async () => {
  const r = await call(feedback, { method: "POST", body: { type: "message", message: "Merhaba, site çok güzel", name: "A".repeat(500) } });
  assert.equal(r.code, 200);
  assert.equal(JSON.parse(db.get("fb:messages")[0]).name.length, 80);
});
test("JSON olmayan istek reddedilir", async () => {
  const r = await call(feedback, { method: "POST", headers: { "content-type": "text/plain" }, body: { type: "message", message: "x" } });
  assert.equal(r.code, 415);
});
test("geçersiz bildirim etiketi reddedilir", async () => {
  const r = await call(feedback, { method: "POST", body: { type: "report", text: "deneme", correct: "<script>" } });
  assert.equal(r.code, 400);
});
test("yönetim: anahtarsız ve yanlış anahtarla erişilemez", async () => {
  assert.equal((await call(feedback)).code, 401);
  assert.equal((await call(feedback, { headers: { "x-admin-key": "yanlis" } })).code, 401);
  assert.equal((await call(feedback, { query: { key: "dogru-anahtar" } })).code, 401, "adres çubuğundaki anahtar artık kabul edilmez");
});
test("yönetim: doğru anahtarla mesajlar ve istatistikler gelir", async () => {
  await call(pulse, { method: "POST", body: { id: "cihaz-123456", mid: 230 } });
  const r = await call(feedback, { headers: { "x-admin-key": "dogru-anahtar" } });
  assert.equal(r.code, 200);
  assert.ok(r.json.messages.length >= 1);
  assert.equal(r.json.stats.total, 1);
});
test("topluluk: geçersiz değer reddedilir", async () => {
  assert.equal((await call(pulse, { method: "POST", body: { id: "cihaz-123456", mid: 5000 } })).code, 400);
  assert.equal((await call(pulse, { method: "POST", body: { id: "x", mid: 200 } })).code, 400);
});

test("uygulama (capacitor://localhost) API'ye erişebilir, başka siteler erişemez", async () => {
  const pre = await call(pulse, { method: "OPTIONS", headers: { origin: "capacitor://localhost" } });
  assert.equal(pre.code, 204);
  assert.equal(pre.h["Access-Control-Allow-Origin"], "capacitor://localhost");
  const ok = await call(pulse, { headers: { origin: "capacitor://localhost" } });
  assert.equal(ok.h["Access-Control-Allow-Origin"], "capacitor://localhost");
  const evil = await call(pulse, { headers: { origin: "https://kotu-site.example" } });
  assert.equal(evil.h["Access-Control-Allow-Origin"], undefined);
});

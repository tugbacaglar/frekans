// Yönetim paneli için topluluk istatistikleri. Saf fonksiyonlar: Redis'e dokunmaz, testlenebilir.
// Satır biçimi (api/pulse.js): { t: zaman damgası (ms), mid: indeks, c: ülke kodu }
export const LV = [[20, "Utanç"], [30, "Suçluluk"], [50, "İlgisizlik"], [75, "Keder"], [100, "Korku"], [125, "İstek"], [150, "Öfke"], [175, "Gurur"],
  [200, "Cesaret"], [250, "Tarafsızlık"], [310, "İsteklilik"], [350, "Kabul"], [400, "Akıl"], [500, "Sevgi"], [540, "Neşe"], [600, "Huzur"], [700, "Aydınlanma"]];
export const lvOf = (v) => (LV.filter((l) => l[0] <= v).pop() || LV[0])[1];

const DAY = 864e5;
const TZ = 3 * 3600e3; // Türkiye saati (UTC+3, yaz saati uygulaması yok)
const avg = (a) => (a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : null);
const dayKey = (t) => new Date(t + TZ).toISOString().slice(0, 10);

export function communityStats(rows, now = Date.now()) {
  const ok = rows.filter((r) => r && Number.isFinite(r.t) && Number.isFinite(r.mid));
  const within = (ms) => ok.filter((r) => now - r.t < ms);
  const tr = ok.filter((r) => r.c === "TR");

  // son 30 gün, gün gün
  const days = [];
  for (let i = 29; i >= 0; i--) days.push(dayKey(now - i * DAY));
  const byDay = Object.fromEntries(days.map((d) => [d, []]));
  ok.forEach((r) => { const k = dayKey(r.t); if (byDay[k]) byDay[k].push(r.mid); });

  // Türkiye saatine göre 24 saat
  const hours = [...Array(24)].map(() => []);
  ok.forEach((r) => hours[new Date(r.t + TZ).getUTCHours()].push(r.mid));

  const levels = Object.fromEntries(LV.map(([, n]) => [n, 0]));
  ok.forEach((r) => levels[lvOf(r.mid)]++);

  const countries = {};
  ok.forEach((r) => { const c = r.c || "?"; countries[c] = (countries[c] || 0) + 1; });

  return {
    total: ok.length,
    n24: within(DAY).length,
    n7: within(7 * DAY).length,
    avgAll: avg(ok.map((r) => r.mid)),
    avgTR: avg(tr.map((r) => r.mid)),
    avg7: avg(within(7 * DAY).map((r) => r.mid)),
    belowAvgShare: ok.length ? Math.round((ok.filter((r) => r.mid < 204).length / ok.length) * 100) : null,
    first: ok.length ? Math.min(...ok.map((r) => r.t)) : null,
    daily: days.map((d) => ({ d, n: byDay[d].length, avg: avg(byDay[d]) })),
    hours: hours.map((a, h) => ({ h, n: a.length, avg: avg(a) })),
    levels: LV.map(([v, n]) => ({ v, n: n, count: levels[n] })),
    countries: Object.entries(countries).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c, n]) => ({ c, n })),
  };
}

// "Sonuç yanlış" bildirimlerinden modelin en çok neyi karıştırdığı
export function reportStats(reports) {
  const pairs = {}, byCorrect = {};
  reports.forEach((r) => {
    byCorrect[r.correct] = (byCorrect[r.correct] || 0) + 1;
    const p = (r.predicted && r.predicted[0]) || "—";
    const k = p + " → " + r.correct;
    pairs[k] = (pairs[k] || 0) + 1;
  });
  return {
    byCorrect: Object.entries(byCorrect).sort((a, b) => b[1] - a[1]).map(([label, n]) => ({ label, n })),
    confusions: Object.entries(pairs).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([pair, n]) => ({ pair, n })),
  };
}

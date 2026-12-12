import { test } from "node:test";
import assert from "node:assert/strict";
import { communityStats, reportStats, lvOf } from "../lib/stats.js";

const now = Date.UTC(2026, 11, 12, 18, 0); // 21:00 Türkiye saati
const H = 3600e3, D = 24 * H;
const rows = [
  { t: now - 1 * H, mid: 75, c: "TR" },
  { t: now - 2 * H, mid: 530, c: "TR" },
  { t: now - 3 * D, mid: 230, c: "DE" },
  { t: now - 40 * D, mid: 400, c: "TR" },
  null, { t: "bozuk", mid: 1 },
];

test("topluluk özetleri", () => {
  const s = communityStats(rows, now);
  assert.equal(s.total, 4);
  assert.equal(s.n24, 2);
  assert.equal(s.n7, 3);
  assert.equal(s.avgAll, Math.round((75 + 530 + 230 + 400) / 4));
  assert.equal(s.avgTR, Math.round((75 + 530 + 400) / 3));
  assert.equal(s.belowAvgShare, 25);
  assert.equal(s.daily.length, 30);
  assert.equal(s.daily.at(-1).n, 2); // bugün (Türkiye saati)
  assert.equal(s.hours[20].n, 1);   // 17:00 UTC = 20:00 TR
  assert.equal(s.levels.find((l) => l.n === "Keder").count, 1);
  assert.deepEqual(s.countries[0], { c: "TR", n: 3 });
});

test("seviye eşleme", () => {
  assert.equal(lvOf(204), "Cesaret");
  assert.equal(lvOf(10), "Utanç");
  assert.equal(lvOf(999), "Aydınlanma");
});

test("bildirim karışıklıkları", () => {
  const r = reportStats([
    { predicted: ["mutluluk"], correct: "nötr" },
    { predicted: ["mutluluk", "kaygı"], correct: "nötr" },
    { predicted: [], correct: "üzüntü" },
  ]);
  assert.deepEqual(r.confusions[0], { pair: "mutluluk → nötr", n: 2 });
  assert.deepEqual(r.byCorrect[0], { label: "nötr", n: 2 });
});

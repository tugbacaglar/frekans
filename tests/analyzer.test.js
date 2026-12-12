// Çalıştırma: npm test   (Node 18+ içindeki node:test kullanılır, ek paket gerekmez)
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { measure, core } from "./core.js";

const { groups } = JSON.parse(readFileSync(new URL("./cases.json", import.meta.url), "utf8"));

for (const [group, cases] of Object.entries(groups)) {
  describe(group, () => {
    for (const c of cases) {
      test(c.text, { todo: c.todo }, () => {
        const r = measure(c.text);
        const show = r.crisis ? "KRİZ" : `${r.mid ?? "—"} ${r.level ?? ""} [${r.items.join(", ")}]`;
        if (c.crisis) return assert.ok(r.crisis, `kriz mesajı çıkmalıydı, çıkan: ${show}`);
        assert.ok(!r.crisis, `kriz olarak algılanmamalıydı`);
        if (c.empty) return assert.deepEqual(r.items, [], `duygu çıkmamalıydı, çıkan: ${show}`);
        if (c.only) return assert.deepEqual(r.items, c.only, `yalnızca ${c.only.join(", ")} çıkmalıydı, çıkan: ${show}`);
        for (const n of c.has || []) assert.ok(r.items.includes(n), `"${n}" bulunmalıydı, çıkan: ${show}`);
        for (const n of c.not || []) assert.ok(!r.items.includes(n), `"${n}" bulunmamalıydı, çıkan: ${show}`);
        if (c.range) assert.ok(r.mid >= c.range[0] && r.mid <= c.range[1], `indeks ${c.range[0]}–${c.range[1]} arasında olmalıydı, çıkan: ${show}`);
      });
    }
  });
}

describe("Skala ve puanlama", () => {
  test("seviye sınırları", () => {
    assert.equal(core.lvOf(75), "Keder");
    assert.equal(core.lvOf(204), "Cesaret");
    assert.equal(core.lvOf(530), "Sevgi");
    assert.equal(core.lvOf(5), "Utanç");
  });
  test("ağırlıklı ortalama", () => {
    const s = JSON.parse(JSON.stringify(core.score([{ a: 60, b: 90, w: 3 }, { a: 500, b: 560, w: 1 }])));
    assert.deepEqual(s, { lo: 170, hi: 208, mid: 189 });
  });
  test("ortalama insan", () => assert.equal(core.AVG, 204));
});

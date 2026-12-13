// Yön testi: gündelik cümlelerin sonucu doğru tarafa düşüyor mu?
// Biçim: etiket|cümle  (neg: ortalamanın altı, pos: 250+, neu: yalnızca "şöyle böyle", mix: 2+ duygu, crisis: kriz mesajı)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { measure } from "./core.js";

const rows = readFileSync(new URL("./polarity.txt", import.meta.url), "utf8").trim().split("\n").map((l) => l.split("|"));
const AVG = 204;
const check = {
  crisis: (r) => r.crisis,
  neg: (r) => !r.crisis && r.mid != null && r.mid < AVG,
  pos: (r) => !r.crisis && r.mid != null && r.mid >= 250 && !r.items.every((i) => i === "şöyle böyle"),
  neu: (r) => !r.crisis && r.items.length === 1 && r.items[0] === "şöyle böyle",
  mix: (r) => !r.crisis && r.mid != null && r.items.length >= 2,
};
const names = { neg: "Olumsuz", pos: "Olumlu", neu: "Nötr anlatım", mix: "Karışık", crisis: "Kriz" };
for (const lab of Object.keys(names)) {
  test(`Yön: ${names[lab]} (${rows.filter((r) => r[0] === lab).length} cümle)`, () => {
    const bad = rows.filter((r) => r[0] === lab).map(([, t]) => [t, measure(t)]).filter(([, r]) => !check[lab](r))
      .map(([t, r]) => `${t} → ${r.crisis ? "KRİZ" : r.mid + " [" + r.items.join(", ") + "]"}`);
    assert.deepEqual(bad, []);
  });
}

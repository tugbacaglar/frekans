// Nötr tarama: duygu içermeyen gündelik cümlelerin ne kadarı "şöyle böyle" (nötr) çıkıyor?
// Bu cümleler modelin eğitim verisinde yok; modelin konu kelimelerine ("okul", "tatil", "hastane") ya da
// zaman ifadelerine ("az önce") duygu yakıştırıp yakıştırmadığını ölçer. Alt sınır, yayındaki modelin sonucudur;
// yeni model bunun altına düşerse test kırılır. Model iyileştikçe ALT_SINIR yükseltilir.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { measure, core } from "./core.js";

const ALT_SINIR = 0.97; // model v2.1 + etkinlikler frekansa katılmaz (Aralık 2026): %97,7. Önceki: v2.0 %84,2
const rows = readFileSync(new URL("./notr_tarama.txt", import.meta.url), "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
test(`Nötr tarama (${rows.length} cümle)`, () => {
  // Nötr sayılır: tek sonuç "şöyle böyle" ya da yalnızca etkinlik ("konsere gittim"; etkinlik frekansa katılmaz, sonuç şöyle böyle)
  const bad = rows.map((t) => [t, measure(t)]).filter(([, r]) => r.crisis || !r.items.length || !r.items.every((n) => n === "şöyle böyle" || core.isAct(n)));
  const oran = 1 - bad.length / rows.length;
  console.log(`  nötr oranı: %${(oran * 100).toFixed(1)} · nötr çıkmayan: ${bad.length}`);
  assert.ok(oran >= ALT_SINIR, `nötr oranı %${(oran * 100).toFixed(1)} < %${ALT_SINIR * 100}\n` + bad.slice(0, 15).map(([t, r]) => `${t} → ${r.mid} [${r.items.join(", ")}]`).join("\n"));
});

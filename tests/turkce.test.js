// Türkçe ek testleri: sayılara gelen iyelik eki ("7 ölçümünün 2'si")
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../js/ui/emomap.js", import.meta.url), "utf8");
const fn = src.match(/function iyelik\(n\)\{.*?\n/s)[0];
const iyelik = vm.runInNewContext(fn + ";iyelik");

test("sayılara gelen iyelik eki okunuşa uyar", () => {
  const beklenen = { 1: "i", 2: "si", 3: "ü", 4: "ü", 5: "i", 6: "sı", 7: "si", 8: "i", 9: "u", 10: "u", 12: "si", 20: "si", 30: "u", 40: "ı", 50: "si", 60: "ı", 70: "i", 80: "i", 90: "ı", 100: "ü", 1000: "i" };
  for (const [n, ek] of Object.entries(beklenen)) assert.equal(iyelik(+n), ek, `${n}'${ek}`);
});

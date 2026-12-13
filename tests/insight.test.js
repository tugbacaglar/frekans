// Düşünce tuzakları ve duygu haritası koordinatları
import { test } from "node:test";
import assert from "node:assert/strict";
import { core } from "./core.js";

const names = (t, neg = true) => JSON.parse(JSON.stringify(core.detectTraps(t, neg))).map((x) => x.id);
const cases = [
  ["ben bir aptalım", ["etiket"]],
  ["başarısızım galiba", ["etiket"]],
  ["sınavı kesin başaramayacağım", ["fal"]],
  ["hayatım bitti, dünyanın sonu gibi", ["felaket"]],
  ["arkadaşım benden nefret ediyor", ["zihin"]],
  ["hepsi benim yüzümden oldu", ["kisisel"]],
  ["her şeyi berbat ettim", ["hephic"]],
  ["kimse beni anlamıyor", ["genelleme"]],
  ["daha çok çalışmalıydım", ["meli"]],
  ["ben bir aptalim", ["etiket"]], // Türkçe karakter olmadan
];
for (const [t, want] of cases) test(`tuzak: ${t}`, () => { for (const w of want) assert.ok(names(t).includes(w), `${w} bekleniyordu, çıkan: ${names(t)}`); });

test("olumlu metinde 'her şey' bir tuzak sayılmaz", () => assert.deepEqual(names("her şey harika gidiyor", false), []));
test("tuzak yoksa boş", () => assert.deepEqual(names("bugün çok mutluyum"), []));
test("kriz ifadesinde tuzak gösterilmez (önce 112)", () => assert.deepEqual(names("artık yaşamak istemiyorum, hep böyle olacak"), []));
test("en fazla iki tuzak", () => assert.ok(names("kimse beni sevmiyor, hep böyle olacak, ben bir aptalım").length <= 2));
test("alıntı özgün metinden gelir", () => assert.equal(JSON.parse(JSON.stringify(core.detectTraps("Ben bir aptalım işte")))[0].quote, "Ben bir aptalım"));

test("her duygunun haritada bir yeri var", () => {
  for (const g of core.DEF) for (const [n] of g.items) assert.ok(core.VA[n], `${n} için koordinat yok`);
});
test("duygu çemberi bölgeleri", () => {
  const z = (items) => core.VA_ZONE(core.vaOf(items));
  assert.equal(z(["mutluluk"]), "neşeli ve enerjik");
  assert.equal(z(["huzur"]), "sakin ve huzurlu");
  assert.equal(z(["stres", "kaygı"]), "gergin ve tetikte");
  assert.equal(z(["üzüntü", "yorgunluk"]), "durgun ve yorgun");
  assert.equal(core.vaOf([]), null);
});

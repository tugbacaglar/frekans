// js/frekans-core.js tarayıcı için klasik betik olarak yazıldı; testlerde aynı dosyayı
// değiştirmeden yalıtılmış bir VM bağlamında çalıştırıp modeli yüklüyoruz.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const ctx = { module: { exports: {} }, console };
vm.runInNewContext(readFileSync(new URL("js/frekans-core.js", root), "utf8"), ctx, { filename: "frekans-core.js" });
export const core = ctx.module.exports;

let raw = readFileSync(new URL("model/frekans_model.json", root));
if (raw[0] === 0x1f && raw[1] === 0x8b) raw = gunzipSync(raw);
export const analyze = core.makeAnalyzer(core.makeModel(JSON.parse(raw.toString("utf8"))));
// VM bağlamından gelen nesneleri bu bağlamın düz nesnelerine çevir (deepEqual için)
export const measure = (text) => JSON.parse(JSON.stringify(core.measureText(analyze, text)));

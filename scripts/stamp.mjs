// index.html'deki /js ve /css bağlantılarına dosya içeriğinin kısa özetini ekler (?v=abc123).
// Dosya değişince adres de değişir; tarayıcı eski önbellekteki kodu kullanamaz.
// Kullanım: node scripts/stamp.mjs        (yazar)
//           node scripts/stamp.mjs --check (yalnızca denetler; eskiyse hata verir)
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "index.html");
const html = fs.readFileSync(file, "utf8");
const out = html.replace(/(src|href)="(\/(?:js|css)\/[^"?]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"/g, (_, attr, url) => {
  const h = crypto.createHash("sha256").update(fs.readFileSync(path.join(root, url))).digest("hex").slice(0, 8);
  return `${attr}="${url}?v=${h}"`;
});
if (process.argv.includes("--check")) {
  if (out !== html) { console.error("index.html sürüm damgaları eski. Çalıştır: npm run stamp"); process.exit(1); }
  console.log("sürüm damgaları güncel");
} else { fs.writeFileSync(file, out); console.log("damgalandı"); }

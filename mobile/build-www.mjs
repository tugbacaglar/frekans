// Sitenin dosyalarını uygulamanın içine (mobile/www) kopyalar. Uygulama internetsiz açılır,
// analiz telefonda çalışır; yalnızca "Herkes" istatistikleri ve geri bildirim siteye istek atar (js/env.js).
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "mobile", "www");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Yalnızca uygulamanın ihtiyaç duyduğu dosyalar: yönetim paneli, API, testler, not defterleri girmez.
for (const d of ["css", "js", "fonts", "model", "img"]) cpSync(join(root, d), join(out, d), { recursive: true });
for (const f of ["index.html", "favicon.svg", "icon-180.png", "icon-192.png", "icon-512.png", "og.png"]) if (existsSync(join(root, f))) cpSync(join(root, f), join(out, f));

// Uygulamada sitenin arama motoru ve paylaşım etiketleri gereksiz; içerik güvenlik politikası eklenir
// (sitede bu politika Vercel başlığıyla gelir, uygulamada sunucu olmadığı için sayfanın içine yazılır).
let html = readFileSync(join(out, "index.html"), "utf8");
const csp = "default-src 'self' capacitor: https://localhost; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://frekans-sandy.vercel.app; media-src 'self' blob: data:; object-src 'none'; base-uri 'self'";
html = html.replace("<head>", `<head>\n<meta http-equiv="Content-Security-Policy" content="${csp}">`);
html = html.replace(/<link rel="manifest"[^>]*>\n?/, "");
// Çentikli iPhone'larda sayfa ekranın tamamını kullansın; üst menü env(safe-area-inset-top) kadar aşağı iner (css: .app nav)
html = html.replace('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,viewport-fit=cover"');
writeFileSync(join(out, "index.html"), html);
console.log("www hazır:", out);

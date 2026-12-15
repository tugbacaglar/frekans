// iPhone/Android uygulaması siteyi telefonun içinden "capacitor://localhost" (iOS) ya da
// "https://localhost" (Android) adresinden açar. Yalnızca bu iki kaynağa izin verilir; başka siteler API'yi çağıramaz.
const APP_ORIGINS = new Set(["capacitor://localhost", "https://localhost"]);

/** CORS başlıklarını ekler. Ön kontrol (OPTIONS) isteğini kendisi yanıtladıysa true döner. */
export function appCors(req, res) {
  const o = req.headers?.origin;
  if (o && APP_ORIGINS.has(o)) {
    res.setHeader("Access-Control-Allow-Origin", o);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") { res.status(204).end(); return true; }
  return false;
}

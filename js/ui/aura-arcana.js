/* Aura kartları: on beş kadim sembol. Frekans aralığı üç kartı belirler, baskın duygu hangisinin çıkacağını seçer.
   Her kart 540×960 koordinatlarında çizilir (indirmede 1080×1920'ye ölçeklenir).
   Aynı ölçüm hep aynı kartı üretir (tohum: ölçüm zamanı + duygular); her ölçümde ayrıntılar değişir.
   Semboller geleneksel ve mitolojik motiflerden esinlenen özgün çizimlerdir. */
const ARCANA = [
  { r: 0, name: "Kintsugi", scene: "sceneKintsugi", keys: /üzüntü|kalp kırık|kırgın|yas|ağla|keder|hayal kırık/,
    motto: "Kırılan yerin, en çok parlayan yerin olacak.",
    about: "Japon kintsugi sanatında kırık çanak altınla onarılır; yara saklanmaz, onurlandırılır." },
  { r: 0, name: "Anka", scene: "scenePhoenix", keys: /öfke|sinir|kız|stres|kıskanç|nefret|panik|korku|kork/,
    motto: "Yanıp kül olduğunu sandığın yerden yeniden doğacaksın.",
    about: "Doğu efsanelerinde Anka, ömrünün sonunda alevler içinde yanar ve kendi küllerinden yeniden doğar." },
  { r: 0, name: "Pandora'nın Kutusu", scene: "scenePandora", keys: /umutsuz|çaresiz|boşluk|anlamsız|karamsar|kayıp/,
    motto: "Her şey dağılsa da kutunun dibinde umut kalır.",
    about: "Yunan mitinde Pandora kutuyu açınca bütün kötülükler dünyaya yayılır; dipte yalnızca umut, Elpis kalır." },
  { r: 1, name: "Ariadne'nin İpi", scene: "sceneAriadne", keys: /kaygı|endişe|korku|karmaşa|kafam karış|utanç|suçlu/,
    motto: "Labirent ne kadar karışık olsa da çıkışa giden ip senin elinde.",
    about: "Girit mitinde Ariadne'nin verdiği kırmızı ip, Theseus'u labirentten çıkarır." },
  { r: 1, name: "Demirkazık", scene: "scenePolaris", keys: /yalnız|özle|hasret|uyku|kimsesiz|dışlan/,
    motto: "Yolunu kaybettiğinde, yerinden hiç oynamayan yıldıza bak.",
    about: "Türk boyları Kutup Yıldızı'na Demirkazık derdi; gök onun çevresinde döner, yolcular yönünü onunla bulurdu." },
  { r: 1, name: "Sisifos", scene: "sceneSisyphus", keys: /yorgun|bitkin|tüken|bunal|stres|sınav|iş yük|ders|baskı/,
    motto: "Taşı yine iteceksin; ama bu sefer manzaraya da bak.",
    about: "Yunan mitinde Sisifos kayayı sonsuza dek tepeye iter; Camus'ye göre mücadelenin kendisi insanın kalbini doldurur." },
  { r: 2, name: "Simurg", scene: "sceneSimurg", keys: /umut|cesaret|arkadaş|aile|yol|arayış/,
    motto: "Aradığın şey, yolun sonunda kendinsin.",
    about: "Attar'ın Mantıku't-Tayr'ında otuz kuş Kaf Dağı'nda Simurg'u arar ve kendilerini bulur." },
  { r: 2, name: "Ouroboros", scene: "sceneOuroboros", keys: /kabul|rahatla|dinlen|sakin|denge|değişim|yorgun/,
    motto: "Her bitiş, yeni bir başlangıcın içinde saklı.",
    about: "Antik Mısır ve Yunan'da kendi kuyruğunu ısıran yılan, sonsuz döngüyü ve yenilenmeyi simgeler." },
  { r: 2, name: "Orpheus'un Lirı", scene: "sceneOrpheus", keys: /özle|hasret|nostalji|anı|müzik|şarkı|hüzün/,
    motto: "Özlediğin şey, içinde hâlâ çalan bir şarkı.",
    about: "Yunan mitinde Orpheus'un lirinin sesi taşları bile yumuşatır; lir sonunda göğe yükselip takımyıldız olur." },
  { r: 3, name: "Hayat Ağacı", scene: "sceneTree", keys: /sevgi|arkadaş|aile|kabul|huzur|doğa|minnet|şükür/,
    motto: "Köklerin derinde, dalların gökte; dengedesin.",
    about: "Türk mitolojisindeki Bayterek; yeraltını, yeryüzünü ve göğü birbirine bağlar." },
  { r: 3, name: "Prometheus'un Ateşi", scene: "scenePrometheus", keys: /enerji|heyecan|cesaret|spor|koş|motivasyon|azim/,
    motto: "İçindeki ateş bugün başkalarının yolunu da aydınlatıyor.",
    about: "Yunan mitinde Prometheus, tanrılardan aldığı ateşi insanlara getirir; bilginin ve cesaretin simgesidir." },
  { r: 3, name: "Athena'nın Baykuşu", scene: "sceneOwl", keys: /merak|öğren|odak|ders|kitap|ilham|yaratıcı|üretken|düşün/,
    motto: "Karanlıkta görebilen göz, sakin kalan gözdür.",
    about: "Antik Yunan'da baykuş, bilgelik tanrıçası Athena'nın simgesidir; geceyi gören bilgeliği anlatır." },
  { r: 4, name: "Nilüfer", scene: "sceneLotus", keys: /huzur|meditasyon|rahatla|minnet|şükür|sakin|nefes|kabul/,
    motto: "En saf çiçek, en karanlık sudan açar.",
    about: "Doğu geleneklerinde nilüfer, çamurdan doğup ışığa açılan ruhun simgesidir." },
  { r: 4, name: "Bifröst", scene: "sceneBifrost", keys: /mutlu|neşe|sevin|heyecan|sevgi|aşk|arkadaş|eğlen|coşku/,
    motto: "Bugün iki dünya arasında bir köprüsün; ışık senden geçiyor.",
    about: "İskandinav mitinde Bifröst, insanların dünyasını göğe bağlayan gökkuşağı köprüsüdür." },
  { r: 4, name: "Kızılelma", scene: "sceneKizilelma", keys: /başar|gurur|hedef|kazan|özgüven|güçlü|kendime güven|tamamla/,
    motto: "Ufkun ötesinde sandığın hedef, bugün avucunda parlıyor.",
    about: "Türk kültüründe Kızılelma, hep ufkun ötesinde duran büyük idealin ve ulaşılacak hedefin adıdır." },
];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
ARCANA.forEach((a, i) => (a.no = ROMAN[i]));
const ARC_MAX = [125, 200, 310, 500, 1e9];
/* Frekans aralığı üç kartı belirler; hangisinin çıkacağına yazılan duyguların ağırlığı karar verir (eşitlikte ilk kart). */
function arcOf(v, items = []) {
  const r = ARC_MAX.findIndex((x) => v < x), group = ARCANA.filter((a) => a.r === r);
  const score = (a) => items.reduce((s, it) => s + (a.keys.test(String(it.n).toLocaleLowerCase("tr")) ? (it.w || 1) : 0), 0);
  return group.reduce((best, a) => (score(a) > score(best) ? a : best), group[0]);
}
const SERIF = '"Bodoni Moda", Didot, "Bodoni 72", Georgia, serif';
const SANS = "-apple-system, SF Pro Text, Inter, system-ui, sans-serif";

function grad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function stars(c, t, n, seed, ymax, a = 0.7) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = R() * 540, y = R() * ymax, s = R() < 0.1 ? 2.2 : 1.3, k = a * (0.55 + 0.45 * Math.sin(t * 1.3 + i * 1.7)); c.fillStyle = `rgba(255,248,235,${k})`; c.fillRect(x, y, s, s); }
}
function grain(c, seed) { const R = rng(seed); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.035})`; c.fillRect(R() * 540, R() * 960, 1, 1); } }

/* I · Kintsugi: altınla onarılmış kırık çanak, ince yağmur */
function sceneKintsugi(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#0b0a12"], [0.5, "#16131f"], [1, "#0a080e"]]); c.fillRect(0, 0, 540, 960);
  const halo = c.createRadialGradient(270, 420, 20, 270, 420, 300); halo.addColorStop(0, "rgba(233,196,106,.16)"); halo.addColorStop(1, "rgba(233,196,106,0)"); c.fillStyle = halo; c.fillRect(0, 0, 540, 960);
  // yağmur
  c.strokeStyle = "rgba(190,200,230,.13)"; c.lineWidth = 1;
  for (let i = 0; i < 70; i++) { const x = (i * 53.7) % 540, sp = 140 + (i % 7) * 18, y = ((t * sp + i * 97) % 1000) - 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 26); c.stroke(); }
  // çanak
  const body = new Path2D(); body.moveTo(108, 330); body.bezierCurveTo(112, 470, 190, 548, 216, 554); body.lineTo(324, 554); body.bezierCurveTo(350, 548, 428, 470, 432, 330); body.ellipse(270, 330, 162, 38, 0, 0, Math.PI); body.closePath();
  c.fillStyle = "#0c0a10"; c.beginPath(); c.ellipse(270, 330, 162, 38, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 1.5; c.stroke();
  const bg = c.createLinearGradient(108, 0, 432, 0); bg.addColorStop(0, "#10142a"); bg.addColorStop(0.3, "#2c3a6e"); bg.addColorStop(0.55, "#1f2a52"); bg.addColorStop(1, "#0b0e1e"); c.fillStyle = bg; c.fill(body);
  c.fillStyle = "#1d1926"; c.beginPath(); c.roundRect(214, 552, 112, 18, 6); c.fill();
  // çatlaklar: ağızdan aşağı inen, dallanan altın damarlar
  c.save(); c.clip(body);
  const glow = 0.75 + 0.25 * Math.sin(t * 1.2);
  const cracks = [];
  const walk = (x, y, dx, len, depth) => {
    const pts = [[x, y]];
    for (let i = 0; i < len; i++) { x += dx + (R() - 0.5) * 26; y += 5 + R() * 11; pts.push([x, y]); if (depth < 1 && R() < 0.16) walk(x, y, (R() < 0.5 ? -1 : 1) * (8 + R() * 10), Math.floor(len * 0.45), depth + 1); }
    cracks.push(pts);
  };
  const n = 3 + Math.floor(R() * 2);
  for (let i = 0; i < n; i++) { const a = 0.1 + (0.8 * (i + 0.2 + R() * 0.6)) / n, x = 270 + Math.cos(Math.PI * a) * 162, y = 330 + Math.sin(Math.PI * a) * 38; walk(x, y, (270 - x) * 0.012 + (R() - 0.5) * 8, 10 + Math.floor(R() * 5), 0); }
  // gövdeyi yatay kesen iki çatlak
  for (let i = 0; i < 1; i++) { const y = 400 + R() * 110, l = R() < 0.5; const pts = []; let x = l ? 100 : 440, yy = y; while (l ? x < 300 + R() * 120 : x > 240 - R() * 120) { pts.push([x, yy]); x += (l ? 1 : -1) * (12 + R() * 10); yy += (R() - 0.45) * 14; } cracks.push(pts); }
  c.lineCap = "round"; c.lineJoin = "round";
  c.shadowColor = "rgba(255,204,102,.9)"; c.shadowBlur = 16 * glow;
  cracks.forEach((p, k) => { c.strokeStyle = k % 2 ? "#f3cf74" : "#e2b04f"; c.lineWidth = k < n ? 3.2 : 2; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
  c.shadowBlur = 0; c.restore();
  // sırın parlaması
  c.save(); c.clip(body); const sh = c.createLinearGradient(170, 340, 230, 520); sh.addColorStop(0, "rgba(255,255,255,.12)"); sh.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = sh; c.beginPath(); c.ellipse(205, 420, 34, 90, -0.25, 0, Math.PI * 2); c.fill(); c.restore();
  // yükselen altın tozları
  for (let i = 0; i < 26; i++) { const ph = (t * 0.07 + i / 26) % 1, x = 160 + ((i * 71) % 220) + Math.sin(t + i) * 10, y = 520 - ph * 380, a = Math.sin(ph * Math.PI) * 0.8; c.fillStyle = `rgba(243,207,116,${a})`; c.beginPath(); c.arc(x, y, i % 4 ? 1.4 : 2.4, 0, Math.PI * 2); c.fill(); }
  // zemin yansıması
  const fl = c.createRadialGradient(270, 575, 10, 270, 575, 170); fl.addColorStop(0, "rgba(233,196,106,.18)"); fl.addColorStop(1, "rgba(233,196,106,0)"); c.fillStyle = fl; c.beginPath(); c.ellipse(270, 578, 190, 22, 0, 0, Math.PI * 2); c.fill();
}

/* II · Ariadne'nin İpi: dairesel labirent ve merkezden dışarı çıkan kırmızı ip */
function sceneAriadne(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#12070f"], [0.45, "#2a0d22"], [1, "#0d050b"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 60, 7, 960, 0.35);
  const cx = 270, cy = 410, N = 7, r0 = 38, gap = 29;
  const rings = Array.from({ length: N }, (_, i) => r0 + i * gap);
  const open = rings.map(() => R() * Math.PI * 2); // her halkadaki geçit
  const dirs = rings.map(() => (R() < 0.5 ? 1 : -1));
  // duvarlar
  c.strokeStyle = "rgba(240,210,225,.5)"; c.lineWidth = 2.2; c.lineCap = "round";
  const W = 0.34;
  rings.forEach((r, i) => { c.beginPath(); c.arc(cx, cy, r, open[i] + W / (1 + i * 0.35), open[i] - W / (1 + i * 0.35) + Math.PI * 2); c.stroke(); });
  // kanallardaki radyal duvarlar (ipin geçtiği yayın dışında)
  for (let i = 0; i < N - 1; i++) {
    const a0 = open[i], a1 = open[i + 1], d = dirs[i];
    let span = d > 0 ? (a1 - a0 + Math.PI * 4) % (Math.PI * 2) : (a0 - a1 + Math.PI * 4) % (Math.PI * 2);
    const k = 2 + Math.floor(R() * 3);
    for (let j = 0; j < k; j++) { const free = Math.PI * 2 - span; const a = d > 0 ? a1 + 0.12 + R() * (free - 0.24) : a1 - 0.12 - R() * (free - 0.24); c.beginPath(); c.moveTo(cx + Math.cos(a) * rings[i], cy + Math.sin(a) * rings[i]); c.lineTo(cx + Math.cos(a) * rings[i + 1], cy + Math.sin(a) * rings[i + 1]); c.stroke(); }
  }
  // ip: merkezden çıkışa
  const path = [];
  const push = (r, a) => path.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  push(0, open[0]); push(rings[0], open[0]);
  for (let i = 0; i < N - 1; i++) {
    const rc = rings[i] + gap / 2, a0 = open[i], a1 = open[i + 1], d = dirs[i];
    let span = d > 0 ? (a1 - a0 + Math.PI * 4) % (Math.PI * 2) : -((a0 - a1 + Math.PI * 4) % (Math.PI * 2));
    const steps = Math.max(4, Math.ceil(Math.abs(span) / 0.08));
    push(rings[i], a0);
    for (let s = 0; s <= steps; s++) push(rc, a0 + (span * s) / steps);
    push(rings[i + 1], a1);
  }
  const aOut = open[N - 1], ex = cx + Math.cos(aOut) * (rings[N - 1] + 40), ey = cy + Math.sin(aOut) * (rings[N - 1] + 40);
  path.push([ex, ey]);
  // dışarıda kartın altına doğru serbest kıvrılan ip
  const tail = []; let tx = ex, ty = ey; for (let i = 0; i < 40; i++) { tx += (270 - tx) * 0.05 + Math.sin(i * 0.5 + t * 0.6) * 4; ty += (700 - ty) * 0.06; tail.push([tx, ty]); }
  const all = path.concat(tail);
  const prog = Math.min(1, ((t % 14) / 9)); // ip yavaşça çözülür, sonra bir süre öyle kalır
  const upto = t === 0 ? all.length : Math.max(2, Math.floor(all.length * prog));
  c.shadowColor = "rgba(255,60,90,.85)"; c.shadowBlur = 14; c.strokeStyle = "#ff3b5c"; c.lineWidth = 3.2; c.lineJoin = "round";
  c.beginPath(); all.slice(0, upto).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.shadowBlur = 0;
  // merkezdeki ışık ve ip ucu
  const cg = c.createRadialGradient(cx, cy, 0, cx, cy, 30); cg.addColorStop(0, "rgba(255,220,230,.9)"); cg.addColorStop(1, "rgba(255,220,230,0)"); c.fillStyle = cg; c.beginPath(); c.arc(cx, cy, 30, 0, Math.PI * 2); c.fill();
  const [hx2, hy2] = all[upto - 1]; c.fillStyle = "#ffd1dc"; c.beginPath(); c.arc(hx2, hy2, 3.5, 0, Math.PI * 2); c.fill();
}

/* III · Simurg: Kaf Dağı'nın üstünde, otuz kuştan oluşan büyük kuş */
function sceneSimurg(c, t, R) {
  c.fillStyle = grad(c, 0, 700, [[0, "#15153f"], [0.45, "#4e3178"], [0.78, "#c0628a"], [1, "#f6a77d"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 50, 3, 260, 0.5);
  // doğan güneş
  const sg = c.createRadialGradient(270, 560, 10, 270, 560, 260); sg.addColorStop(0, "rgba(255,214,150,.9)"); sg.addColorStop(0.25, "rgba(255,180,120,.45)"); sg.addColorStop(1, "rgba(255,160,120,0)"); c.fillStyle = sg; c.fillRect(0, 280, 540, 420);
  c.fillStyle = "#ffe2a8"; c.beginPath(); c.arc(270, 565, 58, 0, Math.PI * 2); c.fill();
  // Kaf Dağı (zümrüt yansımalı katmanlar)
  const ridge = (y0, amp, col, seed) => { const Q = rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, 960); c.lineTo(0, y0); for (let x = 0; x <= 540; x += 18) { const peak = Math.exp(-((x - 270) ** 2) / 9000); c.lineTo(x, y0 - peak * amp - Q() * 14); } c.lineTo(540, 960); c.closePath(); c.fill(); };
  ridge(640, 40, "#5b2a5e", 11); ridge(600, 150, "#2f1a45", 12);
  const em = c.createRadialGradient(270, 455, 4, 270, 455, 90); em.addColorStop(0, "rgba(80,230,180,.35)"); em.addColorStop(1, "rgba(80,230,180,0)"); c.fillStyle = em; c.beginPath(); c.arc(270, 455, 90, 0, Math.PI * 2); c.fill();
  ridge(690, 50, "#1a0f2a", 13);
  // büyük kuşun silüeti (Simurg): kanatlar açık, uzun kuyruk
  const P = [[150, -40], [128, -58], [104, -52], [86, -34], [56, -40], [110, -150], [34, -118], [-4, -176], [-28, -72], [-78, -84], [-176, -162], [-140, -48], [-66, -14], [-96, 40], [-176, 128], [-118, 92], [-118, 162], [-70, 64], [-40, 122], [-28, 42], [34, 18], [82, 0], [112, -20], [142, -30]];
  const bx = 270, by = 300, sc = 1.05;
  const big = new Path2D(); P.forEach(([x, y], i) => (i ? big.lineTo(bx + x * sc, by + y * sc) : big.moveTo(bx + x * sc, by + y * sc))); big.closePath();
  const bgl = c.createRadialGradient(bx, by - 20, 10, bx, by - 20, 220); bgl.addColorStop(0, "rgba(255,220,180,.22)"); bgl.addColorStop(1, "rgba(255,220,180,0)"); c.fillStyle = bgl; c.fill(big);
  c.save(); c.setLineDash([2, 7]); c.strokeStyle = "rgba(255,236,210,.35)"; c.lineWidth = 1.2; c.stroke(big); c.restore();
  // otuz küçük kuş, büyük kuşun içine yerleşir
  const birds = []; let guard = 0;
  while (birds.length < 30 && guard++ < 4000) { const x = bx - 190 + R() * 360, y = by - 190 + R() * 360; if (c.isPointInPath(big, x, y) && birds.every(([u, w]) => (u - x) ** 2 + (w - y) ** 2 > 420)) birds.push([x, y, R()]); }
  c.strokeStyle = "#fff4e6"; c.lineWidth = 2; c.lineCap = "round";
  birds.forEach(([x, y, p], i) => { const f = Math.sin(t * 5 + p * 9) * 3, s = 6 + p * 4; c.beginPath(); c.moveTo(x - s, y - 2 + f); c.quadraticCurveTo(x - s / 2, y - 4 - f, x, y); c.quadraticCurveTo(x + s / 2, y - 4 - f, x + s, y - 2 + f); c.stroke(); });
  // kuşun gözü: yolculuğun sonundaki ışık
  c.fillStyle = "#ffe9b8"; c.shadowColor = "#ffd27a"; c.shadowBlur = 14; c.beginPath(); c.arc(bx + 124 * sc, by - 46 * sc, 3.2, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
}

/* IV · Hayat Ağacı: kökleri yeraltında, dalları gökte; dallarda güneş ve ay */
function sceneTree(c, t, R) {
  const GY = 500;
  c.fillStyle = grad(c, 0, GY, [[0, "#0f2a4a"], [0.55, "#2f6f8c"], [1, "#e8c98c"]]); c.fillRect(0, 0, 540, GY);
  c.fillStyle = grad(c, GY, 960, [[0, "#2a1a12"], [0.4, "#170e0b"], [1, "#0b0706"]]); c.fillRect(0, GY, 540, 460);
  stars(c, t, 30, 5, 200, 0.45);
  // güneş ve hilal
  const sun = c.createRadialGradient(400, 150, 4, 400, 150, 70); sun.addColorStop(0, "rgba(255,236,170,1)"); sun.addColorStop(0.45, "rgba(255,206,110,.9)"); sun.addColorStop(1, "rgba(255,206,110,0)"); c.fillStyle = sun; c.beginPath(); c.arc(400, 150, 70, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#f4ecd6"; c.beginPath(); c.arc(140, 150, 22, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a3b5c"; c.beginPath(); c.arc(150, 144, 20, 0, Math.PI * 2); c.fill();
  // ağaç
  const sway = Math.sin(t * 0.8) * 0.015;
  const leaves = [];
  const Q = rng(Math.floor(R() * 1e6) + 1);
  const spread = Array.from({ length: 12 }, () => 0.32 + Q() * 0.22), shrink = Array.from({ length: 12 }, () => 0.7 + Q() * 0.08), extra = Array.from({ length: 12 }, () => (Q() - 0.5) * 0.3);
  const branch = (x, y, len, ang, w, d, up) => {
    const a = ang + (up ? sway * (10 - d) : 0), x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
    if (d <= 0) { if (up) leaves.push([x2, y2]); return; }
    const s = spread[d], k = shrink[d];
    branch(x2, y2, len * k, a - s, w * 0.7, d - 1, up); branch(x2, y2, len * k, a + s, w * 0.7, d - 1, up);
    if (up && d > 5 && d % 2) branch(x2, y2, len * k * 0.8, a + extra[d], w * 0.6, d - 2, up);
  };
  c.lineCap = "round"; c.strokeStyle = "#3a2516"; branch(270, GY, 96, -Math.PI / 2, 15, 8, true);
  c.strokeStyle = "rgba(232,190,110,.55)"; c.shadowColor = "rgba(232,190,110,.6)"; c.shadowBlur = 8; branch(270, GY, 70, Math.PI / 2, 9, 6, false); c.shadowBlur = 0;
  // yapraklar: altın-yeşil ışık noktaları
  leaves.forEach(([x, y], i) => { const a = 0.55 + 0.45 * Math.sin(t * 1.4 + i * 0.7); c.fillStyle = i % 5 ? `rgba(190,230,140,${a})` : `rgba(255,214,120,${a})`; c.beginPath(); c.arc(x, y, i % 3 ? 4 : 6, 0, Math.PI * 2); c.fill(); });
  // ufuk çizgisi: üç dünyanın sınırı
  c.fillStyle = "#1d1209"; c.fillRect(0, GY - 2, 540, 6); const hg = c.createLinearGradient(0, GY - 30, 0, GY); hg.addColorStop(0, "rgba(255,220,150,0)"); hg.addColorStop(1, "rgba(255,220,150,.25)"); c.fillStyle = hg; c.fillRect(0, GY - 30, 540, 30);
}

/* V · Nilüfer: karanlık sudan açan ışıklı çiçek, halkalanan su, yükselen fenerler */
function sceneLotus(c, t, R) {
  const WY = 520;
  c.fillStyle = grad(c, 0, WY, [[0, "#170f3a"], [0.5, "#5a2a6e"], [0.85, "#e07aa6"], [1, "#ffc7a8"]]); c.fillRect(0, 0, 540, WY);
  c.fillStyle = grad(c, WY, 960, [[0, "#3a1a40"], [0.3, "#1a0d22"], [1, "#0b0610"]]); c.fillRect(0, WY, 540, 440);
  stars(c, t, 50, 4, 300, 0.6);
  // su halkaları
  for (let i = 0; i < 5; i++) { const ph = (t * 0.12 + i / 5) % 1; c.strokeStyle = `rgba(255,200,225,${0.35 * (1 - ph)})`; c.lineWidth = 1.4; c.beginPath(); c.ellipse(270, 560, 60 + ph * 230, 12 + ph * 46, 0, 0, Math.PI * 2); c.stroke(); }
  // ışık sütunu
  const col = c.createLinearGradient(0, 120, 0, 540); col.addColorStop(0, "rgba(255,230,240,0)"); col.addColorStop(1, "rgba(255,230,240,.28)"); c.fillStyle = col; c.beginPath(); c.moveTo(250, 540); c.lineTo(290, 540); c.lineTo(330, 120); c.lineTo(210, 120); c.closePath(); c.fill();
  // nilüfer
  const petal = (ang, len, wid, c1, c2, y0) => { c.save(); c.translate(270, y0); c.rotate(ang); const g = c.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wid, -len * 0.35, wid * 0.7, -len * 0.85, 0, -len); c.bezierCurveTo(-wid * 0.7, -len * 0.85, -wid, -len * 0.35, 0, 0); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.stroke(); c.restore(); };
  const open = 0.92 + 0.08 * Math.sin(t * 0.6), np = 7 + Math.floor(R() * 3);
  const flower = (y0, alpha, flip) => {
    c.save(); c.globalAlpha = alpha; if (flip) { c.translate(0, y0 * 2); c.scale(1, -1); }
    c.shadowColor = "rgba(255,170,210,.8)"; c.shadowBlur = flip ? 0 : 24;
    for (let i = 0; i < np; i++) { const a = (-Math.PI / 2.1 + (Math.PI / 1.05) * (i / (np - 1))) * open; petal(a, 120, 46, "#ff8cbc", "#fff1f6", y0); }
    for (let i = 0; i < 5; i++) { const a = (-0.85 + 1.7 * (i / 4)) * open; petal(a, 96, 34, "#ff6fa8", "#ffe2ee", y0); }
    for (let i = 0; i < 3; i++) petal((-0.35 + 0.35 * i) * open, 74, 24, "#ff9cc6", "#fff8fb", y0);
    c.shadowBlur = 0; const core = c.createRadialGradient(270, y0 - 30, 2, 270, y0 - 30, 26); core.addColorStop(0, "#fff6c9"); core.addColorStop(1, "rgba(255,210,110,0)"); c.fillStyle = core; c.beginPath(); c.arc(270, y0 - 30, 26, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  flower(WY + 22, 0.22, true);
  // yapraklar (su üstünde)
  c.fillStyle = "#1f4a3a"; [[150, 560, 58], [400, 575, 66]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x, y, r, r * 0.28, 0, 0.25, Math.PI * 2 - 0.25); c.lineTo(x, y); c.closePath(); c.fill(); });
  flower(WY + 22, 1, false);
  // yükselen fenerler
  for (let i = 0; i < 14; i++) { const ph = (t * 0.05 + i / 14) % 1, x = 110 + ((i * 89) % 320) + Math.sin(t * 0.7 + i) * 14, y = 520 - ph * 470, a = Math.sin(ph * Math.PI); const g = c.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, `rgba(255,226,160,${a})`); g.addColorStop(1, "rgba(255,226,160,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill(); }
}


/* I-b · Anka: küllerinden doğan ateş kuşu, yükselen kıvılcımlar */
function scenePhoenix(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#0d0507"], [0.45, "#2a0a0c"], [0.7, "#4a1208"], [1, "#0b0405"]]); c.fillRect(0, 0, 540, 960);
  const halo = c.createRadialGradient(270, 400, 10, 270, 400, 330); halo.addColorStop(0, "rgba(255,140,60,.30)"); halo.addColorStop(0.5, "rgba(255,90,40,.10)"); halo.addColorStop(1, "rgba(255,90,40,0)"); c.fillStyle = halo; c.fillRect(0, 0, 540, 960);
  // kül tepesi
  const ash = c.createRadialGradient(270, 640, 6, 270, 640, 190); ash.addColorStop(0, "rgba(255,170,80,.55)"); ash.addColorStop(0.4, "rgba(150,50,20,.35)"); ash.addColorStop(1, "rgba(40,10,8,0)"); c.fillStyle = ash; c.beginPath(); c.ellipse(270, 640, 200, 40, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#1a0b09"; c.beginPath(); c.moveTo(90, 668); c.quadraticCurveTo(270, 600, 450, 668); c.closePath(); c.fill();
  for (let i = 0; i < 40; i++) { const x = 130 + R() * 280, y = 640 + R() * 22, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); c.fillStyle = `rgba(255,${120 + (i % 5) * 20},60,${a * 0.8})`; c.fillRect(x, y, 2, 2); }
  const flap = Math.sin(t * 1.6) * 0.09, cx = 270, cy = 390;
  const feather = (x, y, ang, len, wid, c1, c2) => {
    c.save(); c.translate(x, y); c.rotate(ang);
    const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.3, -wid, len * 0.75, -wid * 0.8, len, 0); c.bezierCurveTo(len * 0.75, wid * 0.35, len * 0.3, wid * 0.5, 0, 0); c.fill(); c.restore();
  };
  c.shadowColor = "rgba(255,150,60,.9)"; c.shadowBlur = 22;
  // kuyruk: aşağı süzülen alev tüyleri
  for (let i = 0; i < 7; i++) {
    const k = i - 3, sw = Math.sin(t * 1.1 + i) * 6;
    c.strokeStyle = i % 2 ? "rgba(255,196,90,.85)" : "rgba(255,110,50,.8)"; c.lineWidth = 3.2 - Math.abs(k) * 0.4; c.lineCap = "round";
    c.beginPath(); c.moveTo(cx, cy + 70); c.bezierCurveTo(cx + k * 18, cy + 150, cx + k * 44 + sw, cy + 190, cx + k * 30 + sw, cy + 250 - Math.abs(k) * 10); c.stroke();
    c.fillStyle = "rgba(255,226,150,.9)"; c.beginPath(); c.arc(cx + k * 30 + sw, cy + 250 - Math.abs(k) * 10, 3, 0, Math.PI * 2); c.fill();
  }
  // kanatlar: iki katmanlı alev tüyleri
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 13; i++) {
      const f = i / 12, ang = -Math.PI / 2 - s * (0.55 + f * 1.45) - s * flap * (1 - f * 0.5), len = 120 + Math.sin(f * Math.PI * 0.8) * 110 - f * 40;
      feather(cx + s * 16, cy + 6, ang, len, 14 + f * 4, "#ff5a28", i % 3 ? "#ffd27a" : "#fff0c4");
    }
    for (let i = 0; i < 9; i++) { const f = i / 8, ang = -Math.PI / 2 - s * (0.7 + f * 1.2) - s * flap; feather(cx + s * 12, cy + 14, ang, 90 + Math.sin(f * Math.PI) * 30, 11, "#c22a1a", "#ff8a3c"); }
  });
  // gövde ve baş
  c.fillStyle = grad(c, cy - 70, cy + 80, [[0, "#fff0c4"], [0.4, "#ffb04a"], [1, "#d8361c"]]);
  c.beginPath(); c.moveTo(cx, cy - 46); c.bezierCurveTo(cx + 26, cy - 10, cx + 22, cy + 50, cx, cy + 80); c.bezierCurveTo(cx - 22, cy + 50, cx - 26, cy - 10, cx, cy - 46); c.fill();
  c.beginPath(); c.arc(cx, cy - 58, 13, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#ffe7a6"; c.beginPath(); c.moveTo(cx - 4, cy - 56); c.lineTo(cx, cy - 44); c.lineTo(cx + 4, cy - 56); c.fill();
  for (let i = -2; i <= 2; i++) { c.strokeStyle = "#ffd27a"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + i * 3, cy - 68); c.quadraticCurveTo(cx + i * 9, cy - 92, cx + i * 14 + Math.sin(t * 2 + i) * 2, cy - 100 + Math.abs(i) * 6); c.stroke(); }
  c.shadowBlur = 0;
  // yükselen kıvılcımlar
  for (let i = 0; i < 46; i++) { const ph = (t * 0.09 + i / 46) % 1, x = 120 + ((i * 67) % 300) + Math.sin(t * 1.3 + i) * 16, y = 660 - ph * 620, a = Math.sin(ph * Math.PI) * 0.9; c.fillStyle = `rgba(255,${150 + (i % 4) * 25},80,${a})`; c.beginPath(); c.arc(x, y, i % 5 ? 1.5 : 2.6, 0, Math.PI * 2); c.fill(); }
}

/* II-b · Demirkazık: gök onun çevresinde döner; bozkırda ışığı yanan bir otağ */
function scenePolaris(c, t, R) {
  const GY = 590, px = 270, py = 250;
  c.fillStyle = grad(c, 0, GY, [[0, "#04061a"], [0.6, "#0c1640"], [1, "#24306a"]]); c.fillRect(0, 0, 540, GY);
  // yıldız izleri
  c.lineCap = "round";
  for (let i = 0; i < 110; i++) {
    const r = 18 + R() * 520, a0 = R() * Math.PI * 2 + t * 0.03, span = 0.35 + R() * 0.5, b = 0.12 + R() * 0.4;
    c.strokeStyle = R() < 0.15 ? `rgba(255,214,170,${b})` : `rgba(190,210,255,${b})`; c.lineWidth = R() < 0.1 ? 1.8 : 1;
    c.beginPath(); c.arc(px, py, r, a0, a0 + span); c.stroke();
  }
  // Demirkazık
  const tw = 0.85 + 0.15 * Math.sin(t * 2.2);
  const g = c.createRadialGradient(px, py, 0, px, py, 60); g.addColorStop(0, `rgba(255,255,255,${tw})`); g.addColorStop(0.15, "rgba(200,220,255,.6)"); g.addColorStop(1, "rgba(200,220,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(px, py, 60, 0, Math.PI * 2); c.fill();
  c.strokeStyle = `rgba(235,242,255,${0.7 * tw})`; c.lineWidth = 1.4; [[0, 46], [Math.PI / 2, 46], [Math.PI / 4, 18], [-Math.PI / 4, 18]].forEach(([a, l]) => { c.beginPath(); c.moveTo(px - Math.cos(a) * l, py - Math.sin(a) * l); c.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); c.stroke(); });
  c.fillStyle = "#fff"; c.beginPath(); c.arc(px, py, 3.4, 0, Math.PI * 2); c.fill();
  // ufuk ışığı ve bozkır tepeleri
  const hz = c.createLinearGradient(0, GY - 90, 0, GY); hz.addColorStop(0, "rgba(120,140,220,0)"); hz.addColorStop(1, "rgba(150,160,230,.35)"); c.fillStyle = hz; c.fillRect(0, GY - 90, 540, 90);
  c.fillStyle = "#0a0d22"; c.beginPath(); c.moveTo(0, GY - 30); c.bezierCurveTo(120, GY - 80, 200, GY - 20, 300, GY - 46); c.bezierCurveTo(390, GY - 70, 460, GY - 30, 540, GY - 56); c.lineTo(540, 960); c.lineTo(0, 960); c.fill();
  c.fillStyle = grad(c, GY - 10, 960, [[0, "#0d1028"], [1, "#05060f"]]); c.beginPath(); c.moveTo(0, GY + 10); c.quadraticCurveTo(270, GY - 30, 540, GY + 14); c.lineTo(540, 960); c.lineTo(0, 960); c.fill();
  // otağ (yurt)
  const yx = 270, yy = GY + 2;
  c.fillStyle = "#171a33"; c.beginPath(); c.moveTo(yx - 62, yy); c.lineTo(yx - 62, yy - 34); c.quadraticCurveTo(yx - 40, yy - 70, yx, yy - 80); c.quadraticCurveTo(yx + 40, yy - 70, yx + 62, yy - 34); c.lineTo(yx + 62, yy); c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,210,150,.18)"; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(yx, yy - 80); c.quadraticCurveTo(yx + i * 18, yy - 56, yx + i * 26, yy - 34); c.stroke(); }
  const fl = 0.85 + 0.15 * Math.sin(t * 5) * Math.sin(t * 3.1);
  const dg = c.createRadialGradient(yx, yy - 14, 2, yx, yy - 14, 90); dg.addColorStop(0, `rgba(255,190,110,${0.55 * fl})`); dg.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = dg; c.beginPath(); c.arc(yx, yy - 14, 90, 0, Math.PI * 2); c.fill();
  c.fillStyle = `rgba(255,${196 + 20 * fl},130,1)`; c.beginPath(); c.moveTo(yx - 13, yy); c.lineTo(yx - 13, yy - 24); c.quadraticCurveTo(yx, yy - 34, yx + 13, yy - 24); c.lineTo(yx + 13, yy); c.fill();
  c.fillStyle = "rgba(255,200,130,.22)"; c.beginPath(); c.moveTo(yx - 13, yy); c.lineTo(yx + 13, yy); c.lineTo(yx + 40, yy + 60); c.lineTo(yx - 40, yy + 60); c.fill();
  // tütün duman
  for (let i = 0; i < 8; i++) { const ph = (t * 0.08 + i / 8) % 1, x = yx + Math.sin(ph * 6 + i) * (6 + ph * 22), y = yy - 84 - ph * 120; c.fillStyle = `rgba(200,210,240,${0.14 * (1 - ph)})`; c.beginPath(); c.arc(x, y, 6 + ph * 14, 0, Math.PI * 2); c.fill(); }
}

/* III-b · Ouroboros: kendi kuyruğunu ısıran yılan, ortada ay evreleri */
function sceneOuroboros(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#05141a"], [0.5, "#0b2a33"], [1, "#04100f"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 70, 13, 960, 0.4);
  const cx = 270, cy = 410, Rr = 158, rot = t * 0.12;
  const halo = c.createRadialGradient(cx, cy, 60, cx, cy, 260); halo.addColorStop(0, "rgba(120,230,200,.0)"); halo.addColorStop(0.6, "rgba(120,230,200,.10)"); halo.addColorStop(1, "rgba(120,230,200,0)"); c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, 260, 0, Math.PI * 2); c.fill();
  // ince altın daire ve rün işaretleri
  c.strokeStyle = "rgba(232,200,120,.35)"; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, Rr + 38, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(cx, cy, Rr - 40, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 - rot * 0.5; c.beginPath(); c.moveTo(cx + Math.cos(a) * (Rr + 32), cy + Math.sin(a) * (Rr + 32)); c.lineTo(cx + Math.cos(a) * (Rr + (i % 2 ? 38 : 44)), cy + Math.sin(a) * (Rr + (i % 2 ? 38 : 44))); c.stroke(); }
  // gövde: kuyruktan başa doğru kalınlaşan pullar
  const head = -Math.PI / 2 + rot, N = 240;
  c.shadowColor = "rgba(140,240,190,.5)"; c.shadowBlur = 10;
  for (let i = 0; i < N; i++) {
    const f = i / N, a = head + 0.22 + f * (Math.PI * 2 - 0.16), w = 36 - f * 26, x = cx + Math.cos(a) * Rr, y = cy + Math.sin(a) * Rr;
    const gg = c.createRadialGradient(x - w * 0.3, y - w * 0.3, 1, x, y, w); gg.addColorStop(0, i % 6 < 3 ? "#d9f7c8" : "#f3d98a"); gg.addColorStop(0.5, i % 6 < 3 ? "#3fae86" : "#b8903a"); gg.addColorStop(1, "#0e3b33"); c.fillStyle = gg;
    c.beginPath(); c.arc(x, y, w * 0.62, 0, Math.PI * 2); c.fill();
  }
  c.shadowBlur = 0;
  // baş: kuyruğu ısıran
  const hx = cx + Math.cos(head + 0.1) * Rr, hy = cy + Math.sin(head + 0.1) * Rr;
  c.save(); c.translate(hx, hy); c.rotate(head + 0.1 - Math.PI / 2 + Math.PI);
  c.fillStyle = grad(c, -30, 30, [[0, "#cfeeb8"], [0.5, "#3fae86"], [1, "#0e3b33"]]);
  c.beginPath(); c.ellipse(0, 0, 27, 40, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#06201b"; c.beginPath(); c.moveTo(-18, 30); c.lineTo(0, 52); c.lineTo(18, 30); c.closePath(); c.fill();
  c.fillStyle = "#ffe07a"; c.shadowColor = "#ffe07a"; c.shadowBlur = 10; [-11, 11].forEach((ex) => { c.beginPath(); c.ellipse(ex, 4, 4.6, 6.5, 0, 0, Math.PI * 2); c.fill(); }); c.shadowBlur = 0;
  c.restore();
  // ortada ay evreleri
  const ph = [[-80, 0.25], [-40, 0.55], [0, 1], [40, 0.55], [80, 0.25]];
  ph.forEach(([dx, k], i) => {
    const x = cx + dx, y = cy, r = i === 2 ? 26 : 13;
    const mg = c.createRadialGradient(x, y, 0, x, y, r * 2.2); mg.addColorStop(0, `rgba(240,250,230,${i === 2 ? 0.35 : 0.15})`); mg.addColorStop(1, "rgba(240,250,230,0)"); c.fillStyle = mg; c.beginPath(); c.arc(x, y, r * 2.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#eef6e2"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (i !== 2) { c.fillStyle = "#0b2a33"; c.beginPath(); c.arc(x + (dx < 0 ? 1 : -1) * r * 2 * k, y, r, 0, Math.PI * 2); c.fill(); }
  });
}

/* IV-b · Prometheus'un Ateşi: dağın tepesindeki meşaleden vadiye inen kıvılcımlar */
function scenePrometheus(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#1a0f3a"], [0.35, "#6b2c5e"], [0.55, "#e0704a"], [0.62, "#f6b064"], [0.63, "#2a1530"], [1, "#0d0714"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 40, 21, 260, 0.6);
  // uzak dağlar
  c.fillStyle = "#4a2142"; c.beginPath(); c.moveTo(0, 560); c.lineTo(90, 500); c.lineTo(160, 540); c.lineTo(250, 470); c.lineTo(340, 530); c.lineTo(440, 480); c.lineTo(540, 540); c.lineTo(540, 620); c.lineTo(0, 620); c.fill();
  // ana dağ
  c.fillStyle = grad(c, 300, 700, [[0, "#2e1430"], [1, "#140a18"]]); c.beginPath(); c.moveTo(40, 700); c.lineTo(200, 420); c.lineTo(250, 352); c.lineTo(290, 352); c.lineTo(350, 440); c.lineTo(520, 700); c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,170,110,.25)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(250, 352); c.lineTo(200, 420); c.lineTo(40, 700); c.stroke();
  // vadide köy ışıkları
  c.fillStyle = "#0e0812"; c.fillRect(0, 640, 540, 320);
  for (let i = 0; i < 16; i++) { const x = 30 + i * 32 + (R() - 0.5) * 10, h = 16 + R() * 18, w = 20 + R() * 10, y = 672 + (i % 3) * 8; c.fillStyle = "#1c1020"; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.lineTo(x + w / 2, y - h - 10); c.lineTo(x + w, y - h); c.lineTo(x + w, y); c.fill(); const lit = 0.6 + 0.4 * Math.sin(t * 1.5 + i * 2); c.fillStyle = `rgba(255,200,110,${lit})`; c.fillRect(x + w / 2 - 3, y - h + 6, 6, 7); }
  // meşale
  const fx = 270, fy = 330;
  c.strokeStyle = "#3a2216"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(fx, fy + 30); c.lineTo(fx, fy - 6); c.stroke();
  const big = c.createRadialGradient(fx, fy - 30, 4, fx, fy - 30, 160); big.addColorStop(0, "rgba(255,210,120,.55)"); big.addColorStop(1, "rgba(255,120,60,0)"); c.fillStyle = big; c.beginPath(); c.arc(fx, fy - 30, 160, 0, Math.PI * 2); c.fill();
  const flame = (s, col, k) => { const w1 = Math.sin(t * 6 + k) * 4, w2 = Math.sin(t * 4.3 + k) * 6; c.fillStyle = col; c.beginPath(); c.moveTo(fx - 16 * s, fy - 6); c.bezierCurveTo(fx - 26 * s, fy - 40 * s, fx - 4 + w1, fy - 60 * s, fx + w2, fy - 96 * s); c.bezierCurveTo(fx + 8 + w1, fy - 58 * s, fx + 26 * s, fy - 40 * s, fx + 16 * s, fy - 6); c.closePath(); c.fill(); };
  c.shadowColor = "rgba(255,160,60,.9)"; c.shadowBlur = 30; flame(1.6, "#ff5a28", 0); flame(1.2, "#ffa63c", 1); flame(0.75, "#fff0b0", 2); c.shadowBlur = 0;
  // vadiye akan kıvılcım yolu
  for (let i = 0; i < 60; i++) {
    const ph = (t * 0.06 + i / 60) % 1, side = i % 2 ? 1 : -1, tx = 60 + ((i * 97) % 420);
    const x = fx + (tx - fx) * ph + Math.sin(ph * 8 + i) * 10 * side, y = fy - 40 + (ph * ph) * 360 - Math.sin(ph * Math.PI) * 90, a = Math.sin(ph * Math.PI) * 0.95;
    c.fillStyle = `rgba(255,${180 + (i % 3) * 25},90,${a})`; c.beginPath(); c.arc(x, y, i % 6 ? 1.6 : 2.8, 0, Math.PI * 2); c.fill();
  }
}

/* V-b · Bifröst: denizin üstünde iki dünyayı bağlayan gökkuşağı köprüsü, kuzey ışıkları */
function sceneBifrost(c, t, R) {
  const SY = 600;
  c.fillStyle = grad(c, 0, SY, [[0, "#06092a"], [0.55, "#1d2a6a"], [1, "#5a7bc0"]]); c.fillRect(0, 0, 540, SY);
  stars(c, t, 80, 31, 420, 0.7);
  // kuzey ışıkları perdeleri
  for (let k = 0; k < 3; k++) {
    for (let x = 0; x < 540; x += 3) {
      const y0 = 140 + k * 40 + Math.sin(x * 0.012 + t * 0.4 + k * 2) * 40 + Math.sin(x * 0.031 + k) * 14, h = 120 + Math.sin(x * 0.02 + t * 0.6 + k) * 40;
      const g = c.createLinearGradient(0, y0, 0, y0 + h); const col = k === 1 ? "160,120,255" : "110,255,190"; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.7, `rgba(${col},.16)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x, y0, 3, h);
    }
  }
  // dağlar
  c.fillStyle = "#121a3e"; c.beginPath(); c.moveTo(0, SY); c.lineTo(0, 470); c.lineTo(60, 420); c.lineTo(110, 480); c.lineTo(160, 520); c.lineTo(540, SY); c.fill();
  c.beginPath(); c.moveTo(540, SY); c.lineTo(540, 430); c.lineTo(490, 390); c.lineTo(440, 450); c.lineTo(380, 520); c.lineTo(300, SY); c.fill();
  // köprü: gökkuşağı yayı
  const bx = 300, by = 760, br = 380, cols = ["#ff5f7a", "#ff9a5a", "#ffd86a", "#7be38f", "#5ac8ff", "#8a7bff", "#d07bff"];
  c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
  cols.forEach((col, i) => { c.strokeStyle = col; c.globalAlpha = 0.34; c.lineWidth = 9; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(bx, by, br - i * 9, Math.PI * 1.06, Math.PI * 1.78); c.stroke(); });
  c.shadowBlur = 0;
  // köprü boyunca akan ışık
  for (let i = 0; i < 18; i++) { const ph = (t * 0.07 + i / 18) % 1, a = Math.PI * 1.06 + ph * (Math.PI * 0.72), rr = br - 27 + Math.sin(i * 3) * 20, x = bx + Math.cos(a) * rr, y = by + Math.sin(a) * rr; const g = c.createRadialGradient(x, y, 0, x, y, 12); g.addColorStop(0, `rgba(255,255,255,${0.9 * Math.sin(ph * Math.PI)})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.arc(x, y, 12, 0, Math.PI * 2); c.fill(); }
  c.restore();
  // deniz ve yansıma
  c.fillStyle = grad(c, SY, 960, [[0, "#2a3f80"], [0.25, "#121a3e"], [1, "#05071a"]]); c.fillRect(0, SY, 540, 360);
  for (let i = 0; i < 40; i++) { const y = SY + 6 + i * 6 + (i * i) * 0.2, w = 40 + (i % 5) * 30, x = ((i * 131 + t * 20 * (i % 3 + 1)) % 620) - 60, col = cols[i % cols.length]; c.fillStyle = col; c.globalAlpha = 0.16 * (1 - i / 40); c.fillRect(x, y, w, 2); }
  c.globalAlpha = 1;
}

/* Pandora'nın Kutusu: kutudan kara dumanlar kaçar, dipte küçük bir umut ışığı kalır */
function scenePandora(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#07060f"], [0.5, "#151027"], [1, "#07050c"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 40, 41, 600, 0.3);
  const bx = 270, by = 520;
  // kara dumanlar: kıvrılarak kaçan gölgeler
  for (let k = 0; k < 7; k++) {
    const side = k % 2 ? 1 : -1, sp = 0.5 + (k % 3) * 0.2;
    for (let j = 0; j < 26; j++) {
      const f = j / 25, x = bx + side * (f * (90 + k * 22)) + Math.sin(f * 7 + k * 1.9 + t * sp) * (10 + f * 30), y = by - 96 - f * (260 + k * 26);
      c.fillStyle = `rgba(${70 + k * 8},${55 + k * 6},${100 + k * 10},${0.11 * (1 - f * 0.7)})`; c.beginPath(); c.arc(x, y, 6 + f * 22, 0, Math.PI * 2); c.fill();
    }
  }
  // zemin ışığı
  const fl = c.createRadialGradient(bx, by + 40, 6, bx, by + 40, 200); fl.addColorStop(0, "rgba(255,210,130,.22)"); fl.addColorStop(1, "rgba(255,210,130,0)"); c.fillStyle = fl; c.beginPath(); c.ellipse(bx, by + 44, 220, 34, 0, 0, Math.PI * 2); c.fill();
  // kutu gövdesi
  c.fillStyle = grad(c, by - 70, by + 40, [[0, "#6a4026"], [1, "#2e1a10"]]); c.beginPath(); c.roundRect(bx - 110, by - 70, 220, 110, 6); c.fill();
  c.fillStyle = "#4a2c1b"; c.beginPath(); c.moveTo(bx - 110, by - 70); c.lineTo(bx - 84, by - 96); c.lineTo(bx + 136, by - 96); c.lineTo(bx + 110, by - 70); c.closePath(); c.fill();
  c.fillStyle = "#0b0605"; c.beginPath(); c.moveTo(bx - 98, by - 74); c.lineTo(bx - 80, by - 92); c.lineTo(bx + 126, by - 92); c.lineTo(bx + 104, by - 74); c.closePath(); c.fill();
  // içten gelen ışık
  const ins = c.createLinearGradient(0, by - 92, 0, by - 200); ins.addColorStop(0, "rgba(255,214,140,.45)"); ins.addColorStop(1, "rgba(255,214,140,0)"); c.fillStyle = ins; c.beginPath(); c.moveTo(bx - 80, by - 92); c.lineTo(bx + 126, by - 92); c.lineTo(bx + 160, by - 220); c.lineTo(bx - 120, by - 220); c.closePath(); c.fill();
  // açık kapak
  c.fillStyle = grad(c, by - 220, by - 96, [[0, "#7a4a2c"], [1, "#4a2c1b"]]); c.beginPath(); c.moveTo(bx - 84, by - 96); c.lineTo(bx - 120, by - 200); c.lineTo(bx + 100, by - 214); c.lineTo(bx + 136, by - 96); c.closePath(); c.fill();
  c.strokeStyle = "#d8a84e"; c.lineWidth = 2.4; c.stroke();
  // altın süslemeler
  c.strokeStyle = "#d8a84e"; c.lineWidth = 2.4; c.beginPath(); c.roundRect(bx - 110, by - 70, 220, 110, 6); c.stroke();
  c.lineWidth = 1.4; c.beginPath(); c.roundRect(bx - 96, by - 58, 192, 86, 4); c.stroke();
  for (let i = 0; i < 4; i++) { const x = bx - 66 + i * 44; c.beginPath(); c.arc(x, by - 15, 12, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(x - 6, by - 15); c.lineTo(x, by - 23); c.lineTo(x + 6, by - 15); c.lineTo(x, by - 7); c.closePath(); c.stroke(); }
  // Elpis: geride kalan umut ışığı
  const hy = by - 128 + Math.sin(t * 1.4) * 6, pulse = 0.85 + 0.15 * Math.sin(t * 2.2);
  const hg = c.createRadialGradient(bx + 8, hy, 0, bx + 8, hy, 80); hg.addColorStop(0, `rgba(255,246,210,${pulse})`); hg.addColorStop(0.2, "rgba(255,214,140,.55)"); hg.addColorStop(1, "rgba(255,214,140,0)"); c.fillStyle = hg; c.beginPath(); c.arc(bx + 8, hy, 80, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(255,240,200,.75)"; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(bx + 8 + s * 14, hy - 4, 14, 6, s * -0.5, 0, Math.PI * 2); c.fill(); });
  c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(bx + 8, hy, 7, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 16; i++) { const ph = (t * 0.1 + i / 16) % 1, a = (i / 16) * Math.PI * 2, r = 14 + ph * 70; c.fillStyle = `rgba(255,230,170,${(1 - ph) * 0.8})`; c.beginPath(); c.arc(bx + 8 + Math.cos(a) * r, hy + Math.sin(a) * r * 0.7, 1.6, 0, Math.PI * 2); c.fill(); }
}

/* Sisifos: yokuşta kayasını iten insan, tepede doğan güneş */
function sceneSisyphus(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#1b1440"], [0.3, "#5b2f6a"], [0.5, "#d9705a"], [0.62, "#f7c27a"], [1, "#2a1420"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 30, 51, 200, 0.5);
  const sx = 438, sy = 300;
  const sun = c.createRadialGradient(sx, sy, 6, sx, sy, 140); sun.addColorStop(0, "rgba(255,244,200,1)"); sun.addColorStop(0.2, "rgba(255,214,140,.9)"); sun.addColorStop(1, "rgba(255,170,110,0)"); c.fillStyle = sun; c.beginPath(); c.arc(sx, sy, 140, 0, Math.PI * 2); c.fill();
  // uzak sıradağ
  c.fillStyle = "rgba(90,40,80,.7)"; c.beginPath(); c.moveTo(0, 560); c.lineTo(70, 520); c.lineTo(150, 560); c.lineTo(230, 500); c.lineTo(300, 560); c.lineTo(540, 560); c.lineTo(540, 700); c.lineTo(0, 700); c.fill();
  // yokuş
  const slope = (x) => 720 - (x - 20) * 0.86;
  c.fillStyle = grad(c, 300, 960, [[0, "#2a1428"], [1, "#0e0710"]]); c.beginPath(); c.moveTo(0, 740); c.lineTo(20, 720); c.lineTo(470, slope(470)); c.quadraticCurveTo(500, slope(470) - 8, 540, slope(470) + 6); c.lineTo(540, 960); c.lineTo(0, 960); c.fill();
  c.strokeStyle = "rgba(255,200,150,.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 720); c.lineTo(470, slope(470)); c.stroke();
  // kaya
  const push = Math.sin(t * 0.9) * 3, rx = 300 + push, rr = 54, ry = slope(rx) - rr + 6;
  c.save(); c.translate(rx, ry); c.rotate(t * 0.05);
  c.fillStyle = grad(c, -rr, rr, [[0, "#6a5466"], [1, "#2b1d2a"]]); c.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = rr * (0.92 + 0.08 * Math.sin(i * 2.7)); i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = "rgba(255,214,150,.85)"; c.lineWidth = 2.5; c.shadowColor = "rgba(255,200,130,.9)"; c.shadowBlur = 12; c.beginPath(); c.arc(rx, ry, rr - 2, -Math.PI * 0.75, Math.PI * 0.05); c.stroke(); c.shadowBlur = 0;
  // iten insan (siluet)
  const hx = rx - rr - 22, hy = slope(hx);
  c.fillStyle = "#120a14"; c.strokeStyle = "#120a14"; c.lineCap = "round";
  c.lineWidth = 9; c.beginPath(); c.moveTo(hx - 4, hy - 46); c.lineTo(hx + 20, hy - 78); c.stroke();
  c.beginPath(); c.arc(hx + 26, hy - 88, 10, 0, Math.PI * 2); c.fill();
  c.lineWidth = 6; c.beginPath(); c.moveTo(hx + 16, hy - 72); c.lineTo(hx + 36, hy - 66); c.lineTo(rx - rr + 4, ry - 8); c.stroke();
  c.beginPath(); c.moveTo(hx + 14, hy - 68); c.lineTo(hx + 34, hy - 54); c.lineTo(rx - rr + 6, ry + 8); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.moveTo(hx - 4, hy - 46); c.lineTo(hx + 8, hy - 22); c.lineTo(hx + 2, slope(hx + 2) - 2); c.stroke();
  c.beginPath(); c.moveTo(hx - 4, hy - 46); c.lineTo(hx - 22, hy - 24); c.lineTo(hx - 36, slope(hx - 36) - 2); c.stroke();
  // yükselen toz ve kuşlar
  for (let i = 0; i < 18; i++) { const ph = (t * 0.12 + i / 18) % 1, x = rx - 30 + i * 4 - ph * 40, y = slope(x) - ph * 40; c.fillStyle = `rgba(255,210,170,${0.35 * (1 - ph)})`; c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = "rgba(40,20,40,.7)"; c.lineWidth = 1.8; for (let i = 0; i < 4; i++) { const x = 380 + i * 24 + Math.sin(t * 0.5 + i) * 6, y = 230 + (i % 2) * 14, w = 6 + Math.sin(t * 4 + i) * 2; c.beginPath(); c.moveTo(x - 8, y - w * 0.3); c.quadraticCurveTo(x - 4, y - w, x, y); c.quadraticCurveTo(x + 4, y - w, x + 8, y - w * 0.3); c.stroke(); }
}

/* Orpheus'un Lirı: titreşen telleri yıldızlara dönüşen altın lir */
function sceneOrpheus(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#070a24"], [0.5, "#1c1a4e"], [1, "#09071a"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 90, 61, 960, 0.55);
  const cx = 270, top = 220, bot = 560;
  const halo = c.createRadialGradient(cx, 390, 20, cx, 390, 260); halo.addColorStop(0, "rgba(255,214,140,.22)"); halo.addColorStop(1, "rgba(255,214,140,0)"); c.fillStyle = halo; c.fillRect(0, 0, 540, 960);
  // yükselen nota ışıkları (spiral)
  for (let i = 0; i < 40; i++) { const ph = (t * 0.06 + i / 40) % 1, a = i * 2.4 + ph * 6, r = 40 + ph * 220, x = cx + Math.cos(a) * r, y = 400 - ph * 300 + Math.sin(a) * 30, al = Math.sin(ph * Math.PI) * 0.8; c.fillStyle = `rgba(255,${220 - (i % 3) * 20},${150 + (i % 4) * 25},${al})`; c.beginPath(); c.arc(x, y, i % 5 ? 1.6 : 2.6, 0, Math.PI * 2); c.fill(); }
  c.lineCap = "round"; c.shadowColor = "rgba(255,200,110,.9)"; c.shadowBlur = 18;
  // ses kutusu
  c.fillStyle = grad(c, bot - 90, bot + 20, [[0, "#f6d68a"], [1, "#a8702a"]]);
  c.beginPath(); c.moveTo(cx - 90, bot - 70); c.bezierCurveTo(cx - 100, bot + 10, cx - 40, bot + 24, cx, bot + 24); c.bezierCurveTo(cx + 40, bot + 24, cx + 100, bot + 10, cx + 90, bot - 70); c.closePath(); c.fill();
  // kollar
  c.strokeStyle = "#f2cd78"; c.lineWidth = 16;
  [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(cx + s * 80, bot - 60); c.bezierCurveTo(cx + s * 170, bot - 160, cx + s * 40, top + 120, cx + s * 120, top); c.stroke(); c.fillStyle = "#f6d68a"; c.beginPath(); c.arc(cx + s * 122, top - 4, 12, 0, Math.PI * 2); c.fill(); });
  c.lineWidth = 10; c.beginPath(); c.moveTo(cx - 128, top + 26); c.quadraticCurveTo(cx, top + 6, cx + 128, top + 26); c.stroke();
  c.shadowBlur = 0;
  c.fillStyle = "#3a230e"; c.beginPath(); c.ellipse(cx, bot - 20, 22, 14, 0, 0, Math.PI * 2); c.fill();
  // teller: titreşir
  for (let i = 0; i < 7; i++) {
    const x0 = cx - 54 + i * 18, y0 = top + 26 - Math.abs(i - 3) * -1 + 4, amp = Math.sin(t * (9 + i)) * (2 + (i % 3)) * Math.min(1, t);
    c.strokeStyle = "rgba(255,246,220,.85)"; c.lineWidth = 1.3; c.shadowColor = "rgba(255,240,200,.8)"; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + amp, (y0 + bot - 60) / 2, x0, bot - 60); c.stroke();
  }
  c.shadowBlur = 0;
}

/* Athena'nın Baykuşu: dolunayın önünde zeytin dalında bilge baykuş */
function sceneOwl(c, t, R) {
  c.fillStyle = grad(c, 0, 960, [[0, "#061224"], [0.55, "#123050"], [1, "#050b14"]]); c.fillRect(0, 0, 540, 960);
  stars(c, t, 70, 71, 700, 0.5);
  const mx = 270, my = 380;
  const mg = c.createRadialGradient(mx, my, 120, mx, my, 280); mg.addColorStop(0, "rgba(220,235,255,.22)"); mg.addColorStop(1, "rgba(220,235,255,0)"); c.fillStyle = mg; c.beginPath(); c.arc(mx, my, 280, 0, Math.PI * 2); c.fill();
  c.fillStyle = grad(c, my - 160, my + 160, [[0, "#f4f1e4"], [1, "#cfd6dc"]]); c.beginPath(); c.arc(mx, my, 158, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(150,160,175,.25)"; [[-50, -40, 26], [40, 30, 34], [-20, 70, 18], [70, -70, 14]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, Math.PI * 2); c.fill(); });
  // zeytin dalı
  const BY = 556;
  c.strokeStyle = "#2a1c12"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(-10, BY + 20); c.quadraticCurveTo(270, BY - 14, 560, BY + 30); c.stroke();
  for (let i = 0; i < 22; i++) { const x = 10 + i * 25, y = BY + 3 + Math.pow((x - 270) / 270, 2) * 18 - 4; if (Math.abs(x - 270) < 70) continue; const th = (i % 2 ? -0.75 : 0.65) + Math.sin(t * 0.8 + i) * 0.05, L = 18 + (i % 3) * 3; c.fillStyle = i % 3 ? "#6f9a78" : "#a9c2ab"; c.beginPath(); c.ellipse(x + Math.cos(th) * L, y + Math.sin(th) * L, L, 5, th, 0, Math.PI * 2); c.fill(); if (i % 5 === 2) { c.fillStyle = "#3c2448"; c.beginPath(); c.ellipse(x + 4, y + 12, 6, 8, 0, 0, Math.PI * 2); c.fill(); } }
  // baykuş
  const ox = 270, oy = 440, blink = t > 0 && (t % 5) < 0.18 ? 0.15 : 1;
  c.fillStyle = grad(c, oy - 120, oy + 110, [[0, "#9a7a5c"], [1, "#4a3424"]]);
  c.beginPath(); c.moveTo(ox, oy - 110); c.bezierCurveTo(ox + 70, oy - 112, ox + 92, oy - 40, ox + 80, oy + 40); c.bezierCurveTo(ox + 72, oy + 96, ox + 30, oy + 116, ox, oy + 116); c.bezierCurveTo(ox - 30, oy + 116, ox - 72, oy + 96, ox - 80, oy + 40); c.bezierCurveTo(ox - 92, oy - 40, ox - 70, oy - 112, ox, oy - 110); c.fill();
  c.fillStyle = "#5c4130"; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(ox + s * 34, oy - 104); c.lineTo(ox + s * 62, oy - 140); c.lineTo(ox + s * 64, oy - 96); c.fill(); });
  // kanat
  c.fillStyle = "#5a3f2c"; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(ox + s * 70, oy - 30); c.bezierCurveTo(ox + s * 92, oy + 30, ox + s * 74, oy + 90, ox + s * 40, oy + 110); c.bezierCurveTo(ox + s * 56, oy + 50, ox + s * 60, oy, ox + s * 70, oy - 30); c.fill(); });
  // göğüs tüyleri
  c.strokeStyle = "rgba(240,225,200,.55)"; c.lineWidth = 1.6; for (let r = 0; r < 5; r++) for (let k = -2; k <= 2; k++) { const x = ox + k * 16 + (r % 2) * 8, y = oy + 14 + r * 16; if (Math.abs(x - ox) > 44 - r * 2) continue; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x, y + 5); c.lineTo(x + 5, y); c.stroke(); }
  // yüz diski ve gözler
  c.fillStyle = "#e8dcc4"; [-1, 1].forEach((s) => { c.beginPath(); c.arc(ox + s * 28, oy - 54, 32, 0, Math.PI * 2); c.fill(); });
  [-1, 1].forEach((s) => {
    const ex = ox + s * 28, ey = oy - 54;
    const eg = c.createRadialGradient(ex, ey, 2, ex, ey, 20); eg.addColorStop(0, "#ffe28a"); eg.addColorStop(1, "#e59a2a"); c.fillStyle = eg; c.shadowColor = "rgba(255,200,90,.9)"; c.shadowBlur = 14;
    c.beginPath(); c.ellipse(ex, ey, 19, 19 * blink, 0, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    c.fillStyle = "#120b06"; c.beginPath(); c.ellipse(ex, ey, 9, 9 * blink, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255,255,255,.85)"; if (blink > 0.5) { c.beginPath(); c.arc(ex - 4, ey - 5, 3, 0, Math.PI * 2); c.fill(); }
  });
  c.fillStyle = "#3a2a1a"; c.beginPath(); c.moveTo(ox - 7, oy - 36); c.lineTo(ox + 7, oy - 36); c.lineTo(ox, oy - 20); c.closePath(); c.fill();
  // pençeler
  c.strokeStyle = "#c9a060"; c.lineWidth = 3; [-1, 1].forEach((s) => { for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(ox + s * 22, oy + 112); c.lineTo(ox + s * 22 + k * 7, oy + 124); c.stroke(); } });
}

/* Kızılelma: ufkun ötesinde parlayan kızıl elma, ona uzanan yol */
function sceneKizilelma(c, t, R) {
  const HY = 560;
  c.fillStyle = grad(c, 0, HY, [[0, "#2b1a5c"], [0.45, "#b2477a"], [0.8, "#ffb47a"], [1, "#ffe0a8"]]); c.fillRect(0, 0, 540, HY);
  stars(c, t, 30, 81, 180, 0.5);
  const ax = 270, ay = 380;
  // dönen ışınlar
  c.save(); c.translate(ax, ay); c.rotate(t * 0.04);
  for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); const g = c.createLinearGradient(0, 0, 0, -300); g.addColorStop(0, "rgba(255,230,170,.28)"); g.addColorStop(1, "rgba(255,230,170,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-22, -300); c.lineTo(22, -300); c.lineTo(6, 0); c.fill(); }
  c.restore();
  const halo = c.createRadialGradient(ax, ay, 30, ax, ay, 170); halo.addColorStop(0, "rgba(255,120,90,.55)"); halo.addColorStop(1, "rgba(255,120,90,0)"); c.fillStyle = halo; c.beginPath(); c.arc(ax, ay, 170, 0, Math.PI * 2); c.fill();
  // tepeler ve yol
  c.fillStyle = "#6b2c50"; c.beginPath(); c.moveTo(0, HY); c.quadraticCurveTo(140, HY - 60, 270, HY - 20); c.quadraticCurveTo(400, HY - 64, 540, HY - 10); c.lineTo(540, 960); c.lineTo(0, 960); c.fill();
  c.fillStyle = grad(c, HY, 960, [[0, "#3c1838"], [1, "#12081a"]]); c.beginPath(); c.moveTo(0, HY + 40); c.quadraticCurveTo(270, HY - 10, 540, HY + 50); c.lineTo(540, 960); c.lineTo(0, 960); c.fill();
  c.fillStyle = "rgba(255,210,150,.35)"; c.beginPath(); c.moveTo(220, 960); c.bezierCurveTo(250, 800, 340, 700, 280, HY + 14); c.lineTo(262, HY + 14); c.bezierCurveTo(300, 700, 180, 800, 120, 960); c.closePath(); c.fill();
  // elma
  const by = ay + Math.sin(t * 0.9) * 5;
  c.shadowColor = "rgba(255,90,70,.9)"; c.shadowBlur = 40;
  c.fillStyle = (() => { const g = c.createRadialGradient(ax - 22, by - 20, 6, ax, by, 70); g.addColorStop(0, "#ff8a7a"); g.addColorStop(0.5, "#e0242e"); g.addColorStop(1, "#7a0c1e"); return g; })();
  c.beginPath(); c.moveTo(ax, by - 40); c.bezierCurveTo(ax + 30, by - 62, ax + 74, by - 40, ax + 66, by + 8); c.bezierCurveTo(ax + 60, by + 52, ax + 26, by + 66, ax, by + 54); c.bezierCurveTo(ax - 26, by + 66, ax - 60, by + 52, ax - 66, by + 8); c.bezierCurveTo(ax - 74, by - 40, ax - 30, by - 62, ax, by - 40); c.fill();
  c.shadowBlur = 0;
  c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(ax - 32, by - 18, 10, 18, -0.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#4a2a14"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(ax, by - 38); c.quadraticCurveTo(ax + 2, by - 56, ax + 8, by - 66); c.stroke();
  c.fillStyle = "#4fae5a"; c.beginPath(); c.moveTo(ax + 6, by - 56); c.quadraticCurveTo(ax + 30, by - 80, ax + 46, by - 62); c.quadraticCurveTo(ax + 26, by - 48, ax + 6, by - 56); c.fill();
  // yükselen altın tozları
  for (let i = 0; i < 30; i++) { const ph = (t * 0.08 + i / 30) % 1, x = 140 + ((i * 83) % 260) + Math.sin(t + i) * 8, y = 700 - ph * 420, a = Math.sin(ph * Math.PI) * 0.7; c.fillStyle = `rgba(255,224,150,${a})`; c.beginPath(); c.arc(x, y, i % 4 ? 1.4 : 2.4, 0, Math.PI * 2); c.fill(); }
}

const SCENES = { scenePandora, sceneSisyphus, sceneOrpheus, sceneOwl, sceneKizilelma, sceneKintsugi, scenePhoenix, sceneAriadne, scenePolaris, sceneSimurg, sceneOuroboros, sceneTree, scenePrometheus, sceneLotus, sceneBifrost };

function wrapText(c, text, maxW) { const ws = text.split(" "), out = []; let l = ""; ws.forEach((w) => { const tt = l ? l + " " + w : w; if (c.measureText(tt).width > maxW && l) { out.push(l); l = w; } else l = tt; }); out.push(l); return out; }

function drawArcana(ctx, W, H, time, m) {
  const v = m.mid, A = arcOf(v, m.items);
  const R = rng(hash(m.t + "|" + m.items.map((i) => i.n).join("|")) + 1);
  ctx.save(); ctx.scale(W / 540, H / 960); const c = ctx;
  SCENES[A.scene](c, time, R);
  grain(c, 99);
  // üst: marka, tarih, kartın adı
  const top = c.createLinearGradient(0, 0, 0, 220); top.addColorStop(0, "rgba(8,4,10,.55)"); top.addColorStop(1, "rgba(8,4,10,0)"); c.fillStyle = top; c.fillRect(0, 0, 540, 220);
  c.textAlign = "left"; c.fillStyle = "#fff"; c.font = `700 24px ${SANS}`; c.fillText("frekans", 32, 52); c.fillStyle = "#e8457f"; c.fillText(".", 32 + c.measureText("frekans").width, 52);
  c.textAlign = "right"; c.fillStyle = "rgba(255,255,255,.75)"; c.font = `500 14px ${SANS}`; c.fillText(m.sample ? "örnek" : new Date(m.t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }), 508, 50);
  c.textAlign = "center"; c.fillStyle = "rgba(255,226,170,.9)"; c.font = `600 17px ${SERIF}`; c.fillText(`—  ${A.no}  —`, 270, 100);
  c.fillStyle = "#fff"; c.font = `600 ${A.name.length > 16 ? 34 : 40}px ${SERIF}`; c.fillText(A.name, 270, 144);
  // alt: anlamı, frekans
  const bot = c.createLinearGradient(0, 600, 0, 960); bot.addColorStop(0, "rgba(8,4,10,0)"); bot.addColorStop(0.35, "rgba(8,4,10,.72)"); bot.addColorStop(1, "rgba(8,4,10,.92)"); c.fillStyle = bot; c.fillRect(0, 600, 540, 360);
  c.textAlign = "left"; c.fillStyle = "#fff"; c.font = `500 italic 22px ${SERIF}`;
  wrapText(c, "“" + A.motto + "”", 470).slice(0, 2).forEach((l, i) => c.fillText(l, 34, 718 + i * 30));
  c.fillStyle = "rgba(255,255,255,.78)"; c.font = `500 15.5px ${SANS}`;
  wrapText(c, A.about, 472).slice(0, 3).forEach((l, i) => c.fillText(l, 34, 778 + i * 21));
  c.fillStyle = "rgba(255,255,255,.65)"; c.font = `500 13px ${SANS}`; c.fillText("Bugünkü frekansım", 34, 846);
  c.fillStyle = "#fff"; c.font = `700 64px ${SANS}`; c.fillText(String(v), 30, 906); const nw = c.measureText(String(v)).width;
  c.fillStyle = "#ff8fb4"; c.font = `700 24px ${SANS}`; c.fillText(m.lvl, 30 + nw + 14, 904);
  c.fillStyle = "rgba(255,255,255,.6)"; c.font = `500 13px ${SANS}`; let il = m.items.map((i) => i.n).join(" · "); const full = il; while (c.measureText(il).width > 470 && il.length > 4) il = il.slice(0, -2); if (il !== full) il += "…"; c.fillText(il, 34, 936);
  ctx.restore();
}
// kart başlıklarındaki tırnaklı yazı tipi çizimden önce yüklensin
const arcanaFonts = document.fonts ? Promise.all([document.fonts.load(`600 40px ${SERIF}`, "Kintsugi İ"), document.fonts.load(`italic 500 22px ${SERIF}`, "ş")]).catch(() => {}) : Promise.resolve();

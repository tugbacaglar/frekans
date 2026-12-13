/* Aura kartları: frekans aralığına göre beş kadim sembol.
   Her kart 540×960 koordinatlarında çizilir (indirmede 1080×1920'ye ölçeklenir).
   Aynı ölçüm hep aynı kartı üretir (tohum: ölçüm zamanı + duygular); her ölçümde ayrıntılar değişir.
   Semboller geleneksel ve mitolojik motiflerden esinlenen özgün çizimlerdir. */
const ARCANA = [
  { max: 125, no: "I", name: "Kintsugi",
    motto: "Kırılan yerin, en çok parlayan yerin olacak.",
    about: "Japon kintsugi sanatında kırık çanak altınla onarılır; yara saklanmaz, onurlandırılır." },
  { max: 200, no: "II", name: "Ariadne'nin İpi",
    motto: "Labirent ne kadar karışık olsa da çıkışa giden ip senin elinde.",
    about: "Girit mitinde Ariadne'nin verdiği kırmızı ip, Theseus'u labirentten çıkarır." },
  { max: 310, no: "III", name: "Simurg",
    motto: "Aradığın şey, yolun sonunda kendinsin.",
    about: "Attar'ın Mantıku't-Tayr'ında otuz kuş Kaf Dağı'nda Simurg'u arar ve kendilerini bulur." },
  { max: 500, no: "IV", name: "Hayat Ağacı",
    motto: "Köklerin derinde, dalların gökte; dengedesin.",
    about: "Türk mitolojisindeki Bayterek; yeraltını, yeryüzünü ve göğü birbirine bağlar." },
  { max: 1e9, no: "V", name: "Nilüfer",
    motto: "En saf çiçek, en karanlık sudan açar.",
    about: "Doğu geleneklerinde nilüfer, çamurdan doğup ışığa açılan ruhun simgesidir." },
];
const arcOf = (v) => ARCANA.find((a) => v < a.max);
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

const SCENES = [sceneKintsugi, sceneAriadne, sceneSimurg, sceneTree, sceneLotus];

function wrapText(c, text, maxW) { const ws = text.split(" "), out = []; let l = ""; ws.forEach((w) => { const tt = l ? l + " " + w : w; if (c.measureText(tt).width > maxW && l) { out.push(l); l = w; } else l = tt; }); out.push(l); return out; }

function drawArcana(ctx, W, H, time, m) {
  const v = m.mid, A = arcOf(v), idx = ARCANA.indexOf(A);
  const R = rng(hash(m.t + "|" + m.items.map((i) => i.n).join("|")) + 1);
  ctx.save(); ctx.scale(W / 540, H / 960); const c = ctx;
  SCENES[idx](c, time, R);
  grain(c, 99);
  // üst: marka, tarih, kartın adı
  const top = c.createLinearGradient(0, 0, 0, 220); top.addColorStop(0, "rgba(8,4,10,.55)"); top.addColorStop(1, "rgba(8,4,10,0)"); c.fillStyle = top; c.fillRect(0, 0, 540, 220);
  c.textAlign = "left"; c.fillStyle = "#fff"; c.font = `700 24px ${SANS}`; c.fillText("frekans", 32, 52); c.fillStyle = "#e8457f"; c.fillText(".", 32 + c.measureText("frekans").width, 52);
  c.textAlign = "right"; c.fillStyle = "rgba(255,255,255,.75)"; c.font = `500 14px ${SANS}`; c.fillText(m.sample ? "örnek" : new Date(m.t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }), 508, 50);
  c.textAlign = "center"; c.fillStyle = "rgba(255,226,170,.9)"; c.font = `600 17px ${SERIF}`; c.fillText(`—  ${A.no}  —`, 270, 100);
  c.fillStyle = "#fff"; c.font = `600 40px ${SERIF}`; c.fillText(A.name, 270, 144);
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

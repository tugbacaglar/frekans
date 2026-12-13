/* Duygu seçici: akıllı arama + renkli duygu haritası (enerji × hoşluk) + beden ve aktiviteler.
   Duyguların bölgesi, Günlük'teki duygu haritasıyla aynı koordinatlardan (VA, Russell 1980) gelir.
   Seçim mantığı app.js'teki chipClick ile aynıdır (data-g / data-i). */
const PK_ZONES = [
  { id: "red", t: "Gergin", s: "yüksek enerji · zor", hint: "öfke, kaygı, stres" },
  { id: "yellow", t: "Neşeli", s: "yüksek enerji · hoş", hint: "heyecan, mutluluk, merak" },
  { id: "blue", t: "Durgun", s: "düşük enerji · zor", hint: "üzüntü, yalnızlık, özlem" },
  { id: "green", t: "Sakin", s: "düşük enerji · hoş", hint: "huzur, rahatlama, kabul" },
];
const PK_EXTRA = new Set(["Fiziksel durum", "Aktiviteler"]);
const PK_ICON = { "hastalık": "🤒", "grip": "🤧", "uykusuzluk": "🌙", "baş ağrısı": "🤕", "yorgunluk": "🥱", "dinlenmiş": "😌", "enerjik": "⚡",
  "sosyal medya": "📱", "duyguyu yazmak": "✍️", "spor": "🏃", "müzik": "🎵", "arkadaşlarla vakit": "👫", "nefes egzersizi": "🌬️", "doğa yürüyüşü": "🌳", "meditasyon": "🧘" };
// Aramada eş anlamlılar (sözlükte olmayan gündelik kelimeler; kelime başı eşleşir)
const PK_SYN = {
  "kaygı": "endişe tedirgin panik huzursuz evham", "üzüntü": "üzgün mutsuz hüzün keder ağlamak moral kederli", "yorgunluk": "yorgun bitkin halsiz tükenmiş",
  "öfke": "kızgın sinir öfkeli hiddet", "mutluluk": "mutlu sevinç neşe keyif keyifli", "huzur": "huzurlu sakin dingin", "stres": "stresli gergin bunal baskı",
  "yalnızlık": "yalnız dışlanmış", "korku": "kork ürk dehşet", "heyecan": "heyecanlı coşku", "umut": "umutlu iyimser", "umutsuzluk": "umutsuz çaresiz karamsar boşluk",
  "sevgi": "aşk sevgi dolu şefkat", "minnettarlık": "şükür minnettar teşekkür", "rahatlama": "rahatladım ferah", "şaşkınlık": "şaşırdım hayret", "değersizlik": "değersiz işe yaramaz yetersiz",
  "utanç": "utandım mahcup rezil", "suçluluk": "suçlu pişman vicdan", "kıskançlık": "kıskanç haset", "kırgınlık": "kırgın küs alındım", "hayal kırıklığı": "düş kırıklığı",
  "özlem": "özledim hasret", "kalp kırıklığı": "ayrılık ayrıldım terk", "tiksinme": "iğrenç tiksindim", "uykusuzluk": "uykusuz uyuyamadım", "baş ağrısı": "migren",
  "hastalık": "hasta ateş", "grip": "nezle soğuk algınlığı", "enerjik": "enerji zinde dinç", "dinlenmiş": "dinlendim", "merak": "meraklı", "cesaret": "cesur güçlü",
  "kabul": "kabullendim", "şöyle böyle": "idare eder fena değil normal", "spor": "egzersiz koşu antrenman", "müzik": "şarkı", "doğa yürüyüşü": "doğa yürüyüş park",
  "arkadaşlarla vakit": "arkadaş sohbet", "meditasyon": "farkındalık", "nefes egzersizi": "nefes",
};
let pkZone = null, pkQ = "";
const pkFold = (s) => fold(trLow(s)).trim();
function pkZoneOf(i, g) {
  const va = VA[i.n];
  if (!va) return /Olumsuz/.test(g.c) ? "blue" : "green"; // kendi eklenen maddeler: kategoriye göre
  const [v, a] = va;
  return v < 0 ? (a >= 0 ? "red" : "blue") : (a >= 0 ? "yellow" : "green");
}
// tüm maddeler, konumlarıyla
function pkAll() {
  const out = [];
  data.forEach((g, gi) => g.items.forEach((i, ii) => out.push({ i, g, gi, ii, extra: PK_EXTRA.has(g.c), z: pkZoneOf(i, g) })));
  return out;
}
function pkChip(x) {
  const ic = x.extra && PK_ICON[x.i.n] ? `<span class="ic" aria-hidden="true">${PK_ICON[x.i.n]}</span>` : "";
  const dot = x.extra ? "" : `<span class="zd z-${x.z}" aria-hidden="true"></span>`;
  return `<button type="button" class="chip pkc${picked.has(x.i.n) ? " on" : ""}" data-g="${x.gi}" data-i="${x.ii}" aria-pressed="${picked.has(x.i.n)}" title="${x.i.a}–${x.i.b}">${delMode ? "✕ " : ""}${dot}${ic}${esc(x.i.n)}</button>`;
}
function pkSearch(all, q) {
  const f = pkFold(q);
  if (f.length < 2) return [];
  const lex = new Set(f.length >= 4 ? lexNames(q) : []);
  const score = (x) => {
    const n = pkFold(x.i.n);
    if (n.startsWith(f)) return 3;
    if (n.includes(f)) return 2;
    const syn = (PK_SYN[x.i.n] || "").split(" ").map(pkFold);
    if (syn.some((w) => w.startsWith(f) || f.startsWith(w) && w.length >= 4)) return 2;
    if (lex.has(x.i.n)) return 1;
    return 0;
  };
  return all.map((x) => [x, score(x)]).filter(([, s]) => s).sort((a, b) => b[1] - a[1]).map(([x]) => x);
}
function pkBuild() {
  const box = $("cats2");
  box.innerHTML = `<div class="pk">
  <div class="pks"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
   <input id="pkq" type="search" autocomplete="off" placeholder="Duygunu ara… (örn. endişe, canım sıkkın, bitkin)" aria-label="Duygu ara">
   <button type="button" id="pkx" aria-label="Aramayı temizle" hidden>✕</button></div>
  <div class="pkz" id="pkz" role="group" aria-label="Duygu bölgeleri">${PK_ZONES.map((z) => `<button type="button" class="zb z-${z.id}" data-z="${z.id}" aria-pressed="false"><b>${z.t}</b><small>${z.s}</small><em>${z.hint}</em><i class="zc" hidden></i></button>`).join("")}</div>
  <div class="pkr" id="pkr" aria-live="polite"></div>
  <div class="pkx"><h5>Bedenin ve bugün yaptıkların</h5><div class="chips" id="pke"></div></div>
 </div>`;
  $("pkq").addEventListener("input", () => { pkQ = $("pkq").value; $("pkx").hidden = !pkQ; pkDraw(); });
  $("pkq").addEventListener("keydown", (e) => { if (e.key === "Escape") { $("pkq").value = pkQ = ""; $("pkx").hidden = true; pkDraw(); } });
  $("pkx").addEventListener("click", () => { $("pkq").value = pkQ = ""; $("pkx").hidden = true; pkDraw(); $("pkq").focus(); });
  $("pkz").addEventListener("click", (e) => { const b = e.target.closest("[data-z]"); if (!b) return; pkZone = pkZone === b.dataset.z ? null : b.dataset.z; pkDraw(); });
  box.addEventListener("click", (e) => {
    const w = e.target.closest("[data-write]"); if (!w) return;
    $("txt").value = pkQ; $("txt").dispatchEvent(new Event("input")); $("txt").focus(); $("txt").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
function pkDraw() {
  if (!$("pkq")) pkBuild();
  const all = pkAll(), emo = all.filter((x) => !x.extra);
  // bölge düğmeleri: seçili bölge ve o bölgede seçilmiş duygu sayısı
  document.querySelectorAll("#pkz .zb").forEach((b) => {
    const z = b.dataset.z, n = emo.filter((x) => x.z === z && picked.has(x.i.n)).length, c = b.querySelector(".zc");
    b.setAttribute("aria-pressed", pkZone === z && !pkQ); b.classList.toggle("dim", !!pkZone && pkZone !== z && !pkQ);
    c.hidden = !n; c.textContent = n;
  });
  const r = $("pkr");
  if (pkQ.trim()) {
    const res = pkSearch(all, pkQ);
    r.innerHTML = res.length
      ? `<p class="pkh">“${esc(pkQ.trim())}” için</p><div class="chips">${res.map(pkChip).join("")}</div>`
      : `<p class="pkh">“${esc(pkQ.trim())}” listede yok.</p>${pkQ.trim().length >= 3 ? `<button type="button" class="ghost pkw" data-write>Bunu yazı kutusuna aktar, model analiz etsin</button>` : ""}`;
  } else if (pkZone) {
    const z = PK_ZONES.find((x) => x.id === pkZone);
    const list = emo.filter((x) => x.z === pkZone).sort((a, b) => (VA[b.i.n] || [0, 0])[1] - (VA[a.i.n] || [0, 0])[1]);
    r.innerHTML = `<p class="pkh"><span class="zd z-${pkZone}"></span>${z.t}: ${z.s}</p><div class="chips">${list.map(pkChip).join("")}</div>`;
  } else {
    const sel = all.filter((x) => !x.extra && picked.has(x.i.n));
    r.innerHTML = sel.length ? `<p class="pkh">Seçtiklerin</p><div class="chips">${sel.map(pkChip).join("")}</div>` : `<p class="pkh soft">Şu an kendini hangi renge yakın hissediyorsun? Bir bölgeye dokun ya da ara.</p>`;
  }
  $("pke").innerHTML = all.filter((x) => x.extra).map(pkChip).join("");
}

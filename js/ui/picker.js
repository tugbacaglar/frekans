/* Duygu seçici: eş anlamlıları anlayan arama + sade liste.
   Asıl giriş yolu yazı kutusudur; bu bölüm yazmak istemeyenler için ikincil bir seçenek olarak sade tutulur.
   Seçim mantığı app.js'teki chipClick ile aynıdır (data-g / data-i). */
const PK_EXTRA = new Set(["Fiziksel durum", "Aktiviteler"]);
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
let pkQ = "";
const pkOpen = new Set();
const pkFold = (s) => fold(trLow(s)).trim();
// tüm maddeler, konumlarıyla
function pkAll() {
  const out = [];
  // listede yalnızca duygular; beden ve aktiviteler (Fiziksel durum, Aktiviteler) yazı kutusundan algılanmaya devam eder
  data.forEach((g, gi) => { if (PK_EXTRA.has(g.c)) return; g.items.forEach((i, ii) => out.push({ i, g, gi, ii })); });
  return out;
}
function pkChip(x) {
  return `<button type="button" class="chip pkc${picked.has(x.i.n) ? " on" : ""}" data-g="${x.gi}" data-i="${x.ii}" aria-pressed="${picked.has(x.i.n)}" title="${x.i.a}–${x.i.b}">${delMode ? "✕ " : ""}${esc(x.i.n)}</button>`;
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
   <input id="pkq" type="search" autocomplete="off" placeholder="Duygunu ara… (örn. endişe, canım sıkkın, kırgın)" aria-label="Duygu ara">
   <button type="button" id="pkx" aria-label="Aramayı temizle" hidden>✕</button></div>
  <div class="pkr" id="pkr" aria-live="polite"></div>
 </div>`;
  $("pkq").addEventListener("input", () => { pkQ = $("pkq").value; $("pkx").hidden = !pkQ; pkDraw(); });
  $("pkq").addEventListener("keydown", (e) => { if (e.key === "Escape") { $("pkq").value = pkQ = ""; $("pkx").hidden = true; pkDraw(); } });
  $("pkx").addEventListener("click", () => { $("pkq").value = pkQ = ""; $("pkx").hidden = true; pkDraw(); $("pkq").focus(); });
  box.addEventListener("click", (e) => {
    const m = e.target.closest("[data-more]"); if (m) { pkOpen.add(+m.dataset.more); pkDraw(); return; }
    const w = e.target.closest("[data-write]"); if (!w) return;
    $("txt").value = pkQ; $("txt").dispatchEvent(new Event("input")); $("txt").focus(); $("txt").scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
function pkDraw() {
  if (!$("pkq")) pkBuild();
  const all = pkAll(), r = $("pkr");
  if (pkQ.trim()) {
    const res = pkSearch(all, pkQ);
    r.innerHTML = res.length
      ? `<div class="chips">${res.map(pkChip).join("")}</div>`
      : `<p class="pkh soft">“${esc(pkQ.trim())}” listede yok.</p>${pkQ.trim().length >= 3 ? `<button type="button" class="ghost pkw" data-write>Bunu yazı kutusuna aktar, model analiz etsin</button>` : ""}`;
  } else {
    // sade liste: gri başlıklar, renksiz etiketler
    // her grupta önce 8 his; seçili olanlar hep görünür; "+N" ile grubun tamamı açılır
    r.innerHTML = data.map((g, gi) => {
      if (PK_EXTRA.has(g.c)) return "";
      const xs = all.filter((x) => x.gi === gi), open = pkOpen.has(gi) || xs.length <= 9;
      const shown = open ? xs : xs.filter((x, k) => k < 8 || picked.has(x.i.n)), more = xs.length - shown.length;
      return `<div class="pkg"><h5>${esc(g.c)}</h5><div class="chips">${shown.map(pkChip).join("")}${more ? `<button type="button" class="pkm" data-more="${gi}" aria-label="${esc(g.c)}: ${more} his daha göster">+${more}</button>` : ""}</div></div>`;
    }).join("");
  }
}

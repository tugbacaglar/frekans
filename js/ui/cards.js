/* Öneriler: "Kart çek". Ters duran dört karttan birini seçen kişi, araştırmalarla desteklenen küçük bir adım görür.
   Kartlar ölçümdeki duygulara göre seçilir (REC.for); sayı ya da puan gösterilmez. */
const CARD = {
  nefes: { time: "1,5 dakika", do: "5 saniye nefes al, 5 saniye ver. Küreyi takip etmen yeterli.", why: "Yavaş ve eşit nefes kalp ritmini düzenler, seni sakinleştirir.", go: ["/nefes", "Nefese başla"] },
  doga: { time: "90 dakika", do: "Bugün bir parkta ya da yeşil bir yolda uzunca yürü; telefonu cebinde bırak.", why: "Doğada yürümek, olumsuz düşüncelere takılıp kalmayı azaltıyor." },
  spor: { time: "20 dakika", do: "Sevdiğin bir müzikle 20 dakika hareket et: yürü, dans et, esne.", why: "Düzenli hareket, kaygı ve stres belirtilerini belirgin biçimde azaltıyor." },
  min: { time: "5 dakika", do: "Bugün minnet duyduğun üç şeyi yaz; küçük şeyler de sayılır.", why: "Minnetini düzenli yazan insanların iyi oluşu artıyor." },
  bag: { time: "10 dakika", do: "Sevdiğin birine bugün bir mesaj at ya da onu ara.", why: "Güçlü ilişkiler, sağlığımızı en çok koruyan şeylerden biri." },
  uyku: { time: "Bu gece", do: "Bu gece ekranı erken bırak ve her zamankinden biraz erken uyu.", why: "Uyku, günün duygularını işler ve yarına daha dengeli başlamanı sağlar." },
  yaz: { time: "5 dakika", do: "Bir kâğıt kalem al; seni zorlayan duyguyu birkaç cümleyle yaz ve ona bir ad koy.", why: "Duyguyu kelimelere dökmek, beynin alarm tepkisini azaltıyor." },
  med: { time: "10 dakika", do: "Sessiz bir köşede 10 dakika otur ve yalnızca nefesini izle.", why: "Düzenli farkındalık pratiği, duyguları düzenleme becerisini güçlendiriyor." },
};
// her kartın kendi rengi ve çizgi simgesi (ön yüz ve alttaki kutu bu renkle parlar)
const KTH = {
  nefes: ["#3ec6e0", "#2b5fd9", '<path d="M8 24c6-6 10 6 16 0s10 6 16 0s10 6 16 0M8 34c6-6 10 6 16 0s10 6 16 0s10 6 16 0M14 14c5-5 9 5 14 0s9 5 14 0"/>'],
  doga: ["#5fd38d", "#1d7a54", '<path d="M32 54V28M32 40c-10 0-16-8-16-20c12 0 16 8 16 20zM32 34c8 0 14-6 14-16c-10 0-14 6-14 16z"/>'],
  spor: ["#ffb347", "#e8562a", '<circle cx="32" cy="32" r="9"/><path d="M32 10v7M32 47v7M10 32h7M47 32h7M16.5 16.5l5 5M42.5 42.5l5 5M47.5 16.5l-5 5M21.5 42.5l-5 5"/>'],
  min: ["#ffd86b", "#d99a1e", '<path d="M32 10l6.2 13.5L53 25l-11 10.4L45 50l-13-7.4L19 50l3-14.6L11 25l14.8-1.5z"/>'],
  bag: ["#ff8a9a", "#d6336c", '<path d="M32 50S12 38 12 24a10 10 0 0 1 20-3a10 10 0 0 1 20 3c0 14-20 26-20 26z"/>'],
  uyku: ["#8f8cff", "#3b2a8f", '<path d="M40 12a18 18 0 1 0 12 30A20 20 0 0 1 40 12z"/><path d="M46 14l1.5 3.5L51 19l-3.5 1.5L46 24l-1.5-3.5L41 19l3.5-1.5zM18 14l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>'],
  yaz: ["#ff7fb0", "#b8326f", '<path d="M14 50l4-14L42 12l10 10L28 46zM38 16l10 10M14 50l12-4"/>'],
  med: ["#c59bff", "#6b3fc9", '<circle cx="32" cy="18" r="6"/><path d="M14 46c6-2 12-2 18 0s12 2 18 0M20 40c2-8 7-12 12-12s10 4 12 12"/>'],
};
let kDeck = [], kShown = new Set(), kKey = null;
const kShuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function kBuild(r) {
  const names = r ? [...picked.keys()] : [];
  const rel = (x) => x.for.filter((f) => names.includes(f)).length;
  const fit = kShuffle(REC.filter((x) => rel(x) > 0)), rest = kShuffle(REC.filter((x) => rel(x) === 0));
  kDeck = [...fit, ...rest].filter((x) => CARD[x.id]); kShown = new Set();
}
function kDeal() {
  let pool = kDeck.filter((x) => !kShown.has(x.id));
  if (pool.length < 4) { kShown = new Set(); pool = kDeck; }
  const hand = pool.slice(0, 4); hand.forEach((x) => kShown.add(x.id));
  const back = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="10"/><circle cx="50" cy="50" r="20"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="40"/></svg><span>frekans.</span>`;
  $("recs").innerHTML = hand.map((x, i) => `<button type="button" class="kc" data-k="${x.id}" style="--i:${i};--c1:${KTH[x.id][0]};--c2:${KTH[x.id][1]}" aria-label="${i + 1}. kartı çevir"><span class="in"><span class="bk">${back}</span><span class="fr" style="--c1:${KTH[x.id][0]};--c2:${KTH[x.id][1]}"><svg class="ki" viewBox="0 0 64 64" aria-hidden="true">${KTH[x.id][2]}</svg><small>${esc(CARD[x.id].time)}</small><b>${esc(x.t)}</b></span></span></button>`).join("");
  $("kpanel").hidden = true;
}
function drawCards(r) {
  const key = r ? [...picked.keys()].sort().join("|") : "";
  if (key === kKey && $("recs").children.length) return; // aynı ölçümde kartlar yeniden karıştırılmaz
  kKey = key; kBuild(r); kDeal();
  $("recLead").textContent = r ? "Bugünkü hislerine göre dört kart hazırladık. Birini seç; arkasında araştırmalarla desteklenen küçük bir adım var." : "Bir kart seç. Her kartın arkasında, araştırmalarla desteklenen küçük bir adım var.";
}
// her kart tek tek açılabilir; altta, en son dokunulan kartın ayrıntısı görünür
$("recs").addEventListener("click", (e) => {
  const c = e.target.closest(".kc"); if (!c) return;
  const x = REC.find((y) => y.id === c.dataset.k), k = CARD[x.id], first = !c.classList.contains("open");
  c.classList.add("open"); c.setAttribute("aria-label", x.t);
  [...$("recs").children].forEach((o) => o.classList.toggle("act", o === c));
  const p = $("kpanel");
  const show = () => {
    p.innerHTML = `<small>${esc(k.time)}</small><h3>${esc(x.t)}</h3><p class="do">${esc(k.do)}</p><p class="why">${esc(k.why)} <a href="#r${x.src}">Kaynak [${x.src}]</a></p><div class="acts">${k.go ? `<a class="go" href="${k.go[0]}">${esc(k.go[1])}</a>` : ""}<button type="button" class="ghost" id="kAgain">Yeni kartlar ↻</button></div>`;
    p.style.setProperty("--c1", KTH[x.id][0]); p.style.setProperty("--c2", KTH[x.id][1]);
    p.hidden = false; p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
  };
  if (first && p.hidden) setTimeout(show, 450); else show();
});
$("kpanel").addEventListener("click", (e) => {
  if (e.target.id === "kAgain") { kDeal(); return; }
  const w = e.target.closest("[data-write]");
  if (w) { e.preventDefault(); go("olc"); setTimeout(() => { $("txt").focus(); $("txt").scrollIntoView({ behavior: "smooth", block: "center" }); }, 150); }
});

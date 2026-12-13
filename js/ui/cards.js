/* Öneriler: "Kart çek". Ters duran üç karttan birini seçen kişi, araştırmalarla desteklenen küçük bir adım görür.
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
  if (pool.length < 3) { kShown = new Set(); pool = kDeck; }
  const hand = pool.slice(0, 3); hand.forEach((x) => kShown.add(x.id));
  const back = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="10"/><circle cx="50" cy="50" r="20"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="40"/></svg><span>frekans.</span>`;
  $("recs").innerHTML = hand.map((x, i) => `<button type="button" class="kc" data-k="${x.id}" aria-label="${i + 1}. kartı çevir" style="--i:${i}"><span class="in"><span class="bk">${back}</span><span class="fr"><small>${esc(CARD[x.id].time)}</small><b>${esc(x.t)}</b></span></span></button>`).join("");
  $("kpanel").hidden = true;
}
function drawCards(r) {
  const key = r ? [...picked.keys()].sort().join("|") : "";
  if (key === kKey && $("recs").children.length) return; // aynı ölçümde kartlar yeniden karıştırılmaz
  kKey = key; kBuild(r); kDeal();
  $("recLead").textContent = r ? "Bugünkü hislerine göre üç kart hazırladık. Birini seç; arkasında araştırmalarla desteklenen küçük bir adım var." : "Bir kart seç. Her kartın arkasında, araştırmalarla desteklenen küçük bir adım var.";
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
    p.hidden = false; p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
  };
  if (first && p.hidden) setTimeout(show, 450); else show();
});
$("kpanel").addEventListener("click", (e) => {
  if (e.target.id === "kAgain") { kDeal(); return; }
  const w = e.target.closest("[data-write]");
  if (w) { e.preventDefault(); go("olc"); setTimeout(() => { $("txt").focus(); $("txt").scrollIntoView({ behavior: "smooth", block: "center" }); }, 150); }
});

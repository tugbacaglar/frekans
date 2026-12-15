/* Yalnızca iPhone uygulamasında çalışan özellikler (sitede hiçbir şey yapmaz).
   Eklentiler Capacitor köprüsüyle doğrudan çağrılır: Capacitor.nativePromise(eklenti, yöntem, seçenekler). */
(function () {
  if (!IS_APP || !window.Capacitor || !Capacitor.nativePromise) return;
  const call = (plugin, method, opt) => Capacitor.nativePromise(plugin, method, opt || {});
  const tick = (style) => call("Haptics", "impact", { style: style || "LIGHT" }).catch(() => {});

  // Açılış ekranı (dalga logosu) sayfa hazır olana kadar kalır; boş bir ekran görünmesin.
  // Bu dosya sayfadaki son betik: buraya gelindiyse arayüz kurulmuş demektir.
  requestAnimationFrame(() => call("SplashScreen", "hide", { fadeOutDuration: 250 }).catch(() => {}));

  // Durum çubuğu: üst menü hep koyu mor, yazılar açık renkte kalsın
  call("StatusBar", "setStyle", { style: "DARK" }).catch(() => {});

  // --- Aura kartı: iPhone'un kendi paylaşım ekranı (Fotoğraflara kaydet, Instagram, WhatsApp…) ---
  const toB64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(blob); });
  async function shareAura() {
    const b = await auraBlob(); if (!b) return;
    tick("MEDIUM");
    try {
      const { uri } = await call("Filesystem", "writeFile", { path: `frekans-aura-${cur ? cur.mid : "kart"}.png`, data: await toB64(b), directory: "CACHE" });
      await call("Share", "share", { title: "Şu an frekansım kaç?", text: `Bugünkü frekansım ${cur ? cur.mid : ""}. Seninki kaç?`, files: [uri] });
    } catch (e) { if (!/cancel/i.test(String(e && (e.message || e)))) showImg(b); }
  }
  for (const id of ["auraDl", "auraShare"]) {
    const el = $(id); if (!el) continue;
    const clone = el.cloneNode(true); el.replaceWith(clone); // sitedeki indirme/paylaşma dinleyicilerini kaldır
    clone.addEventListener("click", shareAura);
  }
  $("auraDl").textContent = "Kartı kaydet ya da paylaş";
  $("auraShare").hidden = true;

  // Uygulamada kayıtlar tarayıcıda değil, telefonun kendisinde durur
  document.querySelectorAll("p.lead").forEach((p) => { if (p.textContent.includes("bu tarayıcıda saklanır")) p.textContent = p.textContent.replace("bu tarayıcıda saklanır", "bu telefonda saklanır"); });

  // Sonuç geldiğinde hafif bir titreşim
  const obs = new MutationObserver(() => { if (document.body.classList.contains("rbon")) tick(); });
  obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });

  // --- Ana ekran widget'ı: her ölçümden sonra kartın sahnesi (kare) ve sonuç widget'a yazılır ---
  // Yazılan metin gönderilmez; yalnızca frekans, seviye, sembol ve duygu adları.
  function widgetArt(m) {
    const A = arcOf(m.mid, m.items), S = 1080, c = document.createElement("canvas"); c.width = S; c.height = Math.round(S * 960 / 540);
    const x = c.getContext("2d"); x.scale(S / 540, S / 540);
    SCENES[A.scene](x, 0, rng(hash(m.t + "|" + m.items.map((i) => i.n).join("|")) + 1));
    grain(x, 99);
    const out = document.createElement("canvas"); out.width = out.height = 720;
    // sahnenin ortadaki asıl çizimi (540x960 kartta y≈170..710)
    out.getContext("2d").drawImage(c, 0, 170 * S / 540, S, S, 0, 0, 720, 720);
    return { A, png: out.toDataURL("image/png").split(",")[1] };
  }
  async function pushWidget(entry) {
    if (!entry || typeof entry.mid !== "number") return;
    try {
      await arcanaFonts;
      const m = { mid: entry.mid, items: (entry.items || []).map((n) => ({ n, w: 1 })), t: entry.t || Date.now() };
      const { A, png } = widgetArt(m);
      await call("WidgetBridge", "save", { mid: entry.mid, level: lvOf(entry.mid), symbol: A.name, motto: A.motto,
        items: (entry.items || []).filter((n) => !isAct(n)), t: entry.t || Date.now(), art: png });
    } catch (e) { console.warn("widget güncellenemedi", e); }
  }
  // Yeni bir sonuç her hesaplandığında widget'ı güncelle (calc sitenin ortak hesaplama fonksiyonu)
  if (typeof calc === "function") {
    const _calc = calc;
    calc = function () { const r = _calc.apply(this, arguments); if (cur) pushWidget({ mid: cur.mid, items: [...picked.keys()], t: Date.now() }); return r; };
  }
  // Açılışta: son kayıt varsa widget onunla dolsun (örneğin uygulama yeniden kurulduysa)
  { const last = [...logs].sort((a, b) => b.t - a.t)[0]; if (last) pushWidget({ mid: +last.mid, items: last.items || [], t: last.t }); }
  // Yalnızca test derlemesi: Swift tarafı "-widgetDemo" ile açılınca bunu çağırır (WidgetPreviewRenderer)
  window.frekansWidgetDemo = () => { $("txt").value = "bugün sınav yüzünden biraz stresliydim ama akşam arkadaşlarımla konuşunca rahatladım, kendimi umutlu hissediyorum"; $("go").click(); };

  // --- Günlük hatırlatma bildirimi ---
  const KEY = "frekans_hatirlatma", ID = 7001;
  const box = $("remind"), on = $("remindOn"), time = $("remindTime"), txt = $("remindTxt");
  if (!box) return;
  box.hidden = false;
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
  on.checked = !!st.on; if (st.t) time.value = st.t;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ on: on.checked, t: time.value })); } catch {} };
  const say = () => { txt.textContent = on.checked ? `Her gün saat ${time.value} olunca "Bugün nasıl hissediyorsun?" diye soracağım.` : 'Her gün seçtiğin saatte "Bugün nasıl hissediyorsun?" diye sorayım.'; };
  async function apply() {
    await call("LocalNotifications", "cancel", { notifications: [{ id: ID }] }).catch(() => {});
    if (!on.checked) { save(); say(); return; }
    const p = await call("LocalNotifications", "requestPermissions").catch(() => ({}));
    if (p.display !== "granted") {
      on.checked = false; save();
      txt.textContent = "Bildirim izni verilmedi. İstersen Ayarlar > frekans > Bildirimler'den açabilirsin.";
      return;
    }
    const [h, m] = time.value.split(":").map(Number);
    await call("LocalNotifications", "schedule", { notifications: [{ id: ID, title: "frekans.", body: "Bugün nasıl hissediyorsun? Birkaç cümle yazmak iyi gelebilir.", schedule: { on: { hour: h, minute: m }, allowWhileIdle: true } }] });
    save(); say(); tick();
  }
  on.addEventListener("change", apply);
  time.addEventListener("change", () => { if (on.checked) apply(); else save(); });
  say();
})();

/* Yalnızca iPhone uygulamasında çalışan özellikler (sitede hiçbir şey yapmaz).
   Eklentiler Capacitor köprüsüyle doğrudan çağrılır: Capacitor.nativePromise(eklenti, yöntem, seçenekler). */
(function () {
  if (!IS_APP || !window.Capacitor || !Capacitor.nativePromise) return;
  const call = (plugin, method, opt) => Capacitor.nativePromise(plugin, method, opt || {});
  const tick = (style) => call("Haptics", "impact", { style: style || "LIGHT" }).catch(() => {});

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

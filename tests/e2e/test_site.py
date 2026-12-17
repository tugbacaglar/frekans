"""Tarayıcı senaryo testleri: siteyi gerçek bir kullanıcı gibi baştan sona dener.

Çalıştırma:  pip install playwright pytest && playwright install chromium
             pytest tests/e2e -q
Sunucu (tests/e2e/server.mjs) otomatik başlatılır; /api uçları taklit edilir.
"""
import json
import os
import re
import subprocess
import time
import urllib.request
from pathlib import Path

import pytest
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PORT = int(os.environ.get("E2E_PORT", "8771"))
BASE = f"http://127.0.0.1:{PORT}"
SLUGS = ["aura", "kiyasla", "herkes", "oneriler", "bilim", "gunluk", "mektup", "21-gun", "nefes", "yontem", "kaynakca", "hakkinda", "gizlilik", "kosullar", "cerezler"]
NEG = "Bugün çok üzgünüm, kimse beni anlamıyor ve yalnız hissediyorum"
POS = "Bugün çok mutluyum, arkadaşlarımla harika bir gün geçirdim"


@pytest.fixture(scope="session")
def server():
    p = subprocess.Popen(["node", str(ROOT / "tests/e2e/server.mjs")], env={**os.environ, "PORT": str(PORT)}, stdout=subprocess.DEVNULL)
    for _ in range(50):
        try:
            urllib.request.urlopen(BASE + "/__posts", timeout=1)
            break
        except Exception:
            time.sleep(0.1)
    yield BASE
    p.terminate()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as pw:
        kw = {}
        if os.environ.get("CHROME_PATH"):
            kw["executable_path"] = os.environ["CHROME_PATH"]
        b = pw.chromium.launch(**kw)
        yield b
        b.close()


def posts():
    return json.loads(urllib.request.urlopen(BASE + "/__posts").read())


class Ctx:
    def __init__(self, browser, mobile=False):
        opts = {"locale": "tr-TR", "accept_downloads": True}
        if mobile:
            opts.update(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        else:
            opts.update(viewport={"width": 1280, "height": 900})
        self.ctx = browser.new_context(**opts)
        self.page = self.ctx.new_page()
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))

    def open(self, path="/"):
        self.page.goto(BASE + path)
        return self.page

    def measure(self, text):
        p = self.page
        p.fill("#txt", text)
        p.press("#txt", "Enter")
        p.wait_for_function("(t) => window.__lastT !== t && (/\\d/.test(document.getElementById('num').textContent) || document.getElementById('say').textContent.length > 20 || document.getElementById('cnt').className.includes('warn'))", arg=text, timeout=20000)
        p.wait_for_function("() => document.getElementById('go') && !document.getElementById('go').disabled", timeout=20000)
        p.wait_for_timeout(300)
        return p

    def num(self):
        t = self.page.text_content("#num") or ""
        return int(re.sub(r"\D", "", t)) if re.search(r"\d", t) else None

    def close(self):
        self.ctx.close()


@pytest.fixture
def site(server, browser):
    c = Ctx(browser)
    yield c
    assert c.errors == [], "Konsol hatası: " + " | ".join(c.errors)
    c.close()


@pytest.fixture
def phone(server, browser):
    c = Ctx(browser, mobile=True)
    yield c
    assert c.errors == [], "Konsol hatası: " + " | ".join(c.errors)
    c.close()


# --- İlk açılış ---------------------------------------------------------------

def test_ilk_acilis_temiz(site):
    p = site.open()
    expect(p).to_have_title(re.compile("frekans", re.I))
    expect(p.locator("#txt")).to_be_visible()
    assert site.num() is None, "ilk açılışta sayı görünmemeli"
    assert p.locator("#cta").is_hidden()


def test_kisa_metin_uyarir(site):
    p = site.open()
    p.fill("#txt", "iyiyim")
    p.press("#txt", "Enter")
    p.wait_for_timeout(600)
    assert site.num() is None
    assert re.search(r"karakter|biraz daha|detay", p.text_content("#cnt") + p.text_content("#say") + p.text_content("#mode"), re.I)


def test_duygu_olmayan_metin_uyarir(site):
    site.open()
    p = site.measure("Bugün işe gittim, sonra eve geldim")
    assert "duygu ifadesi bulunamadı" in p.text_content("#cnt")
    assert site.num() is None
    assert p.locator("#cta").is_hidden(), "duygu yoksa kaydet düğmesi çıkmamalı"


def test_kriz_metni_112(site):
    site.open()
    p = site.measure("Artık yaşamanın anlamı yok, her şeye son vermek istiyorum")
    assert "112" in p.inner_text("body")
    assert p.locator("#traps .trap").count() == 0
    assert p.locator("#cta").is_hidden(), "kriz metninde ölçüm kaydedilmemeli"


# --- Ölçüm ve sonuç ---------------------------------------------------------------

def test_olumsuz_olcum(site):
    site.open()
    p = site.measure(NEG)
    assert site.num() < 204
    expect(p.locator("#lvl")).not_to_be_empty()
    expect(p.locator("#cta")).to_be_visible()
    expect(p.locator("#mean")).not_to_be_empty()


def test_olumlu_olcum_ve_tekrar_olcum(site):
    site.open()
    site.measure(POS)
    high = site.num()
    assert high >= 250
    site.measure(NEG)
    low = site.num()
    assert low < high, "ikinci ölçüm ilk sonucu göstermeye devam etmemeli"


def test_ama_ile_karisik(site):
    site.open()
    site.measure("Çok yorgunum ama sınavı geçtiğim için mutluyum")
    assert len(site.page.locator("#found *").all_text_contents()) >= 2 or "," in (site.page.text_content("#found") or "")


def test_oneri_kartlari(site):
    site.open()
    site.measure(NEG)
    p = site.page
    p.evaluate("go('yukselt')")
    cards = p.locator("#recs .kc")
    expect(cards).to_have_count(4)
    assert p.locator("#kpanel").is_hidden()
    cards.nth(0).click()
    expect(p.locator("#kpanel")).to_be_visible()
    expect(p.locator("#kpanel")).to_contain_text("Kaynak")
    assert p.locator("#kAgain").count() == 0, "yeni kartlar dördü açılmadan çekilememeli"
    # üç kart da açılabilir; alttaki yazı son açılan karta göre değişir
    for i in (1, 2, 3):
        cards.nth(i).click()
        p.wait_for_timeout(200)
        t = p.locator("#recs .kc").nth(i).get_attribute("aria-label")
        expect(p.locator("#kpanel h3")).to_have_text(t)
    assert p.locator("#recs .kc.open").count() == 4
    assert "→" not in p.inner_text("#yukselt"), "önerilerde frekans tahmini gösterilmemeli"
    first = [cards.nth(i).get_attribute("data-k") for i in range(4)]
    p.click("#kAgain")
    second = [p.locator("#recs .kc").nth(i).get_attribute("data-k") for i in range(4)]
    assert first != second, "yeni el farklı kartlar getirmeli"


# --- Kaydetme, gizlilik ---------------------------------------------------------------

def test_kaydet_gunluge_ekler_tek_sefer(site):
    p = site.open()
    before = len([x for x in posts() if x["url"] == "/api/pulse"])
    site.measure(NEG)
    p.click("#saveTop")
    p.wait_for_timeout(400)
    p.click("#saveTop")
    p.wait_for_timeout(400)
    logs = p.evaluate("() => JSON.parse(localStorage.getItem('frekans-log-v1') || localStorage.getItem(Object.keys(localStorage).find(k => /log/.test(k))) || '[]')")
    assert len(logs) == 1, f"aynı ölçüm iki kez kaydedildi ({len(logs)})"
    after = len([x for x in posts() if x["url"] == "/api/pulse"])
    assert after - before == 1
    p.goto(BASE + "/gunluk")
    expect(p.locator("#log")).to_contain_text(str(site.num() or logs[0]["mid"]))


def test_paylasim_kapaliysa_veri_gitmez(site):
    p = site.open("/gunluk")
    p.uncheck("#shareCk")
    p.goto(BASE + "/")
    before = len(posts())
    site.measure(NEG)
    for b in ["#saveTop", "#saveBar"]:
        if p.locator(b).is_visible():
            p.click(b)
            p.wait_for_timeout(300)
            break
    p.wait_for_timeout(400)
    assert len(posts()) == before, "kullanıcı paylaşımı kapattığı hâlde topluluğa veri gönderildi"
    assert p.is_checked("#shareCk") is False


def test_bildirim_onaysiz_gitmez(site):
    p = site.open()
    site.measure(NEG)
    if p.locator("#repOpen").is_hidden():
        pytest.skip("bildirim düğmesi bu sonuçta yok")
    p.click("#repOpen")
    p.click("#repOpts [data-o='üzüntü']")
    assert p.is_disabled("#repSend"), "onay kutusu işaretlenmeden gönder düğmesi açılmamalı"
    before = len(posts())
    p.check("#repOk")
    p.click("#repSend")
    p.wait_for_timeout(500)
    new = posts()[before:]
    assert len(new) == 1 and new[0]["body"]["type"] == "report"


def test_iletisim_formu_onay_ister(site):
    p = site.open("/hakkinda")
    before = len(posts())
    p.fill("#fbm", "Merhaba, site çok güzel olmuş.")
    p.click("#fbs")
    p.wait_for_timeout(300)
    assert len(posts()) == before, "onay verilmeden mesaj gönderildi"
    p.check("#fbok")
    p.click("#fbs")
    expect(p.locator("#fbr")).to_contain_text("iletildi")


def test_disari_aktar_csv(site):
    p = site.open()
    site.measure(NEG)
    p.click("#saveTop")
    p.goto(BASE + "/gunluk")
    p.click("details.io summary")
    with p.expect_download() as d:
        p.click("#exp")
    path = d.value.path()
    data = Path(path).read_bytes()
    assert d.value.suggested_filename.endswith(".csv")
    assert data.startswith(b"\xef\xbb\xbf"), "Excel'de Türkçe karakterler için BOM olmalı"
    assert len(data.decode("utf-8-sig").strip().splitlines()) >= 2


# --- Mektup ---------------------------------------------------------------

def test_mektup_mühurlenir_ve_dusuk_olcumde_gelir(site):
    p = site.open("/mektup")
    p.fill("#mTxt", "Sevgili ben, bu da geçecek. Daha önce de üstesinden geldin, kendine iyi davran.")
    p.click("#mSave")
    expect(p.locator("#mMsg")).to_contain_text("mühürlendi", timeout=20000)
    p.goto(BASE + "/")
    site.measure(POS)
    assert p.locator("#letter").is_hidden(), "yüksek ölçümde mektup görünmemeli"
    site.measure(NEG)
    expect(p.locator("#letter")).to_be_visible()


def test_agir_mektup_reddedilir(site):
    p = site.open("/mektup")
    p.fill("#mTxt", "Hiçbir şey düzelmeyecek, her şey berbat ve hep kötü olacak.")
    p.click("#mSave")
    expect(p.locator("#mMsg")).to_contain_text("ağır", timeout=20000)


# --- Yönlendirme ---------------------------------------------------------------

def test_tum_sayfalar_acilir(site):
    seen = set()
    for s in SLUGS:
        p = site.open("/" + s)
        p.wait_for_timeout(150)
        title = p.title()
        assert title not in seen, f"/{s} başlığı başka bir sayfayla aynı: {title}"
        seen.add(title)
        canon = p.get_attribute("link[rel=canonical]", "href")
        assert canon.endswith("/" + s), f"/{s} canonical yanlış: {canon}"


def test_geri_tusu_ve_eski_hash(site):
    p = site.open("/")
    p.locator("a[href='/bilim']:visible").first.click()
    p.wait_for_url("**/bilim")
    p.locator("a[href='/gizlilik']:visible").first.click()
    p.wait_for_url("**/gizlilik")
    p.go_back()
    p.wait_for_url("**/bilim")
    p.goto(BASE + "/#gunluk")
    p.wait_for_url("**/gunluk")


def test_bilinmeyen_yol_404_sayfasi(site):
    p = site.page
    r = p.goto(BASE + "/boyle-bir-sayfa-yok")
    assert r.status == 404
    site.errors.clear()  # beklenen 404 kaydı
    p.click("a[href='/']")
    expect(p.locator("#txt")).to_be_visible()


def test_tema_hatirlanir(site):
    p = site.open()
    t0 = p.evaluate("document.documentElement.dataset.theme || ''")
    p.click("#thm")
    t1 = p.evaluate("document.documentElement.dataset.theme")
    assert t1 and t1 != t0
    p.reload()
    assert p.evaluate("document.documentElement.dataset.theme") == t1


# --- Diğer bölümler ---------------------------------------------------------------

def test_nefes_baslar_durur(site):
    p = site.open("/nefes")
    p.click("#bStart")
    p.wait_for_timeout(1200)
    p.click("#bStop")


def test_21_gun_programi(site):
    p = site.open("/21-gun")
    expect(p.locator("#today")).not_to_be_empty()
    expect(p.locator("#days")).not_to_be_empty()


def test_gunluk_harita_demo(site):
    p = site.open("/gunluk")
    expect(p.locator("#emap")).to_be_visible()
    expect(p.locator("#emapTxt")).not_to_be_empty()


def test_herkes_topluluk(site):
    p = site.open("/herkes")
    expect(p.locator("#hNum")).to_have_text(re.compile(r"\d+"))


# --- Telefon ---------------------------------------------------------------

def test_telefon_ilk_ekran(phone):
    p = phone.open()
    box = p.locator("#txt").bounding_box()
    assert box and box["y"] + box["height"] <= 844, "telefonda yazı kutusu ilk ekranda görünmeli"
    mic = p.locator("#mic").bounding_box()
    assert mic["x"] >= box["x"] and mic["x"] + mic["width"] <= box["x"] + box["width"] + 1


def test_telefon_yatay_tasma_yok(phone):
    for s in [""] + SLUGS:
        p = phone.open("/" + s)
        p.wait_for_timeout(100)
        w = p.evaluate("document.documentElement.scrollWidth")
        assert w <= 391, f"/{s} telefonda yana taşıyor ({w}px)"


def test_telefon_olcum_ve_alt_cubuk(phone):
    phone.open()
    p = phone.measure(NEG)
    assert phone.num() < 204
    p.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    p.wait_for_timeout(400)
    foot = p.locator("footer").bounding_box()
    bar = p.locator("#rbar").bounding_box()
    if bar and p.locator("#rbar").is_visible():
        links = p.locator("footer .flinks").bounding_box()
        assert links["y"] + links["height"] <= bar["y"] + 1, "alt çubuk footer bağlantılarını kapatıyor"


def test_yedek_geri_yukleme(site):
    p = site.open()
    site.measure(NEG)
    p.click("#saveTop")
    p.goto(BASE + "/gunluk")
    p.click("details.io summary")
    with p.expect_download() as d:
        p.click("#exp")
    csv = d.value.path()
    p.evaluate("localStorage.clear()")
    p.reload()
    p.click("details.io summary")
    p.set_input_files("#ioFile", csv)
    expect(p.locator("#ioMsg")).not_to_be_empty()
    n = p.evaluate("JSON.parse(localStorage.getItem('frekans-log-v1')||'[]').length")
    assert n == 1, f"yedekten {n} kayıt geldi"


def test_aura_karti_indirilir(site):
    p = site.open()
    site.measure(POS)
    p.evaluate("go('aura')")
    expect(p.locator("#auraDl")).to_be_enabled()
    with p.expect_download() as d:
        p.click("#auraDl")
    assert d.value.suggested_filename.endswith(".png")
    assert Path(d.value.path()).read_bytes()[:4] == b"\x89PNG"


def test_liste_hep_acik_ve_sadece_duygular(phone):
    p = phone.open()
    expect(p.locator("#pkq")).to_be_visible()
    txt = p.inner_text("#pkr")
    assert "Aktiviteler" not in txt and "Fiziksel" not in txt, "listede yalnızca duygular olmalı"
    p.fill("#pkq", "üzgün")
    p.locator("#pkr .chip", has_text="üzüntü").tap()
    assert phone.num() is not None and phone.num() < 204
    p.fill("#pkq", "")
    more = p.locator("[data-more]").first
    if more.count():
        n = p.locator("#pkr .chip").count()
        more.tap()
        assert p.locator("#pkr .chip").count() > n, "+N tıklanınca grubun tamamı açılmalı"


def test_duygu_secici_arama(site):
    p = site.open()
    # eş anlamlı ve Türkçe karaktersiz arama
    for q, beklenen in [("endişe", "kaygı"), ("canım sıkkın", "üzüntü"), ("kırgın", "kırgınlık"), ("uzgun", "üzüntü")]:
        p.fill("#pkq", q)
        expect(p.locator("#pkr")).to_contain_text(beklenen)
    # aramadan seçim ölçümü günceller
    p.fill("#pkq", "endişe")
    p.locator("#pkr .chip", has_text="kaygı").click()
    assert site.num() is not None and site.num() < 204
    # listede olmayan ifade yazı kutusuna aktarılabilir
    p.fill("#pkq", "sınavdan önce midem kasıldı")
    p.click("[data-write]")
    assert p.input_value("#txt") == "sınavdan önce midem kasıldı"
    # arama boşken sade liste; etiketlerde sayı yok
    p.fill("#pkq", "")
    expect(p.locator("#pkr")).to_contain_text("Olumlu hisler")
    assert not any(re.search(r"\d", t) for t in p.locator("#pkr .chip").all_inner_texts()), "etiketlerde sayı olmamalı"


def test_gun_dogumu_sahnesi(site):
    p = site.open()
    r = p.locator("#rise")
    assert "on" not in (r.get_attribute("class") or ""), "güneş sahne görünmeden doğmamalı"
    r.scroll_into_view_if_needed()
    expect(r).to_have_class(re.compile(r"\bon\b"))
    p.click("#rise [data-top]")
    p.wait_for_timeout(900)
    assert p.evaluate("document.activeElement.id") == "txt"
    p.goto(BASE + "/bilim")
    assert p.locator("#rise").is_hidden()


def test_ana_sayfa_aura_olcumle_gorunur(site):
    p = site.open()
    expect(p.locator("#hAura")).to_be_visible()
    expect(p.locator("#hs3")).to_have_text("Ruh hâlin kadim bir sembole dönüşsün")
    assert p.locator("#hAuraImg").count() == 0
    site.measure(POS)
    expect(p.locator("#hAura")).to_be_visible()
    expect(p.locator("#hs3")).to_have_text("Bu senin bugünkü auran")


def test_telefonda_bos_pembe_bolum_yok(phone):
    p = phone.open()
    assert p.locator("section.input").is_hidden(), "sonuç yokken telefonda boş giriş bölümü görünmemeli"
    phone.measure(NEG)
    expect(p.locator("section.input")).to_be_visible()


def test_aura_olcum_yokken_kilitli(site):
    p = site.open("/aura")
    expect(p.locator("#auraLock")).to_be_visible()
    expect(p.locator("#auraLock")).to_contain_text("önce frekansını ölç")
    p.click("#auraGo")
    p.wait_for_timeout(500)
    assert p.evaluate("document.activeElement.id") == "txt"
    site.measure(POS)
    p.evaluate("go('aura')")
    assert p.locator("#auraLock").is_hidden()


def test_kapatip_acinca_son_kayit_gorunur(site):
    p = site.open()
    assert p.locator("#lastLog").is_hidden()
    site.measure(NEG)
    p.click("#saveTop")
    p.wait_for_timeout(300)
    p.reload()
    expect(p.locator("#lastLog")).to_be_visible()
    expect(p.locator("#lastLog")).to_contain_text("Son kaydın")
    p.click("#lastLog")
    p.wait_for_url("**/gunluk")


def test_aura_karti_duyguya_gore_secilir(site):
    p = site.open("/aura")
    pick = lambda v, ns: p.evaluate("([v,ns])=>arcOf(v, ns.map(n=>({n,w:1}))).name", [v, ns])
    assert pick(80, ["kalp kırıklığı"]) == "Kintsugi"
    assert pick(80, ["öfke", "stres"]) == "Anka"
    assert pick(150, ["kaygı"]) == "Ariadne'nin İpi"
    assert pick(150, ["yalnızlık"]) == "Demirkazık"
    assert pick(250, []) == "Simurg"
    assert pick(250, ["kabul", "merak"]) == "Ouroboros"
    assert pick(400, ["sevgi"]) == "Hayat Ağacı"
    assert pick(400, ["enerjik", "heyecan"]) == "Prometheus'un Ateşi"
    assert pick(600, ["huzur"]) == "Nilüfer"
    assert pick(600, ["mutluluk", "arkadaşlarla vakit"]) == "Bifröst"
    assert pick(80, ["umutsuzluk"]) == "Pandora'nın Kutusu"
    assert pick(150, ["yorgunluk", "stres"]) == "Sisifos"
    assert pick(250, ["özlem"]) == "Orpheus'un Lirı"
    assert pick(400, ["merak"]) == "Athena'nın Baykuşu"
    assert pick(600, ["başarı", "gurur"]) == "Kızılelma"
    assert p.evaluate("ARCANA.length") == 15


def test_ana_sayfa_haftalik_grafik(site):
    p = site.open()
    expect(p.locator("#hWeekT")).to_have_text("Örnek bir hafta")
    p.evaluate("logs.push({t:Date.now(),mid:333,lo:300,hi:360,items:[]});homeWeek()")
    expect(p.locator("#hWeekT")).to_have_text("Son 7 günün")
    assert p.locator("#hWeekSvg .dt.last title").text_content().endswith("333")
    expect(p.locator(".honest")).to_contain_text("Bilimsel olarak doğrulanmış bir ölçüm değildir")
    assert p.locator(".hs-steps").count() == 0


def test_etkinlik_frekansi_belirlemez(site):
    p = site.open()
    p.fill("#txt", "dün akşam arkadaşımla konsere gittim")
    p.click("#go")
    expect(p.locator("#num")).to_have_text("265", timeout=8000)
    expect(p.locator("#actNote")).to_contain_text("müzik")
    p.fill("#txt", "konsere gittim ama çalınan şarkılar yüzünden çok mutsuz oldum")
    p.click("#go")
    expect(p.locator("#num")).to_have_text("75", timeout=8000)
    expect(p.locator("#actNote")).to_contain_text("frekansını duyguların belirler")


def test_gunluk_etkinlik_icgorusu(site):
    p = site.open("/gunluk")
    p.evaluate("""() => { const t = Date.now();
      [[340,['spor','mutluluk']],[320,['spor','kabul']],[230,['stres']],[210,['yorgunluk']]].forEach(([m,i],k)=>logs.push({t:t-k*864e5,mid:m,lo:m-20,hi:m+20,items:i}));
      drawLog(); }""")
    expect(p.locator("#actIns")).to_be_visible()
    expect(p.locator("#actList")).to_contain_text("spor")
    expect(p.locator("#actList .ai em")).to_have_text("+110")


def test_hatirlatma_karti_sitede_gorunmez(site):
    p = site.open("/gunluk")
    expect(p.locator("#remind")).to_be_hidden()


def test_telefonda_gunduz_duygu_listesi_okunur(phone):
    # Frekans 400'ü geçince hero açık renkli, güneşli bir gökyüzüne döner (.day); listedeki yazılar koyu olmalı
    phone.open("/")
    p = phone.measure("bugün çok mutluyum, arkadaşlarımla harika vakit geçirdim ve kendimi sevilmiş hissediyorum")
    p.wait_for_function("() => document.getElementById('olc').classList.contains('day')", timeout=5000)
    p.wait_for_timeout(400)
    renk = p.evaluate("getComputedStyle(document.querySelector('#cats2 .chip:not(.on)')).color")
    assert renk != "rgb(255, 255, 255)", "açık gökyüzünde kutucuk yazısı beyaz kalmamalı"

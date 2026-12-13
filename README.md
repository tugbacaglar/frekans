# Şu an frekansım kaç?

[![Testler](https://github.com/tugbacaglar/frekans/actions/workflows/test.yml/badge.svg)](https://github.com/tugbacaglar/frekans/actions/workflows/test.yml)
[![Canlı](https://img.shields.io/badge/canl%C4%B1-frekans--sandy.vercel.app-e8457f)](https://frekans-sandy.vercel.app)
![Bağımlılık yok](https://img.shields.io/badge/npm%20ba%C4%9F%C4%B1ml%C4%B1l%C4%B1%C4%9F%C4%B1-0-3d1033)

Duygularını kendi cümlelerinle yaz; **kendi eğittiğimiz Türkçe duygu modeli** ne hissettiğini ve ne kadar yoğun hissettiğini çıkarsın,
duygu durumunu Hawkins skalasından esinlenen bir indekse çevirsin, ortalama insanla kıyaslasın ve araştırmalara dayanan önerilerle yol göstersin.

**Canlı:** https://frekans-sandy.vercel.app

![Demo: cümle yazılır, Enter'a basılır, sonuç ve açıklaması gelir](docs/demo.gif)

## Öne çıkanlar

- **Yapay zekâ API'si yok.** Duygu analizi, TREMO veri setiyle eğitilmiş kendi modelimizle (karakter TF-IDF + lojistik regresyon) **tamamen tarayıcıda** çalışır. Yazılan metin sunucuya gitmez.
- **scikit-learn ile birebir aynı çıkarım.** Python'da eğitilen model JSON'a aktarıldı; JavaScript tahmin kodu sklearn çıktısıyla doğrulandı (en büyük olasılık farkı 0,00005).
- **Düşünce tuzağı dedektörü.** Bilişsel davranışçı terapideki (Beck, Burns) bilişsel çarpıtmaları yakalar (aşırı genelleme, felaketleştirme, geleceği okuma, zihin okuma, kendini etiketleme, kişiselleştirme, ya hep ya hiç, “-meli” cümleleri) ve kişiye nazik bir yeniden çerçeveleme sorusu sorar.
- **Duygu haritası.** Günlükteki ölçümler Russell'ın (1980) duygu çemberinde (değerlik × uyarılma) animasyonlu bir rota olarak çizilir; haftanın hangi gününün daha zor geçtiği gibi örüntüler cümleyle anlatılır.
- **Türkçe kural katmanı.** Modelin öğrenemediği olumsuzlama, karışık cümleler, yoğunluk sözcükleri, deyimler ve kriz ifadeleri için hibrit bir katman.
- **Üç katmanlı test.** Gerçek hatalardan derlenen 116 birim testi, 207 gündelik cümlelik yön taraması ve masaüstü ile telefonda gerçek kullanıcı akışlarını deneyen 28 tarayıcı testi (Playwright); hepsi her gönderimde GitHub Actions'ta çalışır.
- **Framework yok.** Saf HTML, CSS ve JavaScript; Vercel sunucusuz fonksiyonları ve Upstash Redis ile anonim topluluk ortalaması. Tamamen ücretsiz altyapı.
- **Hızlı ve erişilebilir.** Lighthouse (mobil): Performans 94 · Erişilebilirlik 100 · En iyi uygulamalar 96 · SEO 100. Yazı tipleri sitenin kendi sunucusundan gelir, model yalnızca gerektiğinde yüklenir, CLS ≈ 0.
- **Her bölümün kendi adresi var** (`/aura`, `/bilim`, `/yontem`...): bölüme özel başlık, açıklama ve canonical; site haritası ve Vercel yönlendirmeleriyle arama motorları bölümleri ayrı sayfa olarak görür.
- **Gizlilik öncelikli.** Günlük, mektuplar ve program cihazda kalır; KVKK aydınlatma metni, açık rıza onayı, IP adresi yerine özet.

## Ekran görüntüleri

| Sonuç ve skala | “Bu ne demek?” açıklaması |
|---|---|
| ![Sonuç ekranı](docs/screenshots/sonuc.png) | ![Seviye açıklaması](docs/screenshots/anlam.png) |
| **Düşünce tuzakları** | **Duygu haritası** |
| ![Düşünce tuzakları](docs/screenshots/tuzak.png) | ![Duygu haritası](docs/screenshots/harita.png) |
| **Günlük ve duygu takvimi** | **Aura paylaşım kartı** |
| ![Günlük](docs/screenshots/gunluk.png) | ![Aura](docs/screenshots/aura.png) |

<p align="center"><img src="docs/screenshots/mobil.png" width="280" alt="Telefonda düşük bir sonuç: fırtınalı iç hava durumu"></p>

## Mimari

```mermaid
flowchart LR
  subgraph Tarayıcı
    UI["index.html + css/style.css<br/>js/app.js, js/ui/*"]
    CORE["js/frekans-core.js<br/>model çıkarımı + kural katmanı<br/>skala ve puanlama"]
    LS[("localStorage<br/>günlük, mektuplar, program")]
    UI -->|metin| CORE -->|duygular, yoğunluk, indeks| UI
    UI <--> LS
  end
  MODEL["model/frekans_model.json<br/>TF-IDF sözlüğü + LR ağırlıkları"] -->|ilk odaklanmada yüklenir| CORE
  subgraph Vercel
    PULSE["api/pulse.js<br/>anonim topluluk ortalaması"]
    FB["api/feedback.js<br/>iletişim + yanlış sonuç bildirimi"]
  end
  UI -->|yalnızca sayı, onayla| PULSE
  UI -->|yalnızca açık rızayla| FB
  PULSE & FB --> REDIS[("Upstash Redis")]
  ADMIN["admin.html<br/>ADMIN_KEY ile"] --> FB
  NB["notebooks/*.ipynb<br/>Colab'de eğitim"] -->|dışa aktarım| MODEL
  TESTS["tests/ + GitHub Actions"] -->|aynı çekirdek ve model| CORE
```

### Bir cümlenin yolculuğu

1. **Bölme:** Cümle “ama, fakat, yine de” gibi zıtlık bağlaçlarından parçalara ayrılır.
2. **Kriz kontrolü:** Kendine zarar verme ifadeleri yakalanırsa analiz durur ve 112 mesajı gösterilir.
3. **Sözlük:** Türkçe kalıplar model sınıflarında olmayan durumları yakalar (özlem, stres, yorgunluk, grip, spor...). Eşleşmeler kelime başından olmalıdır (“umutluyum” ≠ “mutluyum”).
4. **Türkçe karakter katlama:** “uzgunum, cok mutluyum” gibi Türkçe karakter olmadan yazılan metinler için kural katmanı hem metni hem kalıpları ı→i, ğ→g, ü→u, ş→s, ö→o, ç→c biçimine indirir; kriz ifadeleri de böyle yakalanır.
5. **Olumsuzlama:** “-mıyor, -madım” ekleri ve 3 kelimeye kadar uzaktaki “değil/değildi” ilgili duyguyu tersine çevirir.
6. **Model:** Karakter n-gramları TF-IDF'e çevrilip lojistik regresyonla 6 duygu olasılığı hesaplanır. Sözlük zaten bir duygu bulduysa, metinde hiç duygu ipucu yoksa ya da cümle bir parçaysa model daha yüksek güven ister.
7. **Yoğunluk:** “çok, aşırı, biraz” gibi sözcükler ağırlığı değiştirir.
8. **Puanlama:** Her duygunun skaladaki aralığı yoğunlukla ağırlıklandırılıp ortalanır; sonuç 17 seviyeden birine düşer ve kişiye o seviyenin ne anlama geldiği anlatılır.

## Duygu modeli

TREMO veri seti (Toçoğlu & Alpkoçak, 2018): 23.540 Türkçe duygu anlatımı, 6 sınıf. Eğitim not defteri: [`notebooks/frekans_duygu_modeli.ipynb`](notebooks/frekans_duygu_modeli.ipynb).

| Model | Doğruluk | Makro F1 | Boyut |
|---|---|---|---|
| Kelime TF-IDF + Lojistik Regresyon | 0.861 | 0.864 | 1.3 MB |
| Karakter TF-IDF + Lojistik Regresyon | 0.876 | 0.879 | 2.8 MB |
| Karakter TF-IDF + Doğrusal SVM | 0.880 | 0.883 | 2.8 MB |
| BERTurk (ince ayar) | 0.921 | 0.920 | 442.5 MB |
| Sitedeki model v1 (30.000 karakter n-gram, LR) | 0.874 | 0.876 | ~640 KB sıkıştırılmış |
| **Sitedeki model v2** (v1 + nötr sınıfı) | **0.876** | **0.879** | **~710 KB sıkıştırılmış** |

Test kümesi: eğitimde hiç kullanılmayan 2.354 cümle. BERTurk daha doğru, ancak 440 MB'lık bir model tarayıcıda çalıştırılamaz ve sunucuda çalıştırmak hem maliyet hem de gizlilik demek.
Seçilen model BERTurk'ün doğruluğunun %95'ini korurken yaklaşık 200 kat küçük (2,2 MB; sıkıştırılmış ~710 KB) ve cümle başına ~0,1 ms'de çalışıyor.

### Model v2: “burada duygu yok” diyebilmek

TREMO'da nötr sınıfı yok; v1 bu yüzden “markete gittim ekmek aldım” gibi olay anlatımlarına bile bir duygu yakıştırıyordu
(“arkadaşımla birlikte yazdım bunu” → %96 mutluluk). [`notebooks/frekans_model_v2_notr.ipynb`](notebooks/frekans_model_v2_notr.ipynb)
TREMO'yu v1 ile birebir aynı şekilde böler (aynı test kümesi), [`data/notr_cumleler.txt`](data/notr_cumleler.txt) içindeki 414 nötr cümleyi 7. sınıf olarak ekler,
varsa sitedeki “Sonuç yanlış mı?” bildirimlerini de eğitime katar ve önceden belirlenmiş bir kurala göre karar verir
(TREMO doğruluğu en fazla 1 puan düşebilir, nötr cümlelerin en az %70'i tanınmalı).

| | TREMO doğruluk | TREMO makro F1 | Nötrü tanıma | Uydurma oranı* |
|---|---|---|---|---|
| v1 (6 sınıf) | 0.878 | 0.880 | 0.000 | 0.500 |
| **v2 (nötr dahil)** | **0.877** | **0.880** | **0.786** | **0.024** |

\* Görülmemiş nötr cümlelerin kaçında model %50'den yüksek güvenle bir duygu söylüyor (düşük olan iyi).
Duygu tanıma başarısı korunurken uydurma oranı %50'den %2,4'e indi. Dışa aktarılan son model (eğitim + doğrulama verisiyle): doğruluk 0.876, makro F1 0.879, nötr tanıma 0.81.
Kullanıcı bildirimleri biriktikçe aynı not defteri yeniden çalıştırılarak model güncellenir.

## Testler

```bash
npm test                                   # birim testleri + yön taraması
pip install playwright pytest && playwright install chromium
pytest tests/e2e -q                        # tarayıcı senaryoları
```

[`tests/polarity.txt`](tests/polarity.txt) 207 gündelik cümleyi beklenen yönüyle (olumlu, olumsuz, nötr, karışık, kriz) içerir; bir değişiklik herhangi birini yanlış tarafa düşürürse test kırılır.
[`tests/e2e/`](tests/e2e) siteyi gerçek bir tarayıcıda açar: ölçüm, kaydetme, paylaşım tercihi, onaysız veri gönderilmemesi, mektup, yedekleme, yönlendirme, tema ve telefon düzeni gibi akışları dener. `/api` uçları taklit edilir, gerçek veritabanına dokunulmaz.

`tests/api.test.js` API uçlarını (yetkilendirme, doğrulama, hız sınırı) sahte bir Redis'e karşı test eder.
[`tests/cases.json`](tests/cases.json), sitede gerçekten yaşanmış hatalardan derlenmiş zor cümleleri içerir. Her test, cümlede hangi duyguların bulunması ve bulunmaması gerektiğini, indeksin hangi aralıkta olması gerektiğini kontrol eder.

| Grup | Örnek | Neyi korur |
|---|---|---|
| Kelime içi eşleşme | eski **sevgilim**i özledim | “sev” → sevgi sanılmaması |
| Olumsuzlama | çok güzel bir gün **değildi** | uzak olumsuzlamanın yakalanması |
| Karışık cümleler | güzel bir gün değildi **ama** akşam mutlu oldum | iki duygunun birlikte bulunması |
| Aktiviteler | **arkadaşımla birlikte** yazdım ama çok üzgünüm | aktivitenin üzüntüyü ezmemesi |
| Deyimler | **içim içimi yiyor** | kalıpların tanınması |
| Duygusuz anlatım | markete gittim ekmek aldım | olmayan bir duygunun uydurulmaması |
| Kriz | … ama yaşamak istemiyorum | 112 mesajının hiçbir koşulda kaçmaması |

Testler tarayıcıdaki kodun ve modelin aynısını Node'un yerleşik `node:test` modülüyle çalıştırır; ek paket gerekmez.

## Proje yapısı

```
index.html                 Sayfa iskeleti ve içerik (14 bölüm, hash ile yönlendirme)
css/style.css              Stiller (açık/koyu tema, iç hava durumu temaları)
js/frekans-core.js         DOM'dan bağımsız çekirdek: model çıkarımı, kural katmanı, skala, puanlama
js/app.js                  Ölçüm ekranı: analiz, sonuç, açıklama, öneriler
js/ui/                     Özellik başına bir dosya:
  aura.js                    paylaşılabilir aura kartı (canvas)
  letters.js                 gelecekteki sana mektup
  weather.js                 sonuca göre gökyüzü teması
  sound.js                   ölçümün sese çevrilmesi (Web Audio)
  speech.js                  konuşarak yazma (Web Speech API)
  patterns.js, calendar.js   günlükteki eğilimler ve duygu takvimi
  program.js                 21 günlük program
  community.js               topluluk ortalaması
  feedback.js                iletişim ve “sonuç yanlış mı” bildirimi
  router.js, result-bar.js, motion.js
js/main.js                 Başlangıç
model/frekans_model.json   Duygu modeli
api/pulse.js, api/feedback.js, lib/redis.js   Vercel sunucusuz fonksiyonları
lib/stats.js               Yönetim paneli istatistikleri (saf fonksiyonlar, testli)
admin.html                 Yönetim sayfası: topluluk grafikleri, mesajlar, bildirimler
data/notr_cumleler.txt     Model v2 için nötr cümle seti
tests/                     Test seti ve çalıştırıcı
notebooks/                 Model eğitimi (Colab): v1 ve v2 (nötr sınıfı)
docs/                      Ekran görüntüleri, demo ve kurulum rehberi
```

## Yerelde çalıştırma

```bash
python3 -m http.server 8000   # ya da: npx serve .
# http://localhost:8000
```

Duygu analizi, günlük ve diğer tüm özellikler sunucusuz çalışır. Topluluk ortalaması ve iletişim formu için `vercel dev` ve Upstash bilgileri gerekir; kurulum adımları [`docs/DEPLOY.md`](docs/DEPLOY.md) içinde.

## Gizlilik

- Yazılan metin tarayıcıda analiz edilir; sunucuya gönderilmez ve saklanmaz. Günlük, mektuplar ve 21 günlük program cihazda (localStorage) durur.
- Topluluk için yalnızca sonuç sayısı, zaman, ülke kodu ve rastgele bir cihaz kimliği saklanır.
- “Sonuç yanlış mı?” bildirimi ve iletişim mesajları yalnızca açık rıza onay kutusuyla gönderilir ve yalnızca `ADMIN_KEY` ile görülebilir.
- IP adresi saklanmaz; hız sınırı için yalnızca SHA-256 özeti en fazla 1 saat tutulur.
- Güvenlik başlıkları: Content-Security-Policy (yalnızca kendi alan adı), HSTS, X-Frame-Options, COOP. Yönetim anahtarı adres çubuğunda değil `X-Admin-Key` başlığında taşınır ve zamanlamaya dayanıklı karşılaştırılır; API istek boyutu ve içerik türünü doğrular.
- Sitede KVKK m.10 uyarınca bir aydınlatma metni bulunur.

## Kaynak ve sorumluluk notu

Skala David R. Hawkins'in *Power vs. Force* (1995) kitabındaki bilinç haritasından esinlenir ve bilimsel olarak doğrulanmış bir ölçüm değildir; site bunu açıkça belirtir ve sayıyı fiziksel bir frekans olarak değil, duygu durumu indeksi olarak sunar.
Öneriler hakemli çalışmalara dayanır (sitedeki Kaynakça). Site tanı koymaz; kriz ifadelerinde 112'yi gösterir. TREMO veri seti yalnızca ticari olmayan kullanım içindir.

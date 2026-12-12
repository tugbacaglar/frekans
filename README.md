# Şu an frekansım kaç?

[![Testler](https://github.com/tugbacaglar/frekans/actions/workflows/test.yml/badge.svg)](https://github.com/tugbacaglar/frekans/actions/workflows/test.yml)

Duygularını yaz, kendi eğittiğimiz Türkçe duygu modeli ruh halini analiz etsin; Hawkins skalasında frekansını öğren, ortalama insanla ve Türkiye ile kıyasla, bilimsel önerilerle yükselt.

## Proje yapısı

```
index.html        Arayüz (HTML + CSS + JS, framework yok)
js/frekans-core.js  Skala, puanlama, model çıkarımı ve Türkçe kural katmanı (DOM bağımsız)
tests/            Zor cümle test seti ve Node test çalıştırıcısı
.github/workflows/test.yml  Her gönderimde testleri çalıştıran GitHub Actions
model/frekans_model.json  Tarayıcıda çalışan duygu modeli (TF-IDF + lojistik regresyon)
api/pulse.js      Anonim topluluk ortalaması (Upstash Redis)
api/feedback.js   İletişim mesajları ve "sonuç yanlış" bildirimleri
admin.html        Mesajları ve bildirimleri görmek için yönetim sayfası (ADMIN_KEY ile)
lib/redis.js      Redis istemcisi + hız sınırı
manifest.webmanifest, icon-*.png  Ana ekrana eklenebilir uygulama (PWA)
sitemap.xml, robots.txt, og.png   SEO ve paylaşım önizlemesi
vercel.json       Güvenlik başlıkları
env.example       Ortam değişkenleri örneği
```

Hiçbir npm paketi gerekmez. Duygu analizi tamamen tarayıcıda yapılır; yazılan metin hiçbir sunucuya gönderilmez.

## Duygu modeli

Sitedeki analiz, TREMO veri setiyle (Toçoğlu & Alpkoçak, 2018; 23.540 Türkçe duygu anlatımı, 6 sınıf) eğitilmiş kendi modelimizle yapılır.
Eğitim not defteri: `notebooks/frekans_duygu_modeli.ipynb`.

| Model | Doğruluk | Makro F1 | Boyut |
|---|---|---|---|
| Kelime TF-IDF + Lojistik Regresyon | 0.861 | 0.864 | 1.3 MB |
| Karakter TF-IDF + Lojistik Regresyon | 0.876 | 0.879 | 2.8 MB |
| Karakter TF-IDF + Doğrusal SVM | 0.880 | 0.883 | 2.8 MB |
| BERTurk (ince ayar) | 0.921 | 0.920 | 442.5 MB |

Test kümesi: eğitimde hiç kullanılmayan 2.354 cümle. Siteye, tarayıcıda çalışabilmesi için 30.000 karakter n-gramlık
karakter TF-IDF + lojistik regresyon modeli kondu (test doğruluğu 0.874, makro F1 0.876; sıkıştırılmış ~640 KB, cümle başına ~0,1 ms).
Tahmin kodu (`index.html` içinde `makeModel`) scikit-learn çıktısıyla birebir doğrulanmıştır (en büyük olasılık farkı 0,00005).

**Kural katmanı.** Test sırasında modelin olumsuzlamayı öğrenmediği görüldü ("mutlu değilim" → mutluluk), çünkü TREMO'da bu kalıp nadirdir.
Bu yüzden modelin üstüne Türkçe bir kural katmanı eklendi: olumsuzlama ("değil", "-mıyor", "-madım") olasılıkları düzeltir, "çok/biraz" gibi
kelimeler yoğunluğu ayarlar, model sınıflarında olmayan durumlar (özlem, stres, yorgunluk, grip, spor...) kalıplarla yakalanır.
Kendine zarar verme ifadeleri ayrıca tespit edilip yardım mesajı gösterilir.
Olumsuzluk 3 kelimeye kadar uzakta da yakalanır ("güzel bir gün **değildi**"). Zıtlık bağlaçlarıyla ("ama", "fakat", "yine de")
kurulan karışık cümleler parçalara ayrılıp her parça ayrı analiz edilir ve sonuçlar birleştirilir
("güzel bir gün değildi **ama** akşam mutlu oldum" → üzüntü + mutluluk). Parçalarda model daha temkinli eşiklerle çalışır.

TREMO yalnızca ticari olmayan kullanım içindir.

## Testler

```
npm test
```

`tests/cases.json` içinde, sitede gerçekten yaşanmış hatalardan derlenmiş zor cümleler bulunur:
kelime içi eşleşmeler ("sevgilim" ≠ sevgi, "umutluyum" ≠ mutluyum), uzak olumsuzlama ("güzel bir gün değildi"),
"ama" ile kurulan karışık cümleler, aktivitelerin duyguyu ezmemesi, deyimler, duygu içermeyen anlatımlar ve kriz ifadeleri.
Her test cümlenin hangi duyguları içermesi / içermemesi gerektiğini ve indeksin aralığını kontrol eder.
Testler tarayıcıdaki kodun aynısını (`js/frekans-core.js`) ve aynı model dosyasını kullanır; ek paket gerekmez.
Henüz çözülmemiş sınırlar `todo` olarak işaretlenir (ör. model nötr sınıfı bilmediği için bazı olay anlatımlarına mutluluk verebilir).

## Canlıya alma

### 1. GitHub
1. GitHub'da yeni bir repo aç (örneğin `frekans`).
2. Bu klasördeki dosyaları yükle (web arayüzünde "uploading an existing file" ile sürükle bırak) ya da:
   ```bash
   git init && git add . && git commit -m "ilk sürüm"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADIN/frekans.git
   git push -u origin main
   ```

### 2. Vercel
1. https://vercel.com → GitHub ile giriş yap → **Add New… → Project** → repoyu seç → **Import**.
2. **Framework Preset:** Other. Build ayarlarına dokunma.
3. **Deploy**. Bir dakika içinde `frekans-xxx.vercel.app` adresinde yayında.

### 3. Topluluk ortalaması (Türkiye'nin frekansı)
1. Vercel'de projeyi aç → **Storage** → **Upstash for Redis** (Marketplace) → ücretsiz planla oluştur → projeye bağla.
2. `KV_REST_API_URL` ve `KV_REST_API_TOKEN` değişkenleri otomatik eklenir (adları `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` olarak da gelebilir; ikisi de çalışır).
3. **Deployments** → son dağıtım → **Redeploy**.

Redis bağlanmadan da site çalışır; sadece bu bölüm "yakında açılacak" der. Ülke bilgisi Vercel'in `x-vercel-ip-country` başlığından gelir; Türkiye'den en az 3 kişi katılınca başlık "Türkiye şu an nasıl?" olur.

### 4. Yönetim sayfası
1. Vercel → proje → **Settings → Environment Variables** → `ADMIN_KEY` adında, kimsenin tahmin edemeyeceği uzun bir değer ekle → **Redeploy**.
2. `site-adresin/admin.html` sayfasında bu anahtarla gelen mesajları ve yanlış sonuç bildirimlerini görürsün.
3. Bildirimleri **CSV olarak kopyala** düğmesiyle alıp modelin bir sonraki sürümünü eğitirken kullanabilirsin.

### 5. (İsteğe bağlı) Alan adı
Vercel → proje → **Settings → Domains** → kendi alan adını ekle.

## Maliyet ve gizlilik

- Site tamamen ücretsiz çalışır: Vercel Hobby + Upstash ücretsiz plan. Yapay zekâ API'si kullanılmaz.
- Kullanıcının yazdığı metin tarayıcıda analiz edilir, hiçbir yere gönderilmez ve saklanmaz. Günlük, mektuplar ve 21 günlük program kullanıcının tarayıcısında (localStorage) durur.
- Topluluk için saklananlar: anonim cihaz kimliği, sonuç sayısı, zaman ve ülke kodu. Kişi başı saatte 20 kayıt sınırı vardır.
- "Sonuç yanlış mı?" bildirimi yalnızca kullanıcı onay kutusunu işaretleyip gönderirse kaydedilir: cümle, modelin tahmini ve kullanıcının seçtiği doğru duygu.
- İletişim formundaki mesajlar ve isteğe bağlı iletişim bilgisi yalnızca `ADMIN_KEY` ile görülebilir.
- IP adresi saklanmaz; hız sınırı için yalnızca SHA-256 özeti en fazla 1 saat tutulur.
- Sitede KVKK m.10 uyarınca bir aydınlatma metni (`#gizlilik`) bulunur; iletişim formu ve bildirimler açık rıza onay kutusuyla gönderilir.

## Kaynak ve sorumluluk notu

Skala David R. Hawkins'in *Power vs. Force* (1995) kitabındaki bilinç haritasına dayanır ve bilimsel olarak doğrulanmış bir ölçüm değildir; site bunu Yöntem bölümünde açıkça belirtir. Öneriler hakemli çalışmalara dayanır (sitedeki Kaynakça). Site tanı koymaz; kriz durumunda 112'yi gösterir.

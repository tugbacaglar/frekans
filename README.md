# Şu an frekansım kaç?

Duygularını yaz, yapay zekâ ruh halini analiz etsin; Hawkins skalasında frekansını öğren, ortalama insanla ve Türkiye ile kıyasla, bilimsel önerilerle yükselt.

## Proje yapısı

```
index.html        Sitenin tamamı (HTML + CSS + JS, framework yok)
api/analyze.js    Yapay zekâ analizi (Claude API, sunucu tarafı)
api/pulse.js      Anonim topluluk ortalaması (Upstash Redis)
lib/redis.js      Redis istemcisi + hız sınırı
manifest.webmanifest, icon-*.png  Ana ekrana eklenebilir uygulama (PWA)
sitemap.xml, robots.txt, og.png   SEO ve paylaşım önizlemesi
vercel.json       Güvenlik başlıkları
.env.example      Gerekli ortam değişkenleri
```

Hiçbir npm paketi gerekmez. API anahtarı sadece sunucuda durur, tarayıcıya hiç gitmez.

## Canlıya alma

### 1. Anthropic API anahtarı
1. https://console.anthropic.com adresinde hesap aç.
2. **Billing** bölümünden kredi yükle (başlangıç için 5 $ yeterli).
3. **API Keys** → **Create Key**. Anahtarı kopyala (`sk-ant-...`). Kimseyle paylaşma, GitHub'a koyma.

### 2. GitHub
1. GitHub'da yeni bir repo aç (örneğin `frekans`).
2. Bu klasördeki dosyaları yükle (web arayüzünde "uploading an existing file" ile sürükle bırak) ya da:
   ```bash
   git init && git add . && git commit -m "ilk sürüm"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADIN/frekans.git
   git push -u origin main
   ```

### 3. Vercel
1. https://vercel.com → GitHub ile giriş yap → **Add New… → Project** → repoyu seç → **Import**.
2. **Framework Preset:** Other. Build ayarlarına dokunma.
3. **Environment Variables** bölümüne ekle:
   - `ANTHROPIC_API_KEY` = 1. adımdaki anahtar
4. **Deploy**. Bir dakika içinde `frekans-xxx.vercel.app` adresinde yayında.

### 4. Topluluk ortalaması (Türkiye'nin frekansı)
1. Vercel'de projeyi aç → **Storage** → **Upstash for Redis** (Marketplace) → ücretsiz planla oluştur → projeye bağla.
2. `KV_REST_API_URL` ve `KV_REST_API_TOKEN` değişkenleri otomatik eklenir (adları `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` olarak da gelebilir; ikisi de çalışır).
3. **Deployments** → son dağıtım → **Redeploy**.

Redis bağlanmadan da site çalışır; sadece bu bölüm "yakında açılacak" der. Ülke bilgisi Vercel'in `x-vercel-ip-country` başlığından gelir; Türkiye'den en az 3 kişi katılınca başlık "Türkiye şu an nasıl?" olur.

### 5. (İsteğe bağlı) Alan adı
Vercel → proje → **Settings → Domains** → kendi alan adını ekle.

## Maliyet ve güvenlik

- Varsayılan model `claude-haiku-5-5` (hızlı ve ucuz). Daha iyi Türkçe yorumlar için `ANTHROPIC_MODEL=claude-sonnet-5-5` yapabilirsin; maliyeti daha yüksektir.
- Kötüye kullanıma karşı sınırlar: kişi başı saatte 15 analiz (`AI_HOURLY_LIMIT`), tüm site için günde 2000 analiz (`AI_DAILY_LIMIT`). Limitler Redis bağlıyken kalıcıdır.
- Kullanıcının yazdığı metin hiçbir yerde saklanmaz. Günlük, mektuplar ve 21 günlük program kullanıcının tarayıcısında (localStorage) durur.
- Topluluk için saklananlar: anonim cihaz kimliği, sonuç sayısı, zaman ve ülke kodu.
- Anthropic konsolunda **Limits** bölümünden aylık harcama limiti koymanı öneririm.

## Kaynak ve sorumluluk notu

Skala David R. Hawkins'in *Power vs. Force* (1995) kitabındaki bilinç haritasına dayanır ve bilimsel olarak doğrulanmış bir ölçüm değildir; site bunu Yöntem bölümünde açıkça belirtir. Öneriler hakemli çalışmalara dayanır (sitedeki Kaynakça). Site tanı koymaz; kriz durumunda 112'yi gösterir.

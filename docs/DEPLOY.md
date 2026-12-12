# Canlıya alma

## 1. GitHub
1. GitHub'da yeni bir repo aç (örneğin `frekans`).
2. Bu klasördeki dosyaları yükle (web arayüzünde "uploading an existing file" ile sürükle bırak) ya da:
   ```bash
   git init && git add . && git commit -m "ilk sürüm"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADIN/frekans.git
   git push -u origin main
   ```

## 2. Vercel
1. https://vercel.com → GitHub ile giriş yap → **Add New… → Project** → repoyu seç → **Import**.
2. **Framework Preset:** Other. Build ayarlarına dokunma.
3. **Deploy**. Bir dakika içinde `frekans-xxx.vercel.app` adresinde yayında.

## 3. Topluluk ortalaması (Türkiye'nin frekansı)
1. Vercel'de projeyi aç → **Storage** → **Upstash for Redis** (Marketplace) → ücretsiz planla oluştur → projeye bağla.
2. `KV_REST_API_URL` ve `KV_REST_API_TOKEN` değişkenleri otomatik eklenir (adları `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` olarak da gelebilir; ikisi de çalışır).
3. **Deployments** → son dağıtım → **Redeploy**.

Redis bağlanmadan da site çalışır; sadece bu bölüm "yakında açılacak" der. Ülke bilgisi Vercel'in `x-vercel-ip-country` başlığından gelir; Türkiye'den en az 3 kişi katılınca başlık "Türkiye şu an nasıl?" olur.

## 4. Yönetim sayfası
1. Vercel → proje → **Settings → Environment Variables** → `ADMIN_KEY` adında, kimsenin tahmin edemeyeceği uzun bir değer ekle → **Redeploy**.
2. `site-adresin/admin.html` sayfasında bu anahtarla gelen mesajları ve yanlış sonuç bildirimlerini görürsün.
3. Bildirimleri **CSV olarak kopyala** düğmesiyle alıp modelin bir sonraki sürümünü eğitirken kullanabilirsin.

## 5. (İsteğe bağlı) Alan adı
Vercel → proje → **Settings → Domains** → kendi alan adını ekle.

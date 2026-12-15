# frekans: App Store hazırlığı

Bu klasörde App Store'a göndermek için gereken her şey hazır. **Ödeme yapmadan önce yapılacak bir şey kalmadı.**

| Dosya | İçinde ne var |
|---|---|
| `metadata/tr/` | Ad, alt başlık, tanıtım metni, açıklama, anahtar kelimeler, sürüm notu, bağlantılar (karakter sınırlarına uygun) |
| `gizlilik-beyani.md` | App Store Connect "Uygulama Gizliliği" sorularının cevapları (koddan çıkarıldı) |
| `magaza-bilgileri.md` | Kategori, yaş derecelendirmesi cevapları, inceleme ekibine not |
| `ekranlar/` | App Store ekran görüntüleri, 1320×2868 (6.9"). Codemagic "App Store ekran görüntüleri" akışının zip'i `python3 scripts/cerceve.py <zip içindeki magaza klasörü> ekranlar` ile çerçevelenir |

## Ödeme yaptığın gün yapılacaklar (sırayla)

1. **Apple Developer Program'a kaydol.** iPhone'da App Store'dan "Apple Developer" uygulamasını indir → Hesap → Şimdi Kaydol.
   Uygulamadan kaydolunca ücret Türk lirasıyla çıkar (Ağustos 2026'da 1.029 TL). Bireysel hesapta yasal adın satıcı olarak görünür.
   Kart reddedilirse başka bir kart dene; sorun sürerse Apple Developer desteğine yaz.
2. **Kimlikleri oluştur** (developer.apple.com → Certificates, Identifiers & Profiles):
   - App Group: `group.com.tugbacaglar.frekans`
   - App ID: `com.tugbacaglar.frekans` → App Groups yeteneğini aç, yukarıdaki grubu seç
   - App ID: `com.tugbacaglar.frekans.widget` → App Groups yeteneğini aç, aynı grubu seç
3. **App Store Connect'te uygulamayı oluştur:** Uygulamalar → + → Yeni Uygulama → iOS, ad "frekans: duygu günlüğü",
   dil Türkçe, paket kimliği `com.tugbacaglar.frekans`, SKU `frekans-ios`.
4. **Codemagic'e API anahtarı ver:** App Store Connect → Kullanıcılar ve Erişim → Entegrasyonlar → App Store Connect API →
   yeni anahtar (rol: App Manager). İndirilen .p8 dosyasını, Issuer ID ve Key ID ile birlikte Codemagic → Personal Account →
   Integrations → Developer Portal'a ekle, adını `frekans-asc` koy. **Bu anahtarı kimseyle (Claude dahil) paylaşma.**
5. **Claude'a "Apple hesabı hazır" de.** Yayın akışını (`ios-app-store`) codemagic.yaml'a ekleyip ilk derlemeyi TestFlight'a gönderecek.
6. **TestFlight'ta kendi iPhone'unda dene.** Widget'ı ana ekrana ekle, bildirimi aç, kartı paylaş.
7. **Mağaza sayfasını doldur:** `metadata/tr` metinlerini, `ekranlar/` görsellerini, `gizlilik-beyani.md` ve `magaza-bilgileri.md`
   cevaplarını gir → İncelemeye Gönder. İnceleme genelde 1–3 gün sürer.

## Yayın akışı taslağı (Apple hesabı olunca eklenecek)

```yaml
  ios-app-store:
    name: App Store'a gönder (Apple hesabı gerekir)
    instance_type: mac_mini_m2
    integrations:
      app_store_connect: frekans-asc
    environment:
      node: 24
      xcode: latest
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.tugbacaglar.frekans
    scripts:
      - name: Web dosyaları
        working_directory: mobile
        script: npm ci && npm run sync
      - name: İmza profilleri
        script: xcode-project use-profiles --project mobile/ios/App/App.xcodeproj
      - name: Derle (.ipa)
        script: xcode-project build-ipa --project mobile/ios/App/App.xcodeproj --scheme App
    artifacts:
      - build/ios/ipa/*.ipa
    publishing:
      app_store_connect:
        auth: integration
        submit_to_testflight: true
```
Not: Widget ayrı bir paket kimliği (`.widget`) kullandığı için iki imza profili gerekir; hesap açılınca
Codemagic'in ikisini de getirdiği ilk derlemede doğrulanacak, gerekirse akış buna göre düzeltilecek.

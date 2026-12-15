# App Store Connect: diğer alanlar

- **Birincil kategori:** Yaşam Tarzı (Lifestyle)
- **İkincil kategori:** Sağlık ve Fitness (Health & Fitness)
  Neden Yaşam Tarzı birincil: uygulama tıbbi bir araç değil, öz-farkındalık günlüğü. Sağlık birincil olursa
  inceleme 1.4.1 (sağlık ölçümleri) maddesine göre daha sıkı yapılır.
- **Fiyat:** Ücretsiz. Uygulama içi satın alma yok.
- **Dil:** Türkçe. **Ülkeler:** Başlangıçta yalnızca Türkiye (istersen tüm ülkeler).
- **Telif hakkı:** 2026 frekans
- **Destek URL:** https://frekans-sandy.vercel.app/hakkinda
- **Gizlilik politikası URL:** https://frekans-sandy.vercel.app/gizlilik
- **Şifreleme (Export Compliance):** Yalnızca standart HTTPS kullanılıyor; Info.plist'te
  ITSAppUsesNonExemptEncryption = NO zaten ayarlı, ayrıca belge gerekmez.

## Yaş derecelendirmesi (Age Rating) cevapları
Hepsi **Hayır / Yok**, şunlar dışında:
- Tıbbi veya tedavi bilgisi (Medical/Treatment Information): **Seyrek/Hafif (Infrequent/Mild)**
  (nefes egzersizi, araştırmaya dayalı iyi oluş önerileri, kriz durumunda 112'ye yönlendirme)
- Kullanıcı tarafından üretilen içerik paylaşımı: **Hayır** (kullanıcılar birbirini görmez; topluluk yalnızca ortalama bir sayı)
- Web'e serbest erişim: **Hayır**

## İnceleme ekibine not (App Review Information → Notes)
```
frekans is a Turkish mood journal. No sign-in is needed.

How to test:
1. Type a few sentences in Turkish into the text box (for example: "bugün sınav yüzünden stresliydim ama akşam arkadaşlarımla konuşunca rahatladım") and tap "Analiz et".
2. The emotion model runs fully on device. The result shows the detected emotions and a symbolic "frequency" score.
3. "Aura" tab: the result becomes one of 15 mythological cards; "Kartı kaydet ya da paylaş" opens the iOS share sheet.
4. Home Screen widget: long-press the Home Screen, add the "frekans" widget (small, medium, large). It shows the latest card.
5. "Günlük" tab: save measurements, see the journal, and turn on the daily reminder notification.

Native features: WidgetKit Home Screen widget fed by an App Group, local daily reminder notifications, native share sheet, haptics, fully offline on-device emotion analysis.

The "frequency" scale is presented in the app as a symbolic, non-scientific self-reflection tool (not a medical measurement or diagnosis). The app recommends professional help and shows emergency number 112 when crisis language is detected.
```
(İnceleme ekibi genelde İngilizce not bekler; bu yüzden not İngilizce.)

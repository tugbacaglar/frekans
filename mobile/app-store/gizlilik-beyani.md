# App Store Connect: Uygulama Gizliliği (App Privacy) cevapları

Bu cevaplar koddan çıkarıldı (api/pulse.js, api/feedback.js, js/ui/community.js, js/ui/feedback.js).
Uygulamada değişiklik olursa burası da güncellenmeli: Apple beyanla uygulamanın gerçekte yaptığının örtüşmesini ister.

**Veri topluyor musunuz?** Evet (aşağıdaki üç durum dışında hiçbir şey sunucuya gitmez).

**Takip (tracking) var mı?** Hayır. Reklam yok, üçüncü taraf analitik/SDK yok, veri kimseyle paylaşılmaz.

**Kimliğe bağlı (linked to user) veri var mı?** Hayır. Üyelik yok; sunucudaki kayıtlar kişiyle eşleştirilemez.

| Durum | Ne gidiyor | Apple'daki veri türü | Amaç | Kimliğe bağlı | Takip |
|---|---|---|---|---|---|
| "Sonucumu topluluk ortalamasına ekle" açıkken ölçüm kaydedilince (varsayılan açık, kullanıcı kapatabilir) | Rastgele anonim cihaz kimliği, frekans sayısı (20–1000), ülke kodu (IP'den, ör. TR) | Identifiers → Device ID; Health & Fitness → Health; Location → Coarse Location | App Functionality (topluluk ortalaması, aynı kişinin iki kez sayılmaması) | Hayır | Hayır |
| İletişim formu gönderilince (isteğe bağlı) | Mesaj; istenirse ad ve iletişim bilgisi; ülke kodu | Contact Info → Name, Email Address; User Content → Customer Support; Location → Coarse Location | App Functionality (destek) | Hayır | Hayır |
| "Sonuç yanlış mı?" bildirimi gönderilince (kullanıcı onayıyla, isteğe bağlı) | Analiz edilen metin (en çok 500 karakter), modelin tahmini, kullanıcının seçtiği doğru duygu, ülke kodu | User Content → Other User Content; Location → Coarse Location | Other Purposes: duygu modelinin iyileştirilmesi | Hayır | Hayır |

**Telefonda kalan, hiçbir yere gitmeyenler (beyan gerekmez):** yazılan metinler ve analizleri, günlük kayıtları,
mektuplar, 21 gün ilerlemesi, hatırlatma saati, widget verisi (uygulama ile widget arasında, telefonun içinde).

Not: Apple'ın tanımına göre frekans sayısı kullanıcının kendi verdiği bir ruh hâli bilgisidir; temkinli olmak için
"Health" olarak beyan edilir. Ülke kodu kaydedildiği için "Coarse Location" olarak beyan edilir.

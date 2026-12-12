/* Başlangıç: ilk çizimler ve modelin önden yüklenmesi */
render();drawLog();drawLetters();drawDet();drawProg();drawHerkes();

sample=true;drawDet();loadPulse();setInterval(loadPulse,120000);
$("mode").textContent="Yazdığın metin, kendi eğittiğimiz Türkçe duygu modeliyle tarayıcında analiz edilir; sen göndermedikçe hiçbir yere gitmez. Sonra yoğunlukları ayarlayabilir, yanlış olanı × ile kaldırabilirsin.";
setTimeout(loadModel,2500);

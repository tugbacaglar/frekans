/* Başlangıç: ilk çizimler ve modelin önden yüklenmesi */
render();drawLog();drawLetters();drawDet();drawProg();drawHerkes();

sample=true;drawDet();loadPulse();setInterval(loadPulse,120000);
$("mode").textContent="Yazdığın metin, Türkçe duygu analizi modeliyle doğrudan tarayıcında analiz edilir; sen göndermedikçe hiçbir yere gitmez. Sonra yoğunlukları ayarlayabilir, yanlış olanı × ile kaldırabilirsin.";
// model (~2 MB) ilk açılışı yavaşlatmasın: yazı kutusuna dokunulunca ya da tarayıcı boştayken yüklenir
(window.requestIdleCallback||((f)=>setTimeout(f,1)))(()=>setTimeout(loadModel,4000),{timeout:8000});

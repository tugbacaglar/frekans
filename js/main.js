/* Başlangıç: ilk çizimler ve modelin önden yüklenmesi */
// Başlık altındaki değişen duygu kelimesi (hareket azaltma tercihi varsa sabit kalır; sekme gizliyken durur)
{const W=["yorgun mu","mutlu mu","kaygılı mı","huzurlu mu","heyecanlı mı","yalnız mı","umutlu mu","gergin mi"],el=document.getElementById("rw");
 if(el&&!matchMedia("(prefers-reduced-motion: reduce)").matches){let i=0;setInterval(()=>{if(document.hidden)return;
  el.classList.add("out");setTimeout(()=>{i=(i+1)%W.length;el.textContent=W[i];el.classList.remove("out");el.classList.add("in");void el.offsetWidth;el.classList.remove("in")},350)},2600)}}
render();drawLog();drawLetters();drawDet();drawProg();drawHerkes();

sample=true;drawDet();loadPulse();setInterval(loadPulse,120000);
$("mode").textContent="Yazdığın metin, Türkçe duygu analizi modeliyle doğrudan tarayıcında analiz edilir; sen göndermedikçe hiçbir yere gitmez. Sonra yoğunlukları ayarlayabilir, yanlış olanı × ile kaldırabilirsin.";
// model (~2 MB) ilk açılışı yavaşlatmasın: yazı kutusuna dokunulunca ya da tarayıcı boştayken yüklenir
(window.requestIdleCallback||((f)=>setTimeout(f,1)))(()=>setTimeout(loadModel,4000),{timeout:8000});

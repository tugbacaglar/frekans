/* Başlangıç: ilk çizimler ve modelin önden yüklenmesi */
// "Nasıl hissediyorsun?" yanındaki değişen duygu. Kutucuğun genişliği en uzun kelimeye sabitlenir (yazı oynamaz);
// hareket azaltma tercihi varsa kelime sabit kalır, sekme gizliyken döngü durur.
{const W=["yorgun","huzurlu","kaygılı","mutlu","heyecanlı","yalnız","umutlu","gergin"],els=[...document.querySelectorAll(".rw")];
 const fit=()=>els.forEach(el=>{if(!el.offsetParent)return;el.style.minWidth="";const m=document.createElement("span");m.style.cssText="position:absolute;visibility:hidden;white-space:nowrap";el.appendChild(m);
  let w=0;for(const x of W){m.textContent=x;w=Math.max(w,m.getBoundingClientRect().width)}m.remove();const cs=getComputedStyle(el);el.style.minWidth=(w+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight))+"px"});
 els.forEach(el=>{el.innerHTML="<i>"+W[0]+"</i>"});fit();addEventListener("resize",fit);document.fonts&&document.fonts.ready.then(fit);
 if(els.length&&!matchMedia("(prefers-reduced-motion: reduce)").matches){let i=0;setInterval(()=>{if(document.hidden)return;if(els.some(el=>el.offsetParent&&!el.style.minWidth))fit();
  els.forEach(el=>el.classList.add("out"));setTimeout(()=>{i=(i+1)%W.length;els.forEach(el=>{el.firstChild.textContent=W[i];el.classList.remove("out");el.classList.add("in");void el.offsetWidth;el.classList.remove("in")})},350)},2600)}}
render();drawLog();drawLetters();drawDet();drawProg();drawHerkes();

sample=true;drawDet();loadPulse();setInterval(loadPulse,120000);
$("mode").textContent="Yazdığın metin, Türkçe duygu analizi modeliyle doğrudan tarayıcında analiz edilir; sen göndermedikçe hiçbir yere gitmez. Sonra yoğunlukları ayarlayabilir, yanlış olanı × ile kaldırabilirsin.";
// model (~2 MB) ilk açılışı yavaşlatmasın: yazı kutusuna dokunulunca ya da tarayıcı boştayken yüklenir
(window.requestIdleCallback||((f)=>setTimeout(f,1)))(()=>setTimeout(loadModel,4000),{timeout:8000});

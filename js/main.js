/* Başlangıç: ilk çizimler ve modelin önden yüklenmesi */
// "Nasıl hissediyorsun?" yanındaki değişen duygu. Kutucuğun genişliği en uzun kelimeye sabitlenir (yazı oynamaz);
// hareket azaltma tercihi varsa kelime kaymadan yumuşakça değişir; sekme gizliyken döngü durur.
{const W=["yorgun","endişeli","keyifli","umutsuz","huzurlu","heyecanlı","yalnız","mutlu"],els=[...document.querySelectorAll(".rw")];
 const fit=()=>els.forEach(el=>{if(!el.offsetParent)return;el.style.minWidth="";const m=document.createElement("span");m.style.cssText="position:absolute;visibility:hidden;white-space:nowrap";el.appendChild(m);
  let w=0;for(const x of W){m.textContent=x;w=Math.max(w,m.getBoundingClientRect().width)}m.remove();const cs=getComputedStyle(el);el.style.minWidth=(w+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight))+"px"});
 els.forEach(el=>{el.innerHTML="<i>"+W[0]+"</i>"});fit();addEventListener("resize",fit);document.fonts&&document.fonts.ready.then(fit);
 if(els.length){let i=0;setInterval(()=>{if(document.hidden)return;if(els.some(el=>el.offsetParent&&!el.style.minWidth))fit();
  els.forEach(el=>el.classList.add("out"));setTimeout(()=>{i=(i+1)%W.length;els.forEach(el=>{el.firstChild.textContent=W[i];el.classList.remove("out");el.classList.add("in");void el.offsetWidth;el.classList.remove("in")})},350)},2000)}}
render();drawLog();drawLetters();drawDet();drawProg();drawHerkes();

sample=true;drawDet();loadPulse();setInterval(loadPulse,120000);
$("mode").textContent="Yazdığın metin, Türkçe duygu analizi modeliyle doğrudan tarayıcında analiz edilir; sen göndermedikçe hiçbir yere gitmez. Sonra yoğunlukları ayarlayabilir, yanlış olanı × ile kaldırabilirsin.";
// model (~2 MB) ilk açılışı yavaşlatmasın: yazı kutusuna dokunulunca ya da tarayıcı boştayken yüklenir
(window.requestIdleCallback||((f)=>setTimeout(f,1)))(()=>setTimeout(loadModel,4000),{timeout:8000});

// Gün doğumu sahnesi: ekrana girince güneş yükselir; "Frekansını ölç" yazı kutusuna götürür
{const r=document.getElementById("rise");if(r){if(matchMedia("(prefers-reduced-motion: reduce)").matches)r.classList.add("on");
 else new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){r.classList.add("on");o.disconnect()}},{threshold:.35}).observe(r);
 r.querySelector("[data-top]").addEventListener("click",e=>{e.preventDefault();const t=document.getElementById("txt");window.scrollTo({top:0,behavior:"smooth"});setTimeout(()=>t&&t.focus({preventScroll:true}),600)})}}

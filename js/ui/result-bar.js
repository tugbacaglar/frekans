/* Yapışık sonuç çubuğu */
let heroVis=true,footVis=false;
function rbUpdate(r){const bar=$("rbar");
 if(!r){bar.classList.remove("show");setTimeout(()=>{if(!cur)bar.hidden=true},450);return}
 bar.hidden=false;$("rbN").textContent=r.mid;$("rbL").textContent=lvOf(r.mid);{const k=[...picked.keys()],e=k.filter(n=>!isAct(n)),a=k.filter(isAct);$("rbS").textContent=(e.length?e:["şöyle böyle"]).join(" · ")+(a.length?" · bugün: "+a.join(", "):"")}$("saveBar").textContent="Kaydet";
 requestAnimationFrame(()=>bar.classList.toggle("show",!heroVis&&!footVis));}
// Çubuk, büyük sonuç ve "Ölçümümü kaydet" düğmesi ekranda tam görünmüyorsa çıkar
{const io=new IntersectionObserver(es=>{const e=es[0];heroVis=e.isIntersecting&&e.intersectionRatio>=.99&&!$("olc").classList.contains("vh");$("rbar").classList.toggle("show",!heroVis&&!footVis&&!!cur)},{threshold:[0,.99,1],rootMargin:"-64px 0px 0px 0px"});
 io.observe($("cta"));
 // sayfanın sonuna gelindiğinde çubuk alt bilgiyi örtmesin diye çekilir
 new IntersectionObserver(es=>{footVis=es[0].isIntersecting;$("rbar").classList.toggle("show",!heroVis&&!footVis&&!!cur)}).observe(document.querySelector("footer"));}
// çubuk açıkken sayfanın altına boşluk bırak (alt bilgiyi örtmesin)
new MutationObserver(()=>document.body.classList.toggle("rbon",$("rbar").classList.contains("show"))).observe($("rbar"),{attributes:true,attributeFilter:["class"]});

/* Yapışık sonuç çubuğu */
let heroVis=true;
function rbUpdate(r){const bar=$("rbar");
 if(!r){bar.classList.remove("show");setTimeout(()=>{if(!cur)bar.hidden=true},450);return}
 bar.hidden=false;$("rbN").textContent=r.mid;$("rbL").textContent=lvOf(r.mid);$("rbS").textContent=[...picked.keys()].join(" · ");$("saveBar").textContent="Kaydet";
 requestAnimationFrame(()=>bar.classList.toggle("show",!heroVis));}
// Çubuk, büyük sonuç ve "Ölçümümü kaydet" düğmesi ekranda tam görünmüyorsa çıkar
{const io=new IntersectionObserver(es=>{const e=es[0];heroVis=e.isIntersecting&&e.intersectionRatio>=.99&&!$("olc").classList.contains("vh");$("rbar").classList.toggle("show",!heroVis&&!!cur)},{threshold:[0,.99,1],rootMargin:"-64px 0px 0px 0px"});
 io.observe($("cta"));}
// çubuk açıkken sayfanın altına boşluk bırak (alt bilgiyi örtmesin)
new MutationObserver(()=>document.body.classList.toggle("rbon",$("rbar").classList.contains("show"))).observe($("rbar"),{attributes:true,attributeFilter:["class"]});

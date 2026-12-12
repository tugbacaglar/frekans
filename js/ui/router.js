/* Sayfa yönlendirme (#hash) */
const VIEWS=new Set([...document.querySelectorAll("[data-view]")].map(x=>x.dataset.view));
let curView=null;
function route(){
 const id=location.hash.slice(1);
 let v=VIEWS.has(id)?id:/^r\d+$/.test(id)?"kaynak":"olc";
 if(v!==curView){document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("vh",x.dataset.view!==v));curView=v;window.scrollTo(0,0)}
 document.querySelectorAll("nav .scroll a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+v));
 if(v==="kaynak"){$("kaynakD").open=true;const t=/^r\d+$/.test(id)&&document.getElementById(id);if(t)requestAnimationFrame(()=>t.scrollIntoView({block:"center"}))}
 if(v==="gunluk"&&typeof drawChart==="function")requestAnimationFrame(drawChart);
 document.querySelector("nav").classList.remove("open");$("mnu").setAttribute("aria-expanded","false");
}
$("mnu").addEventListener("click",()=>{const n=document.querySelector("nav"),o=n.classList.toggle("open");$("mnu").setAttribute("aria-expanded",String(o))});
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#r"],a[href="#kaynak"]');if(a)$("kaynakD").open=true});
window.addEventListener("hashchange",route);route();
$("thm").addEventListener("click",()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches,n=dark?"light":"dark";r.dataset.theme=n;try{localStorage.setItem("frekans-theme",n)}catch(e){}drawChart()});

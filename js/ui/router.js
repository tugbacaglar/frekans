/* Sayfa yönlendirme: her bölümün kendi adresi var (/aura, /bilim...). Arama motorları bölümleri ayrı sayfa olarak görür.
   Eski #bölüm bağlantıları da çalışmaya devam eder. */
const SLUG={"olc": "", "aura": "aura", "kiyas": "kiyasla", "herkes": "herkes", "yukselt": "oneriler", "bilim": "bilim", "gunluk": "gunluk", "mektup": "mektup", "program": "21-gun", "nefes": "nefes", "yontem": "yontem", "kaynak": "kaynakca", "hakkinda": "hakkinda", "gizlilik": "gizlilik", "kosullar": "kosullar", "cerezler": "cerezler"},VIEW_OF=Object.fromEntries(Object.entries(SLUG).map(([v,s])=>[s,v]));
const META={olc:["Şu an frekansım kaç? Frekans testi ve Hawkins skalası",null],
 aura:["Aura kartın · frekans.","Ölçümünden üretilen, paylaşılabilir bir iç dünya manzarası."],
 kiyas:["Ortalama insanla kıyasla · frekans.","Frekansını ortalama insanla ve Hawkins skalasındaki seviyelerle karşılaştır."],
 herkes:["Topluluğun frekansı · frekans.","Ziyaretçilerin ve Türkiye'nin anonim ortalama frekansı."],
 yukselt:["Kanıta dayalı öneriler · frekans.","Ruh halini iyileştirmek için araştırmalarla desteklenen alışkanlıklar."],
 bilim:["Nöroplastisite ve duygular · frekans.","Duyguların beyindeki karşılığı, nöroplastisite ve genişlet-inşa et teorisi."],
 gunluk:["Duygu günlüğün · frekans.","Ölçümlerini kaydet, duygu takviminde gelişimini izle."],
 mektup:["Gelecekteki sana mektup · frekans.","Zor bir günde açılacak, kendine yazdığın şefkatli bir mektup."],
 program:["21 günlük program · frekans.","Her gün tek küçük adım: araştırmalara dayanan 21 günlük program."],
 nefes:["Nefes egzersizi · frekans.","1,5 dakikalık sakin nefes: 5 saniye al, 5 saniye ver. Araştırmalarla desteklenen rezonans nefesi."],
 yontem:["Yöntem ve seviyeler rehberi · frekans.","Frekans indeksinin nasıl hesaplandığı ve 17 seviyenin anlamı."],
 kaynak:["Kaynakça · frekans.","Sitedeki bilgilerin dayandığı hakemli çalışmalar."],
 hakkinda:["Hakkında ve iletişim · frekans.","Proje hakkında bilgi ve iletişim formu."],
 gizlilik:["Gizlilik ve KVKK aydınlatma metni · frekans.","Hangi verilerin işlendiği, nerede saklandığı ve haklarınız."],
 kosullar:["Kullanım koşulları · frekans.","Sitenin kullanım koşulları, sonuçların anlamı ve sorumluluğun sınırı."],
 cerezler:["Çerez politikası · frekans.","Bu site çerez kullanmaz; tarayıcıda tutulan bilgiler ve nasıl silineceği."]};
const DESC0=document.querySelector('meta[name="description"]').content;
const go=v=>{const u="/"+(SLUG[v]??"");if(location.pathname!==u||location.hash)history.pushState(null,"",u);route()};
const VIEWS=new Set([...document.querySelectorAll("[data-view]")].map(x=>x.dataset.view));
let curView=null;
function route(){
 const h=location.hash.slice(1),id=h||VIEW_OF[location.pathname.replace(/^\/|\/$/g,"")]||"";
 let v=VIEWS.has(id)?id:/^r\d+$/.test(id)?"kaynak":"olc";
 if(v!==curView){document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("vh",x.dataset.view!==v));curView=v;window.scrollTo(0,0)}
 document.querySelectorAll("nav .scroll a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="/"+SLUG[v]));
 const [t,d]=META[v]||META.olc,url="https://frekans-sandy.vercel.app/"+SLUG[v];document.title=t;
 document.querySelector('meta[name="description"]').content=d||DESC0;document.querySelector('link[rel="canonical"]').href=url;document.querySelector('meta[property="og:url"]').content=url;
 if(v==="kaynak"){$("kaynakD").open=true;const t=/^r\d+$/.test(id)&&document.getElementById(id);if(t)requestAnimationFrame(()=>t.scrollIntoView({block:"center"}))}
 if(v==="gunluk"&&typeof drawChart==="function")requestAnimationFrame(()=>{drawChart();if(typeof drawEmap==="function")drawEmap()});
 document.querySelector("nav").classList.remove("open");$("mnu").setAttribute("aria-expanded","false");
 document.querySelectorAll("nav .dd").forEach(d=>d.classList.toggle("on",!!d.querySelector(".ddm a.on")));ddClose();const fa=document.activeElement;if(fa&&fa.closest&&fa.closest("nav .ddm"))fa.blur();
}
/* Menü grupları: üzerine gelince ya da ok düğmesiyle açılır; Esc, dışarı tıklama ve sayfa geçişi kapatır */
function ddClose(x){document.querySelectorAll("nav .dd.open").forEach(d=>{if(d!==x){d.classList.remove("open");d.querySelector(".ddb").setAttribute("aria-expanded","false")}})}
document.querySelectorAll("nav .ddb").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();const d=b.parentElement,o=!d.classList.contains("open");ddClose(d);d.classList.toggle("open",o);b.setAttribute("aria-expanded",String(o));if(o)d.querySelector(".ddm a").focus()}));
document.addEventListener("click",e=>{if(!e.target.closest("nav .dd"))ddClose()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const d=document.querySelector("nav .dd.open");if(d){ddClose();d.querySelector(".ddb").focus()}}});
$("mnu").addEventListener("click",()=>{const n=document.querySelector("nav"),o=n.classList.toggle("open");$("mnu").setAttribute("aria-expanded",String(o))});
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#r"],a[href="/kaynakca"]');if(a)$("kaynakD").open=true});
window.addEventListener("hashchange",route);window.addEventListener("popstate",route);
// site içi bölüm bağlantıları sayfayı yenilemeden açılır
document.addEventListener("click",e=>{const a=e.target.closest("a[href^='/']");if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target)return;const p=a.getAttribute("href").replace(/^\/|\/$/g,"");if(!(p in VIEW_OF))return;e.preventDefault();go(VIEW_OF[p])});
// eski #bölüm adreslerini yeni adrese çevir
{const h=location.hash.slice(1);if(h in SLUG)history.replaceState(null,"","/"+SLUG[h])}
route();
$("thm").addEventListener("click",()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches,n=dark?"light":"dark";r.dataset.theme=n;try{localStorage.setItem("frekans-theme",n)}catch(e){}drawChart()});

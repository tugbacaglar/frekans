/* Kaydırma animasyonları */
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
let shownNum=null;
function countTo(el,to,ms){if(calm||!isFinite(to)){el.textContent=to;return}const from=isFinite(+el.dataset.v)?+el.dataset.v:0,t0=performance.now();el.dataset.v=to;(function f(n){const k=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f)})(t0)}
if(!calm){
 document.documentElement.classList.add("js");
 const sel=["section h2",".lead",".facts>div",".sgrid>div",".spiral",".quote",".chart",".calw",".det",".mgrid .m",".today",".days",".cv",".alist>div",".orb",".howto>div",".hgrid>div",".mk>div","#kaynakD",".ladder","#hours",".row",".pick",".honest>div",".week",".hcards>a",".hfacts>div",".split>div",".faq"];
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);const c=e.target.querySelector("[data-count]");if(c)countTo(c,+c.dataset.count,1400)}}),{rootMargin:"0px 0px -8% 0px"});
 document.querySelectorAll(sel.join(",")).forEach(el=>{if(el.closest(".hero"))return;el.classList.add("rv");const sib=[...el.parentElement.children].filter(x=>x.matches(sel.join(",")));const i=sib.indexOf(el);if(i>0&&i<8)el.style.setProperty("--d",(i*.08)+"s");io.observe(el)});
 ["ladder","hours"].forEach(id=>{const el=$(id);el.classList.remove("rv");io.observe(el)});
}

{const MB=[["BERTurk (ince ayar)",.920,"442 MB"],["Karakter TF-IDF + SVM",.883,"2,8 MB"],["Karakter TF-IDF + LR",.876,"1,9 MB",1],["Kelime TF-IDF + LR",.864,"1,3 MB"]];
 $("mbars").innerHTML=MB.map(([n,f,s,on])=>`<div class="mb${on?" on":""}"><span>${n}${on?" · sitede":""}</span><i style="width:${((f-.8)/.2*100).toFixed(0)}%"></i><em>${f.toFixed(3)}</em></div>`).join("")+'<p class="hint" style="margin:4px 0 0">Çubuklar 0,80–1,00 arası makro F1 gösterir.</p>';}

/* "Neden bu sonuç?" (kelime ışıkları) ve düşünce tuzakları.
   Açıklama yöntemi: her kelime tek tek çıkarılıp metin yeniden ölçülür (ablation). Böylece hem modelin hem
   Türkçe kural katmanının (olumsuzlama, "ama", yoğunluk) etkisi birlikte görünür. */
function freqOf(text){
 if(!analyzer)return null;const r=analyzer(text);if(r.crisis)return null;
 const list=r.items.filter(i=>!i.auto).map(i=>{const e=find(i.n);return e?{a:e.a,b:e.b,w:i.w}:null}).filter(Boolean);
 const sc=list.length?score(list):null;return sc?sc.mid:null}
function explainText(text){
 const parts=String(text).split(/(\s+)/),base=freqOf(text);if(base==null)return null;
 let n=0;const words=parts.map((p,i)=>{if(!/[\p{L}\p{N}]/u.test(p)||++n>40)return{t:p};
  const without=parts.filter((_,j)=>j!==i).join("").trim(),f=freqOf(without);
  return{t:p,f,d:f==null?null:base-f}});
 return{base,words}}
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function whyUI(text){
 const box=$("why");const ex=text?explainText(text):null;
 if(!ex||!ex.words.some(w=>w.d!=null&&Math.abs(w.d)>=5||w.f==null&&w.d===undefined)){box.hidden=true;return}
 const html=ex.words.map((w,i)=>{
  if(!("f" in w))return esc2(w.t);
  let cls="",a=0,tip;
  if(w.f==null){cls=ex.base<AVG?"dn key":"up key";a=.9;tip=`“${w.t}” bu sonucun anahtar kelimesi: o olmadan bir duygu bulunamazdı.`}
  else if(Math.abs(w.d)>=5){cls=w.d>0?"up":"dn";a=Math.min(1,.25+Math.abs(w.d)/220);tip=`“${w.t}” sonucu ${Math.abs(w.d)} puan ${w.d>0?"yükseltti":"düşürdü"}: bu kelime olmasaydı ${w.f} çıkardı.`}
  else return esc2(w.t);
  return`<button type="button" class="wd ${cls}" style="--a:${a.toFixed(2)}" data-tip="${esc2(tip)}">${esc2(w.t)}</button>`}).join("");
 box.hidden=false;box.dataset.mid=ex.base;
 box.innerHTML=`<h3>Neden ${ex.base}?</h3><p class="wtxt">${html}</p><p class="wleg"><span class="lg dn"></span>düşürdü <span class="lg up"></span>yükseltti <span class="whint">· bir kelimeye dokun</span></p><p class="wdet" id="wdet" aria-live="polite"></p><small>Her kelime tek tek çıkarılıp metin yeniden ölçüldü; renk, o kelimenin sonuca etkisini gösterir.</small>`;
}
document.addEventListener("click",e=>{const b=e.target.closest(".wd");if(!b)return;document.querySelectorAll(".wd.on").forEach(x=>x.classList.remove("on"));b.classList.add("on");$("wdet").textContent=b.dataset.tip});
function trapsUI(text,mid){
 const box=$("traps"),tr=text?detectTraps(text,mid!=null&&mid<AVG):[];
 if(!tr.length){box.hidden=true;return}
 box.hidden=false;
 box.innerHTML=tr.map(t=>`<div class="trap"><p class="tk">Düşünce tuzağı fark edildi</p><h3>${esc2(t.name)}</h3><p class="tq">“${esc2(t.quote)}”</p><p>${esc2(t.explain)}</p><p class="ta">${esc2(t.ask)}</p></div>`).join("")+`<small>Bilişsel davranışçı terapide tanımlanan düşünce kalıplarına (Beck, Burns) dayanır; bir tanı değildir, yalnızca düşünceni başka bir açıdan görmen için bir sorudur.</small>`;
}
function insightUI(text,r){whyUI(text);trapsUI(text,r?r.mid:null);if(!$("why").hidden&&r&&+$("why").dataset.mid!==r.mid)$("why").hidden=true}

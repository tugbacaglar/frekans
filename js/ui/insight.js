/* Düşünce tuzakları: sonucun altında, bilişsel davranışçı terapideki düşünce kalıplarına dayanan nazik sorular. */
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function trapsUI(text,mid){
 const box=$("traps"),tr=text?detectTraps(text,mid!=null&&mid<AVG):[];
 if(!tr.length){box.hidden=true;return}
 box.hidden=false;
 box.innerHTML=tr.map(t=>`<div class="trap"><p class="tk">Düşünce tuzağı fark edildi</p><h3>${esc2(t.name)}</h3><p class="tq">“${esc2(t.quote)}”</p><p>${esc2(t.explain)}</p><p class="ta">${esc2(t.ask)}</p></div>`).join("")+`<small>Bilişsel davranışçı terapide tanımlanan düşünce kalıplarına (Beck, Burns) dayanır; bir tanı değildir, yalnızca düşünceni başka bir açıdan görmen için bir sorudur.</small>`;
}
function insightUI(text,r){trapsUI(text,r?r.mid:null);$("traps").dataset.mid=r?r.mid:""}

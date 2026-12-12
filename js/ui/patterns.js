/* Örüntü dedektifi: günlükteki eğilimler */
const DAYS=["pazar","pazartesi","salı","çarşamba","perşembe","cuma","cumartesi"];
const part=h=>h<5?"gece":h<12?"sabah":h<18?"öğleden sonra":"akşam";
let demo=false;
function demoLogs(){const R=rng(7),out=[],now=Date.now();for(let d=27;d>=0;d--){const t=now-d*864e5-Math.floor(R()*10)*36e5,day=new Date(t).getDay(),items=[];let v=210;
 if(R()<.45){items.push("spor");v+=55}if(R()<.3){items.push("uykusuzluk");v-=70}if(R()<.35){items.push("arkadaşlarla vakit");v+=40}if(R()<.4){items.push("stres");v-=45}if(day===1){v-=35;items.push("yorgunluk")}if(R()<.25){items.push("doğa yürüyüşü");v+=60}
 v+=Math.round((R()-.5)*40)+Math.round((27-d)*1.5);out.push({t,mid:v,lo:v-20,hi:v+20,items})}return out}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
function patterns(L){
 const res=[],all=L.map(x=>+x.mid),N=L.length;
 const names=[...new Set(L.flatMap(x=>x.items||[]))];
 const eff=names.map(n=>{const w=L.filter(x=>(x.items||[]).includes(n)).map(x=>+x.mid),wo=L.filter(x=>!(x.items||[]).includes(n)).map(x=>+x.mid);return w.length>=2&&wo.length>=2?{n,d:Math.round(mean(w)-mean(wo)),c:w.length}:null}).filter(Boolean).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
 eff.filter(e=>Math.abs(e.d)>=15).slice(0,4).forEach(e=>res.push({v:(e.d>0?"+":"−")+Math.abs(e.d),up:e.d>0,t:`“${e.n}” olan ${e.c} ölçümünün ortalaması, olmayanlardan ${Math.abs(e.d)} puan ${e.d>0?"yüksek":"düşük"}.`}));
 const byD={};L.forEach(x=>{const d=new Date(x.t).getDay();(byD[d]=byD[d]||[]).push(+x.mid)});
 const dd=Object.entries(byD).filter(([,a])=>a.length>=2).map(([d,a])=>({d:+d,m:mean(a)})).sort((a,b)=>b.m-a.m);
 if(dd.length>=3){const b=dd[0],w=dd[dd.length-1];res.push({v:DAYS[b.d],up:true,t:`En yüksek günün ${DAYS[b.d]} (ort. ${Math.round(b.m)}); en düşük günün ${DAYS[w.d]} (ort. ${Math.round(w.m)}).`})}
 const byP={};L.forEach(x=>{const p=part(new Date(x.t).getHours());(byP[p]=byP[p]||[]).push(+x.mid)});
 const pp=Object.entries(byP).filter(([,a])=>a.length>=2).map(([p,a])=>({p,m:mean(a)})).sort((a,b)=>b.m-a.m);
 if(pp.length>=2)res.push({v:pp[0].p,up:true,t:`Günün en iyi zamanı ${pp[0].p} (ort. ${Math.round(pp[0].m)}), en zor zamanı ${pp[pp.length-1].p} (ort. ${Math.round(pp[pp.length-1].m)}).`});
 if(N>=6){const h=Math.floor(N/2),a=mean(all.slice(0,h)),b=mean(all.slice(h)),d=Math.round(b-a);if(Math.abs(d)>=5)res.push({v:(d>0?"+":"−")+Math.abs(d),up:d>0,t:`Son ${N-h} ölçümünün ortalaması ilk ${h} ölçümüne göre ${Math.abs(d)} puan ${d>0?"yukarıda. Tekrar ettiğin alışkanlıklar iz bırakıyor.":"aşağıda. Önerilere bir göz atmanın tam zamanı."}`})}
 return res;
}
function drawDet(){
 const L=(demo?demoLogs():[...logs]).sort((a,b)=>a.t-b.t),need=5;
 $("demoBtn").textContent=demo?"Kendi verilerime dön":"Örnek verilerle göster";
 if(L.length<need){$("detSub").textContent="Kayıtların arttıkça seni neyin yükseltip neyin düşürdüğünü bulur.";$("detBody").innerHTML=`<p class="hint" style="margin-top:14px">İlk içgörüler için ${need} ölçüm gerekiyor: ${L.length}/${need} tamam.</p><div class="prog"><i style="width:${L.length/need*100}%"></i></div>`;return}
 const P=patterns(L);
 $("detSub").textContent=`${L.length} ölçüm incelendi. Bunlar ilişki, kesin neden değil; ama tekrar eden bir örüntü üzerine düşünmeye değer.`;
 $("detBody").innerHTML=(demo?'<span class="demo">örnek veri · kaydedilmedi</span>':"")+(P.length?`<div class="ins">${P.map(x=>`<div><b class="${x.up?"up":"dn"}">${esc(x.v)}</b><span>${esc(x.t)}</span></div>`).join("")}</div>`:'<p class="hint" style="margin-top:14px">Henüz belirgin bir örüntü yok. Farklı günlerde ve farklı durumlarda ölçüm yaptıkça netleşecek.</p>')+(false?`<div class="acts" style="margin-top:16px"><button class="go" id="aiDet">Yapay zekâya yorumlat</button></div><div class="aiw" id="aiOut" hidden></div>`:"");
 const b=$("aiDet");if(b)b.addEventListener("click",async()=>{
  b.disabled=true;b.textContent="Yorumlanıyor…";
  try{const r=await callAI({kind:"patterns",lines:P.map(x=>x.t)});
   const o=$("aiOut");if(o){o.hidden=false;o.textContent=r.text}
  }catch(e){const o=$("aiOut");if(o){o.hidden=false;o.textContent="Yorum şu an alınamadı."}}
  b.disabled=false;b.textContent="Yeniden yorumlat";
 });
}
$("demoBtn").addEventListener("click",()=>{demo=!demo;drawDet()});

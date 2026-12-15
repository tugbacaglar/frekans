/* Topluluk ortalaması (api/pulse) */
let PS=null;
// rastgele cihaz kimliği yalnızca topluluk paylaşımıyla ilk kayıtta oluşturulur (açılışta değil)
const anonId=()=>{try{let v=localStorage.getItem("frekans-anon");if(!v){v=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());localStorage.setItem("frekans-anon",v)}return v}catch(e){return "x"+Math.random()}};
function drawHerkes(){
 if(!PS){$("hNum").textContent="–";$("hSub").textContent="Topluluk verisi yükleniyor…";$("hVs").innerHTML="";$("hours").innerHTML="<i></i>".repeat(24);return}
 if(PS.disabled){$("hNum").textContent="–";$("hSub").textContent="Topluluk ortalaması yakında açılacak.";$("hVs").innerHTML="";$("hours").innerHTML="<i></i>".repeat(24);return}
 const tr=PS.tr&&PS.tr.n24>=3,S=tr?PS.tr:PS.all;
 $("herkesH").textContent=tr?"Türkiye şu an nasıl?":"Şu an herkes nasıl?";
 if(S.n24<3){$("hNum").textContent="–";$("hSub").textContent="Ortalama, yeterli ölçüm geldiğinde burada görünecek. Ölçümünü kaydederek sen de katılabilirsin.";}
 else{$("hNum").textContent=S.avg24;$("hSub").textContent=`${tr?"Türkiye'nin ":"Topluluğun "}son 24 saatteki ortalaması · ${lvOf(S.avg24)}`;}
 const vs=[];if(cur)vs.push(`<div><b>${cur.mid}</b><span>senin şu anki frekansın</span></div>`);vs.push(`<div><b>${AVG}</b><span>Hawkins'in ortalaması</span></div>`);if(S.n24>=3)vs.push(`<div><b>${+S.avg24}</b><span>${tr?"Türkiye":"topluluk"}, son 24 saat</span></div>`);
 $("hVs").innerHTML=vs.join("");
 const hn=new Date().getHours(),off=Math.round(-new Date().getTimezoneOffset()/60);
 const hrs=[...Array(24)].map((_,i)=>S.hours[((i-off)%24+24)%24]||{m:0,n:0});
 $("hours").innerHTML=hrs.map((x,i)=>`<i class="${i===hn?"on":""}" style="height:${x.n?Math.max(4,(+x.m)/700*100):2}%" title="${String(i).padStart(2,"0")}:00 · ${x.n?(+x.m):"veri yok"}"></i>`).join("");
}
async function loadPulse(){try{const r=await fetch(API_BASE+"/api/pulse",{cache:"no-store"});if(r.ok){PS=await r.json();drawHerkes()}}catch(e){}}
const setSave=t=>{$("cta").classList.add("done");$("ctaT").innerHTML='Kaydedildi · <a href="/gunluk">Günlüğünde gör</a>';["saveBtn","saveTop","saveHer"].forEach(id=>{const b=$(id);if(b)b.textContent=t});$("saveBar").textContent=/eklendi$/.test(t)?"Kaydedildi ✓":"Kaydedildi · topluluk ✗"};
async function pushPulse(c){
 if(!$("shareCk").checked)return;
 const msg=t=>{$("hSub").textContent=t};
 try{const r=await fetch(API_BASE+"/api/pulse",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:anonId(),mid:c.mid})});
  if(r.ok){PS=await r.json();drawHerkes();setSave("Kaydedildi ✓ · topluluğa eklendi")}
  else{let j={};try{j=await r.json()}catch(x){}setSave("Kaydedildi ✓ · topluluğa eklenemedi ("+r.status+")");console.warn("pulse",r.status,j)}
 }catch(e){setSave("Kaydedildi ✓ · topluluğa bağlanılamadı");console.warn(e)}
}
try{const v=localStorage.getItem("frekans-share");if(v==="0")$("shareCk").checked=false}catch(e){}
$("shareCk").addEventListener("change",()=>{try{localStorage.setItem("frekans-share",$("shareCk").checked?"1":"0")}catch(e){}});

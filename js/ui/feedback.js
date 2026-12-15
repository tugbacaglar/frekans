/* İletişim formu ve "sonuç yanlış mı" bildirimi (api/feedback) */
$("fbf").addEventListener("submit",async e=>{
 e.preventDefault();const m=$("fbm").value.trim();if(m.length<3){$("fbr").textContent="Lütfen mesajınızı yazın.";return}if(!$("fbok").checked){$("fbr").textContent="Göndermek için aydınlatma metnine onay vermeniz gerekir.";return}
 $("fbs").disabled=true;$("fbr").textContent="Gönderiliyor…";
 try{const r=await fetch(API_BASE+"/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"message",message:m,name:$("fbn").value,contact:$("fbc").value})});
  if(r.ok){$("fbf").reset();$("fbr").textContent="Mesajınız iletildi. Teşekkür ederiz."}else $("fbr").textContent=r.status===429?"Çok sayıda mesaj gönderildi. Lütfen daha sonra tekrar deneyin.":"Mesajınız şu anda gönderilemedi. Lütfen daha sonra tekrar deneyin."}
 catch(x){$("fbr").textContent="Bağlantı kurulamadı. Lütfen daha sonra tekrar deneyin."}
 $("fbs").disabled=false;
});
let lastText="",repChoice=null;
const REP_OPTS=["mutluluk","üzüntü","korku","öfke","tiksinme","şaşırma","nötr","diğer"];
$("repOpts").innerHTML=REP_OPTS.map(o=>`<button type="button" data-o="${o}">${o}</button>`).join("");
const repReady=()=>{$("repSend").disabled=!(repChoice&&$("repOk").checked)};
$("repOpts").addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(!b)return;repChoice=b.dataset.o;[...$("repOpts").children].forEach(x=>x.classList.toggle("on",x===b));repReady()});
$("repOk").addEventListener("change",repReady);
$("repOpen").addEventListener("click",()=>{$("repBox").hidden=false;$("repOpen").hidden=true;$("repMsg").textContent=""});
$("repCancel").addEventListener("click",()=>{$("repBox").hidden=true;$("repOpen").hidden=false});
$("repSend").addEventListener("click",async()=>{
 $("repSend").disabled=true;$("repMsg").textContent="Gönderiliyor…";
 try{const r=await fetch(API_BASE+"/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"report",text:lastText,predicted:[...picked.keys()],correct:repChoice})});
  if(r.ok){$("repMsg").textContent="Teşekkürler! Bu, modelin bir sonraki sürümünü eğitmek için kullanılacak.";$("repOk").checked=false;setTimeout(()=>{$("repBox").hidden=true;$("rep").hidden=true},2500)}
  else{$("repMsg").textContent="Şu an gönderilemedi.";repReady()}}
 catch(x){$("repMsg").textContent="Bağlantı kurulamadı.";repReady()}
});

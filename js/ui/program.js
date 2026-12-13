/* 21 günlük program */
const TASKS=[["Duygularını adlandır","Bugün hissettiğin üç duyguyu tek tek adlandır ve Ölç sayfasındaki kutuya yaz.",3,"/","Ölç sayfasına git →"],["Telefonsuz 10 dakika","Telefonunu evde bırakıp 10 dakika dışarıda yürü.",8],["Üç minnet","Bugün minnet duyduğun üç şeyi yaz; ne kadar küçük olursa o kadar iyi.",9],["1,5 dakika nefes","Nefes bölümündeki sakin nefes egzersizini baştan sona yap: 5 saniye al, 5 saniye ver.",14],["Bir mesaj at","Uzun zamandır konuşmadığın birine “aklıma geldin” yaz.",12],["Ekransız akşam","Yatmadan 30 dakika önce ekranları bırak.",11],["İlk hafta","Günlüğündeki grafiğe bak ve fark ettiğin bir şeyi not et.",2],["20 dakika hareket","Tempolu yürüyüş, dans, bisiklet; nabzını biraz yükselt.",7],["İçten teşekkür","Birine neden teşekkür ettiğini söyleyerek teşekkür et.",9],["Düşünceyi tart","Seni yoran bir düşünceyi yaz, yanına daha dengeli bir versiyonunu ekle.",3],["Yeşil 30 dakika","Bir park, sahil ya da ağaçlık bir yerde 30 dakika geçir.",8],["Mektup yaz","Gelecekteki sana bir mektup yaz ve mühürle.",5],["Sosyal medya sınırı","Bugün sosyal medyaya toplam 30 dakika sınır koy.",7],["İkinci hafta","Örüntü dedektifine bak; seni en çok ne yükseltiyor?",2],["10 dakika farkındalık","10 dakika sadece nefesini ve bedenini izle.",4],["Küçük bir iyilik","Karşılık beklemeden birine küçük bir iyilik yap.",5],["Dikkatle dinle","Sevdiğin bir şarkıyı başka hiçbir şey yapmadan dinle.",5],["Uyku ritmi","Bu gece ve yarın aynı saatte yat, aynı saatte kalk.",11],["Yüz yüze","Bir arkadaşınla ekransız, yüz yüze vakit geçir.",12],["Ne değişti?","Bu üç haftada sende değişen bir şeyi yaz.",2],["İlk gün ve bugün","Bugün ölç, kaydet ve ilk gününle karşılaştır.",2]];
const KP="frekans-21-v1";
let prog=(()=>{try{return JSON.parse(localStorage.getItem(KP))||null}catch(e){return null}})();
const sprog=()=>{try{localStorage.setItem(KP,JSON.stringify(prog))}catch(e){}};
const dayIdx=()=>{if(!prog)return-1;const s=new Date(prog.start);s.setHours(0,0,0,0);const n=new Date();n.setHours(0,0,0,0);return Math.round((n-s)/864e5)};
let viewDay=null;
function drawProg(){
 const di=dayIdx(),T=$("today");
 if(!prog){
  T.innerHTML=`<small>Hazır olduğunda</small><h3>21 gün, günde tek adım</h3><p>Her gün burada yeni bir görev açılır. Bir günü kaçırırsan sorun değil; kaldığın yerden devam edersin. Sonunda ilk hafta ile son haftanı yan yana görürsün.</p><button class="go" id="pStart">Programı bugün başlat</button>`;
  $("days").innerHTML=TASKS.map((x,i)=>`<button class="lock" disabled aria-label="Gün ${i+1}">${i+1}</button>`).join("");$("pstat").innerHTML="";$("pend").textContent="";
  $("pStart").addEventListener("click",()=>{prog={start:Date.now(),done:[]};sprog();viewDay=null;drawProg()});return;
 }
 const cap=Math.min(20,Math.max(0,di)),v=viewDay==null?cap:viewDay,[tt,td,src,lnk,lnkT]=TASKS[v],done=prog.done.includes(v);
 T.innerHTML=`<small>Gün ${v+1} / 21${v===cap&&di<21?" · bugün":""}</small><h3>${esc(tt)}</h3><p>${esc(td)} <a href="#r${src}" style="color:inherit">[${src}]</a>${lnk?` <a href="${lnk}" style="color:var(--pink);font-weight:700;white-space:nowrap">${lnkT}</a>`:""}</p><button class="${done?"ghost":"go"}" id="pDone">${done?"Tamamlandı ✓ (geri al)":"Bugünkü görevi tamamladım"}</button>`;
 $("days").innerHTML=TASKS.map((x,i)=>`<button class="${prog.done.includes(i)?"done":""}${i===cap?" now":""}${i>cap?" lock":""}" ${i>cap?"disabled":""} data-day="${i}" aria-label="Gün ${i+1}: ${esc(x[0])}">${i+1}</button>`).join("");
 let streak=0;for(let i=cap;i>=0;i--){if(prog.done.includes(i))streak++;else if(i!==cap)break}
 $("pstat").innerHTML=`<div><b>${prog.done.length}/21</b><span>tamamlanan gün</span></div><div><b>${streak}</b><span>günlük seri</span></div>`;
 const s0=prog.start,w1=logs.filter(x=>x.t>=s0&&x.t<s0+7*864e5).map(x=>+x.mid),w3=logs.filter(x=>x.t>=s0+14*864e5).map(x=>+x.mid);
 $("pend").textContent=w1.length&&w3.length?`İlk hafta ortalaman ${Math.round(mean(w1))}, son hafta ortalaman ${Math.round(mean(w3))}.`:di>=20?"Program tamamlandı. İlk ve son haftanı karşılaştırmak için Günlük'e ölçüm kaydetmeyi unutma.":"Her gün bir ölçüm kaydedersen program sonunda ilk ve son haftanı karşılaştırırız.";
 $("pDone").addEventListener("click",()=>{prog.done=done?prog.done.filter(x=>x!==v):[...prog.done,v];sprog();drawProg()});
}
$("days").addEventListener("click",e=>{const b=e.target.closest("[data-day]");if(b&&!b.disabled){viewDay=+b.dataset.day;drawProg()}});

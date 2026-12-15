/* Ölçüm ekranı: duygu listesi, analiz, skala, sonuç ve öneriler */
const REC=[
 {id:"nefes",t:"1,5 dakika sakin nefes",add:"nefes egzersizi",why:"Dakikada 6 nefeslik yavaş ve eşit ritim, kalp ritmini düzenleyip sakinleştirir; yavaş nefesin olumsuz duyguları azalttığı birçok çalışmada gösterildi.",src:14,for:["kaygı","stres","korku","öfke"]},
 {id:"doga",t:"Doğada 90 dakika yürüyüş",add:"doğa yürüyüşü",why:"Doğada yürüyenlerde olumsuz düşüncelere takılma ve bununla ilişkili beyin bölgesinin aktivitesi azaldı; şehirde yürüyenlerde azalmadı.",src:8,for:["üzüntü","özlem","kalp kırıklığı","umutsuzluk","stres"]},
 {id:"spor",t:"Haftada birkaç kez hareket",add:"spor",why:"1000'den fazla denemeyi kapsayan bir şemsiye derleme, fiziksel aktivitenin depresyon, kaygı ve stres belirtilerinde orta düzeyde iyileşme sağladığını gösterdi.",src:7,for:["yorgunluk","üzüntü","kaygı","stres","öfke"]},
 {id:"min",t:"Minnettarlık listesi",add:"minnettarlık",why:"Minnet duyduğu şeyleri düzenli yazanların iyi oluşu, yüklerini yazanlara göre arttı; en tutarlı etki olumlu duyguda görüldü.",src:9,for:["umutsuzluk","hayal kırıklığı","kıskançlık","üzüntü"]},
 {id:"bag",t:"Birini ara, birlikte vakit geçir",add:"arkadaşlarla vakit",why:"148 çalışmanın meta-analizinde güçlü sosyal ilişkiler, hayatta kalma şansında sigara gibi bilinen risk faktörleriyle kıyaslanabilir bir etki gösterdi.",src:12,for:["yalnızlık","özlem","kalp kırıklığı","kırgınlık"]},
 {id:"uyku",t:"Bu gece erken ve düzenli uyu",add:"dinlenmiş",why:"Uyku, özellikle REM evresi, günün duygusal deneyimlerini işler ve ertesi gün duygusal tepkiselliği dengeler.",src:11,for:["yorgunluk","uykusuzluk","öfke","kaygı","grip","hastalık"]},
 {id:"yaz",t:"Hissettiğini kâğıda dök",add:"duyguyu yazmak",why:"Duyguyu kelimeye dökmek amigdalanın tepkisini azaltıp prefrontal düzenleme bölgelerini çalıştırıyor.",src:3,for:["öfke","korku","kaygı","kırgınlık","utanç","suçluluk"]},
 {id:"iyilik",t:"Bugün küçük bir iyilik yap",why:"",src:15,for:["üzüntü","yalnızlık","umutsuzluk","hayal kırıklığı","kıskançlık","öfke"]},
 {id:"muzik",t:"Sevdiğin bir şarkıyı dinle",why:"",src:16,for:["stres","kaygı","üzüntü","öfke","yorgunluk"]},
 {id:"sefkat",t:"Kendine bir arkadaş gibi davran",why:"",src:17,for:["utanç","suçluluk","değersizlik","hayal kırıklığı","üzüntü"]},
 {id:"gelecek",t:"En iyi hâlini hayal et",why:"",src:18,for:["umutsuzluk","kaygı","hayal kırıklığı","şöyle böyle"]},
 {id:"ekran",t:"Sosyal medyaya mola ver",why:"",src:19,for:["yalnızlık","kıskançlık","kaygı","üzüntü","değersizlik"]},
 {id:"gevse",t:"Kaslarını sırayla gevşet",why:"",src:20,for:["stres","kaygı","uykusuzluk","öfke","baş ağrısı"]},
 {id:"keyif",t:"Keyif aldığın bir şey planla",why:"",src:21,for:["üzüntü","umutsuzluk","yorgunluk","şöyle böyle","yalnızlık"]},
 {id:"saril",t:"Sevdiğin birine sarıl",why:"",src:22,for:["yalnızlık","üzüntü","stres","özlem","kalp kırıklığı"]},
 {id:"med",t:"8 hafta farkındalık pratiği",add:"meditasyon",why:"8 haftalık programdan sonra hafıza ve duygu düzenlemeyle ilgili bölgelerde gri madde yoğunluğu arttı.",src:4,for:["stres","kaygı","umutsuzluk"]}
];
const W=["çok az","az","orta","yoğun","çok yoğun"];
const K="frekans-v2",KL="frekans-log-v1",$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const low=s=>String(s).trim().toLocaleLowerCase("tr");
const clone=()=>DEF.map(g=>({c:g.c,items:g.items.map(([n,a,b])=>({n,a,b}))}));
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let data=load(K,null)||clone();
DEF.forEach((g,gi)=>{let tg=data.find(x=>x.c===g.c);if(!tg){tg={c:g.c,items:[]};data.push(tg)}g.items.forEach(([n,a,b])=>{if(!data.some(x=>x.items.some(i=>i.n===n)))tg.items.push({n,a,b})})});
let logs=load(KL,[]);
let picked=new Map(),delMode=false,sample=null,busy=false,order=null,cur=null;
const save=()=>store(K,data);
const all=()=>data.flatMap(g=>g.items);
const find=n=>all().find(i=>i.n===n);
const MAX=800,pct=v=>Math.min(100,Math.max(0,v/MAX*100));
const LVT={
"Utanç":["Şu an kendini küçük, yetersiz ya da “yanlış” hissediyor olabilirsin. Utanç, yaptığın bir şeyden çok kim olduğuna dair bir yargı gibi hissettirir; bu yüzden en ağır duygulardan biridir.","Bu hâlde insan saklanmak, görünmez olmak ister; yüz ısınır, göz teması zorlaşır, zihin kendini eleştiren cümleler kurar. Utanç en çok yalnızlıkta büyür, paylaşıldığında gücü azalır.","Güvendiğin biri yanında olsaydı sana ne söylerdi, onu kendine yaz ve bir kez sesli oku. Bu his uzun süredir seninleyse bir uzmanla konuşmak gerçekten iyi gelir."],
"Suçluluk":["Bir şeyi yanlış yaptığını ya da birini incittiğini düşünüyor olabilirsin. Suçluluk acı verir ama değerlerinin hâlâ yerinde olduğunu da gösterir.","Zihin aynı sahneyi tekrar tekrar oynatır; uyumak ve odaklanmak zorlaşabilir. Kısa süreli suçluluk insanı onarmaya iter, uzadığında ise kendini cezalandırmaya dönüşür.","Onarılabilecek tek bir adım var mı, bak: bir özür, bir mesaj ya da sadece “bundan ders aldım” demek. Sonra aynı affı kendine de tanı."],
"İlgisizlik":["Şu an hiçbir şey pek önemli gelmiyor; bir boşluk ya da donukluk hissi baskın olabilir. Bu hâl çoğu zaman uzun süre zorlanmanın, yorgunluğun ya da umutsuzluğun ardından gelir.","Motivasyon ve enerji düşer, keyif veren şeyler bile tat vermez. Beyin, harcadığı enerjiyi kısarak kendini korumaya çalışıyor gibidir; bu yüzden büyük adımlar imkânsız görünür.","Büyük kararlar değil, çok küçük bir hareket: ayağa kalk, pencereyi aç ya da sevdiğin bir şarkıyı aç. Bu his iki haftadan uzun sürüyorsa bir uzmana danışmanı öneririz."],
"Keder":["Şu an kayıp, hayal kırıklığı ya da yorgunluk ağır basıyor gibi. Keder, değer verdiğin bir şeyin eksikliğini hissettiğinde ortaya çıkar.","Bu durumda dikkat daralır, enerji düşer ve geleceği olduğundan daha karanlık görmek kolaylaşır. Bu senin bir kusurun değil; beynin seni korumaya çalışıyor. Duygular kalıcı değildir, saatler içinde bile değişebilir.","Tek bir küçük şey yap: bir bardak su iç, birine yaz ya da beş dakika dışarı çık. Küçük adımlar, ağır günlerde en gerçekçi olanlardır."],
"Korku":["Şu an kaygı, endişe ya da bir şeylerin kötü gideceği hissi ön planda. Korku, önemsediğin bir şeyin tehlikede olduğunu düşündüğünde ortaya çıkar.","Beden alarm moduna geçer: nefes sığlaşır, kaslar gerilir, zihin olası kötü senaryoları tarar. Bu tepki kısa vadede koruyucudur, ama uzadığında yorar ve dikkati daraltır.","Dört saniye nefes al, altı saniyede ver; bunu birkaç kez tekrarla. Uzun nefes vermek sinir sistemine “güvendesin” mesajı verir. Nefes sayfasında birlikte yapabiliriz."],
"İstek":["Şu an bir şeye güçlü bir şekilde ihtiyaç duyuyor ya da bir şeyi elde etmek istiyorsun; içinde bir huzursuzluk, bir eksiklik hissi var. İstek harekete geçirir, ama tatmin olmadıkça rahat bırakmaz.","Ödül sistemi etkindir: zihin istenen şeye kilitlenir, diğer her şey arka plana düşer. Bu yüzden kısa vadeli dürtüler uzun vadeli hedeflerin önüne geçebilir.","Bu isteğin altındaki asıl ihtiyacı adlandır: yakınlık mı, güven mi, dinlenme mi? İhtiyacı bilmek, onu daha sağlıklı yollarla karşılamayı kolaylaştırır."],
"Öfke":["Şu an bir haksızlığa uğradığını, engellendiğini ya da sınırlarının aşıldığını hissediyor olabilirsin. Öfke, bir şeyin değişmesi gerektiğini söyleyen güçlü bir sinyaldir.","Kalp hızlanır, kaslar gerilir, enerji yükselir; düşünceler hızlanır ama esneklik azalır. Bu yüzden öfkeliyken verilen kararlar sonradan farklı görünebilir.","Tepki vermeden önce biraz zaman kazan: kısa bir yürüyüş, birkaç derin nefes ya da yazıp göndermemek. Öfken haklıysa, sakinleştiğinde de haklı olacak; o zaman çok daha etkili konuşursun."],
"Gurur":["Şu an kendinle ilgili güçlü bir değer hissi var; bir başarı, bir duruş ya da bir kimlik önemli geliyor. Bu his başkalarının onayına ve kıyaslamaya bağlı olduğunda kırılgan olabilir.","Bu enerji motive eder, ama eleştiri ya da kıyas karşısında savunmaya geçmeyi de kolaylaştırır. Koşullara bağlı bir değer duygusu, koşullar değiştikçe dalgalanır.","Başarını takdir et ve kendine sor: bunu kimse görmese de değerli bulur muydum? İçten gelen bu değer, Cesaret seviyesine geçişin anahtarıdır."],
"Cesaret":["Şu an zorluklarla yüzleşmeye, sorumluluk almaya hazır hissediyorsun. Hawkins'in modelinde 200, kişinin olaylara yalnızca tepki vermekten çıkıp onları şekillendirmeye başladığı eşik olarak görülür.","Kaygı hâlâ olabilir, ama seni durdurmuyor; yeni şeyler denemeye ve hata yapmayı göze almaya açıksın. Öğrenmenin ve değişimin başladığı yer burası.","Bir süredir ertelediğin küçük bir şeyi bugün başlat. Cesaret, tekrarlandıkça güçlenen bir kas gibidir."],
"Tarafsızlık":["Şu an dengeli, sakin ve görece rahat bir yerdesin; olaylar seni kolay kolay savurmuyor. “Olursa olur, olmazsa da idare ederim” esnekliği bu seviyenin özelliğidir.","Stres düşük olduğunda zihin daha net düşünür ve farklı seçenekleri tartmak kolaylaşır. Bu, iyi kararlar vermek için elverişli bir an.","Bu sakinliği bir şeye yatırmak için iyi bir zaman: bir plan yap, yeni bir şey öğren ya da birine yardım et."],
"İsteklilik":["Şu an hevesli, açık ve harekete geçmeye hazır hissediyorsun. Yeni şeylere “evet” demek, işini iyi yapmak istemek bu seviyenin işaretleridir.","Olumlu duygular dikkat alanını genişletir: daha çok fırsat görür, daha yaratıcı düşünürsün. Bu enerji, yeni bir alışkanlık kazanmak için en verimli zamanlardan biri.","Bu enerjiyi 21 günlük programdaki bir adıma ya da uzun süredir yapmak istediğin bir şeye aktar."],
"Kabul":["Şu an hayatı olduğu gibi görebiliyor, kontrol edemediğin şeylerle barışık durabiliyorsun. Kabul vazgeçmek değildir; neyin değiştirilebileceğini netçe görmektir.","Direnç azaldığında zihin gereksiz yükten kurtulur; duygu düzenleme araştırmaları kabullenmenin stresi azalttığını gösteriyor. Kendine ve başkalarına karşı daha anlayışlı olursun.","Seni zorlayan bir durumu düşün ve kendine sor: bunun hangi kısmı benim elimde? Yalnızca o kısma odaklan."],
"Akıl":["Şu an net, meraklı ve anlamaya odaklı bir zihin hâlindesin. Olaylara duygulardan çok mantıkla ve merakla yaklaşıyorsun.","Plan yapma ve problem çözmeyle ilgili beyin bölgelerinin en rahat çalıştığı durumlardan biri bu; öğrenmek ve karmaşık işleri çözmek kolaylaşır.","Zor bir problemi ya da öğrenmek istediğin bir konuyu bu ana sakla. Bilim sayfasında bu hâlin beyindeki karşılığını okuyabilirsin."],
"Sevgi":["Şu an bağ kurma, şefkat ve minnet ön planda. Bu seviyedeki sevgi yalnızca romantik değildir; insanlara ve hayata karşı genel bir sıcaklıktır.","Bu tür olumlu duygular dikkat alanını genişletir: daha çok fırsat fark eder, insanlara daha kolay yaklaşırsın. Fredrickson'a göre bu anlar zamanla kalıcı kaynaklara dönüşür.","Bu hissi kime borçlu olduğunu düşün ve ona söyle. Ya da zor bir gün için kendine bir mektup bırak."],
"Neşe":["Şu an içten gelen bir sevinç ve hafiflik var; küçük şeyler bile keyif veriyor. Neşe, paylaşıldıkça çoğalan bir duygudur.","Bedende hafiflik ve enerji olur; olumlu duygular stresin bedendeki etkilerinden toparlanmayı hızlandırır. Bu anlar psikolojik dayanıklılığı besler.","Bu anı fark et ve birkaç saniye tadını çıkar; olumlu anları bilinçli olarak yaşamak etkilerini uzatır. Zor bir gün için kendine bir mektup da bırakabilirsin."],
"Huzur":["Şu an derin bir sakinlik ve iç dinginlik içindesin; bir şeylere yetişme ya da bir şeyi değiştirme telaşı yok. Bu hâl meditasyonla ya da doğada geçirilen zamanla sık ilişkilendirilir.","Sinir sistemi dinlenme moduna geçer: nefes yavaşlar, kalp ritmi düzenlenir, kaslar gevşer. Bu hâl bedenin toparlanması için de elverişlidir.","Bu hissi neyin getirdiğini not et: bir yer, bir insan, bir alışkanlık. Zor bir günde aynı yola geri dönebilirsin."],
"Aydınlanma":["Bu, skalanın en üstü: kendinden büyük bir şeyle bütünlük, derin bir anlam ve hayranlık duygusu. Gündelik hayatta nadir yaşanır ve genelde kısa sürer.","Hayranlık duygusu üzerine yapılan araştırmalar, bu tür anların kişinin kendine odaklanmasını azalttığını ve insanları daha cömert, daha bağlı hissettirdiğini gösteriyor.","Bu anı yaşadığın yeri ve hissi kısaca yaz. Böyle anlar, zor günlerde tutunabileceğin değerli birer çapa olur."]};
const lvRange=name=>{const i=LV.findIndex(l=>l[1]===name);return LV[i][0]+(LV[i+1]?"–"+(LV[i+1][0]-1):"+")};
function meanUI(r){const m=$("mean");if(!r){m.hidden=true;return}const name=lvOf(r.mid),[d,z,n]=LVT[name];
 m.hidden=false;m.innerHTML=`<h3>Bu ne demek? <span>${r.mid} · ${esc(name)}</span></h3><p>${esc(d)}</p><p><b>Zihninde ve bedeninde:</b> ${esc(z)}</p><p><b>Şimdi:</b> ${esc(n)}</p><small>Bu sayı fiziksel bir frekans değil; yazdığın duyguların yoğunluğuna göre hesaplanan bir indeks ve yalnızca şu anı anlatır. <a href="/yontem" data-goto="rehber">Tüm seviyeleri gör →</a></small>`}
function guideUI(){const me=cur?lvOf(cur.mid):null;$("rehberL").innerHTML=[...LV].reverse().map(([v,name])=>{const[d,z,n]=LVT[name];return`<details class="gl${name===me?" me":""}"${name===me?" open":""}><summary><em>${lvRange(name)}</em><b>${esc(name)}${name===me?" · şu an sen":""}</b><span>${esc(d.split(/(?<=[.!?])\s/)[0])}</span></summary><p>${esc(d)}</p><p><b>Zihninde ve bedeninde:</b> ${esc(z)}</p><p><b>Şimdi:</b> ${esc(n)}</p></details>`}).join("")}
document.addEventListener("click",e=>{const a=e.target.closest("[data-goto]");if(!a)return;setTimeout(()=>{const t=$(a.dataset.goto);if(t)t.scrollIntoView({behavior:"smooth",block:"start"})},120)});

{const s=$("spec");[0,200,400,600,800].forEach(v=>{const t=document.createElement("span");t.className="tick";t.style.left=pct(v)+"%";t.textContent=v;if(v===0)t.style.transform="none";if(v===800)t.style.transform="translateX(-100%)";s.appendChild(t)});$("avg").style.left=pct(AVG)+"%"}

function render(){
 $("cats").innerHTML=data.map((g,gi)=>`<div class="cat"><h4>${esc(g.c)}</h4><div class="chips">${g.items.map((i,ii)=>`<button class="chip${picked.has(i.n)?" on":""}" data-g="${gi}" data-i="${ii}">${delMode?"✕ ":""}${esc(i.n)} <b>${i.a}–${i.b}</b></button>`).join("")}</div></div>`).join("");
 if(typeof pkDraw==="function")pkDraw(); // duygu seçici (arama + renkli bölgeler): js/ui/picker.js
 $("ac").innerHTML=data.map((g,gi)=>`<option value="${gi}">${esc(g.c)}</option>`).join("");
 const it=[...picked.values()];
 $("found").innerHTML=it.length?`<h3>Algılanan hislerin</h3>`+it.map(p=>`<div class="em"><div><b>${esc(p.n)}${p.isNew?'<span class="new">yeni</span>':""}</b><i>${p.a}–${p.b}${p.why?" · "+esc(p.why):""}</i></div><div class="sl"><label for="w-${esc(p.n)}">Yoğunluk: ${W[p.w-1]}</label><input type="range" min="1" max="5" step="1" value="${p.w}" id="w-${esc(p.n)}" data-w="${esc(p.n)}"></div><button data-x="${esc(p.n)}" aria-label="${esc(p.n)} kaldır">×</button></div>`).join(""):"";
 calc();
}
function calc(){
 const it=[...picked.values()],r=score(it);cur=r;
 const band=$("band"),pin=$("pin"),you=$("you");
 $("saveBtn").disabled=!r;$("cta").hidden=!r;lastLogUI();$("cta").classList.remove("done");$("ctaT").textContent="Henüz kaydedilmedi";rbUpdate(r);$("saveHer").disabled=!r;$("saveTop").textContent="Ölçümümü kaydet →";$("saveHer").textContent="Ölçümümü topluluğa ekle";
 $("olc").classList.toggle("nores",!r);
 // elle değiştirilen sonuçta düşünce tuzakları eski metne ait kalmasın
 if($("traps")&&(!r||+$("traps").dataset.mid!==r.mid))$("traps").hidden=true;
 if(!r){if($("actNote"))$("actNote").hidden=true;meanUI(null);guideUI();$("num").textContent="–";$("num").dataset.v="";$("num").classList.remove("glow");$("lvl").textContent="Henüz ölçüm yok";$("rng").textContent="Aşağıya nasıl hissettiğini yaz";$("cmp").hidden=true;[band,pin,you].forEach(e=>e.style.opacity=0);$("gap").textContent="–";$("gapt").textContent="Ölçüm yaptığında ortalamaya olan farkın burada görünecek.";ladder(null);recs(null);if(typeof auraUI==="function"){auraUI();letterCheck()}if(typeof sndUI==="function"){sndUI();drawHerkes()}return}
 countTo($("num"),r.mid,800);$("num").classList.add("glow");
 $("lvl").textContent="Seviye: "+lvOf(r.mid);
 {const dd=r.mid-AVG;$("rng").textContent=`Ortalamanın ${Math.abs(dd)} puan ${dd>=0?"üstünde":"altında"} · tahmini\u00a0aralık\u00a0${r.lo}\u2060–\u2060${r.hi}`;$("rng").title=`${it.length} duygunun yoğunluğa göre ağırlıklı ortalaması`}
 const d=r.mid-AVG;
 $("cmp").hidden=false;$("cmp").textContent=d>=0?`Ortalama insanın ${d} puan üstündesin`:`Ortalama insanın ${-d} puan altındasın`;
 $("gap").textContent=(d>=0?"+":"−")+Math.abs(d);
 $("gapt").textContent=d>=0?"Şu an insanlık ortalamasının üzerindesin. Bunu kalıcı kılan şey tekrar.":"Şu an ortalamanın altındasın. Bu bir anlık durum, aşağıdaki öneriler tam da bu an için.";
 band.style.opacity=pin.style.opacity=you.style.opacity=1;
 band.style.left=pct(r.lo)+"%";band.style.width=Math.max(1.5,pct(r.hi)-pct(r.lo))+"%";
 pin.style.left=you.style.left=pct(r.mid)+"%";
 {const acts=it.filter(p=>isAct(p.n)).map(p=>p.n),emo=it.some(p=>!isAct(p.n));const an=$("actNote");an.hidden=!acts.length;
  if(acts.length)an.textContent=(emo?"Bugün: ":"Bugün: ")+acts.join(", ")+(emo?" · frekansını duyguların belirler, etkinlik not olarak tutulur.":" · nasıl hissettiğini de yazarsan frekansın ona göre çıkar.")}
 ladder(r.mid);recs(r);meanUI(r);guideUI();auraUI();letterCheck();if(typeof sndUI==="function"){sndUI();drawHerkes()}
}
function ladder(v){
 const me=v==null?null:lvOf(v),av=lvOf(AVG);
 $("ladder").innerHTML=[...LV].reverse().map(([n,name])=>`<div class="lr${name===me?" me":""}${name===av&&name!==me?" av":""}${n===200?" cut":""}"><span>${name}${name===me?" · sen":""}</span><div class="t"><i style="width:${(n/700*100).toFixed(1)}%"></i></div><em>${n}</em></div>`).join("");
}
function recs(r){if(typeof drawCards==="function")drawCards(r)} // öneri kartları: js/ui/cards.js
function say(t,warn){const s=$("say");s.hidden=!t;s.textContent=t||"";s.classList.toggle("warn",!!warn)}

const chipClick=e=>{
 const b=e.target.closest(".chip");if(!b)return;auraLine=null;
 const g=data[b.dataset.g],i=g.items[b.dataset.i];
 if(delMode){g.items.splice(b.dataset.i,1);picked.delete(i.n);save()}
 else picked.has(i.n)?picked.delete(i.n):picked.set(i.n,{n:i.n,a:i.a,b:i.b,w:3});
 render();
};
$("cats").addEventListener("click",chipClick);$("cats2").addEventListener("click",chipClick);
$("found").addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(b){picked.delete(b.dataset.x);render()}});
$("found").addEventListener("input",e=>{
 const r=e.target.closest("[data-w]");if(!r)return;
 const p=picked.get(r.dataset.w);p.w=+r.value;
 r.previousElementSibling.textContent="Yoğunluk: "+W[p.w-1];calc();
});

let analyzer=null,modelP=null;
if(matchMedia("(max-width:600px)").matches)$("txt").placeholder="Ne hissediyorsun, neden? Örn: bugün çok yorgunum ama akşam arkadaşlarımla konuşunca rahatladım";
// Daha güvenilir sonuç için en az MINW karakterlik ayrıntı iste
const MINW=18,wc=t=>t.replace(/\s+/g," ").trim().length;
function cntUp(force){const t=$("txt").value,n=wc(t),c=$("cnt");cntUp.v=t;
 if(!n&&!force){c.className="cnt";c.innerHTML='<span class="cb"><i style="width:0"></i></span>En az '+MINW+' karakter yaz: ne hissediyorsun, neden, bedenin nasıl?';return}
 const ok=n>=MINW;c.className="cnt"+(ok?" ok":force?" warn":"");
 c.innerHTML='<span class="cb"><i style="width:'+Math.min(100,n/MINW*100)+'%"></i></span>'+(ok?"Yeterli ayrıntı ✓ Enter'a basabilirsin":force?"Biraz daha anlatır mısın? Tek kelimeden güvenilir bir ölçüm çıkmaz. Ne hissettiğini, nedenini ve ne kadar yoğun olduğunu yaz (en az "+MINW+" karakter, şu an "+n+")":"Biraz daha anlat: "+n+"/"+MINW+" karakter");
 if(ok)$("txt").closest(".tw").classList.remove("short")}
$("txt").addEventListener("input",()=>cntUp());setInterval(()=>{const v=$("txt").value;if(v!==cntUp.v){cntUp.v=v;cntUp()}},700);cntUp();
// Enter ile analiz et; Shift+Enter yeni satır
$("txt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!$("go").disabled)$("go").click()}});

function loadModel(){if(!modelP)modelP=fetch("/model/frekans_model.json").then(r=>{if(!r.ok)throw new Error("model "+r.status);return r.json()}).then(M=>{analyzer=makeAnalyzer(makeModel(M));return analyzer});return modelP}
async function analyze(t){
 busy=true;$("go").disabled=true;$("go").textContent=analyzer?"Analiz ediliyor…":"Model yükleniyor…";say("");
 try{
  const A=await loadModel(),r=A(t);lastText=t;repChoice=null;$("rep").hidden=true;$("repBox").hidden=true;$("repOpen").hidden=false;$("repOk").checked=false;[...$("repOpts").children].forEach(x=>x.classList.remove("on"));
  // Metinde hiç duygu yoksa ("hava yağmurlu") ölçüm yapmayız; kişiyi duygusunu yazmaya yönlendiririz
  if(!r.crisis&&r.items.length&&r.items.every(i=>i.auto)){noFeeling();return}
  picked.clear();order=null;
  insightUI(null);
  if(r.crisis){auraLine=null;render();say("Yazdıkların çok ağır bir yükü anlatıyor gibi. Bunu tek başına taşımak zorunda değilsin: şimdi güvendiğin biriyle konuş, acil bir durumdaysan 112'yi ara.",true);return}
  r.items.forEach(it=>{const ex=find(it.n);if(ex)picked.set(it.n,{n:it.n,a:ex.a,b:ex.b,w:it.w,why:it.model?it.why:"“"+it.why+"”"})});
  auraLine=r.line;
  if(!picked.size){$("rep").hidden=false;render();say("Yazdıklarından bir duygu çıkaramadım. Biraz daha anlatır mısın ya da aşağıdaki listeden seçer misin?");return}
  render();say(r.comment||"");$("rep").hidden=false;insightUI(t,cur);
  if(curView!=="olc")go("olc");document.getElementById("olc").scrollIntoView();
 }catch(e){
  say(analyzer?"Sonuç gösterilirken bir sorun oluştu. Sayfayı yenileyip tekrar dener misin?":"Model şu an yüklenemedi. Metin kutusunun altındaki listeden seçebilirsin.");console.warn(e);
 }finally{busy=false;$("go").disabled=false;$("go").textContent="Analiz et"}
}
$("txt").addEventListener("focus",loadModel,{once:true});
$("f").addEventListener("submit",e=>{
 e.preventDefault();const t=$("txt").value.trim();if(!t||busy)return;
 if(wc(t)<MINW&&!isCrisis(t)){cntUp(true);const w=$("txt").closest(".tw");w.classList.remove("short");void w.offsetWidth;w.classList.add("short");$("txt").focus();return}
 $("txt").closest(".tw").classList.remove("short");
 analyze(t);
});
$("af").addEventListener("submit",e=>{
 e.preventDefault();
 const n=low($("an").value);let a=+$("amin").value,b=+$("amax").value;
 if(!n)return;if(a>b)[a,b]=[b,a];
 if(find(n)){$("an").value="";$("an").placeholder="Bu ad zaten var";return}
 data[$("ac").value].items.push({n,a,b});save();$("af").reset();render();
});
$("clr").addEventListener("click",()=>{picked.clear();order=null;$("txt").value="";say("");render()});
$("del").addEventListener("click",()=>{delMode=!delMode;$("del").textContent="Silme modu: "+(delMode?"açık":"kapalı");render()});
$("rst").addEventListener("click",()=>{data=clone();picked.clear();save();say("");render()});

/* günlük */
const fmt=ts=>{const d=new Date(ts);return d.toLocaleDateString("tr-TR",{day:"numeric",month:"short"})+" "+d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})};
// Ana sayfada, henüz yeni ölçüm yokken son kaydı hatırlat: kişi kapatıp açınca kaydını nerede bulacağını bilsin
function lastLogUI(){const el=$("lastLog");if(!el)return;const l=logs[logs.length-1];
 if(!l||cur){el.hidden=true;return}
 const d=new Date(l.t),now=new Date(),day=(a)=>new Date(a.getFullYear(),a.getMonth(),a.getDate()).getTime(),diff=Math.round((day(now)-day(d))/864e5);
 const when=(diff===0?"Bugün":diff===1?"Dün":d.toLocaleDateString("tr-TR",{day:"numeric",month:"long"}))+" "+d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
 el.innerHTML=`<span class="ll1">Son kaydın · ${when}</span><span class="ll2"><b>${l.mid}</b> ${esc(lvOf(l.mid))}${l.items&&l.items.length?` <small>${l.items.slice(0,3).map(esc).join(" · ")}</small>`:""}</span><span class="ll3">Günlüğünde gör →</span>`;
 el.hidden=false}

/* Ana sayfa günlüğü: son 7 günün frekansı (kayıt yoksa örnek hafta) */
function homeWeek(){const sv=$("hWeekSvg");if(!sv)return;
 const DN=["Paz","Pzt","Sal","Çar","Per","Cum","Cmt"],day=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),today=day(new Date());
 const days=[...Array(7)].map((_,i)=>today-(6-i)*864e5);let vals=days.map(d=>{const l=logs.filter(x=>day(new Date(x.t))===d);return l.length?Math.round(l.reduce((s,x)=>s+x.mid,0)/l.length):null});
 const real=vals.some(v=>v!=null);if(!real)vals=[175,150,210,240,205,300,360];
 $("hWeekT").textContent=real?"Son 7 günün":"Örnek bir hafta";$("hWeekS").textContent=real?"Her gün için kaydettiğin ölçümlerin ortalaması.":"Ölçüm kaydettikçe senin haftan burada görünür.";
 const W=420,H=220,L=34,R=14,T=24,B=30,lo=0,hi=Math.max(500,...vals.filter(v=>v!=null).map(v=>Math.ceil(v/100)*100+40));
 const x=i=>L+i*(W-L-R)/6,y=v=>T+(1-(v-lo)/(hi-lo))*(H-T-B);
 let h='<defs><linearGradient id="wkg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8457f" stop-opacity=".22"/><stop offset="1" stop-color="#e8457f" stop-opacity="0"/></linearGradient></defs>';
 [100,200,300,400].filter(v=>v<hi).forEach(v=>h+=`<line class="gl" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/>`);
 h+=`<line class="av" x1="${L}" x2="${W-R}" y1="${y(204)}" y2="${y(204)}"/><text class="avt" x="${L-6}" y="${y(204)+4}" text-anchor="end">204</text>`;
 const pts=vals.map((v,i)=>v==null?null:[x(i),y(v)]);
 let seg=[],segs=[];pts.forEach(p=>{if(p)seg.push(p);else{if(seg.length)segs.push(seg);seg=[]}});if(seg.length)segs.push(seg);
 segs.forEach(sg=>{const d=sg.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join("");if(sg.length>1)h+=`<path class="ar" d="${d}L${sg[sg.length-1][0]} ${H-B}L${sg[0][0]} ${H-B}Z"/>`;h+=`<path class="ln" d="${d}"/>`});
 const li=vals.map((v,i)=>v==null?-1:i).filter(i=>i>=0).pop();
 vals.forEach((v,i)=>{const dl=new Date(days[i]);h+=`<text class="dl${i===6?" td":""}" x="${x(i)}" y="${H-8}" text-anchor="middle">${i===6?"Bugün":DN[dl.getDay()]}</text>`;
  if(v==null)h+=`<circle class="ep" cx="${x(i)}" cy="${H-B-6}" r="4"><title>${DN[dl.getDay()]}: kayıt yok</title></circle>`;
  else h+=`<circle class="dt${i===li?" last":""}" cx="${x(i)}" cy="${y(v)}" r="${i===li?6:4.5}"><title>${DN[dl.getDay()]}: ${v}</title></circle>`});
 if(li>=0)h+=`<text class="vl" x="${x(li)}" y="${y(vals[li])-14}" text-anchor="${li===6?"end":"middle"}">${vals[li]}</text>`;
 sv.innerHTML=h}
/* Günlük: hangi etkinlik bu kişiye gerçekten iyi geliyor? Etkinlik geçen kayıtlarla geçmeyenlerin ortalaması.
   Her iki tarafta en az 2 kayıt olmadan gösterilmez; az veriyle yanıltıcı olur. */
function actInsight(){const box=$("actIns");if(!box)return;
 const L=logs.filter(x=>typeof x.mid==="number"),names=[...new Set(L.flatMap(x=>(x.items||[]).filter(isAct)))];
 const avg=a=>Math.round(a.reduce((s,x)=>s+x.mid,0)/a.length);
 const rows=names.map(n=>{const w=L.filter(x=>(x.items||[]).includes(n)),o=L.filter(x=>!(x.items||[]).includes(n));return w.length>=2&&o.length>=2?{n,k:w.length,a:avg(w),b:avg(o)}:null}).filter(Boolean).sort((p,q)=>(q.a-q.b)-(p.a-p.b));
 box.hidden=!rows.length;if(!rows.length)return;
 $("actList").innerHTML=rows.map(r=>{const d=r.a-r.b;return`<div class="ai"><b>${esc(r.n)}</b><span>${r.k} kayıtta ortalaman <strong>${r.a}</strong>, diğer kayıtlarında ${r.b}</span><em class="${d>=0?"up":"down"}">${d>=0?"+":"−"}${Math.abs(d)}</em></div>`}).join("")}
function drawLog(){lastLogUI();homeWeek();actInsight();
 const L=[...logs].sort((a,b)=>a.t-b.t);
 $("log").innerHTML=[...L].reverse().slice(0,30).map(x=>`<div><span class="dt">${esc(fmt(x.t))}</span><b>${+x.mid}</b><span class="it">${esc(lvOf(+x.mid))} · ${esc((x.items||[]).join(", "))}</span><button data-del="${+x.t}" aria-label="Kaydı sil">×</button></div>`).join("");
 if(L.length){
  const ms=L.map(x=>+x.mid),av=Math.round(ms.reduce((s,v)=>s+v,0)/ms.length);
  const last7=L.filter(x=>x.t>Date.now()-7*864e5).map(x=>+x.mid);
  $("lstat").innerHTML=`<div><b>${L.length}</b><span>ölçüm</span></div><div><b>${av}</b><span>kişisel ortalaman</span></div><div><b>${last7.length?Math.round(last7.reduce((s,v)=>s+v,0)/last7.length):"–"}</b><span>son 7 gün</span></div><div><b>${Math.max(...ms)}</b><span>en yüksek</span></div>`;
 }else $("lstat").innerHTML="";
 drawChart();if(typeof drawDet==="function"){drawDet();drawCal();drawProg()}
 if(typeof drawEmap==="function")drawEmap();
}
function drawChart(){
 const svg=$("chart"),w=svg.clientWidth||600,h=280,L=[...logs].sort((a,b)=>a.t-b.t);
 if(!L.length){svg.innerHTML=`<text x="${w/2}" y="140" text-anchor="middle" fill="currentColor" opacity=".6" font-size="15">İlk ölçümünü kaydettiğinde grafiğin burada oluşacak</text>`;return}
 const pl=40,pr=16,pt=16,pb=30,ymax=Math.max(700,...L.map(x=>+x.hi||0)),X=i=>L.length===1?pl+(w-pl-pr)/2:pl+i*(w-pl-pr)/(L.length-1),Y=v=>pt+(1-v/ymax)*(h-pt-pb);
 let s="";
 [0,200,400,600].forEach(v=>{s+=`<line x1="${pl}" x2="${w-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".1"/><text x="${pl-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${v}</text>`});
 s+=`<line x1="${pl}" x2="${w-pr}" y1="${Y(AVG)}" y2="${Y(AVG)}" stroke="#7c8bff" stroke-dasharray="5 5" stroke-width="2"/><text x="${w-pr}" y="${Y(AVG)-6}" text-anchor="end" font-size="12" fill="#7c8bff">ortalama 204</text>`;
 const band=L.map((x,i)=>`${X(i)},${Y(+x.hi)}`).join(" ")+" "+[...L].map((x,i)=>`${X(i)},${Y(+x.lo)}`).reverse().join(" ");
 if(L.length>1)s+=`<polygon points="${band}" fill="#e8457f" opacity=".15"/>`;
 s+=`<polyline points="${L.map((x,i)=>`${X(i)},${Y(+x.mid)}`).join(" ")}" fill="none" stroke="#e8457f" stroke-width="3" stroke-linejoin="round"/>`;
 s+=L.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(+x.mid)}" r="5" fill="#e8457f"><title>${esc(fmt(x.t))}: ${+x.mid}</title></circle>`).join("");
 const step=Math.max(1,Math.ceil(L.length/Math.max(1,Math.floor((w-pl)/90))));
 s+=L.map((x,i)=>i%step===0||i===L.length-1?`<text x="${X(i)}" y="${h-8}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">${esc(new Date(x.t).toLocaleDateString("tr-TR",{day:"numeric",month:"short"}))}</text>`:"").join("");
 svg.innerHTML=s;
}
const ro=new ResizeObserver(drawChart);ro.observe($("chart"));
$("saveBtn").addEventListener("click",()=>{
 if(!cur||cur.saved)return; // aynı ölçüm bir kez kaydedilir
 cur.saved=true;
 logs.push({t:Date.now(),mid:cur.mid,lo:cur.lo,hi:cur.hi,items:[...picked.keys()]});store(KL,logs);drawLog();pushPulse(cur);
 $("saveBtn").textContent="Kaydedildi ✓";setTimeout(()=>$("saveBtn").textContent="Şu anki ölçümü kaydet",4500);
});
["saveTop","saveHer","saveBar"].forEach(id=>$(id).addEventListener("click",()=>{if($("saveBtn").disabled)return;$("saveBtn").click(); /* paylaşım tercihi kullanıcınındır; burada değiştirilmez */$(id).textContent="Kaydedildi ✓";}));
$("log").addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(b){logs=logs.filter(x=>x.t!==+b.dataset.del);store(KL,logs);drawLog()}});
$("exp").addEventListener("click",()=>{
 if(!logs.length){$("ioMsg").textContent="Henüz kayıtlı bir ölçümün yok.";return}
 const p2=n=>String(n).padStart(2,"0"),q=v=>/[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
 const rows=[["Tarih","Saat","Frekans","Seviye","Alt sınır","Üst sınır","Duygular"]].concat([...logs].sort((a,b)=>a.t-b.t).map(x=>{const d=new Date(x.t);return[`${p2(d.getDate())}.${p2(d.getMonth()+1)}.${d.getFullYear()}`,`${p2(d.getHours())}:${p2(d.getMinutes())}`,x.mid,lvOf(x.mid),x.lo,x.hi,(x.items||[]).join(", ")]}));
 const csv="\ufeff"+rows.map(r=>r.map(v=>q(String(v))).join(";")).join("\r\n");
 const u=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");
 a.href=u;a.download="frekans-kayitlarim-"+new Date().toISOString().slice(0,10)+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
 $("ioMsg").textContent=logs.length+" kayıt indirildi.";
});
$("imp").addEventListener("click",()=>$("ioFile").click());
$("ioFile").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;
 try{const raw=(await f.text()).replace(/^\ufeff/,"");let v;
  if(/^\s*\[/.test(raw))v=JSON.parse(raw);
  else{v=[];raw.split(/\r?\n/).forEach(line=>{const c=[];let cur="",inq=false;for(let i=0;i<line.length;i++){const ch=line[i];if(inq){if(ch=='"'&&line[i+1]=='"'){cur+='"';i++}else if(ch=='"')inq=false;else cur+=ch}else if(ch=='"')inq=true;else if(ch==";"){c.push(cur);cur=""}else cur+=ch}c.push(cur);
   const dm=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(c[0]||""),tm=/^(\d{1,2}):(\d{2})$/.exec(c[1]||"");if(!dm||!tm)return;
   v.push({t:new Date(+dm[3],+dm[2]-1,+dm[1],+tm[1],+tm[2]).getTime(),mid:+c[2],lo:+c[4],hi:+c[5],items:(c[6]||"").split(",").map(x=>x.trim()).filter(Boolean)})})}
  if(!Array.isArray(v)||!v.length)throw 0;
  const mk=t=>Math.floor(+t/60000),have=new Set(logs.map(x=>mk(x.t)));let n=0;
  v.forEach(x=>{if(x&&isFinite(+x.t)&&isFinite(+x.mid)&&!have.has(mk(x.t))){have.add(mk(x.t));logs.push({t:+x.t,mid:+x.mid,lo:+x.lo||+x.mid,hi:+x.hi||+x.mid,items:Array.isArray(x.items)?x.items.map(String).slice(0,10):[]});n++}});
  logs.sort((a,b)=>a.t-b.t);store(KL,logs);drawLog();$("ioMsg").textContent=n?n+" kayıt eklendi.":"Bu dosyadaki kayıtların hepsi zaten burada.";
 }catch(e){$("ioMsg").textContent="Bu dosya bir frekans yedeği değil."}
});
$("wipe").addEventListener("click",()=>{
 if($("wipe").dataset.sure){logs=[];store(KL,logs);drawLog();$("wipe").textContent="Tüm kayıtları sil";delete $("wipe").dataset.sure;$("ioMsg").textContent="Kayıtlar silindi."}
 else{$("wipe").dataset.sure=1;$("wipe").textContent="Emin misin? Tekrar bas";setTimeout(()=>{delete $("wipe").dataset.sure;$("wipe").textContent="Tüm kayıtları sil"},4000)}
});

/* nefes */
const PH=[["Nefes al",5000,1],["Yavaşça ver",5000,.55]]; // rezonans nefesi: 5 sn al, 5 sn ver (dakikada 6 nefes)
const BDUR=90000;
// durum: idle (başlamadı) → run → pause → run … → done; "Sıfırla" her zaman başa döndürür
let bTimer=null,bTick=null,bLeft=BDUR,bi=0,bPh=null,bState="idle",bLast=0;
const mmss=ms=>{const l=Math.max(0,Math.ceil(ms/1000));return Math.floor(l/60)+":"+String(l%60).padStart(2,"0")};
const bBtns=()=>{const st=$("bStart");st.disabled=bState==="run";st.textContent=bState==="pause"?"Devam et":bState==="done"?"Yeniden başlat":"Başlat";$("bStop").disabled=bState!=="run";$("bReset").disabled=bState==="idle"};
function bTickFn(){const now=Date.now();bLeft-=now-bLast;bLast=now;if(!bPh)return;
$("orbT").innerHTML=`${bPh.txt} · ${Math.max(1,Math.ceil((bPh.rem-(now-bPh.t0))/1000))}<small>${mmss(bLeft)}</small>`}
// bir evreyi (al/ver) kalan süresiyle oynat; duraklatmadan dönüşte yarım kalan evre kaldığı yerden sürer
function bRun(rem){
 if(bLeft<=300){bFinish();return}
 const [txt,ms,sc]=PH[bi%PH.length],orb=$("orbI");rem=rem||ms;
 orb.style.transitionDuration=rem+"ms";orb.style.transform=`scale(${sc})`;
 bPh={txt,rem,t0:Date.now()};bTickFn();
 bTimer=setTimeout(()=>{bTickFn();bi++;bRun()},rem);
}
function bFinish(){clearTimeout(bTimer);clearInterval(bTick);bPh=null;bState="done";const o=$("orbI");o.style.transitionDuration="1s";o.style.transform="scale(.55)";$("orbT").innerHTML=`Tamamlandı ✓<small>Kendine ayırdığın 1,5 dakika için teşekkürler</small>`;bBtns()}
$("bStart").addEventListener("click",()=>{
 if(bState==="idle"||bState==="done"){bLeft=BDUR;bi=0;bPh=null}
 const rem=bState==="pause"&&bPh?Math.max(50,bPh.rem-(bPh.pausedAt-bPh.t0)):0;
 bState="run";bLast=Date.now();bBtns();
 if(matchMedia("(max-width:700px)").matches)document.querySelector("#nefes .orb").scrollIntoView({behavior:"smooth",block:"center"});
 bRun(rem);bTick=setInterval(bTickFn,250)});
$("bStop").addEventListener("click",()=>{ // duraklat: küre olduğu boyutta donar, süre durur
 if(bState!=="run")return;bTickFn();clearTimeout(bTimer);clearInterval(bTick);
 const o=$("orbI"),cs=getComputedStyle(o).transform;o.style.transitionDuration="0ms";o.style.transform=cs==="none"?"scale(.55)":cs;
 bPh.pausedAt=Date.now();bState="pause";$("orbT").innerHTML=`Duraklatıldı<small>${mmss(bLeft)}</small>`;bBtns()});
$("bReset").addEventListener("click",()=>{clearTimeout(bTimer);clearInterval(bTick);bState="idle";bLeft=BDUR;bi=0;bPh=null;const o=$("orbI");o.style.transitionDuration="1s";o.style.transform="scale(.55)";$("orbT").innerHTML=`Başlamaya hazır<small>${mmss(BDUR)}</small>`;bBtns()});

// Telefonda yazı kutusunu üst bölüme taşı: ilk ekranda görünür, aşağı kaydırmak gerekmez
{const mq=matchMedia("(max-width:700px)"),w=$("writer"),home=w.previousElementSibling,top=document.querySelector("#olc > .wrap");
 const place=()=>{if(mq.matches){if(w.parentElement!==top)top.appendChild(w)}else if(w.previousElementSibling!==home)home.after(w)};
 place();mq.addEventListener("change",place)}

// telefonda duygu listesi isteğe bağlı: dokununca açılır

function noFeeling(){const c=$("cnt"),w=$("txt").closest(".tw");
 c.className="cnt warn";c.innerHTML='<span class="cb"><i style="width:100%"></i></span>Yazdığın metinde bir duygu ifadesi bulunamadı. Lütfen yaşadığın olayı değil, <b>nasıl hissettiğini</b> yaz. Örneğin: “Hava yağmurlu, içim biraz kapalı.”';
 w.classList.remove("short");void w.offsetWidth;w.classList.add("short");$("txt").focus()}

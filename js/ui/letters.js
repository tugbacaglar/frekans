/* Gelecekteki sana mektup */
const KM="frekans-mektup-v1";
let letters=load(KM,[]),shownFor=null;
const dstr=t=>new Date(t).toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"});
function drawLetters(){
 $("mList").innerHTML=letters.length?[...letters].reverse().map(l=>`<div class="ml${l.opened?"":" sealed"}"><small><span>${esc(dstr(l.t))}${l.mid?" · frekans "+(+l.mid):""}${l.opened?"":" · mühürlü"}</span><button data-rm="${+l.t}" aria-label="Mektubu sil">Sil</button></small><p>${esc(l.opened?l.text:l.text.slice(0,90).replace(/\S/g,"•"))}</p></div>`).join(""):`<div class="mempty">Henüz mektubun yok. İlk mektubunu yazdığında burada mühürlü olarak duracak.</div>`;
}
// Mektup yalnızca olumlu/şefkatli ise mühürlenir; tonu kendi modelimizle ölçeriz
async function letterTone(t){const A=await loadModel(),r=A(t);if(r.crisis)return{crisis:true};
 const it=r.items.map(x=>{const e=find(x.n);return e?{n:x.n,a:e.a,b:e.b,w:x.w}:null}).filter(Boolean);const sc=it.length?score(it):null;const kind=foldRe(CARE).test(fold(trLow(t)))||it.some(x=>x.a>=200);return{mid:sc?sc.mid:null,kind}}
const CARE=/geçecek|geçer|inanıyorum|güçlüsün|güçlü|iyi davran|kendine (iyi|şefkat|zaman)|seviyorum|sevgi|yanındayım|yalnız değilsin|umut|başaracaksın|başardın|üstesinden|gurur|hak ediyorsun|iyi olacak|düzelecek|nefes al|sarıl|değerlisin|yeterlisin|merak etme|her şey yoluna/;
$("mSave").addEventListener("click",async()=>{
 const t=$("mTxt").value.trim(),b=$("mSave"),msg=$("mMsg");msg.classList.remove("bad");
 if(t.length<10){msg.textContent="Biraz daha yaz; zor bir günde okuyacağın bir mektup bu.";return}
 b.disabled=true;b.textContent="Mektubun okunuyor…";
 let tone={mid:null};try{tone=await letterTone(t)}catch(e){console.warn(e)}
 b.disabled=false;b.textContent="Mektubu mühürle";
 if(tone.crisis){msg.classList.add("bad");msg.textContent="Yazdıkların çok ağır bir yükü anlatıyor gibi. Bunu tek başına taşımak zorunda değilsin: şimdi güvendiğin biriyle konuş, acil bir durumdaysan 112'yi ara.";return}
 if(tone.mid!=null&&tone.mid<AVG&&!tone.kind){msg.classList.add("bad");msg.textContent="Bu mektup zor bir günde okunacak ama şu hâliyle biraz ağır duruyor. Kendine şefkatli, umut veren birkaç cümle ekler misin? Örneğin: “Bu da geçecek, daha önce de üstesinden geldin.”";return}
 letters.push({t:Date.now(),text:t.slice(0,2000),mid:cur?cur.mid:null,opened:false});store(KM,letters);$("mTxt").value="";
 msg.textContent="Mektubun mühürlendi. Ne zaman açılacağını bilmeyeceksin; ama ihtiyaç duyduğun gün seni bulacak.";drawLetters();
});
$("mList").addEventListener("click",e=>{const b=e.target.closest("[data-rm]");if(b){letters=letters.filter(l=>l.t!==+b.dataset.rm);store(KM,letters);drawLetters()}});
function letterCheck(){
 const box=$("letter"),nudge=$("nudge");
 nudge.hidden=!(cur&&cur.mid>=300);
 // mektup yalnızca ortalamanın altındaki bir ölçümde görünür; yeni ölçüm yüksekse açık kalan mektup kapanır
 if(!cur||cur.mid>=AVG||!letters.length){box.hidden=true;shownFor=null;return}
 const key=[...picked.keys()].join("|");if(shownFor===key)return;shownFor=key;
 const pool=letters.filter(l=>!l.opened);const l=(pool.length?pool:letters)[Math.floor(Math.random()*(pool.length?pool:letters).length)];
 box.hidden=false;
 box.innerHTML=`<small>Bugün zor bir gün gibi. ${esc(dstr(l.t))} tarihindeki sen, sana bunu yazmıştı:</small><blockquote>${esc(l.text)}</blockquote><p>— ${esc(dstr(l.t))}${l.mid?", frekansın "+(+l.mid)+" iken":""}</p><button class="go" id="lClose">Teşekkürler</button>`;
 l.opened=true;store(KM,letters);drawLetters();
 $("lClose").addEventListener("click",()=>{box.hidden=true});
}

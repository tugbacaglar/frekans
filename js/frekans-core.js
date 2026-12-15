/* frekans çekirdeği: skala, puanlama, kendi duygu modelimizin çıkarımı ve Türkçe kural katmanı.
 * DOM'a bağımlı değildir; hem tarayıcıda (index.html) hem Node testlerinde (tests/) kullanılır. */
const DEF=[
 {c:"Olumsuz hisler",items:[["utanç",20,30],["değersizlik",18,34],["suçluluk",30,45],["umutsuzluk",40,60],["üzüntü",60,90],["kalp kırıklığı",55,90],["özlem",70,110],["hayal kırıklığı",70,110],["yalnızlık",60,100],["korku",90,110],["kaygı",90,120],["kırgınlık",80,120],["stres",100,140],["kıskançlık",110,140],["tiksinme",90,130],["öfke",140,160]]},
 {c:"Fiziksel durum",items:[["hastalık",50,100],["grip",70,110],["uykusuzluk",90,140],["baş ağrısı",90,130],["yorgunluk",100,150],["dinlenmiş",250,320],["enerjik",300,380]]},
 {c:"Olumlu hisler",items:[["şöyle böyle",240,290],["şaşkınlık",200,260],["cesaret",200,230],["merak",260,320],["umut",300,350],["rahatlama",300,360],["kabul",340,380],["heyecan",320,400],["sevgi",480,520],["mutluluk",500,560],["minnettarlık",520,580],["huzur",580,640]]},
 {c:"Aktiviteler",items:[["sosyal medya",120,200],["duyguyu yazmak",300,380],["spor",300,400],["müzik",350,450],["arkadaşlarla vakit",350,450],["nefes egzersizi",380,480],["doğa yürüyüşü",400,500],["meditasyon",450,600]]}
];
const LV=[[20,"Utanç"],[30,"Suçluluk"],[50,"İlgisizlik"],[75,"Keder"],[100,"Korku"],[125,"İstek"],[150,"Öfke"],[175,"Gurur"],[200,"Cesaret"],[250,"Tarafsızlık"],[310,"İsteklilik"],[350,"Kabul"],[400,"Akıl"],[500,"Sevgi"],[540,"Neşe"],[600,"Huzur"],[700,"Aydınlanma"]];
const AVG=204;
// Etkinlikler (konser, spor, arkadaşlarla vakit…) bir duygu değildir: biri konserden mutlu, biri hüzünlü dönebilir.
// Bu yüzden frekansı yalnızca duygular belirler; etkinlik listede bağlam olarak kalır, hesaba girmez.
// Metinde yalnızca etkinlik varsa kişi "şöyle böyle" (dengede) sayılır; duygu uydurmayız.
const ACTS=new Set(DEF.find(g=>g.c==="Aktiviteler").items.map(x=>x[0]));
const isAct=n=>ACTS.has(n);
function score(list){
 if(!list.length)return null;
 const emo=list.filter(p=>!isAct(p.n));
 if(!emo.length)list=[{n:"şöyle böyle",w:1,a:240,b:290}];else list=emo;
 const tw=list.reduce((s,p)=>s+p.w,0);
 const lo=Math.round(list.reduce((s,p)=>s+p.a*p.w,0)/tw),hi=Math.round(list.reduce((s,p)=>s+p.b*p.w,0)/tw);
 return{lo,hi,mid:Math.round((lo+hi)/2)};
}
const lvOf=v=>(LV.filter(l=>l[0]<=v).pop()||LV[0])[1];

/* ===== kendi duygu modelimiz (TREMO ile eğitildi) + Türkçe kural katmanı ===== */
// frekans duygu modeli: sklearn TF-IDF(char_wb) + LogisticRegression çıkarımının birebir JS karşılığı
function trNormalize(s){
  s=String(s).replace(/I/g,"ı").replace(/İ/g,"i").toLowerCase();
  s=s.replace(/https?:\/\/\S+|@\w+/g," ");
  s=s.replace(/[^a-zçğıöşüâîû0-9\s]/g," ");
  return s.replace(/\s+/g," ").trim();
}
function charWbNgrams(text,minN,maxN){
  const out=[];
  for(const word of text.split(" ").filter(Boolean)){
    const w=" "+word+" ",L=[...w].length,ch=[...w];
    for(let n=minN;n<=maxN;n++){
      let off=0;out.push(ch.slice(off,off+n).join(""));
      while(off+n<L){off++;out.push(ch.slice(off,off+n).join(""))}
      if(off===0)break;
    }
  }
  return out;
}
function makeModel(M){
  const index=new Map(M.terms.map((t,i)=>[t,i]));
  return function predict(text){
    const norm=trNormalize(text),counts=new Map();
    for(const g of charWbNgrams(norm,M.ngram[0],M.ngram[1])){const i=index.get(g);if(i!==undefined)counts.set(i,(counts.get(i)||0)+1)}
    const feats=[];let ss=0;
    for(const [i,c] of counts){const tf=M.sublinear?1+Math.log(c):c,v=tf*M.idf[i];feats.push([i,v]);ss+=v*v}
    const nrm=Math.sqrt(ss)||1;
    const z=M.intercept.map((b,k)=>{let s=b;for(const [i,v] of feats)s+=M.coef[k][i]*v/nrm;return s});
    const mx=Math.max(...z),e=z.map(x=>Math.exp(x-mx)),S=e.reduce((a,b)=>a+b,0);
    return {classes:M.classes,probs:e.map(x=>x/S),known:feats.length};
  };
}
// frekans. hibrit duygu çözümleyici: TREMO modeli + Türkçe kural katmanı
// Kullanım: const analyze = makeAnalyzer(predict); analyze("metin") -> {items:[{n,w,why}], crisis, line, note}
// Türkçe karakter olmadan yazılan metinler ("uzgunum", "cok mutluyum") için: hem metni hem kalıpları
// aynı biçime indiririz (ı→i, ğ→g, ü→u, ş→s, ö→o, ç→c). Harf sayısı değişmez, konumlar korunur.
const FOLD = { "ı": "i", "ğ": "g", "ü": "u", "ş": "s", "ö": "o", "ç": "c", "â": "a", "î": "i", "û": "u" };
const fold = (s) => String(s).replace(/[ığüşöçâîû]/g, (c) => FOLD[c]);
const foldRe = (re) => new RegExp(fold(re.source), re.flags);
const NEG_SUFFIX = /(m[ıiuü]yor|m[ae]d[ıi]|m[ae]y[ıi]p|m[ae]z|m[ae]m[ıi]|m[ae]yacak|m[ae]s[ıi]n|m[ae]k ist[ae]m)/;
const NEG_WORD = /^(değil|değilim|değiliz|değildi|değildim|değilsin|değilsiniz|değildik|değilmiş|değildir|yok|kalmadı)$/;
const UP = /^(çok|aşırı|fazla|fazlasıyla|inanılmaz|acayip|müthiş|son|cidden|gerçekten|resmen|berbat|feci|deli|epey|bayağı|baya)$/;
const DOWN = /^(biraz|azıcık|birazcık|hafif|hafiften|az|azcık|bi|kısmen)$/;

// [madde adı, kök/kalıp, aile]  aile: üzüntü | korku | öfke | mutluluk | fiziksel | etkinlik
const LEX = [
  ["üzüntü", /kötü hissed|kötüyüm|kötü bir gün|kötü geçti|iyi değilim|iyi değil|iyi hissetmiyorum|moralim (sıfır|yerlerde|çok düşük|dibe)|moralim (çok |biraz |fena )?bozuk|içim karar|canım (hiç )?iyi değil|berbat|mutsuz|moralim bozuk|moralsiz|keyfim yok|keyifsiz|canım sıkkın|içim sıkıl|ağladım|ağlıyorum|ağlamak istiyorum|üzgün|üzül|hüzün|bunalım|depresif|kalbim ağır|içim kapalı|içim kapandı|içim buruk|buruk|kasvetli|hüzünlü|içim daraldı|canım sıkılıyor|içim daral|hayat çok zor|ağlayasım/, "üzüntü"],
  ["öfke", /tartıştı|tartıştık|sinirli|sinirlen|sinirden|öfke|kızgın|kızdım|kızıyorum|delirdim|deliye dön|çıldır|nefret|kavga|tepem att|deliriyorum|beynimden vurulmuşa|çileden çık/, "öfke"],
  ["korku", /korktum|korkuyorum|korkunç|ödüm|dehşet/, "korku"],
  ["özlem", /özl[eü]|hasret|burnumda tüt/, "üzüntü"],
  ["kalp kırıklığı", /kalbim kırıl|kalbimi kır|ayrıldık|ayrıldı|terk ett|terk edildim|beni bıraktı|aldatıl|aldattı|ilişkim bitti/, "üzüntü"],
  ["hayal kırıklığı", /keşke (her şey |bazı şeyler )?(farklı |başka )?(olsaydı|olmasaydı)|hayal kırıklığ|beklentim|boşa çıktı|olmadı işte|kovuldum|işten çıkarıldım|reddedildim|kaldım sınav|sınavdan kaldım|kaybettik|kaybettim maçı|kabul edilmedim/, "üzüntü"],
  ["yalnızlık", /yalnız|kimsem yok|tek başıma|kimse (beni )?anlamıyor|beni anlamıyor(?:lar)?|hiç arkadaşım yok|kimse (beni )?aramadı|kimse hatırlamadı|kimse umursam|dışlan|görmezden gel/, "üzüntü"],
  ["umutsuzluk", /hevesim yok|hevesim kalmadı|isteğim kalmadı|umudum (yok|kalmadı)|umutsuz|çaresiz|hiçbir şey düzelme|anlamı yok|her şey boş|içimde bir boşluk|boşlukta|anlamsız|hiçbir şey hissetmiyorum|hissizim|bir şey değişmeyecek|hep böyle olacak|vazgeçtim/, "üzüntü"],
  ["kırgınlık", /kırıldım|kırgın|alındım|incindim/, "üzüntü"],
  ["utanç", /utan[dçı]|rezil|mahcup|yerin dibine/, "üzüntü"],
  // kendine dair ağır yargılar ("sevilmeyecek bir insanım", "işe yaramıyorum")
  ["değersizlik", /değersiz|sevilme|sevilmiyor|istenmiyor|istenmedi|önemsenmiyor|önemsenmedi|kimse (beni )?istemiyor|kimse (beni )?sevm|sevilecek biri değil|işe yaramıyorum|işe yaramaz|hiçbir işe yaramaz|yetersizim|yetersiz hissed|beceriksiz|başarısızım|ezik|kendimden nefret|kendimi sevmiyorum|hiçbir şeyi beceremi|her şeyi berbat ed|fazlalık gibi|yük gibi hissed/, "üzüntü"],
  ["suçluluk", /suçlu|vicdan|pişman|keşke (öyle |bunu |onu )?(demeseydim|yapmasaydım|etmeseydim|söylemeseydim|yapsaydım)/, "üzüntü"],
  ["kaygı", /endişe|kaygı|tedirgin|ya .{2,40}(s[ae]m|m[ae]zs[ae]m)\b|panik|içim içimi yiyor|içim rahat değil|kafamı kurcal|kontrol\S* bende değil|ne olacağını bilmiyorum|belirsizlik|korkuyorum/, "korku"],
  ["stres", /sinir krizi|sinirlerim (bozul|harap)|stres|gergin|sıkıntılı|sıkıntı(m| var)|kafayı yiyeceğim|delireceğim|çıldıracağım|(her şey |çok )ağır geliyor|ve ağır|işler (çok )?yoğun|çok yoğunum|yoğun bir (gün|hafta)|bunal|baskı altında|yetiştiremi|sıkıştım|boğul|bıktım|usandım|üst üste|kafam karışık|kafam (çok )?dolu|üstüme geliyor|yolunda gitmiyor|ters gidiyor|yetişemiyorum|nefes alamıyorum|tükendim|tükenmiş/, "korku"],
  ["kıskançlık", /kıskan/, "öfke"],
  ["yorgunluk", /yorgun|yoruldu|yorul|bitkin|tüken|halsiz|enerjim yok|takatim|uykum var|uykum geldi|motivasyonum yok|isteksiz|hiçbir şey yapmak istemiyorum|üşeniyorum/, "fiziksel"],
  ["uykusuzluk", /uykusuz|uyuyamadı|uyuyamıyor|uykum kaçtı|gözüme uyku/, "fiziksel"],
  ["grip", /grip|nezle|soğuk algın|ateşim|öksür|burnum ak/, "fiziksel"],
  ["baş ağrısı", /başım (çok |fena |biraz )?ağrı|baş ağrı|başım çatla|migren/, "fiziksel"],
  ["hastalık", /hastayım|hasta oldum|hastalandım|midem ağrı|(?<!gülmekten )karnım ağrı|ağrım var/, "fiziksel"],
  ["dinlenmiş", /dinlendim|dinlenmiş|iyi uyudum|dinç/, "fiziksel"],
  ["enerjik", /enerjik|enerji dolu|zinde|enerjim yerinde|enerjim yüksek/, "fiziksel"],
  ["mutluluk", /mutluyum|mutlu oldum|güzel geçti|güzeldi|eğlenceli|güçlü hissed|kendimi güçlü|güçlüyüm|şanslıyım|şanslıydım|gülmekten|kahkaha|çok güldük|güldük|sevindim|seviniyorum|neşeli|harika|süper|muhteşem|çok güzel|güzel bir gün|keyifliyim|eğlendik|eğlendim|keyfim yerinde|keyfim yerine geldi|yolunda gitti|yolunda gidiyor|her şey yolunda(?! git)|dünyalar benim|havalara uçuyorum|bayıldım|çok sevindim|gülümsü|terfi aldım|terfi ettim|sınavı geçtim|sınavı kazandım|kabul edildim|mezun oldum|kazandım|başardım|işe girdim|hayalim gerçek/, "mutluluk"],
  ["umut", /umut(?!suz)|umarım|düzelecek|güzel olacak/, "mutluluk"],
  ["heyecan", /heyecan|içim kıpır|kıpır kıpır|sabırsızlan|iple çekiyorum|dört gözle/, "mutluluk"],
  ["huzur", /huzur|içim rahat|sakinim|sakinleştim|dingin/, "mutluluk"],
  ["rahatlama", /rahatla|ferahla|oh be|yük kalktı|kafam rahat|içim rahat|özgürüm|özgür hissed|sınavlar bitti|kendime (vakit|zaman) ayırdım/, "mutluluk"],
  ["minnettarlık", /minnet|şükür|şükred|teşekkür|iyi ki/, "mutluluk"],
  // "idare eder", "fena değil": ne iyi ne kötü, dengede bir gün (kalıp olumsuzluğu kendi içinde taşır)
  ["şöyle böyle", /idare eder|idare ediyor|fena değil|fena sayılmaz|eh işte|şöyle böyle|ne iyi ne kötü|vasat|ortalama bir gün|sıradan bir gün|normal bir gün|normalim|her zamanki gibi|aynı işte|sıkıldım|sıkılıyorum|sıkıcı|can sıkıntısı|bildiğin gibi|durgun bir gün/, "nötr"],
  ["sevgi", /seviyorum|seviyoruz|aşığım|aşık oldum|sevgi dolu/, "mutluluk"], // "sevdiğim dizi" bir his değil, bir nitelemedir
  ["merak", /merak/, "mutluluk"],
  ["cesaret", /cesaret|cesur|göze aldım/, "mutluluk"],
  ["kabul", /kabullen|kabul ettim|olduğu gibi|olan oldu/, "mutluluk"],
  ["sosyal medya", /sosyal medya|instagram|tiktok|twitter|youtube|telefona gömül|ekrana bak/, "etkinlik"],
  ["spor", /spor|koştum|koşu|antrenman|egzersiz|yüzdüm|salona gittim|gym|pilates/, "etkinlik"],
  ["müzik", /müzik dinle|şarkı dinle|müzik yap|şarkı söyle|konsere|gitar çal|piyano çal/, "etkinlik"],
  ["arkadaşlarla vakit", /(arkadaş\S*|dost\S*|ailemle|annemle|babamla|kardeşimle|sevgilimle)\s+(\S+\s+){0,3}?(konuş|buluş|görüş|sohbet|gez|takıl|eğlen|vakit|zaman geçir|kahve|yemeğ|yemek yedi|çıktı|dışarı|sinema|güldü|dertleş)|sohbet ettim|dertleştim|yanımdaydı|yanımdalar|yanımda oldu/, "etkinlik"],
  ["doğa yürüyüşü", /doğada|yürüyüş|yürüdüm|parkta|ormanda|sahilde|deniz kenar/, "etkinlik"],
  ["meditasyon", /meditasyon|yoga/, "etkinlik"],
  ["nefes egzersizi", /nefes egzersiz|derin nefes/, "etkinlik"],
];

// model sınıfı -> sitedeki madde
const CLASS_ITEM = { mutluluk: "mutluluk", üzüntü: "üzüntü", korku: "korku", öfke: "öfke", tiksinme: "tiksinme", şaşırma: "şaşkınlık" };
// olumsuzlanınca modeli düzelten kökler
const CLASS_STEMS = {
  mutluluk: /^(mutlu|sevin|neşe|keyif|iyiy|iyi|güzel|harika|mükemmel|gül)/,
  üzüntü: /^(üzgün|üzül|kederli|hüzün)/,
  korku: /^(kork|endişe|kaygı)/,
  öfke: /^(kız[gd]|sinir|öfke|bağır|azarla|hakaret)/,
};
const CRISIS = /intihar|kendimi öldür|ölmek istiyorum|ölmek isterdim|yaşamak istemiyorum|yaşamanın (bir )?anlamı yok|kendime zarar|hayatıma son|her şeye son vermek|canıma kıy|bileklerimi kes|kendimi as|uyuyup uyanmasam|ölsem (de|keşke|daha iyi)|keşke ölsem|keşke hiç doğmasaydım|ortadan kaybolmak istiyorum/;
const isCrisis = (t) => CRISIS_F.test(fold(trLow(t)));

function trLow(s) { return String(s).replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase(); }
// kural katmanı katlanmış metinle çalışır; model ise özgün metni görür
const NEG_SUFFIX_F = foldRe(NEG_SUFFIX), NEG_WORD_F = foldRe(NEG_WORD), UP_F = foldRe(UP), DOWN_F = foldRe(DOWN), CRISIS_F = foldRe(CRISIS);
const LEX_F = LEX.map(([n, re, fam]) => [n, foldRe(re), fam]);
// Arama için: bir ifadenin sözlükte hangi duygulara karşılık geldiği ("canım sıkkın" → üzüntü). Olumsuzluk dikkate alınmaz.
function lexNames(t) {
  const c = " " + fold(trLow(t).replace(/[^a-zçğıöşüâîû0-9\s]/g, " ").replace(/\s+/g, " ").trim());
  return [...new Set(LEX_F.filter(([, re]) => new RegExp("(^|\\s)(" + re.source + ")").test(c)).map(([n]) => n))];
}
const CLASS_STEMS_F = Object.fromEntries(Object.entries(CLASS_STEMS).map(([k, re]) => [k, foldRe(re)]));

function makeAnalyzer(predict) {
  // Zıtlık bağlaçlarıyla ("ama", "fakat"...) ayrılan parçaları ayrı ayrı analiz edip birleştir:
  // "güzel bir gün değildi ama akşam mutlu oldum" -> üzüntü + mutluluk
  const CONTRAST = /\s*(?:[,;]\s*)?\b(?:ama|fakat|ancak|lakin|yine de|buna r[aâ]ğmen|buna ragmen|[öo]te yandan)\b\s*/i;
  return function analyze(text) {
    const parts = String(text).split(CONTRAST).map((x) => x.trim()).filter(Boolean);
    if (parts.length < 2) return analyzeOne(text);
    const rs = parts.map((x) => analyzeOne(x, true));
    if (rs.some((r) => r.crisis)) return { crisis: true, items: [] };
    if (rs.every((r) => !r.items.length)) return analyzeOne(text); // parçalarda bir şey bulunamadıysa cümlenin bütününe bak
    const merged = new Map();
    rs.forEach((r) => r.items.forEach((it) => { const ex = merged.get(it.n); if (!ex || it.w > ex.w) merged.set(it.n, it); }));
    const items = [...merged.values()].slice(0, 6);
    const probs = {};
    rs.forEach((r) => { for (const k in r.probs) probs[k] = (probs[k] || 0) + r.probs[k] / rs.length; });
    return { crisis: false, items, probs, negNote: rs.some((r) => r.negNote), line: sceneLine(items), comment: commentFor(items) };
  };
  function analyzeOne(text, strict) {
    const low = trLow(text);
    const clean = fold(low.replace(/[^a-zçğıöşüâîû0-9\s]/g, " ").replace(/\s+/g, " ").trim());
    const toks = clean.split(" ").filter(Boolean);
    if (CRISIS_F.test(clean)) return { crisis: true, items: [] };

    // cümleyi "ama/fakat/ancak" ile parçalara böl; son parça biraz daha ağır sayılır
    const found = new Map();
    const intensityAt = (idx) => {
      let w = 3;
      for (let j = Math.max(0, idx - 2); j < idx; j++) { if (UP_F.test(toks[j])) w++; if (DOWN_F.test(toks[j])) w--; }
      return Math.max(1, Math.min(5, w));
    };
    const negatedAt = (idx, stemLen, posOnly) => {
      const t = toks[idx], rest = t.slice(stemLen);
      if (NEG_SUFFIX_F.test(rest)) return true;
      // yalın sıfattan hemen sonra olumsuz fiil: "iyi gitmedi", "mutlu olamıyorum", "iyi uyuyamıyorum"
      // (yalnızca olumlu ifadeler için; "bu kadar iyi hissetmemiştim" ise olumludur)
      if (posOnly && rest.length <= 1 && toks[idx + 1] && NEG_SUFFIX_F.test(toks[idx + 1].slice(2)) && !(toks[idx - 1] === "kadar" && toks[idx - 2] === "bu")) return true;
      // "güzel bir gün değildi", "pek iyi bir hafta değil": olumsuzluk 3 kelimeye kadar sonra gelebilir (bağlaçta durur)
      for (let k = idx + 1; k <= Math.min(toks.length - 1, idx + 3); k++) {
        if (/^(ama|fakat|ancak|ve|cunku|ki|yine|ragmen)$/.test(toks[k])) break;
        if (NEG_WORD_F.test(toks[k])) return true;
      }
      return false;
    };
    // token konumunu bul: kalıbın eşleştiği karakter konumundan hangi kelimede olduğunu çıkar
    const tokenIndexAt = (pos) => { let c = 0; for (let i = 0; i < toks.length; i++) { c += toks[i].length + 1; if (pos < c) return i; } return toks.length - 1; };

    // "ne iyi ne kötü" gibi nötr kalıpların içindeki kelimeler ("kötü") ayrıca duygu sayılmaz
    const nSpans = [];
    LEX_F.filter((x) => x[2] === "nötr").forEach(([, re]) => { for (const m of clean.matchAll(new RegExp(re.source, "g"))) nSpans.push([m.index, m.index + m[0].length]); });
    const inNeutral = (i) => nSpans.some(([a, b]) => i >= a && i < b);
    for (const [name, re, fam] of LEX_F) {
      const pos = fam === "mutluluk";
      // tüm eşleşmelere bak; olumsuzlanmamış ilkini al ("güzel değildi ama mutlu oldum")
      const gre = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
      let m = null, idx = 0;
      for (const mm of clean.matchAll(gre)) {
        if (mm.index > 0 && clean[mm.index - 1] !== " ") continue;
        if (fam !== "nötr" && inNeutral(mm.index)) continue; // kelime ortası değil ("umutluyum" içindeki "mutluyum")
        const endPos = mm.index + mm[0].replace(/\s+$/, "").length;
        const ti = tokenIndexAt(Math.max(mm.index, endPos - 1));
        const stemLen = Math.max(0, endPos - (clean.lastIndexOf(" ", endPos - 1) + 1));
        const si = tokenIndexAt(mm.index), sLen = Math.max(0, Math.min(endPos, mm.index + toks[si].length) - (clean.lastIndexOf(" ", mm.index - 1) + 1));
        const selfNeg = NEG_WORD_F.test(mm[0].split(" ").pop()) || / (degil|yok)\b/.test(mm[0]); // kalıp olumsuzluğu kendisi taşıyorsa ("kontrol bende değil")
        if (fam !== "etkinlik" && fam !== "nötr" && !selfNeg && (negatedAt(ti, Math.min(stemLen, toks[ti].length), pos) || negatedAt(si, Math.min(sLen, toks[si].length), pos))) continue;
        m = mm; idx = ti; break;
      }
      if (!m) continue;
      if (name === "enerjik" && /enerjim yok/.test(clean)) continue;
      found.set(name, { n: name, w: fam === "etkinlik" ? Math.min(2, intensityAt(idx)) : intensityAt(idx), fam, why: m[0].trim() });
    }

    // model
    const r = predict(text);
    const probs = Object.fromEntries(r.classes.map((c, i) => [c, r.probs[i]]));
    // olumsuzlama düzeltmesi
    let negNote = false;
    const negated = new Set();
    const stemHits = (cls) => toks.map((t, i) => { const m = CLASS_STEMS_F[cls].exec(t); return m ? !negatedAt(i, m[0].length, cls === "mutluluk") : null; }).filter((x) => x !== null);
    toks.forEach((t, i) => {
      for (const [cls, re] of Object.entries(CLASS_STEMS_F)) {
        const m = re.exec(t);
        if (m && negatedAt(i, m[0].length, cls === "mutluluk") && !stemHits(cls).includes(true)) {
          negNote = true; negated.add(cls);
          const moved = probs[cls];
          probs[cls] = 0.02;
          if (cls === "mutluluk") probs["üzüntü"] = (probs["üzüntü"] || 0) + moved * 0.8;
        }
      }
    });
    if (/\bmutsuz/.test(clean)) { probs["üzüntü"] += probs.mutluluk; probs.mutluluk = 0.02; }
    const S = Object.values(probs).reduce((a, b) => a + b, 0);
    for (const k in probs) probs[k] /= S;

    const hasCue = toks.some((t) => Object.values(CLASS_STEMS_F).some((re) => re.test(t)) || /^(hisse|hiss|duygu|kendimi|moral|ruh)/.test(t));
    const famPresent = new Set([...found.values()].map((x) => x.fam));
    const emoFound = [...found.values()].some((x) => !["fiziksel", "etkinlik"].includes(x.fam));
    const ranked = Object.entries(probs).sort((a, b) => b[1] - a[1]);
    const globalUp = toks.some((t) => UP_F.test(t)) ? 1 : 0, globalDown = toks.some((t) => DOWN_F.test(t)) ? 1 : 0;
    ranked.slice(0, 2).forEach(([cls, p], rank) => {
      const fam = cls === "tiksinme" || cls === "şaşırma" ? cls : cls;
      if (cls === "nötr" || !CLASS_ITEM[cls]) return; // model v2: nötr bir duygu değildir, listeye eklenmez
      if ((probs["nötr"] || 0) >= 0.5 && !emoFound && !hasCue) return; // model metni nötr buluyorsa duygu uydurma
      if (negated.has(cls)) return; // olumsuzlanan sınıf, normalizasyondan sonra bile önerilmez ("korkmuyorum")
      if (famPresent.has(fam)) return; // daha özel bir madde zaten var (ör. özlem > üzüntü)
      const emoCount = [...found.values()].filter((x) => !["fiziksel", "etkinlik"].includes(x.fam) && !x.model).length;
      const need = (emoCount >= 2 ? 1.1 : emoFound ? 0.8 : found.size ? 0.55 : rank === 0 ? 0.4 : 0.45) + (strict ? 0.3 : 0); // parçalarda model daha temkinli
      if (p < need) return;
      if (negNote && p < 0.5) return;
      if (r.known < 3) return; // model metinden neredeyse hiçbir şey tanımadı
      // TREMO'da "nötr" sınıfı yok; model "markete gittim" gibi olay anlatımlarına da yüksek mutluluk verir.
      // Metinde hiç duygu ipucu yoksa (sözlük, kök ya da "hissediyorum/kendimi" gibi) modelden çok yüksek güven iste.
      if (!emoFound && !hasCue && /\bhava\b|yagmur yag|kar yag|gunes acti|bulutlu/.test(clean)) return; // hava durumu bir duygu değildir ("hava bulutlu")
      // Metinde hiçbir duygu ipucu yoksa: model olumsuz olayları ("patronum beni kovdu") iyi tanır, ama
      // "okula gidiyorum" gibi sıradan cümlelere konu kelimeleri (okul, tatil…) yüzünden %50-65 mutluluk verebilir.
      // Bu yüzden ipucusuz metinde mutluluk için çok daha yüksek güven isteriz.
      if (!emoFound && !hasCue && p < ("nötr" in probs ? (cls === "mutluluk" ? 0.7 : 0.5) : 0.9)) return;
      if (strict && !found.size && !toks.some((t) => Object.values(CLASS_STEMS_F).some((re) => re.test(t)))) return; // duygu sözcüğü olmayan parçada modele tek başına güvenme
      const w = Math.max(1, Math.min(5, (p >= 0.9 ? 4 : p >= 0.65 ? 3 : 2) + globalUp - globalDown));
      found.set(CLASS_ITEM[cls], { n: CLASS_ITEM[cls], w, fam: cls, why: `model: %${Math.round(p * 100)} ${cls}`, model: true });
    });

    // Hiçbir şey bulunamadıysa ve model metni nötr görmüyorsa en olası duyguyu düşük yoğunlukla öner;
    // kişi sonucu görüp yoğunluğu ayarlayabilir ya da "Sonuç yanlış mı?" ile bildirebilir.
    if (!found.size && !strict && "nötr" in probs && probs["nötr"] < 0.4 && toks.length >= 2) {
      const [cls, p] = Object.entries(probs).filter(([c]) => c !== "nötr" && CLASS_ITEM[c] && !negated.has(c)).sort((a, b) => b[1] - a[1])[0] || [];
      if (cls && p >= (!hasCue && cls === "mutluluk" ? 0.7 : 0.35) && toks.length >= 3) found.set(CLASS_ITEM[cls], { n: CLASS_ITEM[cls], w: 2, fam: cls, why: `model: %${Math.round(p * 100)} ${cls} (tahmin)`, model: true });
    }
    // olumlu bir ifade olumsuzlanmış ve başka bir şey yoksa ("hiç gülmedim", "mutlu olamıyorum") hafif bir üzüntü say
    if (!found.size && negated.has("mutluluk")) found.set("üzüntü", { n: "üzüntü", w: 2, fam: "üzüntü", why: "olumsuzlanan olumlu ifade" });
    // Her metne bir sonuç: belirgin bir duygu yoksa kişiyi dengede ("şöyle böyle") sayarız, duygu uydurmayız
    if (!found.size && !strict && toks.length >= 2) found.set("şöyle böyle", { n: "şöyle böyle", w: 2, fam: "nötr", why: "belirgin bir duygu yok", auto: true });
    const items = [...found.values()].slice(0, 6);
    return { crisis: false, items, probs, negNote, line: sceneLine(items), comment: commentFor(items) };
  };
}

const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
function sceneLine(items) {
  if (!items.length) return null;
  const has = (n) => items.some((x) => x.n === n), fam = (f) => items.some((x) => x.fam === f);
  const seed = items.map((x) => x.n.length * x.w).reduce((a, b) => a + b, 0);
  const neg = fam("üzüntü") || fam("korku") || fam("öfke") || fam("tiksinme"), pos = fam("mutluluk");
  if (has("özlem") && has("arkadaşlarla vakit")) return "Uzaklara bakıyorsun, ama yanında biri var.";
  if (has("özlem")) return pick(["Denizde bir kayık; aklın hâlâ kıyıda.", "Uzaklara bakıyorsun; ufuk sisli ama orada."], seed);
  if (has("kalp kırıklığı")) return "Ay çatlak ama hâlâ ışık veriyor.";
  if (has("yalnızlık")) return "Tek bir lamba yanıyor; gece de bir gün biter.";
  if (neg && pos) return pick(["Bulutlar var, ama arasından ışık sızıyor.", "Fırtına dinmek üzere; ufukta açıklık görünüyor."], seed);
  if (fam("öfke")) return "Gök gürlüyor; fırtınalar da geçer.";
  if (fam("korku")) return pick(["Rüzgâr sert esiyor, ama ayakların yerde.", "Gökyüzü huzursuz; sen yine de oradasın."], seed);
  if (fam("üzüntü")) return pick(["Yağmur yağıyor; toprak da böyle yeşerir.", "Bugün gökyüzü ağır, sen de biraz öylesin."], seed);
  if (fam("fiziksel") && !has("yorgunluk") && !has("uykusuzluk") && !has("dinlenmiş") && !has("enerjik")) return "Bedenin bugün biraz yorgun düşmüş; sıcak bir çay ve dinlenme zamanı.";
  if (has("yorgunluk") || has("uykusuzluk")) return "Gün ağır geçti; bu akşam dinlenmeyi hak ediyorsun.";
  if (has("huzur") || has("rahatlama")) return "Deniz durgun, nefesin yavaş.";
  if (has("arkadaşlarla vakit")) return "Yanında biri var; yük paylaşınca hafifliyor.";
  if (pos) return pick(["Güneş bugün içeriden doğuyor.", "Gökyüzü açık, sen de öylesin."], seed);
  if (fam("tiksinme")) return "Hava ağır; temiz bir nefes iyi gelir.";
  if (fam("şaşırma")) return "Gökyüzünde beklenmedik bir renk var.";
  return "Bugün gökyüzü karışık; hepsi senin bir parçan.";
}
function commentFor(items) {
  if (!items.length) return "";
  const fam = (f) => items.some((x) => x.fam === f), has = (n) => items.some((x) => x.n === n);
  const neg = fam("üzüntü") || fam("korku") || fam("öfke") || fam("tiksinme");
  if (neg && fam("mutluluk")) return "Zor bir şeyle iyi bir şeyi aynı günde taşıyorsun; ikisi de gerçek.";
  if (items.length === 1 && items[0].auto) return "Yazdığın metinde belirgin bir duygu ifadesi bulunamadı; bu nedenle dengede sayıldın. Nasıl hissettiğini de yazarsan ölçüm daha doğru olur.";
  if (has("değersizlik")) return "Bu düşünce çok ağır olabilir; ama bir düşünce, gerçeğin kendisi değildir. Seni seven birinin sana ne söyleyeceğini düşün.";
  if (has("özlem")) return "Özlemek, bir şeyin senin için değerli olduğunu gösterir.";
  if (fam("korku")) return "Kaygı, önemsediğin bir şeyin habercisidir. Bir dakikalık nefes egzersizi bile bedenini sakinleştirebilir.";
  if (fam("öfke")) return "Öfke bir sınırın aşıldığını söyler. Ona isim vermek, ilk adımdır.";
  if (fam("üzüntü")) return "Bunu yazman bile önemli; duyguyu adlandırmak yükünü hafifletir.";
  if (fam("fiziksel") && !fam("mutluluk")) return "Bedenin dinlenmek istiyor olabilir; bugün kendine biraz yumuşak davran.";
  if (fam("mutluluk")) return "Bu anı fark etmen güzel; iyi hisleri fark etmek onları büyütür.";
  if (fam("nötr")) return "Sıradan günler de önemli; küçük bir şey bu günü biraz renklendirebilir.";
  return "";
}


/* ===== Düşünce tuzakları (bilişsel çarpıtmalar) =====
   Bilişsel davranışçı terapide (Beck, 1979; Burns, 1980) tanımlanan düşünce kalıpları. Kural tabanlıdır;
   tanı koymaz, yalnızca kişiye düşüncesini yeniden çerçevelemesi için nazik bir soru sorar. */
const TRAPS = [
  { id: "etiket", name: "Kendini etiketleme",
    re: /\b(aptal|salak|beceriksiz|basarisiz|ezik|zavalli|ise yaramaz|degersiz|rezil|kotu)\s?(bir )?(insan|biri|kizim|adamim)?(im|yim|ım|yım)\b|\bben (bir )?(aptal|salak|beceriksiz|basarisiz|ezik|zavalli|degersiz|rezil)|sevilmeyecek (bir )?(insan|biri)|sevilecek biri degil/,
    explain: "Tek bir olayı ya da duyguyu, kim olduğuna dair kalıcı bir etikete dönüştürüyorsun.",
    ask: "Bir arkadaşın aynı cümleyi kendisi için söyleseydi ona ne derdin?" },
  { id: "felaket", name: "Felaketleştirme",
    re: /dunyanin sonu|mahvoldum|mahvold|hayatim bitti|her sey bitti|felaket|daha kotusu olamaz|katlanamam|dayanamam|kaldiramam|bittim/,
    explain: "Zor bir durumu, olabilecek en kötü sonuçmuş gibi görüyorsun.",
    ask: "Gerçekçi olarak en olası sonuç ne? Bir yıl sonra bu durum sana ne kadar önemli gelir?" },
  { id: "fal", name: "Geleceği okuma",
    re: /basaramayacag|beceremeyecek|olmayacak|kotu gececek|kotu bitecek|reddedecek|sevilmeyecek|yalniz kalacag|hep boyle olacak|hicbir sey duzelmeyecek|duzelmeyecek|kesin (kotu|olmaz|kalirim|reddeder)/,
    explain: "Henüz olmamış bir şeyin kötü biteceğinden eminmiş gibi düşünüyorsun.",
    ask: "Bunun tersinin olabileceğine dair bir işaret var mı? Başka hangi sonuçlar mümkün?" },
  { id: "zihin", name: "Zihin okuma",
    re: /benden nefret ediyor|beni sevmiyor|beni istemiyor|bana kizgin|hakkimda kotu dusun|beni aptal san|beni yargiliyor|benimle dalga geciyor|beni umursamiyor|benden sikildi/,
    explain: "Başkalarının ne düşündüğünü, onlara sormadan biliyormuş gibi davranıyorsun.",
    ask: "Bunu kesin olarak nereden biliyorsun? Başka bir açıklaması olabilir mi?" },
  { id: "kisisel", name: "Kişiselleştirme",
    re: /benim yuzumden|benim suclum|benim hatam|hepsi benim|suc bende|hep ben (bozuyorum|mahvediyorum|berbat)/,
    explain: "Birçok nedeni olan bir şeyin bütün sorumluluğunu kendine yüklüyorsun.",
    ask: "Bu durumda senin dışındaki etkenler nelerdi?" },
  { id: "hephic", name: "Ya hep ya hiç düşüncesi",
    re: /tamamen (basarisiz|berbat|mahv|bitti)|her seyi (berbat|mahv|batir)|hicbir seyi (yapamiyorum|beceremiyorum|basaramiyorum)|ya hep ya hic|tam bir (fiyasko|basarisizlik|rezalet|hayal kirikligi)|hicbir ise yaramiyorum/,
    explain: "Durumu yalnızca “tam başarı” ya da “tam başarısızlık” olarak görüyorsun.",
    ask: "Arada ne var? 0 ile 10 arasında bir puan verseydin kaç verirdin?" },
  { id: "genelleme", name: "Aşırı genelleme", negOnly: true,
    re: /\b(hep|her zaman|asla|hicbir zaman|hic kimse|kimse|herkes|hicbir sey|her sey)\b/,
    explain: "“Hep”, “asla”, “kimse” gibi kelimeler tek bir deneyimi kalıcı bir kurala çeviriyor.",
    ask: "Gerçekten “hiç” mi? Bunun böyle olmadığı tek bir an düşünebilir misin?" },
  { id: "meli", name: "“-meli, -malı” cümleleri",
    re: /\w+(meli|mali)(ydim|ydin|yim|ydi)\b|zorundayim|zorundaydim/,
    explain: "Kendine katı kurallar koyuyor, uymadığında kendini suçluyorsun.",
    ask: "“Yapmalıydım” yerine “yapsaydım iyi olurdu” desen nasıl hissettirir?" },
];
// negative: metnin genel tonu olumsuz mu (aşırı genelleme yalnızca olumsuz bağlamda sayılır; "her şey harika" bir tuzak değildir)
function detectTraps(text, negative = true, max = 2) {
  if (isCrisis(text)) return [];
  const low = trLow(text), f = fold(low), out = [];
  for (const t of TRAPS) {
    if (t.negOnly && !negative) continue;
    const m = t.re.exec(f);
    if (!m) continue;
    // alıntıyı özgün metinden al (katlama harf sayısını değiştirmez)
    const a = Math.max(0, low.lastIndexOf(" ", Math.max(0, m.index - 1)) + 1), e0 = low.indexOf(" ", m.index + m[0].length);
    out.push({ id: t.id, name: t.name, quote: String(text).slice(a, e0 < 0 ? undefined : e0).replace(/[.,;!?]+$/, ""), explain: t.explain, ask: t.ask });
    if (out.length >= max) break;
  }
  return out;
}

/* ===== Duygu haritası: Russell'ın (1980) duygu çemberi =====
   Her duyguya değerlik (olumsuz -1 … olumlu +1) ve uyarılma (sakin -1 … enerjik +1) koordinatı. */
const VA = {
  "utanç": [-0.75, -0.2], "değersizlik": [-0.85, -0.35], "suçluluk": [-0.65, 0.05], "umutsuzluk": [-0.85, -0.6], "üzüntü": [-0.75, -0.45],
  "kalp kırıklığı": [-0.8, -0.15], "özlem": [-0.45, -0.25], "hayal kırıklığı": [-0.6, -0.2], "yalnızlık": [-0.7, -0.5], "korku": [-0.65, 0.75],
  "kaygı": [-0.55, 0.65], "kırgınlık": [-0.55, -0.05], "stres": [-0.55, 0.7], "kıskançlık": [-0.5, 0.45], "tiksinme": [-0.7, 0.35], "öfke": [-0.7, 0.85],
  "hastalık": [-0.5, -0.6], "grip": [-0.45, -0.55], "uykusuzluk": [-0.4, -0.3], "baş ağrısı": [-0.45, -0.1], "yorgunluk": [-0.35, -0.75],
  "dinlenmiş": [0.45, -0.4], "enerjik": [0.55, 0.75], "şöyle böyle": [0.0, -0.2], "şaşkınlık": [0.1, 0.8], "cesaret": [0.45, 0.55], "merak": [0.45, 0.45],
  "umut": [0.55, 0.15], "rahatlama": [0.6, -0.55], "kabul": [0.45, -0.45], "heyecan": [0.65, 0.8], "sevgi": [0.85, 0.25], "mutluluk": [0.85, 0.45],
  "minnettarlık": [0.8, -0.05], "huzur": [0.75, -0.75], "sosyal medya": [-0.1, 0.2], "duyguyu yazmak": [0.25, -0.2], "spor": [0.5, 0.7], "müzik": [0.55, 0.3],
  "arkadaşlarla vakit": [0.65, 0.4], "nefes egzersizi": [0.45, -0.65], "doğa yürüyüşü": [0.6, -0.3], "meditasyon": [0.55, -0.8],
};
// items: [{n, w}] ya da duygu adları; ağırlıklı ortalama koordinat
function vaOf(items) {
  let v = 0, a = 0, W = 0;
  for (const it of items) {
    const n = typeof it === "string" ? it : it.n, w = typeof it === "string" ? 1 : (it.w || 1), p = VA[n];
    if (!p) continue;
    v += p[0] * w; a += p[1] * w; W += w;
  }
  return W ? [v / W, a / W] : null;
}
const VA_ZONE = ([v, a]) => (v >= 0 ? (a >= 0 ? "neşeli ve enerjik" : "sakin ve huzurlu") : (a >= 0 ? "gergin ve tetikte" : "durgun ve yorgun"));

/* Bir metni uçtan uca ölçer: duygular -> skaladaki aralıklar -> indeks ve seviye (testler için) */
function measureText(analyze, text) {
  const r = analyze(text);
  if (r.crisis) return { crisis: true, items: [], mid: null, level: null };
  const table = new Map(DEF.flatMap((g) => g.items.map(([n, a, b]) => [n, { a, b }])));
  const picked = r.items.filter((it) => table.has(it.n)).map((it) => ({ n: it.n, w: it.w, ...table.get(it.n) }));
  const sc = score(picked);
  return { crisis: false, items: picked.map((x) => x.n), mid: sc ? sc.mid : null, level: sc ? lvOf(sc.mid) : null };
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { DEF, LV, AVG, score, isAct, lvOf, makeModel, makeAnalyzer, trNormalize, CRISIS, isCrisis, fold, measureText, detectTraps, VA, vaOf, VA_ZONE, lexNames };
}

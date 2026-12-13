/* Duygu haritası: günlükteki ölçümler Russell'ın duygu çemberinde (değerlik × uyarılma) bir rota olarak çizilir. */
const GUN=["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
function drawEmap(){
 const svg=$("emap");if(!svg)return;
 const pts=[...logs].sort((a,b)=>a.t-b.t).slice(-14).map(l=>({l,va:vaOf(l.items||[])})).filter(x=>x.va);
 const demo=pts.length<2;
 const P=demo?[[-.7,-.4],[-.5,.55],[-.1,.3],[.3,-.1],[.55,.35],[.7,-.5]].map((va,i)=>({va,l:{t:Date.now()-(5-i)*864e5,mid:[75,110,230,300,530,610][i]}})):pts;
 const X=v=>300+v*250,Y=a=>300-a*250;
 let g=`<defs><radialGradient id="emg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--alt)"/><stop offset="1" stop-color="var(--soft)"/></radialGradient></defs>
 <circle cx="300" cy="300" r="262" fill="url(#emg)" stroke="var(--line)"/>
 <line x1="38" y1="300" x2="562" y2="300" class="ax"/><line x1="300" y1="38" x2="300" y2="562" class="ax"/>
 <text x="560" y="40" class="qz" text-anchor="end">neşeli · enerjik</text><text x="560" y="572" class="qz" text-anchor="end">sakin · huzurlu</text>
 <text x="40" y="40" class="qz" text-anchor="start">gergin · tetikte</text><text x="40" y="572" class="qz" text-anchor="start">durgun · yorgun</text>
 <text x="300" y="28" class="ex">enerjik</text><text x="300" y="584" class="ex">sakin</text>
 <text x="16" y="304" class="ex" text-anchor="start">olumsuz</text><text x="584" y="304" class="ex" text-anchor="end">olumlu</text>`;
 // yumuşak rota (Catmull-Rom → Bézier)
 const Q=P.map(p=>[X(p.va[0]),Y(p.va[1])]);let d="M"+Q[0].map(n=>n.toFixed(1)).join(",");
 for(let i=0;i<Q.length-1;i++){const p0=Q[i-1]||Q[i],p1=Q[i],p2=Q[i+1],p3=Q[i+2]||p2,k=.18;
  d+=` C${(p1[0]+(p2[0]-p0[0])*k).toFixed(1)},${(p1[1]+(p2[1]-p0[1])*k).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])*k).toFixed(1)},${(p2[1]-(p3[1]-p1[1])*k).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`}
 g+=`<path d="${d}" class="route${demo?" demo":""}" pathLength="1"/>`;
 P.forEach((p,i)=>{const last=i===P.length-1,dt=new Date(p.l.t),o=.35+.65*(i+1)/P.length;
  g+=`<circle cx="${X(p.va[0]).toFixed(1)}" cy="${Y(p.va[1]).toFixed(1)}" r="${last?11:7}" class="pt${last?" last":""}${demo?" demo":""}" style="opacity:${demo?.45:o.toFixed(2)}"><title>${dt.toLocaleDateString("tr-TR",{day:"numeric",month:"long"})} · ${p.l.mid} · ${lvOf(p.l.mid)}${p.l.items?" · "+p.l.items.join(", "):""}</title></circle>`});
 if(demo)g+=`<text x="300" y="330" class="demoTxt">örnek rota</text>`;
 svg.innerHTML=g;
 const path=svg.querySelector(".route");if(path&&!matchMedia("(prefers-reduced-motion: reduce)").matches){path.style.animation="none";void path.getBoundingClientRect();path.style.animation=""}
 $("emapTxt").textContent=demo?"Ölçümlerini kaydettikçe burada kendi rotan çizilecek. Bu gördüğün bir örnek.":emapSentence(pts);
}
// Sayıya gelen iyelik eki, sayının okunuşuna göre: 1'i, 2'si, 3'ü, 4'ü, 5'i, 6'sı, 7'si, 8'i, 9'u, 10'u, 20'si, 30'u, 40'ı, 50'si, 60'ı, 70'i, 80'i, 90'ı, 100'ü
function iyelik(n){n=Math.abs(n);const d=n%10,t=Math.floor(n/10)%10;const E={1:"i",2:"si",3:"ü",4:"ü",5:"i",6:"sı",7:"si",8:"i",9:"u"},T={1:"u",2:"si",3:"u",4:"ı",5:"si",6:"ı",7:"i",8:"i",9:"ı"};if(d)return E[d];if(t)return T[t];return n%1000===0&&n?"i":"ü"}
function emapSentence(pts){
 const last=pts.slice(-7),zones={};last.forEach(p=>{const z=VA_ZONE(p.va);zones[z]=(zones[z]||0)+1});
 const [topZ,topN]=Object.entries(zones).sort((a,b)=>b[1]-a[1])[0];
 let s=topN===last.length?`Son ${last.length} ölçümünün hepsi “${topZ}” bölgesinde.`:`Son ${last.length} ölçümünün ${topN}'${iyelik(topN)} “${topZ}” bölgesinde.`;
 const cur=pts[pts.length-1].va,prev=pts[pts.length-2].va,dv=cur[0]-prev[0];
 if(Math.abs(dv)>=.25)s+=dv>0?" Son ölçümünde olumlu tarafa doğru ilerledin.":" Son ölçümünde olumsuz tarafa kaydın; bu da geçecek.";
 if(pts.length>=6){const by={};pts.forEach(p=>{const d=new Date(p.l.t).getDay();(by[d]=by[d]||[]).push(p.va[0])});
  const avg=pts.reduce((s,p)=>s+p.va[0],0)/pts.length;let worst=null;
  for(const [d,a] of Object.entries(by)){if(a.length<2)continue;const m=a.reduce((x,y)=>x+y,0)/a.length;if(m<avg-.25&&(!worst||m<worst[1]))worst=[d,m]}
  if(worst)s+=` ${GUN[worst[0]]} günleri genelde ortalamandan daha zorlu geçiyor.`}
 return s}

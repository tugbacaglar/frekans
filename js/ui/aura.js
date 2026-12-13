/* Aura kartı: çizim ve paylaşım */
const STOPS=[[0,"#2d2463"],[.14,"#5b3596"],[.26,"#a8318f"],[.36,"#e8457f"],[.48,"#f2875f"],[.62,"#f8c64a"],[.8,"#cde86a"],[1,"#ffffff"]];
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function colAt(v){const t=Math.max(0,Math.min(1,v/800));for(let i=1;i<STOPS.length;i++){if(t<=STOPS[i][0]){const[a,ca]=STOPS[i-1],[b,cb]=STOPS[i],k=(t-a)/(b-a),x=hx(ca),y=hx(cb);return x.map((q,j)=>Math.round(q+(y[j]-q)*k))}}return[255,255,255]}
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
function hash(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let s=seed||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%100000)/100000}}
const SAMPLE_AURA={mid:262,lvl:"Tarafsızlık",items:[{n:"özlem",a:70,b:110,w:3},{n:"umut",a:300,b:350,w:2},{n:"arkadaşlarla vakit",a:350,b:450,w:4},{n:"müzik",a:350,b:450,w:2}],t:0,sample:true,line:"Uzaklara bakıyorsun, ama yanında biri var."};
function auraModel(){
 if(!cur)return SAMPLE_AURA;
 return{mid:cur.mid,lvl:lvOf(cur.mid),items:[...picked.values()],t:auraSeed,line:auraLine};
}
let auraSeed=Date.now();
const SYM={"üzüntü":"rain","umutsuzluk":"rain","kalp kırıklığı":"crack","kırgınlık":"crack","özlem":"boat","yalnızlık":"lamp","korku":"thorns","kaygı":"swirl","stres":"storm","öfke":"lightning","kıskançlık":"storm","utanç":"headcloud","suçluluk":"headcloud","hayal kırıklığı":"fallen","grip":"tea","hastalık":"tea","baş ağrısı":"tea","yorgunluk":"fog","uykusuzluk":"fog","dinlenmiş":"clear","enerjik":"kite","cesaret":"birds","umut":"birds","merak":"constellation","rahatlama":"waves","kabul":"tree","doğa yürüyüşü":"tree","heyecan":"fireworks","sevgi":"hearts","mutluluk":"flowers","minnettarlık":"lanterns","huzur":"lotus","meditasyon":"lotus","sosyal medya":"screens","duyguyu yazmak":"letters","spor":"path","müzik":"notes","arkadaşlarla vakit":"friend","nefes egzersizi":"breath"};
const SYMK=[["yağmur","rain"],["ağla","rain"],["yas","rain"],["kork","thorns"],["panik","swirl"],["endişe","swirl"],["sinir","lightning"],["kız","lightning"],["yalnız","lamp"],["özle","boat"],["hasret","boat"],["yorg","fog"],["uyku","fog"],["hasta","tea"],["ağrı","tea"],["sev","hearts"],["aşk","hearts"],["mutlu","flowers"],["neşe","flowers"],["sevin","flowers"],["huzur","lotus"],["sakin","waves"],["umut","birds"],["merak","constellation"],["heyecan","fireworks"],["minnet","lanterns"],["şükür","lanterns"],["arkadaş","friend"],["aile","friend"],["müzik","notes"],["doğa","tree"],["spor","path"],["koş","path"],["telefon","screens"],["ekran","screens"]];
function symOf(it){if(SYM[it.n])return SYM[it.n];const k=SYMK.find(([a])=>it.n.includes(a));return k?k[1]:((it.a+it.b)/2<200?"cloud":"sparkle")}
const LINES=[[0,"Fırtına dinecek; sen sadece sığınacak bir yer bul."],[125,"Bulutlar ağır, ama gökyüzü hâlâ orada."],[200,"Ufukta ince bir ışık var; adım adım."],[350,"İçinde açık bir gökyüzü var bugün."],[500,"Işık bugün içeriden geliyor."]];
let auraLine=null;
function skyCols(v){if(v<125)return["#07061a","#1c1636","#33264a"];if(v<200)return["#141230","#3b2f57","#7a5f84"];if(v<350)return["#232458","#a65d8a","#f2a27f"];if(v<500)return["#3d5fc4","#9fb7f0","#f9d9a0"];return["#ff8fb0","#ffc59e","#fff0c2"]}
function cloud(c,x,y,r,col){c.fillStyle=col;c.beginPath();[[0,0,1],[-.9,.25,.7],[.9,.25,.75],[-.4,-.35,.75],[.45,-.3,.65]].forEach(([dx,dy,k])=>{c.moveTo(x+dx*r+r*k,y+dy*r);c.arc(x+dx*r,y+dy*r,r*k,0,Math.PI*2)});c.fill()}
function heart(c,x,y,s){c.beginPath();c.moveTo(x,y+s*.3);c.bezierCurveTo(x,y,x-s*.5,y,x-s*.5,y+s*.3);c.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s);c.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.3);c.bezierCurveTo(x+s*.5,y,x,y,x,y+s*.3);c.fill()}
function person(c,x,y,pose,sc){
 c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle="#0c050b";c.strokeStyle="rgba(255,255,255,.28)";c.lineWidth=1.2;
 c.beginPath();
 if(pose==="up"){c.arc(0,-62,10,0,Math.PI*2);c.moveTo(-9,-50);c.lineTo(9,-50);c.lineTo(7,-18);c.lineTo(10,0);c.lineTo(3,0);c.lineTo(0,-16);c.lineTo(-3,0);c.lineTo(-10,0);c.lineTo(-7,-18);c.closePath();c.moveTo(-8,-48);c.lineTo(-26,-74);c.lineTo(-22,-76);c.lineTo(-4,-52);c.moveTo(8,-48);c.lineTo(26,-74);c.lineTo(22,-76);c.lineTo(4,-52)}
 else if(pose==="down"){c.arc(4,-30,9,0,Math.PI*2);c.moveTo(-12,0);c.quadraticCurveTo(-14,-30,2,-38);c.quadraticCurveTo(16,-30,14,-14);c.lineTo(20,-10);c.lineTo(18,0);c.closePath()}
 else{c.arc(0,-40,9.5,0,Math.PI*2);c.moveTo(-11,0);c.quadraticCurveTo(-13,-26,0,-30);c.quadraticCurveTo(13,-26,11,-10);c.lineTo(24,-14);c.lineTo(26,-6);c.lineTo(14,0);c.closePath()}
 c.fill();c.stroke();c.restore();
}
function drawAura(ctx,W,H,time,m){
 if(typeof drawArcana==="function"){drawArcana(ctx,W,H,time,m);return} // on beş sembollü kartlar: js/ui/aura-arcana.js
 const t=time,v=m.mid,R=rng(hash(m.items.map(i=>i.n).join("|"))+1);
 const syms={};m.items.forEach(it=>{const s=symOf(it);syms[s]=Math.max(syms[s]||0,it.w)});
 const has=s=>syms[s]||0;
 ctx.save();ctx.scale(W/540,H/960);const c=ctx,HZ=560;
 // gökyüzü
 const sk=skyCols(v),g=c.createLinearGradient(0,0,0,HZ);g.addColorStop(0,sk[0]);g.addColorStop(.6,sk[1]);g.addColorStop(1,sk[2]);c.fillStyle=g;c.fillRect(0,0,540,960);
 const night=v<250;
 if(night||has("constellation")){const SR=rng(9);for(let i=0;i<70;i++){const x=SR()*540,y=SR()*480,a=(night?.6:.25)*(.5+.5*Math.sin(t*1.5+i));c.fillStyle=`rgba(255,255,255,${a})`;c.fillRect(x,y,1.6,1.6)}}
 // güneş / ay
 const moon=night||has("crack");
 if(!night){const sy=HZ-Math.min(1,(v-250)/400)*380,sr=has("clear")?54:44,gg=c.createRadialGradient(400,sy,0,400,sy,sr*5);gg.addColorStop(0,"rgba(255,236,180,.95)");gg.addColorStop(.2,"rgba(255,214,140,.5)");gg.addColorStop(1,"rgba(255,214,140,0)");c.fillStyle=gg;c.fillRect(0,0,540,HZ);c.fillStyle="#fff3d1";c.beginPath();c.arc(400,sy,sr,0,Math.PI*2);c.fill()}
 if(moon){const mx=night?395:110,my=night?150:120,mr=night?38:24;const mg=c.createRadialGradient(mx,my,0,mx,my,mr*3.5);mg.addColorStop(0,"rgba(230,225,255,.35)");mg.addColorStop(1,"rgba(230,225,255,0)");c.fillStyle=mg;c.fillRect(mx-mr*4,my-mr*4,mr*8,mr*8);c.save();c.beginPath();c.arc(mx,my,mr,0,Math.PI*2);c.clip();c.fillStyle="#efeaff";c.fillRect(mx-mr,my-mr,mr*2,mr*2);c.fillStyle=g;c.beginPath();c.arc(mx+mr*.45,my-mr*.2,mr*.88,0,Math.PI*2);c.fill();c.restore();
  if(has("crack")){c.strokeStyle=g;c.lineWidth=3;c.beginPath();c.moveTo(mx-mr*.75,my-mr*.7);c.lineTo(mx-mr*.35,my-mr*.15);c.lineTo(mx-mr*.8,my+mr*.15);c.lineTo(mx-mr*.4,my+mr*.75);c.stroke()}}
 // gökyüzü sembolleri
 if(has("constellation")){const pts=[[70,90],[120,60],[170,110],[150,170],[95,190],[60,150]];c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=1;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.stroke();pts.forEach(p=>{c.fillStyle="#fff";c.beginPath();c.arc(p[0],p[1],2.6,0,Math.PI*2);c.fill()})}
 if(has("storm")||has("lightning")){const n=2+has("storm")+has("lightning");for(let i=0;i<n;i++){const x=(i*157+(t*6*(i%2?1:-1)))%640-50;cloud(c,x,70+(i%3)*45,40+(i%2)*14,"rgba(28,20,40,.88)")}
  if(has("lightning")&&Math.sin(t*2.3)>.92){c.fillStyle="rgba(255,255,255,.18)";c.fillRect(0,0,540,960);c.strokeStyle="#fff6c9";c.lineWidth=3;c.beginPath();c.moveTo(250,110);c.lineTo(228,200);c.lineTo(256,200);c.lineTo(226,300);c.stroke()}}
 if(has("cloud")){cloud(c,140+Math.sin(t*.2)*20,200,32,"rgba(120,110,140,.6)")}
 if(has("swirl")){c.strokeStyle="rgba(220,210,255,.35)";c.lineWidth=2;for(let k=0;k<1+has("swirl");k++){const cx=120+k*150,cy=180+(k%2)*80;c.beginPath();for(let a=0;a<14;a+=.2){const r=a*3.2,x=cx+Math.cos(a+t*.8)*r,y=cy+Math.sin(a+t*.8)*r*.7;a?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}}
 if(has("birds")){c.strokeStyle=night?"#d8d0ff":"#3a1c3a";c.lineWidth=2.2;for(let i=0;i<2+has("birds");i++){const x=((80+i*70+t*18)%640)-50,y=150+i*28+Math.sin(t+i)*6,f=6*Math.sin(t*6+i);c.beginPath();c.moveTo(x-10,y-f);c.quadraticCurveTo(x-4,y-2,x,y+2);c.quadraticCurveTo(x+4,y-2,x+10,y-f);c.stroke()}}
 if(has("kite")){const kx=420+Math.sin(t*.9)*16,ky=230+Math.cos(t*.7)*10;c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=1;c.beginPath();c.moveTo(kx,ky+34);c.quadraticCurveTo(360,480,306,600);c.stroke();c.fillStyle="#e8457f";c.beginPath();c.moveTo(kx,ky-30);c.lineTo(kx+22,ky);c.lineTo(kx,ky+34);c.lineTo(kx-22,ky);c.closePath();c.fill();c.strokeStyle="#f8c64a";c.beginPath();c.moveTo(kx,ky-30);c.lineTo(kx,ky+34);c.moveTo(kx-22,ky);c.lineTo(kx+22,ky);c.stroke()}
 if(has("fireworks")){["#f8c64a","#e8457f","#cde86a"].slice(0,1+has("fireworks")/2|0||1).forEach((col,i)=>{const ph=(t*.5+i*.37)%1,x=130+i*150,y=130+i*40,r=ph*70;c.strokeStyle=col;c.globalAlpha=1-ph;c.lineWidth=2;for(let k=0;k<14;k++){const a=k/14*Math.PI*2;c.beginPath();c.moveTo(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke()}c.globalAlpha=1})}
 if(has("screens")){for(let i=0;i<2+has("screens");i++){const x=60+i*90+Math.sin(t*.6+i)*8,y=110+(i%2)*90+Math.cos(t*.5+i)*8;c.fillStyle="rgba(140,190,255,.18)";c.fillRect(x-6,y-6,40,62);c.fillStyle="rgba(170,210,255,.55)";c.fillRect(x,y,28,50)}}
 if(has("lanterns")){for(let i=0;i<3+has("lanterns")*2;i++){const LR=rng(i+5),x=60+LR()*420,y=((LR()*500-t*14)%520+520)%520+20,lg=c.createRadialGradient(x,y,0,x,y,26);lg.addColorStop(0,"rgba(255,200,110,.6)");lg.addColorStop(1,"rgba(255,200,110,0)");c.fillStyle=lg;c.fillRect(x-26,y-26,52,52);c.fillStyle="#ffcf7a";c.beginPath();c.moveTo(x-7,y-10);c.lineTo(x+7,y-10);c.lineTo(x+9,y+10);c.lineTo(x-9,y+10);c.closePath();c.fill()}}
 if(has("letters")){c.fillStyle="rgba(255,255,255,.75)";for(let i=0;i<4;i++){const x=90+i*100+Math.sin(t+i)*10,y=300-((t*10+i*60)%220);c.save();c.translate(x,y);c.rotate(Math.sin(t*.7+i)*.4);c.fillRect(-9,-12,18,24);c.restore()}}
 if(has("rain")){c.strokeStyle="rgba(190,200,255,.38)";c.lineWidth=1.3;c.beginPath();const RR=rng(3);for(let i=0;i<30+has("rain")*25;i++){const x=RR()*560,y=(RR()*700+t*260*(.7+RR()*.5))%700;c.moveTo(x,y);c.lineTo(x-3,y+16)}c.stroke()}
 // deniz
 const sg=c.createLinearGradient(0,HZ,0,720);sg.addColorStop(0,sk[2]);sg.addColorStop(1,sk[0]);c.globalAlpha=.85;c.fillStyle=sg;c.fillRect(0,HZ,540,180);c.globalAlpha=1;
 c.strokeStyle=night?"rgba(230,225,255,.35)":"rgba(255,240,200,.55)";c.lineWidth=2;for(let i=0;i<9;i++){const y=HZ+8+i*12,w=40-i*2+Math.sin(t*1.5+i)*10;c.beginPath();c.moveTo((night?395:400)-w,y);c.lineTo((night?395:400)+w,y);c.stroke()}
 if(has("waves")){c.strokeStyle="rgba(255,255,255,.3)";c.lineWidth=1.5;for(let i=0;i<5;i++){c.beginPath();const y=HZ+20+i*22;for(let x=0;x<=540;x+=10)c.lineTo(x,y+Math.sin(x/30+t+i)*3);c.stroke()}}
 if(has("boat")){const bx=60+((t*9)%380),by=HZ+36+Math.sin(t*1.6)*3;c.fillStyle="#f5efe6";c.beginPath();c.moveTo(bx-26,by);c.lineTo(bx+26,by);c.lineTo(bx+16,by+12);c.lineTo(bx-16,by+12);c.closePath();c.fill();c.beginPath();c.moveTo(bx,by-30);c.lineTo(bx+16,by);c.lineTo(bx-14,by);c.closePath();c.fill()}
 if(has("lotus")){const lx=170,ly=HZ+52+Math.sin(t)*2;c.fillStyle="#ffb3cb";[-2,-1,0,1,2].forEach(k=>{c.save();c.translate(lx,ly);c.rotate(k*.38);c.beginPath();c.ellipse(0,-12,7,15,0,0,Math.PI*2);c.fill();c.restore()});c.fillStyle="rgba(120,200,160,.6)";c.beginPath();c.ellipse(lx,ly+4,30,6,0,0,Math.PI*2);c.fill()}
 if(has("fog")){for(let i=0;i<3+has("fog");i++){const y=HZ-40+i*40,x=((t*10*(i%2?1:-1))%540+540)%540;const fg=c.createLinearGradient(0,y-18,0,y+18);fg.addColorStop(0,"rgba(220,215,235,0)");fg.addColorStop(.5,"rgba(220,215,235,.22)");fg.addColorStop(1,"rgba(220,215,235,0)");c.fillStyle=fg;c.fillRect(x-540,y-18,1080,36)}}
 // tepe
 c.fillStyle="#170a15";c.beginPath();c.moveTo(0,705);c.quadraticCurveTo(150,640,300,640);c.quadraticCurveTo(440,640,540,690);c.lineTo(540,960);c.lineTo(0,960);c.closePath();c.fill();
 c.strokeStyle="rgba(255,255,255,.12)";c.lineWidth=1.5;c.beginPath();c.moveTo(0,705);c.quadraticCurveTo(150,640,300,640);c.quadraticCurveTo(440,640,540,690);c.stroke();
 if(has("path")){c.strokeStyle="rgba(248,198,74,.55)";c.setLineDash([8,8]);c.lineWidth=3;c.beginPath();c.moveTo(60,960);c.bezierCurveTo(250,860,120,760,290,648);c.stroke();c.setLineDash([])}
 if(has("tree")){const tx=455,ty=672;c.fillStyle="#0c050b";c.fillRect(tx-4,ty-70,8,70);[[0,-95,34],[-24,-78,24],[24,-80,26],[0,-120,22]].forEach(([dx,dy,r])=>{c.fillStyle="#2c5a4c";c.beginPath();c.arc(tx+dx,ty+dy,r,0,Math.PI*2);c.fill()});const TR=rng(4);c.fillStyle="#ffb3cb";for(let i=0;i<10;i++){c.beginPath();c.arc(tx-34+TR()*68,ty-140+TR()*70,2.6,0,Math.PI*2);c.fill()}}
 if(has("lamp")){const lx=120,ly=670;c.fillStyle="#0c050b";c.fillRect(lx-2,ly-86,4,86);c.fillRect(lx-2,ly-86,18,4);const lg=c.createRadialGradient(lx+14,ly-78,0,lx+14,ly-78,70);lg.addColorStop(0,"rgba(255,214,140,.55)");lg.addColorStop(1,"rgba(255,214,140,0)");c.fillStyle=lg;c.fillRect(lx-60,ly-150,150,150);c.fillStyle="#ffe2a3";c.beginPath();c.arc(lx+14,ly-78,5,0,Math.PI*2);c.fill()}
 if(has("thorns")){c.fillStyle="#08030a";[[40,720],[500,710],[90,700]].forEach(([x,y])=>{c.beginPath();c.moveTo(x-30,y+20);for(let k=0;k<7;k++){c.lineTo(x-30+k*10+5,y-18-(k%2)*10);c.lineTo(x-30+k*10+10,y+4)}c.lineTo(x+40,y+20);c.closePath();c.fill()})}
 if(has("flowers")){const FR=rng(11);for(let i=0;i<5+has("flowers")*2;i++){const x=40+FR()*460,y=700+FR()*30-(Math.abs(x-300)<120?50:0)+ (x<150?20:0),col=["#ffb3cb","#f8c64a","#e8457f","#fff"][i%4],sw=Math.sin(t*1.2+i)*2;c.strokeStyle="#2c5a4c";c.lineWidth=1.6;c.beginPath();c.moveTo(x,y+18);c.lineTo(x+sw,y);c.stroke();c.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*Math.PI*2;c.beginPath();c.arc(x+sw+Math.cos(a)*4.5,y+Math.sin(a)*4.5,3.4,0,Math.PI*2);c.fill()}c.fillStyle="#f8c64a";c.beginPath();c.arc(x+sw,y,2.4,0,Math.PI*2);c.fill()}}
 if(has("fallen")){c.save();c.translate(420,700);c.rotate(.9);c.fillStyle="rgba(232,69,127,.7)";c.beginPath();c.moveTo(0,-20);c.lineTo(14,0);c.lineTo(0,22);c.lineTo(-14,0);c.closePath();c.fill();c.restore();c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=1;c.beginPath();c.moveTo(420,712);c.bezierCurveTo(380,740,460,750,400,760);c.stroke()}
 // kişi
 const pose=has("headcloud")?"down":v>=400&&!has("friend")?"up":"sit";
 person(c,290,644,pose,1);
 if(has("friend"))person(c,326,646,"sit",.9);
 if(has("headcloud")){cloud(c,294,560+Math.sin(t)*3,16,"rgba(40,30,55,.9)");c.strokeStyle="rgba(190,200,255,.5)";c.lineWidth=1.2;c.beginPath();for(let i=0;i<5;i++){const x=280+i*7,y=575+((t*40+i*9)%30);c.moveTo(x,y);c.lineTo(x-1,y+6)}c.stroke()}
 if(has("tea")){const cx=262,cy=644;c.fillStyle="#f5efe6";c.fillRect(cx-8,cy-14,14,14);c.strokeStyle="#f5efe6";c.lineWidth=2;c.beginPath();c.arc(cx+8,cy-8,4,-Math.PI/2,Math.PI/2);c.stroke();c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=1.4;for(let k=0;k<2;k++){c.beginPath();for(let y=0;y<26;y+=2)c.lineTo(cx-3+k*5+Math.sin(y/4+t*2+k)*3,cy-18-y);c.stroke()}}
 if(has("hearts")){c.fillStyle="#ff6f9f";for(let i=0;i<2+has("hearts");i++){const ph=((t*.25+i*.3)%1);c.globalAlpha=1-ph;heart(c,300+Math.sin(t+i*2)*24,600-ph*170,10+i*2);c.globalAlpha=1}}
 if(has("notes")){c.fillStyle="rgba(255,255,255,.8)";c.font="22px Georgia, serif";for(let i=0;i<3;i++){const ph=((t*.2+i*.33)%1);c.globalAlpha=1-ph;c.fillText(i%2?"♪":"♫",250+i*30+Math.sin(t+i)*8,590-ph*120);c.globalAlpha=1}}
 if(has("breath")){for(let i=0;i<3;i++){const ph=((t*.25+i/3)%1);c.strokeStyle=`rgba(255,255,255,${.35*(1-ph)})`;c.lineWidth=1.5;c.beginPath();c.arc(292,610,20+ph*90,0,Math.PI*2);c.stroke()}}
 if(has("sparkle")){const PR=rng(21);for(let i=0;i<10;i++){const x=PR()*540,y=PR()*520,a=.5+.5*Math.sin(t*2+i);c.fillStyle=`rgba(255,250,220,${a})`;c.beginPath();c.moveTo(x,y-6);c.lineTo(x+1.5,y);c.lineTo(x,y+6);c.lineTo(x-1.5,y);c.closePath();c.fill();c.beginPath();c.moveTo(x-6,y);c.lineTo(x,y+1.5);c.lineTo(x+6,y);c.lineTo(x,y-1.5);c.closePath();c.fill()}}
 // metin
 c.fillStyle="#fff";c.textAlign="left";c.font="700 24px -apple-system, SF Pro Display, Inter, system-ui, sans-serif";c.fillText("frekans",32,52);c.fillStyle="#e8457f";c.fillText(".",32+c.measureText("frekans").width,52);
 c.fillStyle="rgba(255,255,255,.8)";c.font='500 14px -apple-system, SF Pro Text, Inter, system-ui, sans-serif';c.textAlign="right";c.fillText(m.sample?"örnek":new Date(m.t).toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}),508,50);c.textAlign="left";
 const line=(m.line||LINES.filter(l=>l[0]<=v).pop()[1]);c.fillStyle="#fff";c.font="600 22px -apple-system, SF Pro Display, Inter, system-ui, sans-serif";
 const words=line.split(" "),ls=[];let cl="";words.forEach(w=>{const tt=cl?cl+" "+w:w;if(c.measureText(tt).width>470&&cl){ls.push(cl);cl=w}else cl=tt});ls.push(cl);
 ls.slice(0,2).forEach((l,i)=>c.fillText(l,34,752+i*30));
 c.fillStyle="rgba(255,255,255,.65)";c.font='500 14px -apple-system, SF Pro Text, Inter, system-ui, sans-serif';c.fillText("Bugünkü frekansım",34,826);
 c.fillStyle="#fff";c.font="700 76px -apple-system, SF Pro Display, Inter, system-ui, sans-serif";c.fillText(String(v),30,896);const nw=c.measureText(String(v)).width;
 c.fillStyle="#ff8fb4";c.font="700 26px -apple-system, SF Pro Display, Inter, system-ui, sans-serif";c.fillText(m.lvl,30+nw+14,894);
 c.fillStyle="rgba(255,255,255,.6)";c.font='500 13px -apple-system, SF Pro Text, Inter, system-ui, sans-serif';let il=m.items.map(i=>i.n).join(" · ");const full=il;while(c.measureText(il).width>470&&il.length>4)il=il.slice(0,-2);if(il!==full)il+="…";c.fillText(il,34,930);
 ctx.restore();
}

const acv=$("auraCv"),actx=acv.getContext("2d");
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
let aVis=false;new IntersectionObserver(e=>{aVis=e[0].isIntersecting}).observe(acv);
(function loop(ts){if(aVis||still)drawAura(actx,540,960,still?0:ts/1000,auraModel());if(!still)requestAnimationFrame(loop)})(0);
function auraBlob(){return arcanaFonts.then(()=>new Promise(res=>{const c=document.createElement("canvas");c.width=1080;c.height=1920;drawAura(c.getContext("2d"),1080,1920,0,auraModel());c.toBlob(res,"image/png")}))}
$("auraDl").addEventListener("click",async()=>{
 const b=await auraBlob();if(!b)return;
 try{const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=`frekans-aura-${cur?cur.mid:"ornek"}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);$("auraMsg").textContent="Kart indirildi. Instagram hikâyene ekleyebilirsin."}catch(e){showImg(b)}
});
let lastUrl=null;
function showImg(b){if(lastUrl)URL.revokeObjectURL(lastUrl);lastUrl=URL.createObjectURL(b);$("aimg").innerHTML=`<span class="hint">Görsele basılı tut ya da sağ tıklayıp kaydet:</span><img alt="Aura hikâye kartı" src="${lastUrl}">`}
{const probe=new File([new Blob(["x"],{type:"image/png"})],"a.png",{type:"image/png"});
 if(navigator.share&&navigator.canShare&&navigator.canShare({files:[probe]}))$("auraShare").hidden=false;}
$("auraShare").addEventListener("click",async()=>{
 const b=await auraBlob();if(!b)return;
 const f=new File([b],`frekans-${cur?cur.mid:"aura"}.png`,{type:"image/png"});
 try{await navigator.share({files:[f],title:"Şu an frekansım kaç?",text:`Bugünkü frekansım ${cur?cur.mid:""} · ${cur?lvOf(cur.mid):""}. Seninki kaç? https://frekans-sandy.vercel.app`})}catch(e){if(e&&e.name!=="AbortError")showImg(b)}
});
$("auraImg").addEventListener("click",async()=>{const b=await auraBlob();if(b)showImg(b)});
function auraUI(){const on=!!cur;$("auraLock").hidden=on;$("auraH").textContent=on?"Bugünkü auran":"Aura kartın";$("auraDl").disabled=$("auraImg").disabled=$("auraShare").disabled=!on;$("auraMsg").textContent=on?"Bu aura şu anki ölçümünden üretildi. Kart 1080×1920, hikâye boyutunda.":"Aura kartını görmek için önce frekansını ölçmen gerekiyor.";if(on)auraSeed=Date.now();homeAura()}
// Ana sayfadaki aura bölümü: ölçüm yapılmışsa kişinin kendi kartı doğrudan görünür; yoksa örnek kart ve bağlantı kalır
/* Ölçüm yokken ana sayfada yeni kartlardan örnekler sırayla döner */
const HOME_SAMPLES=[[90,"Keder",["kalp kırıklığı"]],[150,"Korku",["yalnızlık","özlem"]],[260,"Tarafsızlık",["umut","arkadaşlarla vakit"]],[420,"Akıl",["enerjik","heyecan"]],[560,"Sevgi",["huzur","minnettarlık"]],[100,"Öfke",["öfke","stres"]],[280,"Tarafsızlık",["kabul","merak"]],[620,"Sevgi",["mutluluk","arkadaşlarla vakit"]],[170,"Korku",["kaygı"]],[440,"Akıl",["merak","odak"]]];
let homeIx=0,homeTimer=null;
function homeSample(cv){const[mid,lvl,ns]=HOME_SAMPLES[homeIx%HOME_SAMPLES.length];homeIx++;arcanaFonts.then(()=>{if(cur)return;drawAura(cv.getContext("2d"),540,960,0,{mid,lvl,items:ns.map(n=>({n,w:1})),t:0,sample:true})})}
function homeAura(){const cv=$("hAura");if(!cv)return;
 if(!cur){$("hs3").textContent="Ruh hâlin kadim bir sembole dönüşsün";$("hAuraP").textContent="Frekansın ve baskın duygun, Kintsugi’den Kızılelma’ya on beş mitolojik karttan birini seçer. Burada örnekler dönüyor; ölçüm yaptığında senin kartın belirir.";$("hAuraL").textContent="Aura kartını gör →";
  if(!homeTimer){homeSample(cv);if(!matchMedia("(prefers-reduced-motion: reduce)").matches)homeTimer=setInterval(()=>{if(document.hidden)return;cv.style.opacity=0;setTimeout(()=>{homeSample(cv);cv.style.opacity=1},380)},4200)}return}
 if(homeTimer){clearInterval(homeTimer);homeTimer=null;cv.style.opacity=1}
 arcanaFonts.then(()=>drawAura(cv.getContext("2d"),540,960,0,auraModel()));
 $("hs3").textContent="Bu senin bugünkü auran";$("hAuraP").textContent="Frekansın ve baskın duygun, on beş kadim sembolden birine dönüştü. Her kartın bir hikâyesi var.";$("hAuraL").textContent="Kartı indir ve paylaş →"}


$("auraGo").addEventListener("click",e=>{e.preventDefault();go("olc");setTimeout(()=>{$("txt").focus();$("txt").scrollIntoView({behavior:"smooth",block:"center"})},150)});

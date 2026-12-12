/* İç hava durumu: sonuca göre gökyüzü teması */
const WX=[[0,"Fırtınalı"],[125,"Yağmurlu"],[200,"Bulutlu"],[310,"Parçalı güneşli"],[400,"Güneşli"],[500,"Işıl ışıl"]];
const wxOf=v=>v==null?"bekleniyor":WX.filter(w=>w[0]<=v).pop()[1];
const wcv=$("wx"),wctx=wcv.getContext("2d");
let wVis=true;new IntersectionObserver(e=>{wVis=e[0].isIntersecting}).observe(wcv);
const WR=rng(42),drops=[...Array(140)].map(()=>({x:WR(),y:WR(),s:.6+WR()*.8,l:.5+WR()})),clouds=[...Array(7)].map(()=>({x:WR(),y:WR()*.45,r:.08+WR()*.12,s:.004+WR()*.01})),sparks=[...Array(40)].map(()=>({x:WR(),y:WR(),p:WR()*6}));
function drawWx(t){
 const W=wcv.clientWidth,H=wcv.clientHeight;if(!W)return;
 if(wcv.width!==W){wcv.width=W;wcv.height=H}else if(wcv.height!==H)wcv.height=H;
 const c=wctx,v=cur?cur.mid:260;c.clearRect(0,0,W,H);
 const day=v>=400,hero=$("olc");if(hero.classList.contains("day")!==day)hero.classList.toggle("day",day);
 const strong=v>=500&&!!cur;if(hero.classList.contains("sun")!==strong)hero.classList.toggle("sun",strong);
 if(hero.classList.contains("night")!==(v<125&&!!cur))hero.classList.toggle("night",v<125&&!!cur);
 const sun=Math.max(0,Math.min(1,(v-250)/250)),rain=Math.max(0,Math.min(1,(200-v)/100)),cl=Math.max(.15,Math.min(1,(380-v)/180));
 if(sun>0&&!strong){const sx=W*.82,sy=H*.2,r=Math.min(W,H)*(.12+sun*.06);
  const g=c.createRadialGradient(sx,sy,0,sx,sy,r*4);g.addColorStop(0,`rgba(255,214,120,${.55*sun})`);g.addColorStop(.25,`rgba(248,198,74,${.25*sun})`);g.addColorStop(1,"rgba(248,198,74,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.translate(sx,sy);c.rotate(t*.05);c.strokeStyle=`rgba(255,230,160,${.18*sun})`;c.lineWidth=2;for(let i=0;i<16;i++){c.rotate(Math.PI/8);c.beginPath();c.moveTo(r*1.3,0);c.lineTo(r*(2.2+.3*Math.sin(t+i)),0);c.stroke()}c.restore();}
 if(!day)clouds.forEach((q,i)=>{const x=((q.x+t*q.s*.3)%1.3-.15)*W,y=q.y*H,r=q.r*W;const g=c.createRadialGradient(x,y,0,x,y,r);const a=.16*cl;g.addColorStop(0,`rgba(${v<200?"140,120,160":"255,240,248"},${a})`);g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.beginPath();c.ellipse(x,y,r*1.6,r,0,0,Math.PI*2);c.fill()});
 if(rain>0){c.strokeStyle=`rgba(200,190,255,${.35*rain})`;c.lineWidth=1.2;c.beginPath();drops.slice(0,Math.round(drops.length*rain)).forEach(d=>{const y=((d.y+t*d.s*.6)%1)*H,x=d.x*W-y*.08;c.moveTo(x,y);c.lineTo(x-4,y+14*d.l)});c.stroke()}
 if(v<125&&Math.sin(t*1.7)>.995){c.fillStyle="rgba(255,255,255,.12)";c.fillRect(0,0,W,H)}
 // 500 ve üzeri: yoğun güneş — büyük parlak disk, geniş sıcak hale, dönen ışınlar
 if(strong){const sm=W<700,sx=sm?W-58:W*.83,sy=sm?62:Math.min(H*.2,220),R0=sm?34:Math.min(W,H)*.1+18,pu=still?1:1+.03*Math.sin(t*1.6),r=R0*pu;
  const haze=c.createRadialGradient(sx,sy,0,sx,sy,Math.max(W,H)*.9);haze.addColorStop(0,"rgba(255,236,160,.55)");haze.addColorStop(.35,"rgba(255,220,120,.18)");haze.addColorStop(1,"rgba(255,220,120,0)");c.fillStyle=haze;c.fillRect(0,0,W,H);
  c.save();c.translate(sx,sy);c.rotate(t*.08);for(let i=0;i<24;i++){c.rotate(Math.PI/12);const L=r*(2.6+.5*Math.sin(t*1.3+i*.9));const g=c.createLinearGradient(r*1.15,0,L,0);g.addColorStop(0,"rgba(255,232,140,.75)");g.addColorStop(1,"rgba(255,232,140,0)");c.strokeStyle=g;c.lineWidth=i%2?3:5;c.lineCap="round";c.beginPath();c.moveTo(r*1.15,0);c.lineTo(L,0);c.stroke()}c.restore();
  const glow=c.createRadialGradient(sx,sy,r*.8,sx,sy,r*2);glow.addColorStop(0,"rgba(255,226,120,.85)");glow.addColorStop(1,"rgba(255,226,120,0)");c.fillStyle=glow;c.beginPath();c.arc(sx,sy,r*2,0,Math.PI*2);c.fill();
  const disk=c.createRadialGradient(sx-r*.25,sy-r*.25,r*.1,sx,sy,r);disk.addColorStop(0,"#fffdf2");disk.addColorStop(.45,"#ffe98a");disk.addColorStop(1,"#ffc53a");c.fillStyle=disk;c.beginPath();c.arc(sx,sy,r,0,Math.PI*2);c.fill();}
 if(day){
  const sm=W<700;[[.1,.05,40],[.38,.03,30],[.62,.09,36],[.86,.04,28],[.5,.62,30],[.8,.74,34]].forEach(([x0,y0,r],i)=>{if(sm&&i>3)return;if(strong&&(i===3||i>4))return;const x=((x0+t*.005*(1+i%3))%1.25-.12)*W;cloud(c,x,y0*H+r*.6,(sm?.6:1)*r*Math.min(1,W/900)+10,`rgba(255,255,255,${sm?.55:.75})`)});
  c.strokeStyle="#1d3b63";c.lineWidth=2;c.lineCap="round";
  for(let i=0;i<5+(v>=540?3:0);i++){const x=((.05+i*.13+t*.02*(1+i%2*.3))%1.2-.1)*W,y=H*(.14+((i*37)%5)*.06)+Math.sin(t*1.3+i)*6,f=7*Math.sin(t*6+i*1.7),s=.8+((i*13)%4)*.12;
   c.beginPath();c.moveTo(x-11*s,y-f*s);c.quadraticCurveTo(x-4*s,y-2*s,x,y+2*s);c.quadraticCurveTo(x+4*s,y-2*s,x+11*s,y-f*s);c.stroke()}
 }
 if(v>=500){sparks.forEach(s=>{const a=.5+.5*Math.sin(t*2+s.p);c.fillStyle=`rgba(255,255,255,${.5*a})`;c.beginPath();c.arc(s.x*W,s.y*H,1.6,0,Math.PI*2);c.fill()})}
}
// ~30 kare/sn yeterli: işlemciyi ve pili yormasın
let wLast=-1e9;(function wl(ts){if((wVis||still)&&ts-wLast>=32){wLast=ts;drawWx(still?0:ts/1000)}if(!still)requestAnimationFrame(wl)})(0);
if(still)new ResizeObserver(()=>drawWx(0)).observe(wcv);

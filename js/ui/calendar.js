/* Duygu takvimi */
function drawCal(){
 const byDay={};logs.forEach(x=>{const d=new Date(x.t);const k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate();(byDay[k]=byDay[k]||[]).push(+x.mid)});
 const today=new Date();today.setHours(0,0,0,0);
 const start=new Date(today);start.setDate(start.getDate()-(52*7)-((today.getDay()+6)%7));
 let html="";
 for(let d=new Date(start);d<=today;d.setDate(d.getDate()+1)){
  const k=d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(),a=byDay[k],lab=d.toLocaleDateString("tr-TR",{day:"numeric",month:"long"});
  if(a){const m=Math.round(mean(a));html+=`<i style="background:${rgba(colAt(m),1)}" title="${esc(lab)}: ${m} (${a.length} ölçüm)"></i>`}else html+=`<i title="${esc(lab)}"></i>`;
 }
 $("cal").innerHTML=html;
 const sc=$("cal").parentElement;sc.scrollLeft=sc.scrollWidth;
}

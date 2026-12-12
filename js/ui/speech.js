/* Konuşarak yazma (Web Speech API) */
{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(SR){
  const mic=$("mic"),ta=$("txt");mic.hidden=false;let rec=null,base="",on=false;
  const stop=()=>{on=false;mic.classList.remove("on");$("micT").textContent="Konuş";if(rec)try{rec.stop()}catch(e){}};
  mic.addEventListener("click",()=>{
   if(on){stop();return}
   rec=new SR();rec.lang="tr-TR";rec.interimResults=true;rec.continuous=true;
   base=ta.value.trim()?ta.value.trim()+" ":"";
   rec.onresult=e=>{let fin="",tmp="";for(let i=0;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t;else tmp+=t}ta.value=(base+fin+tmp).replace(/\s+/g," ").trimStart()};
   rec.onerror=e=>{stop();if(e.error==="not-allowed"||e.error==="service-not-allowed")$("mode").textContent="Mikrofon izni verilmedi. Tarayıcının adres çubuğundaki kilit simgesinden mikrofona izin verebilirsin.";else if(e.error==="no-speech")$("mode").textContent="Ses algılanmadı, tekrar dener misin?"};
   rec.onend=()=>{if(on)stop()};
   try{rec.start();on=true;mic.classList.add("on");$("micT").textContent="Dinliyorum… durdur"}catch(e){stop()}
  });
  $("f").addEventListener("submit",stop);
 }}

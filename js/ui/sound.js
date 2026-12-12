/* Frekansını duy: ölçümün sese çevrilmesi */
let AC=null,snd=null;
function sndStop(){if(!snd)return;const s=snd;snd=null;const n=AC.currentTime;s.out.gain.cancelScheduledValues(n);s.out.gain.setValueAtTime(s.out.gain.value,n);s.out.gain.linearRampToValueAtTime(0,n+1.2);setTimeout(()=>s.nodes.forEach(x=>{try{x.stop()}catch(e){}}),1400);$("sndBtn").setAttribute("aria-pressed","false");$("sndBtn").textContent="♪ Frekansını dinle"}
function sndStart(){
 if(!cur)return;
 AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();
 const v=cur.mid,k=Math.max(0,Math.min(1,(v-20)/680)),f0=55*Math.pow(2,k*2);
 const out=AC.createGain();out.gain.value=0;out.connect(AC.destination);
 const filt=AC.createBiquadFilter();filt.type="lowpass";filt.frequency.value=300+k*2600;filt.Q.value=.7;filt.connect(out);
 const ratios=v<200?[1,1.189,1.498,2.007]:v<400?[1,1.498,2,2.52]:[1,1.26,1.498,2,3];
 const nodes=[];
 ratios.forEach((r,i)=>{const o=AC.createOscillator();o.type=i?"sine":"triangle";o.frequency.value=f0*r;o.detune.value=(i%2?1:-1)*(v<200?14:5);const g=AC.createGain();g.gain.value=.16/(i+1)+.04;o.connect(g);g.connect(filt);o.start();nodes.push(o)});
 const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=v<200?.12:.25+k*.4;lg.gain.value=v<200?.05:.03;lfo.connect(lg);lg.connect(out.gain);lfo.start();nodes.push(lfo);
 const n=AC.currentTime;out.gain.linearRampToValueAtTime(.22,n+2);
 snd={out,nodes};$("sndBtn").setAttribute("aria-pressed","true");$("sndBtn").textContent="■ Durdur";
}
$("sndBtn").addEventListener("click",()=>{try{snd?sndStop():sndStart()}catch(e){$("sndTxt").textContent="Bu tarayıcıda ses çalınamadı."}});
let sndKey=null;
function sndUI(){$("sndBtn").disabled=!cur;$("wxn").textContent=wxOf(cur?cur.mid:null);if(snd&&cur&&sndKey!==cur.mid){sndStop();setTimeout(sndStart,1300)}sndKey=cur?cur.mid:null;if(!cur&&snd)sndStop()}
$("sndTxt").textContent="Ölçümünün sese çevrilmiş hali: düşük seviyeler derin ve dalgalı, yüksekler açık ve parlak. İyileştirici bir frekans iddiası taşımaz.";

// Road sounds made in the browser (no audio files). To undo, remove the sounds.js script tag from index.html.
(()=>{
let ctx,master,engine,engineGain,wind,noise,prev='ride',note='',nextHorn=0;
// City traffic recording; a made-up hum plays instead if the file is missing
const city=new Audio('audio/city.mp3');city.loop=true;city.volume=.45;
let hum=false;
city.onerror=()=>{if(ctx&&!hum){hum=true;loop('lowpass',450,.06)}};
function loop(type,freq,level){ // endless filtered noise
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 s.buffer=noise;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=level;
 s.connect(f);f.connect(g);g.connect(master);s.start();return g}
function setup(){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 ctx=new A();master=ctx.createGain();master.gain.value=.7;master.connect(ctx.destination);
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
 const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 if(city.error){hum=true;loop('lowpass',450,.06)} // city traffic backup
 wind=loop('bandpass',900,0);          // wind, louder with speed
 engine=ctx.createOscillator();engine.type='sawtooth';engine.frequency.value=45;
 const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=400;
 engineGain=ctx.createGain();engineGain.gain.value=0;
 engine.connect(f);f.connect(engineGain);engineGain.connect(master);engine.start();
}
// Browsers only allow sound after a tap, click or key press
function unlock(){if(!ctx)setup();if(ctx&&ctx.state==='suspended')ctx.resume();if(city.paused&&!city.error)city.play().catch(()=>{})}
['pointerdown','pointerup','keydown','touchend'].forEach(n=>addEventListener(n,unlock,true));
unlock(); // on by default: starts at once if the browser allows it, otherwise at the first click or key

function burst(type,freq,level,time){
 const t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 s.buffer=noise;f.type=type;f.frequency.value=freq;
 g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.001,t+time);
 s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+time)}
function horn(){
 const t=ctx.currentTime,base=300+Math.random()*180;
 [1,1.26].forEach(k=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=base*k;
  g.gain.setValueAtTime(.015,t);g.gain.setValueAtTime(.015,t+.3);g.gain.exponentialRampToValueAtTime(.001,t+.4);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+.4)})}

setInterval(()=>{
 if(!ctx)return;
 const speed=parseFloat(document.getElementById('sv').textContent)||0,riding=state==='ride',t=ctx.currentTime;
 engine.frequency.setTargetAtTime(45+speed*1.1,t,.1);
 engineGain.gain.setTargetAtTime(riding?.05+speed/2500:0,t,.15);
 wind.gain.setTargetAtTime(riding?speed/900:0,t,.2);
 if(state==='fall'&&prev!=='fall'){burst('lowpass',900,1,.6);burst('highpass',2500,.5,.35)} // impact and breaking glass
 prev=state;
 if(sub.textContent!==note){note=sub.textContent;if(note.startsWith('Pothole'))burst('lowpass',200,.8,.25)}
 if(performance.now()>nextHorn){if(nextHorn&&riding)horn();nextHorn=performance.now()+6000+Math.random()*9000}
},100);
})();

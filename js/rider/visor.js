// Realistic visor and AI smart-glass health display. To undo, remove the visor.js script tag from index.html.
(()=>{
// Helmet shell, rubber seal, tint and reflections, drawn inside the existing visor layer
const OPEN='M70 150 Q90 78 230 62 Q500 30 770 62 Q910 78 930 150 L955 390 Q945 462 850 478 Q720 492 640 530 Q500 575 360 530 Q280 492 150 478 Q55 462 45 390 Z';
visor.style.background='none';
visor.innerHTML=`<svg viewBox="0 0 1000 600" preserveAspectRatio="none" style="width:100%;height:100%;display:block">
<defs>
 <linearGradient id="vTint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06152b" stop-opacity=".55"/><stop offset=".3" stop-color="#16324f" stop-opacity=".1"/><stop offset="1" stop-color="#16324f" stop-opacity=".04"/></linearGradient>
 <linearGradient id="vShell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2029"/><stop offset=".5" stop-color="#05070a"/><stop offset="1" stop-color="#171b22"/></linearGradient>
 <linearGradient id="vGlare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <radialGradient id="vWarn" cx=".5" cy=".5" r=".55"><stop offset=".55" stop-color="#ff1744" stop-opacity="0"/><stop offset="1" stop-color="#ff1744" stop-opacity=".85"/></radialGradient>
</defs>
<path d="${OPEN}" fill="url(#vTint)"/>
<path id="vRed" d="${OPEN}" fill="url(#vWarn)" opacity="0"/>
<path d="M130 92 L300 62 L150 330 L72 345 Z" fill="url(#vGlare)"/>
<path d="M340 58 L385 55 L215 345 L190 348 Z" fill="url(#vGlare)"/>
<path d="M0 0H1000V600H0Z ${OPEN}" fill="url(#vShell)" fill-rule="evenodd"/>
<path d="${OPEN}" fill="none" stroke="#000" stroke-width="16" vector-effect="non-scaling-stroke"/>
<path d="${OPEN}" fill="none" stroke="#5b6675" stroke-width="2" vector-effect="non-scaling-stroke"/>
<path d="M440 582 H560 M455 592 H545" stroke="#3a424e" stroke-width="4" vector-effect="non-scaling-stroke"/>
</svg>`;

// Tall (phone) screens keep the same visor proportions, fitted to the width and centred
const svg=visor.querySelector('svg'),shell=svg.querySelector('path[fill-rule]');
shell.setAttribute('d','M-2000-3000H3000V3600H-2000Z '+OPEN); // dark surround above and below
function shape(){const portrait=innerHeight>innerWidth;
 svg.setAttribute('viewBox',portrait?'30 0 940 600':'0 0 1000 600');
 svg.setAttribute('preserveAspectRatio',portrait?'xMidYMid meet':'none')}
addEventListener('resize',shape);shape();

const css=document.createElement('style');
css.textContent=`
#caption{display:none!important}
body.visor-on #red,body.visor-on #flash{display:none!important}
body.visor-on #info,body.visor-on #hud,body.visor-on #speedbox,body.visor-on #vitalswrap{display:none!important}
#glass{position:fixed;left:11vw;top:20vh;width:235px;max-height:calc(80vh - 175px);overflow:hidden;z-index:4;pointer-events:none;display:none;
 padding:10px 14px;border-radius:10px;border-left:3px solid #7cffa0;background:rgba(8,10,12,.78);
 color:#fff;font:600 15px Barlow,system-ui,sans-serif}
#glass h4{margin:0 0 6px;font-size:13px;letter-spacing:2px;color:#7cffa0}
#glass .r{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid rgba(124,255,160,.2)}
#glass .r b{font-size:17px;font-variant-numeric:tabular-nums}
#glass .warn b{color:#ffc629}#glass .bad b{color:#ff5c6c}
#glass p{margin:8px 0 0;line-height:1.35;color:#9ff3c4}
#glasswrap button{position:fixed;left:22px;bottom:170px;z-index:7;display:none;padding:8px 14px;border-radius:999px;border:1px solid rgba(94,231,255,.55);background:rgba(8,30,48,.85);color:#dffaff;font:600 13px Barlow,system-ui,sans-serif;cursor:pointer}
@media(max-width:700px){#glass{left:8vw;top:18vh;width:140px;font-size:10px;max-height:calc(82vh - 175px)}#glass .r b{font-size:11px}#glasswrap button{left:8px;font-size:11px}}
@media(max-height:500px){#glass{top:16vh;width:270px;column-count:2;max-height:calc(84vh - 80px);font-size:10px}#glass .r b{font-size:11px}#glasswrap button{bottom:70px}}
`;
css.textContent+='@media (orientation:portrait){#glass{left:9vw;right:auto;top:calc(50% - 20vw);width:31vw;max-height:34vw;padding:1.2vw 1.8vw;font-size:2vw;column-count:1;background:rgba(8,20,30,.45)}#glass h4{margin:0 0 .3vw;font-size:1.9vw;letter-spacing:1px}#glass .r{padding:0;line-height:1.3}#glass .r b{font-size:2.1vw}#glass p{margin:.6vw 0 0;line-height:1.2;font-size:1.9vw}}';
document.head.append(css);

const glass=document.createElement('div');glass.id='glass';document.body.append(glass);
// The button sits in the bottom bar, right after "How am I?"
const btn=document.createElement('button');
btn.style.cssText='font-size:13px;padding:8px 10px';
const bar=document.getElementById('menu');
const ask=[...bar.children].find(b=>b.textContent==='How am I?');
if(ask)ask.after(btn);else bar.append(btn);

let on=true;
try{on=localStorage.getItem('glass')!=='off'}catch(e){}
const label=()=>btn.textContent='Status view: '+(on?'On':'Off');
// Only the rider speaks: the AI does not reply to the status view button
function speak(){
 if(state!=='count')hush();
 line('Rider','ask_status',on?'Hey AI, show my status.':'Hey AI, turn off the status view.');
}
function toggle(){
 on=!on;try{localStorage.setItem('glass',on?'on':'off')}catch(e){}
 if(on&&!fpv)document.querySelector('button#viewbtn').click(); // the status shows on the visor
 label();update();speak();btn.blur();
}
btn.onclick=toggle;label();
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='g'&&!e.repeat)toggle()});

const row=(name,value,level)=>`<div class="r ${level||''}"><span>${name}</span><b>${value}</b></div>`;
// All readings are simulated values from the demo
function update(){
 document.body.classList.toggle('visor-on',fpv); // visor view: readings live on the glass only
 glass.style.display=fpv&&on?'block':'none';
 if(!fpv||!on)return;
 const v=cur[5]||{},e=ev||{},alerting=state==='count'||state==='sent';
 const hr=e.hr||Math.round(window.vitals.heart),sp=e.sp||98,tp=e.tp||v.tp||36.5,dry=Math.floor(window.vitals.thirst);
 const gf=parseFloat(document.getElementById('gv').textContent)||1;
 let tip='All readings normal. Ride safe.';
 if(state==='count')tip='Alert sends in '+Math.ceil(left)+' s. Press I\'m okay to cancel.';
 else if(state==='sent')tip='Alert sent. Stay where you are.';
 else if(hr>=100)tip='Heart rate is raised. Slow down.';
 else if(tp>=36)tip='You are getting warm. Find shade.';
 else if(dry>=45)tip='Time to drink water.';
 // Messages that used to show in the screen panel (getting up, ambulance)
 if(state==='recover'||(state==='sent'&&window.amb&&window.amb.visible))tip=info.textContent;
 glass.innerHTML='<h4>AI HEALTH LIVE</h4>'+
  row('Heart rate',hr+' bpm',hr>120?'bad':hr>=100?'warn':'')+
  row('SpO₂',sp+'%',sp<90?'bad':sp<=94?'warn':'')+
  row('Skin temp',(+tp).toFixed(1)+' °C',tp>=38.5?'bad':tp>=36?'warn':'')+
  row('No drink',dry+' min',dry>=45?'warn':'')+
  row('Impact',gf+' g',gf>=5?'bad':gf>=2?'warn':'')+
  row('Speed',document.getElementById('sv').textContent)+
  row('Triage',alerting?priority(ev):'Idle',alerting?'bad':'')+
  '<p>'+tip+'</p>';
}
setInterval(update,200);
// Warnings glow inside the visor, following the same timing as the old screen effects
const glow=visor.querySelector('#vRed'),edge=document.getElementById('red'),hit=document.getElementById('flash');
(function warn(){
 requestAnimationFrame(warn);
 glow.setAttribute('opacity',Math.max(0,Math.min(1,Math.max(+edge.style.opacity||0,hit?+hit.style.opacity||0:0))));
})();
})();

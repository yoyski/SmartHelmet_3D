// Heart rate and dehydration sliders in the top-right card. To undo, remove the sliders.js script tag.
(()=>{
const hud=document.getElementById('hud');
const css=document.createElement('style');
css.textContent='#sliders{border-bottom:1px solid rgba(255,255,255,.15);margin-bottom:10px;padding-bottom:8px}#sliders input{width:100%;margin:6px 0 10px;accent-color:#ffb020;cursor:pointer}#hud{max-height:calc(100vh - 110px);overflow-y:auto}';
document.head.append(css);
css.textContent+='#hv,#hv+.m{display:none}#beat{display:inline-block;color:#ff4d6d;margin-right:6px;animation:beat .75s infinite}@keyframes beat{15%{transform:scale(1.35)}30%{transform:scale(1)}}';
// The separate heart bar is hidden, so drop its leftover label too
if(hud.firstChild.nodeType===3)hud.firstChild.textContent='';
const card=document.createElement('div');card.id='sliders';hud.prepend(card);

// The warning starts when the slider is released past its limit
function slider(name,min,max,key,set,text){
 const title=document.createElement('div'),value=document.createElement('b'),input=document.createElement('input');
 title.textContent=name;title.append(value);
 Object.assign(input,{type:'range',min,max,step:1});input.setAttribute('aria-label',name);
 const heartbeat=key==='heart'?document.createElement('span'):null;
 if(heartbeat){heartbeat.id='beat';heartbeat.textContent='';title.prepend(heartbeat)}
 let held=false,shown=null,pace=0;
 input.oninput=()=>{held=true;value.textContent=text(+input.value)};
 input.onchange=()=>{window.vitals[set](+input.value);shown=+input.value;held=false;input.blur()};
 // Arrow keys move the slider without also steering the bike
 input.onkeydown=e=>e.stopPropagation();
 card.append(title,input);
 setInterval(()=>{if(held)return;const target=window.vitals[key];
  // Glide toward the reading; the heart also wavers a little, like a live pulse
  shown=shown===null?target:shown+(target-shown)*.12;
  const v=Math.round(shown+(heartbeat?Math.sin(performance.now()/450)*1.6+Math.random()-.5:0));
  input.value=v;value.textContent=text(v);
  if(heartbeat&&Math.abs(v-pace)>4){pace=v;heartbeat.style.animationDuration=60/v+'s'}},100);
}
slider('Heart rate',60,180,'heart','setHeart',v=>v+' bpm');
slider('Dehydration',0,60,'thirst','setThirst',v=>v+' min no drink');
})();

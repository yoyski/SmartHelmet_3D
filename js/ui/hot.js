// "Make it hotter": the sun rises and the rider overheats. To undo, remove the hot.js script tag.
(()=>{
const make=(tag,css)=>{const e=document.createElement(tag);e.style.cssText=css;return e};
const haze=make('div','position:fixed;inset:0;pointer-events:none;opacity:0;mix-blend-mode:screen;background:linear-gradient(rgba(255,252,230,.55),rgba(255,240,200,.28))');
document.body.insertBefore(haze,info);

const btn=make('button','position:fixed;left:12px;top:45%;z-index:5;font:700 15px Barlow,system-ui,sans-serif;padding:13px 18px;border:0;border-radius:999px;cursor:pointer;color:#1c0d00;background:linear-gradient(135deg,#ffd23f,#ff6a00);box-shadow:0 6px 18px rgba(255,106,0,.45)');
btn.textContent='Make it hotter';
// Inside a wrapper, because drive.js hides buttons placed directly in the page
const wrap=make('div','');wrap.append(btn);document.body.append(wrap);

let start=0,warned=false;
btn.onclick=()=>{btn.blur();if(!start&&window.heatUp(0)){start=performance.now();warned=false;sub.textContent='The sun is rising. It is getting hotter…'}};

(function tick(now){
 requestAnimationFrame(tick);
 if(!start)return;
 const t=(now-start)/1000,rise=Math.min(1,Math.max(0,t/6)),fade=Math.max(0,Math.min(1,(20-t)/3));
 window.paintSky(rise,fade); // the sun climbs the sky
 haze.style.opacity=rise*fade;
 R.toneMappingExposure=1.3+.35*rise*fade; // the whole scene brightens with the heat
 if(!warned){
  if(!window.heatUp(rise))start=0; // interrupted by an alert or a stop
  else if(rise>=1)warned=true;
 }
 if(t>=20||!start){start=0;haze.style.opacity=0;window.paintSky();R.toneMappingExposure=1.3}
})(performance.now());
})();

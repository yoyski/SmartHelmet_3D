// Phone layout. To undo, remove the mobile.js script tag from index.html.
(()=>{
const PHONE='(max-width:700px),(max-height:500px)';
const css=document.createElement('style');
css.textContent=`
body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#vitalswrap{display:none}
@media ${PHONE}{
 body>button#viewbtn{top:calc(8px + env(safe-area-inset-top,0px))!important;padding:7px 12px!important;font-size:12px!important}
 #speedbox{top:calc(48px + env(safe-area-inset-top,0px))!important;font-size:14px!important;padding:3px 12px!important}
 #info{top:calc(86px + env(safe-area-inset-top,0px))!important;left:8px!important;width:56vw!important;max-width:240px;font-size:11px!important;padding:6px 10px!important}
 #info::first-line{font-size:13px}
 #vitalswrap{display:block}
 #vitalswrap button{position:fixed;right:8px;top:calc(86px + env(safe-area-inset-top,0px));z-index:7;font-size:12px;padding:8px 12px;border:1px solid rgba(255,255,255,.2);border-radius:999px;background:rgba(13,19,28,.85);color:#fff}
 #hud{display:none!important}
 body.vitals #hud{display:block!important;top:calc(128px + env(safe-area-inset-top,0px))!important;right:8px!important;width:220px!important;max-height:45vh!important;overflow-y:auto;z-index:8}
 body.vitals #sys{display:block!important}
 #hotwrap button{left:8px!important;top:calc(170px + env(safe-area-inset-top,0px))!important;font-size:11px!important;padding:7px 10px!important}
 #ring{top:38%!important}
 #dock{left:0!important;right:0!important;bottom:calc(6px + env(safe-area-inset-bottom,0px))!important}
 #dock #caption{font-size:12px!important;padding:5px 10px!important}
 #dock #menu{align-self:stretch;flex-wrap:wrap!important;justify-content:center!important;overflow:visible;padding:0 6px!important}
 #dock #menu button{flex:0 0 auto;font-size:12px!important;padding:8px 10px!important}
}
@media (max-height:500px){
 #info{top:8px!important;width:200px!important}
 #vitalswrap button{top:8px}
 body.vitals #hud{top:46px!important;max-height:calc(100vh - 120px)!important}
 #hotwrap button{top:110px!important}
 #dock #caption{display:none!important}
}`;
document.head.append(css);
css.textContent+='@media (orientation:portrait) and (max-width:700px){body.visor-on #hotwrap button{left:auto!important;right:8px!important;top:calc(56px + env(safe-area-inset-top,0px))!important}}';

// Button that shows or hides the readings on small screens
const wrap=document.createElement('div'),btn=document.createElement('button');
wrap.id='vitalswrap';btn.textContent='Vitals';
btn.onclick=()=>{document.body.classList.toggle('vitals');btn.blur()};
wrap.append(btn);document.body.append(wrap);

// Tall screens: zoom the camera out so the road and traffic still fit
function fit(){C.aspect=innerWidth/innerHeight;C.zoom=C.aspect<1?.85:1;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)}
addEventListener('resize',fit);fit();
})();

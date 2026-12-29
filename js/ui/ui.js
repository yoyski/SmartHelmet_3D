// Restart button and modern HUD styling. To undo, remove the ui.js script tag from index.html.
(()=>{
const font=document.createElement('link');font.rel='stylesheet';
font.href='https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700&display=swap';
document.head.append(font);

const css=document.createElement('style');
css.textContent=`
:root{--panel:rgba(13,19,28,.8);--line:rgba(255,255,255,.12);--text:#f2f5f7;--muted:#a3b1c0;--amber:#ffb020;--red:#ff4d5e}
body,button{font-family:Barlow,system-ui,sans-serif!important}
.p{background:var(--panel)!important;border:1px solid var(--line)!important;border-radius:14px!important;
 backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:var(--text);box-shadow:0 10px 30px rgba(0,0,0,.28)!important}
#info{font-size:14px;font-weight:500;line-height:1.5;border-left:4px solid var(--amber)!important}
#info::first-line{font-size:17px;font-weight:700}
#hud{font-weight:600;font-variant-numeric:tabular-nums;color:var(--muted)!important}
#hud b{float:right;color:var(--text);font-size:17px}
#hud .m{height:6px;margin:5px 0 10px;background:rgba(255,255,255,.1)}
#sys{color:var(--muted);border-top-color:var(--line)!important;line-height:1.55}
#caption{font-weight:600;line-height:1.4}
#menu{gap:8px!important;max-width:980px;margin:0 auto}
#menu button,#pop button,body>button#viewbtn{font-weight:600!important;color:var(--text)!important;cursor:pointer;
 background:var(--panel)!important;border:1px solid var(--line)!important;border-radius:999px!important;box-shadow:none!important;
 backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:background .15s,border-color .15s}
#menu button{font-size:14px!important;padding:9px 15px!important}
#menu button:hover,#pop button:hover,body>button#viewbtn:hover{border-color:var(--amber)!important}
#menu button.danger{border-color:rgba(255,77,94,.6)!important}
#menu button.danger:hover{background:var(--red)!important}
#menu button.restart,#pop button:first-child{background:var(--amber)!important;border-color:var(--amber)!important;color:#17120a!important}
button:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
@media(max-width:600px){#menu{gap:5px!important}#menu button{font-size:12px!important;padding:7px 10px!important}#info{font-size:12px}}
`;
document.head.append(css);

const menu=document.getElementById('menu');
menu.querySelectorAll('button').forEach(b=>{if(/^(Hit |Person)/.test(b.textContent))b.classList.add('danger')});

// Restart reloads the page, so every reading, vehicle and timer starts fresh
const restart=document.createElement('button');
restart.textContent='Restart';restart.className='restart';restart.onclick=()=>location.reload();
menu.prepend(restart);

// Keep the caption above the button bar, however many rows it wraps to
sub.id='caption';
new ResizeObserver(()=>sub.style.bottom=menu.offsetHeight+22+'px').observe(menu);
})();

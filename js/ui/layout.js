// Tidy screen layout. To undo, remove the layout.js script tag from index.html.
(()=>{
const css=document.createElement('style');
css.textContent=`
#info{top:10px!important;left:10px!important;width:250px!important;font-size:12px!important;padding:8px 12px!important}
#info::first-line{font-size:14px}
#hud{top:10px!important;right:10px!important;width:210px!important;font-size:11px!important;padding:8px 12px!important;max-height:calc(100vh - 190px)!important;overflow-y:auto}
#hud b{font-size:13px!important}#sys{font-size:10px!important;line-height:1.4!important}
body>button#viewbtn{top:10px!important;transform:none!important;padding:7px 14px!important;font-size:13px!important}
#speedbox{top:52px!important;font-size:17px!important;padding:4px 14px!important}
#ring{top:145px!important;transform:translate(-50%,-50%) scale(.8)!important}
#dock{position:fixed;left:8px;right:8px;bottom:8px;display:flex;flex-direction:column;align-items:center;gap:6px;z-index:6;pointer-events:none}
#dock>*{position:static!important;transform:none!important;margin:0!important;pointer-events:auto}
#dock #pop{width:auto!important;padding:6px 8px!important}
#dock #pop button{font-size:14px!important;padding:8px 14px!important}
#dock #caption{font-size:13px!important;padding:6px 14px!important;width:auto!important;max-width:min(560px,90vw)}
#dock #menu{max-width:none!important;gap:5px!important;justify-content:center}
#dock #menu button{font-size:12px!important;padding:6px 10px!important}
#hotwrap button{left:10px!important;top:135px!important;font-size:12px!important;padding:8px 12px!important}
@media(max-width:700px){#info{width:170px!important}#hud{width:150px!important}#sys{display:none}}
`;
document.head.append(css);
const all=[...document.body.children];

// Bottom items share one column, so they stack without overlapping
const dock=document.createElement('div');dock.id='dock';document.body.append(dock);
dock.append(document.getElementById('pop'),sub,document.getElementById('menu'));

// View and Talk sit side by side at the top
const [view,mic]=document.querySelectorAll('body>button#viewbtn');
if(view){view.style.left='auto';view.style.right='calc(50% + 4px)'}
if(mic)mic.style.left='calc(50% + 4px)';

all.forEach(e=>{
 if(e.style.fontStyle==='italic')e.id='speedbox';
 const b=e.firstElementChild;if(b&&b.textContent.includes('Make it hotter'))e.id='hotwrap';
});
})();

let fpv=false,close=false;
const S=new THREE.Scene();S.fog=new THREE.Fog(0xffa77a,25,90);
const C=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,300);
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;
document.body.prepend(R.domElement);
const cnv=document.createElement('canvas');cnv.width=2;cnv.height=256;const g=cnv.getContext('2d');
const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#2b2a72');gr.addColorStop(.45,'#ff7e8a');gr.addColorStop(.65,'#ffc27a');g.fillStyle=gr;g.fillRect(0,0,2,256);
S.background=new THREE.CanvasTexture(cnv);
S.add(new THREE.HemisphereLight(0xbfd4ff,0x553a2a,.75));
const sun=new THREE.DirectionalLight(0xffd2a0,1.6);sun.position.set(-8,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15});S.add(sun);
const mats={};
const mat=(c,m=.1,r=.7)=>mats[c+'_'+m+'_'+r]||(mats[c+'_'+m+'_'+r]=new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r}));
function add(p,geo,c,x,y,z,m,r){const o=new THREE.Mesh(geo,mat(c,m,r));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(r,h,s=16)=>new THREE.CylinderGeometry(r,r,h,s),ball=r=>new THREE.SphereGeometry(r,32,24);
function limb(p,a,b,r,c,m,ro){const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),o=add(p,cyl(r,d.length()),c,0,0,0,m,ro);
 o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());add(p,ball(r),c,...b,m,ro);return o}
add(S,box(240,.1,60),0x4f8a46,0,-.12,0);add(S,box(240,.1,7),0x34353f,0,-.05,0,0,.9);
[-3.3,3.3].forEach(z=>add(S,box(240,.03,.15),0xffe08a,0,.02,z));
const lines=[],scroll=[];
for(let i=-15;i<15;i++)lines.push(add(S,box(2,.02,.14),0xffffff,i*4,.02,0));
for(let i=0;i<48;i++){const q=new THREE.Group(),n=i%24,side=i<24?-1:1;q.position.set(n*5-60,0,side*5);S.add(q);scroll.push(q);
 if(n%4===0){limb(q,[0,0,0],[0,3.4,0],.06,0x555566,.8,.4);limb(q,[0,3.4,0],[0,3.5,-side*.9],.04,0x555566);add(q,ball(.14),0xfff1b0,0,3.45,-side*.9).material.emissive.set(0xffc860)}
 else if(side<0&&n%2){const ht=3+(n*7%5);add(q,box(3.5,ht,3),[0x6c5b9e,0xc96f6f,0x4d8fa8][n%3],0,ht/2,-5);
  for(let y=1;y<ht-.4;y+=.9)for(let x=-1.1;x<=1.1;x+=1.1)add(q,box(.5,.45,.05),0xffe9a8,x,y,-3.48,.6,.2)}
 else{add(q,cyl(.14,1.2),0x6b4226,0,.6,side);[[0,1.7,.75],[.4,2.1,.5],[-.35,2.2,.45]].forEach(a=>add(q,ball(a[2]),0x2f7d4f,a[0],a[1],side,0,.9))}}
const hole=add(S,cyl(.6,.03,24),0x0a0a0a,30,.03,0);hole.visible=false;
const rig=new THREE.Group();S.add(rig);
const wheels=[-1,1].map(x=>{const w=new THREE.Group();w.position.set(x,.52,0);rig.add(w);
 add(w,new THREE.TorusGeometry(.4,.13,16,40),0x121212,0,0,0,0,.95);add(w,new THREE.TorusGeometry(.29,.035,10,32),0xd8dde6,0,0,0,.9,.2);
 for(let k=0;k<6;k++)add(w,box(.58,.035,.04),0xd8dde6,0,0,0,.9,.25).rotation.z=k*Math.PI/6;
 add(w,cyl(.09,.3),0x444444,0,0,0,.8,.3).rotation.x=Math.PI/2;return w});
const red=0xd7263d;
[-.18,.18].forEach(z=>{limb(rig,[1,.52,z],[.68,1.4,z],.05,0xc9ced6,.9,.2);limb(rig,[-1,.52,z],[-.25,.7,z],.06,0x333333,.8,.4)});
add(rig,ball(.36),red,.25,1.05,0,.5,.25).scale.set(1.4,.75,.85);
add(rig,box(.9,.14,.34),0x15151a,-.45,1.06,0);add(rig,box(.55,.2,.3),red,-1,1.12,0,.5,.25).rotation.z=.25;
add(rig,box(.6,.42,.36),0x555b66,0,.68,0,.8,.35);for(let k=0;k<5;k++)add(rig,box(.5,.025,.46),0x9aa0aa,0,.53+k*.08,0,.9,.3);
limb(rig,[.2,.55,.25],[-1.2,.6,.28],.075,0xc9ced6,1,.18);
add(rig,ball(.2),red,.83,1.27,0,.5,.25);add(rig,ball(.1),0xffffff,1,1.27,0).material.emissive.set(0xfff4c2);
add(rig,box(.08,.12,.2),0xff2222,-1.3,1.16,0).material.emissive.set(0x990000);
limb(rig,[.68,1.45,-.4],[.68,1.45,.4],.03,0x222222);
const rider=new THREE.Group();rig.add(rider);
limb(rider,[-.35,1.22,0],[.02,1.9,0],.24,0x2455a4);
[-.22,.22].forEach(z=>{limb(rider,[-.35,1.2,z],[.2,1.1,z*1.4],.12,0x23252e);limb(rider,[.2,1.1,z*1.4],[.3,.55,z*1.5],.09,0x23252e);
 add(rider,box(.3,.13,.17),0x111111,.38,.52,z*1.5);limb(rider,[0,1.82,z*1.2],[.32,1.52,z*1.7],.085,0x2455a4);limb(rider,[.32,1.52,z*1.7],[.66,1.47,z*1.6],.07,0x2455a4);add(rider,ball(.085),0x111111,.68,1.46,z*1.6)});
const head=new THREE.Group();head.position.set(.1,2.22,0);rider.add(head);
const tex=document.createElement('canvas');tex.width=tex.height=256;const q2=tex.getContext('2d');q2.fillStyle='#3b3e44';q2.fillRect(0,0,256,256);
for(let i=0;i<700;i++){const v=35+Math.random()*60|0,x=Math.random()*256,y=Math.random()*256;q2.fillStyle=`rgb(${v},${v},${v+5})`;q2.beginPath();q2.moveTo(x,y);q2.lineTo(x+4+Math.random()*16,y+Math.random()*7);q2.lineTo(x+Math.random()*8,y+5+Math.random()*12);q2.fill()}
const shellMat=new THREE.MeshStandardMaterial({color:0xffffff,map:new THREE.CanvasTexture(tex),metalness:.55,roughness:.18,side:THREE.DoubleSide});
function part(geo,x,y,z,m){const o=new THREE.Mesh(geo,m||shellMat);o.position.set(x,y,z);o.castShadow=true;head.add(o);return o}
const seg=(r,ps,pl,ts,tl)=>new THREE.SphereGeometry(r,48,24,ps,pl,ts,tl);
const helmet=part(seg(.34,0,6.284,0,1.12),0,0,0);helmet.scale.x=1.1;
part(seg(.34,Math.PI+1,6.284-2,1.12,.95),0,0,0).scale.x=1.1;
part(seg(.34,0,6.284,2.07,.45),0,0,0).scale.x=1.1;
add(head,ball(.27),0x0b0c0e,-.02,0,0,0,1);
const glass=new THREE.MeshStandardMaterial({color:0xbfe2ff,metalness:.9,roughness:.04,transparent:true,opacity:.32,side:THREE.DoubleSide});
part(seg(.352,Math.PI-1.05,2.1,1.08,.82),0,0,0,glass).scale.x=1.12;
part(seg(.33,Math.PI-.85,1.7,1.15,.35),0,0,0,new THREE.MeshStandardMaterial({color:0x10141c,metalness:1,roughness:.1,side:THREE.DoubleSide})).scale.x=1.1;
function arc(r,tube,y,c,span){const o=add(head,new THREE.TorusGeometry(r,tube,12,48,span),c,0,y,0,.5,.35);o.rotation.set(Math.PI/2,0,-span/2);o.scale.x=1.12;return o}
arc(.295,.055,-.2,0x17181b,2.5);arc(.34,.012,.15,0x0d0d0f,2.3);arc(.305,.018,-.29,0x0d0d0f,6.28);
for(let k=-2;k<=2;k++)add(head,box(.03,.012,.045),0x55585f,.385,-.2+(k%2)*.02,k*.05,.8,.3);
[-1,1].forEach(s=>{add(head,cyl(.085,.035,6),0x121316,0,-.02,s*.34,.6,.3).rotation.x=Math.PI/2;
 add(head,cyl(.022,.05),0x9aa0a8,0,-.02,s*.345,1,.2).rotation.x=Math.PI/2;
 add(head,box(.16,.035,.075),0x15161a,.1,.325,s*.1).rotation.z=-.3;
 add(head,box(.13,.05,.02),0x08090a,.24,.23,s*.17).rotation.z=-.55});
add(head,box(.14,.045,.16),0x15161a,-.2,.3,0).rotation.z=.6;
add(head,box(.08,.13,.2),0x1c1e23,-.37,.02,0,.4,.4);
add(head,cyl(.032,.03),0xd7263d,-.08,-.17,.32).rotation.x=Math.PI/2;
const led=add(head,ball(.022),0x22ff88,-.415,.06,0);led.material=led.material.clone();led.material.emissive.set(0x22ff88);
const info=document.getElementById('info');
let state='ride',t=0,ev=null,left=0,angle=.7,dist=7;
const EVENTS={
 pothole:{name:'Pothole',hr:88,g:2.5},
 crash:{name:'Crash',hr:118,g:6,crash:true},
 hr:{name:'Abnormal heart rate',hr:150,g:1},
 help:{name:'Rider says "Help"',hr:85,g:1,help:true}
};
function priority(e){
 if(e.hr<40||e.hr>140||(e.g>=5))return '1 (Critical)';
 if(e.help||e.crash||e.hr<50||e.hr>120)return '2 (Urgent)';
 return '3 (Non-urgent)';
}
function show(m){info.textContent=m}
function reset(){state='ride';ev=null;t=0;rig.rotation.set(0,0,0);rig.position.set(0,0,0);rider.position.set(0,0,0);rider.rotation.set(0,0,0);hole.visible=false;helmet.material.color.set(0xffffff);
 show('Riding normally\nHeart rate 80 bpm, impact 1 g\nDrag to rotate the view.')}
function trigger(k){reset();ev=EVENTS[k];
 if(k==='pothole'){state='pothole';hole.visible=true;hole.position.x=8;return show('Pothole ahead…')}
 if(ev.crash){state='fall'}else alarm();
}
function alarm(){state='count';left=15}
function cancel(){if(state!=='count')return;reset();show('Alert cancelled by rider. No SMS sent.')}
[['Pothole','pothole'],['Crash','crash'],['Heart rate','hr'],['Help','help'],["I'm okay",cancel],['Reset',reset]].forEach(([n,a])=>{
 const b=document.createElement('button');b.textContent=n;if(typeof a==='function')b.className='c';
 b.onclick=typeof a==='function'?a:()=>trigger(a);document.getElementById('bar').append(b)});

let drag=null;const cv=R.domElement;
cv.onpointerdown=e=>drag=e.clientX;onpointerup=()=>drag=null;
cv.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.01;drag=e.clientX}};
cv.onwheel=e=>dist=Math.min(16,Math.max(4,dist+e.deltaY*.01));
onresize=()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)};

const clock=new THREE.Clock();
reset();
(function loop(){
 requestAnimationFrame(loop);
 const dt=Math.min(clock.getDelta(),.05);t+=dt;
 const moving=!window.halted&&(state==='ride'||state==='pothole'||(ev&&!ev.crash));
 if(moving){
  const v=state==='count'||state==='sent'?3:9;
  lines.forEach(l=>{l.position.x-=v*dt;if(l.position.x<-60)l.position.x+=120});
  scroll.forEach(q=>{q.position.x-=v*dt;if(q.position.x<-60)q.position.x+=120});
  wheels.forEach(w=>w.rotation.z-=v*2*dt);
 }
 if(state==='pothole'){
  hole.position.x-=9*dt;
  rig.position.y=Math.abs(hole.position.x)<1.3?.3*(1-Math.abs(hole.position.x)/1.3):0;
  if(hole.position.x<-4){reset();show('Pothole: 2.5 g bump, not classed as a crash.\nNo alert sent.')}
 }
 if(state==='fall'){
  rig.rotation.x=Math.min(1.35,rig.rotation.x+2.2*dt);
  rider.position.z=Math.min(1,rider.position.z+1.5*dt);
  if(rig.rotation.x>=1.35)alarm();
 }
 if(state==='count'){
  left-=dt;
  helmet.material.color.set(Math.floor(t*4)%2?0xff2222:0xffffff);
  show(ev.name+' detected\nHeart rate '+ev.hr+' bpm, impact '+ev.g+' g\nSay or press "I\'m okay" to cancel: '+Math.ceil(left)+' s');
  if(left<=0){state='sent';helmet.material.color.set(0xff2222);
   show('SMS SENT (simulated)\nPriority '+priority(ev)+'\nEvent: '+ev.name+'\nHeart rate: '+ev.hr+' bpm\nSample location: 14.5995, 120.9842')}
 }
 const hr=ev?ev.hr:80,gf=ev?ev.g:1,sp=moving?(state==='count'||state==='sent'?15:45):0;
 [['h',hr,160,hr+' bpm'],['g',gf,8,gf+' g'],['s',sp,60,sp+' km/h']].forEach(([i,n,m,x])=>{document.getElementById(i).style.width=n/m*100+'%';document.getElementById(i+'v').textContent=x});
 const alert=state==='count'||state==='sent';
 document.getElementById('red').style.opacity=alert?.6+.4*Math.sin(t*6):0;
 led.material.color.set(alert?0xff2222:0x22ff88);led.material.emissive.copy(led.material.color);
 const shake=state==='fall'?.08*Math.sin(t*60):0;
 C.position.set(Math.sin(angle)*dist+shake,3.2,Math.cos(angle)*dist);C.lookAt(0,1.2,0);
 //Math.sin(angle)*dist,3.5,Math.cos(angle)*dist);C.lookAt(0,1.2,0);
 head.visible=!fpv;C.up.set(0,1,0);
 if(fpv){head.updateWorldMatrix(true,false);
  C.position.copy(head.localToWorld(new THREE.Vector3(.22,.04,0)));
  C.up.set(0,1,0).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()));
  C.lookAt(head.localToWorld(new THREE.Vector3(5,-1,0)));}
 if(close&&!fpv){const p=head.getWorldPosition(new THREE.Vector3());C.position.set(p.x+Math.sin(angle)*1.5,p.y+.2,p.z+Math.cos(angle)*1.5);C.lookAt(p)}
 R.render(S,C);
})();

const visor=document.createElement('div');
visor.style.cssText='position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse 75% 62% at 50% 46%,transparent 68%,rgba(5,12,24,.55) 82%,#05080f 100%)';
document.body.insertBefore(visor,document.getElementById('info'));
const view=document.createElement('button');view.textContent='View: Outside';
view.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:5';
view.onclick=()=>{fpv=!fpv;visor.style.display=fpv?'block':'none';C.fov=fpv?75:50;C.updateProjectionMatrix();view.textContent='View: '+(fpv?'Helmet visor':'Outside')};
document.body.append(view);
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='v')view.click()});
const zoom=document.createElement('button');zoom.textContent='Helmet close-up';
zoom.style.cssText='position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:5';
zoom.onclick=()=>{close=!close;if(fpv)view.click();zoom.textContent=close?'Full view':'Helmet close-up'};
document.body.append(zoom);

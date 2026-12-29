// City setting and ambulance. To undo, remove the city.js script tag from index.html.
(()=>{
// Clear the countryside: mountains, trees and fences; grass becomes pavement
S.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;
 if(o.geometry&&o.geometry.type==='ConeGeometry')o.visible=false;
 if(p&&p.width===240&&p.depth===60){o.material.map=null;o.material.color.set(0x8d8f96);o.material.needsUpdate=true}
 if(o.isGroup&&o.children.some(c=>{const q=c.geometry&&c.geometry.parameters;return q&&q.width===2&&q.height===.08}))
  o.children.forEach(c=>{if(Math.abs(c.position.z)>=6)c.visible=false})});

function windows(wall){const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');
 g.fillStyle=wall;g.fillRect(0,0,128,256);
 for(let y=10;y<215;y+=26)for(let x=10;x<120;x+=30){g.fillStyle=Math.random()<.25?'#ffe9a8':'#3d5a78';g.fillRect(x,y,19,17)}
 g.fillStyle='#2b2d33';g.fillRect(0,224,128,32);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:.7})}
const walls=['#f2c6a0','#9fd3c7','#f7e08c','#f4a9a8','#b9d98b'].map(windows);
// Philippine street signs, painted on canvas
function sign(p,text,bg,fg,w,h,x,y,z,ry){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 g.font='bold '+Math.min(c.height*.6,900/text.length)+'px sans-serif';g.fillText(text,256,c.height/2,490);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry;p.add(m)}
const shops=['ALING NENA SARI-SARI STORE','KARINDERYA NI MANG BOY','PANADERIA · PANDESAL','WATER REFILLING STATION','VULCANIZING SHOP','BARANGAY HALL','LOAD NA DITO','LECHON MANOK'];
const paint=['#d7263d','#1d4ed8','#15803d','#b45309'];
function tricycle(p,x,z,c){add(p,box(1,.55,.7),c,x,.65,z);add(p,box(1.15,.08,.9),0xe8e8e8,x,1.35,z);
 [-.45,.45].forEach(d=>add(p,cyl(.03,.45),0x333333,x+d,1.12,z));add(p,box(.8,.3,.2),0x222222,x,.6,z+.55);
 [[-.35,-.4],[.35,-.4],[0,.65]].forEach(([a,b])=>add(p,cyl(.24,.12),0x111111,x+a,.24,z+b).rotation.x=Math.PI/2)}

const blocks=[];
for(let i=0;i<24;i++){const q=new THREE.Group();q.position.x=i*5-60;S.add(q);blocks.push(q);
 [-1,1].forEach(s=>{const h=5+((i*7+(s>0?3:0))%9),b=new THREE.Mesh(box(4.4,h,4),walls[(i+(s>0?2:0))%5]);
  const low=(i+(s>0?1:0))%3!==0,tall=low?3.4:h;b.scale.y=tall/h;
  b.position.set(0,tall/2,s*13);b.castShadow=true;q.add(b);
  const n=(i+(s>0?4:0))%8,face=s>0?Math.PI:0,color=paint[(i+n)%4];
  if(low){add(q,box(4.7,.18,4.5),[0x9b2c2c,0x2f6b4f,0x8a8f98][i%3],0,tall+.1,s*13);
   add(q,box(4.4,.1,1),color,0,2.25,s*10.6);sign(q,shops[n],color,'#ffffff',4.2,.7,0,2.75,s*10.96,face)}
  if(i%4===1)tricycle(q,0,s*8.2,[0x1d4ed8,0xd7263d,0x15803d][(i+(s>0?1:0))%3]);
  if(i%5===2){add(q,cyl(.12,3.4),0x8b6b45,2,1.7,s*9);for(let k=0;k<6;k++){const a=k*Math.PI/3,l=add(q,box(1.6,.05,.35),0x2f8f3a,2+Math.cos(a)*.7,3.35,s*9+Math.sin(a)*.7);l.rotation.y=-a}}
  // Electric posts and tangled wires
  if(i%2===0)add(q,cyl(.11,6),0x8a8580,-2,3,s*7.4);
  [5.9,5.6,5.35].forEach((y,k)=>add(q,box(5,.025,.025),0x151515,.5,y-(i%2)*.12*k,s*7.4+k*.12));
  if(i%3===0){add(q,cyl(.06,3.6),0x555a63,0,1.8,s*6.4);add(q,box(.12,.1,1),0x555a63,0,3.6,s*5.95);add(q,ball(.14),0xfff1b0,0,3.5,s*5.5)}})}

// Banderitas, road signs and a roadside basketball hoop
blocks.forEach((q,i)=>{
 if(i%6===0)for(let z=-7;z<=7;z+=.7){const f=add(q,new THREE.ConeGeometry(.2,.45,3),[0xd7263d,0xfacc15,0x1d4ed8,0x16a34a][Math.round(z+7)%4],0,5,z);f.rotation.x=Math.PI}
 if(i%8===3){add(q,cyl(.07,2.6),0x666666,0,1.3,-6.8);sign(q,'BAWAL TUMAWID, NAKAMAMATAY','#ff5fa2','#111111',2.6,.8,0,2.7,-6.8,0)}
 if(i%12===7){add(q,cyl(.07,3),0x666666,0,1.5,6.8);sign(q,'BRGY. SAN ISIDRO','#15803d','#ffffff',2.6,.8,0,3,6.8,Math.PI)}
 if(i%12===1){add(q,cyl(.09,3.2),0x444444,0,1.6,-9);add(q,box(.1,.8,1.2),0xffffff,0,3.2,-8.9);add(q,new THREE.TorusGeometry(.25,.04,8,20),0xff6a00,.3,3,-8.9).rotation.x=Math.PI/2}
});

// Ambulance (front faces -x, so it arrives from ahead)
const amb=window.amb=new THREE.Group();S.add(amb);amb.visible=false;
add(amb,box(2.6,1.5,1.5),0xffffff,.4,1.25,0);add(amb,box(1,1,1.5),0xffffff,-1.4,1,0);
add(amb,box(.05,.45,1.3),0x2a3f55,-1.92,1.22,0,.8,.1);
[-.76,.76].forEach(s=>{add(amb,box(3.6,.18,.02),0xd7263d,-.1,.85,s);
 add(amb,box(.6,.18,.03),0xd7263d,.5,1.5,s);add(amb,box(.18,.6,.03),0xd7263d,.5,1.5,s)});
[[-1.3,-.7],[-1.3,.7],[1.1,-.7],[1.1,.7]].forEach(([x,s])=>add(amb,cyl(.38,.25,24),0x151515,x,.38,s).rotation.x=Math.PI/2);
const lamps=[[0xff1111,-.35],[0x1155ff,.35]].map(([c,s])=>{const m=new THREE.MeshStandardMaterial({color:c,emissive:c}),o=new THREE.Mesh(box(.3,.18,.6),m);o.position.set(-1.2,1.6,s);amb.add(o);return m});

const medics=[0,1].map(()=>{const m=new THREE.Group();S.add(m);m.visible=false;
 [-.15,.15].forEach(s=>limb(m,[0,.08,s],[0,.85,s],.11,0x1d2b53));
 limb(m,[0,.85,0],[0,1.5,0],.23,0x2fbf71);add(m,ball(.2),0xc99272,0,1.85,0);return m});

let audio=null,osc=null,vol=null;
addEventListener('keydown',unlock);addEventListener('pointerdown',unlock);
function unlock(){const A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A();if(audio)audio.resume()}
function siren(on,now){
 if(on&&audio&&!osc){osc=audio.createOscillator();vol=audio.createGain();vol.gain.value=.05;osc.connect(vol);vol.connect(audio.destination);osc.start()}
 if(on&&osc)osc.frequency.value=Math.floor(now/600)%2?960:720;
 if(!on&&osc){osc.stop();osc=null}
}

let px=lines[0].position.x,last=performance.now(),wait=0,park=8;
const draw=R.render.bind(R);
R.render=(scene,cam)=>{
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 let dx=px-lines[0].position.x;px=lines[0].position.x;if(dx<0||dx>5)dx=0;
 blocks.forEach(q=>{q.position.x-=dx;if(q.position.x<-60)q.position.x+=120});
 draw(scene,cam);
 if(state!=='sent'){wait=0;amb.visible=false;medics.forEach(m=>m.visible=false);siren(false);return}
 wait+=dt;if(wait<6)return; // time for the responder to acknowledge and dispatch
 const patient=rider.parent===S?rider.position:rig.position;
 if(!amb.visible){amb.visible=true;
  // Use the lane where it can park closest without touching a vehicle
  const stop=z=>Math.max(8,...(window.obs||[]).filter(o=>!o.hole&&o.g.position.x>0&&o.g.position.x<40&&Math.abs(o.z-z)<(o.w||1.4)/2+.75).map(o=>o.g.position.x+(o.len||2.9)/2+2.2));
  const lane=[-2,0,2].sort((a,b)=>stop(a)-stop(b))[0];park=stop(lane);amb.position.set(55,0,lane)}
 amb.position.x=Math.max(park,amb.position.x-Math.max(3,(amb.position.x-park)*.8)*dt);
 const arrived=amb.position.x<=park;
 siren(!arrived,now);
 lamps.forEach((m,i)=>m.emissiveIntensity=Math.floor(now/200)%2===i?1.5:.1);
 let close=arrived;
 medics.forEach((m,i)=>{
  const tx=patient.x+(i?.8:-.8),tz=patient.z+(i?-.5:.5);
  if(!arrived){m.visible=false;return}
  if(!m.visible){m.visible=true;m.position.set(amb.position.x-.5,0,amb.position.z+(i?1.2:-1.2))}
  const ex=tx-m.position.x,ez=tz-m.position.z,far=Math.hypot(ex,ez);
  if(far>.1){close=false;const step=Math.min(far,2*dt);m.position.x+=ex/far*step;m.position.z+=ez/far*step;m.position.y=Math.abs(Math.sin(now/110+i))*.07}
  else m.position.y=0; // stand beside the rider, feet on the road
 });
 info.textContent=close?'Paramedics are checking the rider.':arrived?'Ambulance arrived. Paramedics approaching.':'Alert acknowledged. Ambulance on the way (simulated).';
};
})();

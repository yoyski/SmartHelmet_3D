// Racing-game look. To undo, remove the render.js script tag from index.html.
(()=>{
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};

// Bright daytime sky, light and reflections
const sky=canvas(1024,512,g=>{const gr=g.createLinearGradient(0,0,0,512);
 [[0,'#7cc4ff'],[.48,'#effaff'],[.52,'#aab59a'],[1,'#77776e']].forEach(([p,c])=>gr.addColorStop(p,c));g.fillStyle=gr;g.fillRect(0,0,1024,512);
 g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<70;i++){const x=i*137%1024,y=110+i*53%110;for(let k=0;k<5;k++){g.beginPath();g.arc(x+k*14,y+(k%2)*6,10+k*3%9,0,7);g.fill()}}});
sky.mapping=THREE.EquirectangularReflectionMapping;
S.background=sky;const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromEquirectangular(sky).texture;pm.dispose();
S.fog=new THREE.Fog(0xcfeaff,45,130);R.toneMappingExposure=1.05;
S.children.forEach(o=>{if(o.isDirectionalLight){o.color.set(0xfff4e0);o.intensity=2}});
mat(0x55507a,0,1).color.set(0x5f8f6a);mat(0x66608c,0,1).color.set(0x7aa6a0);
mat(0xffe08a).color.set(0xffffff);

// Yellow sport bike, white shirt
mat(0xd7263d,.5,.25).color.set(0xffc400);mat(0x2455a4).color.set(0xf2f2f2);
function panel(pts,width){const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
 const geo=new THREE.ExtrudeGeometry(s,{depth:width,bevelThickness:.05,bevelSize:.04,bevelSegments:3});geo.translate(0,0,-width/2);
 add(rig,geo,0xffc400,0,0,0,.5,.25)}
panel([[.1,.6],[.75,.8],[1.15,1.25],[.85,1.45],[.35,1.3],[-.05,.95]],.42); // front fairing
panel([[-.5,.98],[-1.55,1.35],[-1.45,1.42],[-.7,1.16]],.24);               // tail
panel([[-.3,.45],[.5,.4],[.7,.75],[-.15,.7]],.4);                          // belly pan
wheels[0].scale.z=1.8;

// Other riders ahead
const rivals=window.rivals=[[9,-2,0x1e6fe0],[15,1.9,0x23a55a],[23,-.4,0xd7263d]].map(([x,z,c])=>{const b=rig.clone();
 b.traverse(o=>{if(o.material===helmet.material||o.material===mat(0xffc400,.5,.25)||o.material===mat(0xd7263d,.5,.25))o.material=mat(c,.5,.3)});
 b.position.set(x,0,z);b.userData.x=x;S.add(b);return b});

// Track side: curbs, sponsor boards, fence and trees
scroll.forEach(q=>q.visible=false);
const boards=[['SMART HELMET','#d7263d'],['RIDE SAFE','#1e6fe0'],['WEAR YOUR GEAR','#f2a900']].map(([text,bg])=>
 new THREE.MeshStandardMaterial({map:canvas(512,96,g=>{g.fillStyle=bg;g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,50)})}));
const side=[];
for(let i=0;i<60;i++){const q=new THREE.Group();q.position.x=i*2-60;S.add(q);side.push(q);
 [-1,1].forEach(z=>{add(q,box(2,.08,.5),i%2?0xe02a2a:0xffffff,0,.02,z*3.75);
  if(i%3===0){const b=new THREE.Mesh(box(5.6,.75,.12),boards[(i/3)%3]);b.position.set(0,.45,z*5);q.add(b)}
  add(q,box(.08,1.8,.08),0x777f88,0,.9,z*6);add(q,box(2,.05,.05),0x777f88,0,1.8,z*6);
  if(i%4===1){add(q,cyl(.18,1.4),0x6b4226,0,.7,z*8.5);add(q,ball(1.1),0x3f8f3a,0,2.2,z*8.5,0,.9)}})}

// Speed and ride time, game style
const hud=document.createElement('div');hud.className='p';
hud.style.cssText='top:104px;left:50%;transform:translateX(-50%);font:italic bold 26px system-ui;border-radius:30px;white-space:nowrap';
document.body.append(hud);
const start=Date.now();let px=lines[0].position.x,last=performance.now();

// Runs just before every frame is drawn
const draw=R.render.bind(R);
R.render=(scene,cam)=>{
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 let dx=px-lines[0].position.x;px=lines[0].position.x;if(dx<0||dx>5)dx=0;
 side.forEach(q=>{q.position.x-=dx;if(q.position.x<-60)q.position.x+=120});
 const stopped=state==='fall'||(ev&&ev.crash)||window.halted;
 rivals.forEach((b,i)=>{
  if(stopped)b.position.x=Math.min(90,b.position.x+9*dt);
  else b.position.x+=(b.userData.x+Math.sin(now/900+i*2)*1.5-b.position.x)*dt;
  b.rotation.x=Math.sin(now/700+i)*.07});
 if(!fpv&&!close){ // chase camera behind the bike; drag to orbit
  const a=angle-.7,d=dist*.7,shake=state==='fall'?.08*Math.sin(now/16):0;
  cam.position.set(-Math.cos(a)*d+shake,2.7,Math.sin(a)*d+.9);cam.lookAt(2.5,1.15,0)}
 const fov=fpv?78:58+(dx>.1?6:0);if(Math.abs(cam.fov-fov)>.1){cam.fov+=(fov-cam.fov)*.1;cam.updateProjectionMatrix()}
 const s=Math.floor((Date.now()-start)/1000);
 hud.textContent=document.getElementById('sv').textContent+'  ⏱ '+String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 draw(scene,cam);
};
})();

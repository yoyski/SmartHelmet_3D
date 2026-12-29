// Realism pass: animated 3D people, rounded glossy vehicles, smooth camera.
// To undo, remove the real.js script tag from index.html.
(()=>{
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);

// Vehicles: side profiles with rounded edges and clear-coat paint
const paint=c=>new THREE.MeshPhysicalMaterial({color:c,metalness:.5,roughness:.3,clearcoat:1,clearcoatRoughness:.08});
const glass=new THREE.MeshStandardMaterial({color:0x1c2b3a,metalness:.95,roughness:.05});
function shell(v,pts,width,m){const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
 const g=new THREE.ExtrudeGeometry(s,{depth:width,bevelThickness:.1,bevelSize:.1,bevelSegments:5});g.translate(0,0,-width/2);
 const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;v.add(o)}
function vehicle(type){
 const v=new THREE.Group(),long={car:2.7,taxi:2.7,jeepney:3.4,bus:4.6,truck:4}[type],h=long/2;
 const body=paint({car:0xb3121f,taxi:0xf4f4f4,jeepney:0xc9ced6,bus:0x1558c0,truck:0x1f6b3a}[type]);
 if(type==='car'||type==='taxi'){
  shell(v,[[-h,.4],[h,.4],[h,.8],[h*.55,.95],[-h*.6,1],[-h,.9]],1.25,body);
  shell(v,[[-h*.6,1.03],[h*.5,1],[h*.15,1.5],[-h*.4,1.52]],1.12,glass);
  shell(v,[[-h*.42,1.54],[h*.12,1.52],[h*.02,1.6],[-h*.34,1.61]],1.1,body);
 }else{
  const top=type==='jeepney'?1.9:2.5;
  shell(v,[[-h,.45],[h,.45],[h,1.2],[h*.92,top],[-h,top]],1.25,body);
  shell(v,[[-h*.9,top*.58],[h*.9,top*.58],[h*.82,top*.86],[-h*.9,top*.86]],1.33,glass);
  if(type==='jeepney'){shell(v,[[-h,.85],[h,.85],[h,1],[-h,1]],1.34,paint(0xffc400));shell(v,[[-h,top+.12],[h*.9,top+.12],[h*.8,top+.22],[-h,top+.22]],1.3,paint(0xc81e2c))}
 }
 [-1,1].forEach(a=>{[-.7,.7].forEach(z=>{add(v,new THREE.TorusGeometry(.25,.11,14,32),0x111111,a*h*.64,.36,z,0,.9);
   add(v,cyl(.17,.2,24),0xd8dde6,a*h*.64,.36,z,.9,.2).rotation.x=Math.PI/2});
  add(v,box(.08,.14,.28),0xff2222,-h-.1,.75,a*.42).material.emissive.set(0x770000);
  add(v,box(.08,.12,.25),0xfff4c2,h+.1,.7,a*.42)});
 return v}
window.setVehicle=(o,type)=>{o.g.clear();o.g.add(vehicle(type));o.speed=2+Math.random()*3};
const names=['car','jeepney','bus','taxi','truck'];
(window.obs||[]).filter(o=>!o.hole).forEach((o,i)=>setVehicle(o,names[i%5]));

// Animated people (downloaded model; stick figures stay if it cannot load)
const mixers=[];
if(THREE.GLTFLoader&&THREE.SkeletonUtils)new THREE.GLTFLoader().load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Xbot.glb',file=>{
 const walk=file.animations.find(a=>a.name==='walk')||file.animations[0];
 const tints=[0xc0392b,0x2a9d8f,0xe08e45,0x6a4c93,0xd9d9d9,0x33658a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.75,skinning:true}));
 const list=(window.people||[]).slice(0,16).concat(window.jay||[]);
 (window.people||[]).slice(16).forEach(p=>p.visible=false);
 list.forEach((p,i)=>{
  const m=THREE.SkeletonUtils.clone(file.scene);
  m.traverse(o=>{if(o.isMesh){o.material=tints[i%6];o.castShadow=true;o.frustumCulled=false}});
  p.children.forEach(c=>c.visible=false);
  const holder=new THREE.Group();holder.add(m);p.add(holder);
  // p already turns around for the other direction, so one fixed turn is enough
  holder.rotation.y=p===window.jay?0:Math.PI/2;
  const mix=new THREE.AnimationMixer(m),act=mix.clipAction(walk);act.play();act.time=Math.random()*walk.duration;
  act.timeScale=p===window.jay?1.6:Math.abs(p.userData.v||1);mixers.push(mix);
  const clip=n=>mix.clipAction(file.animations.find(a=>a.name===n)||walk);
  p.userData.anim={model:m,walk:act,run:clip('run'),idle:clip('idle'),now:act}});
});

// Smooth camera and animation, applied just before each frame is drawn
const eye=new THREE.Vector3();let ready=false,was=false,last=performance.now();
S.onBeforeRender=(renderer,scene,cam)=>{
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 mixers.forEach(m=>m.update(dt));
 if(fpv){was=true;return}
 if(!ready||was){eye.copy(cam.position);ready=true;was=false}
 eye.lerp(cam.position,1-Math.exp(-dt*6));cam.position.copy(eye);cam.updateMatrixWorld();
};
})();

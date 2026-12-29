// Realism pass for bikes, buildings, vehicles and road. To undo, remove the realism.js script tag.
(()=>{
const col=h=>new THREE.Color(h).convertSRGBToLinear();
const std=(c,m=.1,r=.6)=>new THREE.MeshStandardMaterial({color:col(c),metalness:m,roughness:r});
const gloss=c=>new THREE.MeshPhysicalMaterial({color:col(c),metalness:.4,roughness:.28,clearcoat:1,clearcoatRoughness:.06});
const chrome=std(0xdfe3e8,1,.15),black=std(0x111214,.2,.75),dark=std(0x2b2e33,.7,.4),glass=std(0x22364a,.9,.06),lamp=std(0xfff6d5,.3,.2);
lamp.emissive=col(0x554a22);
const M=(p,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const B=(a,b,c)=>new THREE.BoxGeometry(a,b,c),disc=(r,h)=>new THREE.CylinderGeometry(r,r,h,32);
const tube=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),32,r,12);

// Motorcycle parts: tank, seat, fenders, exhaust, mirrors, lights, brake discs
function bikeKit(paint){
 const k=new THREE.Group();
 M(k,new THREE.SphereGeometry(.3,32,20),paint,.2,1.2,0).scale.set(1.25,.62,.72);
 M(k,disc(.055,.03),chrome,.22,1.39,0);
 M(k,tube([[-.2,1.14,0],[-.55,1.16,0],[-.9,1.2,0]],.11),black,0,0,0);
 [1,-1].forEach(x=>{const f=M(k,new THREE.TorusGeometry(.6,.035,10,40,1.7),paint,x,.52,0);f.rotation.z=x>0?.55:.9;f.scale.z=3.2;
  [-.09,.09].forEach(z=>M(k,disc(.2,.012),chrome,x,.52,z).rotation.x=Math.PI/2)});
 M(k,tube([[.45,.65,.2],[.55,.4,.27],[0,.38,.3],[-.55,.5,.3]],.045),chrome,0,0,0);
 M(k,tube([[-.55,.5,.3],[-1.35,.68,.3]],.085),dark,0,0,0);
 [-1,1].forEach(z=>{M(k,tube([[.7,1.46,z*.32],[.68,1.66,z*.44]],.012),dark,0,0,0);
  M(k,new THREE.SphereGeometry(.07,16,12),dark,.68,1.68,z*.46).scale.set(.45,.7,1.2);
  M(k,new THREE.SphereGeometry(.035,12,8),std(0xff9f1c,.3,.3),.92,1.2,z*.2)});
 M(k,new THREE.SphereGeometry(.1,24,16),lamp,1.02,1.27,0).scale.x=.6;
 return k;
}
[[rig,0xffc400]].concat((window.rivals||[]).map((b,i)=>[b,[0x1e6fe0,0x23a55a,0xd7263d][i]])).forEach(([bike,c])=>{
 const paint=gloss(c),old=[mat(0xffc400,.5,.25),mat(0xd7263d,.5,.25),mat(c,.5,.3)];
 bike.traverse(o=>{if(o.isMesh&&old.includes(o.material))o.material=paint});
 bike.add(bikeKit(paint));
});

// Buildings: weathered plaster, framed windows with grilles, air conditioners
function facade(wall){
 const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');
 const rect=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
 rect(0,0,512,1024,wall);
 for(let i=0;i<9000;i++)rect(Math.random()*512,Math.random()*1024,3,3,i%2?'rgba(0,0,0,.06)':'rgba(255,255,255,.07)');
 for(let y=40;y<840;y+=150){rect(0,y+122,512,12,'rgba(255,255,255,.55)');rect(0,y+134,512,8,'rgba(0,0,0,.28)');
  for(let x=28;x<480;x+=122){
   rect(x-7,y-7,100,110,'#e9e6df');rect(x,y,86,96,'#1f3347');
   const gr=g.createLinearGradient(x,y,x+86,y+96);gr.addColorStop(0,'rgba(190,225,255,.75)');gr.addColorStop(.5,'rgba(80,120,160,.15)');gr.addColorStop(1,'rgba(10,20,30,.4)');rect(x,y,86,96,gr);
   if(Math.random()<.4)rect(x,y,30+Math.random()*20,96,['#c9b79c','#8fa7a0','#b86b5e'][x%3]);
   rect(x+41,y,4,96,'#d5d8da');for(let b=x+10;b<x+86;b+=15)rect(b,y+52,2,44,'#222');rect(x,y+52,86,3,'#222');
   rect(x-10,y+103,106,9,'#b9b4aa');rect(x-6,y+112,4,30+Math.random()*30,'rgba(60,45,30,.18)');
   if(Math.random()<.25){rect(x+14,y+74,62,38,'#dcdfe2');for(let s=y+80;s<y+108;s+=6)rect(x+20,s,50,2,'#777')}
  }}
 rect(0,880,512,144,'#55585e');for(let y=890;y<1024;y+=11)rect(16,y,480,5,'#83878d');
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();
 return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.04,roughness:.82});
}
const walls=['#d9b08c','#8fb8ac','#d8c78a','#c98f8c','#a9bd86','#b8b4ad'].map(facade);
const roof=std(0x77756f,0,.95);let n=0;
S.children.forEach(q=>{if(q.isGroup)q.children.slice().forEach(b=>{
 const p=b.geometry&&b.geometry.parameters;if(!p||p.width!==4.4||p.depth!==4)return;
 const w=walls[n++%6],h=p.height*b.scale.y,z=b.position.z,front=z-Math.sign(z)*2.05;
 b.material=[w,w,roof,roof,w,w];
 M(q,B(4.55,.16,4.15),roof,0,h+.02,z);
 [-2.18,2.18].forEach(x=>M(q,B(.14,h,.14),roof,x,h/2,front));
 M(q,disc(.45,.8),chrome,n%2?1:-1,h+.5,z); // rooftop water tank
})});

// Road surface relief
S.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;
 if(p&&p.width===240&&p.depth===7&&o.material.map){o.material.bumpMap=o.material.map;o.material.bumpScale=.03;o.material.needsUpdate=true}});

// Vehicles: detailed car model, plus trim on jeepney, bus and truck
let car=null;
const previous=window.setVehicle;
window.setVehicle=(o,type)=>{
 previous(o,type);o.type=type;const v=o.g.children[0];
 if(type==='car'||type==='taxi'){
  if(!car)return;
  const m=car.clone(),paint=gloss(type==='taxi'?0xf4f4f4:0xb3121f);
  m.traverse(x=>{if(x.name==='body')x.material=paint});
  o.g.clear();o.g.add(m);
  if(type==='taxi')M(m,B(.3,.14,.5),std(0xffc400),-.1,1.02,0);
  return;
 }
 const long={jeepney:3.4,bus:4.6,truck:4}[type],h=long/2,top=type==='jeepney'?1.9:2.5;
 [-h-.14,h+.14].forEach(x=>M(v,B(.14,.2,1.4),chrome,x,.55,0));
 for(let y=.72;y<1.1;y+=.08)M(v,B(.04,.035,.7),chrome,h+.12,y,0);
 [-1,1].forEach(z=>{
  for(let x=-h*.6;x<h*.8;x+=.65)M(v,B(.05,top*.3,.03),dark,x,top*.72,z*.775);
  M(v,B(long*.9,.05,.02),chrome,0,top*.52,z*.74);
  M(v,B(.08,.32,.16),black,h*.9,top*.7,z*.92);
  [-1,1].forEach(a=>{for(let k=0;k<5;k++)M(v,B(.3,.04,.02),dark,a*h*.64,.36,z*.83).rotation.z=k*Math.PI/5});
 });
};
// True-to-life sizes: [length, scale along length, height, width]
const SIZE={car:[4.5,1.55],taxi:[4.5,1.55],jeepney:[6.2,1.72,1.2,1.35],truck:[7.5,1.8,1.25,1.6],bus:[10.5,2.2,1.25,1.65]};
const unsized=window.setVehicle;
window.setVehicle=(o,type)=>{
 unsized(o,type);const v=o.g.children[0],[len,sx,sy,sz]=SIZE[type];o.len=len;o.w={car:2,taxi:2,jeepney:2,truck:2.3,bus:2.4}[type];
 if(!sy){v.scale.setScalar(sx);return}
 v.scale.set(sx,sy,sz);
 v.children.forEach(c=>{const g=c.geometry;
  if(g.type==='TorusGeometry'||g.type==='CylinderGeometry')c.scale.x=sy/sx; // keep wheels round
  if(g.parameters.width===.3&&g.parameters.height===.04)c.visible=false});
};
// Motorcycles a little smaller, closer to a real one next to a person
[rig].concat(window.rivals||[]).forEach(b=>b.scale.setScalar(.8));
const types=['car','jeepney','bus','taxi','truck'];
const refresh=()=>(window.obs||[]).filter(o=>!o.hole).forEach((o,i)=>{const s=o.speed;setVehicle(o,o.type||types[i%5]);o.speed=s});
refresh();

// Car model from the three.js examples; simple cars stay if it cannot load
const js=document.createElement('script');js.src='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/DRACOLoader.js';
js.onload=()=>{
 const draco=new THREE.DRACOLoader();draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/gltf/');
 const loader=new THREE.GLTFLoader();loader.setDRACOLoader(draco);
 loader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/ferrari.glb',file=>{
  const m=file.scene;m.updateMatrixWorld(true);
  const at=name=>m.getObjectByName(name).getWorldPosition(new THREE.Vector3()),f=at('wheel_fl').sub(at('wheel_rl'));
  const turn=new THREE.Group();turn.add(m);turn.rotation.y=Math.atan2(f.z,f.x);turn.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(turn),s=2.9/(box.max.x-box.min.x),c=box.getCenter(new THREE.Vector3());
  turn.position.set(-c.x*s,-box.min.y*s,-c.z*s);turn.scale.setScalar(s);
  m.traverse(x=>{if(!x.isMesh)return;x.castShadow=true;
   if(x.name==='glass')x.material=glass;else if(/^rim|trim/.test(x.name))x.material=chrome});
  car=new THREE.Group();car.add(turn);refresh();
 },undefined,e=>console.error('Car model failed to load',e));
};
document.body.append(js);
})();

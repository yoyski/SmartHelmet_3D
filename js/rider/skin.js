// Skin, clothes and rounder bodies. To undo, remove the skin.js script tag from index.html.
(()=>{
const lin=h=>new THREE.Color(h).convertSRGBToLinear();

// Skin with soft colour variation and pores
const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
g.fillStyle='#b9805a';g.fillRect(0,0,256,256);
for(let i=0;i<5000;i++){g.fillStyle=['#a86f4c','#c68d66','#b5745a','#c99670'][i%4];g.globalAlpha=.25;
 g.beginPath();g.arc(Math.random()*256,Math.random()*256,.5+Math.random()*2,0,7);g.fill()}
const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;
const skin=new THREE.MeshPhysicalMaterial({map,roughness:.55,metalness:0,clearcoat:.15,clearcoatRoughness:.5,
 emissive:lin(0x3a0d05),emissiveIntensity:.25}); // slight warmth in the shadows

// Tubes become tapered limbs with a muscle curve
function shapeBody(root){
 root.children.forEach(o=>{
  if(!o.isMesh||o.userData.skinned)return;o.userData.skinned=true;
  const p=o.geometry.parameters||{},is=(a,b)=>Math.abs(a-b)<.001;
  if(o.geometry.type==='CylinderGeometry'){
   const {radiusTop:rt,radiusBottom:rb,height:h}=p,pts=[];
   for(let i=0;i<=12;i++){const t=i/12;pts.push(new THREE.Vector2((rb+(rt-rb)*t)*(1+.14*Math.sin(Math.PI*t)),h*(t-.5)))}
   o.geometry=new THREE.LatheGeometry(pts,28);
   if(is(rb,.07))o.material=skin;              // forearms
   if(rb>.2){o.scale.x=.82;o.scale.z=1.2}      // chest: wide shoulders, flatter front to back
  }else if(o.geometry.type==='SphereGeometry'){
   const r=p.radius;
   if(is(r,.07)||is(r,.085)||is(r,.0595)){o.material=skin;if(is(r,.07))o.scale.set(1.25,.85,1)}
  }
 });
}
shapeBody(rider);
if(window.stand)shapeBody(window.stand);
// The crash-physics body is the group holding the thick torso tube
S.children.forEach(o=>{if(o.isGroup&&o!==rig&&o.children.some(m=>m.geometry&&m.geometry.parameters&&m.geometry.parameters.radiusBottom===.23))shapeBody(o)});

// Neck and chin under the helmet
const neck=new THREE.Group();head.add(neck);
const part=(geo,x,y)=>{const m=new THREE.Mesh(geo,skin);m.position.set(x,y,0);m.castShadow=true;neck.add(m);return m};
part(new THREE.CylinderGeometry(.085,.105,.22,24),-.02,-.27);
part(ball(.09),.1,-.19).scale.set(1,.75,1.1);

// Bystanders: paint skin, hair, shirt, trousers and shoes onto the animated model
const SKIN=[0x8d5a3b,0xb9805a,0xd6a07a,0xa46c47,0xc68d66,0x7a4a30];
const SHIRT=[0xb83227,0x21867a,0xd9822b,0x574b90,0xe6e6e6,0x2c5f8a];
const PANTS=[0x27364f,0x3b3b3f,0x6b5a41,0x1f2d44,0x2f3e2f,0x4a4a55];
const cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,skinning:true});
const cache={};
function colourFor(name,v,top,k){
 if(/Head|Eye/.test(name)){const hair=v.y>top*.68||(v.z<0&&v.y>top*.2);return hair?0x17100c:SKIN[k]}
 if(/Neck|Hand|ForeArm/.test(name))return SKIN[k];
 if(/Foot|Toe/.test(name))return 0x1b1b1d;
 if(/UpLeg|Leg|Hips/.test(name))return PANTS[k];
 return SHIRT[k];
}
function paint(mesh,k){
 const key=mesh.name+k;
 if(!cache[key]){
  const geo=mesh.geometry.clone(),{position:pos,skinIndex:si,skinWeight:sw}=geo.attributes;
  const bones=mesh.skeleton.bones,hi=bones.findIndex(b=>/Head$/.test(b.name));
  const tip=bones.find(b=>/HeadTop/.test(b.name)),top=tip?tip.position.y:18;
  const col=new Float32Array(pos.count*3),v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
   let best=0,w=-1;
   for(let j=0;j<4;j++){const x=sw.array[i*4+j];if(x>w){w=x;best=si.array[i*4+j]}}
   v.fromBufferAttribute(pos,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(mesh.skeleton.boneInverses[hi]);
   const shade=1+(Math.random()-.5)*.08,cc=lin(colourFor(bones[best].name,v,top,k));
   col.set([cc.r*shade,cc.g*shade,cc.b*shade],i*3);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));cache[key]=geo;
 }
 mesh.geometry=cache[key];mesh.material=cloth;
}

// The animated people and the helmet load late, so keep checking
setInterval(()=>{
 neck.visible=true;
 (window.people||[]).concat(window.jay||[]).forEach((p,i)=>{
  const a=p.userData.anim;if(!a||p.userData.painted)return;p.userData.painted=true;
  a.model.traverse(o=>{if(o.isSkinnedMesh)paint(o,i%6)});
 });
},500);
})();

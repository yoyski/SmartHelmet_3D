// Puts your own helmet model on the rider. Needs helmet_model.js. To undo, remove both script tags.
(()=>{
if(!window.HELMET_GLB||!THREE.GLTFLoader)return; // model file missing: keep the old helmet
const bytes=Uint8Array.from(atob(window.HELMET_GLB),c=>c.charCodeAt(0));
new THREE.GLTFLoader().parse(bytes.buffer,'',gltf=>{
 const model=gltf.scene,materials=[];
 head.children.forEach(c=>c.visible=c===led); // hide the old helmet, keep the status light
 led.position.x=-.37;
 model.scale.setScalar(.75);model.position.set(0,-.02,0); // the model already faces forward (+x)
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material.envMapIntensity=.6;materials.push(o.material)}});
 head.add(model);
 // Keep flashing red during an alert, like the old helmet did
 (function tint(){requestAnimationFrame(tint);materials.forEach(m=>m.emissive.setRGB(helmet.material.color.g<.5?.8:0,0,0))})();
},e=>console.error('Helmet model failed to load',e));
})();

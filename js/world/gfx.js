// Richer colors and softer depth. To undo, remove the gfx.js script tag from index.html.
(()=>{
// Hex colors are written in sRGB; converting them stops the washed-out look
const done=new Set();
const fix=()=>Object.values(mats).forEach(m=>{if(!done.has(m)){done.add(m);if(!m.map)m.color.convertSRGBToLinear();m.envMapIntensity=.7;m.needsUpdate=true}});
fix();setInterval(fix,500);

R.toneMappingExposure=1.3;
// A flat gradient sky. The wrap-around sky showed up black, likely because the chase camera moved while it was being built
// The sun is painted into the sky, so buildings stand in front of it
const skyCanvas=document.createElement('canvas');skyCanvas.width=640;skyCanvas.height=360;
const sg=skyCanvas.getContext('2d'),skyTexture=new THREE.CanvasTexture(skyCanvas);
skyTexture.encoding=THREE.sRGBEncoding;skyTexture.minFilter=THREE.LinearFilter;
window.paintSky=(rise=0,strength=0)=>{
 const grad=sg.createLinearGradient(0,0,0,360);
 grad.addColorStop(0,'#5fb4ff');grad.addColorStop(.4,'#d9f1ff');grad.addColorStop(1,'#f2faff');
 sg.fillStyle=grad;sg.fillRect(0,0,640,360);
 if(strength>0){
  const e=rise*rise*(3-2*rise); // eases out of the horizon and settles gently
  sg.save();sg.translate(640*.62,360*(.4-.29*e));sg.scale(640/innerWidth,360/innerHeight); // keeps the sun round
  const glow=sg.createRadialGradient(0,0,0,0,0,230);
  glow.addColorStop(0,'rgba(255,255,255,1)');glow.addColorStop(.17,'rgba(255,250,210,1)');
  glow.addColorStop(.23,'rgba(255,226,130,.75)');glow.addColorStop(1,'rgba(255,214,120,0)');
  sg.globalAlpha=strength;sg.fillStyle=glow;sg.fillRect(-230,-230,460,460);sg.restore();
 }
 skyTexture.needsUpdate=true;
};
window.paintSky();
// Dark glossy carbon finish for the rider's helmet, which the bright sky had washed out to silver
const shell=helmet.material;
shell.map.encoding=THREE.sRGBEncoding;shell.map.needsUpdate=true;
shell.metalness=.3;shell.roughness=.2;shell.envMapIntensity=.45;shell.needsUpdate=true;
S.background=skyTexture;
S.fog=new THREE.Fog(0xd9e8f5,40,125);

// Warm tropical sun, cool sky shade, warm bounce from the road
S.children.forEach(o=>{
 if(o.isHemisphereLight){o.color.set(0xbcd9ff);o.groundColor.set(0x8a6a48);o.intensity=.8}
 if(o.isDirectionalLight){o.color.set(0xffe2b8);o.intensity=2.4;o.position.set(-10,16,9);
  o.shadow.bias=-.0004;o.shadow.normalBias=.03;
  Object.assign(o.shadow.camera,{left:-24,right:24,top:24,bottom:-24});o.shadow.camera.updateProjectionMatrix()}
});
})();

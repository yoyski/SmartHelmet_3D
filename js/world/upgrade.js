// Visual upgrade only: reflections, road and grass texture, mountains, crash sparks.
// To undo, remove the upgrade.js script tag from index.html.
(()=>{
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

// Sky reflections on the helmet and bike
const sky=canvas(512,256),s=sky.getContext('2d'),gr=s.createLinearGradient(0,0,0,256);
[[0,'#2b2a72'],[.42,'#ff9a8a'],[.5,'#ffe0b0'],[.55,'#4a4038'],[1,'#1d1a18']].forEach(([p,c])=>gr.addColorStop(p,c));
s.fillStyle=gr;s.fillRect(0,0,512,256);
const skyTex=new THREE.CanvasTexture(sky);skyTex.mapping=THREE.EquirectangularReflectionMapping;skyTex.encoding=THREE.sRGBEncoding;
const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromEquirectangular(skyTex).texture;pm.dispose();
S.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.45});

// Grainy asphalt and grass
function grain(base,dots,rx,ry){
 const c=canvas(256,256),g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);
 for(let i=0;i<5000;i++){g.fillStyle=dots[i%dots.length];g.fillRect(Math.random()*256,Math.random()*256,2,2)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
 t.encoding=THREE.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
const road=grain('#3a3b42',['#2a2b30','#52535b','#44454c'],40,1);
const grass=grain('#4f8a46',['#3f7338','#62a052','#6f8f3f'],40,30);
S.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;if(!p||p.width!==240)return;
 if(p.depth===7)o.material=new THREE.MeshStandardMaterial({map:road,roughness:.85});
 if(p.depth===60){o.material=new THREE.MeshStandardMaterial({map:grass,roughness:1});o.scale.z=3}});

// Mountains on both sides
for(let i=0;i<24;i++){const h=7+(i*5%7),m=add(S,new THREE.ConeGeometry(9+(i%3)*2,h,7),i%2?0x55507a:0x66608c,(i%12)*14-77,h/2-.5,i<12?-48:48,0,1);m.castShadow=false}

// Sparks while the bike is falling
const N=150,pos=new Float32Array(N*3),vel=[];
for(let i=0;i<N;i++){vel.push([0,0,0]);pos[i*3+1]=-9}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
const sparks=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffb347,size:.08}));sparks.frustumCulled=false;S.add(sparks);

let px=lines[0].position.x,last=performance.now(),next=0;
(function tick(now){
 requestAnimationFrame(tick);
 const dt=Math.min((now-last)/1000||0,.05);last=now;
 // Move the textures at the same speed as the lane lines
 const dx=px-lines[0].position.x;px=lines[0].position.x;
 if(dx>0&&dx<5){road.offset.x=(road.offset.x+dx/6)%1;grass.offset.x=(grass.offset.x+dx/6)%1}
 for(let i=0;i<N;i++){const v=vel[i],j=i*3;
  if(state==='fall'&&pos[j+1]<0&&i>=next&&i<next+6){pos[j]=Math.random()-.5;pos[j+1]=.1;pos[j+2]=.5;
   v[0]=-2-Math.random()*5;v[1]=1+Math.random()*3;v[2]=Math.random()*3-1}
  if(pos[j+1]>=0){v[1]-=9.8*dt;for(let k=0;k<3;k++)pos[j+k]+=v[k]*dt}}
 next=(next+6)%N;geo.attributes.position.needsUpdate=true;
})(last);
})();

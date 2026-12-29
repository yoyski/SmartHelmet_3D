// Bystander reactions to a crash. To undo, remove the crowd.js script tag from index.html.
(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function bubble(text){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,8,512,112);g.fillStyle='#111';g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,66,490);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:true,toneMapped:false}));s.scale.set(1.8,.45,1);S.add(s);return s}

// Short synthetic scream and gasp sounds
let audio;
function unlock(){const A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A();if(audio)audio.resume()}
addEventListener('keydown',unlock);addEventListener('pointerdown',unlock);
function scream(delay,pitch){if(!audio)return;const t=audio.currentTime+delay,o=audio.createOscillator(),f=audio.createBiquadFilter(),v=audio.createGain();
 o.type='sawtooth';o.frequency.setValueAtTime(pitch,t);o.frequency.linearRampToValueAtTime(pitch*1.6,t+.15);o.frequency.linearRampToValueAtTime(pitch*.8,t+.7);
 f.type='bandpass';f.frequency.value=1500;v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.09,t+.08);v.gain.exponentialRampToValueAtTime(.001,t+.75);
 o.connect(f);f.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.8)}

// Point an arm bone in a direction
function aim(model,name,dir){const b=model.getObjectByName('mixamorig'+name);if(!b||!b.children[0])return;
 b.updateWorldMatrix(true,true);
 const cur=b.children[0].getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize();
 const q=new THREE.Quaternion().setFromUnitVectors(cur,dir.normalize()).multiply(b.getWorldQuaternion(new THREE.Quaternion()));
 b.quaternion.copy(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));b.updateMatrixWorld(true)}

const ROLES=['help','film','film','flee','film','call','flee','film','stare','film','flee','stare'];
const LINES={help:'Sir, are you okay?!',call:'Calling 911!',film:'I’m recording this…',flee:'Aaah! Tulong!',stare:'Oh my God!'};
let cast=null,time=0,last=performance.now(),sentTime=0;

function begin(at){
 time=0;sentTime=0;
 const near=(window.people||[]).filter(p=>p.visible).sort((a,b)=>Math.abs(a.position.x-at.x)-Math.abs(b.position.x-at.x)).slice(0,12);
 let f=0;
 cast=near.map((p,i)=>{const role=ROLES[i],side=p.position.z>0?1:-1;
  const a={p,role,home:p.position.z,pos:p.position.clone(),delay:.6+Math.random()*1.4,say:bubble(LINES[role])};
  a.pos.x=Math.max(at.x-15,Math.min(at.x+15,a.pos.x));
  // Where to go, relative to the rider
  if(role==='help')a.goal=V(.9,0,-.7);else if(role==='call')a.goal=V(-1.2,0,1);
  else if(role==='flee')a.goal=V((a.pos.x<at.x?-1:1)*(14+i),0,side*7-at.z);
  else{const ang=[-2.4,-.8,.6,2.2,-1.6,1.5,3.1][f++%7],r=role==='film'?3.6:5;a.goal=V(Math.cos(ang)*r,0,Math.sin(ang)*r)}
  if(role==='film'){a.phone=new THREE.Mesh(box(.04,.17,.09),mat(0x111111,.5,.3));S.add(a.phone)}
  return a});
 [0,.25,.7].forEach((d,i)=>scream(d,[620,840,500][i]));
}
function end(){
 cast.forEach(a=>{S.remove(a.say);if(a.phone)S.remove(a.phone);a.p.position.z=a.home;a.p.rotation.y=a.p.userData.v>0?0:Math.PI;
  const n=a.p.userData.anim;if(n)play(n,n.walk,Math.abs(a.p.userData.v))});
 cast=null;
}
function play(n,action,speed){if(n.now!==action){n.now.fadeOut(.25);action.reset().fadeIn(.25).play();n.now=action}action.timeScale=speed}

const before=S.onBeforeRender;
S.onBeforeRender=(renderer,scene,cam,target)=>{
 before.call(S,renderer,scene,cam,target);
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 const at=rider.parent===S?rider.position:rig.position;
 if(!cast&&state==='fall')begin(at);
 if(!cast)return;
 if(state==='ride')return end();
 time+=dt;if(state==='sent')sentTime+=dt;
 cast.forEach((a,i)=>{
  const {p,role,pos}=a,n=p.userData.anim;
  let goal=at.clone().add(a.goal);goal.y=0;
  if(sentTime>6&&(role==='help'||role==='call'))goal.add(V(-2.5,0,role==='help'?-2.5:2.5)); // make room for paramedics
  // Stand beside a vehicle, never inside it
  const away=goal.z<at.z?-1:1;
  (window.obs||[]).filter(o=>!o.hole).sort((m,q)=>(m.z-q.z)*away).forEach(o=>{const half=(o.w||1.4)/2+.35;
   if(Math.abs(goal.x-o.g.position.x)<(o.len||2.9)/2+.25&&Math.abs(goal.z-o.z)<half)goal.z=o.z+away*half});
  const d=V(goal.x-pos.x,0,goal.z-pos.z),far=d.length(),go=a.moving=time>a.delay&&far>(a.moving?.15:.7); // once stopped, ignore tiny target shifts
  const run=role==='flee'||role==='help'||role==='call',pace=run?3.6:1.3;
  if(go)pos.addScaledVector(d.normalize(),Math.min(far,pace*dt));
  const face=go?d:V(at.x-pos.x,0,at.z-pos.z);
  p.position.set(pos.x,0,pos.z); // always standing on the road
  p.rotation.y=Math.atan2(-face.z,face.x);
  if(n)play(n,go?(run?n.run:n.walk):n.idle,1);
  p.updateMatrixWorld(true);
  const look=V(face.x,0,face.z).normalize(),right=V(-look.z,0,look.x);
  if(n&&time>a.delay){
   if(role==='film'&&!go)[['Right',1],['Left',-1]].forEach(([s,k])=>{
    aim(n.model,s+'Arm',look.clone().multiplyScalar(.7).addScaledVector(right,k*.3).add(V(0,-.45,0)));
    aim(n.model,s+'ForeArm',look.clone().multiplyScalar(.5).addScaledVector(right,-k*.45).add(V(0,.65,0)))});
   if(role==='flee')['Right','Left'].forEach((s,k)=>{const wave=Math.sin(now/90+k*3)*.4;
    aim(n.model,s+'Arm',right.clone().multiplyScalar(k?-.6:.6).add(V(0,.8,0)));aim(n.model,s+'ForeArm',V(wave*right.x,1,wave*right.z))});
   if(role==='call'&&!go){aim(n.model,'RightArm',look.clone().multiplyScalar(.3).addScaledVector(right,.5).add(V(0,-.7,0)));
    aim(n.model,'RightForeArm',look.clone().multiplyScalar(.1).addScaledVector(right,-.5).add(V(0,.85,0)))}
  }
  if(a.phone){a.phone.visible=!go&&time>a.delay;a.phone.position.set(pos.x+look.x*.38,1.48,pos.z+look.z*.38);a.phone.rotation.y=p.rotation.y;a.phone.updateMatrixWorld()}
  a.say.visible=!fpv&&time>a.delay&&(time+i*1.3)%9<2.5&&i<8;a.say.position.set(pos.x,2.3+(i%3)*.25,pos.z);a.say.updateMatrixWorld();
 });
};
})();

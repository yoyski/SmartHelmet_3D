// Jointed crash physics, staged get-up and impact HUD. To undo, remove the crash.js script tag.
(()=>{
const V=a=>new THREE.Vector3(...a);
// 0 head,1 chest,2 hip,3 elbow,4 hand,5 elbow,6 hand,7 knee,8 foot,9 knee,10 foot
const RIDE=[[.1,2.22,0],[0,1.82,0],[-.35,1.22,0],[.32,1.52,-.37],[.66,1.47,-.35],[.32,1.52,.37],[.66,1.47,.35],[.2,1.1,-.31],[.36,.55,-.33],[.2,1.1,.31],[.36,.55,.33]].map(p=>V(p).multiplyScalar(.8));
const pose=a=>a.map(V);
const SIT=pose([[-.1,1.15,0],[-.1,.78,0],[0,.2,0],[-.3,.5,-.35],[-.32,.08,-.42],[-.3,.5,.35],[-.32,.08,.42],[.45,.55,-.2],[.8,.08,-.22],[.45,.55,.2],[.8,.08,.22]]);
const KNEEL=pose([[.34,1.5,0],[.24,1.14,0],[.05,.55,0],[.42,.85,-.3],[.55,.55,-.22],[.42,.85,.3],[.55,.55,.22],[.5,.6,-.17],[.45,.08,-.17],[.05,.1,.17],[-.45,.08,.17]]);
const STAND=pose([[0,1.85,0],[0,1.48,0],[0,.92,0],[0,1.15,-.34],[.05,.84,-.36],[0,1.15,.34],[.05,.84,.36],[.02,.5,-.14],[0,.08,-.15],[.02,.5,.14],[0,.08,.15]]);

const body=new THREE.Group();S.add(body);body.visible=false;
const BONES=[[1,2,.23,0x2455a4],[1,3,.085,0xf2f2f2],[3,4,.07,0xf2f2f2],[1,5,.085,0xf2f2f2],[5,6,.07,0xf2f2f2],[2,7,.12,0x23252e],[7,8,.09,0x23252e],[2,9,.12,0x23252e],[9,10,.09,0x23252e]];
const meshes=BONES.map(([a,b,r,c])=>({a,b,tube:add(body,new THREE.CylinderGeometry(r*.85,r,1,16),c,0,0,0),end:add(body,ball(r),c,0,0,0),cap:add(body,ball(r*.85),c,0,0,0)}));
const holder=new THREE.Group();body.add(holder);
const LINKS=[[0,1],[1,2],[1,3],[3,4],[1,5],[5,6],[2,7],[7,8],[2,9],[9,10],[0,2]].map(([a,b])=>[a,b,RIDE[a].distanceTo(RIDE[b]),false]);
[[4,1,.35],[6,1,.35],[8,2,.5],[10,2,.5],[7,9,.25],[8,10,.2],[3,2,.35],[5,2,.35]].forEach(l=>LINKS.push([...l,true]));

let pts=RIDE.map(p=>p.clone()),prev=RIDE.map(p=>p.clone()),rest=null,on=false,rt=0,age=0,severe=false,acc=0,spin=0,last=performance.now();
function launch(){
 on=true;age=0;rest=null;severe=false;spin=(Math.random()<.5?-1:1)*(.6+Math.random()*.6);
 const h=1/120,speed=2+Math.random();
 pts=RIDE.map(p=>p.clone().add(rig.position));
 prev=pts.map((p,i)=>{const top=p.y/2.2; // upper body leads, so the rider flips over the bars
  return p.clone().sub(new THREE.Vector3(speed*(.5+top),2+top*1.5+Math.random(),1+top*1.8+(Math.random()-.5)).multiplyScalar(h))});
}
function physics(h){
 pts.forEach((p,i)=>{const v=p.clone().sub(prev[i]).multiplyScalar(.996);prev[i].copy(p);p.add(v);p.y-=9.8*h*h});
 for(let k=0;k<8;k++){
  LINKS.forEach(([a,b,len,min])=>{const d=pts[b].clone().sub(pts[a]),n=d.length()||1;if(min&&n>=len)return;d.multiplyScalar((n-len)/n*.5);pts[a].add(d);pts[b].sub(d)});
  pts.forEach((p,i)=>{const r=i===0?.33:i<3?.23:.1;
   // Vehicles are solid to the fallen rider too: push out through the nearest end or side
   (window.obs||[]).forEach(o=>{if(o.hole)return;
    const dx=p.x-o.g.position.x,dz=p.z-o.z,hx=(o.len||2.9)/2+r,hz=(o.w||1.4)/2+r;
    if(Math.abs(dx)>=hx||Math.abs(dz)>=hz)return;
    if(hx-Math.abs(dx)<hz-Math.abs(dz)){p.x=o.g.position.x+(dx<0?-hx:hx);prev[i].x=p.x}
    else{p.z=o.z+(dz<0?-hz:hz);prev[i].z=p.z}});
   if(p.y<r){const vy=p.y-prev[i].y;p.y=r;
   prev[i].x+=(p.x-prev[i].x)*.06;prev[i].z+=(p.z-prev[i].z)*.06;if(k===0&&vy<-.01)prev[i].y=r+vy*.25}});
 }
}
const ease=(t,a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
// Stages of getting up; each one blends smoothly into the next
function getUp(t){
 const hip=rest[2],ground=new THREE.Vector3(hip.x,0,hip.z),beside=new THREE.Vector3(0,0,rig.position.z-.8);
 // Get up clear of a vehicle in front
 (window.obs||[]).forEach(o=>{const face=o.g.position.x-(o.len||2.9)/2;
  if(!o.hole&&o.g.position.x>0&&Math.abs(ground.z-o.z)<(o.w||1.4)/2+.5)ground.x=Math.min(ground.x,face-1.2)});
 const at=(p,o)=>p.map(v=>v.clone().add(o)),mix=(a,b,k)=>a.map((v,i)=>v.clone().lerp(b[i],k));
 if(t<2)return mix(rest,rest,0);
 if(t<5.3)return mix(rest,at(SIT,ground),ease(t,2,4.8));
 if(t<6.6)return mix(at(SIT,ground),at(KNEEL,ground),ease(t,5.3,6.6));
 if(t<7.7)return mix(at(KNEEL,ground),at(STAND,ground),ease(t,6.6,7.7));
 if(t<10){const k=ease(t,7.7,10),p=at(STAND,ground.clone().lerp(beside,k)),s=Math.sin((t-7.7)*7)*Math.sin(Math.PI*k);
  p[8].x+=s*.3;p[7].x+=s*.15;p[10].x-=s*.3;p[9].x-=s*.15;p[8].y+=Math.max(0,s)*.12;p[10].y+=Math.max(0,-s)*.12;p[4].x-=s*.2;p[6].x+=s*.2;return p}
 if(t<12)return mix(at(STAND,beside),at(KNEEL,beside),Math.sin(Math.PI*ease(t,10,12))*.8);
 const k=ease(t,12,13.8),p=mix(at(STAND,beside),at(RIDE,rig.position),k);p[10].y+=Math.sin(Math.PI*k)*.6;p[9].y+=Math.sin(Math.PI*k)*.4;return p;
}
function draw(p){
 meshes.forEach(m=>{const d=p[m.b].clone().sub(p[m.a]);m.tube.position.copy(p[m.a]).addScaledVector(d,.5);m.tube.scale.y=d.length();
  m.tube.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.cap.position.copy(p[m.a]);m.end.position.copy(p[m.b])});
 holder.position.copy(p[0]);holder.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p[0].clone().sub(p[1]).normalize());
 holder.add(head);head.position.set(0,0,0);
}

// HUD: impact flash and countdown ring
const hud=document.createElement('div');
hud.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4';
hud.innerHTML='<div id="flash" style="position:absolute;inset:0;background:#ff1744;opacity:0"></div><div id="ring" style="position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);width:110px;height:110px;border-radius:50%;display:none;place-items:center"><div style="width:88px;height:88px;border-radius:50%;background:#0f1c2e;display:grid;place-items:center;text-align:center;font:bold 30px system-ui"></div></div>';
document.body.append(hud);
const flash=hud.querySelector('#flash'),ring=hud.querySelector('#ring');

const look=new THREE.Vector3(2.5,1.15,0);
const before=S.onBeforeRender;
S.onBeforeRender=(renderer,scene,cam,target)=>{
 before.call(S,renderer,scene,cam,target);
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 if(state==='fall'&&!on)launch();
 if(on&&state==='ride'){on=false;body.visible=false;rider.visible=true;rig.rotation.y=0}
 ring.style.display=state==='count'?'grid':'none';
 if(state==='count'){ring.style.background=`conic-gradient(#ff3b5c ${left/15*360}deg,#ffffff33 0)`;ring.firstChild.textContent=Math.ceil(left)}
 flash.style.opacity=on?Math.max(0,.7-age*2):0;
 let aim=new THREE.Vector3(2.5,1.15,0);
 if(on){
  age+=dt;
  if(state==='count'&&ev)severe=ev.g>=5;
  if(state==='recover'){if(!rest){rest=pts.map(p=>p.clone());rt=severe?-3:0}rt+=dt;pts=getUp(rt)}
  else{acc+=dt;while(acc>1/120){physics(1/120);acc-=1/120}}
  rider.visible=false;if(window.stand)window.stand.visible=false;
  body.visible=true;draw(pts);body.updateMatrixWorld(true);
  // Bike spins as it slides, then straightens when lifted
  rig.rotation.y=spin*ease(age,0,1.4)*(state==='recover'?1-ease(rt,10,12):1);rig.updateMatrixWorld(true);
  aim=pts[2].clone();
 }
 look.lerp(aim,1-Math.exp(-dt*5));
 if(!fpv&&!close){
  const shake=on&&age<.6?(.6-age)*.25:0;
  cam.position.y+=Math.sin(age*70)*shake;cam.position.x+=Math.sin(age*53)*shake;cam.lookAt(look);cam.updateMatrixWorld();
 }
};
})();

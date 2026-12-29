// Busy city: traffic, pedestrians, crossings. To undo, remove the busy.js script tag.
(()=>{
// Remove the race-track look: sponsor boards go, curbs turn grey
S.children.forEach(o=>{if(o.isGroup)o.children.forEach(c=>{const p=c.geometry&&c.geometry.parameters;if(!p)return;
 if(p.width===5.6)c.visible=false;
 if(p.width===2&&p.height===.08&&p.depth===.5)c.material=mat(0x9b9b9b)})});
[-1,1].forEach(s=>add(S,box(240,.06,3.6),0xb8b2a7,0,0,s*5.8));

// Vehicles replace the orange barriers
const TYPES={car:[2.6,.7,0xd7263d],taxi:[2.6,.7,0xffffff],jeepney:[3.4,1.1,0xc9ced6],bus:[4.6,1.9,0x1e6fe0],truck:[4,1.7,0x2f7d4f]};
function vehicle(type){const [len,h,color]=TYPES[type],v=new THREE.Group();
 add(v,box(len,h,1.4),color,0,.35+h/2,0,.4,.35);
 if(type==='car'||type==='taxi')add(v,box(len*.5,.55,1.3),0x2a3f55,.15,.35+h+.27,0,.8,.15);
 else add(v,box(len*.85,h*.3,1.43),0x2a3f55,0,.35+h*.72,0,.8,.15);
 if(type==='jeepney'){add(v,box(len,.12,1.5),0xd7263d,0,.4+h,0);add(v,box(len,.16,1.43),0xffc400,0,.75,0)}
 if(type==='taxi')add(v,box(.4,.18,.5),0xffc400,.15,1.75,0);
 [-1,1].forEach(a=>{[-.72,.72].forEach(z=>add(v,cyl(.34,.2,20),0x151515,a*len*.32,.34,z).rotation.x=Math.PI/2);
  add(v,box(.06,.14,.3),0xff2222,-len/2,.75,a*.45)});
 return v}
const names=Object.keys(TYPES),traffic=(window.obs||[]).filter(o=>!o.hole);
window.setVehicle=(o,type)=>{o.g.clear();o.g.add(vehicle(type));o.speed=2+Math.random()*3};
traffic.forEach((o,i)=>setVehicle(o,names[(i*2)%5]));

// Zebra crossings with traffic lights
const crossings=[0,1,2].map(i=>{const q=new THREE.Group();q.position.x=i*40-50;S.add(q);
 for(let z=-3;z<=3;z+=.8)add(q,box(2.2,.02,.4),0xffffff,0,.025,z);
 [-4.3,4.3].forEach(z=>{add(q,cyl(.07,3),0x33363c,1.5,1.5,z);add(q,box(.25,.7,.25),0x15161a,1.5,3.2,z);add(q,ball(.09),0x22ff66,1.33,3,z)});return q});

// People walking
function person(color){const p=new THREE.Group();S.add(p);
 p.userData.legs=[-.12,.12].map(z=>{const l=new THREE.Group();l.position.set(0,.8,z);p.add(l);limb(l,[0,0,0],[0,-.75,0],.08,0x2b2d42);return l});
 limb(p,[0,.8,0],[0,1.35,0],.18,color);add(p,ball(.17),0xc99272,0,1.65,0);return p}
const colors=[0xe63946,0x2a9d8f,0xf4a261,0x6a4c93,0xf1faee,0x457b9d];
const people=window.people=[];
for(let i=0;i<28;i++){const p=person(colors[i%6]);p.position.set(i*4.3-60,0,(i%2?1:-1)*(4.6+(i*7%5)*.45));p.userData.v=(i%3?1:-1)*(.7+(i%4)*.2);people.push(p)}
const jay=window.jay=person(0xffd000);jay.visible=false;
window.jaywalk=()=>{jay.visible=true;jay.position.set(11,0,-4.5)};

const wrap=(o,dx)=>{o.position.x-=dx;if(o.position.x<-60)o.position.x+=120;if(o.position.x>60)o.position.x-=120};
let px=lines[0].position.x,last=performance.now();
const draw=R.render.bind(R);
R.render=(scene,cam)=>{
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 let dx=px-lines[0].position.x;px=lines[0].position.x;if(dx<0||dx>5)dx=0;
 const crashed=state==='fall'||(ev&&ev.crash);
 crossings.forEach(q=>wrap(q,dx));
 people.concat(jay).forEach((p,i)=>{
  if(p===jay){if(!jay.visible)return;jay.position.x-=dx;if(jay.position.z<4.8)jay.position.z+=4*dt;if(jay.position.x<-20)jay.visible=false}
  else{wrap(p,dx-p.userData.v*dt);p.rotation.y=p.userData.v>0?0:Math.PI}
  p.userData.legs.forEach((l,k)=>l.rotation.z=Math.sin(now/160+i+k*Math.PI)*.5)});
 // Traffic keeps driving, and stops short of a fallen rider
 traffic.forEach(o=>{const gap=o.g.position.x;
  if(!crashed)o.x+=o.speed*dt;else if(gap>-3&&gap<7)o.x+=(7-gap)*dt*3;
  if(gap>100)o.x-=70});
 draw(scene,cam);
};
})();

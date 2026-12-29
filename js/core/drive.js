// Riding simulator. Demo time: 1 second = 1 ride minute. To undo, remove the drive.js script tag.
(()=>{
const css=document.createElement('style');css.textContent='#bar,body>button:not(#viewbtn){display:none!important}';document.head.append(css);
// Switch between outside view and the rider's view through the visor
const vb=document.createElement('button');vb.id='viewbtn';vb.textContent='Switch view';
vb.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:7';
vb.onclick=()=>{view.click();vb.textContent=fpv?'Outside view':'Visor view';vb.blur()};document.body.append(vb);
vb.click(); // start in visor view
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='v')vb.textContent=fpv?'Outside view':'Visor view'});
const keys={},touch={},AIR=34,HUM=70;
let speed=0,D=0,z=0,bump=0,last=performance.now(),slowWarn=0;
let ride=0,sinceDrink=0,sinceBreak=0,heart=80,skin=34,slide=0,fallT=0,seq=null,seqT=0,next='',ask=null,askEnd=0,shown='';
const warned={};
let manual=null; // heart rate set on the slider, held until the rider recovers
const talk=(file,text)=>line('Helmet',file,text);
sub.textContent='Up/W gas · Down/S brake · Left/Right steer · Space: I\'m okay · H: help · V: visor. Phone: hold to ride, sides steer, bottom brakes.';

// Obstacles
const obs=window.obs=[];
let doom=null;
for(let i=0;i<6;i++){const g=new THREE.Group(),hole=i%2===1;S.add(g);
 if(hole)add(g,cyl(.6,.03,24),0x0a0a0a,0,.03,0);
 else{add(g,box(.5,.7,1),0xff6a00,0,.35,0);add(g,box(.52,.18,1.02),0xffffff,0,.45,0)}
 obs.push({g,hole,x:35+i*22,z:[-2,0,2][i*2%3],hit:false})}
const clearAhead=()=>obs.forEach(o=>{if(o.x-D<25)o.x+=45});

// Standing rider, used off the bike
const stand=window.stand=new THREE.Group();S.add(stand);stand.visible=false;
[-.18,.18].forEach(s=>{limb(stand,[0,.08,s],[0,.9,s*.7],.11,0x23252e);limb(stand,[0,1.5,s*1.5],[.05,.95,s*2],.08,0xf2f2f2)});
limb(stand,[0,.9,0],[0,1.5,0],.24,0x2455a4);
const bottle=add(stand,cyl(.08,.3),0x39c0ff,.35,1.55,.1);

function crash(g){
 if(state!=='ride'||!doom)return; // only an accident started by a button can crash
 slide=speed*.12;fallT=0;hush();reset();ask=null;seq=null;
 ev={...EVENTS.crash,g,hr:118,silent:true};state='fall';speed=0;
}
// A sequence is a timed animation; the rider cannot ride until it ends
function start(kind){seq=kind;seqT=0;ask=null;state='recover';ev=null;speed=0;helmet.material.color.set(0xffffff)}
function finish(msg){seq=null;reset();clearAhead();rig.add(rider);sub.textContent=msg}
function okay(){
 if(state!=='count')return;
 const fell=ev.crash,severe=ev.g>=5;hush();line('Rider','rider_ok','I\'m okay.');
 if(fell){start('up');if(severe)seqT=-3}else reset(); // only a fall stops the ride
 heart=80;manual=null; // I'm okay: the reading settles back to normal
}
function sos(){
 if(state==='count'){left=0;ev={...ev,help:true,silent:false}}
 else if(state==='ride'){reset();ask=null;seq=null;ev={...EVENTS.help};alarm()}
 if(ev&&!ev.crash)window.halted=true; // asking for help stops the rider
}

addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;
 if(k.startsWith('arrow')||k===' ')e.preventDefault();
 if(k===' ')okay();if(k==='h')sos()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const cv=R.domElement;cv.onpointermove=null;
cv.onpointerdown=e=>touch[e.pointerId]=[e.clientX/innerWidth,e.clientY/innerHeight];
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>delete touch[e.pointerId]));

// Pop-up response choices
const pop=document.createElement('div');pop.className='p';pop.id='pop';
pop.style.cssText='top:40%;left:50%;transform:translate(-50%,-50%);display:none;z-index:6;gap:10px;flex-wrap:wrap;justify-content:center;width:min(340px,86vw)';
document.body.append(pop);
const stop=(kind,file,text)=>{hush();line('Rider',file,text);ask=null;seq='pull';next=kind};
const status=['Check status',()=>{ask=null;talk('status_now','Heart rate '+Math.round(heart)+'. No alert sent.')}];
const CHOICES={
 count:[['I\'m okay',okay],['Help!',sos]],
 sent:[['Restart demo',()=>{hush();heart=80;skin=34;sinceDrink=sinceBreak=0;finish('Ride restarted.')}]],
 water:['I drank water','Keep riding'].map(l=>[l,()=>l==='Keep riding'?dizzy():report(l)]),
 rest:[['Keep riding',()=>dizzy()],status],
 long:['I rested','Keep riding'].map(l=>[l,()=>l==='Keep riding'?dizzy():report(l)])
};
// A pop-up reply does the same as the matching button in the bottom bar
function report(label){const b=[...menu.children].find(x=>x.textContent===label);if(b)b.click()}
function popup(){
 if(state!=='ride'||performance.now()>askEnd)ask=null;
 const mode=state==='count'||state==='sent'?state:ask||'';
 if(mode===shown)return;
 shown=mode;pop.textContent='';pop.style.display=mode?'flex':'none';
 (CHOICES[mode]||[]).forEach(([label,act])=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='font-size:18px;padding:14px 20px';b.onclick=()=>{act();b.blur()};pop.append(b)});
}
// Advisories repeat no sooner than 15 ride minutes and never send an SMS
function advise(name,n,choice){
 const now=performance.now();if(ask||seq||now<(warned[name]||0))return;
 warned[name]=now+15000;say(n);ask=choice;askEnd=now+12000;
}

const ease=(a,b)=>{const k=Math.max(0,Math.min(1,(seqT-a)/(b-a)));return k*k*(3-2*k)};
const mix=(a,b,k)=>a+(b-a)*k;
function offBike(x,y,zz){stand.visible=true;rider.visible=false;stand.position.set(x,y,zz);stand.add(head);head.position.set(0,1.82,0)}
function onBike(){stand.visible=false;rider.visible=true;rider.add(head);head.position.set(.1,2.22,0)}
function lie(x,zz,k){S.add(rider);rider.position.set(x,mix(.25,-.95,k),zz);rider.rotation.set(mix(1.45,0,k),0,0)}

function animate(){
 onBike();bottle.visible=false;
 if(state==='fall'||(ev&&ev.crash)){ // thrown from the bike, slides, then lies still
  const k=Math.min(1,fallT/.9);lie(k*(1+slide*.4),z+k*1.6,0);rider.position.y+=Math.sin(k*Math.PI)*slide*.08;
 }else if(seq==='up'){
  const x=1+slide*.4,side=z+1.6;let msg='Alert cancelled. Rider is still, checking body…';
  if(seqT<6){rig.rotation.x=1.35;lie(x,side,ease(2,4.5));if(seqT>2)msg='Sitting up slowly…'}
  else if(seqT<12){rig.rotation.x=mix(1.35,0,ease(10,12));const k=ease(7.5,10);
   offBike(mix(x,0,k),mix(-.55,0,ease(6,7.5))+(k>0&&k<1?Math.abs(Math.sin(seqT*7))*.06:0),mix(side,z-.8,k));
   msg=seqT<7.5?'Standing up…':seqT<10?'Walking to the bike…':'Lifting the bike…'}
  else{rig.rotation.x=0;msg='Checking the bike and getting on…'}
  info.textContent=msg;
  if(seqT>14)finish('Ready. Get checked if anything hurts.');
 }else if(seq==='calm'){
  info.textContent='Alert cancelled. Taking a moment…';if(seqT>3)finish('Ready to ride.');
 }else if(seq==='drink'||seq==='rest'){
  const drink=seq==='drink';rig.rotation.x=0;offBike(-.3,0,z+(z>0?-1.1:1.1));bottle.visible=drink;
  if(drink){bottle.position.y=seqT>1&&seqT<4?1.75:1.1;info.textContent='Stopped. Drinking water…'}
  else info.textContent='Resting in the shade…';
  if(seqT>(drink?5:9)){if(drink)sinceDrink=0;else{sinceBreak=0;skin=34;heart=82}
   finish(drink?'Drink recorded.':'Break finished.')}
 }else if(rider.parent!==rig){rig.add(rider);rider.position.set(0,0,0);rider.rotation.set(0,0,0)}
}

// CPU rider and scenario choices
const auto=true;let lane=0; // the CPU rider is always on
const menu=document.createElement('div');menu.id='menu';
menu.style.cssText='position:fixed;bottom:10px;left:8px;right:8px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;z-index:5';
document.body.append(menu);
function choice(label,act){const b=document.createElement('button');b.textContent=label;b.style.cssText='font-size:13px;padding:8px 10px';b.onclick=()=>{act(b);b.blur()};menu.append(b)}
const free=()=>state==='ride'&&!seq;
function warn(n,c){hush();say(n);ask=c;askEnd=performance.now()+12000;warned[{3:'water',4:'heat',5:'long'}[n]]=performance.now()+15000}
choice('Hit car',()=>wreck('car'));
choice('Hit jeepney',()=>wreck('jeepney'));
choice('Hit bus',()=>wreck('bus'));
choice('Hit truck',()=>wreck('truck'));
choice('Person crossing',()=>{if(free()&&!doom){ask=null;speed=Math.max(speed,45);window.jaywalk&&window.jaywalk();doom={person:.9};sub.textContent='Someone steps into the road!'}});
// Put a vehicle ahead in the rider's lane
function wreck(type){
 if(!free())return;
 const o=obs.find(v=>!v.hole&&v.x-D>25)||obs[0];
 o.x=D+16;o.z=z;o.hit=false;window.setVehicle&&window.setVehicle(o,type);o.speed=0;
 // Move other vehicles out of the way, or a solid one could stop the bike short of its target
 obs.forEach(v=>{const x=v.x-D;if(v!==o&&!v.hole&&x>0&&x<30&&Math.abs(v.z-z)<2)v.x+=60});
 ask=null;speed=Math.max(speed,55);doom={type};
}
function dizzy(){if(free()){hush();ask=null;doom={dizzy:3.5};sub.textContent='Rider keeps going and starts to feel dizzy…'}}
// Used by sliders.js to read and set the readings
window.vitals={get heart(){return ev&&ev.hr?ev.hr:heart},get thirst(){return sinceDrink},
 setHeart(v){if(!free())return;heart=v;manual=v<121?v:null;if(v>=121){ask=null;ev={...EVENTS.hr,hr:v};alarm();heart=100}},
 setThirst(v){if(!free())return;sinceDrink=v;if(v>=45){heart=Math.max(heart,96);warn(3,'water')}}};
// Used by hot.js: k goes from 0 to 1 as the sun rises, then the warning plays
window.heatUp=k=>{if(!free())return false;skin=34+2.8*k;heart=80+24*k;if(k>=1)warn(4,'rest');return true};
choice('Long ride',()=>{if(free()){sinceBreak=120;warn(5,'long')}});
choice('Low oxygen',()=>{if(free()){ask=null;ev={...EVENTS.oxy};alarm()}});
choice('Pothole',()=>{if(free()){bump=.3;sub.textContent='Pothole: 2.5 g bump, not classed as a crash.'}});
// Rider reports, each answered by the helmet assistant
function tell(said,file,replies,update){
 if(!free())return;
 hush();ask=null;update();
 line('Rider',file,said);talk('chat',replies[Math.random()*replies.length|0]);
}
choice('I drank water',()=>tell('I drank water.','rider_water',
 ['Nice, staying hydrated helps you stay focused. I have logged it.','Great, drink recorded. I will keep an eye on the heat for you.'],
 ()=>{sinceDrink=0;manual=null;heart=Math.min(heart,85)}));
choice('I rested',()=>tell('I already rested.','rider_rested',
 ['Good to hear. I have reset your break timer. Ride safe.','Welcome back. If you still feel tired, it is okay to rest longer.'],
 ()=>{sinceBreak=0;skin=34;manual=null;heart=Math.min(heart,82)}));
choice('I\'m tired',()=>tell('I am feeling tired.','rider_tired',
 ['Please find a safe place to stop and rest for a while.','Tiredness slows your reactions. Pull over somewhere safe when you can.'],
 ()=>{}));
choice('How am I?',()=>tell('How am I doing?','rider_status',
 [`Your heart rate is ${Math.round(heart)}. Last drink ${Math.floor(sinceDrink)} minutes ago, last break ${Math.floor(sinceBreak)} minutes ago.`],
 ()=>{}));
// These two appear only in their own pop-ups, not in the bottom bar
[...menu.children].forEach(b=>{if(b.textContent==='I drank water'||b.textContent==='I rested')b.style.display='none'});
// Is a lane blocked just ahead?
const blocked=(l,from)=>obs.some(o=>{const x=o.x-D-from;return x>-(o.len||2)/2&&x<14+(o.len||0)/2&&Math.abs(o.z-l)<1.6});

const draw=R.render.bind(R);
R.render=(scene,cam)=>{
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 const t=Object.values(touch);
 let gas=keys.arrowup||keys.w||t.some(p=>p[1]<.75),brake=keys.arrowdown||keys.s||t.some(p=>p[1]>=.75);
 let steer=(keys.arrowright||keys.d||t.some(p=>p[0]>.66)?1:0)-(keys.arrowleft||keys.a||t.some(p=>p[0]<.33)?1:0);
 // Other riders steer around obstacles
 (window.rivals||[]).forEach(b=>{if(b.userData.lane===undefined)b.userData.lane=b.position.z;
  if(blocked(b.userData.lane,b.position.x))b.userData.lane=[-2,0,2].find(l=>!blocked(l,b.position.x))??b.userData.lane;
  b.position.z+=(b.userData.lane-b.position.z)*Math.min(1,dt*3)});
 // A chosen accident takes over the controls until the impact
 if(state!=='ride')doom=null;
 if(doom){
  gas=speed<55;brake=false;steer=0;
  if(doom.dizzy){doom.dizzy-=dt;steer=Math.sin(now/220)*.8;if(doom.dizzy<=0){doom=null;wreck('car')}}
  else if(doom.person){doom.person-=dt;brake=true;gas=false;steer=1;if(doom.person<=0)crash(5)}
 }
 const riding=state==='ride'||!!(!seq&&ev&&!ev.crash); // a talking helmet does not stop the bike
 // CPU drives unless you are pressing a control
 if(auto&&!doom&&riding&&!seq&&!gas&&!brake&&!steer){
  const taken=l=>blocked(l,0)||(window.rivals||[]).some(b=>b.position.x>-2&&b.position.x<8&&Math.abs(b.position.z-l)<1);
  let wait=false;
  if(taken(lane)){const open=[-2,0,2].find(l=>!taken(l));if(open===undefined)wait=true;else lane=open}
  gas=!wait&&speed<60;brake=wait&&speed>15;steer=Math.max(-1,Math.min(1,(lane-z)*2));
 }
 if(seq==='pull'){ // slow down and move to the roadside before stopping
  gas=false;brake=speed>15;steer=z<2.4?1:0;
  if(state!=='ride')seq=null;
  else if(speed<=15){speed=Math.max(0,speed-12*dt);if(speed<1)start(next)}
 }
 // After Help: slow down, move to the roadside and stay stopped
 if(state==='ride')window.halted=false;
 if(state==='sent'&&ev&&!ev.crash)window.halted=true; // any sent alert stops the rider before help arrives
 if(window.halted){
  gas=false;brake=speed>15;steer=speed>1&&z<2.4?1:0;
  if(speed<=15)speed=Math.max(0,speed-12*dt);
 }
 if(riding){
  speed=Math.max(0,Math.min(120,speed+(brake?-45:gas?18:-7)*dt));
  const z0=z;
  if(speed>1)z=Math.max(-3,Math.min(3,z+steer*3*dt*Math.min(1,speed/20)));
  // CPU never moves sideways into a vehicle that is alongside
  if(auto&&!doom&&obs.some(o=>!o.hole&&Math.abs(o.x-D)<(o.len||2.9)/2+2&&Math.abs(o.z-z)<1.15&&Math.abs(o.z-z0)>=1.15))z=z0;
  rig.rotation.x+=(steer*Math.min(speed/60,1)*.35-rig.rotation.x)*.1;
  rig.rotation.z+=((brake&&speed>5?-.05:gas&&speed>1&&speed<60?.03:0)-rig.rotation.z)*.1;
  if(Math.abs(z)>=3&&speed>60)crash(5);
 }else if(!seq){fallT+=dt;
  if(ev&&ev.crash)D+=slide*Math.max(0,1-fallT/1.5)*dt;
  else{speed=Math.max(0,speed-25*dt);if(state==='count')z+=(2.6-z)*dt}
 }
 if(seq&&seq!=='pull')seqT+=dt;
 D+=speed*.2*dt;
 // Safety gap for the CPU: follow the vehicle ahead, and hold back the one behind
 if(auto&&!doom&&riding){
  obs.forEach(o=>{const x=o.x-D,r=(o.len||2.9)/2+2;if(o.hole||Math.abs(x)>=r||Math.abs(o.z-z)>=1.15)return;
   o.x=D+(x<0?-r:r);if(x>=0)speed=Math.min(speed,Math.max(o.speed||0,2)*5)});
  (window.rivals||[]).forEach(b=>{const x=b.position.x;if(Math.abs(x)<2.2&&Math.abs(b.position.z-z)<.9)b.position.x=x<0?-2.2:2.2});
 }
 lines.forEach((l,k)=>l.position.x=(((k-15)*4-D+60)%120+120)%120-60);
 wheels.forEach(w=>w.rotation.z=-D*2);

 obs.forEach(o=>{let x=o.x-D;
  if(x<-14){o.x=D+90+Math.random()*30;o.z=[-2,0,2][Math.random()*3|0];o.hit=false;x=o.x-D}
  o.g.position.set(x,0,o.z);
  if(state==='ride'&&!o.hit&&speed>5&&Math.abs(x)<(o.hole?1.2:(o.len||2.9)/2+1.25)&&Math.abs(o.z-z)<(o.hole?.9:(o.w||1.2)/2+.35)){o.hit=true;
   if(!o.hole)crash(speed>40?6:3);
   else if(speed>90)crash(5);
   else{bump=.3;speed*=.85;sub.textContent='Pothole: 2.5 g bump, not classed as a crash.'}}});
 // Vehicles are solid in every state: no motorcycle may overlap one.
 // A chosen accident still hits, because the hit check above runs first.
 {
  obs.forEach(o=>{if(o.hole)return;const r=(o.len||2.9)/2+1.25,w=(o.w||1.4)/2+.35;
   let x=o.x-D;const dz=z-o.z;
   if(Math.abs(x)<r&&Math.abs(dz)<w){
    const side=o.z+(dz<0?-w:w);
    if(w-Math.abs(dz)<r-Math.abs(x)&&Math.abs(side)<=3)z=side; // brushing the side
    else{if(x>0){speed=Math.min(speed,(o.speed||0)*5);if(ev&&ev.crash&&!seq)slide=0} // a sliding bike stops at the bumper
     o.x=D+(x<0?-r:r);x=o.x-D} // bumper to bumper
    o.g.position.x=x;rig.position.z=z}
   (window.rivals||[]).forEach(b=>{const gap=b.position.x-x;
    if(Math.abs(gap)<r&&Math.abs(b.position.z-o.z)<w)b.position.x=x+(gap<0?-r:r)});
  });
 }
 (window.rivals||[]).forEach(b=>{if(speed>5&&Math.abs(b.position.x)<1.6&&Math.abs(b.position.z-z)<.7)crash(6)});
 bump=Math.max(0,bump-dt);rig.position.set(0,Math.sin(bump/.3*Math.PI)*.18,z);

 // Body and weather model (simulated values)
 if(state==='ride'){
  ride+=dt;sinceDrink+=dt;sinceBreak+=dt;
  const dry=Math.max(0,sinceDrink-30),hot=AIR>=32&&HUM>=60;
  skin+=((34+Math.min(3,sinceBreak*.03))-skin)*dt*.2;
  heart+=((manual??80+speed*.12+dry*.35)-heart)*dt*.15;
  if(speed>80&&now>slowWarn){slowWarn=now+10000;talk('overspeed','You are riding too fast. Please slow down.')}
  if(sinceBreak>=120)advise('long',5,'long');
  else if(hot&&skin>=36&&heart>=100)advise('heat',4,'rest');
  else if(sinceDrink>=45&&heart>=(hot?88:95))advise('water',3,'water');
  // Ignored warnings: heart rate keeps rising until it is confirmed abnormal
  if(heart>=121&&!seq){ask=null;ev={...EVENTS.hr,hr:Math.round(heart)};alarm();heart=100;sinceDrink=30}
 }
 animate();
 cur[5]={hr:Math.round(heart),tp:+skin.toFixed(1)};

 const hr=ev?ev.hr:Math.round(heart),kmh=Math.round(speed),g=ev?ev.g:bump>0?2.5:1;
 [['h',hr/160,hr+' bpm'],['g',g/8,g+' g'],['s',speed/120,kmh+' km/h']].forEach(([i,n,label])=>{
  document.getElementById(i).style.width=n*100+'%';document.getElementById(i+'v').textContent=label});
 if(state==='ride')info.textContent=(seq?'Pulling over…':kmh?'Riding':'Stopped')+
  '\nRide time '+Math.floor(ride)+' min · since drink '+Math.floor(sinceDrink)+' min'+
  '\nAir '+AIR+' °C, humidity '+HUM+'% · skin '+skin.toFixed(1)+' °C';
 popup();draw(scene,cam);
};
})();

const HELMET=['Crash detected. Say I\'m okay, or I will send an alert.','Your heart rate is unusual. Please stop safely.','Possible dehydration risk. Please stop safely and drink water.','You may be overheating. Rest in the shade.','You have been riding for two hours. Take a break.','Your reading is outside the normal range. Please do not continue riding.','Sending your location now.','Your alert has been acknowledged.'];
const RIDER={ok:"I'm okay.",help:'Help!',water:'I drank water.',status:'Check status.'};
const sub=document.createElement('div');sub.className='p';sub.style.cssText='bottom:140px;left:50%;transform:translateX(-50%);width:min(520px,86vw);text-align:center;font-size:16px';document.body.append(sub);
let queue=Promise.resolve(),run=0;
function line(who,file,text){const id=run;queue=queue.then(()=>new Promise(done=>{
 if(id!==run)return done();sub.textContent=who+': '+text;
 const tts=()=>{if(!window.speechSynthesis)return setTimeout(done,2000);const u=new SpeechSynthesisUtterance(text);u.pitch=who==='Helmet'?1.2:.8;u.onend=u.onerror=done;speechSynthesis.speak(u)};
 const a=new Audio('audio/'+file+'.mp3');current=a;a.onended=a.onpause=done;a.play().catch(tts)}))}
let current=null;
let last='ride';
const say=n=>line('Helmet',n,HELMET[n-1]);
function hush(){run++;if(current)current.pause();window.speechSynthesis&&speechSynthesis.cancel();queue=Promise.resolve();sub.textContent='Pick a scene.'}

EVENTS.oxy={name:'Low oxygen reading',hr:112,g:1,sp:88,n:6};EVENTS.crash.n=1;EVENTS.hr.n=2;
const basePriority=priority;priority=e=>e.sp<90?'1 (Critical)':basePriority(e);
const baseAlarm=alarm;alarm=()=>{baseAlarm();if(ev.n)say(ev.n)};
// Triage minimum rules from Table 3.3
priority=e=>{const hr=e.hr,o=e.sp||98,tp=e.tp||36.5;
 if(hr<40||hr>140||o<90||(e.g>=5&&e.silent))return '1 (Critical)';
 if(e.help||e.crash||e.g>=5||hr<50||hr>120||o<=94||tp<35||tp>=38.5)return '2 (Urgent)';
 return '3 (Non-urgent)'};
const ok=["I'm okay",'ok'],help=['Help!','help'],quiet=['No response','wait'],water=['I drank water','water'],status=['Check status','status'];
// [name, situation, event or null, spoken line, choices, values]
const SCENARIOS=[
 ['Normal riding','PPG checks every 30 s. EEG, temperature and GPS stay off.',null,0,[status,help]],
 ['Pothole','A 2.5 g bump. AI 1 should not class it as a crash.','pothole',0,[status]],
 ['Minor fall','Low-speed slip. The rider is conscious.','crash',0,[ok,help,quiet],{g:3}],
 ['Severe crash','High impact. The rider may be unable to respond.','crash',0,[help,quiet],{g:6}],
 ['Abnormal heart rate','Heart rate reaches 150 bpm with no impact.','hr',0,[help,ok,quiet]],
 ['Low oxygen','A triggered reading shows SpO₂ at 88%.','oxy',0,[help,ok,quiet]],
 ['Dehydration risk','Long, hot ride with no reported drink.',null,3,[water,status],{hr:105}],
 ['Overheating risk','High air temperature; heart rate and skin temperature rising.',null,4,[status],{hr:115,tp:37.8}],
 ['Long ride','Two hours of riding without a break.',null,5,[status]]];
let cur=SCENARIOS[0],logs=[],note='';
const bar=document.getElementById('bar');
const log=t=>{logs=[...logs,new Date().toLocaleTimeString()+' '+t].slice(-3)};
function load(i){cur=SCENARIOS[i];const[name,story,key,n,choices,v]=cur;hush();reset();logs=[];note='';
 Object.assign(EVENTS.crash,{g:6,hr:118},key==='crash'?v:{});EVENTS.crash.silent=true;
 if(key)trigger(key);if(n)say(n);sub.textContent=story;log(name+' started');
 show(name+'\n'+story);render(i)}
function render(i){bar.textContent='';SCENARIOS.forEach((c,k)=>{const b=document.createElement('button');b.textContent=c[0];if(k===i)b.style.outline='3px solid #ffc629';b.onclick=()=>load(k);bar.append(b)});
 const br=document.createElement('div');br.style.width='100%';bar.append(br);
 cur[4].forEach(([t,a])=>{const b=document.createElement('button');b.textContent=t;b.className='c';b.onclick=()=>respond(t,a);bar.append(b)})}
function respond(t,a){
 if(a!=='wait'){hush();line('Rider','rider_'+a,t)}
 log('Rider: '+t);
 if(a==='wait')note=state==='count'?'No reply: the alert sends when the countdown ends.':'No countdown is running.';
 if(a==='ok'){if(state==='count'){reset();note='Alert cancelled. No SMS sent.';log('Sensors powered down')}else note='No countdown to cancel.'}
 if(a==='help'){if(state==='count'){ev={...ev,help:true,silent:false};left=0}else if(state!=='sent'){reset();ev=EVENTS.help;alarm()}note='Help request received.'}
 if(a==='water')note='Drink recorded. No SMS, no change in priority.';
 if(a==='status'){const text='Heart rate '+(ev?ev.hr:(cur[5]||{}).hr||80)+'. '+(state==='sent'?'Alert was sent.':'No alert sent.');line('Helmet','status_'+text.match(/\d+/)[0]+(state==='sent'?'_sent':''),text);note=text}
 if(state!=='count'&&state!=='sent')show(cur[0]+'\n'+note);else log(note)}
load(0);
(function watch(){requestAnimationFrame(watch);
 if(state!==last){
  if(state==='count'){log('Trigger confirmed: full activation')}
  if(state==='sent'){log('SMS attempt 1 of up to 3, priority '+priority(ev));say(7);const id=run;
   setTimeout(()=>{if(id===run&&state==='sent'){say(8);log('Responder acknowledged')}},5000)}
  last=state}
 const full=state==='count'||state==='sent',v=ev||cur[5]||{},on=x=>full?x:'off';
 const power=state==='sent'?'3 Alert':full?'2 Full activation':state==='ride'?'0 Standby / 1 Check':'1 Check';
 document.getElementById('sys').textContent=['Power state: '+power,'PPG: '+(v.hr||80)+' bpm','SpO₂: '+on((v.sp||98)+'%'),
  'Skin temp: '+on((v.tp||36.5)+' °C'),'EEG: '+on('supporting only'),'GPS: '+on('fix (sample)'),
  'AI 1 crash: '+(ev&&ev.crash?'CRASH':'no crash'),'AI 3 triage: '+(full?priority(ev):'idle'),'Simulated values','',...logs].join('\n')})();

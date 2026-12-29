// Natural, context-aware helmet voice and voice commands. To undo, remove the voice.js script tag.
(()=>{
const synth=window.speechSynthesis,read=id=>parseInt(document.getElementById(id).textContent)||0;
const pick=list=>list[Math.random()*list.length|0];
let speaking=false,quietUntil=0;

function voice(who){const all=synth.getVoices().filter(v=>v.lang.startsWith('en'));
 // The rider uses an installed voice: online voices take a moment to start
 const local=all.filter(v=>v.localService);
 if(who!=='Helmet'&&local.length)return local.find(v=>/david|mark|guy|male/i.test(v.name)&&!/female/i.test(v.name))||local[0];
 const best=all.filter(v=>/natural|neural|online|google/i.test(v.name));const list=best.length?best:all;
 return who==='Helmet'?list[0]:list[1]||list[0]}

// Different wording each time, using the live readings
function natural(file,text){
 const hr=read('hv'),options={
  1:['Hey, that was a hard fall. Are you okay? Tell me you\'re okay, or I\'ll call for help.','I felt an impact. Can you hear me? Say "I\'m okay", or I\'ll send an alert.'],
  2:[`Your heart is at ${hr}, which is high for you. Let's pull over, okay?`,`I'm a bit worried. Your heart rate is ${hr}. Please stop somewhere safe.`],
  3:['You might be getting dehydrated. How about a quick water stop?','It\'s hot and you haven\'t had a drink in a while. Please pull over and have some water.'],
  4:['You\'re heating up. Let\'s find some shade for a few minutes.','I think you may be overheating. Please take a breather somewhere cool.'],
  5:['You\'ve been riding for two hours. You\'ve earned a break.','Two hours already. Stretch your legs for a bit, okay?'],
  6:[`Your reading is outside the normal range. Please don't keep riding.`,'Something doesn\'t look right in your readings. Please stop here.'],
  7:['Stay with me. I\'m sending your location now.','I\'m getting help. Sending your location now. Try to stay still.'],
  8:['Good news, your alert was received. Stay where you are.','They got your alert. Hang in there.'],
  overspeed:[`Easy there, you're at ${read('sv')}. Please slow down.`,'That\'s a bit fast. Ease off for me.']};
 if(String(file).startsWith('status'))return `Sure. Your heart rate is ${hr} and you're going ${read('sv')} kilometers an hour.`;
 return options[file]?pick(options[file]):text;
}

// ElevenLabs recordings in audio/ai/, with the browser voice for any missing file
const CLIPS={
'1':'Hey, that was a hard fall. Are you okay? Tell me you\'re okay, or I\'ll call for help.',
'1b':'I felt an impact. Can you hear me? Say "I\'m okay", or I\'ll send an alert.',
'2':'Your heart rate is high for you. Let\'s pull over, okay?',
'2b':'I\'m a bit worried about your heart rate. Please stop somewhere safe.',
'3':'You might be getting dehydrated. How about a quick water stop?',
'3b':'It\'s hot and you haven\'t had a drink in a while. Please pull over and have some water.',
'4':'You\'re heating up. Let\'s find some shade for a few minutes.',
'4b':'I think you may be overheating. Please take a breather somewhere cool.',
'5':'You\'ve been riding for two hours. You\'ve earned a break.',
'5b':'Two hours already. Stretch your legs for a bit, okay?',
'6':'Your reading is outside the normal range. Please don\'t keep riding.',
'6b':'Something doesn\'t look right in your readings. Please stop here.',
'7':'Stay with me. I\'m sending your location now.',
'7b':'I\'m getting help. Sending your location now. Try to stay still.',
'8':'Good news, your alert was received. Stay where you are.',
'8b':'They got your alert. Hang in there.',
overspeed:'Easy there, you\'re going too fast. Please slow down.',
overspeed_b:'That\'s a bit fast. Ease off for me.',
countdown:'I haven\'t heard from you. Seven seconds left.',
listening:'I\'m listening. You can say: I\'m okay, help, break, or check status.',
hello:'Hi! I\'m here. Ride safe.',
sending:'Okay, I\'m sending help right now.',
okay:'Oh good. Take your time getting up, and tell someone if anything hurts.',
break:'Please slow down and stop somewhere safe.',
up:'Glad you\'re up. Take it slow.',
up_b:'Good to have you back. Easy on the throttle.',
water:'Nice, staying hydrated helps you stay focused. I have logged it.',
water_b:'Great, drink recorded. I will keep an eye on the heat for you.',
rested:'Good to hear. I have reset your break timer. Ride safe.',
rested_b:'Welcome back. If you still feel tired, it is okay to rest longer.',
tired:'Please find a safe place to stop and rest for a while.',
tired_b:'Tiredness slows your reactions. Pull over somewhere safe when you can.',
status_ok:'You\'re doing fine. Your heart rate is normal. Ride safe.',
status_high:'Your heart rate is a little high. Take it easy and have some water.',
status_very_high:'Your heart rate is high. Please pull over somewhere safe and rest.'};
function clip(file,text){
 const f=String(file);
 if(f.startsWith('status')||text.startsWith('Your heart rate is ')){const hr=read('hv');return hr>120?'status_very_high':hr>=100?'status_high':'status_ok'}
 if(f==='overspeed'||/^[1-8]$/.test(f))return pick([f,f+'b'].map(n=>f==='overspeed'&&n.endsWith('b')?'overspeed_b':n));
 if(text.startsWith('I haven\'t heard'))return 'countdown';
 return Object.keys(CLIPS).find(k=>CLIPS[k]===text);
}
line=(who,file,text)=>{const id=run;
 queue=queue.then(()=>new Promise(done=>{
  if(id!==run||who!=='Helmet')return done(); // the rider stays silent, only the helmet speaks
  const name=who==='Helmet'?clip(file,text):null,words=name?CLIPS[name]:text;
  sub.textContent=who+': '+words+(name&&name.startsWith('status')?' ('+read('hv')+' bpm)':'');
  let timer,over=false,spoken=false;
  const finish=()=>{if(over)return;over=true;clearTimeout(timer);speaking=false;quietUntil=Date.now()+700;done()};
  const tts=()=>{if(over||spoken)return;spoken=true;
   if(id!==run||!synth)return finish();
   const talk=v=>{const u=window.lastUtterance=new SpeechSynthesisUtterance(words);if(v)u.voice=v; // kept so the browser does not drop it
    u.pitch=who==='Helmet'?1.05:.85;u.onend=finish;
    u.onerror=()=>v&&!over&&id===run?talk(null):finish(); // chosen voice failed: use the default one
    clearTimeout(timer);timer=setTimeout(finish,2500+words.length*90);synth.resume();synth.speak(u)};
   setTimeout(()=>id===run&&!over?talk(voice(who)):finish(),60)}; // short pause: speaking right after a cancel can be lost
  speaking=true;timer=setTimeout(finish,20000);
  if(!name)return tts();
  const a=new Audio('audio/ai/'+name+'.mp3');current=a;a.onended=a.onpause=finish;a.onerror=tts;a.play().catch(tts);
 }))};
const reply=text=>line('Helmet','chat',text);

const press=key=>{dispatchEvent(new KeyboardEvent('keydown',{key}));dispatchEvent(new KeyboardEvent('keyup',{key}))};
const tap=label=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent===label&&x.offsetParent);if(b)b.click();return !!b};

function hear(said){
 const has=r=>r.test(said);
 if(state==='count'&&has(/help|hurt|not ok/)){reply('Okay, I\'m sending help right now.');press('h')}
 else if(state==='count'&&has(/\b(okay|ok|fine)\b/)){press(' ');reply('Oh good. Take your time getting up, and tell someone if anything hurts.')}
 else if(has(/help|emergency/))press('h');
 else if(has(/drank|water/))tap('I drank water');
 else if(has(/rested|i rest/))tap('I rested');
 else if(has(/tired|dizzy/))tap('I\'m tired');
 else if(has(/rest|break/))reply('Please slow down and stop somewhere safe.');
 else if(has(/status|how am i|heart/))line('Helmet','status','');
 else if(has(/hello|hi helmet|hey helmet/))reply('Hi! I\'m here. Ride safe.');
}

const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
const mic=document.createElement('button');mic.id='viewbtn';mic.textContent='Talk: Off';
mic.style.cssText='position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:7';
let on=false,rec=null;
mic.onclick=()=>{mic.blur();
 if(!Recognition){mic.textContent='Voice not supported';return}
 on=!on;mic.textContent='Talk: '+(on?'On':'Off');
 if(!on)return rec.stop();
 rec=new Recognition();rec.lang='en-US';rec.continuous=true;
 rec.onresult=e=>{if(speaking||Date.now()<quietUntil)return; // do not obey the helmet's own voice
  hear(e.results[e.results.length-1][0].transcript.toLowerCase())};
 rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='network'){on=false;mic.textContent='Mic unavailable'}};
 rec.onend=()=>{if(on)rec.start()};
 rec.start();reply('I\'m listening. You can say: I\'m okay, help, break, or check status.');
};
document.body.append(mic);

// Follow up like a companion
let before=state,asked=false;
setInterval(()=>{
 if(state==='count'&&left<7&&!asked&&!speaking){asked=true;reply(`I haven't heard from you. ${Math.ceil(left)} seconds left.`)}
 if(state!=='count')asked=false;
 if(before==='recover'&&state==='ride')reply(pick(['Glad you\'re up. Take it slow.','Good to have you back. Easy on the throttle.']));
 before=state;
},300);

// Voice on: hide response buttons. Ambulance here: stop listening, show only Restart demo.
(function controls(){
 requestAnimationFrame(controls);
 const arrived=!!(window.amb&&window.amb.visible),view=document.getElementById('menu'),pop=document.getElementById('pop');
 if(arrived&&on)mic.click();
 const others=[mic,view,...document.querySelectorAll('body>button#viewbtn')];
 others.forEach(el=>el.style.display=arrived?'none':el===view?'flex':'');
 pop.style.visibility=on&&state!=='sent'?'hidden':'visible';
})();
})();

"use strict";

/* ============ sound (synthesised with Web Audio, no files) ============ */
// Browsers only allow audio after a gesture, so the context is created on the first tap.
let AC=null,NOISE=null;
// Music and sound effects mute separately. The old single key still counts for both until a new key is saved, so
// players who had sound off stay silent.
function readMutes(getStore){try{const st=getStore(),old=st.getItem("onward_mute")==="1",f=k=>{const v=st.getItem(k);return v===null?old:v==="1"};
  return{sfx:f("onward_mute_sfx"),music:f("onward_mute_music")}}catch(e){return{sfx:false,music:false}}}
let{sfx:sfxMuted,music:musicMuted}=readMutes(()=>localStorage);
const anySound=()=>!sfxMuted||!musicMuted;
// iPhone (Safari and above all a home-screen app): Web Audio starts in the "ambient" session, which the silent switch
// mutes, and it may only start or resume inside a touchend/click (pointerdown and touchstart do not count). It is also
// "interrupted" after the app goes to the background. So: ask for the "playback" session, keep a silent looping
// <audio> element playing (older iOS uses that to pick the playback session), and resume on every such gesture.
let silentEl=null;
function silentWav(){const n=800,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((ch,i)=>b.setUint8(o+i,ch.charCodeAt(0)));
  w(0,"RIFF");b.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);
  b.setUint32(24,8000,true);b.setUint32(28,16000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,"data");b.setUint32(40,n*2,true);
  return URL.createObjectURL(new Blob([b],{type:"audio/wav"}))}
function audioOn(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=="playback")navigator.audioSession.type="playback"}catch(e){}
  if(anySound()){if(!silentEl){silentEl=new Audio(silentWav());silentEl.loop=true;silentEl.setAttribute("playsinline","")}
    if(silentEl.paused)silentEl.play().catch(()=>{})}
  if(AC){if(AC.state!=="running")AC.resume().catch(()=>{});return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  AC=new A();NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);
  const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const u=AC.createBufferSource();u.buffer=AC.createBuffer(1,1,22050);u.connect(AC.destination);u.start(0); // unlock on old iOS
  if(AC.state!=="running")AC.resume().catch(()=>{});
}
for(const ev of["pointerdown","touchstart","touchend","pointerup","click","keydown"])window.addEventListener(ev,audioOn,{passive:true,capture:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)silentEl?.pause()}); // never keep the session busy in the background
function tone(f0,f1,dur,type,vol,at=0){
  const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur+.02);
}
function noise(dur,vol,type,freq,at=0){
  const t=AC.currentTime+at,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  n.buffer=NOISE;f.type=type;f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  n.connect(f).connect(g).connect(AC.destination);n.start(t,Math.random()*.5);n.stop(t+dur+.02);
}
function sfx(name){
  if(!AC||sfxMuted||AC.state!=="running")return;
  if(DUCK.has(name))musicDuck();
  switch(name){
    case"hit":noise(.08,.45,"bandpass",2400);tone(240,90,.1,"square",.08);tone(90,50,.09,"sine",.25);break;
    case"heavy":noise(.14,.5,"lowpass",1400);tone(160,45,.2,"sine",.45);break;
    case"crit":noise(.14,.5,"lowpass",1800);tone(150,40,.22,"sine",.45);tone(1300,2100,.14,"triangle",.12,.02);break;
    case"block":tone(950,900,.07,"square",.06);tone(1420,1380,.12,"triangle",.08,.01);noise(.04,.25,"highpass",3000);break;
    case"swing":noise(.11,.22,"bandpass",1100);tone(420,1100,.09,"sine",.04);break;
    case"whiff":noise(.16,.14,"bandpass",700);break;
    case"death":tone(320,55,.32,"sawtooth",.08);noise(.25,.3,"lowpass",900);break;
    case"hurt":tone(190,95,.14,"square",.08);noise(.06,.3,"bandpass",1200);break;
    case"record":tone(784,784,.09,"triangle",.15);tone(1047,1047,.09,"triangle",.15,.09);tone(1319,1319,.14,"triangle",.15,.18);break;
    case"slam":tone(90,28,.5,"sine",.6);noise(.45,.55,"lowpass",420);break;
    case"roar":tone(110,38,1,"sawtooth",.16);tone(165,50,.9,"square",.05,.05);noise(.9,.35,"lowpass",700);tone(90,30,.6,"sine",.5);break; // boss intro
    case"warn":tone(300,900,.28,"sawtooth",.05);tone(450,1350,.28,"triangle",.04,.04);break; // heavy telegraph stinger
    case"choir":tone(98,98,.9,"sine",.14);tone(147,147,.9,"triangle",.05,.05);tone(73,73,1,"sine",.1,.1);break; // the low stone choir
    case"rattle":noise(.065,.18,"bandpass",4700);noise(.045,.13,"bandpass",3300,.064);break;
    case"sonar":tone(82,78,1.1,"sine",.2);tone(164,160,.5,"sine",.06,.04);break; // the Abyssal One's deep ping
    case"bell":tone(659,659,.4,"sine",.19);tone(1330,1310,.25,"sine",.07);break;
    case"beat":tone(72,40,.16,"sine",.5);tone(62,36,.2,"sine",.4,.17);break; // low-HP heartbeat, lub-dub
  }
}
// Music now lives in music.js (musicUpdate). This keeps the low-HP heartbeat, which is a sound effect: it plays when the hero
// is below 25% HP or a boss is in its final stand (the same 0.785 s period as the arena pulse).
let beatN=-1;
function musicTick(dt){
  if(!AC||AC.state!=="running")return;
  const boss=G.enemies.find(e=>e.boss&&e.dead<=0);
  const low=G.dead<=0&&(G.hp<=stats.maxHp*.25||(boss&&boss.hp<=boss.maxHp*.2));
  const bt=Math.floor(G.t/.785);if(low&&bt!==beatN)sfx("beat");beatN=bt;
  try{musicUpdate(dt/Math.max(1,speed))}catch(e){} // music must never stop the game loop; speed x2/x3 calls update() more than once a frame
}
const sfxBtn=$("#sfxMute"),musicBtn=$("#musicMute");
function muteShow(){sfxBtn.textContent=sfxMuted?"\u{1F507} SFX OFF":"\u{1F50A} SFX ON";musicBtn.textContent=musicMuted?"\u{1F507} MUSIC OFF":"\u{1F3B5} MUSIC ON"}
function muteSet(key,off){try{localStorage.setItem(key,off?"1":"0")}catch(e){}muteShow();if(!anySound())silentEl?.pause();else audioOn()} // own keys: never touch the campaign save
sfxBtn.onclick=()=>{sfxMuted=!sfxMuted;muteSet("onward_mute_sfx",sfxMuted)};
// Cut the music here too: while the game is paused nothing else would, and held notes and reverb ring for seconds.
musicBtn.onclick=()=>{musicMuted=!musicMuted;if(musicMuted&&musicGain)musicGain.gain.value=0;muteSet("onward_mute_music",musicMuted)};
muteShow();
const effectsBtn=$("#effects");
let reducedEffects=matchMedia("(prefers-reduced-motion: reduce)").matches;
try{const v=localStorage.getItem("onward_reduced_effects");if(v!==null)reducedEffects=v==="1"}catch(e){}
function effectsShow(){effectsBtn.textContent=reducedEffects?"EFFECTS REDUCED":"EFFECTS FULL";effectsBtn.setAttribute("aria-pressed",reducedEffects)}
effectsBtn.onclick=()=>{reducedEffects=!reducedEffects;effectsShow();try{localStorage.setItem("onward_reduced_effects",reducedEffects?"1":"0")}catch(e){}};
effectsShow();

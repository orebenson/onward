"use strict";

/* ============ dynamic music: state, palettes and boss themes (pure logic) ============ */
// Everything here is tunable by ear; the builder could not listen. No audio nodes are touched in this section, so the
// scenarios in tests/bot.mjs can check it without an audio context.
const FIGHT_RANGE=260;      // a living foe this close to the hero counts as a fight (game px)
const FINAL_HP=.2;          // matches the boss "FINAL STAND" threshold in audio.js
// root: bass tonic in Hz; mode: semitones from the root; bpm: base tempo; timbre: picks the sound set in the player.
const PALETTES={
  "Emerald Meadows":{root:130.81,mode:[0,2,4,7,9],bpm:92,timbre:"pluck"},
  "Blossom Vale":{root:146.83,mode:[0,2,4,6,7,9,11],bpm:84,timbre:"bell"},
  "Ember Woods":{root:110,mode:[0,2,3,5,7,9,10],bpm:100,timbre:"pluck"},
  "Amber Reach":{root:164.81,mode:[0,2,4,5,7,9,10],bpm:96,timbre:"pluck"},
  "Stormbreak Coast":{root:92.5,mode:[0,2,3,5,7,8,10],bpm:108,timbre:"heavy"},
  "Frostpeak":{root:123.47,mode:[0,2,4,6,7,9,11],bpm:76,timbre:"bell"},
  "Mire Hollow":{root:73.42,mode:[0,1,3,5,7,8,10],bpm:70,timbre:"wet"},
  "The Sunken Crown":{root:98,mode:[0,2,3,5,7,8,11],bpm:78,timbre:"wet"},
  "Twilight Grotto":{root:82.41,mode:[0,2,4,6,8,10],bpm:72,timbre:"glass"},
  "Starfall Expanse":{root:130.81,mode:[0,2,4,6,7,9],bpm:68,timbre:"glass"},
  "Cinder Wastes":{root:65.41,mode:[0,1,4,5,7,8,10],bpm:112,timbre:"heavy"},
  "The Hollow Sun":{root:92.5,mode:[0,1,6,7],bpm:60,timbre:"drone"}
};
// The route loops, so the index wraps; the same formula as biomeMod() in enemies.js. Anything odd falls back to the first
// biome, because music must never throw.
function biomeAt(dist){
  if(typeof worldRig==="undefined"||!worldRig.biomes?.length)return"Emerald Meadows";
  const d=Number.isFinite(dist)?dist:0,n=worldRig.biomes.length;
  const b=worldRig.biomes[Math.max(0,Math.floor((d-worldRig.blend/2)/worldRig.length))%n];
  return PALETTES[b?.name]?b.name:"Emerald Meadows";
}
function musicIntensity(){
  const boss=G.enemies.find(e=>e.boss&&e.dead<=0);
  if(G.dead>0)return"explore";
  if(boss){
    if(boss.hp<=boss.maxHp*FINAL_HP)return"final";
    return boss.p2||boss.phase===2?"phase2":"boss";
  }
  if(G.enemies.some(e=>e.boss&&e.dead>0))return"kill";
  return G.enemies.some(e=>e.dead<=0&&e.x-G.hx<FIGHT_RANGE)?"fight":"explore";
}
// A string hash (FNV-1a) so each boss id always gets the same theme without anyone writing 27 of them.
function hashId(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h}
function bossTheme(id){
  let h=hashId(id);const next=n=>{h=Math.imul(h^(h>>>15),2246822519)>>>0;h=(h^(h>>>13))>>>0;return h%n};
  return{motif:Array.from({length:8},()=>next(7)),bpmOffset:next(23)-8,modeShift:next(3)};
}
// Hz for scale degree `deg` (may exceed the scale or be negative) of a mode rotated by `rot` steps, over `root`.
function scaleFreq(root,mode,deg,rot=0){
  const n=mode.length,i=rot+deg,o=Math.floor(i/n),k=((i%n)+n)%n;
  const semis=mode[k]-mode[rot%n]+12*o;
  return root*Math.pow(2,semis/12);
}

/* ============ one bar of music as note events (still pure) ============ */
// Which layers play at each intensity. "final" strips back to the bass so the heartbeat in audio.js carries the tension;
// "kill" is silent so the victory stinger can land.
const LAYERS={explore:["pad","bass"],fight:["pad","bass","drum"],boss:["pad","bass","drum","arp"],
  phase2:["pad","bass","drum","arp","lead"],final:["bass"],kill:[]};
const PROGRESSION=[0,3,4,2];   // chord root as a scale degree, one per bar
const TEMPO={phase2:18,final:-10,kill:0}; // added to the base tempo
const KICK=60,SNARE=1800,HAT=7000; // drum events carry their pitch/filter band in `freq`
function musicBpm(st){
  const p=PALETTES[st.biome]||PALETTES["Emerald Meadows"],t=st.boss?bossTheme(st.boss).bpmOffset:0;
  const boss=st.intensity==="boss"||st.intensity==="phase2"||st.intensity==="final";
  return Math.max(40,p.bpm+(boss?t:0)+(TEMPO[st.intensity]||0));
}
// at is in beats from the bar start (4/4). The player turns beats into seconds from musicBpm().
function musicBar(st){
  const on=LAYERS[st.intensity]||[],p=PALETTES[st.biome]||PALETTES["Emerald Meadows"],out=[];
  if(!on.length)return out;
  const th=bossTheme(st.boss||st.biome),rot=st.boss?th.modeShift:0,chord=PROGRESSION[((st.bar%4)+4)%4];
  const f=(deg,oct=1)=>scaleFreq(p.root*oct,p.mode,deg,rot);
  const soft=st.intensity==="explore";
  if(on.includes("pad"))for(const d of[0,2,4])out.push({at:0,layer:"pad",freq:f(chord+d,2),dur:4,vol:.03});
  if(on.includes("bass"))for(const at of soft?[0,2]:[0,1.5,2,3.5])out.push({at,layer:"bass",freq:f(chord),dur:soft?1.8:.45,vol:soft?.07:.1});
  if(on.includes("drum")){
    out.push({at:0,layer:"drum",freq:KICK,dur:.25,vol:.16},{at:2,layer:"drum",freq:KICK,dur:.25,vol:.14},
      {at:1,layer:"drum",freq:SNARE,dur:.15,vol:.1},{at:3,layer:"drum",freq:SNARE,dur:.15,vol:.1});
    if(st.intensity!=="fight")for(let at=.5;at<4;at+=1)out.push({at,layer:"drum",freq:HAT,dur:.06,vol:.04});
  }
  if(on.includes("arp"))th.motif.forEach((d,i)=>out.push({at:i*.5,layer:"arp",freq:f(chord+d,4),dur:.4,vol:.03}));
  if(on.includes("lead"))for(let i=0;i<2;i++)out.push({at:i*2,layer:"lead",freq:f(chord+th.motif[i*3],4),dur:1.8,vol:.035});
  return out;
}

/* ============ player: turns bars into Web Audio notes ============ */
const MUSIC_VOL=1.6,LOOKAHEAD=.3; // master level; how far ahead of the audio clock notes are queued (s)
const WAVE={pluck:"triangle",bell:"sine",heavy:"sawtooth",wet:"sine",glass:"sine",drone:"sawtooth"};
const LOWPASS={heavy:900,drone:500};
const MUS={pos:0,next:0,pending:[],log:[],last:null,ac:null,gain:null,killPending:false};
let musicGain=null;
function musicOut(){
  if(MUS.ac!==AC){MUS.ac=AC;musicGain=AC.createGain();musicGain.connect(AC.destination);MUS.pending.length=0;MUS.next=Math.ceil(MUS.pos/4)}
  return musicGain;
}
function mVoice(type,freq,t,dur,vol,attack,lp){
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  let n=o;if(lp){const f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=lp;o.connect(f);n=f}
  n.connect(g).connect(musicOut());o.start(t);o.stop(t+dur+.02);
}
function mDrum(freq,t,dur,vol){
  if(freq<=KICK){const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.setValueAtTime(130,t);
    o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g).connect(musicOut());o.start(t);o.stop(t+dur+.02);return}
  const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  n.buffer=NOISE;f.type=freq>=HAT?"highpass":"bandpass";f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  n.connect(f).connect(g).connect(musicOut());n.start(t,Math.random()*.5);n.stop(t+dur+.02);
}
function mPlay(ev,t,timbre){
  const w=WAVE[timbre]||"triangle",lp=LOWPASS[timbre];
  switch(ev.layer){
    case"pad":mVoice(w,ev.freq,t,ev.dur*60/musicBpmNow,ev.vol,.6,lp);break;
    case"bass":mVoice(w==="sine"?"triangle":w,ev.freq,t,ev.dur*60/musicBpmNow,ev.vol,.01,lp||1200);break;
    case"arp":mVoice(w==="sawtooth"?"square":w,ev.freq,t,ev.dur*60/musicBpmNow,ev.vol,.005,2400);break;
    case"lead":mVoice(w,ev.freq,t,ev.dur*60/musicBpmNow,ev.vol,.08,lp);break;
    case"drum":mDrum(ev.freq,t,ev.dur,ev.vol);break;
  }
}
let musicBpmNow=90;
// Driven by the game clock like the old boss pulse, so hit-stop pauses the music and slow-mo drags it. Notes are queued a
// fraction of a second ahead on the audio clock; a new bar is only generated at a bar line, so state changes wait for it.
function musicUpdate(dt){
  if(!AC)return;
  const out=musicOut();out.gain.value=musicMuted?0:MUSIC_VOL;
  if(musicMuted||AC.state!=="running"){MUS.pending.length=0;MUS.next=Math.ceil(MUS.pos/4);MUS.killPending=false;return}
  const intensity=musicIntensity(),bossy=intensity==="boss"||intensity==="phase2"||intensity==="final";
  const bossFoe=bossy&&G.enemies.find(e=>e.boss&&e.dead<=0);
  const st={intensity,biome:biomeAt(G.dist),boss:bossFoe?String(bossFoe.rig):null,bar:0};
  // A boss corpse lasts well under a bar, so remember the kill until the next bar is generated.
  if(intensity==="kill"&&MUS.last!=="kill")MUS.killPending=true;
  musicBpmNow=musicBpm(st);
  MUS.pos+=Math.max(0,dt)*musicBpmNow/60;
  const lookBeats=LOOKAHEAD*musicBpmNow/60;
  while(MUS.next*4<=MUS.pos+lookBeats){
    const bar=MUS.next++;st.bar=bar;
    const heard=MUS.killPending?"kill":intensity;MUS.killPending=false;st.intensity=heard;
    for(const e of musicBar(st))MUS.pending.push({...e,beat:bar*4+e.at});
    // A short rising stinger over the silent bar after a boss falls, once per kill.
    if(heard==="kill"&&MUS.last!=="kill")for(let i=0;i<3;i++)MUS.pending.push({layer:"arp",freq:scaleFreq(PALETTES[st.biome].root*4,PALETTES[st.biome].mode,i*2),dur:3,vol:.06,beat:bar*4+i*.4});
    MUS.last=heard;
    MUS.log.push({beat:bar*4,intensity:heard,biome:st.biome});if(MUS.log.length>16)MUS.log.shift();
  }
  const timbre=PALETTES[st.biome].timbre;
  for(let i=MUS.pending.length-1;i>=0;i--){
    const e=MUS.pending[i];if(e.beat>MUS.pos+lookBeats)continue;
    MUS.pending.splice(i,1);
    mPlay(e,AC.currentTime+Math.max(0,(e.beat-MUS.pos)*60/musicBpmNow),timbre);
  }
}

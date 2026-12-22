"use strict";

/* ============ dynamic music: state, palettes and boss themes (pure logic) ============ */
// Everything here is tunable by ear; the builder could not listen. No audio nodes are touched in this section, so the
// scenarios in tests/bot.mjs can check it without an audio context.
const FIGHT_RANGE=260;      // a living foe this close to the hero counts as a fight (game px)
const FINAL_HP=.2;          // matches the boss "FINAL STAND" threshold in audio.js
// One palette per region, in route order. The first is gentle and only slightly mysterious; the ones after it are darker.
// root: tonic in Hz. Only D and A are used, so any two palettes share a note or a fifth and may follow each other.
// mode: semitones from the root; bpm: explore tempo; chords: one per bar of a phrase, as scale degrees.
// drone, pads, tune: `oct` multiplies the root; `wave` and `lp` (low-pass, Hz) recolour the instrument.
// tune.phrases: plucks as [beat in the phrase, scale degree]. A third phrase without any follows, so the tune can breathe.
// drum: pitch and level of the war drums; `calm` also plays one soft hit a bar while exploring.
// timbre: sound set of the boss states, which keep their step 4d sound until MUS-04.
const PALETTES={
  "Bandits":{root:73.42,mode:[0,2,3,5,7,9,10],bpm:76,timbre:"pluck",chords:[0,3,6,0],
    drone:{oct:1,vol:.022},pads:[{inst:"pad",oct:4,vol:.016}],drum:{hz:62,vol:.1},
    tune:{inst:"lute",oct:4,vol:.075,phrases:[[[1,4],[2,2],[3,0],[6,5],[12,4],[13,0]],[[2,0],[3,2],[5,3],[9,3],[10,1],[12,0]]]}},
  "Goblin Warcamp":{root:110,mode:[0,1,3,5,7,8,10],bpm:74,timbre:"pluck",chords:[0,1,0,6],
    drone:{oct:.5,vol:.04},pads:[{inst:"pad",oct:1,vol:.036,notes:[0,4],wave:"sawtooth",lp:800}],drum:{hz:55,vol:.17,calm:true},
    tune:{inst:"lute",oct:2,vol:.075,phrases:[[[2,0],[3,1],[10,2],[10.5,1],[11,0]],[[6,3],[7,1],[14,3],[15,1]]]}},
  "Thornwood":{root:73.42,mode:[0,2,3,5,7,8,10],bpm:64,timbre:"wet",chords:[0,5,3,4],
    drone:{oct:1,vol:.035},pads:[{inst:"pad",oct:2,vol:.022,wave:"square",lp:600}],drum:{hz:52,vol:.14},
    tune:{inst:"lute",oct:4,vol:.07,wave:"triangle",phrases:[[[0,4],[3,2],[5,5],[9,3],[14,4]],[[2,0],[6,2],[11,5],[15,1]]]}},
  "Crypt":{root:110,mode:[0,1,3,5,7,8,10],bpm:56,timbre:"glass",chords:[0,5,1,0],
    drone:{oct:.5,vol:.045},pads:[{inst:"organ",oct:2,vol:.02,lp:1000}],drum:{hz:48,vol:.15},
    tune:{inst:"bell",oct:4,vol:.06,phrases:[[[0,4]],[[8,1],[12,0]]]}},
  "Frozen North":{root:110,mode:[0,2,3,5,7,8,10],bpm:58,timbre:"bell",chords:[0,5,0,4],
    drone:{oct:1,vol:.035},pads:[{inst:"pad",oct:4,vol:.016}],drum:{hz:50,vol:.14},
    tune:{inst:"bell",oct:8,vol:.045,phrases:[[[1,4],[2,2],[9,0]],[[5,2],[6,0],[13,4]]]}},
  "Sunken Coast":{root:73.42,mode:[0,2,3,5,7,9,10],bpm:60,timbre:"wet",chords:[0,2,0,6],
    drone:{oct:1,vol:.04},pads:[{inst:"pad",oct:2,vol:.03,lp:500}],drum:{hz:46,vol:.15},
    tune:{inst:"bell",oct:4,vol:.04,phrases:[[[2,4],[11,0]],[[6,4],[13,6]]]}},
  "Cinder Wastes":{root:110,mode:[0,1,4,5,7,8,10],bpm:68,timbre:"heavy",chords:[0,1,3,1],
    drone:{oct:.5,vol:.045},pads:[{inst:"pad",oct:1,vol:.036,notes:[0,4],wave:"sawtooth",lp:950}],drum:{hz:48,vol:.18,calm:true},
    tune:{inst:"lute",oct:2,vol:.07,phrases:[[[2,2],[3,1],[8,0]],[[6,3],[7,1],[13,1]]]}},
  "Underworld":{root:73.42,mode:[0,1,3,5,6,8,10],bpm:50,timbre:"drone",chords:[0,1,0,4],
    drone:{oct:.5,vol:.06,wave:"sawtooth",lp:320},pads:[{inst:"pad",oct:2,vol:.028,lp:800}],drum:{hz:42,vol:.17},
    tune:{inst:"bell",oct:2,vol:.05,phrases:[[[6,1]],[]]}},
  "Celestial Court":{root:73.42,mode:[0,2,3,5,7,8,11],bpm:62,timbre:"glass",chords:[0,5,3,4],
    drone:{oct:1,vol:.035},pads:[{inst:"pad",oct:4,vol:.018},{inst:"organ",oct:2,vol:.016,notes:[0]}],drum:{hz:46,vol:.15},
    tune:{inst:"bell",oct:4,vol:.05,phrases:[[[0,4],[1,2],[2,0],[12,4]],[[5,5],[9,3],[14,6]]]}}
};
// Which region's music each area of the route plays. A new area needs a line here.
const AREA_REGION={"Emerald Meadows":"Bandits","Blossom Vale":"Bandits","Ember Woods":"Goblin Warcamp","Mire Hollow":"Thornwood",
  "Twilight Grotto":"Crypt","Frostpeak":"Frozen North","Stormbreak Coast":"Sunken Coast","The Sunken Crown":"Sunken Coast",
  "Amber Reach":"Cinder Wastes","Cinder Wastes":"Cinder Wastes","The Hollow Sun":"Underworld","Starfall Expanse":"Celestial Court"};
const regionOf=area=>PALETTES[AREA_REGION[area]]?AREA_REGION[area]:"Bandits";
// The route loops, so the index wraps; the same formula as biomeMod() in enemies.js. Anything odd falls back to the first
// biome, because music must never throw.
function biomeAt(dist){
  if(typeof worldRig==="undefined"||!worldRig.biomes?.length)return"Emerald Meadows";
  const d=Number.isFinite(dist)?dist:0,n=worldRig.biomes.length;
  const b=worldRig.biomes[Math.max(0,Math.floor((d-worldRig.blend/2)/worldRig.length))%n];
  return AREA_REGION[b?.name]?b.name:"Emerald Meadows";
}
function musicIntensity(){
  const boss=G.enemies.find(e=>e.boss&&e.dead<=0);
  if(G.dead>0)return"explore";
  if(boss){
    if(boss.hp<=boss.maxHp*FINAL_HP)return"final";
    return boss.p2||boss.phase>=2?"phase2":"boss";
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
// Layers of the boss states. "final" strips back to the bass so the heartbeat in audio.js carries the tension;
// "kill" is silent so the victory stinger can land.
const LAYERS={boss:["pad","bass","drum","arp"],
  phase2:["pad","bass","drum","arp","lead"],final:["bass"],kill:[]};
const PROGRESSION=[0,3,4,2];   // boss chord root as a scale degree, one per bar
const TEMPO={fight:6,phase2:18,final:-10,kill:0}; // added to the base tempo
const KICK=60,SNARE=1800,HAT=7000; // drum events carry their pitch/filter band in `freq`
function musicBpm(st){
  const p=PALETTES[st.region]||PALETTES.Bandits,t=st.boss?bossTheme(st.boss).bpmOffset:0;
  const boss=st.intensity==="boss"||st.intensity==="phase2"||st.intensity==="final";
  return Math.max(40,p.bpm+(boss?t:0)+(TEMPO[st.intensity]||0));
}
const PHRASE=4; // bars. The palette may only change between phrases
// War drums: slow hits as [beat, share of the level], two bars taking turns.
const WAR=[[[0,1],[2.5,.45],[3,.7]],[[0,.9],[3,.55]]];
// Explore and fight. `inst` names one of the INSTRUMENTS.
function dungeonBar(st,p){
  const bar=st.bar%PHRASE,phrase=p.tune.phrases[Math.floor(st.bar/PHRASE)%(p.tune.phrases.length+1)]||[],out=[];
  const add=(layer,at,freq,dur,vol,{inst=layer,wave,lp}={})=>out.push({at,layer,inst,freq,dur,vol,wave,lp});
  const f=(deg,oct)=>scaleFreq(p.root*oct,p.mode,deg);
  add("drone",0,f(0,p.drone.oct),4.5,p.drone.vol,{...p.drone,inst:"drone"}); // half a beat longer than the bar, to cross-fade
  // Chord notes fold into one octave, so they move by small steps from chord to chord.
  for(const pad of p.pads)for(const d of pad.notes||[0,2,4])add("pad",0,f((p.chords[bar]+d)%p.mode.length,pad.oct),4,pad.vol,pad);
  for(const[beat,deg]of phrase)if(Math.floor(beat/4)===bar)add("pluck",beat%4,f(deg,p.tune.oct),1,p.tune.vol,p.tune);
  if(st.intensity==="fight")for(const[at,share]of WAR[bar%2])add("drum",at,p.drum.hz,1,p.drum.vol*share);
  else if(p.drum.calm)add("drum",0,p.drum.hz,1,p.drum.vol*.4);
  return out;
}
// at is in beats from the bar start (4/4). The player turns beats into seconds from musicBpm().
function musicBar(st){
  const on=LAYERS[st.intensity]||[],p=PALETTES[st.region]||PALETTES.Bandits,out=[];
  if(st.intensity==="explore"||st.intensity==="fight")return dungeonBar(st,p);
  if(!on.length)return out;
  const th=bossTheme(st.boss),rot=st.boss?th.modeShift:0,chord=PROGRESSION[((st.bar%4)+4)%4];
  const f=(deg,oct=1)=>scaleFreq(p.root*oct,p.mode,deg,rot);
  if(on.includes("pad"))for(const d of[0,2,4])out.push({at:0,layer:"pad",freq:f(chord+d,2),dur:4,vol:.03});
  if(on.includes("bass"))for(const at of[0,1.5,2,3.5])out.push({at,layer:"bass",freq:f(chord),dur:.45,vol:.1});
  if(on.includes("drum")){
    out.push({at:0,layer:"drum",freq:KICK,dur:.25,vol:.16},{at:2,layer:"drum",freq:KICK,dur:.25,vol:.14},
      {at:1,layer:"drum",freq:SNARE,dur:.15,vol:.1},{at:3,layer:"drum",freq:SNARE,dur:.15,vol:.1});
    for(let at=.5;at<4;at+=1)out.push({at,layer:"drum",freq:HAT,dur:.06,vol:.04});
  }
  if(on.includes("arp"))th.motif.forEach((d,i)=>out.push({at:i*.5,layer:"arp",freq:f(chord+d,4),dur:.4,vol:.03}));
  if(on.includes("lead"))for(let i=0;i<2;i++)out.push({at:i*2,layer:"lead",freq:f(chord+th.motif[i*3],4),dur:1.8,vol:.035});
  return out;
}

/* ============ player: turns bars into Web Audio notes ============ */
const MUSIC_VOL=1.6,LOOKAHEAD=.3; // master level; how far ahead of the audio clock notes are queued (s)
const WAVE={pluck:"triangle",bell:"sine",heavy:"sawtooth",wet:"sine",glass:"sine",drone:"sawtooth"};
const LOWPASS={heavy:900,drone:500};
const MUS={pos:0,next:0,region:null,bpm:60,line:0,lineBpm:60,pending:[],log:[],last:null,ac:null,gain:null,killPending:false};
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
// Gains start at 0 here and in dVoice: a new gain is 1 until its first event, and a start between two samples let one sample
// of noise through at full level, a click of up to 0.9.
function mDrum(freq,t,dur,vol){
  if(freq<=KICK){const o=AC.createOscillator(),g=AC.createGain();g.gain.value=0;o.type="sine";o.frequency.setValueAtTime(130,t);
    o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g).connect(musicOut());o.start(t);o.stop(t+dur+.02);return}
  const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  g.gain.value=0;n.buffer=NOISE;f.type=freq>=HAT?"highpass":"bandpass";f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  n.connect(f).connect(g).connect(musicOut());n.start(t,Math.random()*.5);n.stop(t+dur+.02);
}
function mPlay(ev,t){
  if(ev.inst)return INSTRUMENTS[ev.inst](ev.freq,t,ev.dur*60/ev.bpm,ev.vol,ev);
  const w=WAVE[ev.timbre]||"triangle",lp=LOWPASS[ev.timbre];
  switch(ev.layer){
    case"pad":mVoice(w,ev.freq,t,ev.dur*60/ev.bpm,ev.vol,.6,lp);break;
    case"bass":mVoice(w==="sine"?"triangle":w,ev.freq,t,ev.dur*60/ev.bpm,ev.vol,.01,lp||1200);break;
    case"arp":mVoice(w==="sawtooth"?"square":w,ev.freq,t,ev.dur*60/ev.bpm,ev.vol,.005,2400);break;
    case"lead":mVoice(w,ev.freq,t,ev.dur*60/ev.bpm,ev.vol,.08,lp);break;
    case"drum":mDrum(ev.freq,t,ev.dur,ev.vol);break;
  }
}
// Driven by the game clock like the old boss pulse, so hit-stop pauses the music and slow-mo drags it. Notes are queued a
// fraction of a second ahead on the audio clock; a new bar is only generated at a bar line, so state changes wait for it.
// The region waits for a whole phrase. Each bar keeps the tempo it was written for, so nothing speeds up halfway through.
function musicUpdate(dt){
  if(!AC)return;
  const out=musicOut();out.gain.value=musicMuted?0:MUSIC_VOL;
  if(musicMuted||AC.state!=="running"){MUS.pending.length=0;MUS.next=Math.ceil(MUS.pos/4);MUS.killPending=false;return}
  const intensity=musicIntensity(),bossy=intensity==="boss"||intensity==="phase2"||intensity==="final";
  const bossFoe=bossy&&G.enemies.find(e=>e.boss&&e.dead<=0);
  musicRoom(); // built on the first frame with sound, because making the reverb in the middle of a fight could drop a frame
  const st={intensity,region:null,boss:bossFoe?String(bossFoe.rig):null,bar:0};
  // A boss corpse lasts well under a bar, so remember the kill until the next bar is generated.
  if(intensity==="kill"&&MUS.last!=="kill")MUS.killPending=true;
  const lookBeats=LOOKAHEAD*MUS.bpm/60;
  while(MUS.next*4<=MUS.pos+lookBeats){
    const bar=MUS.next++;st.bar=bar;
    if(bar%PHRASE===0||!MUS.region)MUS.region=regionOf(biomeAt(G.dist));
    const heard=MUS.killPending?"kill":intensity,p=PALETTES[MUS.region];MUS.killPending=false;st.intensity=heard;st.region=MUS.region;
    const bpm=musicBpm(st),own={bpm,timbre:p.timbre};
    MUS.line=bar*4;MUS.lineBpm=bpm;if(MUS.pos>=MUS.line)MUS.bpm=bpm;
    for(const e of musicBar(st))MUS.pending.push({...e,...own,beat:bar*4+e.at});
    // A short rising stinger over the silent bar after a boss falls, once per kill.
    if(heard==="kill"&&MUS.last!=="kill")for(let i=0;i<3;i++)MUS.pending.push({layer:"arp",freq:scaleFreq(p.root*4,p.mode,i*2),dur:3,vol:.06,...own,beat:bar*4+i*.4});
    MUS.last=heard;
    MUS.log.push({beat:bar*4,intensity:heard,region:MUS.region,bpm});if(MUS.log.length>16)MUS.log.shift();
  }
  for(let i=MUS.pending.length-1;i>=0;i--){
    const e=MUS.pending[i];if(e.beat>MUS.pos+lookBeats)continue;
    MUS.pending.splice(i,1);
    mPlay(e,AC.currentTime+Math.max(0,(e.beat-MUS.pos)*60/MUS.bpm));
  }
  MUS.pos+=Math.max(0,dt)*MUS.bpm/60;
  if(MUS.pos>=MUS.line)MUS.bpm=MUS.lineBpm;
}

/* ============ dungeon instruments and the shared reverb (MUS-02; the boss states use them from MUS-04) ============ */
const REVERB=2,WET=.5,LOFI=3200; // reverb tail (s), its level against the direct sound, overall low-pass (Hz)
// Levels of the harmonics 1, 2, 3... inside one oscillator, so a rich note costs no extra voices. The drone's 2nd and 4th are
// the octaves that phone speakers can still play when the low note itself is lost.
const TONES={drone:[1,.45,.12,.3],pad:[1,.4,.25,.12,.08],organ:[1,.7,.45,.4,0,.2,0,.15],lute:[1,.6,.45,.3,.22,.15,.1,.07]};
let room=null;
// Fading, darkening noise. Its own generator, because Math.random also decides combat rolls.
function reverbNoise(){
  const n=Math.round(AC.sampleRate*REVERB),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
  let r=17,low=0;
  for(let i=0;i<n;i++){const k=i/n;r=(Math.imul(r,1664525)+1013904223)>>>0;low+=(r/2147483648-1-low)*(.6-.5*k);d[i]=low*Math.exp(-6.9*k)*(1-k)}
  return b;
}
// One set per audio context. Everything ends in musicOut(), before the music volume, so muting cuts the tail too.
function musicRoom(){
  const out=musicOut();
  if(room?.out===out)return room;
  const bus=AC.createBiquadFilter(),thin=AC.createBiquadFilter(),verb=AC.createConvolver(),wet=AC.createGain(),waves={};
  bus.type="lowpass";bus.frequency.value=LOFI;bus.Q.value=0;
  thin.type="highpass";thin.frequency.value=140;thin.Q.value=0; // low notes would only muddy the tail
  verb.buffer=reverbNoise();wet.gain.value=WET;
  bus.connect(out);bus.connect(thin).connect(verb).connect(wet).connect(out);
  for(const k in TONES)waves[k]=AC.createPeriodicWave(new Float32Array(TONES[k].length+1),new Float32Array([0,...TONES[k]]));
  return room={out,bus,waves};
}
// Slow tape-like pitch drift in cents. A function of time, so notes sounding together drift together.
const drift=t=>4*Math.sin(t*.9)+2*Math.sin(t*2.3);
// One note: `tones` ([wave,Hz,cents], or none for a noise burst) share a filter and an envelope. It rises over `attack`, holds
// until `hold` seconds, then fades over `fall`. `vol` is about the peak of the direct sound however many tones there are.
function dVoice(t,vol,{tones=[],attack,hold=0,fall,lp,lpTo,bend}){
  const{bus,waves}=musicRoom(),g=AC.createGain(),f=lp&&AC.createBiquadFilter(),held=t+Math.max(attack,hold),end=held+fall;
  const src=tones.map(([wave,hz,cents=0])=>{
    const o=AC.createOscillator();if(waves[wave])o.setPeriodicWave(waves[wave]);else o.type=wave;
    if(bend){o.frequency.setValueAtTime(hz*bend,t);o.frequency.exponentialRampToValueAtTime(hz,t+.14)}else o.frequency.setValueAtTime(hz,t);
    o.detune.automationRate="k-rate"; // the drift is slow; working it out for every sample costs real CPU
    o.detune.setValueAtTime(cents+drift(t),t);o.detune.linearRampToValueAtTime(cents+drift(end),end);
    return o;
  });
  if(!src.length){const n=AC.createBufferSource();n.buffer=NOISE;n.loop=true;src.push(n)}
  const top=vol/src.length;
  g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(top,t+attack);g.gain.setValueAtTime(top,held);
  g.gain.exponentialRampToValueAtTime(top*.001,end);g.gain.linearRampToValueAtTime(0,end+.02);
  if(f){f.type="lowpass";f.Q.value=0;f.frequency.setValueAtTime(lp,t);if(lpTo)f.frequency.exponentialRampToValueAtTime(lpTo,end);f.connect(g)}
  g.connect(bus);
  for(const n of src){n.connect(f||g);n.start(t);n.stop(end+.03)}
  // The bus outlives every note, so take finished notes off it instead of leaving that to the browser's clean-up.
  src[0].onended=()=>{for(const n of[...src,f,g])n&&n.disconnect()};
}
// Each takes the pitch in Hz, the start on the audio clock, the length in seconds and the level. Plucks and drums ring for
// their own time, so they ignore the length. All but the bell and drum also take an optional `wave` and low-pass `lp`.
const INSTRUMENTS={
  drone:(hz,t,dur,vol,{wave="drone",lp=700}={})=>dVoice(t,vol,{tones:[[wave,hz,-4],[wave,hz,4]],attack:1.2,hold:dur,fall:2,lp}),
  pad:(hz,t,dur,vol,{wave="pad",lp=1100}={})=>dVoice(t,vol,{tones:[[wave,hz,-7],[wave,hz,7]],attack:.9,hold:dur,fall:1.8,lp}),
  organ:(hz,t,dur,vol,{wave="organ",lp=2200}={})=>dVoice(t,vol,{tones:[[wave,hz,-3],[wave,hz,3]],attack:.05,hold:dur,fall:.4,lp}),
  // A real bell's partials are not whole multiples, and the higher ones die first.
  bell(hz,t,dur,vol){for(const[k,share,ring]of[[.5,.2,2.6],[1,.4,2.2],[1.2,.15,1.5],[2,.17,1],[2.74,.08,.5]])
    dVoice(t,vol*share,{tones:[["sine",hz*k]],attack:.004,fall:ring})},
  lute:(hz,t,dur,vol,{wave="lute",lp=Math.min(5000,hz*9)}={})=>dVoice(t,vol,{tones:[[wave,hz]],attack:.004,fall:1.3,lp,lpTo:hz*1.5}),
  // Skin, a higher overtone that phones can play, and the thud of the beater. `hz` is the pitch the skin settles on.
  drum(hz,t,dur,vol){
    dVoice(t,vol*.65,{tones:[["sine",hz]],attack:.004,fall:.9,bend:2});
    dVoice(t,vol*.2,{tones:[["sine",hz*2.3]],attack:.004,fall:.35,bend:1.5});
    dVoice(t,vol*.3,{attack:.003,fall:.12,lp:420});
  }
};

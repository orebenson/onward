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
const PALETTES={
  "Bandits":{root:73.42,mode:[0,2,3,5,7,9,10],bpm:76,chords:[0,3,6,0],
    drone:{oct:1,vol:.022},pads:[{inst:"pad",oct:4,vol:.016}],drum:{hz:62,vol:.1},
    tune:{inst:"lute",oct:4,vol:.075,phrases:[[[1,4],[2,2],[3,0],[6,5],[12,4],[13,0]],[[2,0],[3,2],[5,3],[9,3],[10,1],[12,0]]]}},
  "Goblin Warcamp":{root:110,mode:[0,1,3,5,7,8,10],bpm:74,chords:[0,1,0,6],
    drone:{oct:.5,vol:.04},pads:[{inst:"pad",oct:1,vol:.036,notes:[0,4],wave:"sawtooth",lp:800}],drum:{hz:55,vol:.17,calm:true},
    tune:{inst:"lute",oct:2,vol:.075,phrases:[[[2,0],[3,1],[10,2],[10.5,1],[11,0]],[[6,3],[7,1],[14,3],[15,1]]]}},
  "Thornwood":{root:73.42,mode:[0,2,3,5,7,8,10],bpm:64,chords:[0,5,3,4],
    drone:{oct:1,vol:.035},pads:[{inst:"pad",oct:2,vol:.022,wave:"square",lp:600}],drum:{hz:52,vol:.14},
    tune:{inst:"lute",oct:4,vol:.07,wave:"triangle",phrases:[[[0,4],[3,2],[5,5],[9,3],[14,4]],[[2,0],[6,2],[11,5],[15,1]]]}},
  "Crypt":{root:110,mode:[0,1,3,5,7,8,10],bpm:56,chords:[0,5,1,0],
    drone:{oct:.5,vol:.045},pads:[{inst:"organ",oct:2,vol:.02,lp:1000}],drum:{hz:48,vol:.15},
    tune:{inst:"bell",oct:4,vol:.06,phrases:[[[0,4]],[[8,1],[12,0]]]}},
  "Frozen North":{root:110,mode:[0,2,3,5,7,8,10],bpm:58,chords:[0,5,0,4],
    drone:{oct:1,vol:.035},pads:[{inst:"pad",oct:4,vol:.016}],drum:{hz:50,vol:.14},
    tune:{inst:"bell",oct:8,vol:.045,phrases:[[[1,4],[2,2],[9,0]],[[5,2],[6,0],[13,4]]]}},
  "Sunken Coast":{root:73.42,mode:[0,2,3,5,7,9,10],bpm:60,chords:[0,2,0,6],
    drone:{oct:1,vol:.04},pads:[{inst:"pad",oct:2,vol:.03,lp:500}],drum:{hz:46,vol:.15},
    tune:{inst:"bell",oct:4,vol:.04,phrases:[[[2,4],[11,0]],[[6,4],[13,6]]]}},
  "Cinder Wastes":{root:110,mode:[0,1,4,5,7,8,10],bpm:68,chords:[0,1,3,1],
    drone:{oct:.5,vol:.045},pads:[{inst:"pad",oct:1,vol:.036,notes:[0,4],wave:"sawtooth",lp:950}],drum:{hz:48,vol:.18,calm:true},
    tune:{inst:"lute",oct:2,vol:.07,phrases:[[[2,2],[3,1],[8,0]],[[6,3],[7,1],[13,1]]]}},
  "Underworld":{root:73.42,mode:[0,1,3,5,6,8,10],bpm:50,chords:[0,1,0,4],
    drone:{oct:.5,vol:.06,wave:"sawtooth",lp:320},pads:[{inst:"pad",oct:2,vol:.028,lp:800}],drum:{hz:42,vol:.17},
    tune:{inst:"bell",oct:2,vol:.05,phrases:[[[6,1]],[]]}},
  "Celestial Court":{root:73.42,mode:[0,2,3,5,7,8,11],bpm:62,chords:[0,5,3,4],
    drone:{oct:1,vol:.035},pads:[{inst:"pad",oct:4,vol:.018},{inst:"organ",oct:2,vol:.016,notes:[0]}],drum:{hz:46,vol:.15},
    tune:{inst:"bell",oct:4,vol:.05,phrases:[[[0,4],[1,2],[2,0],[12,4]],[[5,5],[9,3],[14,6]]]}}
};
// Which region's music each area of the route plays. A new area needs a line here.
const AREA_REGION={"Emerald Meadows":"Bandits","Blossom Vale":"Bandits","Ember Woods":"Goblin Warcamp","Skullpike Camp":"Goblin Warcamp","Mire Hollow":"Thornwood","Toadstool Deep":"Thornwood","Briarheart":"Thornwood",
  "Twilight Grotto":"Crypt","Gravemoor":"Crypt","Ossuary Deep":"Crypt","Frostpeak":"Frozen North","Whalebone Bay":"Frozen North","Jotun Hold":"Frozen North","Stormbreak Coast":"Sunken Coast","The Sunken Crown":"Sunken Coast","Siren Shallows":"Sunken Coast",
  "Amber Reach":"Cinder Wastes","Cinder Wastes":"Cinder Wastes","Slagworks":"Cinder Wastes","The Hollow Sun":"Underworld","Asphodel Fields":"Underworld","Pandemonium":"Underworld","Starfall Expanse":"Celestial Court","Sunspire Terraces":"Celestial Court","Orrery Heights":"Celestial Court"};
const regionOf=area=>PALETTES[AREA_REGION[area]]?AREA_REGION[area]:"Bandits";
// Anything odd falls back to the first biome, because music must never throw.
function biomeAt(dist){
  const name=typeof World==="undefined"?null:World.biome(Number.isFinite(dist)?dist:0).name;
  return AREA_REGION[name]?name:"Emerald Meadows";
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
// Four starts per bar for the two bars of a boss tune, in beats.
const RHYTHMS=[[[0,1,2,3],[0,1,2,3]],[[0,1.5,2,3],[0,1.5,2,3]],[[0,.5,1,3],[0,.5,1,2]],[[0,1,1.5,2],[0,1,2,3.5]],[[0,2,3,3.5],[0,2,2.5,3]]];
// The tune walks by small steps from a note of the home chord, turning back at the edges of one octave.
// The "a" is chosen: of a few prefixes tried, it leaves the closest two of the 42 bosses the furthest apart (3 of 8 notes).
function bossTheme(id){
  let h=hashId("a"+id);const next=n=>{h=Math.imul(h^(h>>>15),2246822519)>>>0;h=(h^(h>>>13))>>>0;return h%n};
  const motif=[2*next(3)];
  while(motif.length<8){const d=motif[motif.length-1],step=[-3,-2,-1,1,2,3][next(6)];motif.push(d+step<0||d+step>6?d-step:d+step)}
  return{motif,rhythm:next(RHYTHMS.length),bpmOffset:next(13)-4};
}
// Hz for scale degree `deg` of a mode over `root`. It may exceed the scale or be negative.
function scaleFreq(root,mode,deg){
  const n=mode.length,o=Math.floor(deg/n);
  return root*Math.pow(2,(mode[deg-o*n]+12*o)/12);
}

/* ============ one bar of music as note events (still pure) ============ */
const BOSSY=["boss","phase2","final"];
const TEMPO={fight:6,boss:8,phase2:18}; // added to the base tempo
function musicBpm(st){
  const p=PALETTES[st.region]||PALETTES.Bandits,t=st.boss?bossTheme(st.boss).bpmOffset:0;
  return Math.max(40,p.bpm+(BOSSY.includes(st.intensity)?t:0)+(TEMPO[st.intensity]||0));
}
const PHRASE=4; // bars. The palette may only change between phrases, or as a boss arrives
// War drums: slow hits as [beat, share of the level], two bars taking turns.
const WAR=[[[0,1],[2.5,.45],[3,.7]],[[0,.9],[3,.55]]];
const BOSS_WAR={boss:[[[0,1.2],[1,.5],[2,1],[3,.6]],[[0,1.2],[2,1],[3,.6],[3.5,.7]]],
  phase2:[[[0,1.2],[1,.6],[1.5,.5],[2,1.1],[3,.7],[3.5,.6]],[[0,1.2],[1,.6],[2,1.1],[2.5,.5],[3,.8],[3.5,.8]]]};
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
// Boss, phase 2 and final stand. The tune is the boss's own, in the region's key. It plays at home for two bars, then moves
// with the chord for two. The final stand keeps only the drone, so the heartbeat in audio.js carries the tension.
function bossBar(st,p){
  const half=st.bar%2,away=st.bar%PHRASE>1?p.chords[2]||p.chords[1]:0,chord=away>3?away-7:away;
  const mid=p.root<100?2:1,out=[],{motif,rhythm}=bossTheme(st.boss),final=st.intensity==="final";
  const add=(layer,inst,at,freq,dur,vol,look={})=>out.push({at,layer,inst,freq,dur,vol,wave:look.wave,lp:look.lp});
  add("drone","drone",0,scaleFreq(p.root*p.drone.oct,p.mode,0),4.5,p.drone.vol*(final?.8:1),p.drone);
  if(final)return out;
  const f=(deg,oct)=>scaleFreq(p.root*mid*oct,p.mode,chord+deg);
  for(const d of[0,4])add("organ","organ",0,f(d,1),4,.022,{lp:900}); // no third, so any tune fits over it
  const beats=RHYTHMS[rhythm][half];
  beats.forEach((at,i)=>add("theme","organ",at,f(motif[half*4+i],2),((beats[i+1]??4)-at)*.9,.05));
  if(st.intensity==="phase2")for(const i of[0,2])add("lead","pad",i,f(motif[half*4+i],4),2,.03,{lp:1800});
  for(const[at,share]of BOSS_WAR[st.intensity][half])add("drum","drum",at,p.drum.hz,1,p.drum.vol*share);
  return out;
}
// at is in beats from the bar start (4/4). The player turns beats into seconds from musicBpm(). The kill bar is silent, so the
// victory bells can land.
function musicBar(st){
  const p=PALETTES[st.region]||PALETTES.Bandits;
  return st.intensity==="kill"?[]:BOSSY.includes(st.intensity)?bossBar(st,p):dungeonBar(st,p);
}

/* ============ player: turns bars into Web Audio notes ============ */
const MUSIC_VOL=1.6,LOOKAHEAD=.3; // master level; how far ahead of the audio clock notes are queued (s)
const MUS={pos:0,next:0,region:null,bpm:60,line:0,lineBpm:60,pending:[],log:[],last:null,ac:null};
let musicGain=null,duckGain=null;
function musicOut(){
  if(MUS.ac!==AC){MUS.ac=AC;musicGain=AC.createGain();duckGain=AC.createGain();musicGain.connect(duckGain).connect(AC.destination);MUS.pending.length=0;MUS.next=Math.ceil(MUS.pos/4)}
  return musicGain;
}
// Dips the music for a moment under the loudest sound effects, which leave too little headroom for a boss theme on top.
// The dip takes 1 ms because a slam or crit can peak 2 ms after it starts.
const DUCK=new Set(["slam","roar","crit"]);
function musicDuck(){
  if(!duckGain||MUS.ac!==AC)return;
  const t=AC.currentTime,g=duckGain.gain;
  g.cancelScheduledValues(t);g.setTargetAtTime(.2,t,.001);g.setTargetAtTime(1,t+.25,.15);
}
const mPlay=(ev,t)=>INSTRUMENTS[ev.inst](ev.freq,t,ev.dur*60/ev.bpm,ev.vol,ev);
// Fades out every note already playing or queued; new notes go to a fresh mixer. The reverb rings on.
function musicChoke(){
  const r=musicRoom(),t=AC.currentTime;
  r.old?.disconnect();r.old=r.mix;
  r.old.gain.setValueAtTime(1,t);r.old.gain.linearRampToValueAtTime(0,t+.25);
  r.mix=AC.createGain();r.mix.connect(r.bus);
}
// Driven by the game clock like the old boss pulse, so hit-stop pauses the music and slow-mo drags it. Notes are queued a
// fraction of a second ahead on the audio clock; a new bar is only generated at a bar line, so state changes wait for it.
// The region waits for a whole phrase, and stays put during a boss fight so its tune keeps one key. Only a kill does not wait:
// up to 5 s late, the bells would miss it. Each bar keeps the tempo it was written for, so nothing speeds up halfway through.
function musicUpdate(dt){
  if(!AC)return;
  const out=musicOut();out.gain.value=musicMuted?0:MUSIC_VOL;
  if(musicMuted||AC.state!=="running"){MUS.pending.length=0;MUS.next=Math.ceil(MUS.pos/4);return}
  const intensity=musicIntensity(),bossy=BOSSY.includes(intensity);
  const bossFoe=bossy&&G.enemies.find(e=>e.boss&&e.dead<=0);
  musicRoom(); // built on the first frame with sound, because making the reverb in the middle of a fight could drop a frame
  const st={intensity,region:null,boss:bossFoe?String(bossFoe.rig):null,bar:0};
  // Skip the rest of the bar, which also catches a corpse that lasts a single frame.
  if(intensity==="kill"&&MUS.last!=="kill"){musicChoke();MUS.pending.length=0;MUS.pos=MUS.next*4}
  const lookBeats=LOOKAHEAD*MUS.bpm/60;
  while(MUS.next*4<=MUS.pos+lookBeats){
    const bar=MUS.next++;st.bar=bar;
    if(!MUS.region||(bossy?!BOSSY.includes(MUS.last):bar%PHRASE===0&&intensity!=="kill"))MUS.region=regionOf(biomeAt(G.dist));
    st.region=MUS.region;
    const p=PALETTES[MUS.region],bpm=musicBpm(st);
    MUS.line=bar*4;MUS.lineBpm=bpm;if(MUS.pos>=MUS.line)MUS.bpm=bpm;
    for(const e of musicBar(st))MUS.pending.push({...e,bpm,beat:bar*4+e.at});
    // Three rising bells over the silent bar after a boss falls, once per kill.
    if(intensity==="kill"&&MUS.last!=="kill")for(let i=0;i<3;i++)
      MUS.pending.push({layer:"stinger",inst:"bell",freq:scaleFreq(p.root*(p.root<100?8:4),p.mode,i*2),dur:1,vol:.13,bpm,beat:bar*4+i*.5});
    MUS.last=intensity;
    MUS.log.push({beat:bar*4,intensity,region:MUS.region,bpm});if(MUS.log.length>16)MUS.log.shift();
  }
  for(let i=MUS.pending.length-1;i>=0;i--){
    const e=MUS.pending[i];if(e.beat>MUS.pos+lookBeats)continue;
    MUS.pending.splice(i,1);
    mPlay(e,AC.currentTime+Math.max(0,(e.beat-MUS.pos)*60/MUS.bpm));
  }
  MUS.pos+=Math.max(0,dt)*MUS.bpm/60;
  if(MUS.pos>=MUS.line)MUS.bpm=MUS.lineBpm;
}

/* ============ dungeon instruments and the shared reverb ============ */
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
  const mix=AC.createGain(),bus=AC.createBiquadFilter(),thin=AC.createBiquadFilter(),verb=AC.createConvolver(),wet=AC.createGain(),waves={};
  bus.type="lowpass";bus.frequency.value=LOFI;bus.Q.value=0;
  thin.type="highpass";thin.frequency.value=140;thin.Q.value=0; // low notes would only muddy the tail
  verb.buffer=reverbNoise();wet.gain.value=WET;
  mix.connect(bus);bus.connect(out);bus.connect(thin).connect(verb).connect(wet).connect(out);
  for(const k in TONES)waves[k]=AC.createPeriodicWave(new Float32Array(TONES[k].length+1),new Float32Array([0,...TONES[k]]));
  return room={out,bus,mix,waves};
}
// Slow tape-like pitch drift in cents. A function of time, so notes sounding together drift together.
const drift=t=>4*Math.sin(t*.9)+2*Math.sin(t*2.3);
// One note: `tones` ([wave,Hz,cents], or none for a noise burst) share a filter and an envelope. It rises over `attack`, holds
// until `hold` seconds, then fades over `fall`. `vol` is about the peak of the direct sound however many tones there are.
// Gains start at 0: a new gain is 1 until its first event, and a start between two samples let one sample of noise through at full
// level, a click of up to 0.9.
function dVoice(t,vol,{tones=[],attack,hold=0,fall,lp,lpTo,bend}){
  const{mix,waves}=musicRoom(),g=AC.createGain(),f=lp&&AC.createBiquadFilter(),held=t+Math.max(attack,hold),end=held+fall;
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
  g.connect(mix);
  for(const n of src){n.connect(f||g);n.start(t);n.stop(end+.03)}
  // The mixer outlives every note, so take finished notes off it instead of leaving that to the browser's clean-up.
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

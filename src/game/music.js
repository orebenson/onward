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

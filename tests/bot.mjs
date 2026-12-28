// Run with Node 22+, Playwright and Chromium. See tests/README.md.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, readFileSync, existsSync, realpathSync, mkdirSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { resolve, extname, dirname } from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = fileURLToPath(new URL("../", import.meta.url));
const seed = Number(process.env.SEED ?? 17);
const output = process.env.SHOTS;

// Runs before game scripts in an isolated browser context. Keep the real frame
// function and renderer so that hit detection still uses the drawn weapon tip.
// walk:start (tools/heroes.mjs rebuilds its saved heroes when code between these marks changes)
function install({seed, save, blank}) {
  if (!["/onward/", "/onward/index.html"].includes(location.pathname)) return;
  if (!sessionStorage.botStarted) { localStorage.clear(); sessionStorage.botStarted = "1"; if (save) localStorage.setItem("onward_v1", save); }
  // The game loads over 1,300 images at the start. Runs that never draw need them to arrive, not to show anything.
  if (blank) {
    const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    Object.defineProperty(HTMLImageElement.prototype, "src", {...src, set(url) { src.set.call(this, /\/parts\/[\w-]+\.png$/.test(url) ? "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" : url); }});
  }
  localStorage.setItem("onward_mute", "1");
  Math.random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 2**32);
  let now = 0, pending;
  performance.now = () => now;
  const raf = requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => cb.name === "frame" ? (pending = cb, 0) : raf(cb);
  function check(ok, message) {
    if (!ok) throw Error(message + " at t=" + G.t.toFixed(2));
  }
  function step(count = 1) {
    for (let i = 0; i < count; i++) {
      const tick = pending;
      pending = null;
      tick(now += 1000 / 30);
    }
  }
  // walk:end
  function until(condition, seconds = 10) {
    for (let i = 0; i < seconds*30 && !condition(); i++) step();
    check(condition(), "Timed out waiting for " + condition);
  }
  function tap(selector) {
    const target = document.querySelector(selector);
    check(target, "Missing control " + selector);
    if (target.dataset.mv) target.click();
    else target.dispatchEvent(new PointerEvent("pointerdown", {pointerType:"touch", bubbles:true, cancelable:true}));
  }
  // 16-bit mono WAV as base64, the only form that crosses back to the runner cheaply.
  function wav(x, rate) {
    const b = new DataView(new ArrayBuffer(44 + x.length*2));
    const text = (at, s) => [...s].forEach((c,i) => b.setUint8(at+i, c.charCodeAt(0)));
    text(0,"RIFF"); b.setUint32(4, 36 + x.length*2, true); text(8,"WAVEfmt "); b.setUint32(16,16,true);
    b.setUint16(20,1,true); b.setUint16(22,1,true); b.setUint32(24,rate,true); b.setUint32(28,rate*2,true);
    b.setUint16(32,2,true); b.setUint16(34,16,true); text(36,"data"); b.setUint32(40, x.length*2, true);
    for (let i=0;i<x.length;i++) b.setInt16(44+i*2, Math.max(-1,Math.min(1,x[i]))*32767, true);
    const u = new Uint8Array(b.buffer); let s = "";
    for (let i=0;i<u.length;i+=32768) s += String.fromCharCode(...u.subarray(i, i+32768));
    return btoa(s);
  }
  // The game stores a count for every stat; an empty object would make a bought point NaN.
  const zero = () => Object.fromEntries(STATS.map(s=>[s.id,0]));
  // One controlled fight at a time, for the gear scenarios. Replaces the kill, hit and miss handlers for the rest of the page.
  const duel = () => {
    // Isolate the fight: no spawns, XP, loot or respawn, and every loss is measured from the same HP.
    const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
    let taken=0,heavy=0,misses=0,landed=[0,0,0];
    const contact=hitHero,strike=heroHit,miss=whiff;
    killEnemy=e=>{e.dead=.001;e.hp=0};
    hitHero=(amount,src)=>{const hp=G.hp;G.hp=1e9;contact(amount,src);const lost=1e9-G.hp;G.hp=hp;if(lost>0){taken+=lost;if(src?.heavy)heavy+=lost}};
    whiff=()=>{misses++;miss()};
    heroHit=(e,i)=>{landed[i]++;strike(e,i)};
    const SEEDS=12,LIMIT=120,BARE={...RIG_DEFAULT};
    const equip=(lvl,points,look={})=>{
      S.lvl=lvl;for(const s of STATS)S.stats[s.id]=points[s.id]||0;
      S.look={...BARE,...look};stats=calc();
    };
    // One foe spec: rig, boss and count.
    // "mash" taps five times a second. "string" waits for three swings of stamina, then plays the whole string.
    // "flurry" taps every frame with a full bar. hz is the frame rate: at 30 a short interval can round away.
    // dodgeEvery=n dodges every nth enemy beat, starting with the first; 0 never dodges. dodgeOdds dodges whole attacks at that chance instead.
    const once=({dist,rig,boss=false,elite=false,count=1,policy="mash",dodgeEvery=0,dodgeOdds=0,hz=30,seed})=>{
      let r=seed*7919+17;Math.random=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/2**32);
      Object.assign(G,{t:0,dustT:0,lineT:0,nextMile:Infinity,recordDone:true,pullback:0,pan:0,zoom:0,toastT:0,regen:0,hurt:0,shake:0,webT:0,iceT:0,swT:0,atkT:0,dist,nextSpawn:Infinity,nextBoss:Infinity,hp:stats.maxHp,stamina:STAMINA_MAX,inv:0,hs:"home",hx:HX,lift:0,combo:0,chainT:0,atkAnim:0,
        hitDone:true,lastTap:-9,dodgeT:-9,counterT:0,streak:0,streakT:0,trenchT:0,buff:0,enemies:[],shots:[],floats:[],parts:[],fx:[],cd:{},form:null,mod:null,moon:null,
        meteorCast:null,scene:null,lunge:0,dead:0});
      G.lastBladeExchange=G.bladeAtReach=G.exchangeVariant=G.exchange=G.blendPose=G.blendRot=undefined;
      taken=heavy=misses=0;landed=[0,0,0];
      const foes=[];
      for(let i=0;i<count;i++){const e=makeEnemy(boss,rig,elite);e.x+=i*30;foes.push(e);G.enemies.push(e)}
      const hp=foes[0].maxHp;
      let start=null,frame=0,holding=false,beats=0,beat=null,step=-1,slip=false,fell=0,coin=seed*104729+7;
      for(;frame<hz*LIMIT&&foes.some(e=>!e.dead);frame++){
        const e=heroTarget();
        if(e&&e.x-HX<=heroReach(e)){
          start??=G.t;
          if(policy==="string"){
            if(G.stamina>=3*ATTACK_COST)holding=false;else if(G.combo===2||G.chainT<=0)holding=true;
          }
          const f=(dodgeEvery||dodgeOdds)&&G.enemies.find(f=>!f.dead&&f.atk&&f.hits[f.hit]-f.atk<=.12&&f.hits[f.hit]>f.atk);
          if(f){
            if(f.hits!==beat||f.hit!==step){
              if(!dodgeOdds)slip=beats++%dodgeEvery===0;else if(f.hits!==beat){coin=(Math.imul(coin,1664525)+1013904223)>>>0;slip=coin/2**32<dodgeOdds}
              beat=f.hits;step=f.hit;
            }
            if(slip)dodgeTap();
          }
          if(policy==="flurry"){G.stamina=STAMINA_MAX;attackTap()}
          else if(frame%(hz/5)===0&&!(policy==="string"&&holding))attackTap();
        }
        G.hp=stats.maxHp;G.dist=dist;update(1/hz);
        if(!fell&&taken>=stats.maxHp)fell=G.t-start; // HP refills, so record when this hero would have died
      }
      check(!G.dead&&start!==null,"Broken fight "+rig);
      const strikes=landed[0]+landed[1]+landed[2];
      return {ttk:G.t-start,taken:taken/stats.maxHp,heavy:heavy/stats.maxHp,won:fell?0:1,lasted:fell||G.t-start,hp,strikes,fin:landed[2]/strikes,miss:misses/(misses+strikes)};
    };
    const fight=o=>{
      const all=Array.from({length:SEEDS},(_,seed)=>once({...o,seed}));
      return Object.fromEntries(Object.keys(all[0]).map(k=>[k,mean(all.map(r=>r[k]))]));
    };
    return {equip,fight,BARE,LIMIT};
  };
  // A stand-in audio context for the music scenarios. Every note start is recorded in the returned list.
  function fakeAudio() {
    const starts = [], param = () => ({value:0, setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){}, setTargetAtTime(){}, cancelScheduledValues(){}});
    const mk = () => { const n = {connect(x){return x||n}, disconnect(){}, start(t){starts.push(t)}, stop(){}, setPeriodicWave(){}, type:"", buffer:null,
      frequency:param(), detune:param(), gain:param(), Q:param()}; return n; };
    AC = {currentTime:0, state:"running", sampleRate:100, destination:mk(), createGain:mk, createOscillator:mk, createBiquadFilter:mk,
      createBufferSource:mk, createConvolver:mk, createPeriodicWave:()=>({}), createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})};
    NOISE = {}; musicMuted = false;
    Object.assign(MUS, {ac:null, pos:0, next:0, region:null, pending:[], log:[], last:null});
    return starts;
  }
  window.bot = {check, step, until, tap, zero, duel, wav, fakeAudio};
}

// Each scenario runs inside the game page. Return JSON metrics for CI / agents.
function opening() {
  const {check, step, tap} = bot;
  const seen = new Set(), heights = [];
  for (let i=0; i<30*40; i++) {
    step();
    const e = heroTarget();
    if (!e) continue;
    if (!seen.has(e)) {
      seen.add(e);
      const height = (RIG.master.ground[1]-rigPt(e.rig,"bar")[1])*foeScale(e);
      check(Number.isFinite(height) && height > 0, "Invalid height for " + e.rig);
      if (!RIG.chars[e.rig].motion) check(e.size === 1, "Rescaled humanoid " + e.rig);
      heights.push({rig:e.rig, height, scale:e.size, distance:Math.floor(G.dist)});
      if (heights.length === 3) {
        bot.until(()=>e.x-G.hx <= heroReach(e)+1);
        break;
      }
    }
    if (e.x-G.hx <= heroReach(e) && G.t-G.lastTap > .25) tap("#atk");
  }
  check(heights.length === 3 && !G.dead, "Failed to reach three foes");
  const [short,hero,tall]=heights;
  check(short.rig==="burrhog" && hero.rig==="bandit_raider" && tall.rig==="briar_warden",
    "Unexpected opening lineup "+JSON.stringify(heights));
  check(short.height<hero.height*.8 && tall.height>hero.height*1.4,"Opening silhouettes too similar");
  return {heights};
}

function sizing() {
  const {check} = bot;
  const ids = Object.values(RIG.manifest.enemies).flat().filter(id=>!RIG.chars[id].motion);
  check(ids.length > 0, "No hero-skeleton enemies found");
  for (const id of ids) {
    G.dist = Math.max(EFFECT_FROM.swarms, RIG.manifest.combat[id].unlock);
    for (const mode of ["normal","elite","swarm"]) {
      const foe = makeEnemy(false, id, mode === "elite");
      if (mode === "swarm") swarmify(foe);
      check(foe.size === 1 && foeScale(foe) === RIG_K, id + " " + mode + " scale " + foe.size);
    }
  }
  G.dist = 1750;
  G.nextSpawn = G.nextBoss = Infinity;
  bot.until(()=>G.hs === "home");
  const strider = makeEnemy(false, "hollow_strider");
  G.enemies.push(strider);
  bot.until(()=>strider.atk);
  const heightRatio = (RIG.master.ground[1]-rigPt(strider.rig,"bar")[1])*strider.size /
                      (RIG.master.ground[1]-rigPt("samurai","bar")[1]);
  check(heightRatio>1.8 && heightRatio<2.1, "Strider height " + heightRatio);
  return {rigs:ids, checks:ids.length*3, heightRatio};
}

function stamina() {
  const {check, step, until, tap} = bot;
  G.nextSpawn = 400; // Isolate whiffs and lunges from hit-stop.
  until(()=>G.hs === "home");
  check(G.stamina === STAMINA_MAX, "Expected full stamina");
  let accepted = 0;
  while (G.stamina >= ATTACK_COST && accepted < 30) {
    const before = G.stamina;
    tap("#atk");
    check(G.stamina === before-ATTACK_COST, "Wrong attack cost");
    tap("#atk");
    check(G.stamina === before-ATTACK_COST, "Double charge");
    accepted++;
    until(()=>G.hitDone && G.t-G.lastTap >= TAP_GAP);
  }
  check($("#atk").classList.contains("tired") && $("#stamina").dataset.points === "0", "HUD ignored exhaustion");
  const lastAttack = G.lastTap;
  tap("#atk");
  check(G.lastTap === lastAttack && G.stamina >= 0 && G.stamina < ATTACK_COST, "Spam accepted");
  tap("#dodge");
  check(G.hs === "dodge", "Exhausted dodge failed");
  step(120);
  check(G.stamina === STAMINA_MAX && G.lastTap === lastAttack, "Recovery failed or attack queued");
  tap("#atk");
  check(G.lastTap > lastAttack, "Attack still blocked after recovery");
  step();
  return {accepted, recovered:STAMINA_MAX};
}

// The bar marks the next swing's cost and reads ready, exhausted or free.
function staminaHud() {
  const {check, step, until} = bot, atk=$("#atk"), bar=$("#stamina");
  G.nextSpawn = 400;
  until(()=>G.hs === "home");
  const read = (stamina, chainT=0, combo=0) => {
    Object.assign(G,{stamina,chainT,combo,lastTap:G.t}); moveUi(); // no step: recovery would move the value
    return {cost:attackCost(), need:parseFloat(bar.style.getPropertyValue("--need")), tired:atk.classList.contains("tired"), free:atk.classList.contains("free")};
  };
  const expect = (name, got, cost, tired, free=false) => {
    check(got.cost===cost && Math.abs(got.need-100*cost/STAMINA_MAX)<.01 && got.tired===tired && got.free===free, name+" "+JSON.stringify(got));
    return got;
  };
  expect("Full", read(STAMINA_MAX), ATTACK_COST, false);
  expect("Exhausted", read(ATTACK_COST-1), ATTACK_COST, true);
  expect("Exact", read(ATTACK_COST), ATTACK_COST, false);
  const weapon = S.look.weapon;
  S.look.weapon = "scale_knife";
  expect("Discounted opener", read(12), 12, false);
  expect("Chained swing", read(12,.5,0), ATTACK_COST, true);
  S.look.weapon = weapon;
  G.flurry = {t:3,life:3};
  expect("Free", read(0), 0, false, true);
  check(getComputedStyle(bar,"::after").display === "none", "Threshold shown while free");
  G.flurry = null;
  expect("After free", read(0), ATTACK_COST, true);
  const resting = () => $("#dodge").classList.contains("resting");
  check(!resting(), "Dodge resting before use");
  bot.tap("#dodge"); step();
  check(resting(), "Dodge cue missing");
  until(()=>G.dodgeT <= -DODGE_REST); step();
  check(!resting(), "Dodge cue stuck");
  read(8);
  return {threshold:ATTACK_COST};
}

// The visible hop and the protection share one window. Drives update() directly at several frame rates.
function dodgeWindow() {
  const {check} = bot;
  const reset = () => {
    Object.assign(G,{dist:100,nextSpawn:Infinity,nextBoss:Infinity,hp:stats.maxHp,stamina:50,inv:0,hs:"home",hx:HX,lift:0,
      dodgeT:-9,dodged:false,dodgeFlash:0,enemies:[],shots:[],floats:[],meteorCast:null,iceT:0});
  };
  const foe = heavy => {
    const e = makeEnemy(false,"ghoul");
    e.hp = e.maxHp = 1e9; e.x = HX+meleeRange(e); G.enemies = [e];
    beginAttack(e); e.heavy = heavy; e.ritual = false; e.wind = 1; e.hits = [1]; e.end = 2;
    return e;
  };
  // Tap the dodge `lead` seconds before the beat (negative: after it) and report what the beat did.
  const trial = (hz,lead,heavy,{slow=1,tip=false,meteor=false}={}) => {
    reset();
    const e = foe(heavy), dt = slow/hz;
    e.atk = 1-Math.max(lead,0)-.0005; // just inside the frame, clear of rounding at the beat
    if (lead >= 0) dodgeTap();
    let shown = false;
    for (let i=0;i<hz*4 && !e.hit;i++) {
      shown = G.hs === "dodge"; // the pose on screen when this frame's contact is tested
      if (tip) e.ko = 12; // knocked back, so the blade is still short of the hero on the beat
      if (meteor && i === 1) G.meteorCast = {t:-9,level:1};
      update(dt);
    }
    if (lead < 0) dodgeTap();
    if (meteor) for (let i=0;i<hz;i++) update(dt); // the hop must still finish while the cast hangs
    return {hit:G.hp < stats.maxHp, dodged:G.dodged, shown, flash:G.dodgeFlash};
  };
  const rates = {};
  for (const hz of [30,60,120]) {
    for (const heavy of [false,true]) {
      for (const lead of [.01,.1,.2,.31,.35,.4-1/hz]) {
        const r = trial(hz,lead,heavy);
        check(!r.hit && r.dodged && r.shown && r.flash > 0,"Hit through a visible dodge "+[hz,lead,heavy]);
      }
      for (const lead of [.45,.6,-.01]) {
        const r = trial(hz,lead,heavy);
        check(r.hit && !r.dodged && !r.shown,"Protected outside the dodge "+[hz,lead,heavy]);
      }
    }
    // Sweep the whole boundary: the outcome must always equal what was on screen.
    for (let lead=.3;lead<.5;lead+=.005) {
      const r = trial(hz,lead,false);
      check(r.hit === !r.shown,"Window mismatch "+[hz,lead]);
    }
    rates[hz] = true;
  }
  check(!trial(30,.38,true,{slow:.22}).hit,"Slowed time");
  check(!trial(30,.05,false,{tip:true}).hit,"Waiting blade landed after the dodge");
  check(!trial(30,.38,true,{meteor:true}).hit && G.hs !== "dodge","Meteor cast froze the dodge");
  // Pause: frames with no update leave the window where it was.
  reset(); dodgeTap(); const left = G.dodgeT; paused = true; bot.step(30); paused = false;
  check(G.dodgeT === left && G.hs === "dodge","Pause spent the dodge");
  // Projectiles.
  reset(); dodgeTap(); G.shots.push({x:G.hx+2,y:GY-54,style:"arrow",dmg:20,src:null}); update(1/30);
  check(G.hp === stats.maxHp && G.dodged && !G.shots.length,"Arrow through a dodge");
  // Two beats in one dodge give one refund and one tell; a later beat stays dangerous.
  reset(); const e = foe(false); e.hits = [1,1.1,1.8]; e.atk = .95; G.lastTap = G.t; dodgeTap(); // a fresh tap holds off stamina recovery
  for (let i=0;i<9;i++) update(1/30);
  check(e.hit === 2 && G.hp === stats.maxHp && G.stamina === 50+ATTACK_COST,"Refund "+G.stamina);
  check(G.floats.filter(f=>f.txt === "DODGE").length === 1,"Repeated feedback");
  dodgeTap(); // still inside the rest: ignored
  for (let i=0;i<60 && e.hit<3;i++) update(1/30);
  check(G.hp < stats.maxHp,"Later beat was protected");
  // A foe out of reach misses; dodging it earns nothing.
  reset(); const far = foe(false); far.x += 120; far.atk = .99; G.lastTap = G.t; dodgeTap(); update(1/30);
  check(far.hit === 1 && !G.dodged && G.stamina === 50,"Credit for a spatial miss");
  return {rates};
}

// The attack bar's flash means "dodge now": a tap at any moment of it avoids the blow, for every foe, move and phase.
function dodgeCue() {
  const {check} = bot, late = [], out = {foes:0,taps:0,flash:[9,0],reached:0};
  const lit = e => { const due = blowDue(e); return due !== null && due <= DODGE_CUE; };
  let foe = null;
  const run = (id,boss,share,wait,hz,want) => {
    Object.assign(G,{dist:1800,nextSpawn:Infinity,nextBoss:Infinity,hp:stats.maxHp=1e6,stamina:120,inv:0,hs:"home",hx:HX,lift:0,moon:null,
      dodgeT:-9,dodged:false,enemies:[],shots:[],floats:[],parts:[],fx:[],hurt:0,stop:0,slowT:0,chainT:0,lastTap:-9,reveal:null,dead:0,webT:0});
    const e = foe = makeEnemy(boss,id,!boss); G.enemies = [e];
    delete e.vampiric; if (e.summoner) e.summoner = false; // one foe at a time
    e.maxHp = 1e9; e.hp = share*1e9;
    if (e.x > HX+320) e.x = HX+320;
    if (e.p.chapter && RIG.chars[id].colossal) startColossal(e,RIG.chars[id].colossal);
    let on = false, since = 0, tapped = false, length = 0;
    for (let i=0;i<hz*60 && e.attack!==want;i++) {
      G.enemies.length = 1; G.hp = stats.maxHp; e.hp = share*1e9; G.stop = G.slowT = 0;
      const now = lit(e);
      if (now && !on) { since = 0; tapped = false; length = 0; }
      if (now && !tapped && since >= wait-1e-6) { dodgeTap(); tapped = true; check(G.hs === "dodge","Flash while the dodge rests "+[id,e.signature,e.hit]); out.taps++; out.reached += wait > 0; }
      on = now; since += 1/hz; length += 1/hz;
      update(1/hz);
      if (on && !lit(e)) out.flash = [Math.min(out.flash[0],length),Math.max(out.flash[1],length)];
      if (G.hp < stats.maxHp && tapped) { late.push([id,share,wait,hz,e.style,e.signature||e.move||"",e.hit].join(" ")); }
      if (e.dead) break; // a detonator
    }
    check(e.attack === want || e.dead,"Too few attacks "+id+" "+e.attack);
  };
  const {small,big} = RIG.manifest.enemies;
  for (const id of [...small,...big]) {
    const boss = big.includes(id); out.foes++;
    const phases = RIG.manifest.combat[id].chapter && RIG.chars[id].colossal;
    for (const share of phases ? phases.map((p,i)=>i ? p.at*.98 : 1) : [1,.45,.15]) for (const wait of [0,.1,.2]) run(id,boss,share,wait,30,5);
    run(id,boss,1,.3,60,5);
  }
  out.flash = out.flash.map(x=>+x.toFixed(2));
  check(!late.length,late.length+" taps in the flash were hit: "+late.slice(0,6).join(", "));
  return out;
}

// The published timing contract: contact comes from the game clock and matches the drawn art, however often frames are drawn.
async function contactClock() {
  const {check} = bot, near = (a,b,d=.01) => Math.abs(a-b) < d;
  const all = Object.values(RIG.manifest.enemies).flat();
  const reset = () => Object.assign(G,{dist:100,nextSpawn:Infinity,nextBoss:Infinity,hp:stats.maxHp=1e6,stamina:120,inv:0,hs:"home",hx:HX,lift:0,
    dodgeT:-9,dodged:false,enemies:[],shots:[],shake:0,zoom:0,hurt:0,stop:0,slowT:0,chainT:0,lastTap:-9});
  const foe = id => {
    const e = makeEnemy(RIG.manifest.enemies.big.includes(id),id);
    e.hp = e.maxHp = 1e9; e.x = HX+Math.min(meleeRange(e),heroReach(e)-2); G.enemies = [e];
    return e;
  };
  // 1. The sampled strike point is the drawn one, for every shipped foe, with knockback, step and recoil applied.
  const paint = ctx.drawImage, parts = new Map(Object.entries(RIG.imgs).map(([k,im])=>[im,k]));
  let drawn = 0;
  for (const id of all) {
    reset();
    const e = foe(id), armed = !!RIG.chars[id].parts.weapon;
    beginAttack(e); e.ko = 9; e.step = 4;
    for (const q of [.4,.9,1,1.08]) for (const hurt of [0,.1]) {
      e.atk = e.wind*q; e.hurt = hurt;
      let best = Infinity;
      ctx.save(); ctx.setTransform(1,0,0,1,0,0);
      ctx.drawImage = (im,x,y,w,h) => {
        const part = parts.get(im);
        if (!part || armed && part !== id+"/weapon") return;
        const M = ctx.getTransform(), v = RIG.chars[id].parts.weapon;
        const points = armed ? [weaponEnd(v)] : [[x,y],[x+w,y],[x,y+h],[x+w,y+h]];
        for (const p of points) best = Math.min(best,M.transformPoint(new DOMPoint(...p)).x);
      };
      drawEnemy(ctx,e,G.t,true); ctx.drawImage = paint; ctx.restore();
      check(near(strikePoint(e).x,best,.05),"Sample left the drawing "+[id,q,hurt,strikePoint(e).x,best]);
      drawn++;
    }
  }
  // The hero's too, through a chained swing in the air.
  reset(); G.lift = 1; attackTap();
  let lane, tip;
  const shots = drawShots, rig = rigDraw;
  drawShots = c => { lane = c.getTransform().inverse(); shots(c); };
  rigDraw = (c,x,y,k,L,o) => rig(c,x,y,k,L,L === S.look && o.weaponTip ? {...o,weaponTip:p=>{tip = p; o.weaponTip(p)}} : o);
  for (let i=0;i<14;i++) {
    if (i === 6) { G.hitDone = true; G.lastTap = -9; attackTap(); check(G.blendPose !== null,"Chain lost its blend"); }
    G.swT += .015; G.atkAnim = clamp(G.swT/G.exchangeInterval,.01,1); tip = null;
    render();
    const want = lane.transformPoint(tip), got = heroTip(G.atkAnim);
    check(near(want.x,got.x,.05) && near(want.y,got.y,.05),"Hero sample left the drawing "+[i,want.x,got.x]);
  }
  drawShots = shots; rigDraw = rig;

  // 2. Outcomes and times agree at every rate, with no frame drawn at all or a stale one.
  const contact = hitHero; let calls = 0;
  hitHero = (a,src) => { calls++; contact(a,src); };
  const blow = (id,hz,setup) => {
    reset();
    const e = foe(id); beginAttack(e); calls = 0; setup?.(e);
    const beat = attackBeat(e), t0 = G.t-e.atk;
    for (let i=0;i<hz*6 && (!e.result || e.result.outcome === "launched");i++) { update(1/hz); if (hz === 60 && i%17 === 0) render(); }
    check(e.result,"No outcome "+[id,hz]);
    return {...e.result,late:e.result.time-t0-beat.at,span:beat.until-beat.at,calls};
  };
  const spread = {};
  for (const id of ["bandit_raider","ghoul","skeleton_guard","burrhog","briar_warden","bandit_bruiser","goblin_outrider","hoar_yeti","reef_nipper","kiln_golem","gorge_devil","pitfork_fiend","snapvine","crypt_bat","gravedigger","pallbearer","thunder_revenant"]) {
    const runs = [20,30,60,120].map(hz=>blow(id,hz));
    for (const r of runs) check(r.outcome === "hit" && r.calls === 1 && r.beat === 0 && r.late >= -.001 && r.late <= r.span+.001,"Contact "+id+" "+JSON.stringify(r));
    const late = runs.map(r=>r.late);
    spread[id] = +(Math.max(...late)-Math.min(...late)).toFixed(3);
    check(spread[id] <= .03,"Frame rate moved the blow "+id+" "+late);
    // Out of reach: the blow whiffs once and deals nothing.
    for (const hz of [20,120]) {
      const far = blow(id,hz,e=>{e.atk = attackBeat(e).at-.06; e.ko = 400*e.size});
      check(far.outcome === "miss" && !far.calls && G.hp === stats.maxHp,"Hit from out of reach "+id+" "+JSON.stringify(far));
    }
  }
  // 3. Projectiles: launched from the sampled bow, settled once on arrival, dodged or not.
  const shot = [20,120].map(hz=>blow("goblin_archer",hz));
  for (const r of shot) check(r.outcome === "hit" && r.calls === 1 && r.late > .05,"Arrow "+JSON.stringify(r));
  check(Math.abs(shot[0].late-shot[1].late) < .06,"Frame rate moved the arrow");
  reset();
  const archer = foe("goblin_archer"); archer.x = HX+200; beginAttack(archer);
  while (!G.shots.length) update(1/120);
  check(archer.result.outcome === "launched" && archer.result.beat === 0,"Launch");
  while (G.shots[0].x > G.hx+20) update(1/120);
  dodgeTap(); while (G.shots.length) update(1/120);
  check(archer.result.outcome === "dodge" && G.hp === stats.maxHp,"Dodged arrow "+archer.result.outcome);
  hitHero = contact;

  // 4. The hero's own swings, undrawn: same outcome at every rate, and a whiff out of reach.
  const swing = (hz,gap) => {
    reset(); G.lunge = 0; G.bladeAtReach = false; G.lastBladeExchange = -1;
    const e = foe("ghoul"); e.x = HX+heroReach(e)-gap; e.p = {...e.p}; e.cd = 99;
    attackTap(); let t = 0;
    while (!G.hitDone) { heroCombat(e,1/hz); t += 1/hz; }
    return {hit:e.hp < e.maxHp,t};
  };
  const hits = [20,30,60,120].map(hz=>swing(hz,20));
  check(hits.every(h=>h.hit),"Swing missed at some rate "+JSON.stringify(hits));
  check(Math.max(...hits.map(h=>h.t))-Math.min(...hits.map(h=>h.t)) <= .05,"Swing time");
  for (const hz of [20,120]) check(!swing(hz,-60).hit,"Swing hit thin air");
  return {rigs:all.length,drawn,spread,arrow:shot.map(r=>+r.late.toFixed(3))};
}

// REG-05, 06, 10a and 11a: the wheel, bolt, bomb, lance, coffin lid, spore light and trap do what the art shows. Their stretches of road are checked in areas.
function regionFoes() {
  const {check} = bot, ids = ["bandit_marksman","bandit_bruiser","goblin_sapper","goblin_outrider","sporecap_hermit","snapvine","crypt_bat","gravedigger","candle_wight","pallbearer","glacier_lynx","tusk_harpooner","hoar_yeti","reef_nipper","soot_salamander","slag_slinger","kiln_golem","twinmaw_hound","dirge_moth","pitfork_fiend","gibbet_crawler","gorge_devil"], out = {};
  // Finished art can wait for its region: a held rig never rolls, in a region or past it.
  const archer = RIG.manifest.combat.goblin_archer;
  for (const d of [2100,REGIONS.at(-1).end+200]) {
    G.dist = d; const rolls = () => Array.from({length:300},()=>enemyRig(false)).includes("goblin_archer");
    archer.held = true; check(!rolls(),"Held rig spawned at "+d);
    delete archer.held; if (d < 4000) check(rolls(),"Archer missing at "+d);
  }
  const reset = id => {
    Object.assign(G,{dist:900,nextSpawn:Infinity,nextBoss:Infinity,hp:stats.maxHp=1e6,stamina:120,inv:0,hs:"home",hx:HX,lift:0,walk:false,
      dodgeT:-9,dodged:false,shots:[],hurt:0,stop:0,slowT:0,lunge:0,lastTap:-9});
    const e = makeEnemy(false,id); e.hp = e.maxHp = 1e9;
    e.x = HX+(ranged(e)?200:Math.min(meleeRange(e),heroReach(e)-2)); G.enemies = [e]; return e;
  };
  // Wheel up between blows, aside from the first instant of the wind-up. Fixed damage rolls.
  const e = reset("bandit_bruiser"), roll = Math.random; stats.crit = 0; stats.dmg = 1000; Math.random = ()=>.5;
  const hit = () => { const hp = e.hp; G.counterT = 0; G.exchange = null; heroHit(e,0); return hp-e.hp; };
  e.cd = 1; updateEnemy(e,.01,0,null); check(e.guarding,"Wheel down at rest"); out.blocked = hit();
  beginAttack(e); check(!e.guarding,"Wheel up in the wind-up"); out.open = hit(); Math.random = roll;
  check(out.blocked < out.open*.5,"Wheel did not block "+JSON.stringify(out));
  const p = reset("pallbearer"); p.cd = 1; updateEnemy(p,.01,0,null); check(p.guarding,"Lid down at rest"); beginAttack(p); check(!p.guarding,"Lid up in the wind-up");
  // The sapper dies with his bomb. Killed while the fuse burns, he never sets it off.
  const s = reset("goblin_sapper"); beginAttack(s);
  while (s.atk < s.wind-.1) update(1/120);
  s.hp = 1; G.exchange = null; heroHit(s,0);
  for (let i=0;i<240;i++) update(1/120);
  check(s.dead && !s.blown && G.hp === stats.maxHp,"Dead sapper still exploded "+JSON.stringify(s.result));
  // One hit, one dodge, for each attack.
  for (const id of ids) for (const dodge of [false,true]) {
    const f = reset(id); beginAttack(f);
    const land = () => ranged(f) ? G.shots.some(s=>s.x<=G.hx+20) : f.atk >= attackBeat(f)?.at-.1;
    for (let i=0;i<720 && (!f.result || f.result.outcome === "launched");i++) { if (dodge && G.hs === "home" && land()) dodgeTap(); update(1/120); }
    check(!!f.dead === (id === "goblin_sapper") && !!f.blown === !!f.dead,"Bomb and sapper "+id);
    check(f.result?.outcome === (dodge?"dodge":"hit") && (G.hp < stats.maxHp) === !dodge,id+" "+dodge+" "+JSON.stringify(f.result));
    out[id+(dodge?" dodge":" hit")] = +f.result.time.toFixed(2);
  }
  return out;
}

// BUG-03: a healing elite against a hero who never dodges and never dies. Without the limit the same fight goes on for ever.
function vampiric() {
  const {check} = bot, LIMIT = 600;
  killEnemy = e => { e.dead = .001; e.hp = 0; }; // no XP or loot, which would recalculate the hero's stats
  const fight = endless => {
    Object.assign(G,{dist:23782,nextSpawn:Infinity,nextBoss:Infinity,stamina:120,inv:0,hs:"home",hx:HX,lift:0,shots:[],hurt:0,stop:0,slowT:0,lunge:0,lastTap:-9});
    const e = makeEnemy(false,"sun_knight",true);
    for (const a of e.affix) e[a] = false;
    Object.assign(e,{affix:["vampiric","shielded","warded"],vampiric:true,shielded:true,warded:true,spd:36,haste:undefined,maxHp:1e6,hp:1e6,armor:1e4,x:HX+60});
    if (endless) Object.defineProperty(e,"fed",{get:()=>0,set(){}});
    stats.maxHp = 1e9; stats.dmg = 60000; stats.crit = stats.leech = 0; G.enemies = [e];
    let healed = 0, low = 1e6, i = 0; const contact = hitHero;
    hitHero = (n,src) => { const hp = e.hp; contact(n,src); healed += e.hp-hp; };
    for (;i<30*LIMIT && !e.dead;i++) { G.hp = stats.maxHp; G.dist = 23782; if (i%6 === 0) attackTap(); update(1/30); low = Math.min(low,e.hp); }
    hitHero = contact;
    return {sec:+(i/30).toFixed(1), dead:!!e.dead, bars:+(healed/1e6).toFixed(2), low:Math.round(low)};
  };
  const out = {capped:fight(false), endless:fight(true), next:fight(false)};
  check(!out.endless.dead && out.endless.bars > 1.5,"The fixture is not a stalemate "+JSON.stringify(out));
  for (const f of [out.capped,out.next]) check(f.dead && f.bars > .95 && f.bars <= 1.001,"Healing limit "+JSON.stringify(out));
  // Hits at full health use none of the limit.
  const e = makeEnemy(false,"sun_knight",true); e.vampiric = true; e.heavy = false; G.hs = "home"; G.inv = 0; G.enemies = [e];
  hitHero(1,e); check(e.hp === e.maxHp && !e.fed,"Full health used the limit");
  e.hp = e.maxHp*.5; hitHero(1,e); check(Math.abs(e.hp/e.maxHp-.53) < 1e-6,"Ordinary heal changed");
  return out;
}

function darkness() {
  const {check, step, until} = bot;
  G.nextSpawn = G.nextBoss = Infinity;
  until(()=>G.hs === "home");
  // The first meadow, then three on the loop past the regions, about 6 and 8 km apart.
  const {length, biomes, opening} = worldRig, lap = length*biomes.length, again = World.loopFrom + (biomes.length-opening.length+.5)*length;
  const depths = [World.middle(0), ...[0,3,7].map(n=>again + n*lap)];
  check(depths.every(m=>World.biome(m) === biomes[0]), "Not a meadow " + depths);
  const levels = depths.map(m => World.dread(m));
  check(World.dread(1000) === 0 && World.dread(2000) < .15 && World.dread(4000) < .3, "The opening areas are too dark");
  check(levels.every((v,i)=>v>=0 && v<=1 && (!i || v>levels[i-1])), "Darkness curve " + levels);
  const sky = depths.map(m=>{
    G.dist = m;
    G.nextMile = m+100;
    step();
    const pixels = ctx.getImageData(0, Math.floor(cv.height*.18), cv.width, 12).data;
    let light = 0;
    for (let i=0; i<pixels.length; i+=4)
      light += .2126*pixels[i] + .7152*pixels[i+1] + .0722*pixels[i+2];
    return Math.round(4*light/pixels.length);
  });
  check(sky.at(-1) < .8*sky[0], "Meadow sky did not darken " + sky);
  return {depths, levels, sky};
}

// Ordinary rolls follow the region's stretch, then the biome: every boundary over the opening and two loops, then the real spawner.
function areas() {
  const {check} = bot;
  const {length, blend, biomes} = worldRig, combat = RIG.manifest.combat, far = World.loopFrom + biomes.length*length*2;
  // Finished areas wait for their region: packed, but never on the road.
  for (const [id,b] of Object.entries(worldRig.waiting)) check(!worldRig.route.includes(id) && !biomes.includes(b) && !worldRig.opening.some(a=>a.biome === id), "Waiting area on the road " + id);
  const small = RIG.manifest.enemies.small.filter(id=>!combat[id].greater && !combat[id].chapter && !combat[id].held);
  const unlocked = d => small.filter(id=>combat[id].unlock <= d), END = REGIONS.at(-1).end;
  const roll = () => [...new Set(Array.from({length:600}, ()=>enemyRig(false)))].sort().join();
  const expected = (name, d) => {
    if (d < END) return [...new Set(REGION_POOLS.findLast(p=>d >= p.from).foes)].sort().join();
    const local = unlocked(d).filter(id=>AREA_FOES[name].includes(id));
    return (local.length ? local : unlocked(d)).sort().join();
  };
  check(biomes.every(b=>AREA_FOES[b.name]) && Object.keys(AREA_FOES).length === biomes.length, "Unmapped biome");
  const mapped = Object.values(AREA_FOES).flat();
  check(mapped.every(id=>small.includes(id)), "Area lists a boss, field or unknown rig");
  check(small.every(id=>mapped.includes(id) || REGIONS.some(r=>r.foes.includes(id))), "Rig with no home area");
  // Regions: every home type gets a stretch and first appears at its listed distance. Fodder comes from an older region or is the
  // opening trio, two types at most from an older region.
  for (const [i, r] of REGIONS.entries()) {
    const from = i ? REGIONS[i-1].end : 0, pools = REGION_POOLS.filter(p=>p.from >= from && p.from < r.end), own = pools.flatMap(p=>p.foes);
    check(pools[0].from === from && r.foes.every(id=>own.includes(id) || combat[id].greater) && own.every(id=>r.foes.includes(id)), "Pools of " + r.name + ": " + own);
    for (const p of pools) {
      check(p.fodder.every(id=>(OPENING.foes[id] || REGIONS.slice(0,i).some(o=>o.foes.includes(id))) && !p.foes.includes(id)) && p.fodder.filter(id=>!r.foes.includes(id)).length <= 2, "Fodder at " + p.from);
      check(p.swarm.length && p.swarm.every(id=>[...r.foes,...p.fodder].includes(id) && combat[id].unlock <= p.from), "Swarm at " + p.from);
    }
    for (const id of r.foes) check(combat[id].unlock === (combat[id].greater ? GREATER_FOES.find(g=>g.foes.includes(id)) : pools.find(p=>p.foes.includes(id))).from, id + " unlock " + combat[id].unlock);
  }
  for (const p of REGION_POOLS) for (const d of [p.from, (REGION_POOLS[REGION_POOLS.indexOf(p)+1]?.from ?? END)-.01]) {
    G.dist = d;
    check(roll() === expected("", d), "Region pool at " + d + ": " + roll());
  }
  const names = [], road = [];
  for (let m=0; m<far;) {
    const a = World.area(m), {name} = biomes[a.index], from = m ? m+blend/2 : 0, to = a.end+blend/2;
    check(a.start === m && a.end > m, "Gap in the road at " + m);
    m = a.end; names.push(name); road.push(a.end-a.start);
    check(from < END || unlocked(from).some(id=>AREA_FOES[name].includes(id)), name + " starts with an empty pool");
    for (const d of [from+.01, to-.01]) {
      G.dist = d;
      check(biomeName() === name && biomeAt(d) === name && roll() === expected(name, d), name + " pool at " + d + ": " + roll());
    }
  }
  check(names.slice(0,26).join() === "Emerald Meadows,Blossom Vale,Ember Woods,Skullpike Camp,Mire Hollow,Toadstool Deep,Briarheart,Twilight Grotto,Gravemoor,Ossuary Deep,Frostpeak,Whalebone Bay,Jotun Hold,Stormbreak Coast,The Sunken Crown,Siren Shallows,Amber Reach,Cinder Wastes,Slagworks,The Hollow Sun,Asphodel Fields,Pandemonium,Starfall Expanse,Sunspire Terraces,Orrery Heights,Emerald Meadows" && road.slice(0,26).join() === "1000,".repeat(25)+"120", "Opening road " + names.slice(0,26) + " " + road.slice(0,26));
  check(names.every((n,i)=>n === biomes[i%biomes.length].name) && World.area(-5).index === 0 && World.area(NaN).index === 0, "Route order " + names);
  G.dist = END+30;
  const unmapped = biomeName(), reach = AREA_FOES[unmapped];
  delete AREA_FOES[unmapped];
  check(roll() === unlocked(G.dist).sort().join(), "Unmapped area lost the general pool");
  AREA_FOES[unmapped] = reach;

  // Walk the real spawner, clearing each finished wave. Regions are logged per stretch and later road per area, with
  // chapter bosses and field foes aside.
  const mix = {}, add = (key, id) => {(mix[key] ??= {})[id] = (mix[key][id] || 0) + 1};
  let alone = 0, waves = 0;
  Object.assign(G, {intro:0, nextBoss:Infinity, moon:0});
  // The regions are walked 10 times, so rare rolls show up.
  for (let lap=0; lap<10; lap++) for (Object.assign(G, {dist:0, nextSpawn:0, waveLeft:0, enemies:[]}); G.dist<(lap?END:far); G.dist+=.5) {
    const opening = G.intro < 3 && G.dist < 120, p = regionPool(), name = biomeName(), had = G.enemies.length;
    spawnEncounter(.03);
    for (const e of G.enemies.slice(had)) {
      check(!e.boss && !e.p.chapter, "Boss rig in the field " + e.rig);
      const large = e.rig === AREA_SIGNATURE[name] || greaterFoes().includes(e.rig);
      if (p) {
        const home = p.foes.includes(e.rig), weak = !home && !G.swarm && p.fodder.includes(e.rig);
        check(large || home || weak || opening || G.swarm && (had || p.swarm.includes(e.rig)), e.rig + " at " + G.dist);
        check(!weak || had && !e.elite, "Fodder alone or elite at " + G.dist);
        add(p.from + " m " + name, e.rig + (G.swarm ? " swarm" : large ? " large" : weak ? " fodder" : ""));
      } else {
        check(large || e.p.greater || G.swarm || expected(name, G.dist).split(",").includes(e.rig), e.rig + " in " + name);
        if (!lap) add(name, e.rig);
      }
    }
    if (G.waveLeft) continue;
    if (p && G.enemies.length) { waves++; if (G.enemies.length === 1) alone++; }
    G.enemies = [];
  }
  G.enemies = [];
  return {waves, alone, mix};
}

// Large area foes: both trial cadences through the real spawner to 12 km, then the guards around them, then one real blow each.
async function signatures() {
  const {check, step, until} = bot;
  const {length, blend, biomes} = worldRig, combat = RIG.manifest.combat, chosen = SIGNATURE_EVERY;
  const names = biomes.map(b=>b.name), ids = Object.values(AREA_SIGNATURE);
  const isSignature = e => !e.boss && ids.includes(e.rig);
  check(names.every(n=>AREA_SIGNATURE[n]) && ids.length === names.length && names.every((n,i)=>!names.slice(i+1,i+4).some(o=>AREA_SIGNATURE[o] === AREA_SIGNATURE[n])), "Unmapped signature, or one repeated within three areas");
  check(ids.every(id=>combat[id] && !combat[id].chapter && !combat[id].greater &&
    !Object.values(CHAPTER_RIGS).includes(id)), "Chapter or field rig as a signature");
  const fresh = (dist, extra={}) => (S.chapter = chapterState()) && Object.assign(G, {dist, intro:null, enemies:[], shots:[], swarm:null, waveLeft:0, waveDelay:0,
    nextSpawn:dist, nextBoss:nextBossAt(dist), moon:0, moonIn:1e9, signatureBand:undefined, greaterBand:undefined, ...extra});

  // Greater foes take the large foe's place wherever they live, so they stand aside until every area has shown its own.
  const END = REGIONS.at(-1).end, later = [...GREATER_FOES], theirs = later.map(g=>g.foes);
  const aside = on => later.forEach((g,i)=>{ g.foes = on ? [] : theirs[i]; });
  aside(true);
  // Walk the regions and one loop after them, clearing each wave once it is complete, so only spawn rules decide what appears.
  const walk = every => {
    SIGNATURE_EVERY = every;
    fresh(0, {intro:0, nextSpawn:18});
    const at = [], visits = {}, perArea = Object.fromEntries(names.map(n=>[n,0]));
    let bosses = 0, waves = 0;
    for (; G.dist<END+3100; G.dist+=.5) {
      const name = biomeName(), visit = World.area(G.dist-blend/2).start;
      visits[visit] ??= 0;
      const due = G.dist >= G.nextBoss, before = G.enemies.length;
      spawnEncounter(.03);
      if (due && !before) check(G.enemies[0]?.boss, "Boss lost its place at " + G.dist);
      for (const e of G.enemies.filter(isSignature)) {
        check(G.enemies.length === 1 && !G.waveLeft && !G.swarm, "Signature in a crowd at " + G.dist);
        check(e.rig === AREA_SIGNATURE[name], e.rig + " in " + name);
        check(G.intro >= 3, "Signature during the opening");
        at.push(G.dist); visits[visit]++; perArea[name]++;
      }
      if (G.waveLeft) continue;
      if (G.enemies.length) waves++;
      bosses += G.enemies.filter(e=>e.boss).length;
      G.enemies = [];
    }
    check(bosses === Object.keys(REGION_BOSSES).length+Math.floor(3099.5/500), "Bosses " + bosses); // the regions' own, then every 500 m
    const counts = Object.values(visits);
    return {first:at[0], count:at.length, inRegions:at.filter(d=>d<REGIONS.at(-1).end).length, sharePct:+(100*at.length/waves).toFixed(1), longestGap:Math.max(...at.slice(1).map((d,i)=>d-at[i])),
      visits:counts.length, emptyVisits:counts.filter(n=>!n).length, emptyFirstLoop:names.filter((_,i)=>!visits[World.area(World.middle(i)).start]), perArea};
  };
  const trial = {100:walk(100), 150:walk(150)};
  SIGNATURE_EVERY = chosen;
  for (const t of Object.values(trial)) check(t.first >= SIGNATURE_FROM && t.first < length+blend/2, "First stretch missed " + t.first);
  check(Object.values(trial[chosen].perArea).every(n=>n), "Area without its signature");
  check(Object.values(trial).every(t=>t.inRegions >= 118 && t.inRegions <= 126), "Regions show one per 200 m: " + Object.values(trial).map(t=>t.inRegions));
  check(!trial[chosen].emptyFirstLoop.length, "First loop skipped " + trial[chosen].emptyFirstLoop);

  aside(false);
  // Boss first, nothing under a Blood Moon, one per stretch, greater foes in Thornwood and from 13 km, large foes between them and from 19 to 22 km.
  fresh(499.5); G.dist = 500; spawnEncounter(.03);
  check(G.enemies.length === 1 && G.enemies[0].boss, "Boss priority");
  fresh(1610, {moon:30}); check(!spawnSignature(), "Signature under a Blood Moon");
  G.moon = 0; check(spawnSignature() && !spawnSignature(), "Not once per stretch");
  fresh(99.5); check(!spawnSignature(), "Too early");
  for(const at of [3999,7000,12999,19000,21999]){fresh(at); check(!spawnGreater()&&spawnSignature(), "No large foe at "+at)}
  for(const at of [4000,6999,13000,18999,22000,25000]){fresh(at); check(!spawnSignature()&&spawnGreater(), "Large foe crowds the greater foes at "+at)}

  // Every signature arrives off screen, stops on the lane, and connects with a standing hero.
  const fights = {};
  aside(true);
  for (const [i, name] of names.entries()) {
    const id = AREA_SIGNATURE[name];
    fresh(World.area(World.middle(i)).start+blend/2+30, {nextBoss:Infinity});
    if (G.dist < SIGNATURE_FROM) G.dist = SIGNATURE_FROM;
    until(()=>G.hs === "home");
    G.enemies = []; G.nextSpawn = 0; G.waveLeft = 0; G.signatureBand = undefined;
    spawnEncounter(.03);
    const e = G.enemies[0];
    check(G.enemies.length === 1 && e?.rig === id, "Expected " + id + " in " + name);
    const height = (RIG.master.ground[1]-rigPt(id,"bar")[1])*e.size/(RIG.master.ground[1]-rigPt("samurai","bar")[1]);
    check(Math.abs(height-SIGNATURE_HEIGHT)<1e-9 && e.size < bossScale(id,e.p), id + " height " + height);
    check(fieldPoint(e,"core").x > W, id + " popped in");
    G.nextSpawn = Infinity;
    const results = [];
    let seen = 0;
    for (let n=0; n<30*30 && results.length<4; n++) {
      G.hp = stats.maxHp = 1e6; // contact is the question here, and from 4 km one blow would kill a new hero
      step();
      if (e.result && e.attack*10+e.result.beat !== seen && e.result.outcome !== "launched") { seen = e.attack*10+e.result.beat; results.push(e.result.outcome); }
    }
    check(results.length === 4 && !results.includes("miss"), id + " blows " + results);
    check(e.x > HX+20 && e.x-HX <= Math.max(heroReach(e),meleeRange(e))+2, id + " stopped at " + e.x);
    fights[id] = {hp:e.maxHp, dmg:e.dmg, results:results.join()};
  }
  aside(false);
  G.enemies = []; G.shots = [];
  fresh(1110, {nextBoss:Infinity}); G.nextSpawn = 0; spawnEncounter(.03); G.nextSpawn = Infinity;
  until(()=>G.enemies[0].atk > 0);
  return {chosen, trial, fights};
}

function statTree() {
  const {check, zero} = bot, press = (id, d) => $(`#stats [data-s=${id}][data-d="${d}"]`).click();
  S.lvl = 1; S.xp = 0; S.stats = zero(); S.order = [];
  renderStats();
  check(free() === 3, "New hero should hold 3 points");
  const dmg0 = calc().dmg;
  for (let i=0; i<4; i++) press("str", 1);
  check(S.stats.str === 3 && free() === 0, "Spent more points than earned " + JSON.stringify(S.stats) + free());
  check($("#stats [data-s=str][data-d='1']").disabled, "Plus still enabled with no points");
  check(calc().dmg > dmg0, "Strength added no damage");
  S.lvl = 30;
  Object.assign(S.stats, {str:4, luck:4});
  renderStats();
  check(S.order.includes("crit") && unlocked(STAT.crit), "Critical did not unlock");
  press("crit", 1);
  check(S.stats.crit === 1, "Could not buy an unlocked stat");
  press("luck", -1);
  check(S.stats.crit === 0 && !S.order.includes("crit"), "Relock kept points in Critical");
  press("luck", 1);
  check(S.order.includes("crit"), "Critical did not unlock again");
  press("str", 1); // reach a capped stat through the multiplier button
  $("#mult").click(); $("#mult").click();
  check(mult === "max", "Multiplier did not reach MAX");
  press("vit", 1);
  check(S.stats.vit === Math.min(STAT.vit.cap, earned()-spent()+S.stats.vit), "MAX bought the wrong amount");
  $("#mult").click();
  const before = JSON.stringify(S.stats);
  $("#respec").click();
  check(spent() === 0, "Respec kept points");
  $("#respec").click();
  check(JSON.stringify(S.stats) === before, "Undo did not restore stats");
  S.stats = zero(); renderStats();
  return {earned:earned()};
}

// Locked rows run nearest first; a re-render keeps the scroll and the pressed button in place.
function moveOrder() {
  const {check, zero} = bot, pg = $("#stats");
  const locked = () => [...pg.querySelectorAll(".row.lk")];
  const costs = () => locked().map(r => +r.querySelector("small b").textContent.split(" ")[0]);
  const sorted = why => check(costs().every((c, i, a) => !i || c >= a[i-1]), why + " order " + costs());
  S.lvl = 80; S.xp = 0; S.stats = zero(); S.order = []; S.chapter.cleared = 0;
  renderStats();
  sorted("Fresh");
  // Tempest needs Whirlwind 4 and Barrage 4: their shared Rhythm and Luck requirements count once.
  const want = {luck:10, str:8, crit:4, fury:3, rhythm:6, finisher:4, vit:4, tempo:4, whirlwind:4, barrage:4};
  check(unlockCost(STAT.tempest) === Object.values(want).reduce((a, b) => a + b), "Shared prerequisites: " + unlockCost(STAT.tempest));
  // Locked rows hide their names, so identify them by the requirement line. Flurry is nearest at 4 points; five rows then tie at 8 and keep table order.
  const line = r => r.querySelector("small").textContent.replace(/ · \d+ pts?$/, "");
  const tie = [STAT.crit, STAT.guard, STAT.plunder, STAT.stride, STAT.blackhole].map(s => Object.entries(s.req).map(([k, n]) => `${STAT[k].name} 0/${n}`).join(" · "));
  check(costs()[0] === 4 && locked()[0].classList.contains("sp"), "Flurry not nearest " + costs());
  check(locked().slice(1, 6).map(line).join() === tie.join() && locked()[5].classList.contains("sp"), "Unstable ties " + locked().slice(1, 6).map(line));
  check(!pg.textContent.includes("Sunder 0/3"), "Future milestone shown");
  Object.assign(S.stats, {str:10, luck:4, crit:4, execute:4, sunder:3}); renderStats();
  sorted("Spent");
  const shown = () => locked().some(r => r.querySelector("small").textContent.startsWith("Sunder "));
  check(!shown(), "Milestone leaked before victory");
  S.chapter.cleared = 1; renderStats();
  check(S.order.includes("quarryblow"), "Victory did not reveal the milestone move");
  S.stats = zero(); renderStats(); // load/respec path
  sorted("Reset");
  check(shown() && unlockCost(STAT.quarryblow) === 3 + 10 + 4 + 4 + 4, "Nested milestone cost " + unlockCost(STAT.quarryblow));
  Object.assign(S.stats, {str:4, luck:3}); renderStats();
  pg.scrollTop = 120;
  const plus = () => pg.querySelector("[data-s=luck][data-d='1']"), y = () => plus().getBoundingClientRect().top, was = y();
  plus().click();
  check(S.order.includes("crit"), "Critical did not unlock");
  check(Math.abs(y() - was) < 1, "Button moved " + (y() - was));
  const at = pg.scrollTop;
  renderStats();
  check(pg.scrollTop === at && at > 0, "Re-render moved the scroll");
  $("#respec").click();
  sorted("Respec");
  return {locked:locked().length, scroll:at};
}

// BUG-28: foes pay plain XP at a long weapon's pace, more after a longer walk, and never less.
function roadPay() {
  const {check} = bot, foe = {boss:false}, near = (a,b)=>Math.abs(a-b)<.01;
  const pace = (from, gap, n=200) => {let pay;G.dist=G.roadFrom=from;G.road=undefined;for(let i=0;i<n;i++){G.dist+=gap;pay=roadXp(foe)}return pay};
  const at = OPENING.end+500, R = ROAD_PER_FOE, got = {plain:pace(at,R),dense:pace(at,R/2),double:pace(at,2*R),huge:pace(at,20*R,50)};
  check(near(got.plain,1)&&near(got.dense,1)&&near(got.double,2)&&got.huge===ROAD_XP_MAX, "Pay "+JSON.stringify(got));
  pace(at,2*R);
  G.dist -= 250; // a death
  check(near(roadXp(foe),2), "A death changed the pay");
  G.dist += 2*R;
  check(roadXp({boss:true})===1&&near(roadXp(foe),(2*R+(0-2*R)/ROAD_FOES)/R), "A boss is paid for the road, or leaves its walk to the next foe");
  check(pace(0,2*R,20)===1&&pace(CHAPTER_ROAD+100,2*R,20)===1, "Paid outside the regions");
  return got;
}

function levelup() {
  const {check} = bot;
  const need = xpNeed(1), pts = free();
  addXp(need - 1);
  check(S.lvl === 1 && S.xp === need - 1, "Levelled early");
  G.hp = 1;
  addXp(1);
  check(S.lvl === 2 && S.xp === 0, "Level 2 not reached");
  check(free() === pts + 1 && G.hp === stats.maxHp, "Level up gave no point or heal");
  addXp(5000);
  check(S.lvl > 3 && S.xp < xpNeed(S.lvl), "Large XP did not chain levels " + S.lvl);
  return {lvl:S.lvl};
}

async function boundaries() {
  const {check} = bot;
  G.nextSpawn = Infinity;
  const travel = {};
  // Deliberately hold calculated stats constant to isolate the motion profile.
  const foe = makeEnemy(false,"burrhog");
  const reach = heroReach(foe);
  for (const armour of [null,"aether_seraph","ivory_ascendant","obsidian_revenant"]) {
    if (armour) await rigLoad(armour);
    S.look.armour = armour;
    Object.assign(G,{dist:0,hs:"home",hx:HX,lift:0,inv:0,dodgeT:-9,lastTap:-9,stamina:120});
    for (let i=0;i<15;i++) update(1/30);
    const start = G.dist;
    for (let i=0;i<30;i++) update(1/30);
    const speed = (G.dist-start)*6;
    travel[armour||"ground"] = Math.round(speed);
    check(Math.abs(speed-(armour?143:110))<.001,"Travel "+armour+" "+speed+" "+G.lift+" "+G.hs);
    check(heroReach(foe)===reach && G.inv<=0,"Flight changed reach or vulnerability");
    attackTap();
    check(G.stamina===100 && G.chainT===.7 && Math.abs(moveCd("shockwave")-6.6)<1e-6,"Attack profile");
    dodgeTap();
    check(G.inv===.4 && G.dodgeT===.4,"Dodge profile");
  }
  Object.assign(G,{dist:22999,nextBoss:23000});
  spawnEncounter(0);
  check(!G.enemies.length,"Early boss");
  for (const [distance,id] of [[23000,"prism_scorpion"],[24000,"hollow_gaze"]]) {
    G.dist = distance;
    spawnEncounter(0);
    spawnEncounter(0);
    check(G.enemies.length===1 && G.enemies[0].rig===id && G.nextBoss===distance+1000,"Boss at "+distance);
    G.enemies.length=0;
  }
  return {travel,reach,nextBoss:G.nextBoss};
}

function death() {
  const {check, zero} = bot;
  G.nextSpawn = 400; G.nextBoss = 1000;
  G.dist = 650; G.dead = 0;
  S.stats = zero(); S.lvl = 1; renderStats();
  die();
  check(G.dead > 0 && G.dist === 450 && G.nextBoss === 500, "Death penalty wrong " + G.dist + "/" + G.nextBoss);
  check(G.enemies.length === 0 && free() === 0, "Unspent points were not auto-spent " + free() + JSON.stringify(S.stats));
  check(S.stats.str + S.stats.vit + S.stats.luck === 3, "Auto-spend missed Str/Vit/Luck");
  check(!S.graves.length && !S.graveId, "Starter kit left a grave");
  const box = $("#toast").getBoundingClientRect();
  check(box.left >= 0 && box.right <= innerWidth, "Death toast clipped: " + box.width);
  G.dist = 20; G.dead = 0;
  die();
  check(G.dist === 0, "Distance went below zero");
  return {fails:G.fails};
}

// GAME-11: HP regen heals on the walk and, at a tenth of that, in a fight. Mire and healing gear change both.
function regen() {
  const {check, step} = bot, armour = S.look.armour, look = renderLook, out = {};
  renderLook = () => {}; // a new distance record redraws GEAR, which would undo the fixed stats below
  const healed = (fight, mod, wear = armour) => {
    S.look.armour = wear; stats = calc(); Object.assign(stats, {maxHp:1e5, regen:.02, leech:0});
    Object.assign(G, {dist:100, nextSpawn:Infinity, nextBoss:Infinity, enemies:[], shots:[], dead:0, hs:"home", hx:HX, regen:0, hp:1e4, inv:fight ? 60 : 0, webT:0, moon:0}); // no blow may land in the count
    if (fight) { const e = makeEnemy(false, "ghoul"); Object.assign(e, {x:HX + 20, cd:1e9, hp:1e9}); G.enemies = [e]; }
    const area = biomeMod; biomeMod = () => mod && {key:mod, text:""};
    let walked = 0;
    for (let i = 0; i < 180; i++) { step(1); walked += G.walk; }
    biomeMod = area;
    check(fight ? !walked : walked === 180, (fight ? "Walked in the fight " : "Stopped on the walk ") + walked);
    return G.hp - 1e4;
  };
  const near = (a, b, why) => check(Math.abs(a - b) < 1, why + ": " + a + " against " + b);
  out.walk = healed(false, null); out.fight = healed(true, null);
  check(out.fight > 0, "No regen in a fight");
  near(out.fight, out.walk * FIGHT_REGEN, "Fight rate");
  for (const [name, fight] of [["walk", false], ["fight", true]]) {
    near(healed(fight, "mire"), out[name] * .5, "Mire, " + name);
    near(healed(fight, null, "mosswing"), out[name] * 1.25, "Mosswing, " + name);
  }
  renderLook = look; S.look.armour = armour; stats = calc();
  // Never above full health, and nothing while the hero is down.
  G.hp = stats.maxHp; step(60); check(G.hp === stats.maxHp, "Healed past full");
  die(); const down = G.hp; step(30); check(G.dead > 0 && G.hp === down, "Healed while dead");
  return out;
}

// BUG-04: the grave marker draws in normal play whenever a grave is waiting.
function graveMarker() {
  const {check, step, until} = bot;
  let drawn = [];
  const fill = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function(text, ...rest) {
    if (String(text).startsWith("🪦 GRAVE")) drawn.push(text);
    return fill.call(this, text, ...rest);
  };
  const shown = () => { drawn = []; (bot.draw || render)(); return drawn.join(); }; // the runner throttles render
  G.nextSpawn = G.nextBoss = Infinity;
  until(() => G.hs === "home");
  G.dist = 600;
  S.graves = [{id:1,dist:900,gear:[]},{id:2,dist:700,gear:[]}]; S.graveId = 2;
  check(shown() === "🪦 GRAVE 100 m ×2 ▶", "Stacked marker: " + drawn);
  // The tombstones stand on the road at their own distance, six pixels per metre ahead of the hero.
  const draw = World.draw;
  let stones;
  World.draw = (...a) => { stones = a[6].graves; draw(...a); };
  G.dist = 690; G.pullback = G.pan = 0; shown();
  check(stones.length === 2 && Math.abs(stones[1] - (HX+VIEW_MARGIN+60)) < .01 && Math.abs(stones[0] - stones[1] - 1200) < .01, "Tombstones at " + stones);
  G.dist = 700; step();
  check(shown() === "🪦 GRAVE " + Math.ceil(900-G.dist) + " m ▶", "Marker after the near grave: " + drawn);
  G.dist = 900; step();
  check(!S.graves.length && shown() === "" && !stones.length, "Marker or tombstone left after recovery");
  World.draw = draw;
  // Leave a fight on screen for the screenshot.
  G.toastT = 0; $("#toast").style.opacity = 0;
  S.graves = [{id:3,dist:2150,gear:[]},{id:4,dist:2400,gear:[]}];
  G.dist = 1900; G.enemies.push(makeEnemy(false, "hollow_strider"));
  until(() => G.enemies[0].atk);
  const marker = shown();
  check(marker === "🪦 GRAVE " + Math.ceil(2150-G.dist) + " m ×2 ▶", "Marker in a fight: " + marker);
  return {marker};
}

function gear() {
  const {check} = bot;
  const slots = RIG.manifest.slots;
  const piece = ["weapon","helmet","armour","shield"].map(s=>[s,slots[s].find(id=>locked(s,id))]).find(p=>p[1]);
  check(piece, "No locked gear in the manifest");
  const [slot, id] = piece;
  S.look = {...RIG_DEFAULT, [slot]:id};
  check(lookSanitize(S.look)[slot] !== id, "Locked " + id + " was wearable");
  check(lookSanitize({body:"nobody", weapon:42}).body === RIG_DEFAULT.body, "Unknown body not replaced");
  check(lookSanitize(null).head === lookSanitize(null).body, "Head did not follow body");
  awardGear(slot, id);
  check(S.own[slot+"|"+id] && S.fresh[slot+"|"+id] && !locked(slot,id), "Award did not unlock");
  check(lookSanitize(S.look)[slot] === id, "Owned gear not wearable");
  const rare = Object.keys(RARES).find(r=>Object.values(slots).some(a=>a.includes(r)));
  check(rare, "No rare piece in the manifest");
  S.best = 5000; S.own = {};
  dropGear(true); lootFlush(); // drops lie on the ground until picked up; flush awards them
  const got = Object.keys(S.own).map(k=>k.split("|")[1]);
  check(got.length === 1 && Object.hasOwn(RARES, got[0]), "Boss drop was not a rare " + got);
  S.own = {}; dropGear(false); lootFlush();
  const common = Object.keys(S.own).map(k=>k.split("|")[1]);
  check(common.length === 1 && !Object.hasOwn(RARES, common[0]), "Normal drop was a rare " + common);
  const st = gearStats(slot, id);
  check(st && Object.keys(st.fx).length >= 1, "Gear has no stats");
  GATE=GEAR_RANK=null;gate(...Object.keys(CHAPTER_GEAR)[0].split("|"));check(GEAR_RANK,"A save wearing a chapter piece cannot load");
  // REG-21: every region up to the chapter opens ordinary gear in each area, and a boss piece by the mini-boss before its gate boss.
  const ends=REGIONS.map(r=>r.end);
  const gates=LOOK_OPT.flatMap(s=>slots[s].filter(g=>!gearFree(s,g)&&!chapterPiece(s,g)).map(g=>[gate(s,g),Object.hasOwn(RARES,g)]));
  ends.forEach((end,i)=>{
    const from=ends[i-1]||0;
    for(let at=from;at<end;at+=1000)check(gates.some(([g,rare])=>!rare&&g>=at&&g<at+1000),"No new gear from "+at+" m");
    check(gates.some(([g,rare])=>rare&&g>=from&&g<=end-1000),"No new boss gear before the gate at "+end+" m");
  });
  return {piece:id, boss:got[0], common:common[0]};
}

async function armourMotion(){
  const {check}=bot;
  const wings=["aether_seraph","ivory_ascendant","obsidian_revenant"];
  await Promise.all([...wings,"iona","dawn_buckler","caldera_regent"].map(rigLoad));
  check(!lookSanitize({...S.look,armour:wings[0]}).armour,"Preview granted flight");
  for(const id of [...wings,"caldera_regent"])S.own["armour|"+id]=1;
  S.own["helmet|ivory_ascendant"]=S.own["shield|dawn_buckler"]=1;
  S.look=lookSanitize({...S.look,body:"iona",shield:"dawn_buckler",helmet:"ivory_ascendant"});
  const hasHead=()=>rigLayers(S.look,{clip:"idle",t:0}).some(([img])=>img===RIG.imgs["iona/head"]);
  check(!hasHead(),"Sealed helmet exposed head");
  Object.assign(G,{hs:"home",hx:HX,nextSpawn:Infinity});
  const tick=n=>{for(let i=0;i<n;i++)update(1/30)};
  tick(12);
  check(!G.lift,"Helmet granted flight");
  for(const armour of wings){
    S.look.armour=armour;
    tick(12);
    check(G.lift===1&&!G.hurt&&G.inv<=0,"Mixed kit flight");
    render();
  }
  S.look.helmet=null;
  check(hasHead()&&G.lift===1,"Removing helmet changed flight or hid head");
  G.stamina=0;
  attackTap();
  check(G.hs==="home"&&!aerialDive(),"Rejected tap animated");
  G.stamina=STAMINA_MAX;
  attackTap();tick(4);
  check(aerialDive()>.9&&heroLift()<34,"Missing strike dive");
  dodgeTap();tick(6);
  check(dodgeArc()>.99&&heroLift()>52&&G.inv>0,"Missing fan");
  render();
  reducedEffects=true;
  check(heroLift()===46,"Reduced motion still bobs");
  S.look.armour="caldera_regent";tick(8);
  check(!G.lift&&G.inv<=0,"Landing or vulnerability");
  const e=makeEnemy(false,"burrhog");
  const cracks=()=>G.fx.filter(f=>f.k==="fracture").length;
  heroHit(e,2);
  check(!cracks(),"Reduced fracture");
  reducedEffects=false;
  heroHit(e,0);
  check(!cracks(),"Ordinary strike fractured ground");
  heroHit(e,2);
  check(cracks()===1,"Missing grounded finisher");
  tick(15);
  check(!cracks(),"Persistent fracture");
  return {wings,body:S.look.body,shield:S.look.shield};
}

async function colossal() {
  const {check,step}=bot;
  await rigLoad("aether_seraph");
  const phases=[{point:"low",pattern:"knight"},{at:.75,point:"hit",pattern:"eye"},
    {at:.5,point:"low",pattern:"dragon"},{at:.2,point:"hit",pattern:"angel"}];
  const views=[];
  for(const reduced of [false,true]){
    reducedEffects=reduced;
    S.look.armour=reduced?"aether_seraph":null;
    Object.assign(G,{hs:"home",hx:HX,dead:0,hp:stats.maxHp,dist:16000,nextBoss:16500,nextSpawn:Infinity});
    const e=makeEnemy(true,"ogre_brute");
    e.size=7;
    G.enemies=[e];
    startColossal(e,phases);bossIntro(e);
    update(.03);render();
    check(!e.atk&&G.pullback===0,"Unsafe intro");
    for(let i=0;i<70;i++)update(1/30);
    check(e.ritual&&e.atk&&G.dist===16000,"Missing cue or moving stage");
    render();
    e.hp=e.maxHp*.3;
    update(.03);
    check(e.phase===3&&!e.atk&&!e.signature&&G.enemies.length===1,"Obsolete phase");
    update(.03);
    check(e.phase===3&&e.cd<.9,"Repeated threshold");
    beginAttack(e);beginAttack(e);
    check(e.breakable,"Missing interrupt");
    heroHit(e,2);
    check(!e.atk&&e.staggers===1,"Finisher did not interrupt");
    e.hp=e.maxHp*.15;update(.03);
    check(e.phase===4&&e.contact===rigPt(e.rig,"hit"),"Last socket");
    beginAttack(e);
    G.shots.push({});e.hp=-100;killEnemy(e);
    check(!e.atk&&!G.shots.length&&G.reveal===e,"Unsafe reveal");
    paused=true;step(3);paused=false;
    check(e.revealTime===0,"Pause advanced reveal");
    const hp=G.hp;
    speed=3;step(10);render();
    check(G.pullback>1&&G.dist===16000&&G.hp===hp&&G.loot.every(l=>!l.t),"Reveal timing");
    views.push(G.pullback);
    speed=1;
    for(let i=0;i<60&&G.reveal;i++)update(1/30);
    check(!G.reveal&&!G.enemies.length&&!G.pullback&&!G.pan,"Camera cleanup");
    lootFlush();
  }
  return {views};
}

// Blows must touch a hovering hero who holds a giant sword, and land exactly when they would on the ground.
async function flyingHits() {
  const {check} = bot, ids = Object.values(RIG.manifest.enemies).flat().filter(id=>!RIG.manifest.combat[id].chapter);
  const armour = "abyssal", swords = ["gatebreaker","glacier_tomb","noonfall"];
  for (const id of [armour,...swords]) await rigLoad(id);
  const blow = (id,air) => {
    RIG.chars[armour].flight = air;
    Object.assign(G,{t:0,dist:100,nextSpawn:Infinity,nextBoss:Infinity,hp:stats.maxHp=1e9,stamina:120,inv:0,hs:"home",hx:HX,lift:+air,dodgeT:-9,dodged:false,shots:[],hurt:0,stop:0,slowT:0,lastTap:-9,dead:0});
    const e = makeEnemy(RIG.manifest.enemies.big.includes(id),id);
    e.hp = e.maxHp = 1e9; e.x = HX+900; e.seed = 1; G.enemies = [e]; // a giant sword holds the largest foes just over 600 away
    let steps = 0;
    do update(1/60); while (e.moving && ++steps < 3600);
    check(!e.moving && e.x < HX+900,"Never walked up to fight "+[S.look.weapon,id,air,e.x-HX]);
    e.cd = 0; G.t = 5; e.result = null;
    for (let i=0;i<900 && (!e.result || e.result.outcome === "launched");i++) update(1/60);
    return {...e.result,reach:e.x-e.result?.x,scale:foeScale(e),greater:!!e.p.greater,lift:heroLift(),lands:()=>{for(let i=0;i<240;i++){e.cd=9;update(1/60)}return !e.leap}};
  };
  let touched = 0;
  for (const sword of swords) {
    S.look.armour = armour; S.look.weapon = sword;
    for (const id of ids) {
      const low = blow(id,false), high = blow(id,true);
      check(low.outcome === "hit" && high.outcome === "hit","A giant sword kept the blow away "+[sword,id,low.outcome,high.outcome]);
      if (high.x == null || G.enemies[0].style === "arrow" || G.enemies[0].style === "spell" || G.enemies[0].style === "slam") continue;
      touched++;
      check(GY-high.y >= high.lift-12,"Passed under the hero "+[sword,id,GY-high.y,high.lift]);
      // Measured from where the foe stopped. Its head turns up to a hovering hero, which may shift the contact by under one rig pixel.
      check(Math.abs(low.time-high.time) < .001 && Math.abs(low.reach-high.reach) < high.scale,"Leap moved the blow "+[sword,id,low.time-high.time,low.reach-high.reach]);
      check(high.lands(),"Never landed "+id);
    }
  }
  RIG.chars[armour].flight = true;
  return {foes:ids.length,touched};
}

async function contacts() {
  const {check}=bot;
  await rigLoad("thorn_lance");
  const e=makeEnemy(true,"ogre_brute");
  G.enemies=[e];
  G.hs="home"; G.hx=HX;
  e.x=HX+heroReach(e);
  const near=(x,y)=>Math.abs(x-y)<1e-6;
  const plane=e.x-foeFront(e);
  check(exposePart(e,"low") && !exposePart(e,"body") && !exposePart(e,"missing"),"Socket validation");
  for(const weapon of ["samurai","thorn_lance"]){
    const stance=e.x-heroReach(e,weapon);
    for(const socket of ["hit","low"]){
      check(exposePart(e,socket),"Missing contact");
      check(near(e.x-heroReach(e,weapon),stance)&&near(partImpact(e).x,plane)&&e.x>HX,"Reach discontinuity");
    }
  }
  stats.crit=0;
  e.hp=e.maxHp=1000; e.plate=100;
  heroHit(e,0);
  check(e.hp===1000-Math.max(1,Math.round((100-e.plate)*PLATE_TAKEN))&&e.plate<100,"Plate applied twice");
  const hp=e.hp,plate=e.plate;
  exposePart(e,"hit");
  check(e.hp===hp&&e.plate===plate,"Handoff changed health");
  e.plate=1;
  fireMove("shockwave",1);
  await new Promise(resolve=>setTimeout(resolve,40));
  check(e.hp<hp&&e.plate===0,"Area hit failed to break plate");
  // Make each ranged hit exactly one damage, including across a handoff.
  stats.dmg=2;
  const before=e.hp;
  fireMove("barrage",1);
  await new Promise(resolve=>setTimeout(resolve,125));
  check(e.hp<before&&e.hp>before-5,"Barrage did not straddle handoff");
  exposePart(e,"low");
  await new Promise(resolve=>setTimeout(resolve,400));
  check(e.hp===before-5&&G.enemies.length===1,"Duplicated or lost barrage hit");
  check(G.floats.some(f=>near(f.x0,partImpact(e).x)),"Missed exposed part");
  return {plane,hits:before-e.hp};
}

function schedule() {
  const {check, until} = bot;
  const sequence=[];
  for(let cycle=0;cycle<2;cycle++){
    const keys=Array.from({length:CHAPTER_SLOTS},(_,slot)=>chapterEncounter({cycle,slot}));
    check(keys.filter(k=>k.startsWith("W")).join()==="W1,W2,W3,W4,W5,W9","World order");
    check(keys.filter(k=>k==="legacy").length===6,"Legacy count");
    sequence.push(...keys);
  }
  sequence.filter(k=>k.startsWith("L")).forEach((k,i)=>check(k==="L"+(i%10+1),"Lesser wrap"));
  Object.assign(G,{dist:25500,nextBoss:25500,moonIn:0});
  for(const key of Object.keys(CHAPTER_RIGS))delete CHAPTER_RIGS[key];
  check(!chapterBoss(25500)&&enemyRig(true)==="prism_scorpion","Unreleased slot changed rotation");
  // Private browser fixture only. No player-facing selector.
  for(const [key,source] of Object.entries({L1:"eclipse_devourer",W1:"tempest_hydra"})){
    const id="test_"+key;
    CHAPTER_RIGS[key]=id;
    RIG.chars[id]=RIG.chars[source];
    RIG.loading[id]=RIG.loading[source];
    RIG.manifest.points[id]=RIG.manifest.points[source];
    RIG.manifest.combat[id]=RIG.manifest.combat[source];
    RIG.manifest.enemies.big.push(id);
  }
  moonUpdate(.1);
  check(!G.moon,"Moon began at crossing");
  // BUG-30: the moon sets for a chapter boss, so a walking hero meets it at its crossing.
  const chapter=JSON.stringify(S.chapter);
  Object.assign(G,{dist:25490,nextSpawn:1e9,moon:60}); until(()=>G.enemies.length);
  check(G.enemies[0].rig==="test_L1"&&G.dist<25505&&!G.moon&&G.moonIn>0,"Moon delayed the boss to "+G.dist);
  const calm=G.enemies[0].maxHp; G.enemies.length=0;
  check(makeEnemy(true,"test_L1").maxHp===calm,"Moon boss stats");
  S.chapter=JSON.parse(chapter);
  Object.assign(G,{dist:25500,nextBoss:25500}); G.shots.push({}); spawnEncounter(0);
  check(!G.enemies.length,"Shot overlapped");
  G.shots.length=0;
  spawnEncounter(0); spawnEncounter(0);
  check(G.enemies.length===1&&G.enemies[0].rig==="test_L1","First slot");
  S=load();
  check(nextBossAt(S.dist)===25500,"Reload skipped boss");
  die();
  check(G.nextBoss===25500,"Death skipped boss");
  G.dist=25500; G.dead=0;
  spawnEncounter(0);
  const boss=G.enemies[0];
  killEnemy(boss); killEnemy(boss);
  check(load().chapter.cleared===1 && S.beast[boss.rig]===1,"Duplicate win or unsaved slot");
  check(nextBossAt(25490)===26000,"Reused a completed crossing");
  G.enemies.length=0;
  G.dist=27100;
  spawnEncounter(0);
  check(G.enemies.length===1 && G.enemies[0].rig==="prism_scorpion" && G.nextBoss===27500,"Legacy cursor or backlog");
  return {sequence:sequence.join(" ")};
}

function chapterSave() {
  const {check} = bot;
  for(const chapter of [undefined,null,{pending:-500,cleared:1.5},{pending:"15000",cleared:-2}]){
    localStorage.setItem(KEY,JSON.stringify({stats:{},dist:31000,chapter}));
    S=load();
    check(!S.chapter.pending && !S.chapter.cleared && S.dist===31000,"Veteran migration");
  }
  G.dist=31000;
  check(!beginChapterSlot(14500) && !beginChapterSlot(25000) && !beginChapterSlot(31500),"Invalid crossing accepted");
  G.dist=31500;
  check(beginChapterSlot(31500) && !beginChapterSlot(31500),"Duplicate crossing");
  S=load();
  check(S.chapter.pending===31500 && chapterProgress().slot===0,"Pending lost on reload");
  G.nextBoss=nextBossAt(G.dist);
  die();
  check(G.nextBoss===31500 && S.chapter.pending===31500,"Death skipped slot");
  check(G.dist===31300 && load().dist===31300,"Retry distance");
  G.dead=0;
  G.dist=31500;
  check(!finishChapterSlot(32000) && finishChapterSlot(31500) && !finishChapterSlot(31500),"Victory credit");
  save(); S=load();
  check(!S.chapter.pending && chapterProgress().slot===1,"Victory lost");
  S.chapter.cleared=23;
  for(const at of [37000,37500]){G.dist=at;check(beginChapterSlot(at) && finishChapterSlot(at),"Finale "+at)}
  save(); S=load();
  check(S.chapter.cleared===24&&S.chapter.endless===1&&chapterProgress().cycle===1&&chapterProgress().slot===1,"The finale does not lead to the endless road");
  // A save from when the chapter began at 14.5 km, its fourth boss still standing: that fight, then the chapter's own road.
  localStorage.setItem(KEY,JSON.stringify({stats:{},dist:16010,best:16010,own:{"armour|titan":1},look:{armour:"titan"},chapter:{cleared:3,marks:9,last:15500,pending:16000}}));
  S=load();
  Object.assign(G,{dist:16010,nextBoss:nextBossAt(16010),enemies:[],shots:[],moon:0,dead:0});
  spawnEncounter(0);
  const old=G.enemies[0];
  check(G.nextBoss===16500&&old.rig==="the_colossus"&&old.chapterKey==="W1"&&old.chapterAt===16000&&old.maxHp!==regionStats(old.rig,old.p,27000,"boss")[0],"Old pending boss");
  killEnemy(old);G.reveal=null;lootFlush();S=load();
  check(S.chapter.cleared===4&&!S.chapter.pending&&S.chapter.last===16000&&S.chapter.marks===12&&S.look.armour==="titan"&&milestoneMet(STAT.giantpalm),"Old chapter win");
  check(nextBossAt(15990)===16500&&!chapterBoss(16500)&&!chapterBoss(25000)&&chapterBoss(25500)==="frost_wyrm","The chapter goes on at 25.5 km");
  check(chapterPrice("armour","feathercoil")&&["ancient_titan","runic_ascendant"].every(id=>S.own["armour|"+id]||chapterPrice("armour",id)),"Offers lost");
  localStorage.removeItem(KEY);
  resetting=true; save();
  check(!load().chapter.cleared && !localStorage.getItem(KEY),"Reset rewrote progress");
  return {ok:true};
}

function saves() {
  const {check} = bot;
  S.lvl = 7; S.stats = {str:3};
  save();
  const stored = JSON.parse(localStorage.getItem(KEY));
  check(stored.lvl === 7 && stored.stats.str === 3, "Save did not round trip");
  localStorage.setItem(KEY, JSON.stringify({lvl:4, stats:{}, look:{weapon:"samurai"}}));
  const old = load();
  check(old.lvl === 4 && old.own["weapon|samurai"] && old.fresh && typeof old.fresh === "object", "Old save not migrated");
  localStorage.setItem(KEY, "{broken");
  check(load().lvl === 1, "Corrupt save did not fall back to a new hero");
  localStorage.setItem(KEY, JSON.stringify({lvl:9, stats:{}, look:"x"}));
  check(load().look.weapon === RIG_DEFAULT.weapon, "Bad look not replaced");
  localStorage.removeItem(KEY);
  return {ok:true};
}

// Unlimited endgame (END-02): filling the last stat lifts every cap for good, and no reduction ever reaches 100%.
async function uncapped(page,base){
  await page.evaluate(async()=>{
    const {check}=bot,tap=(id,d)=>$(`#stats [data-s=${id}][data-d="${d}"]`),press=(id,d)=>{$("#stats").dispatchEvent(new PointerEvent("pointerdown"));tap(id,d).click()};
    const full=STATS.reduce((n,s)=>n+s.cap,0);
    S.lvl=full+398;S.chapter.cleared=CHAPTER_SLOTS; // 400 points over
    for(const s of STATS)S.stats[s.id]=s.cap;
    S.stats.apex--;renderStats();
    check(!S.uncapped&&tap("str",1).disabled&&stats.moveCooldown===1.5&&stats.crit===.75,"Caps gone too early");
    const before={...stats};
    press("apex",1);
    check(S.uncapped&&!tap("str",1).disabled&&free()===400,"Filling the last stat did not lift the caps, "+free()+" points left");
    for(const k of ["dmg","maxHp","crit","guard","bossGuard","fill","walk"])check(stats[k]>=before[k],k+" fell to "+stats[k]);
    // Every stat still gives something past its cap, and the next point again.
    const worth=()=>JSON.stringify({...calc(),moves:{}});
    for(const s of STATS)for(let i=0;i<2;i++){
      const was=worth(),had=S.stats[s.id];press(s.id,1);
      check(S.stats[s.id]===had+1,s.id+" stopped at "+had);
      check(s.kind==="move"?stats.moves[s.id]===had+1:worth()!==was,s.id+" "+S.stats[s.id]+" gives nothing");
    }
    save();
  });
  await page.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForFunction(()=>window.__G&&RIG.ready,null,{timeout:90000,polling:100});
  return page.evaluate(()=>{
    const {check}=bot,out={};
    check(S.uncapped&&STATS.every(s=>S.stats[s.id]===s.cap+2),"A reload lost points over the cap");
    // The reductions climb with every level and stay short of 100%, however many points go in.
    for(const n of [0,10,100,1000,1e5]){
      for(const s of STATS)S.stats[s.id]=s.cap+n;
      stats=calc();
      const now={guard:stats.guard,bossGuard:stats.bossGuard,cooldown:1-stats.moveCooldown/3,fill:stats.fill,crit:stats.crit};
      for(const [k,v] of Object.entries(now))check(v<1&&v>(out[k]?.at(-1)??0),k+" "+v+" after "+out[k]);
      for(const [k,v] of Object.entries(now))(out[k]??=[]).push(+v.toFixed(5));
      check(Object.values(stats).every(v=>typeof v==="object"||Number.isFinite(v))&&moveCd("storm")>0,"Broken stats at +"+n);
      check(!/100% (damage taken|special cooldown|crit chance)/.test(STATS.filter(s=>s.fx).map(s=>fxText(s,S.stats[s.id])).join()),"A row reads 100%");
    }
    // A respec keeps the unlock, so a stat can pass its cap while others are empty.
    for(const s of STATS)S.stats[s.id]=0;
    S.stats.str=30;renderStats();
    check(S.uncapped&&S.stats.str===30&&!$('#stats [data-s=str][data-d="1"]').disabled,"A respec brought the caps back");
    // A full hero's blow on a World boss is bent (BUG-44): it never ends the fight at once, yet more damage always does more.
    const blow=(rig,most,at=39000)=>{G.dist=at;const e=makeEnemy(true,rig),was=e.hp;e.plate=e.armor=0;stats.dmg=e.maxHp*most;stats.crit=0;G.enemies=[e];heroHit(e,2);return (was-e.hp)/e.maxHp};
    out.blows=[.0001,.5,5].map(m=>blow("world_serpent",m));
    check(out.blows[0]<WORLD_HIDE[0]&&out.blows[1]>WORLD_HIDE[0]&&out.blows[2]>out.blows[1]&&out.blows[2]<.5,"World boss blows "+out.blows);
    check(blow("iron_boar",5)>1&&blow("world_serpent",5,29000)>1,"A boss before the endless road, or no World boss, was spared");
    return out;
  });
}

// Loads each save in old-saves.json through a real page load and save, and fails if any progress in it is gone.
async function oldSaves(page,base){
  const list = JSON.parse(readFileSync(new URL("old-saves.json",import.meta.url),"utf8"));
  for (const {release,save} of list) {
    await page.evaluate(text=>{resetting=true;localStorage.setItem(KEY,text)},JSON.stringify(save));
    await page.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForFunction(()=>window.__G&&RIG.ready,null,{timeout:90000,polling:100});
    await page.evaluate(({release,old,newest})=>{
      for(let i=0;i<5;i++)bot.step();
      save();
      const now=JSON.parse(localStorage.getItem(KEY)),lost=[];
      const same=(name,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))lost.push(`${name} ${JSON.stringify(b)} became ${JSON.stringify(a)}`)};
      for(const k of ["lvl","xp"])same(k,now[k],old[k]);
      // END-01 moved heroes out of ranks to the same metre of the endless road.
      const road=old.rank?.n?old.rank.road:0;
      if("rank" in now)lost.push("still in a rank");
      if(road){old.dist+=road;for(const g of old.graves||[])g.dist+=road;for(const k of ["last","pending"])if(old.chapter?.[k])old.chapter[k]+=road}
      for(const k of ["openingKills","graves","graveId","backup"])if(k in old)same(k,now[k],old[k]);
      // A reload steps back to just before a boss that still stands (safeDist).
      const dist=old.chapter?.pending?Math.min(old.dist,old.chapter.pending-1):old.dist;
      if(!(now.dist>=dist&&now.dist<dist+Math.max(5,4*stats.walk)))lost.push(`dist ${dist} became ${now.dist}`);
      if(!(now.best>=(old.best??old.dist)-1))lost.push(`best ${old.best} became ${now.best}`);
      // A stat that no longer exists gives its points back.
      for(const [k,v] of Object.entries(old.stats))if(STAT[k])same("stat "+k,now.stats[k],v);
      if(free()<0)lost.push("points overspent");
      for(const map of ["own","fresh","beast"])for(const [k,v] of Object.entries(old[map]||{}))same(map+" "+k,now[map][k],v);
      for(const [k,v] of Object.entries(old.chapter||{}))same("chapter "+k,now.chapter[k],v);
      for(const [slot,raw] of Object.entries(old.look||{})){
        if(!raw)continue;
        const id=raw.replace(/^\d+_/,""); // the first rig ids were numbered
        same("worn "+slot,now.look[slot],id);
        if(locked(slot,id))lost.push(slot+" "+id+" is locked");
      }
      for(const k of Object.keys(old.own||{})){const [slot,id]=k.split("|");if(!RIG.manifest.slots[slot]?.includes(id))lost.push(k+" left the game")}
      if(newest)for(const k of Object.keys(fresh()))if(!(k in old))lost.push(`new field ${k}: add a save that holds it to old-saves.json`);
      bot.check(!lost.length,release+": "+lost.join("; "));
    },{release,old:save,newest:save===list.at(-1).save});
  }
  // A save that cannot be read is kept through the new hero's autosave and more reloads. A second one never replaces the first.
  const cut=JSON.stringify(list.at(-1).save).slice(0,-9),broken=[cut,'{"lvl":40}'];
  for (const text of [...broken,null]) {
    if(text)await page.evaluate(text=>{resetting=true;localStorage.setItem(KEY,text)},text);
    await page.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForFunction(()=>window.__G&&RIG.ready,null,{timeout:90000,polling:100});
    await page.evaluate(({text,broken})=>{
      for(let t=0;t<6;t+=1/30)bot.step(); // past the 5 s autosave
      save();
      bot.check(JSON.parse(localStorage.getItem(KEY)).lvl<40,"The new hero was not saved over the broken save");
      const kept=Object.keys(localStorage).filter(k=>k.startsWith(KEY+"_broken")).sort().map(k=>localStorage.getItem(k));
      const want=text===broken[0]?broken.slice(0,1):broken;
      bot.check(JSON.stringify(kept)===JSON.stringify(want),"Broken save lost: "+JSON.stringify(kept));
    },{text,broken});
  }
  return {saves:list.length};
}

// Plays on from an old save at each distance: load, win a fight, die to a blow, reload, then walk back for the gear.
// The boss pending at 16 km must still stand there after all that and pay its win once.
async function saveJourney(page,base){
  const reload = async ()=>{
    await page.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForFunction(()=>window.__G&&RIG.ready,null,{timeout:90000,polling:100});
  };
  const mid={str:20,vit:20,luck:8,crit:6,guard:6}, late={...mid,luck:20,crit:10,guard:10};
  const none={cleared:0,marks:0,pickups:[],last:0,pending:0};
  const trips=[
    {dist:412.7,lvl:6,stats:{str:4,vit:4}},
    {dist:3300.4,lvl:28,stats:{str:12,vit:10,luck:4,crit:4}},
    {dist:6300.3,lvl:45,stats:{str:18,vit:16,luck:6,crit:5}},
    {dist:12300.8,lvl:80,stats:mid},
    {dist:16010.6,lvl:96,stats:mid,chapter:{cleared:3,marks:9,pickups:[],last:15500,pending:16000}},
    {dist:24300.2,lvl:140,stats:late,chapter:{cleared:20,marks:40,pickups:[],last:24000,pending:0}},
  ];
  const report=[];
  for (const {dist,lvl,stats,chapter} of trips) {
    const old={lvl,xp:5,dist,best:dist+400,stats,order:[],openingKills:3,
      look:{body:"samurai",head:"samurai",weapon:"rift_splitter",shield:null,helmet:null,armour:"aether_seraph",accessory:null},
      own:{"weapon|rift_splitter":1,"weapon|starfall_glaive":1,"armour|aether_seraph":1,"armour|rootbound":1},
      fresh:{},beast:{dusk_wyrm:3},chapter:chapter||none,
      graves:[{id:2,dist:dist+300,gear:["armour|rootbound"]}],graveId:2,backup:{weapon:"starfall_glaive"}};
    await page.evaluate(text=>{resetting=true;localStorage.setItem(KEY,text)},JSON.stringify(old));
    await reload();
    const died = await page.evaluate(async old=>{
      const {check}=bot,at=old.dist+" m: ",pending=old.chapter.pending;
      // Blows are judged from the drawn weapon, so wait for each foe's art as the game does in real time.
      const until=async (done,seconds)=>{
        for(let i=0;i<seconds*30&&!done();i++){bot.step();await Promise.all(G.enemies.map(e=>rigLoad(e.rig)))}
        check(done(),at+"timed out waiting for "+done);
      };
      await Promise.all(["rift_splitter","aether_seraph","starfall_glaive"].map(id=>rigLoad(id)));
      const start=pending?pending-1:old.dist; // a reload steps back to just before a boss that still stands
      check(S.lvl===old.lvl&&S.xp===old.xp&&Object.entries(old.stats).every(([k,v])=>S.stats[k]===v),at+"level or stats");
      check(Math.abs(S.dist-old.dist)<.01&&S.best===old.best,at+"distance "+S.dist);
      check(S.look.weapon==="rift_splitter"&&S.look.armour==="aether_seraph"&&JSON.stringify(S.graves)===JSON.stringify(old.graves),at+"gear or grave");
      check(JSON.stringify(S.chapter)===JSON.stringify(chapterState(old.chapter))&&S.chapter.pending===pending&&S.chapter.cleared===old.chapter.cleared,at+"chapter "+JSON.stringify(S.chapter));
      // Win the next fight. A pending boss stays up, so only its first wound counts. Balance is not under test:
      // once a real blow lands on another foe, the next one kills it.
      const total=()=>{let n=S.xp;for(let l=1;l<S.lvl;l++)n+=xpNeed(l);return n},had=total();
      let boss;
      await until(()=>{
        G.hp=1e9;attackTap();
        boss=G.enemies.find(e=>e.boss);
        if(!pending)for(const e of G.enemies)if(e.hp<e.maxHp)e.hp=Math.min(e.hp,1);
        return pending?boss&&boss.hp<boss.maxHp:total()>had;
      },120);
      if(pending)check(boss.crossing===pending&&S.chapter.pending===pending,at+"wrong pending boss");
      save();
      const before=load(),worn=["weapon|rift_splitter","armour|aether_seraph"];
      check(before.lvl>=old.lvl&&before.dist>=start-.01,at+"fight lost progress");
      check(Object.keys(old.own).every(k=>before.own[k]),at+"fight lost gear");
      // Die to a real blow.
      await until(()=>{if(G.hp>1)G.hp=1;return G.dead>0},120);
      const s=load(),grave=s.graves.at(-1);
      check(s.graves.length===2&&s.graves[0].id===2&&grave.id===3&&grave.gear.join()===worn.join(),at+"graves "+JSON.stringify(s.graves));
      check(Math.abs(s.dist-(grave.dist-SETBACK))<.01&&(!pending||grave.dist===pending),at+"retry at "+s.dist);
      check(s.look.weapon==="starfall_glaive"&&!s.look.armour,at+"backup "+JSON.stringify(s.look));
      check(s.lvl>=before.lvl&&Object.entries(old.stats).every(([k,v])=>s.stats[k]>=v),at+"death lost level or stats");
      check(JSON.stringify(s.chapter)===JSON.stringify(before.chapter)&&s.chapter.cleared===old.chapter.cleared,at+"death changed the chapter");
      resetting=true;
      return localStorage.getItem(KEY);
    },old);
    await reload();
    const won = await page.evaluate(({old,text})=>{
      const {check,until}=bot,at=old.dist+" m: ",s=JSON.parse(text),pending=old.chapter.pending,grave=s.graves[1];
      for(const k of Object.keys(s))check(JSON.stringify(S[k])===JSON.stringify(s[k]),at+"reload changed "+k);
      G.nextSpawn=Infinity;
      until(()=>!S.graves.some(g=>g.id===3),90);
      check(G.dist>=grave.dist&&G.dist<grave.dist+3&&S.graves.length===1,at+"grave opened at "+G.dist);
      for(const k of grave.gear){const [slot,id]=k.split("|");check(lookSanitize({...S.look,[slot]:id})[slot]===id,at+k+" not returned")}
      if(!pending)return;
      until(()=>G.enemies.some(e=>e.boss),60);
      const boss=G.enemies.find(e=>e.boss),rig=boss.rig;
      check(boss.crossing===pending,at+"boss at "+boss.crossing);
      boss.hp=1;
      until(()=>{G.hp=1e9;attackTap();return boss.dead>0},60);
      save();resetting=true;
      const now=load();
      check(now.chapter.cleared===old.chapter.cleared+1&&!now.chapter.pending&&now.chapter.last===pending,at+"win "+JSON.stringify(now.chapter));
      check(now.beast[rig]===(old.beast[rig]||0)+1,at+"Bestiary");
      return rig;
    },{old,text:died});
    if(old.chapter.pending){
      await reload();
      await page.evaluate(({pending,cleared})=>bot.check(S.chapter.cleared===cleared+1&&!S.chapter.pending&&G.nextBoss>pending,"Beaten boss came back"),old.chapter);
    }
    report.push({dist,...(won&&{boss:won})});
  }
  return report;
}

function graveSave() {
  const {check} = bot;
  const [w1,w2,w3] = RIG.manifest.slots.weapon.filter(id=>locked("weapon",id)&&!chapterPiece("weapon",id)&&!RARES[id]);
  const armour = "mosswing";
  // Old saves start without graves, and damaged entries never hold gear back.
  localStorage.setItem(KEY,JSON.stringify({lvl:4,stats:{},dist:900,look:{weapon:w1}}));
  let s=load();
  check(!s.graves.length&&!s.graveId&&s.own["weapon|"+w1]&&s.dist===900&&s.look.weapon===w1,"Old save migration");
  const own={["weapon|"+w1]:1,["weapon|"+w2]:1},good={id:4,dist:700,gear:["weapon|"+w1]};
  for(const graves of [null,"x",[null,{id:1}],[{id:0,dist:5,gear:["weapon|"+w1]},{id:2,dist:-1,gear:["weapon|"+w1]},{id:3,dist:5,gear:["weapon|nobody",7]}]]){
    localStorage.setItem(KEY,JSON.stringify({stats:{},own,graves,graveId:"9",backup:"x"}));s=load();
    check(!s.graves.length&&!s.graveId&&typeof s.backup==="object"&&s.own["weapon|"+w1],"Damaged graves "+JSON.stringify(graves));
  }
  localStorage.setItem(KEY,JSON.stringify({stats:{},own,graves:[good,{...good,gear:["weapon|"+w2]},{id:5,dist:9,gear:["weapon|"+w1]}]}));s=load();
  check(JSON.stringify(s.graves)===JSON.stringify([good])&&s.graveId===4,"Duplicate id or piece kept");
  // A live death buries the worn piece and saves the retry.
  S=load();S.graves=[];S.graveId=0;S.look.weapon=w1;
  G.nextSpawn=G.nextBoss=Infinity;G.dist=700;die();
  s=load();
  check(JSON.stringify(s.graves)===JSON.stringify([{id:1,dist:700,gear:["weapon|"+w1]}])&&s.look.weapon==="samurai"&&s.dist===500&&G.dist===500,"Live death");
  check($("#toast").textContent.includes("700 m"),"Toast hides the grave");
  S.graves=[];S.graveId=0;
  G.dead=0;G.nextBoss=Infinity;
  // Swapping out a piece records it as the backup.
  S.chapter.marks=99;S.best=50000;S.chapter.cleared=33;
  check(chapterPrice("armour",armour)>0,"Fixture piece is never for sale");
  for(const id of [w1,w2])S.own["weapon|"+id]=1;
  S.own["armour|"+armour]=1;S.look=lookSanitize({body:"samurai",weapon:w1,armour});S.look.weapon=w1;renderLook();
  const card=id=>$(`#look .card[data-slot=weapon][data-id=${id}]`);
  card(w2).click();
  check(S.look.weapon===w2&&S.backup.weapon===w1,"Backup not recorded");
  // One save holds the grave, the backup and the retry distance.
  G.dist=2300;buryGear();
  s=load();
  check(s.dist===2100&&G.dist===2100&&s.look.weapon===w1&&s.look.armour===null&&s.look.body==="samurai","Backup or distance "+JSON.stringify(s.look));
  check(JSON.stringify(s.graves)===JSON.stringify([{id:1,dist:2300,gear:["weapon|"+w2,"armour|"+armour]}]),"Grave "+JSON.stringify(s.graves));
  check(s.own["weapon|"+w2]&&s.chapter.marks===99&&s.chapter.cleared===33&&s.backup.weapon===w1,"Progress changed");
  // Reserved gear cannot be worn, bought or dropped again.
  check(lookSanitize({...S.look,weapon:w2}).weapon==="samurai"&&card(w2).disabled&&card(w2).textContent.includes("GRAVE"),"Reserved piece wearable");
  check(!chapterPrice("armour",armour)&&!buyChapterGear("armour",armour)&&S.chapter.marks===99,"Reserved piece for sale");
  delete S.own["weapon|"+w3];
  for(const slot of LOOK_OPT)for(const id of RIG.manifest.slots[slot])if(slot!=="weapon"||id!==w3)S.own[slot+"|"+id]=1;
  dropGear(false);
  check(G.loot.length===1&&G.loot[0].id===w3,"Reserved piece dropped again");G.loot=[];
  // A second death with the backup gone falls back to starter gear; a third drops nothing.
  G.dist=1000;buryGear();
  check(S.graves.length===2&&S.graves[1].id===2&&S.look.weapon==="samurai"&&G.dist===800,"Second grave");
  G.dist=200;buryGear();
  check(S.graves.length===2&&S.look.weapon==="samurai"&&G.dist===0,"Starter-only grave");
  s=load();
  check(JSON.stringify(s.graves)===JSON.stringify(S.graves)&&s.graveId===2,"Round trip");
  // A build that ignores graves still sees every piece as owned.
  check(s.graves.flatMap(g=>g.gear).every(k=>s.own[k]),"Rollback loses gear");
  // A boss death is marked at its crossing.
  S.look.armour=null;S.own["weapon|"+w3]=1;S.look.weapon=w3;
  G.enemies=[makeEnemy(true,"ogre_brute")];G.dist=1007;buryGear();G.enemies=[];
  check(S.graves[2].dist===1000&&G.dist===800&&nextBossAt(G.dist)===1000,"Boss crossing");
  S.look.weapon=w3;S.graves=[];G.dist=1003;G.nextBoss=1000;buryGear();
  check(S.graves[0].dist===1000,"Grave behind a boss still due");
  S.chapter.pending=0;
  return {issued:S.graveId};
}

async function boss({name, rig, expectedHeight}) {
  const {check, step, until, tap} = bot, distance = RIG.manifest.combat[rig].unlock;
  Object.assign(S.stats, {str:10, vit:12, guard:6, bulwark:4, shockwave:1});
  S.lvl = 31;
  summon = () => {}; // the half-health adds land their own blows between the boss's beats
  renderStats();
  G.hp = stats.maxHp;
  G.dist = distance - 1;
  G.nextBoss = distance;
  G.nextSpawn = distance + 20;
  until(()=>G.enemies.length);
  const e = G.enemies[0];
  check(e.boss && e.horror === name && e.rig === rig, "Wrong spawn " + e.rig);
  until(()=>e.atk > 0);
  check(G.pullback > 0, "Camera stayed tight");
  const height = id=>RIG.master.ground[1]-rigPt(id,"bar")[1];
  const ratio = e.size*height(e.rig)/height("samurai");
  check(Math.abs(ratio-expectedHeight) < .1, "Unexpected boss height " + ratio);
  function evadeCast() {
    const beats = e.hits.length, startHp = G.hp;
    let dodges = 0;
    for (let i=0; i<300 && e.atk; i++) {
      if (e.hit < e.hits.length && e.hits[e.hit]-e.atk <= .14 && G.hs !== "dodge") {
        tap("#dodge");
        if (G.hs === "dodge") dodges++;
      }
      step();
    }
    check(dodges === beats && G.hp === startHp && G.dodged, "Missed a dodge " + dodges + "/" + beats);
    return dodges;
  }
  const dodges = evadeCast();
  function evadeLight() { // one dodge slips both light blows
    until(()=>e.atk > 0);
    check(e.light && !e.heavy && !e.breakable && !e.ritual && e.hits.length === 2, "Expected a light attack");
    const startHp = G.hp;
    until(()=>e.hits[0]-e.atk <= .14 && G.hs !== "dodge");
    tap("#dodge");
    until(()=>!e.atk);
    check(G.hp === startHp && G.dodged, "Light attack was not slipped");
  }
  evadeLight();
  until(()=>e.breakable);
  const hp = e.hp;
  tap("[data-mv=shockwave]");
  await new Promise(done=>setTimeout(done,0)); // Shockwave schedules damage after input.
  check(e.staggers === 1 && G.cd.shockwave > 0 && e.hp < hp, "Special failed");
  const specialDamage = hp-e.hp;
  // Skip the attrition between phases. Let beginAttack decide whether to enrage.
  e.hp = Math.min(e.hp, Math.floor(e.maxHp/2));
  const beforeCombo = e.hp;
  evadeLight();
  until(()=>e.atk > 0);
  check(e.phase === 2 && e.hits.length === dodges+1, "Missing extra phase-two beat");
  const enragedDodges = evadeCast();
  evadeLight();
  until(()=>e.breakable);
  for (let i=0; i<3; i++) {
    until(()=>G.hs !== "dodge" && (G.hs !== "combo" || G.hitDone) && G.t-G.lastTap >= .4);
    tap("#atk");
    check(G.combo === i, "Failed combo " + i);
  }
  until(()=>G.hitDone);
  check(e.hp < beforeCombo && e.staggers === 2, "Finisher did not interrupt cast");
  until(()=>e.atk > .45 || e.dead); // Capture the next warning after hit flashes clear.
  return {rig:e.rig, ratio, size:e.size, zoom:G.pullback, dodges, enragedDodges, staggers:e.staggers, damage:specialDamage+beforeCombo-e.hp};
}

// BUG-31: World bosses alternate. Guard counts against the sequence that cannot be interrupted, never against the heavy one.
function worldBlows(){
  const {check}=bot,out={};
  for(const [key,rig] of Object.entries(CHAPTER_RIGS).filter(([k])=>k[0]==="W")){
    const play=guard=>{
      S.lvl=181;for(const s of STATS)S.stats[s.id]=0;S.stats.vit=20;S.stats.guard=guard;S.look={...RIG_DEFAULT};stats=calc();
      Object.assign(G,{hs:"home",dodgeT:-9,inv:0,dead:0,form:null,shots:[],lift:0});
      const e=makeEnemy(true,rig);startColossal(e,RIG.chars[rig].colossal);G.enemies=[e];e.dmg=500;
      return [0,1,2,3].map(()=>{
        beginAttack(e);G.hp=stats.maxHp;G.inv=0;
        const a={heavy:e.heavy,breakable:e.breakable};
        if(e.warnings[0]==="INK JET")return a; // its ink carries the blow
        for(e.hit=1;e.hit<=e.hits.length;e.hit++){G.inv=0;enemyContact(e,true)}
        return {...a,lost:Math.round(stats.maxHp-G.hp)};
      });
    };
    const plain=play(0),guarded=play(10);
    check(plain.every((a,i)=>a.heavy===(i%2===1)&&a.breakable===a.heavy),key+" order "+JSON.stringify(plain));
    check(Math.abs(plain[0].lost-500)<=2,key+" does not share its damage over the sequence "+plain[0].lost);
    check(guarded[0].lost<plain[0].lost*.97,key+" ignores guard");
    if(plain[1].lost)check(Math.abs(plain[1].lost/stats.maxHp-HEAVY_PCT)<.01&&guarded[1].lost===plain[1].lost,key+" heavy changed");
    out[key]=plain;
  }
  return out;
}
// BUG-02: the four giants throw a light attack between their heavy sequences. Guard, HP and damage-taken gear count there
// and still do nothing against a heavy.
async function lightAttacks(){
  const {check}=bot,out={}; // not bot.duel, which hides HP losses
  const armour=Object.keys(ARMOUR_COMBAT).find(id=>ARMOUR_COMBAT[id].taken<1);
  check(armour,"No damage-taken armour");await rigLoad(armour);
  for(const rig of ["wraith_knight","dusk_wyrm","hollow_gaze","veiled_seraph"]){
    const at=RIG.manifest.combat[rig].unlock;
    // Plays attacks one after the other and returns the share of max HP each one took.
    const play=(points,look,{attacks=4,dodge=false,hurt=false}={})=>{
      S.lvl=181;for(const s of STATS)S.stats[s.id]=points[s.id]||0;
      S.look={...RIG_DEFAULT,...look};stats=calc();
      Object.assign(G,{hs:"home",hx:HX,dodgeT:-9,inv:0,dead:0,dist:at,nextSpawn:Infinity,nextBoss:Infinity,mod:null,moon:null,form:null,shots:[],lift:0});
      const e=makeEnemy(true,rig);G.enemies=[e];e.x=HX+Math.min(meleeRange(e),heroReach(e)-2);e.dmg=500;if(hurt)e.hp=Math.floor(e.maxHp*.45);
      const got=[];
      for(let i=0;i<attacks;i++){
        e.cd=0;G.hp=stats.maxHp;updateEnemy(e,1/30,0,null);
        check(e.atk>0,"No attack "+rig);
        const a={light:e.light,heavy:!!e.heavy,breakable:e.breakable,beats:e.hits.length,taps:0,results:[]};
        for(let n=0;n<400&&e.atk;n++){
          const last=e.result;G.t+=1/30;
          if(dodge&&!a.taps&&e.hits[0]-e.atk<=.12){dodgeTap();a.taps++}
          G.dodgeT-=1/30;if(G.hs==="dodge"&&G.dodgeT<=0)G.hs="home";
          G.inv=Math.max(0,G.inv-1/30);
          updateEnemy(e,1/30,0,null);
          if(e.result!==last&&e.result)a.results.push([e.result.outcome,+(e.result.time-(G.t-e.atk)-e.hits[e.result.beat]).toFixed(3)]);
          check(!G.shots.length,"A light attack launched something");
        }
        a.lost=(stats.maxHp-G.hp)/stats.maxHp;got.push(a);G.hs="home";G.inv=0;
      }
      return got;
    };
    const vit={vit:20},plain=play(vit,{});
    check(plain.map(a=>a.light).join()==="false,true,false,true"&&plain.every(a=>a.light!==a.heavy),"Attack order "+rig);
    check(plain.map(a=>a.breakable).join()==="false,false,true,false","Interruptible casts "+rig);
    const light=a=>a.filter(x=>x.light)[0],heavy=a=>a.filter(x=>x.heavy)[0];
    check(light(plain).results.length===2&&light(plain).results.every(([o,late])=>o==="hit"&&late<=.05),"Light blows off the beat "+rig+JSON.stringify(light(plain).results));
    check(Math.abs(light(plain).lost*stats.maxHp-500)<=2,"Two light blows do not share the attack's damage "+rig);
    check(Math.abs(heavy(plain).lost-HEAVY_PCT)<.01,"Heavy changed "+rig);
    const guarded=play({...vit,guard:10},{}),worn=play(vit,{armour});
    for(const [name,b] of Object.entries({guarded,worn})){
      check(light(b).lost<light(plain).lost*.97,name+" does not help against a light attack "+rig);
      check(Math.abs(heavy(b).lost-HEAVY_PCT)<.01,name+" softened a heavy "+rig);
    }
    check(light(play({vit:5},{})).lost>light(plain).lost,"More HP does not help "+rig);
    const slipped=light(play(vit,{},{dodge:true}));
    check(slipped.lost===0&&slipped.taps===1&&slipped.results.every(([o])=>o==="dodge"),"One dodge does not slip both "+rig);
    check(play(vit,{},{hurt:true}).map(a=>a.light).join()==="false,true,false,true","Phase two order "+rig);
    // The pose is drawn from the rig, on another limb than the heavy strike, and stops at contact exactly.
    const c=RIG.chars[rig];
    check(c.light.name&&["wind","hit"].every(k=>Object.keys(c.light[k]).every(b=>c.bones[b])),"Light pose names an unknown joint "+rig);
    check(JSON.stringify(RigDetail.light(c,1))===JSON.stringify(c.light.hit),"Contact pose is not exact "+rig);
    if(rig==="hollow_gaze"){ // ART-49: every tendril pad keeps its sole straight and on one level through idle, walk, cast and hook
      const soles=pose=>["far","siphon","coil","tendril"].flatMap(k=>{
        const [x]=c.bones[k+"_2"],d=k==="far"||k==="tendril"?1:-1;
        return [-9,13].map(n=>RigDetail.point(c,k+"_2",[x+n*d,187],pose)[1]);
      }),poses=[];
      for(let i=0;i<40;i++){
        for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
        poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1});
        poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,joints:RigDetail.light(c,-.45+i*1.45/39)});
      }
      for(const p of poses){const y=soles(p);check(Math.max(...y)-Math.min(...y)<=.8,"Uneven tendril pads "+JSON.stringify({...p,y}))}
    }
    out[rig]={name:c.light.name,light:+light(plain).lost.toFixed(3),guarded:+light(guarded).lost.toFixed(3),worn:+light(worn).lost.toFixed(3),heavy:+heavy(plain).lost.toFixed(3)};
  }
  { // ART-72: Dusk Wyrm's hind feet stay flat on the ground through idle, walk, both attacks, hits and defeat, nothing sinks below, its head, wings and tail ride the chest, the jaw gapes and shuts and the wings rise and beat
    const c=RIG.chars.dusk_wyrm,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    for(const k of ["skull","wing","wing_far","tail","talon","talon_far"])check(c.parents[k]==="neck","Dusk Wyrm's "+k+" does not ride the chest");
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39},
        {clip:"strike",t:i*.17,amp:0,wind:.45,joints:RigDetail.light(c,-.45+i*1.45/39)});
    }
    for(const p of poses){
      const sole=[["hind",69],["hind",100],["hind_far",137],["hind_far",168]].map(([k,x])=>at(k,x,189.5,p)[1]);
      const rest=[["neck",78,167],["neck",106,175],["neck",130,168],["tail",30,159],["tail",58,162],["wing",-46,126],["wing",-6,127],["wing",69,115],["jaw",162,103],["jaw",188,109],["skull",206,86],
        ["talon",125,144],["talon",164,147],["talon_far",157,147],["talon_far",196,152]].map(q=>at(...q,p)[1]);
      check(sole.every(y=>Math.abs(y-189.5)<.05)&&Math.max(...rest)<=189.5,"Uneven wyrm feet "+JSON.stringify({...p,sole,rest}));
    }
    const hit=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),gape=beat=>Math.hypot(...at("jaw",188,104,hit(beat)).map((n,i)=>n-at("skull",206,80,hit(beat))[i]));
    const tip=beat=>at("wing",-46,126,hit(beat))[1],snout=beat=>at("skull",213,60,hit(beat))[1];
    check(gape(.93)>gape(0)+10&&gape(1)<gape(0)-3,"Dusk Wyrm's jaw does not gape and shut "+[0,.93,1].map(gape));
    check(tip(.85)<tip(0)-30&&tip(1)>tip(0)+10,"Dusk Wyrm's wings do not rise and beat "+[0,.85,1].map(tip));
    check(snout(.85)<snout(0)-20&&snout(1.06)>snout(0)+15,"Dusk Wyrm's head does not rear and drop "+[0,.85,1.06].map(snout));
    const e=makeEnemy(true,"dusk_wyrm");
    check(Math.abs(meleeRange(e)-366.2)<2&&meleeRange(e)<heroReach(e),"Dusk Wyrm's stance moved "+meleeRange(e));
    for(const move of ["pounce","dash"]){e.move=move;for(const pose of [0,.5,1])check(!actorShift(e,pose,0,false).f,"Dusk Wyrm leaves the ground in "+move)}
  }
  { // ART-52: Sky Manta's belly stays level through idle, walk, strike and hits, and nothing else sinks below it
    const c=RIG.chars.sky_manta,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose)[1],poses=[];
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39});
    }
    for(const p of poses){
      const belly=[84,144].map(x=>at("keel",x,163,p)),rest=[["jaw",176,151],["jaw",192,142],["tail",46,152],["tail_1",27,152],["tail_2",10,142],
        ["wing",60,143],["wing",24,121],["wing_1",0,85],["wing_2",4,27]].map(q=>at(...q,p));
      check(Math.abs(belly[0]-belly[1])<=.8&&Math.max(...rest)<=belly[0]+.8,"Uneven manta belly "+JSON.stringify({...p,belly,rest}));
    }
  }
  { // ART-53: Dune Serpent's lower coil stays flat on the ground through idle, walk, bite, hits and defeat, with nothing below it
    const c=RIG.chars.dune_serpent,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose)[1],poses=[];
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      const base=[31,178].map(x=>at("coil",x,188,p)),rest=[["jaw",178,113],["jaw",150,121],["tongue",195,101],["head",187,84],["loop",106,166],["loop",36,146],
        ["loop",174,144],["tail",15,137],["tail_3",42,76],["hood",45,122],["veil",150,128]].map(q=>at(...q,p));
      check(Math.abs(base[0]-188)<.05&&Math.abs(base[1]-188)<.05&&Math.max(...rest)<=188,"Uneven serpent coil "+JSON.stringify({...p,base,rest}));
    }
    const e=makeEnemy(true,"dune_serpent");
    for(const move of ["dash","flurry"]){e.move=move;for(const pose of [-.45,0,.5,1])check(!actorShift(e,pose,0,false).f,"Serpent coil leaves the ground in "+move)}
  }
  { // ART-54: Reef Tyrant's four soles stay flat on the ground through idle, walk, chop, hits and defeat, its legs stay in their sockets and nothing sinks below
    const c=RIG.chars.reef_tyrant,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const feet={a:[28,64,130],b:[68,86,135],c:[143,126,135],d:[184,148,130]};
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      for(const [k,[x,hx,hy]] of Object.entries(feet)){
        const sole=[-12,12].map(d=>at("foot_"+k,x+d,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("carapace",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven tyrant leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const rest=[["carapace",106,149],["jaw",107,156],["jaw_1",121,156],["claw",197,34],["claw",224,95],["claw_1",18,44],["claw_1",0,95],["wrist",178,145],["wrist_1",36,144]].map(q=>at(...q,p)[1]);
      check(Math.max(...rest)<=188,"Tyrant sinks below its soles "+JSON.stringify({...p,rest}));
    }
    const e=makeEnemy(true,"reef_tyrant");
    for(const move of ["flurry","chop"]){e.move=move;for(const pose of [-.45,0,.5,1])check(!actorShift(e,pose,0,false).f,"Tyrant leaves the ground in "+move)}
  }
  { // ART-57: Iron Boar's four split hooves stay flat on the ground through idle, walk, hook, hits and defeat, its legs stay in their sockets and nothing sinks below
    const c=RIG.chars.iron_boar,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const feet={hind:[35,48,122],back:[75,78,124],fore:[114,112,112],front:[155,142,116]};
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      for(const [k,[x,hx,hy]] of Object.entries(feet)){
        const sole=[-14,14].map(d=>at("foot_"+k,x+d,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven boar leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const rest=[["trunk",64,153],["trunk",80,155],["trunk",96,157],["tail",13,146],["jaw",143,168],["jaw",158,172],["jaw",171,161],["tusk",189,154],["tusk_far",207,155]].map(q=>at(...q,p)[1]);
      check(Math.max(...rest)<=188,"Boar sinks below its hooves "+JSON.stringify({...p,rest}));
    }
    const e=makeEnemy(true,"iron_boar");
    for(const move of ["dash","frenzy"]){e.move=move;for(const pose of [-.45,0,.5,1])check(!actorShift(e,pose,0,false).f,"Boar leaves the ground in "+move)}
  }
  { // ART-58: Amber Stag's six feet stay flat on the ground through idle, walk, clamp, hits and defeat, its legs stay in their sockets and nothing sinks below
    const c=RIG.chars.amber_stag,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const feet={back:[64,48,126],centre:[121,104,126],front:[173,130,122],hind:[34,58,126],mid:[90,84,126],fore:[147,116,118]};
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      for(const [k,[x,hx,hy]] of Object.entries(feet)){
        const sole=[-8,11].map(d=>at("foot_"+k,x+d,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven stag leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const rest=[["trunk",36,143],["trunk",70,152],["trunk",108,152],["trunk",138,140],["jaw_near",180,152],["jaw_near",204,152],["jaw_near",222,140],["case_near",34,129],["head",160,138]].map(q=>at(...q,p)[1]);
      check(Math.max(...rest)<=188,"Stag sinks below its feet "+JSON.stringify({...p,rest}));
    }
    const jaws=beat=>{const p={clip:"strike",t:0,amp:0,wind:.45,beat,hold:1},[a,b]=[at("jaw_far",232,70,p),at("jaw_near",227,98,p)];return Math.hypot(a[0]-b[0],a[1]-b[1])};
    check(jaws(.85)>jaws(0)&&jaws(1)<jaws(0)*.7,"Stag jaws do not open and shut "+[0,.85,1].map(jaws));
    const e=makeEnemy(true,"amber_stag");
    for(const move of ["dash","flurry"]){e.move=move;for(const pose of [-.45,0,.5,1])check(!actorShift(e,pose,0,false).f,"Stag leaves the ground in "+move)}
  }
  { // ART-50: Siege Tortoise's four feet stay flat on the ground while they carry it, its shell draws them in, sits down and rolls once around, and nothing sinks below
    const c=RIG.chars.siege_tortoise,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),turned=beat=>{const p=strike(beat),[a,b]=[at("carapace",94,108,p),at("carapace",194,108,p)];return Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI};
    const corners=[[14,66],[34,40],[70,22],[116,20],[152,45],[12,107],[10,121],[16,134],[179,113],[172,129],[158,135],[32,140],[42,152],[60,161],[128,161],[146,154]];
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({...strike(i*.05),t:i*.17},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      const low=Math.max(...corners.map(q=>at("carapace",...q,p)[1]));
      check(low<=189,"Tortoise shell sinks into the ground "+JSON.stringify({...p,low}));
      if(p.beat>.2&&p.beat<1.44){check(p.beat<.3||low>183,"Tortoise shell rolls above the ground "+JSON.stringify({...p,low}));continue}
      for(const [k,x] of Object.entries({hind:44,back:78,fore:128,front:160})){
        const sole=[-14,16].map(d=>at("foot_"+k,x+d,188,p)[1]);
        check(sole.every(y=>Math.abs(y-188)<.8)&&Math.abs(sole[0]-sole[1])<.6,"Uneven tortoise foot "+JSON.stringify({...p,k,sole}));
      }
    }
    // BUG-38: limbs fold and unfold within a few frames, so every hundredth of the attack is checked, soles and knees alike.
    for(let i=0;i<=200;i++){
      const p=strike(i/100);
      for(const [k,size] of [["hind",1],["back",.86],["fore",1],["front",.86]]){
        const grow=RigDetail.swell(c,"shin_"+k,p),[ax,ay]=c.bones["foot_"+k],knee=at("shin_"+k,...c.bones["shin_"+k],p)[1]+14.5*size*grow;
        const low=Math.max(knee,...[-17,19].map(d=>at("foot_"+k,ax+d*size*grow,ay+15*grow,p)[1]));
        check(low<=189.6,"Tortoise leg sinks into the ground "+JSON.stringify({beat:p.beat,k,low}));
      }
    }
    const inside=beat=>{const p=strike(beat),[mx,my]=at("carapace",94,108,p);return Math.max(...["head","tail","foot_hind","foot_back","foot_fore","foot_front"].map(k=>{const [x,y]=at(k,...c.bones[k],p);return Math.hypot(x-mx,y-my)}))};
    check(inside(0)>80&&[.35,.6,.8,1,1.2].every(b=>inside(b)<65),"Tortoise does not stay tucked for its roll "+[0,.35,.6,.8,1,1.2].map(inside));
    check(Math.abs(Math.abs(turned(.71))-180)<30&&Math.abs(turned(1)-23)<2,"Tortoise shell does not roll over "+[.71,1].map(turned));
    const e=makeEnemy(true,"siege_tortoise");
    for(const move of ["dash","slam"]){e.move=move;for(const pose of [0,.5,1])check(!actorShift(e,pose,0,false).f,"Tortoise leaves the ground in "+move)}
  }
  { // ART-40: Ogre Brute's feet and planted fists stay flat on the ground through idle, walk, slam, hits and defeat, its legs stay in their sockets, nothing sinks below, and the far fist drops on the beat, then its fingers lift in turn
    const c=RIG.chars.ogre_brute,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),fist=beat=>at("fist_far",192,183,strike(beat));
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push(strike(i*.05),{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      for(const [k,a,b,hx,hy] of [["near",75,109,86,134],["far",123,157,132,134]]){
        const sole=[a,b].map(x=>at("foot_"+k,x,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven ogre leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      for(const [k,x] of [["near",42],["far",192]]){
        if(p.beat>.15&&p.beat<1.8&&(k==="far"?p.beat<1||p.beat>1.5:p.beat>1&&p.beat<1.2))continue;
        const palm=[x-16,x+16].map(q=>at("fist_"+k,q,183,p)[1]);
        check(palm.every(y=>Math.abs(y-183)<1.5),"Ogre fist off the ground "+JSON.stringify({...p,k,palm}));
      }
      const low=[["jaw",130,151],["jaw",178,151],["trunk",70,151],["trunk",146,151],...["near","far"].flatMap(k=>[0,1,2].flatMap(i=>[-6,6].map(q=>[`finger${i}_${k}`,(k==="near"?42:192)-18+i*18+q,188])))].map(q=>at(...q,p)[1]);
      check(Math.max(...low)<189.5,"Ogre sinks below its feet "+JSON.stringify({...p,low}));
    }
    check(fist(.84)[1]<20&&fist(.95)[1]<175&&Math.abs(fist(1)[1]-183)<.5,"Ogre fist does not fall on the beat "+[.84,.95,1].map(b=>fist(b)[1]));
    for(const [i,lift] of [[0,1.14],[1,1.2],[2,1.26]]){
      const bend=[0,1,2].map(j=>Math.abs(RigDetail.angle(c,`finger${j}_far`,strike(lift))));
      check(bend[i]>20&&bend[i]===Math.max(...bend),"The wave does not run through the ogre's fingers "+[i,bend]);
    }
    const e=makeEnemy(true,"ogre_brute");
    for(const pose of [-1,-.5,0,.5,1])check(!actorShift(e,pose,0,false).f,"Ogre Brute leaves the ground");
  }
  { // ART-51: Orc Warchief's boots stay flat through idle, walk, chop, double cut, hits and defeat, its legs and axe arm stay joined, nothing sinks below, and the blade falls on each beat with the standard whipping after it
    const c=RIG.chars.orc_warchief,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const strike=(beat,restBone)=>({clip:"strike",t:0,amp:0,wind:.85,beat,hold:1,restBone}),blade=(beat,rest)=>at("axe",236,75,strike(beat,rest));
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.85});
      for(const rest of ["axe","grip"])poses.push(strike(i*.05,rest));
      poses.push({clip:"idle",t:i*.17,amp:0,wind:.85,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.85,fall:i/39});
    }
    for(const p of poses){
      for(const [k,a,b,hx,hy] of [["near",50,84,86,140],["far",98,132,132,140]]){
        const sole=[a,b].map(x=>at("foot_"+k,x,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven warchief leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const low=[["axe",236,60],["axe",238,75],["axe",236,90],["axe",188.5,178],["fist",44,176],["fist",64,176]].map(q=>at(...q,p)[1]);
      check(Math.max(...low)<190.5,"Warchief sinks below its feet "+JSON.stringify({...p,low}));
    }
    for(const [rest,up,hits] of [["axe",.88,[1]],["grip",.88,[1,1.4]]]){
      check(blade(up,rest)[1]<40,"Warchief does not raise the axe in "+rest+" "+blade(up,rest));
      for(const b of hits)check(blade(b,rest)[1]>140&&blade(b,rest)[0]>200,"Warchief's blade misses the beat "+[rest,b,blade(b,rest)]);
    }
    check(blade(1.2,"grip")[1]<100,"Warchief does not lift between cuts "+blade(1.2,"grip"));
    const flag=b=>RigDetail.angle(c,"banner",strike(b,"axe"));
    check(flag(1)>15&&flag(1.16)<-10,"The banner does not whip after the blow "+[1,1.16].map(flag));
    const e=makeEnemy(true,"orc_warchief");
    check(Math.abs(e.size-4.101)<.01,"The raised health bar changed the warchief's size "+e.size); // boss size is measured up to the bar
    e.hp=e.maxHp;e.cycle=1;beginAttack(e);check(e.restNeck==="axe"&&e.hits.length===1,"Warchief's opening blow is not the chop");
    e.hp=e.maxHp*.4;e.cycle=1;beginAttack(e);check(e.restNeck==="grip"&&e.hits.length===2,"Enraged warchief does not cut twice "+e.hits);
  }
  { // ART-55: Bone Colossus's feet and planted hands stay flat on the ground through idle, walk, slam, hits and defeat, its legs stay in their sockets, nothing sinks below, and the gauntlet drops on the beat, then its fingers lift in turn
    const c=RIG.chars.bone_colossus,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),fist=beat=>at("gauntlet",148,165,strike(beat));
    for(let i=0;i<=80;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.085,amp:0,wind:.45});
      poses.push(strike(i*.025),{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/80},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/80});
    }
    for(const p of poses){
      for(const [k,a,b,hx,hy] of [["near",42,77,55,138],["far",80,115,82,137]]){
        const sole=[a,b].map(x=>at("foot_"+k,x,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("pelvis",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven colossus leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      for(const [k,x,y] of [["gauntlet",148,165],["hand_far",196,157]]){
        if(k==="gauntlet"&&p.beat>.15&&p.beat<1.8&&(p.beat<1||p.beat>1.5))continue;
        const palm=[x-16,x+16].map(q=>at(k,q,y,p)[1]);
        check(palm.every(v=>Math.abs(v-y)<1.5),"Colossus hand off the ground "+JSON.stringify({...p,k,palm}));
      }
      const low=[["mandible",140,108],["mandible",170,108],["pelvis",62,153],["rib_4",69,129],...[["near",132,16,5.4],["far",183,13,4.4]].flatMap(([k,x,gap,w])=>[0,1,2].flatMap(i=>[-w,w].map(q=>[`tip${i}_${k}`,x+i*gap+q,188])))].map(q=>at(...q,p)[1]);
      check(Math.max(...low)<189.5,"Colossus sinks below its feet "+JSON.stringify({...p,low}));
    }
    check(fist(.84)[1]<20&&fist(.955)[1]<140&&Math.abs(fist(1)[1]-165)<.5,"Colossus gauntlet does not fall on the beat "+[.84,.955,1].map(b=>fist(b)[1]));
    for(const [i,lift] of [[0,1.14],[1,1.2],[2,1.26]]){
      const bend=[0,1,2].map(j=>Math.abs(RigDetail.angle(c,`finger${j}_near`,strike(lift))));
      check(bend[i]>20&&bend[i]===Math.max(...bend),"The jolt does not run through the colossus's fingers "+[i,bend]);
    }
    const e=makeEnemy(true,"bone_colossus");
    for(const pose of [-1,-.5,0,.5,1])check(!actorShift(e,pose,0,false).f,"Bone Colossus leaves the ground");
  }
  { // ART-64: Thunder Revenant's feet stay flat on the ground through idle, walk, chop, slam, hits and defeat, its legs stay in their sockets and nothing sinks below. The lead fist drops onto the hero on the beat without credit, and both fists land flat in the slam
    const c=RIG.chars.thunder_revenant,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const strike=(beat,restBone)=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1,restBone});
    const tips=(k,x,y,p)=>[0,1,2].flatMap(i=>[-4.6,4.6].map(q=>at(`tip${i}_${k}`,x-13+13*i+q,y+34,p)[1])),far=p=>tips("far",187,147,p),near=p=>tips("near",40,150,p);
    for(let i=0;i<=80;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.085,amp:0,wind:.45});
      for(const act of ["skull","core"])poses.push(strike(i*.025,act));
      poses.push({clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/80},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/80});
    }
    for(const p of poses){
      for(const [k,a,b,hx,hy] of [["near",62,100,94,138],["far",122,160,122,138]]){
        const sole=[a,b].map(x=>at("foot_"+k,x,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("pelvis",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven revenant leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const low=[...far(p),...near(p),at("pelvis",108,156,p)[1],at("mandible",128,91,p)[1]];
      check(Math.max(...low)<189.5,"Revenant sinks below its feet "+JSON.stringify({...p,low}));
    }
    for(const act of ["skull","core"]){
      const y=[.84,.955,1].map(b=>at("hand_far",187,147,strike(b,act))[1]);
      check(y[0]<30&&y[1]<110&&y[2]>130,"Revenant fist does not fall on the beat "+[act,y]);
    }
    for(const b of [1,1.1,1.2,1.3,1.45]){
      const y=[far,near].map(f=>f(strike(b,"core"))[2]);
      check(y.every(v=>v>186&&v<189),"Revenant fists off the ground in the slam "+[b,y]);
    }
    const e=makeEnemy(true,"thunder_revenant");e.x=G.hx+heroReach(e)-2;e.seed=0;
    const acts=[1,2,3].map(()=>{e.ritual=false;beginAttack(e);return e.restNeck});
    check(acts.join()==="skull,skull,core","Revenant acts "+acts);
    e.cycle=0;beginAttack(e);
    const p=strikePoint(e,e.wind);
    check(p.x<=heroFront()&&limbCredit(e)<5,"Revenant fist stops short of the hero "+JSON.stringify({p,front:heroFront(),credit:limbCredit(e)}));
    for(const pose of [-1,-.5,0,.5,1])check(!actorShift({...e,style:"slam"},pose,0,false).f,"Thunder Revenant leaves the ground");
  }
  { // ART-66: Sunbreaker's feet stay flat on the ground through idle, walk, strike, hits and defeat, his legs and maul arm stay joined and nothing sinks below. The chest doors are shut on guard, open for the strike and shut again, and the maul lands flat on the beat
    const c=RIG.chars.sunbreaker,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const strike=beat=>({clip:"strike",t:0,amp:0,wind:.89,beat,hold:1}),face=p=>[at("maul",228,96.5,p),at("maul",233,47,p)],doors=b=>["near","far"].map(k=>RigDetail.angle(c,"door_"+k,strike(b)));
    for(let i=0;i<=80;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.085,amp:0,wind:.89});
      poses.push(strike(i*.025),{clip:"idle",t:i*.17,amp:0,wind:.89,stagger:i/80},{clip:"idle",t:i*.17,amp:0,wind:.89,fall:i/80});
    }
    for(const p of poses){
      for(const [k,a,b,hx,hy] of [["near",64,108,86,136],["far",118,162,132,136]]){
        const sole=[a,b].map(x=>at("foot_"+k,x,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven Sunbreaker leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const low=[...face(p),at("maul",189,184.5,p),at("fist",30,180,p),at("fist",58,180,p)].map(q=>q[1]);
      check(Math.max(...low)<190.5,"Sunbreaker sinks below its feet "+JSON.stringify({...p,low}));
    }
    const y=[.88,1].map(b=>face(strike(b)).map(q=>q[1]));
    check(Math.max(...y[0])<110&&y[1].every(v=>v>184),"The maul does not fall flat on the beat "+JSON.stringify(y));
    for(const b of [0,.2,1.75,2])check(doors(b).every(a=>Math.abs(a)<8),"Furnace doors open on guard "+[b,doors(b)]);
    for(const b of [.5,.88,1,1.3])check(doors(b)[0]<-45&&doors(b)[1]>45,"Furnace doors shut in the strike "+[b,doors(b)]);
    const e=makeEnemy(true,"sunbreaker");e.x=G.hx+heroReach(e)-2;e.seed=0;
    check(Math.abs(e.size-3.079)<.01,"The raised health bar changed Sunbreaker's size "+e.size); // boss size is measured up to the bar
    e.cycle=0;beginAttack(e);
    const p=strikePoint(e,e.wind);
    check(p.x+limbCredit(e)<=heroFront(),"Sunbreaker's maul stops short of the hero "+JSON.stringify({p,front:heroFront(),credit:limbCredit(e)}));
  }
  { // ART-73: Wraith Knight's sword arm stays joined at the shoulder and wrist, his soles stay flat (the kicking foot aside), and the blade is overhead at full wind-up and down on the hero on the beat
    const c=RIG.chars.wraith_knight,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    for(let i=0;i<=40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45,detailed:true});
      const amp=-.45+i*1.45/40;
      poses.push({clip:"strike",t:0,amp,wind:.45,detailed:true},{clip:"strike",t:0,amp:0,wind:.45,detailed:true,joints:RigDetail.light(c,amp)});
    }
    for(const p of poses){
      for(const [up,low] of [["cuirass","far_arm"],["far_arm","gauntlet"],["gauntlet","runeblade"],["cuirass","spaulder"],["spaulder","vambrace"]]){
        const [u,v]=[up,low].map(k=>at(k,...c.bones[low],p));
        check(Math.hypot(u[0]-v[0],u[1]-v[1])<.01,"Loose knight joint "+JSON.stringify({...p,low,u,v}));
      }
      for(const [k,a,b] of [["greave",61,107],["far_greave",111,157]])if(k==="greave"||!p.joints)
        check([a,b].every(x=>Math.abs(at(k,x,188,p)[1]-188)<.05),"Uneven knight sole "+JSON.stringify({...p,k}));
    }
    const tip=amp=>at("runeblade",307,17,{clip:"strike",t:0,amp,wind:.45,detailed:true}),up=tip(-.45),down=tip(1);
    check(up[1]<-80&&Math.abs(down[0]-331)<3&&down[1]>186&&down[1]<191.5,"The runeblade does not fall from overhead onto the hero "+JSON.stringify({up,down}));
    const e=makeEnemy(true,"wraith_knight");e.x=G.hx+heroReach(e)-2;e.seed=0;e.cycle=0;beginAttack(e);
    const p=strikePoint(e,e.wind);
    check(p.x+limbCredit(e)<=heroFront(),"The runeblade stops short of the hero "+JSON.stringify({p,front:heroFront(),credit:limbCredit(e)}));
  }
  { // ART-59: Mire King's four webbed feet stay flat on the ground through idle, walk, lunge, hits and defeat, its legs stay in their sockets, the sac fills and empties and nothing sinks below
    const c=RIG.chars.mire_king,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const feet={hind:[15,65,42,122],back:[77,98,76,126],fore:[110,151,116,114],front:[163,198,150,118]};
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      for(const [k,[a,b,hx,hy]] of Object.entries(feet)){
        const sole=[a,b].map(x=>at("foot_"+k,x,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven mire leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const air=RigDetail.swell(c,"sac",p),rest=[["trunk",28,155],["trunk",70,165],["trunk",122,163],["thigh_hind",42,149],["thigh_hind",90,149],["thigh_fore",104,156],["jaw",172,138],...[[144,157],[166,165],[188,158]].map(([x,y])=>["sac",158+(x-158)*air,130+(y-130)*air])].map(q=>at(...q,p)[1]);
      check(Math.max(...rest)<=188,"Mire King sinks below its feet "+JSON.stringify({...p,rest}));
    }
    const strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),air=beat=>RigDetail.swell(c,"sac",strike(beat)),reach=beat=>{const p=strike(beat),[x,y]=at("trunk",42,122,p);return Math.hypot(x-30,y-168)};
    check(air(.85)>1.25&&air(1)<.85,"Mire King's throat sac does not fill and empty "+[.85,1].map(air));
    check(reach(.85)<reach(0)&&reach(1)>reach(0)*1.3,"Mire King's hind legs do not fold and spring "+[0,.85,1].map(reach));
    const e=makeEnemy(true,"mire_king");
    for(const move of ["pounce","slam"]){e.move=move;for(const pose of [0,.5,1])check(!actorShift(e,pose,0,false).f,"Mire King leaves the ground in "+move)}
  }
  { // ART-68: Frost Harrow's four feet stay flat on the ground through idle, walk, strike, hits and defeat, its legs stay in their sockets, nothing sinks below, and its near rake lifts, then comes down and drags back
    const c=RIG.chars.frost_harrow,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const feet={hind:[36,70,138],back:[80,92,136],fore:[124,112,140],front:[164,132,134]};
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      for(const [k,[x,hx,hy]] of Object.entries(feet)){
        const sole=[-13,20].map(d=>at("foot_"+k,x+d,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven harrow leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const rest=[["rake",225,98],["rake",207,107],["rake",207,90],["rake",204,72],["rake",198,54],["rake_far",232,176],["rake_far",213,176],["elbow_far",186,166],["trunk",82,167],["trunk",54,164],["skirt",98,157],["skirt",58,160],["beard",164,154],["jaw",196,139]].map(q=>at(...q,p)[1]);
      check(Math.max(...rest)<=188,"Harrow sinks below its feet "+JSON.stringify({...p,rest}));
    }
    const tooth=beat=>at("rake",207,107,{clip:"strike",t:0,amp:0,wind:.45,beat,hold:1});
    check(tooth(.85)[1]<tooth(0)[1]-15&&tooth(1)[1]>tooth(0)[1]+25&&tooth(1.18)[0]<tooth(1)[0]-15,"Frost Harrow's rake does not lift, fall and drag "+[0,.85,1,1.18].map(tooth));
  }
  { // ART-62: Gale Chimera's four paws stay flat on the ground through idle, walk, strike, hits and defeat, its legs stay in their sockets, nothing sinks below, its wings rise and beat and its neck coils and whips out
    const c=RIG.chars.gale_chimera,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const feet={hind:[48,60,128],back:[87,92,126],fore:[125,122,122],front:[161,148,123]};
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      for(const [k,[x,hx,hy]] of Object.entries(feet)){
        const sole=[-12,23].map(d=>at("foot_"+k,x+d,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven chimera leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const rest=[["plume",2,152],["plume",3,96],["hand",10,64],["wing",22,92],["wing",44,113],["wing",70,101],["trunk",126,154],["trunk",148,146],["jaw",176,95],["jaw",196,97],["tusk",201,99]].map(q=>at(...q,p)[1]);
      check(Math.max(...rest)<=188,"Chimera sinks below its paws "+JSON.stringify({...p,rest}));
    }
    const tip=beat=>at("hand",24,14,{clip:"strike",t:0,amp:0,wind:.45,beat,hold:1})[1],skull=beat=>at("head",208,54,{clip:"strike",t:0,amp:0,wind:.45,beat,hold:1})[0];
    check(tip(.85)<tip(0)-15&&tip(1)>tip(0)+15,"Gale Chimera's wings do not rise and beat "+[0,.85,1].map(tip));
    check(skull(.85)<skull(0)-15&&skull(1)>skull(0)+15,"Gale Chimera's neck does not coil and whip "+[0,.85,1].map(skull));
    const e=makeEnemy(true,"gale_chimera");
    for(const move of ["pounce","dash"]){e.move=move;for(const pose of [0,.5,1])check(!actorShift(e,pose,0,false).f,"Gale Chimera leaves the ground in "+move)}
  }
  { // ART-67: Abyss Leviathan's chest and tail pad stay flat on the ground through idle, walk, snap, hits and defeat, the arch stays seated in the chest, nothing sinks below, the jaws open and shut and the fins rise and beat
    const c=RIG.chars.abyss_leviathan,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      const base=[["pad",14],["pad",30],["chest",92],["chest",138]].map(([k,x])=>at(k,x,188,p)[1]),[x,y]=at("hump_2",98,156,p);
      const rest=[["fluke",-18,174],["fin",106,184],["fin",74,170],["fin_far",188,183],["fin_far",209,162],["barbel",198,160],["jaw",212,120],["jaw",192,128],["head",213,78],["gill_2",66,112]].map(q=>at(...q,p)[1]);
      check(base.every(y=>Math.abs(y-188)<.05)&&Math.hypot(x-98,y-156)<2&&Math.max(...rest)<=188,"Uneven leviathan base "+JSON.stringify({...p,base,x,y,rest}));
    }
    const hit=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),gape=beat=>Math.hypot(...at("jaw",216,112,hit(beat)).map((n,i)=>n-at("head",213,76,hit(beat))[i]));
    const fin=beat=>at("fin",64,146,hit(beat))[1],snout=beat=>at("head",213,76,hit(beat))[0];
    check(gape(.95)>gape(0)+15&&gape(1)<gape(0)-8,"Leviathan's jaws do not open and shut "+[0,.95,1].map(gape));
    check(fin(.85)<fin(0)-30&&fin(1)>fin(0)-3,"Leviathan's fin does not rise and beat "+[0,.85,1].map(fin));
    check(snout(.85)<snout(0)-15&&snout(1)>snout(0)+15,"Leviathan's neck does not coil and whip "+[0,.85,1].map(snout));
    const e=makeEnemy(true,"abyss_leviathan");
    for(const move of ["pounce","slam"]){e.move=move;for(const pose of [0,.5,1])check(!actorShift(e,pose,0,false).f,"Leviathan leaves the ground in "+move)}
  }
  { // ART-70: Tempest Hydra's four paws stay flat on the ground through idle, walk, bites, wave, hits and defeat, its legs stay in their sockets and nothing sinks below. The slim head bites on the first beat and the heavy one on the second, and both rear and fall together in the wave
    const c=RIG.chars.tempest_hydra,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    const strike=(beat,restBone)=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1,restBone});
    const legs={hind:[31,40,146],back:[64,70,148],fore:[97,100,148],front:[130,124,148]};
    for(let i=0;i<=80;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.085,amp:0,wind:.45});
      for(const act of ["anvil_head","trunk"])poses.push(strike(i*.025,act));
      poses.push({clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/80},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/80});
    }
    for(const p of poses){
      for(const [k,[x,hx,hy]] of Object.entries(legs)){
        const sole=[-11,14].map(d=>at("foot_"+k,x+d,188,p)[1]),[u,v]=[at("thigh_"+k,hx,hy,p),at("trunk",hx,hy,p)];
        check(sole.every(y=>Math.abs(y-188)<.05)&&Math.hypot(u[0]-v[0],u[1]-v[1])<2,"Uneven hydra leg "+JSON.stringify({...p,k,sole,u,v}));
      }
      const low=[["anvil_jaw",160,146],["anvil_jaw",185,148],["anvil_jaw",208,144],["fork_jaw",150,58],["prong",2,60]].map(q=>at(...q,p)[1]);
      check(Math.max(...low)<189.5,"Hydra sinks below its paws "+JSON.stringify({...p,low}));
    }
    const gape=(h,x,y,b,act="anvil_head")=>at(h+"_jaw",x,y,strike(b,act))[1]-at(h+"_head",x,y,strike(b,act))[1];
    const fork=b=>gape("fork",150,50,b),anvil=b=>gape("anvil",205,130,b),nose=(k,x,y,b,act="anvil_head")=>at(k,x,y,strike(b,act));
    check(fork(.93)>10&&fork(1)<0,"The slim jaw does not shut on the first beat "+[.93,1].map(fork));
    check(anvil(1.2)>8&&anvil(1.28)<0,"The heavy jaw does not shut on the second beat "+[1.2,1.28].map(anvil));
    check(nose("fork_head",150,45,1)[0]>nose("fork_head",150,45,.85)[0]+70&&nose("anvil_head",215,120,1.28)[0]>nose("anvil_head",215,120,1.15)[0]+40,"Hydra heads do not lunge in turn");
    for(const q of [["fork_head",150,45],["anvil_head",215,120]])check(nose(...q,.85,"trunk")[1]<nose(...q,0,"trunk")[1]-20&&nose(...q,1,"trunk")[1]>nose(...q,0,"trunk")[1]+30,"Hydra heads do not rear and fall together "+q);
    const e=makeEnemy(true,"tempest_hydra");e.x=G.hx+heroReach(e)-2;e.seed=0;
    check(Math.abs(e.size*180-6*(RIG.master.ground[1]-rigPt("samurai","bar")[1]))<2,"Hydra size changed "+e.size); // 180 is the bar height of the art before ART-70
    const acts=[1,2,3].map(()=>{e.ritual=false;beginAttack(e);return e.restNeck});
    check(acts.join()==="anvil_head,anvil_head,trunk","Hydra acts "+acts);
    e.cycle=0;beginAttack(e);
    check(Math.abs(1+(e.hits[1]-e.wind)/(e.end-e.wind)-1.28)<.01,"Hydra's second bite is off its beat "+JSON.stringify([e.hits,e.end]));
    for(const hit of e.hits){const p=strikePoint(e,hit);check(p.x<=heroFront()&&limbCredit(e)<40,"Hydra bite stops short of the hero "+JSON.stringify({p,front:heroFront(),credit:limbCredit(e)}))}
    for(const pose of [-1,-.5,0,.5,1])check(!actorShift({...e,style:"slam"},pose,0,false).f,"Tempest Hydra leaves the ground");
  }
  { // ART-69: Blood Harbinger's two feet stay level at one height through idle, walk, dive, hits and defeat with nothing below them, its wings rise and sweep, its bare neck folds and reaches out, and its bill opens and shuts
    const c=RIG.chars.blood_harbinger,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose),poses=[];
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      const sole=[["foot_near",74],["foot_near",101],["foot_far",136],["foot_far",163]].map(([k,x])=>at(k,x,188,p)[1]),low=Math.max(...sole);
      const rest=[["hand",-12,40],["hand",-14,68],["hand",-8,95],["elbow",4,118],["elbow",18,138],["elbow",36,150],["arm",58,142],["arm",78,146],["tail",30,158],["tail",42,176],["tail",62,182],["gut",121,175],["gut",128,160],["drape",174,113],["drape",164,119],["jaw",199,71],["head",208,78],["toes_near",137,188],["toes_far",199,188]].map(q=>at(...q,p)[1]);
      check(low-Math.min(...sole)<=.8&&Math.max(...rest)<=low+.8,"Uneven harbinger talons "+JSON.stringify({...p,sole,rest}));
    }
    const strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),wing=beat=>at("hand",-12,40,strike(beat))[1],bill=beat=>at("head",208,78,strike(beat)),gape=beat=>Math.hypot(...[0,1].map(i=>bill(beat)[i]-at("jaw",199,71,strike(beat))[i]));
    check(wing(.85)<wing(0)-25&&wing(1)>wing(0)+15,"Blood Harbinger's wings do not rise and sweep "+[0,.85,1].map(wing));
    check(bill(.85)[0]<bill(0)[0]-15&&bill(1)[0]>bill(0)[0]+20&&gape(.93)>gape(1)+8,"Blood Harbinger's neck does not fold, reach and bite "+[0,.85,1].map(bill)+" "+[.93,1].map(gape));
  }
  { // ART-60: Storm Roc's two feet stay level at one height through idle, walk, stoop, hits and defeat with nothing below them, its wings rise and beat and the talons open and grip
    const c=RIG.chars.storm_roc,at=(k,x,y,pose)=>RigDetail.point(c,k,[x,y],pose)[1],poses=[];
    for(let i=0;i<40;i++){
      for(const clip of ["idle","walk"])poses.push({clip,t:i*.17,amp:0,wind:.45});
      poses.push({clip:"strike",t:i*.17,amp:0,wind:.45,beat:i*.05,hold:1},{clip:"idle",t:i*.17,amp:0,wind:.45,stagger:i/39},{clip:"idle",t:i*.17,amp:0,wind:.45,fall:i/39});
    }
    for(const p of poses){
      const sole=[["foot_near",70],["foot_near",98],["foot_far",144],["foot_far",172]].map(([k,x])=>at(k,x,188,p)),low=Math.max(...sole);
      const rest=[["hand",2,27],["hand",2,50],["hand",8,72],["elbow",16,92],["elbow",28,108],["elbow",44,119],["arm",61,127],["arm",80,132],["tail",6,142],["tail",24,166],["jaw",198,92],["head",208,90],["toes_near",125,188],["toes_far",199,188]].map(q=>at(...q,p));
      check(low-Math.min(...sole)<=.8&&Math.max(...rest)<=low+.8,"Uneven roc talons "+JSON.stringify({...p,sole,rest}));
    }
    const strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),tip=beat=>at("hand",2,27,strike(beat)),toe=beat=>at("toes_near",125,188,strike(beat))-at("foot_near",98,188,strike(beat));
    check(tip(.85)<tip(0)-25&&tip(1)>tip(0)+25,"Storm Roc's wings do not rise and beat "+[0,.85,1].map(tip));
    check(toe(.85)<-8&&Math.abs(toe(1.07))<1,"Storm Roc's talons do not open and grip "+[.85,1.07].map(toe));
  }
  G.enemies=[];
  return out;
}

// Drive the same relative URLs used by a GitHub Pages project deployment.
// Real page loads, so recovery is checked against what is actually on disk.
async function graveRecovery(page, base) {
  const load = async path=>{
    await page.goto(base+path);
    await page.waitForFunction(()=>window.__G && RIG.ready, null, {timeout:90000});
  };
  const setup = await page.evaluate(async ()=>{
    const {check,step,until} = bot;
    const [w1,w2,w3] = RIG.manifest.slots.weapon.filter(id=>locked("weapon",id)&&!chapterPiece("weapon",id)&&!RARES[id]);
    const wing = RIG.manifest.flight.find(id=>RIG.manifest.slots.armour.includes(id)&&!chapterPiece("armour",id));
    for(const id of [w1,w2,w3])S.own["weapon|"+id]=1;
    S.own["armour|"+wing]=1;S.best=5000;
    await Promise.all([w1,w2,w3,wing].map(rigLoad));
    const wear=(weapon,armour)=>{S.look=lookSanitize({...S.look,weapon,armour});S.fresh={};renderLook()};
    const bury=at=>{G.dist=at;buryGear();G.nextSpawn=G.nextBoss=Infinity};
    const own=JSON.stringify(S.own);
    G.nextSpawn=G.nextBoss=Infinity;
    until(()=>G.hs==="home");
    // Two deaths before recovery: walking picks up the near grave only.
    wear(w2,wing);S.backup.weapon=w1;bury(1300);bury(1200);
    check(S.graves.length===2&&S.look.weapon==="samurai"&&!S.look.armour,"Stacked graves");
    G.dist=1199.9;step();step();
    check(S.graves.length===1&&S.graves[0].id===1&&G.dist<1202,"Near grave not recovered");
    check(S.fresh["weapon|"+w1]&&!S.fresh["weapon|"+w2]&&S.look.weapon==="samurai"&&S.backup.weapon===w1,"Wrong piece or forced re-equip");
    $(`#look .card[data-slot=weapon][data-id=${w1}]`).click();
    check(S.look.weapon===w1&&$(`#look .card[data-slot=weapon][data-id=${w2}]`).disabled,"Re-equip");
    // A lunge past the marker still counts, and a repeat does nothing.
    G.dist=1310;step();
    check(!S.graves.length&&S.fresh["armour|"+wing],"Overshoot missed");
    const text=localStorage.getItem(KEY);S.fresh={};recoverGraves();
    check(!Object.keys(S.fresh).length&&localStorage.getItem(KEY)===text,"Recovered twice");
    // Coincident graves open together, also for a flying hero.
    wear(w2,null);S.backup={};bury(1500);wear(w3,null);bury(1500);
    wear(w1,wing);for(let i=0;i<30;i++)step();
    check(G.lift>.5&&lookSanitize({weapon:w2}).weapon!==w2,"Flight fixture");
    G.dist=1500;step();
    check(!S.graves.length&&S.fresh["weapon|"+w2]&&S.fresh["weapon|"+w3]&&S.look.armour===wing,"Coincident graves");
    check(JSON.stringify(S.own)===own,"Ownership changed");
    // Repeated boss deaths: each grave opens before the boss locks the lane, with one pending slot and no extra rewards.
    S.graves=[];S.fresh={};S.chapter=chapterState();
    const marks=S.chapter.marks,beast=JSON.stringify(S.beast);
    for(let n=0;n<2;n++){
      wear(n?w3:w2,null);
      G.dist=n?25499.9:25500;G.nextBoss=25500;
      if(n){
        check(S.graves.length===1,"Boss grave lost");
        let locked=false;const spawn=spawnEncounter;
        spawnEncounter=dt=>{if(G.dist>=25500&&S.graves.length)locked=true;spawn(dt)};
        until(()=>G.enemies.some(e=>e.boss));spawnEncounter=spawn;
        check(!locked&&!S.graves.length,"Lane locked before recovery");
      }else until(()=>G.enemies.some(e=>e.boss));
      check(S.chapter.pending===25500&&S.chapter.cleared===0,"Pending boss");
      G.dist=25506;buryGear();G.enemies=[];G.nextSpawn=Infinity;G.nextBoss=nextBossAt(G.dist);
      check(S.graves.length===1&&S.graves[0].dist===25500&&G.dist===25300&&G.nextBoss===25500,"Boss retry");
    }
    check(S.chapter.marks===marks&&JSON.stringify(S.beast)===beast&&!S.chapter.pickups.length,"Recovery paid a reward");
    // Leave a grave just ahead for the reload checks.
    S.chapter=chapterState();S.graves=[];wear(w2,wing);S.backup={weapon:w1};bury(1300);
    S.dist=G.dist=1299;save();
    return {key:KEY,w1,w2,wing,own};
  });
  // Close before the crossing: the grave is still there and still reserved.
  await load("");
  await page.evaluate(({w1,w2})=>{
    bot.check(S.graves.length===1&&S.graves[0].dist===1300&&S.look.weapon===w1&&buried("weapon",w2),"Grave lost on close");
  },setup);
  // Practice never opens it.
  const before = await page.evaluate(()=>localStorage.getItem(KEY));
  await load("?practice=dusk_wyrm");
  await page.evaluate(before=>{
    G.dist=5000;S.graves=[{id:9,dist:1,gear:["weapon|x"]}];bot.step();
    bot.check(S.graves.length===1&&localStorage.getItem(KEY)===before,"Practice opened a grave");
  },before);
  // Close with the hero already on the marker but the pickup unsaved: the reload finishes it once.
  await page.evaluate(([key,text])=>{const j=JSON.parse(text);j.dist=1300;localStorage.setItem(key,JSON.stringify(j))},[setup.key,before]);
  await load("");
  await page.evaluate(({w1,w2,wing,own})=>{
    bot.step();
    const s=load();
    bot.check(!S.graves.length&&!s.graves.length&&s.dist>=1300,"Reload at the marker");
    bot.check(s.fresh["weapon|"+w2]&&s.fresh["armour|"+wing]&&s.look.weapon===w1&&JSON.stringify(s.own)===own,"Reload gear");
    S.fresh={};save();
  },setup);
  await load("");
  await page.evaluate(()=>{
    bot.step();
    bot.check(!S.graves.length&&!Object.keys(S.fresh).length&&S.graveId>0,"Second reload repeated the pickup");
  });
  // Live deaths in a campaign save: the game spawns the foes and their blows kill the hero, with a real reload after each.
  await page.evaluate(({key,w1,w2,wing})=>{
    S.look=lookSanitize({...S.look,weapon:w2,armour:wing});S.backup={weapon:w1};S.best=25499;S.chapter=chapterState();
    S.dist=G.dist=25499;save();
    localStorage.setItem("test_save",localStorage.getItem(key));resetting=true;
  },setup);
  const reload = async ()=>{ // the page writes on close, so the copy goes back over it
    await page.evaluate(key=>localStorage.setItem(key,localStorage.test_save),setup.key);
    await load("");
  };
  await reload();
  const first = await page.evaluate(({w1,w2,wing})=>{
    const {check,until} = bot;
    G.nextSpawn=Infinity;
    until(()=>G.enemies.some(e=>e.boss)&&S.chapter.pending===25500);
    G.hp=1;until(()=>G.dead>0,30);
    const text=localStorage.getItem(KEY),s=JSON.parse(text);
    check(JSON.stringify(s.graves.map(g=>[g.dist,g.gear]))===JSON.stringify([[25500,["weapon|"+w2,"armour|"+wing]]]),"Boss death "+JSON.stringify(s.graves));
    check(s.dist===25300&&G.dist===25300&&s.chapter.pending===25500&&!s.chapter.cleared&&G.nextBoss===25500,"Boss retry state");
    check(s.look.weapon===w1&&!s.look.armour&&$("#toast").textContent.includes("25500 m"),"Backup or toast");
    until(()=>!G.dead&&G.hs==="home");check(G.hp===stats.maxHp&&S.look.weapon===w1,"Respawn");
    localStorage.test_save=localStorage.getItem(KEY);resetting=true;
    return s.graves[0].id;
  },setup);
  await reload();
  const second = await page.evaluate(({first,w1,w2,wing,own})=>{
    const {check,until} = bot;
    check(S.graves.length===1&&S.chapter.pending===25500&&G.nextBoss===25500&&G.dist<25400,"Reload after a boss death");
    G.hp=1;until(()=>{G.hp=Math.min(G.hp,1);return G.dead>0},60);
    const s=load(),[old,next]=s.graves,at=next?.dist;
    check(s.graves.length===2&&old.id===first&&old.dist===25500&&next.id===first+1&&next.gear.join()==="weapon|"+w1,"Stacked death "+JSON.stringify(s.graves));
    check(at>25200&&at<25500&&s.dist===at-200&&s.look.weapon==="samurai"&&s.chapter.pending===25500,"Stacked retry");
    // A build without graves only reads ownership, so every reserved piece is wearable again.
    const live=S;
    S=JSON.parse(localStorage.getItem(KEY));S.graves=[];
    const back=lookSanitize({...S.look,weapon:w2,armour:wing});
    check(back.weapon===w2&&back.armour===wing&&lookSanitize({weapon:w1}).weapon===w1&&JSON.stringify(S.own)===own,"Rollback");
    S=live;until(()=>!G.dead);
    localStorage.test_save=localStorage.getItem(KEY);resetting=true;
    return at;
  },{...setup,first});
  await reload();
  return page.evaluate(({second,w1,w2,wing,own})=>{
    const {check,until} = bot;
    check(S.graves.length===2&&G.dist<second-150,"Reload after stacked deaths");
    G.nextSpawn=Infinity;
    until(()=>S.graves.length===1,60);
    check(G.dist>=second&&G.dist<second+3&&S.fresh["weapon|"+w1]&&!S.fresh["weapon|"+w2],"Near grave first");
    let locked=false;const spawn=spawnEncounter;
    spawnEncounter=dt=>{if(G.dist>=25500&&S.graves.length)locked=true;spawn(dt)};
    until(()=>G.enemies.some(e=>e.boss),60);spawnEncounter=spawn;
    const s=load();
    check(!locked&&!s.graves.length&&s.fresh["weapon|"+w2]&&s.fresh["armour|"+wing]&&s.look.weapon==="samurai","Boss grave");
    check(s.chapter.pending===25500&&!s.chapter.cleared&&JSON.stringify(s.own)===own,"Boss state after recovery");
    return {issued:S.graveId,second};
  },{...setup,second});
}

// REG-23: every enemy names its region in rig.json, and stands in that region's lists only. Chapter bosses have none.
function regionHomes() {
  const combat=RIG.manifest.combat, lists=REGIONS.map(r=>({small:r.foes,big:Object.values(r.bosses)}));
  for (const [size,ids] of Object.entries(RIG.manifest.enemies)) for (const id of ids) {
    const c=combat[id]; if (c.chapter) continue;
    bot.check(Number.isInteger(c.region) && c.region>=1 && c.region<=9, id+" has no region");
    const listed=lists.flatMap((l,i)=>l[size].includes(id)?[i+1]:[]), want=c.region<=REGIONS.length?String(c.region):"";
    bot.check(String(listed)===want, id+" is region "+c.region+" but listed in "+(listed.join()||"none"));
    bot.check(!want || !c.held, id+" is held in a converted region");
  }
  const at=id=>combat[id]?.region;
  for (const r of REGIONS) for (const id of [...r.foes,...Object.values(r.bosses)]) bot.check(combat[id], "Unknown enemy "+id);
  for (const p of REGION_POOLS) {
    const n=REGIONS.findIndex(r=>p.from<r.end)+1;
    for (const id of p.foes) bot.check(at(id)===n, id+" (region "+at(id)+") in the region "+n+" pool at "+p.from);
    for (const id of [...p.fodder,...p.swarm]) bot.check(at(id)<=n, id+" (region "+at(id)+") follows in region "+n+" at "+p.from);
  }
}

async function smoke(page, base) {
  const ready = ()=>page.waitForFunction(()=>window.__G && RIG.ready, null, {timeout:90000});
  const gear = [["body","sol"],["body","iona"],["helmet","relic_moon_hare"],["armour","relic_ghost_lantern"]];
  await page.evaluate(async pieces=>{
    for (const [slot,id] of pieces) S.own[slot+"|"+id] = 1;
    await Promise.all(pieces.map(([,id])=>rigLoad(id)));
    renderLook();
    $("#gearTab").click();
    for (const [slot,id] of pieces) {
      $(`#look button[data-slot="${slot}"][data-id="${id}"]`).click();
      bot.check(S.look[slot] === id, "Could not equip " + id);
      bot.step();
    }
    save();
  }, gear);
  await page.reload();
  await ready();
  await page.evaluate(regionHomes);
  const saved = await page.evaluate(()=>{
    bot.check(S.look.body === "iona" && S.look.helmet === "relic_moon_hare" &&
      S.look.armour === "relic_ghost_lantern", "Lost gear on reload");
    return localStorage.getItem(KEY);
  });
  await page.goto(base+"?practice=dusk_wyrm");
  await ready();
  await page.evaluate(saved=>{
    bot.until(()=>G.enemies[0]?.rig === "dusk_wyrm");
    bot.tap("#atk");
    bot.step();
    save();
    bot.check(saved && localStorage.getItem(KEY) === saved, "Practice changed the save");
  }, saved);
  // Compare the studio's selected actor with actual campaign spawn sizes.
  const scales = await page.evaluate(()=>Object.fromEntries(
    Object.entries(RIG.manifest.enemies).flatMap(([pool,ids])=>
      ids.map(id=>[id, makeEnemy(pool==="big",id).size]))));
  // Practice is the reference for the studio's fixed stats.
  const fixedStats = await page.evaluate(()=>Object.fromEntries(Object.entries(RIG.manifest.enemies).flatMap(([pool,ids])=>
    ids.map(id=>{const e=makeEnemy(pool==="big",id);return [id,[e.maxHp,e.dmg]]}))));
  await page.goto(base+"rig/");
  await page.waitForSelector("#look .card[data-id=iona]", {state:"attached"});
  await page.evaluate(([expected,fixedStats])=>{
    for (const [id,scale] of Object.entries(expected)) {
      foe.value=id;
      battleReset();
      if (B.id !== id || Math.abs(B.sc-scale)>1e-6 || !Number.isFinite(B.sc))
        throw Error(id+" preview scale "+B.sc+" vs campaign "+scale);
      const fixed=fixedStats[id];
      if (B.fMax !== fixed[0] || Math.round(B.fDmg) !== fixed[1])
        throw Error(id+" preview stats "+B.fMax+"/"+B.fDmg+" vs Practice "+fixed);
    }
  },[scales,fixedStats]);
  // A finished hero is past level 99 and, with every row full, past the caps.
  await page.evaluate(()=>{
    const type=(el,v)=>{el.value=v;el.dispatchEvent(new Event("change",{bubbles:true}))};
    document.querySelector("#smax").click();
    type(document.querySelector("#lvl"),800);
    const capped=calc().dmg, str=document.querySelector("#stats .row input");
    type(str,+str.value+40);
    if (+document.querySelector("#free").textContent<0 || !(calc().dmg>capped)) throw Error("Sandbox cannot set up a finished hero");
  });
  await page.goto(base+"world/");
  await page.waitForFunction(()=>document.querySelector("#biome")?.options.length && document.querySelector("#location").textContent);
  return {gear:gear.map(([,id])=>id), reload:true, practice:true, previewSizes:Object.keys(scales).length, fixedStats:Object.keys(fixedStats).length, studios:["rig","world"]};
}

const bosses = {
  dragon: {rig:"dusk_wyrm", expectedHeight:5},
  knight: {rig:"wraith_knight", expectedHeight:4},
  eye: {rig:"hollow_gaze", expectedHeight:5},
  angel: {rig:"veiled_seraph", expectedHeight:6}
};
async function rarities(){
  const {check}=bot;
  const ids=RIG.manifest.slots.armour.filter(id=>locked("armour",id)&&!chapterPiece("armour",id)&&!RARES[id]).slice(0,5);
  for(const p of Object.values(CHAPTER_GEAR))p.released=false;
  S.best=12000;S.chapter.cleared=4;
  const legacy=gearStats("armour","aether_seraph");
  check(legacy.r===3&&RARITY.length===9,"Legacy tier");
  for(const [i,id] of ids.entries()){
    const key="armour|"+id;
    CHAPTER_GEAR[key]={world:1,ordinal:i+1,tier:4+i,released:i!==4};
    delete gearCache[key];
    const st=gearStats("armour",id);
    check(st.r===4+i&&Object.keys(st.fx).length===3&&st.fx.guard<.2,"Budget");
    check(gate("armour",id)===Infinity,"Generic drop leak");
  }
  renderLook();
  check($("#look").querySelectorAll(".tier").length===4,"Release gate");
  const id=ids[0];awardGear("armour",id);
  S.look.armour=id;delete S.fresh["armour|"+id];awardGear("armour",id);
  check(!S.fresh["armour|"+id]&&calc().maxHp>40,"Duplicate or missing bonus");
  save();check(load().look.armour===id,"Equipped item lost");
  for(const slot of LOOK_OPT)for(const item of RIG.manifest.slots[slot])if(!chapterPiece(slot,item))S.own[slot+"|"+item]=1;
  S.best=1e9;dropGear(true);dropGear(false);
  check(!G.loot.length,"Exclusive drop leaked");
  return RARITY.map(t=>t.n);
}

async function forms(){
  const {check}=bot;
  const id="caldera_regent",key="armour|"+id;
  await rigLoad(id);
  CHAPTER_GEAR[key]={world:1,ordinal:6,tier:8,released:true};
  S.own[key]=1;S.look.armour=id;
  const e=makeEnemy(true,"ogre_brute");
  G.enemies=[e];G.hp=10;G.hs="home";G.hx=HX;
  stats.moves={laststand:1,barrage:1};stats.crit=0;
  useMove("storm");check(!G.form,"Unlearned form");
  useMove("laststand");check(G.hp>10&&G.form.left===4,"Heal lost");
  const first=G.form;
  updateForm(1);useMove("laststand");
  check(G.form===first&&first.left===3,"Rejected cast refreshed");
  useMove("barrage");check(G.form!==first&&G.form.left===4,"Refresh");
  paused=true;bot.step(2);paused=false;
  check(G.form.left===4,"Pause");
  await new Promise(resolve=>setTimeout(resolve,450));
  check(G.form.charged&&G.form.left===4,"Multi-hit triggered echo");
  save();check(!load().form,"Form persisted");
  e.plate=1;e.hp=1000;G.buff=0;stats.dmg=20;
  heroHit(e,2);
  check(!G.form.charged&&!e.plate&&e.hp<994,"Finisher echo");
  updateForm(4.1);check(!G.form,"Expiry");
  startForm();S.look.armour=null;updateForm(0);
  check(!G.form,"Swap carried form");
  S.look.armour=id;startForm();e.hp=1;heroHit(e,2);
  check(!G.form&&S.beast[e.rig]===1,"Lethal echo");
  startForm();check(!G.form,"Empty encounter");
  return {cooldown:G.cd.barrage};
}

async function chapterRewards(){
  const {check}=bot;
  const ids=RIG.manifest.slots.armour.filter(id=>locked("armour",id)&&!chapterPiece("armour",id)&&!RARES[id]).slice(0,7);
  for(const p of Object.values(CHAPTER_GEAR))p.released=false;
  for(const [i,id] of ids.entries()){
    const key="armour|"+id;
    CHAPTER_GEAR[key]={world:i===6?2:1,ordinal:i>=5?6:i+1,tier:i>=5?8:4,released:true};
    delete gearCache[key];
  }
  const e={chapterKey:"W1",rig:"ogre_brute"},sig="armour|"+ids[5];
  Math.random=()=>.99;
  for(let n=1;n<=5;n++){
    beastLog(e);
    const saved=load();
    check(saved.beast[e.rig]===n&&saved.chapter.marks===3*n,"Kill and marks");
    check(!!saved.own[sig]===(n===5)&&!saved.own["armour|"+ids[6]],"Wrong signature");
    check(G.loot.length===(n===5?2:1),"Drop count");
    G.loot=[];S=saved;showChapterLoot();
    check(G.loot.length===saved.chapter.pickups.length,"Lost visual");
    for(const l of G.loot)lootGet(l);
    G.loot=[];check(!load().chapter.pickups.length,"Pickup persisted");
  }
  beastLog(e);
  check(S.chapter.marks===19&&!G.loot.length,"Exhausted family");
  chapterReward({chapterKey:"L1"},1);
  check(S.chapter.marks===20,"Lesser mark");
  Math.random=()=>0;chapterReward({chapterKey:"W2"},1);
  check(S.own["armour|"+ids[6]],"Winning roll");
  return {wins:S.beast[e.rig]};
}

async function purchases(){
  const {check}=bot;
  const slot="armour",ids=RIG.manifest.slots.armour.filter(id=>locked(slot,id)&&!chapterPiece(slot,id)&&!RARES[id]).slice(0,6);
  for(const [i,id] of ids.entries()){
    const key=slot+"|"+id;
    CHAPTER_GEAR[key]={world:1,ordinal:i+1,tier:4,released:true,foreshadow:i<3};
    delete gearCache[key];
  }
  const [id,other]=ids;
  check(!chapterPrice(slot,id),"Early sale");
  S.best=23000;
  check(ids.map(id=>chapterPrice(slot,id)).join()==="4,6,8,0,0,0","Invalid prices");
  check(!buyChapterGear(slot,id),"Insufficient balance");
  S.chapter.marks=10;renderLook();
  const offer=$("#look").querySelector("button.offer[data-id="+id+"]");
  window.confirm=()=>false;offer.click();
  check(S.chapter.marks===10&&locked(slot,id),"Preview spent marks");
  window.confirm=()=>true;offer.click();
  check(!buyChapterGear(slot,id)&&load().chapter.marks===6&&load().own[slot+"|"+id],"Double spend");
  lootSpawn(slot,other,HX,false);
  check(!buyChapterGear(slot,other)&&S.chapter.marks===6,"In-flight drop charged");
  lootFlush();check(!chapterPrice(slot,other),"Owned item still for sale");
  return {marks:S.chapter.marks};
}

async function discovery(){
  const {check}=bot;
  const id="ogre_brute",key="armour|caldera_regent";
  CHAPTER_RIGS.W1=id;
  for(const p of Object.values(CHAPTER_GEAR))p.released=false;
  CHAPTER_GEAR[key]={world:1,ordinal:6,tier:8,released:true};
  S.beast={};$("#beastBtn").click();
  check(!$("#beast img[data-id=ogre_brute]")&&!$("#beast .record"),"Spoiler");
  S.beast[id]=4;renderBeast();
  const record=()=>$("#beast .record").textContent;
  check(record().includes("next win")&&record().includes("endless road"),"Missing protection");
  S.own[key]=1;renderBeast();
  check(record().includes("Signature owned")&&!$("#beast button, #beast a"),"Picker or wrong ownership");
  $("#gearTab").click();check(!$("#beast").classList.contains("on"),"Trapped in Bestiary");
  return {owned:true};
}

async function quarryWeapons(){
  const {check}=bot;
  const ids=["quarry_blade","pillar_lance","fault_axe"];
  const e=makeEnemy(true,"ogre_brute");
  await Promise.all([...ids,"dawn_buckler"].map(rigLoad));
  S.look.shield="dawn_buckler";G.hs="home";G.hx=HX;
  const lengths=[];
  for(const id of ids){
    check(locked("weapon",id)&&gate("weapon",id)===Infinity,"Released weapon");
    S.look.weapon=id;
    const profile=WEAPON_COMBAT[id];
    check(RIG.manifest.tips[id]&&weaponExchange(profile.style).length===3,"Missing profile");
    lengths.push(heroReach(e));
    G.stamina=120;G.hs="home";G.lastTap=-9;G.chainT=0;
    attackTap();render();
    check(G.stamina===100&&G.lunge>0,"Miss charge");
    e.plate=1000;e.breakable=true;
    heroHit(e,2);
    check(!e.breakable&&e.plate<1000,"Contact");
  }
  check(lengths[1]>lengths[0],"Short lance");
  e.plate=100;
  const damage=plateHit(e,10,WEAPON_COMBAT.fault_axe.plate);
  check(e.plate===86&&damage===5,"Cleave amplified HP damage");
  const lead=makeEnemy(false,"ghoul");
  lead.x=e.x-25;G.enemies=[lead,e];
  const hp=e.hp,wear=Math.max(1,Math.round(stats.dmg*.45));
  followThrough(lead,WEAPON_COMBAT.pillar_lance);
  check(e.plate===86-wear&&e.hp===hp-Math.max(1,Math.round(wear*.5)),"Piercing plate contact");
  return lengths;
}

function mute() {
  const {check} = bot;
  const store = o => ({getItem:k=>k in o?o[k]:null});
  // The bot sets the legacy key, so a legacy mute must silence both.
  let m = readMutes(()=>store({onward_mute:"1"}));
  check(m.sfx && m.music, "Legacy mute should mute both");
  m = readMutes(()=>store({}));
  check(!m.sfx && !m.music, "Fresh state should be unmuted");
  m = readMutes(()=>{ throw new Error("storage blocked"); });
  check(!m.sfx && !m.music, "Blocked storage must not throw");
  m = readMutes(()=>store({onward_mute:"1",onward_mute_music:"0"}));
  check(m.sfx && !m.music, "New keys override the legacy key");
  check(sfxMuted && musicMuted, "Page should start muted under the legacy key");
  const save = localStorage.getItem("onward_v1");
  // Other apps' music keeps playing only in the ambient session and with no media element.
  const session = {type:"auto"}, play = HTMLMediaElement.prototype.play;
  let played = 0;
  Object.defineProperty(navigator, "audioSession", {value:session, configurable:true});
  HTMLMediaElement.prototype.play = function() { played++; return play.call(this); };
  document.querySelector("#musicMute").click();
  check(!musicMuted && sfxMuted && localStorage.getItem("onward_mute_music")==="0", "Music toggle should only change music");
  document.querySelector("#sfxMute").click();
  check(!sfxMuted && localStorage.getItem("onward_mute_sfx")==="0", "SFX toggle should only change sfx");
  HTMLMediaElement.prototype.play = play;
  delete navigator.audioSession;
  check(AC && session.type==="ambient" && !played, "Game sound must mix with other apps");
  check(localStorage.getItem("onward_v1")===save, "Mutes must not touch the campaign save");
  return {sfxMuted, musicMuted, session:session.type, played};
}

function musicLogic() {
  const {check} = bot;
  const names = worldRig.biomes.map(b=>b.name);
  for (const n of [...names, ...Object.values(worldRig.waiting).map(b=>b.name)]) check(Object.hasOwn(AREA_REGION, n), "No region music for " + n);
  const regions = Object.keys(PALETTES);
  check(regions.length===9 && regions.every(r=>names.some(n=>regionOf(n)===r)), "Nine palettes, each used by an area");
  for (const n of ["No Such Place", "", undefined, null, "constructor", "__proto__"]) check(regionOf(n)==="Bandits", "Unknown area must fall back, got " + regionOf(n));
  for (const a of regions) {
    const p = PALETTES[a];
    check(p.root>0 && p.bpm>=50 && p.mode.length>=4 && p.chords.length===PHRASE, "Bad palette " + a);
    // Whatever order the route takes, the held notes of two palettes are the same or a fifth apart.
    for (const b of regions) check([0,5,7].includes(Math.round(12*Math.log2(PALETTES[b].root/p.root)+120)%12), "Unrelated keys " + a + ", " + b);
  }
  check(regions.slice(1).every(r=>PALETTES[r].drone.vol>PALETTES.Bandits.drone.vol && PALETTES[r].bpm<PALETTES.Bandits.bpm), "The first region must stay the lightest");
  check(biomeAt(0)===names[0] && names.every((n,i)=>biomeAt(World.middle(i))===n && biomeAt(World.loopFrom+worldRig.length*(names.length*5+i+.5))===names[(i+worldRig.opening.length)%names.length]), "Biome should loop");
  for (const d of [-5, NaN, undefined, 1e7]) check(names.includes(biomeAt(d)), "biomeAt must always give an area, got " + d);
  const ids = RIG.manifest.enemies.big;
  // No two bosses share a tune. Even the closest pair differs in several of its eight notes.
  let closest = 8;
  for (const a of ids) for (const b of ids) if (a<b) closest = Math.min(closest, bossTheme(a).motif.filter((d,i)=>d!==bossTheme(b).motif[i]).length);
  check(closest >= 2, "Two boss tunes are too alike, differing in " + closest + " notes");
  for (const id of ids) {
    const a = bossTheme(id), b = bossTheme(id);
    check(JSON.stringify(a)===JSON.stringify(b) && a.motif.length===8, "Boss theme not stable for " + id);
    check(a.motif.every((d,i)=>d>=0 && d<7 && d!==a.motif[i-1]) && RHYTHMS[a.rhythm] && a.bpmOffset>=-4 && a.bpmOffset<=8, "Bad theme for " + id);
  }
  check(Number.isFinite(scaleFreq(65.41,[0,1,6,7],-9)) && Math.abs(scaleFreq(100,[0,2,4,5,7,9,11],7)-200)<.01, "scaleFreq");
  const foe = (extra={}) => ({x:G.hx+100, dead:0, hp:10, maxHp:10, ...extra});
  const was = G.enemies;
  const is = list => { G.enemies = list; return musicIntensity(); };
  check(is([])==="explore", "explore");
  check(is([foe({x:G.hx+900})])==="explore", "far foe stays explore");
  check(is([foe()])==="fight", "fight");
  check(is([foe({boss:true})])==="boss", "boss");
  check(is([foe({boss:true, p2:true})])==="phase2", "phase2 flag");
  check(is([foe({boss:true, hp:2})])==="final", "final");
  check(is([foe({boss:true, dead:.5})])==="kill", "kill");
  G.enemies = was;
  return {biomes: names.length, bosses: ids.length, closest};
}

function musicBars() {
  const {check} = bot;
  const layers = (intensity, boss=null, bar=0) =>
    [...new Set(musicBar({intensity, region:"Frozen North", boss, bar}).map(e=>e.layer))].sort().join();
  check(layers("explore")==="drone,pad,pluck", "explore layers " + layers("explore"));
  check(layers("fight")==="drone,drum,pad,pluck", "fight layers " + layers("fight"));
  for (const [region, p] of Object.entries(PALETTES)) {
    const phrase = (n, intensity) => [0,1,2,3].flatMap(b => musicBar({intensity, region, boss:null, bar:n*4+b}).map(e => ({...e, at:e.at+b*4})));
    for (let n=0;n<=p.tune.phrases.length;n++) {
      const calm = phrase(n, "explore"), fight = phrase(n, "fight"), plucks = calm.filter(e=>e.layer==="pluck");
      check([...calm, ...fight].every(e=>INSTRUMENTS[e.inst]), "Unknown instrument in " + region);
      check(calm.filter(e=>e.layer==="drone").length===4 && new Set(calm.filter(e=>e.layer==="drone").map(e=>e.freq)).size===1, "The drone holds one note in " + region);
      check(plucks.length===(p.tune.phrases[n]||[]).length && plucks.length<=6, "Plucks lost or not sparse in " + region + ": " + plucks.length);
      const drums = fight.filter(e=>e.layer==="drum"), rest = a => JSON.stringify(a.filter(e=>e.layer!=="drum"));
      check(drums.length===10 && drums.every(e=>e.inst==="drum" && e.freq<=70), "Fights use slow, low war drums in " + region);
      check(rest(calm)===rest(fight), "A fight must only add drums in " + region);
      check(calm.filter(e=>e.layer==="drum").length===(p.drum.calm?4:0), "Explore drums in " + region);
    }
    check(musicBpm({intensity:"fight",region,boss:null})>p.bpm, "Fights are slightly faster in " + region);
  }
  check(layers("boss","ogre_brute")==="drone,drum,organ,theme", "boss layers " + layers("boss","ogre_brute"));
  check(layers("phase2","ogre_brute")==="drone,drum,lead,organ,theme", "phase2 layers");
  check(layers("final","ogre_brute")==="drone", "final layers " + layers("final","ogre_brute"));
  check(musicBar({intensity:"kill",region:"Frozen North",boss:"ogre_brute",bar:0}).length===0, "kill should be empty");
  for (const i of ["explore","fight","boss","phase2","final"]) for (const region of Object.keys(PALETTES)) for (const bar of [0,1,2,3,7]) {
    const ev = musicBar({intensity:i, region, boss:i==="explore"||i==="fight"?null:"ogre_brute", bar});
    for (const e of ev) check(INSTRUMENTS[e.inst] && e.at>=0 && e.at<4 && e.freq>0 && Number.isFinite(e.freq) && e.dur>0 && e.vol>0 && e.vol<.5, "Bad event " + JSON.stringify(e));
  }
  const a = JSON.stringify(musicBar({intensity:"boss",region:"Frozen North",boss:"ogre_brute",bar:2}));
  check(a===JSON.stringify(musicBar({intensity:"boss",region:"Frozen North",boss:"ogre_brute",bar:2})), "Not deterministic");
  // Every boss plays its own tune in every region, in that region's scale, and the same one in phase 2.
  const tune = (region, boss, intensity="boss") => [0,1,2,3].flatMap(bar => musicBar({intensity,region,boss,bar}).filter(e=>e.layer==="theme").map(e=>[bar*4+e.at, e.freq.toFixed(1)])).join("|");
  const ids = RIG.manifest.enemies.big;
  for (const [region, p] of Object.entries(PALETTES)) {
    check(new Set(ids.map(id=>tune(region, id))).size === ids.length, "Two bosses share a tune in " + region);
    for (const id of ids) {
      check(tune(region, id) === tune(region, id, "phase2"), "Phase 2 changed the tune of " + id);
      for (const at of tune(region, id).split("|")) {
        const hz = +at.split(",")[1], semis = 12*Math.log2(hz/p.root);
        check(hz > 150 && hz < 700 && p.mode.some(m => Math.abs(((semis-m)%12+18)%12-6) < .05), "Out of range or key: " + id + " in " + region + " " + hz);
      }
    }
    const hits = i => [0,1].flatMap(bar => musicBar({intensity:i,region,boss:i==="fight"?null:ids[0],bar}).filter(e=>e.layer==="drum")).reduce((n,e)=>n+e.vol,0);
    check(hits("fight") < hits("boss") && hits("boss") < hits("phase2"), "Drums must grow from fight to phase 2 in " + region);
  }
  const st = {region:"Frozen North", boss:"ogre_brute", bar:0};
  check(musicBpm({...st,intensity:"phase2"})>musicBpm({...st,intensity:"boss"}), "Phase 2 should be faster");
  check(musicBpm({...st,intensity:"explore",boss:null})===PALETTES["Frozen North"].bpm, "Explore uses the palette tempo");
  for (const i of ["explore","fight","boss","phase2","final","kill"]) check(musicBpm({...st,intensity:i})>=40, "Tempo floor " + i);
  return {};
}

function musicPlay() {
  const {check} = bot;
  const starts = bot.fakeAudio();
  const run = (seconds, dt=1/30) => { for (let i=0;i<seconds/dt;i++) { AC.currentTime += dt; musicUpdate(dt); } };
  const foe = () => ({x:G.hx+100, dead:0, hp:10, maxHp:10});
  G.enemies = []; G.dist = 10; G.dead = 0;
  run(8);
  check(starts.length > 0 && starts.every(Number.isFinite), "Nothing scheduled or non-finite time");
  check(starts.every(t => t <= AC.currentTime + .75), "Scheduled too far ahead");
  check(MUS.log.length >= 2 && MUS.log.every(b => b.beat % 4 === 0 && b.intensity === "explore"), "Explore bars on bar lines");
  const n0 = starts.length;
  musicUpdate(0);
  check(starts.length === n0, "A zero-length frame must schedule nothing");
  // A fight starting mid-bar must wait for the next bar line.
  G.enemies = [foe()];
  const before = MUS.log.length;
  run(.2);
  run(6);
  const after = MUS.log.slice(before);
  check(after.length && after.every(b => b.beat % 4 === 0) && after[after.length-1].intensity === "fight", "Fight bar on a bar line");
  // A new region is picked up, but only at the start of a phrase.
  const third = regionOf(worldRig.biomes[2].name), mark = MUS.log[MUS.log.length-1].beat;
  check(third !== MUS.region, "The walk must reach another region");
  G.dist = World.middle(2);
  run(20);
  const turned = MUS.log.find(b => b.beat > mark && b.region === third);
  check(turned && turned.beat % 16 === 0, "Region change " + JSON.stringify(MUS.log));
  // A boss that vanishes (death, reload) must drop back to fight or explore.
  G.enemies = [foe(), {...foe(), boss:true, rig:RIG.manifest.enemies.big[0]}];
  run(6);
  check(MUS.log[MUS.log.length-1].intensity === "boss", "Boss bar");
  // A boss fight keeps one key, even if the hero is pushed into another region.
  const key = MUS.region; G.dist = 10; run(20);
  check(regionOf(biomeAt(G.dist)) !== key && MUS.region === key, "The boss tune changed key");
  G.enemies = [];
  run(8);
  check(MUS.log[MUS.log.length-1].intensity === "explore", "Music stuck in boss state");
  // Suspended context and muted music schedule nothing and leave no backlog.
  const n1 = starts.length;
  AC.state = "suspended"; run(3);
  check(starts.length === n1, "Scheduled while suspended");
  AC.state = "running"; musicMuted = true; run(3);
  check(starts.length === n1 && musicGain.gain.value === 0, "Scheduled while muted");
  musicMuted = false; run(1);
  check(musicGain.gain.value > 0 && starts.length < n1 + 40, "Backlog after unmute");
  // Extreme distance and an unknown boss id must not break the player.
  G.dist = 1e9; G.enemies = [{...foe(), boss:true, rig:"no_such_boss"}];
  run(6);
  check(starts.every(Number.isFinite), "Non-finite start time");
  return {starts: starts.length};
}

// Renders every region palette in every state through a real OfflineAudioContext, so silence, NaN or clipping shows up without
// anyone listening, and records the cost. The method is in docs/plans/dungeon-music.md, so later music tickets can repeat it.
async function musicRender() {
  const {check} = bot;
  // RATE and REPEATS are part of the method: changing either makes numbers incomparable with the recorded baseline.
  const RATE = 44100, REPEATS = 5, PEAK_LIMIT = .8, QUIET = .001;
  const states = ["explore","fight","boss","phase2","final","kill"];
  const boss = RIG.manifest.enemies.big[2];
  // The bot freezes performance.now, but event timestamps still come from the real clock.
  const clock = () => new Event("t").timeStamp;
  const saved = {AC, NOISE, musicMuted, sfxMuted, random:Math.random, enemies:G.enemies, dist:G.dist, dead:G.dead};
  const reset = () => Object.assign(MUS, {ac:null, pos:0, next:0, region:null, pending:[], log:[], last:null});
  // `sounds` lists sound effects as [seconds, name], played through the real sfx() on top of the music. `silent` mutes the music.
  // `act(t, foe)` runs before every frame, so a clip can move from one state to the next.
  async function render(dist, intensity, secs, {rig=boss, sounds=[], silent=false, act}={}) {
    // A private generator, so drum noise and therefore the numbers do not depend on what ran before.
    let r = 17; Math.random = () => ((r = (Math.imul(r,1664525) + 1013904223) >>> 0) / 2**32);
    const ctx = new OfflineAudioContext(1, Math.round(RATE*secs), RATE);
    let now = 0;
    Object.defineProperty(ctx, "currentTime", {get:()=>now});
    Object.defineProperty(ctx, "state", {get:()=>"running"});
    const voices = [];
    for (const make of ["createOscillator","createBufferSource"]) {
      const real = ctx[make].bind(ctx);
      ctx[make] = () => {
        const n = real(), v = {}, start = n.start.bind(n), stop = n.stop.bind(n);
        n.start = (t, ...a) => { v.start = t; voices.push(v); start(t, ...a); };
        n.stop = t => { v.stop = t; stop(t); };
        return n;
      };
    }
    AC = ctx; NOISE = ctx.createBuffer(1, RATE, RATE);
    const d = NOISE.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
    reset(); musicMuted = silent; sfxMuted = false;
    const foe = {x:G.hx+100, dead:0, hp:10, maxHp:10};
    G.enemies = intensity==="explore" ? [] : intensity==="fight" ? [foe]
      : [{...foe, boss:true, rig, p2:intensity==="phase2", hp:intensity==="final"?1:10, dead:intensity==="kill"?.5:0}];
    G.dist = dist; G.dead = 0;
    let t0 = clock();
    musicUpdate(0);
    // Sound effects start on the audio clock, which moves in steps of 128 samples.
    const queue = [...sounds].sort((a,b) => a[0]-b[0]);
    const play = () => { for (; queue.length && queue[0][0] <= now; queue.shift()) { const t = now; now = Math.ceil(t*RATE/128)*128/RATE; sfx(queue[0][1]); now = t; } };
    play();
    while (now < secs) { now += 1/30; act?.(now, G.enemies[0]); musicUpdate(1/30); play(); }
    const updateMs = clock() - t0;
    t0 = clock();
    const buf = await ctx.startRendering();
    // The look-ahead also queues the next bar, which falls outside the clip.
    return {x:buf.getChannelData(0), renderMs:clock() - t0, updateMs, voices:voices.filter(v => v.start < secs - .01)};
  }
  const out = {}, seen = new Set(), bad = [], mix = {};
  let clips = 0;
  const top = (x, a=0, b=x.length/RATE) => { let p = 0; for (let i=Math.round(a*RATE);i<Math.min(x.length,Math.round(b*RATE));i++) p = Math.max(p, Math.abs(x[i])); return p; };
  const loud = (x, a, b) => { let s = 0; const i0 = Math.round(a*RATE), i1 = Math.round(b*RATE); for (let i=i0;i<i1;i++) s += x[i]*x[i]; return Math.sqrt(s/(i1-i0)); };
  async function bossMix() {
    const SECS = 10, spots = Object.keys(PALETTES).map(r => [r, World.middle(worldRig.biomes.findIndex(b => regionOf(b.name)===r))]);
    // A busy fight: a three-hit string, a boss slam that lands as the hero is hurt, a critical hit and the heartbeat.
    // Each clip starts it a little later, so 84 different timings are tried.
    const busy = [];
    for (let t=.3;t<SECS-2;t+=2.4) busy.push([t,"swing"],[t+.1,"hit"],[t+.4,"swing"],[t+.5,"hit"],[t+.8,"swing"],[t+.9,"heavy"],[t+1.2,"warn"],[t+1.5,"slam"],[t+1.5,"hurt"],[t+2,"crit"]);
    for (let t=.1;t<SECS;t+=.785) busy.push([t,"beat"]);
    Object.assign(mix, {music:0, effects:0, both:0, added:0, heart:{}, kill:{}});
    for (const [i, rig] of RIG.manifest.enemies.big.entries()) for (const [k, state] of ["boss","phase2"].entries()) {
      const [region, dist] = spots[(i+k*4)%spots.length], at = rig + " " + state + " in " + region;
      const x = (await render(dist, state, SECS, {rig})).x, alone = top(x);
      if (!x.every(Number.isFinite)) bad.push("Invalid samples: " + at);
      if (alone >= PEAK_LIMIT) bad.push("Peak " + alone.toFixed(3) + ": " + at);
      const sounds = busy.map(([t,n]) => [t+(i*2+k)*.29%2.4, n]);
      const effects = top((await render(dist, state, SECS, {rig, sounds, silent:true})).x), both = top((await render(dist, state, SECS, {rig, sounds})).x);
      // Effects alone can pass 1 when a slam, a hit and a heartbeat meet. Music may not be what pushes them there.
      if (both >= Math.max(1, effects+.06)) bad.push("Clips with sound effects " + effects + " to " + both + ": " + at);
      for (const [key, v] of Object.entries({music:alone, effects, both, added:both-effects})) mix[key] = +Math.max(mix[key], v).toFixed(3);
    }
    // The final stand under its heartbeat, then a whole fight that ends in a kill.
    const beats = []; for (let t=17;t<25;t+=.785) beats.push([t,"beat"]);
    for (const [region, dist] of spots) {
      const stand = (await render(dist, "final", 8)).x, pulse = (await render(dist, "final", 8, {sounds:beats.map(([t,n]) => [t-16,n]), silent:true})).x;
      const times = beats.map(([t]) => t-16).filter(t => t>2 && t<7.5);
      // Share of the heartbeat over the drone while it beats.
      mix.heart[region] = +Math.min(...times.map(t => loud(pulse, t, t+.3)/loud(stand, t, t+.3))).toFixed(2);
      if (mix.heart[region] < 1.5) bad.push("The heartbeat is lost in " + region + " " + mix.heart[region]);
      const fight = {act:(t, foe) => { if (!foe) return; foe.p2 = t>9; foe.hp = t>17 ? 1 : 10; if (t>25) foe.dead = .5; if (t>26) G.enemies = []; }};
      const x = (await render(dist, "boss", 34, fight)).x;
      // The bells are heard within half a second of the kill.
      const peak = top(x);
      mix.kill[region] = +(top(x, 25, 25.5)/top(x, 24, 25)).toFixed(2);
      if (mix.kill[region] < 1.5) bad.push("The kill bells are late or lost in " + region);
      if (peak >= PEAK_LIMIT || !x.every(Number.isFinite)) bad.push("Whole fight peak " + peak + " in " + region);
      if (window.saveClip) { await window.saveClip(region.toLowerCase().replace(/\W+/g,"-") + "-whole-fight.wav", bot.wav((await render(dist, "boss", 34, {...fight, sounds:[...beats, [25,"death"]]})).x, RATE)); clips++; }
    }
  }
  try {
    for (const [index, {name:area}] of worldRig.biomes.entries()) {
      const name = regionOf(area);
      if (seen.has(name)) continue;
      const dist = World.middle(index);
      check(biomeAt(dist) === area, "Palette not reachable: " + name);
      seen.add(name); out[name] = {};
      for (const intensity of states) {
        const bossy = intensity==="boss" || intensity==="phase2" || intensity==="final";
        const bpm = musicBpm({intensity, region:name, boss:bossy?boss:null});
        // Four bars are one whole chord progression. The kill cue is a single bar.
        const secs = (intensity==="kill"?4:16)*60/bpm;
        const runs = [];
        for (let i=0;i<REPEATS;i++) runs.push(await render(dist, intensity, secs));
        const median = key => runs.map(r=>r[key]).sort((a,b)=>a-b)[REPEATS>>1];
        const {x, voices} = runs[0];
        let peak = 0, sum = 0, invalid = 0, clipped = 0, quiet = 0, gap = 0;
        for (const v of x) {
          if (!Number.isFinite(v)) { invalid++; continue; }
          const a = Math.abs(v); peak = Math.max(peak, a); sum += v*v;
          if (a >= 1) clipped++;
          quiet = a < QUIET ? quiet+1 : 0; gap = Math.max(gap, quiet);
        }
        // Stops free their slot before starts at the same instant.
        const edges = voices.flatMap(v => [[v.start,1],[v.stop,-1]]).sort((a,b) => a[0]-b[0] || a[1]-b[1]);
        let live = 0, most = 0;
        for (const [,d] of edges) most = Math.max(most, live += d);
        out[name][intensity] = {peak:+peak.toFixed(3), rms:+Math.sqrt(sum/x.length).toFixed(3), invalid, clipped,
          gap:+(gap/RATE).toFixed(2), secs:+secs.toFixed(2), voices:voices.length, most,
          renderMs:+(median("renderMs")/secs).toFixed(2), updateMs:+(median("updateMs")/secs).toFixed(2)};
        const at = name + " " + intensity;
        if (invalid) bad.push("Invalid samples: " + at);
        if (peak <= .01) bad.push("Silent: " + at);
        if (clipped) bad.push("Clipping: " + at);
        if (peak >= PEAK_LIMIT) bad.push("Peak " + peak.toFixed(3) + " over the limit: " + at);
        if (window.saveClip) {
          // Explore and fight repeat after three phrases, so their clips hold all three.
          const whole = intensity==="explore" || intensity==="fight" ? (await render(dist, intensity, secs*3)).x : x;
          await window.saveClip(name.toLowerCase().replace(/\W+/g,"-") + "-" + intensity + ".wav", bot.wav(whole, RATE)); clips++;
        }
      }
    }
    await bossMix();
  } finally {
    ({AC, NOISE, musicMuted, sfxMuted} = saved); Math.random = saved.random;
    Object.assign(G, {enemies:saved.enemies, dist:saved.dist, dead:saved.dead}); reset();
  }
  check(Object.keys(PALETTES).every(n => seen.has(n)), "A palette was never rendered");
  check(!bad.length, bad.join("; "));
  return {rate:RATE, repeats:REPEATS, boss, clips, mix, results:out};
}

// Plays each dungeon instrument alone through the real nodes, then the shared reverb, the mute and the clean-up after a note.
async function musicInstruments() {
  const {check} = bot;
  const RATE = 44100, VOL = .25, HOLD = 2, PEAK_LIMIT = .8;
  // Pitches cover the intended range of each instrument.
  const pitches = {drone:[36,65,130], pad:[110,220,440], organ:[65,196,523], bell:[262,523,1047], lute:[110,220,523], drum:[42,55,70]};
  check(Object.keys(INSTRUMENTS).sort().join() === Object.keys(pitches).sort().join(), "Instrument without a test: " + Object.keys(INSTRUMENTS));
  const clock = () => new Event("t").timeStamp;
  const saved = {AC, NOISE, musicMuted, sfxMuted, random:Math.random};
  let rolls = 0; Math.random = () => { rolls++; return saved.random(); };
  // Counts reverbs and every node made after open(), and checks each of those is disconnected once its note is over.
  function open(secs) {
    const ctx = new OfflineAudioContext(1, Math.round(RATE*secs), RATE), log = {ctx, reverbs:0, sources:[], live:new Set()};
    for (const make of ["createGain","createBiquadFilter","createConvolver","createOscillator","createBufferSource"]) {
      const real = ctx[make].bind(ctx);
      ctx[make] = () => {
        const n = real(), off = n.disconnect.bind(n);
        log.live.add(n); n.disconnect = (...a) => { log.live.delete(n); off(...a); };
        if (make === "createConvolver") log.reverbs++;
        if (n.start) { const v = {}, start = n.start.bind(n), stop = n.stop.bind(n); log.sources.push(v);
          n.start = (t,...a) => { v.start = t; start(t,...a); }; n.stop = t => { v.stop = t; stop(t); };
          n.addEventListener("ended", () => v.ended = true); }
        return n;
      };
    }
    AC = ctx; NOISE = ctx.createBuffer(1, RATE, RATE);
    let r = 5; const d = NOISE.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = (r = (Math.imul(r,1664525) + 1013904223) >>> 0) / 2**31 - 1;
    musicMuted = false; musicOut().gain.value = MUSIC_VOL;
    return log;
  }
  const finish = async log => {
    const t0 = clock(), x = (await log.ctx.startRendering()).getChannelData(0), ms = clock() - t0;
    for (let i=0;i<40 && !log.sources.every(v=>v.ended);i++) await new Promise(done => setTimeout(done, 25));
    return {x, ms};
  };
  const peakOf = (x, a=0, b=x.length/RATE) => { let p = 0; for (let i=Math.round(a*RATE);i<Math.min(x.length,Math.round(b*RATE));i++) p = Math.max(p, Math.abs(x[i])); return p; };
  const bend = (x, a, b) => { let m = 0; for (let i=Math.round(a*RATE);i<b*RATE;i++) m = Math.max(m, Math.abs(x[i+1]-2*x[i]+x[i-1])); return m; };
  // Level of one frequency, for checking what a phone speaker can still play.
  const level = (x, hz, a, b) => { let re = 0, im = 0; const n = Math.round((b-a)*RATE), at = Math.round(a*RATE);
    for (let i=0;i<n;i++) { const w = .5-.5*Math.cos(2*Math.PI*i/n), p = 2*Math.PI*hz*i/RATE; re += w*x[at+i]*Math.cos(p); im += w*x[at+i]*Math.sin(p); } return 4*Math.hypot(re,im)/n; };
  const out = {}, bad = [];
  try {
    for (const [name, list] of Object.entries(pitches)) for (const hz of list) {
      const at = name + " " + hz;
      const log = open(9), room = musicRoom(), fixed = new Set(log.live);
      INSTRUMENTS[name](hz, .5, HOLD, VOL);
      const stop = Math.max(...log.sources.map(v => v.stop));
      const {x, ms} = await finish(log);
      let sum = 0, invalid = 0;
      for (let i=0;i<x.length;i++) { if (!Number.isFinite(x[i])) invalid++; else sum += x[i]*x[i]; }
      const peak = peakOf(x), after = peakOf(x, stop, stop+.3), end = peakOf(x, stop+REVERB+.1);
      (out[name] ??= {})[hz] = {peak:+peak.toFixed(3), rms:+Math.sqrt(sum/x.length).toFixed(3), secs:+(stop-.5).toFixed(2),
        voices:log.sources.length, tail:+after.toFixed(4), renderMs:+(ms/9).toFixed(2)};
      if (invalid) bad.push("Invalid samples: " + at);
      if (peakOf(x, 0, .5)) bad.push("Sound before the note: " + at);
      if (peak < .1) bad.push("Too quiet: " + at + " " + peak);
      if (peak >= PEAK_LIMIT || peak > VOL*MUSIC_VOL*1.5) bad.push("Too loud: " + at + " " + peak.toFixed(3));
      if (end > .0005) bad.push("Still sounding after the reverb: " + at + " " + end);
      if (name !== "drum" && !after) bad.push("No reverb tail: " + at);
      // A click is a sudden bend in the wave. Where each voice stops, the wave must bend no more than just before.
      for (const v of log.sources) { const near = bend(x, v.stop-.005, v.stop+.005), was = bend(x, v.stop-.1, v.stop-.03);
        if (near > was*1.5 + 1e-5) bad.push("Click: " + at + " " + near.toExponential(1) + " after " + was.toExponential(1)); }
      if (log.reverbs !== 1) bad.push("Reverbs: " + log.reverbs);
      if (!log.sources.every(v => v.ended)) bad.push("Voice never ended: " + at);
      if ([...log.live].some(n => !fixed.has(n)) || log.live.size !== fixed.size) bad.push("Nodes left connected: " + at + " " + (log.live.size-fixed.size));
      if (name === "drone") for (const k of [2,4]) if (level(x, hz*k, 1.8, 2.4) < .02*peak) bad.push("Missing octave " + k + ": " + at);
      if (musicRoom() !== room) bad.push("The reverb was rebuilt");
      if (window.saveClip) await window.saveClip("instrument-" + name + "-" + hz + ".wav", bot.wav(x, RATE));
    }
    // All together share one reverb. A second context gets its own.
    const all = open(9), first = musicRoom();
    for (const [name, list] of Object.entries(pitches)) for (let i=0;i<4;i++) INSTRUMENTS[name](list[1], i*.5, HOLD, .05);
    check(all.reverbs === 1, "Shared reverbs " + all.reverbs);
    const together = await finish(all), voices = all.sources.length;
    check(all.sources.every(v=>v.ended) && all.live.size === 7, "Voices left behind: " + all.live.size);
    open(1); check(musicRoom() !== first && musicRoom().bus.context === AC, "A new context must get its own reverb");
    // Muting in the middle of notes and tails is silent from that instant, sound effects still play, and unmuting adds nothing.
    // The page's own button is used, with no game frame in between, as when the game is paused.
    const cut = open(9), ctx = AC, button = document.querySelector("#musicMute");
    sfxMuted = false; Object.defineProperty(ctx, "state", {get:()=>"running"});
    INSTRUMENTS.organ(196, 0, .5, VOL); INSTRUMENTS.bell(523, .4, 0, VOL); INSTRUMENTS.drone(65, 0, 1, VOL);
    let clicked = false;
    ctx.suspend(1.5).then(() => { button.click(); clicked = musicMuted; ctx.resume(); });
    ctx.suspend(2).then(() => { sfx("bell"); ctx.resume(); });
    ctx.suspend(5.5).then(() => { musicOut().gain.value = MUSIC_VOL; ctx.resume(); });
    const {x} = await finish(cut);
    const mute = {before:+peakOf(x,1.3,1.49).toFixed(3), muted:peakOf(x,1.51,1.99), effect:+peakOf(x,2,2.5).toFixed(3), unmuted:peakOf(x,3,9)};
    check(clicked && mute.before > .05, "Nothing to mute " + JSON.stringify(mute));
    check(mute.muted === 0 && mute.unmuted < .0005, "Mute left sound " + JSON.stringify(mute));
    check(mute.effect > .05, "Music mute silenced a sound effect");
    check(rolls === 0, "Music used Math.random, which decides combat rolls");
    check(!bad.length, bad.join("; "));
    // The shared set's own cost: building it once, then rendering with and without it, nothing playing.
    const cost = {}; let t0;
    open(9); t0 = clock(); await AC.startRendering(); cost.emptyMs = +((clock()-t0)/9).toFixed(2);
    open(9); t0 = clock(); musicRoom(); cost.buildMs = +(clock()-t0).toFixed(1);
    t0 = clock(); await AC.startRendering(); cost.idleMs = +((clock()-t0)/9).toFixed(2);
    return {results:out, together:{voices, peak:+peakOf(together.x).toFixed(3), renderMs:+(together.ms/9).toFixed(2)}, cost, mute};
  } finally {
    ({AC, NOISE, musicMuted, sfxMuted} = saved); Math.random = saved.random;
    Object.assign(MUS, {ac:null, pos:0, next:0, region:null, pending:[], log:[], last:null});
  }
}

// Runs down the whole road faster than any hero walks, with fights on the way, and checks the music never turns mid-phrase.
function musicWalk() {
  const {check} = bot, out = {};
  G.dead = 0;
  for (const speed of [18.5, 60, 400]) {
    const starts = bot.fakeAudio(), bars = [];
    const secs = Math.max(World.loopFrom/speed, 120); // every area at least once
    let wrong = 0;
    for (let t=0;t<secs;t+=1/30) {
      // From the start: past the road the loop is so short that a fast walk hears the same region phrase after phrase.
      G.dist = t*speed;
      G.enemies = t%7<3 ? [{x:G.hx+100, dead:0, hp:10, maxHp:10}] : [];
      const from = MUS.pos, was = MUS.bpm;
      AC.currentTime += 1/30; musicUpdate(1/30);
      const last = MUS.log[MUS.log.length-1];
      if (last !== bars[bars.length-1]) bars.push(last);
      // The tempo may only turn in the frame that crosses a bar line.
      if (t && MUS.bpm !== was && Math.floor(MUS.pos/4) === Math.floor(from/4)) wrong++;
    }
    const turns = bars.filter((b,i) => i && b.region !== bars[i-1].region);
    check(turns.length > 3, "Only " + turns.length + " region changes at " + speed + " m/s");
    check(turns.every(b => b.beat % 16 === 0), "Region changed mid-phrase at " + speed + " m/s");
    check(!wrong, "Tempo changed mid-bar " + wrong + " times at " + speed + " m/s");
    check(bars.every((b,i) => b.beat === i*4), "A bar was skipped or repeated at " + speed + " m/s");
    check(new Set(bars.map(b=>b.intensity)).size === 2, "The walk needs both explore and fight");
    check(starts.every(Number.isFinite), "Non-finite start time");
    out[speed] = {bars:bars.length, turns:turns.map(b=>b.region)};
  }
  return out;
}

// Fixes from the branch review: game speed, a short-lived boss corpse and exceptions in the audio path.
function musicFixes() {
  const {check} = bot;
  const fake = bot.fakeAudio;
  const foe = (x={}) => ({x:G.hx+100, dead:0, hp:10, maxHp:10, ...x});
  G.dead = 0; G.dist = 10; G.enemies = [];
  // Speed x3 runs update() three times a frame; the song must still advance one frame of real time.
  const at = n => { fake(); const was = speed; speed = n; for (let i=0;i<n;i++) musicTick(1/30); speed = was; return MUS.pos; };
  check(Math.abs(at(3)-at(1)) < 1e-9, "Music tempo follows game speed");
  // A boss corpse that lives for a single frame still earns the victory bar and stinger.
  const starts = fake();
  const boss = foe({boss:true, rig:RIG.manifest.enemies.big[0]});
  G.enemies = [boss];
  const run = (seconds) => { for (let i=0;i<seconds*30;i++) { AC.currentTime += 1/30; musicTick(1/30); } };
  run(6);
  check(MUS.log[MUS.log.length-1].intensity === "boss", "Boss bar before the kill");
  const rung = starts.length, fell = AC.currentTime;
  boss.dead = .001; AC.currentTime += 1/30; musicTick(1/30);   // one frame of corpse
  check(starts.length > rung && starts.slice(rung).every(t => t - fell < .1), "The victory bells must start at once, not on the next bar line");
  G.enemies = [];
  run(8);
  check(MUS.log.filter(b => b.intensity === "kill").length === 1, "Kill bar missed: " + JSON.stringify(MUS.log.map(b=>b.intensity)));
  check(MUS.log[MUS.log.length-1].intensity === "explore", "Back to explore after the kill");
  // An exception in the music path must never reach the game loop.
  fake();
  const real = musicUpdate;
  musicUpdate = () => { throw new Error("audio failure"); };
  let threw = false; try { musicTick(1/30); } catch (e) { threw = true; }
  musicUpdate = real;
  check(!threw, "musicTick let an audio exception out");
  return {};
}

async function titanSets(){
  const {check}=bot;
  const ids=["titan","ancient_titan","runic_ascendant","stonewing","worldbreaker","primordial_giant"];
  await Promise.all(ids.map(rigLoad));
  G.nextSpawn=Infinity;G.hs="home";G.hx=HX;
  const results=[];
  for(const [i,id] of ids.entries()){
    const key="armour|"+id;
    check(!chapterVisible("armour",id)&&locked("armour",id),"Premature unlock");
    S.own={[key]:1};S.look.armour=id;save();
    check(lookSanitize(load().look).armour===id,"Predecessor required");
    G.lastTap=-9;G.stamina=0;
    for(let j=0;j<15;j++)update(1/30);
    check(G.lift===Number(i===2||i===3),"Lift "+id);
    check(Math.abs(G.stamina-(i===2?26.4:22))<.01,"Recovery "+id);
    stats=calc();render();results.push([id,stats.maxHp,stats.guard]);
  }
  const e=makeEnemy(true,"ogre_brute");
  chapterPiece("armour",ids[5]).released=false;
  G.enemies=[e];startForm();check(!G.form,"Unreleased form");
  chapterPiece("armour",ids[5]).released=true;
  startForm();e.plate=1;heroHit(e,2);
  check(!G.form.charged&&!e.plate,"Echo not consumed");
  return results;
}

async function greater(){
  const {check}=bot;
  const sizes={};
  G.dist=12000;
  for(const id of ["quarry_guard","bell_knight","cinder_drake"]){
    for(const mode of ["hit","dodge","miss"]){
      Object.assign(G,{hp:stats.maxHp,inv:0,hs:"home",dodgeT:-1,hx:HX,walk:false,fx:[]});
      const e=makeEnemy(false,id),other=makeEnemy(false,"ghoul");
      e.dmg=5; // keep the level-one fixture alive at endgame distance
      sizes[id]=e.size*(190-rigPt(id,"bar")[1])/(190-rigPt("samurai","bar")[1]);
      check(sizes[id]>=5&&sizes[id]<=15&&!SWARM_RIGS.includes(id),"Field size "+id);
      e.x=HX+heroReach(e)-2+(mode==="miss"?300:0);
      G.enemies=mode==="hit"?[e]:[e,other];
      beginAttack(e);
      const advance=dt=>{updateEnemy(e,dt,0,null);if(G.enemies.length>1)updateEnemy(other,dt,0,e)};
      while(e.atk<e.wind-.08)advance(.02);
      check(G.hp===stats.maxHp,"Early contact");
      if(id==="bell_knight"){
        const rings=G.fx.filter(f=>f.k==="chime"),rig=RIG.chars[id];
        check(e.chimes===2&&rings.length===2&&rings[0].x>rings[1].x+foeScale(e)*18,"Missing opposite bell contacts");
        for(const beat of [0,.15,.53,.7,1,1.45,2]){
          const pose={clip:"strike",beat};
          for(const foot of ["boot_far","boot_near"]){
            const [x,y]=RigDetail.point(rig,foot,[rig.bones[foot][0],190],pose);
            check(x===rig.bones[foot][0]&&y===190,"Sliding sabaton at "+beat);
          }
          if(beat===1){
            const [x,y]=RigDetail.point(rig,"lance",rig.points.strike,pose);
            check(x===187&&y===187,"Lance missed the authored strike socket");
          }
        }
      }
      if(mode==="dodge")dodgeTap();
      updateFx(1);render();advance(.1);render();
      check(e.hit===1&&(G.hp<stats.maxHp)===(mode==="hit"),id+" "+mode);
      if(mode==="dodge")check(G.dodged,"No counter");
      if(id==="cinder_drake"){ // ART-09: the soles stay down, the fan shuts and opens, the light runs to the muzzle and the cone leaves the drawn mouth
        const rig=RIG.chars[id],strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),at=(bone,x,y,beat)=>RigDetail.point(rig,bone,[x,y],strike(beat));
        check(G.fx.some(f=>f.k==="breath"),"No breath");
        for(let beat=0;beat<=2;beat+=.05)for(const foot of ["hind","back","fore","front"])for(const dx of [-10,15]){
          const x=rig.bones["foot_"+foot][0]+dx,sole=at("foot_"+foot,x,188,beat);
          check(Math.hypot(sole[0]-x,sole[1]-188)<.8,"Sliding drake foot "+[foot,beat,sole]);
        }
        const mouth=at("head",203,88,1),span=beat=>at("rib_5",143,24,beat)[0]-at("rib_1",20,72,beat)[0];
        check(Math.hypot(mouth[0]-rig.points.mouth[0],mouth[1]-rig.points.mouth[1])<3,"The cone misses the muzzle "+mouth);
        check(span(.3)<span(0)*.75&&span(.7)>span(0)*.95,"The sail does not fold and fan "+[0,.3,.7].map(span));
        const cone=rig.acts.cone,peak=k=>cone.at[cone.swell[k].indexOf(Math.max(...cone.swell[k]))],run=["coal_3","coal_5","coal_chest","coal_neck","coal_nape"].map(peak);
        check(run.every((n,i)=>!i||n>=run[i-1])&&run[0]<run[4]&&run[4]<1,"The light does not run to the muzzle "+run);
      }
      advance(e.end-e.atk+.01);
      check(!e.atk&&e.cd>0,"Recovery");
    }
  }
  return sizes;
}

async function foreshadow(){
  const {check}=bot;
  Object.assign(G,{dist:22999,nextSpawn:0,nextBoss:23000,hs:"home",hx:HX});
  for(const slot of LOOK_OPT)for(const id of RIG.manifest.slots[slot])if(!chapterPiece(slot,id))S.own[slot+"|"+id]=1;
  renderLook();dropGear(false);
  check(!G.loot.length&&!$("#look .tier")&&!chapterPrice("armour","titan"),"Early release");
  S.chapter.cleared=1;check(chapterVisible("armour","titan"),"A chapter win hides its gear");S.chapter.cleared=0;
  G.dist=23000;spawnEncounter(.03);
  check(G.enemies.length===1&&G.enemies[0].rig==="prism_scorpion","Legacy boss priority");
  G.enemies=[];renderLook();
  check($("#look").querySelectorAll(".offer").length===4,"Offer count");
  const ids=["titan","ancient_titan","runic_ascendant","quarry_blade"];
  for(let i=0;i<5;i++)dropGear(false);
  check(G.loot.length===4&&ids.every(id=>G.loot.some(l=>l.id===id)),"Drop gate");
  lootFlush();S.look.armour="titan";await rigLoad("titan");
  check(!RIG.chars.titan.flight&&S.own["armour|titan"],"No grounded option");
  // Greater foes follow the road, whatever the chapter wins.
  const field=new Set();
  for(const cleared of [0,16])for(const {from,foes} of GREATER_FOES){
    S.chapter.cleared=cleared;
    const seen=new Set();
    for(let i=0;i<foes.length;i++){
      G.dist=from+20+i*100;G.nextBoss=Infinity;G.nextSpawn=G.dist;G.enemies=[];G.waveLeft=0;spawnEncounter(.03);spawnEncounter(.03);
      check(G.enemies.length===1&&foes.includes(G.enemies[0].rig)&&!G.swarm&&!G.waveLeft,"Field rotation at "+G.dist);
      seen.add(G.enemies[0].rig);field.add(G.enemies[0].rig);
      check(!spawnGreater(),"Repeated greater foe");
      G.walk=false;updateFx(1);render();
    }
    check(seen.size===foes.length,"Missing greater foe from "+from);
  }
  const all=RIG.manifest.enemies.small.filter(id=>RIG.manifest.combat[id].greater);
  check(all.every(id=>field.has(id)&&RIG.manifest.combat[id].unlock===GREATER_FOES.find(g=>g.foes.includes(id)).from),"Unreachable greater foe");
  return ids;
}

async function behemoth(){
  const {check}=bot;
  const rewards={};
  for(const id of ["iron_behemoth","stone_giant","frost_wyrm","infernal_titan","abyssal_spider","mountain_troll","thunder_golem","drowned_idol","solar_sphinx","hollow_moon"]){
    const phases=RIG.chars[id].colossal;
    check(beastBosses().includes(id)===(CHAPTER_RIGS[RIG.manifest.combat[id].chapter]===id),"Bestiary visibility");
    let xp;
    for(const reduced of [false,true]){
      reducedEffects=reduced;
      Object.assign(G,{dist:reduced?33500:25500,hx:HX,hs:"home",hp:stats.maxHp,inv:0});
      const e=makeEnemy(true,id);
      G.enemies=[e];startColossal(e,phases);updateFx(1);render();
      check(e.plate>0&&e.contact===rigPt(id,phases[0].point),"Opening");
      if(reduced)check(e.xp>xp,"Repeat XP");
      xp=e.xp;
      for(const i of [0,1]){
        if(i){e.hp=.5*e.maxHp;updateColossal(e)}
        check(e.phase===i+1&&Math.abs(partImpact(e).y-GY+60)<.01,"Unreachable joint");
        beginAttack(e);
        check(e.hits.length===i+1,"Wrong count");
        for(const at of e.hits){
          e.atk=at-.05;render();
          const hp=G.hp;
          updateEnemy(e,.06,0,null);
          check(G.hp<hp,"Missing contact");
        }
        beginAttack(e);check(e.breakable,"Missing interrupt");
        e.atk=e.wind*.76;render();
        const wyrm=id==="frost_wyrm",frosted=wyrm&&wyrmFrost(e),held=wyrm&&JSON.stringify(wyrmPose(e));
        heroHit(e,2);render();
        check(!e.atk&&!e.signature,"Still active");
        if(wyrm)check(frosted>.5&&wyrmFrost(e)===0&&e.broken.frost===frosted&&JSON.stringify(wyrmPose(e))!==held,"Stagger kept the frost");
      }
      beginAttack(e);e.hit=1;e.atk=e.hits[0]+.1;
      killEnemy(e);const remaining=G.hp;
      updateEnemy(e,2,0,null);check(G.hp===remaining,"Damage after death");
      check(G.reveal===e,"No reveal");updateFx(1);render();
      G.reveal=null;G.enemies=[];
    }
    rewards[id]=xp;
  }
  return rewards;
}

async function quarryBlow(){
  const {check}=bot;
  S.lvl=80;Object.assign(S.stats,{str:10,luck:4,crit:4,execute:4,sunder:3});renderStats();
  check(!unlocked(STAT.quarryblow)&&!$("[data-s=quarryblow]"),"Distance bypass");
  S.chapter.cleared=1;S.stats.sunder=2;renderStats();
  check(!unlocked(STAT.quarryblow),"Missing prerequisite");
  S.stats.sunder=3;renderStats();
  $("button[data-s=quarryblow][data-d='1']").click();
  check(stats.moves.quarryblow===1,"Unlearned move");
  const e=makeEnemy(true,"iron_behemoth");
  G.enemies=[e];startColossal(e,RIG.chars[e.rig].colossal);
  e.plate=stats.dmg*5;e.hp=10000;stats.crit=0;
  Math.random=()=>.5;
  useMove("quarryblow");const cd=G.cd.quarryblow;
  useMove("quarryblow");await new Promise(r=>setTimeout(r,30));
  const hit=10000-e.hp;
  check(!e.plate&&hit===Math.round(Math.round(stats.dmg*3.2)*.5),"Duplicate damage "+hit);
  check(cd>0&&cd===G.cd.quarryblow,"Cooldown");
  render();G.enemies=[];G.cd.quarryblow=0;useMove("quarryblow");
  check(G.cd.quarryblow>0,"Empty cast");
  $("#respec").click();check(!stats.moves.quarryblow,"Respec");
  return {hit,cd};
}

async function giantPalm(){
  const {check}=bot;
  S.lvl=80;S.chapter.cleared=3;
  Object.assign(S.stats,{str:10,vit:4,guard:6,bulwark:4,shockwave:3});
  renderStats();check(!unlocked(STAT.giantpalm),"Premature palm");
  S.chapter.cleared=4;S.stats.shockwave=2;renderStats();
  check(!unlocked(STAT.giantpalm),"Missing prerequisite");
  S.stats.shockwave=3;renderStats();
  $("button[data-s=giantpalm][data-d='1']").click();
  check(stats.moves.giantpalm===1,"Cannot learn");
  const id="primordial_giant";
  await rigLoad(id);S.look.armour=id;S.own["armour|"+id]=1;
  chapterPiece("armour",id).released=true;
  const pack=["ghoul","bandit_raider","goblin_scout"].map(id=>makeEnemy(false,id));
  for(const e of pack)e.hp=10000;
  pack[2].dead=.1;G.enemies=pack;stats.crit=0;Math.random=()=>.5;
  useMove("giantpalm");const form=G.form,cd=G.cd.giantpalm;
  const newcomer=makeEnemy(false,"ghoul");pack.push(newcomer);
  useMove("giantpalm");await new Promise(r=>setTimeout(r,30));
  const hit=Math.round(stats.dmg*2.85);
  check(form&&G.form===form&&cd>0&&cd===G.cd.giantpalm,"Duplicate cast");
  check(pack.slice(0,2).every(e=>e.hp===10000-hit)&&pack[2].hp===10000&&newcomer.hp===newcomer.maxHp,"Wrong contacts");
  render();G.enemies=[];updateForm(0);G.cd.giantpalm=0;useMove("giantpalm");
  check(G.cd.giantpalm>0&&!G.form,"Empty cast");
  $("#respec").click();check(!stats.moves.giantpalm,"Respec");
  return {hit,cd};
}

async function worldOne(){
  const {check}=bot;
  // Walk every clock of a staged phase: joints stay connected, nothing jumps between frames, each blow lands on the hero.
  const stagedMotion=e=>{
    const c=RIG.chars[e.rig],L=enemyLoadout(e),rest=e.x+e.ko+(e.step||0)-foeFront(e),ends=Object.keys(c.limbs);
    const pose=()=>Object.fromEntries(rigLayers(L,{clip:"strike",pose:0,joints:stageJoints(e)}).map(([,v,M])=>[v.bone,M]));
    const walk=(set,steps,name)=>{let old;for(let i=0;i<=steps;i++){
      set(i/steps);const P=pose();
      for(const end of ends){const low=c.limbs[end][1],o=c.bones[end],p=c.bones[low],q=P[low].transformPoint(new DOMPoint(o[0]-p[0],o[1]-p[1]));check(Math.hypot(q.x-P[end].e,q.y-P[end].f)<.01,"Loose "+end)}
      if(old)for(const k in P)check(Math.hypot(P[k].e-old[k].e,P[k].f-old[k].f)<22,name+" jumped at "+[k,i,e.phase]);
      old=P;
    }};
    const save=[e.cd,e.cycle,e.atk,e.hit],reduced=reducedEffects;reducedEffects=true;
    e.atk=e.cycle=0;walk(q=>{e.cd=e.cdMax*(1-q)},30,"Handoff");
    for(let j=0;j<2;j++){
      beginAttack(e);const {warnings:names,hits,end}=e;
      walk(q=>{e.atk=Math.max(.0001,q*end);e.hit=hits.filter(h=>h<=e.atk).length},Math.round(end*60),names.join());
      for(const [i,at] of hits.entries()){
        e.atk=at;e.hit=i+1;
        const limb={STOMP:"boot_near",QUAKE:"boot_near",FIST:"fist_far",SWEEP:"fist_far",COMBO:"fist_far",CRUSH:"fingers_near","DELAYED FIST":"thumb"}[names[i]];
        if(limb){
          const M=pose()[limb],v=c.parts[limb],xs=[0,v.size[0]].flatMap(x=>[0,v.size[1]].map(y=>M.transformPoint(new DOMPoint(x-v.anchor[0],y-v.anchor[1])).x)),x=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
          check(x>Math.min(...xs)-6&&x<Math.max(...xs)+6,names[i]+" missed the hero "+[x,...xs]);
        }
        check(Math.abs(partImpact(e).x-rest)<=3*foeScale(e)+.01,"Contact left the lane");
      }
      e.hit=0;e.atk=hits[0]*.7;const from=stageKey(e);breakCast(e);
      const now=stageKey(e);check([...new Set([...Object.keys(from),...Object.keys(now)])].every(b=>[0,1,2,3].every(n=>Math.abs((from[b]?.[n]||0)-(now[b]?.[n]||0))<.01)),"Stagger jumped");walk(q=>{e.cd=e.cdMax*(1-q)},90,"Stagger");
    }
    reducedEffects=reduced;[e.cd,e.cycle,e.atk,e.hit]=save;e.reel=null;
  };
  await rigLoad("runic_ascendant");
  const id="the_colossus",phases=RIG.chars[id].colossal;
  const views=[];
  for(const reduced of [false,true]){
    reducedEffects=reduced;S.look.armour=reduced?"runic_ascendant":null;
    Object.assign(G,{hx:HX,hs:"home",dist:27000,nextSpawn:Infinity,nextBoss:27500,hp:stats.maxHp,inv:0,lift:+reduced});
    const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);
    const plane=partImpact(e).x;
    for(const [i,phase] of phases.entries()){
      e.hp=e.maxHp*phase.at;updateColossal(e);updateFx(1);
      check(e.phase===i+1&&!e.atk&&!e.p2&&G.enemies.length===1,"Phase "+i);
      check(Math.abs(partImpact(e).x-plane)<.01&&Math.abs(partImpact(e).y-GY+60)<.01,"Shifted contact");
      for(let j=0;j<2;j++){
        beginAttack(e);
        check(e.hits.length===e.warnings.length&&e.breakable===!!j,"Wrong pattern");
        for(const at of e.hits){
          e.atk=at-.06;render();
          if(j){heroHit(e,2);check(!e.atk,"Interrupt");break}
          G.hs="dodge";G.inv=.2;G.dodged=false;
          updateEnemy(e,.07,0,null);check(G.dodged,"Missed dodge");
          G.hs="home";G.inv=0;
        }
      }
      stagedMotion(e);
      heroHit(e,i%3);check(G.enemies.length===1,"Unexpected summon");
    }
    beginAttack(e);e.hp=-1;killEnemy(e);updateFx(1);render();
    check(!e.atk&&!G.shots.length&&G.pullback>10,"Unsafe reveal");
    views.push(G.pullback);
    while(G.reveal)update(.03);
  }
  return views;
}

async function firstBlock(){
  const {check}=bot;
  const route=["iron_behemoth","prism_scorpion","stone_giant","the_colossus"],victories=[];
  Object.assign(G,{hs:"home",hx:HX,nextSpawn:Infinity,nextBoss:25500,dist:25500,moon:0,moonIn:Infinity});
  S.best=25500;
  renderLook();renderBeast();
  check(!$("#beast img[data-id=the_colossus]")&&!$("#look [data-id=primordial_giant]"),"Spoiler");
  for(const [i,id] of route.entries()){
    const at=25500+500*i;
    G.dist=S.best=at;
    G.enemies=[];G.shots=[];G.nextSpawn=Infinity;G.hx=HX;G.hs="home";
    G.stamina=120;G.chainT=0;G.lastTap=-9;G.atkAnim=0;
    spawnEncounter(.03);
    const e=G.enemies[0];
    check(e?.rig===id&&load().chapter.pending===at,"Pending "+id);
    if(e.colossal){
      check(e.atk===0&&e.plate,"Unsafe intro");
      for(let j=0;j<55;j++)update(1/30);
      render();const before=e.hp;
      attackTap();
      for(let j=0;j<12&&e.hp===before;j++){update(1/30);render()}
      check(e.hp<before&&G.dist===at,"Basic swing missed "+id);
    }
    Math.random=()=>.97;
    e.hp=1;e.plate=0;heroHit(e,2);
    check(load().chapter.cleared===i+1&&load().beast[id]===1&&!load().chapter.pending,"Victory "+id);
    if(e.colossal){
      check(G.reveal===e,"Missing reveal");
      while(G.reveal)update(1/30);
    }
    lootFlush();victories.push([at,id,S.chapter.marks]);
  }
  check(S.chapter.marks===5&&S.own["armour|worldbreaker"]&&!S.own["armour|primordial_giant"],"First guarantee");
  check(buyChapterGear("armour","titan")&&S.chapter.marks===1,"Mark purchase");
  await rigLoad("worldbreaker");renderLook();
  $("#look button[data-id=worldbreaker]").click();render();
  check(load().look.armour==="worldbreaker"&&load().chapter.cleared===4,"Reload");
  G.dist=27500;G.enemies=[];spawnEncounter(.03);
  check(G.enemies[0].rig==="frost_wyrm"&&S.chapter.pending===27500,"Second block");
  return victories;
}

async function serpentWeapons(){
  const {check}=bot;
  const ids=["scale_knife","fang_pike","coil_saber"],reach=[];
  await Promise.all([...ids,"dawn_buckler"].map(rigLoad));
  Object.assign(S.look,{shield:"dawn_buckler"});
  const boss=makeEnemy(true,"the_colossus");
  for(const [i,id] of ids.entries()){
    check(!chapterVisible("weapon",id)&&RIG.manifest.tips[id],"Weapon spoiler");
    S.look.weapon=id;
    Object.assign(G,{stamina:120,hs:"home",hx:HX,chainT:0,lastTap:-9,enemies:[],lunge:0});
    attackTap();render();
    check(G.stamina===(i?100:108)&&G.lunge>0,"Miss cost "+id);
    if(!i){
      G.stamina=12;moveUi();check(attackButton.classList.contains("tired"),"Combo cost");
      G.chainT=0;moveUi();check(!attackButton.classList.contains("tired"),"Opener cost");
    }
    const e=makeEnemy(false,"ghoul");G.enemies=[e,boss];
    reach.push(heroReach(e));e.x=HX+heroReach(e);e.breakable=true;
    heroHit(e,0);check(!!e.afterHits===(i===1),"Wrong opening hit");
    heroHit(e,2);check(!e.breakable,"Interrupt");
    const hp=e.hp,combo=G.streak;
    if(i){
      tickAfterHits(e,.1);check(e.hp===hp,"Early follow-up");
      tickAfterHits(e,.25);check(e.hp<hp&&!e.afterHits.length&&G.streak===combo,"Recursive strike");
      heroHit(e,2);e.dead=.01;const before=boss.hp;
      updateEnemy(e,.4,0,null);check(boss.hp===before,"Carried over");
    }
  }
  check(reach[1]>reach[2]&&reach[2]>reach[0],"Weapon lengths");
  return reach;
}

async function serpentSets(){
  const {check}=bot;
  const ids=["feathercoil","scaleguard","gale_viper","coil_knight","sky_leviathan","ouroboros"];
  await Promise.all([...ids,"dawn_buckler"].map(rigLoad));
  Object.assign(G,{hs:"home",hx:HX,chainT:0,inv:0,nextSpawn:Infinity});
  for(const [i,id] of ids.entries()){
    const piece=chapterPiece("armour",id);
    check(piece.world===2&&!chapterVisible("armour",id),"Armour spoiler");
    S.own["armour|"+id]=1;S.look.armour=id;stats=calc();
    check(!!RIG.chars[id].flight===![1,3].includes(i),"Flight "+id);
    check(attackCost()===(i===0?16:i===2?15:20),"Stamina "+id);
    render();
    if(i===1){
      G.hp=100;G.shots=[{x:HX,y:GY,style:"arrow",dmg:50}];updateShots(.01);
      check(100-G.hp===Math.round(40*(1-stats.guard)),"Scale protection");
    }
    if(i===3){S.look.shield="dawn_buckler";hitHero(20);check(G.counterT>0,"No block")}
  }
  const e=makeEnemy(true,"the_colossus");G.enemies=[e];G.stamina=0;
  chapterPiece("armour","ouroboros").released=true;
  startForm();render();G.hs="dodge";G.inv=.1;G.dodged=false;hitHero(5,e);
  check(G.stamina===40&&G.form.venom&&!G.form.charged,"Charge");
  const hp=G.hp;G.inv=0;G.hs="home";hitHero(5,e);check(G.hp<hp,"Later hit suppressed");
  G.counterT=0;stats.crit=0;Math.random=()=>.5;e.plate=0;
  let prev=e.hp;heroHit(e,0);const venom=prev-e.hp;prev=e.hp;heroHit(e,0);
  check(!G.form.venom&&venom>prev-e.hp,"Venom did not expire");
  return {venom};
}

async function serpentWake(){
  const {check}=bot;
  S.lvl=80;S.chapter.cleared=7;
  Object.assign(S.stats,{str:10,vit:4,guard:6,bulwark:4,shockwave:3});
  renderStats();check(!unlocked(STAT.serpentwake),"Premature wake");
  S.chapter.cleared=8;S.stats.shockwave=2;renderStats();
  check(!unlocked(STAT.serpentwake),"Missing prerequisite");
  S.stats.shockwave=4;renderStats();
  $("button[data-s=serpentwake][data-d='1']").click();
  check(stats.moves.serpentwake===1,"Cannot learn");
  const id="primordial_giant";
  await rigLoad(id);S.look.armour=id;S.own["armour|"+id]=1;
  chapterPiece("armour",id).released=true;
  const pack=["ghoul","bandit_raider","goblin_scout"].map(id=>makeEnemy(false,id));
  for(const e of pack)e.hp=10000;
  pack[2].dead=.1;G.enemies=pack;stats.crit=0;Math.random=()=>.5;
  useMove("serpentwake");const form=G.form,cd=G.cd.serpentwake;
  const newcomer=makeEnemy(false,"ghoul");pack.push(newcomer);
  useMove("serpentwake");await new Promise(r=>setTimeout(r,30));
  const hit=Math.round(stats.dmg*1.8);
  check(form&&G.form===form&&cd>0&&cd===G.cd.serpentwake,"Duplicate cast");
  check(pack.slice(0,2).every(e=>e.hp===10000-hit)&&pack[2].hp===10000&&newcomer.hp===newcomer.maxHp,"Wrong contacts");
  tickAfterHits(pack[0],.41);check(pack[0].hp===10000-hit,"Early return");
  tickAfterHits(pack[0],.02);tickAfterHits(pack[0],1);
  check(pack[0].hp===10000-2*hit,"Wrong return count");
  G.enemies=[newcomer];updateEnemy(newcomer,.5,0,true);
  check(newcomer.hp===newcomer.maxHp&&!newcomer.afterHits,"Leaked to next wave");
  render();G.enemies=[];updateForm(0);G.cd.serpentwake=0;useMove("serpentwake");
  check(G.cd.serpentwake>0&&!G.form,"Empty cast");
  $("#respec").click();check(!stats.moves.serpentwake,"Respec");
  return {hit,cd};
}

async function dawnShield(){
  const {check}=bot;
  S.lvl=90;S.chapter.cleared=16;
  Object.assign(S.stats,{str:10,vit:4,guard:8});
  renderStats();check(!unlocked(STAT.dawnshield),"Premature shield");
  S.chapter.cleared=17;S.stats.guard=7;renderStats();check(!unlocked(STAT.dawnshield),"Missing prerequisite");
  S.stats.guard=8;renderStats();
  $("button[data-s=dawnshield][data-d='1']").click();
  check(stats.moves.dawnshield===1,"Cannot learn");
  stats.leech=0;
  const e=makeEnemy(false,"ghoul");e.hp=e.maxHp=1e7;e.plate=0;G.enemies=[e];
  Object.assign(G,{hp:Math.round(stats.maxHp/2),inv:0,hs:"home",counterT:0,cd:{},dead:0});
  useMove("dawnshield");const dawn=G.dawn;
  check(dawn&&dawn.guard===0&&dawn.cap>0&&G.cd.dawnshield>0,"Cast");
  // Hits build guard up to the cap; HP never moves.
  const hp=G.hp;let hits=0;
  while(G.dawn.guard<G.dawn.cap&&hits<400){heroHit(e,hits%3);hits++}
  check(G.dawn.guard===G.dawn.cap&&G.hp===hp,"Build "+G.dawn.guard+"/"+G.dawn.cap+" hp "+G.hp);
  heroHit(e,0);check(G.dawn.guard===G.dawn.cap,"Over cap");
  // A hit smaller than the guard is soaked whole and builds nothing back.
  const g0=G.dawn.guard;hitHero(3,e);
  const soaked=g0-G.dawn.guard;
  check(G.hp===hp&&soaked>0&&soaked<g0,"Soak "+soaked);
  // A larger hit spends the rest and only the remainder reaches HP.
  const rest=G.dawn.guard;hitHero(rest+40,e);
  check(G.dawn.guard<1&&G.hp<hp&&hp-G.hp<rest+40,"Overflow");
  // No healing loop: a long shield with no hits leaves HP where it was.
  const low=G.hp;heroCombat(null,1);check(G.hp===low,"Healed");
  // Recast keeps the built guard, refreshes the time and keeps the cap.
  heroHit(e,0);const built=G.dawn.guard;G.dawn.t=.5;fireMove("dawnshield",1);
  check(G.dawn.guard===built&&G.dawn.t===4,"Refresh");
  heroCombat(null,4.1);check(!G.dawn,"Expiry");
  fireMove("dawnshield",1);die();check(!G.dawn,"Death");
  $("#respec").click();check(!stats.moves.dawnshield,"Respec");
  return {cap:dawn.cap,hits,soaked};
}

async function deepCurrent(){
  const {check}=bot;
  S.lvl=90;S.chapter.cleared=19;
  Object.assign(S.stats,{str:10,vit:4,luck:4,guard:6,bulwark:4,shockwave:4,serpentwake:3});
  renderStats();check(!unlocked(STAT.deepcurrent),"Premature current");
  S.chapter.cleared=20;S.stats.serpentwake=2;renderStats();check(!unlocked(STAT.deepcurrent),"Missing prerequisite");
  S.stats.serpentwake=3;renderStats();
  $("button[data-s=deepcurrent][data-d='1']").click();
  check(stats.moves.deepcurrent===1,"Cannot learn");
  // A flying foe at the front, listed after a grounded one further back: the current finds the flyer.
  await Promise.all(["storm_roc","ghoul"].map(rigLoad));
  const ground=makeEnemy(false,"ghoul"),flyer=makeEnemy(false,"storm_roc");
  check(flyer.p.airborne||flyer.p.family==="flying","Not airborne");
  for(const e of [ground,flyer]){e.hp=e.maxHp=1e5;e.plate=0}
  ground.x=HX+260;flyer.x=HX+90;G.enemies=[ground,flyer];
  Object.assign(G,{hp:stats.maxHp,dead:0,meteorCast:null,cd:{}});
  Math.random=()=>.5;
  useMove("deepcurrent");
  check(G.scene?.id==="deepcurrent"&&Math.abs(G.scene.x-clamp(flyer.x,80,W-60))<.01,"Aimed at "+G.scene?.x);
  await new Promise(r=>setTimeout(r,60));
  const dealt=1e5-flyer.hp;
  check(dealt>0&&ground.hp===1e5,"Hit "+dealt+"/"+(1e5-ground.hp));
  G.scene.time=.4;(bot.draw||render)();
  // Empty lane: the move still plays and hits nothing.
  G.enemies=[];G.cd={};useMove("deepcurrent");await new Promise(r=>setTimeout(r,30));
  check(G.scene?.id==="deepcurrent","Empty lane");
  $("#respec").click();check(!stats.moves.deepcurrent,"Respec");
  return {dealt};
}

async function royalGuard(){
  const {check}=bot;
  S.lvl=90;S.chapter.cleared=15;
  Object.assign(S.stats,{str:10,vit:4,luck:4,guard:6,bulwark:4,finisher:4,crit:4,shieldcharge:3});
  renderStats();check(!unlocked(STAT.royalguard),"Premature guard");
  S.chapter.cleared=16;S.stats.shieldcharge=2;renderStats();
  check(!unlocked(STAT.royalguard),"Missing prerequisite");
  S.stats.shieldcharge=3;renderStats();
  $("button[data-s=royalguard][data-d='1']").click();
  check(stats.moves.royalguard===1,"Cannot learn");
  const id="primordial_giant";
  await Promise.all([id,"guard_sword"].map(rigLoad));S.look.armour=id;S.own["armour|"+id]=1;
  S.look.weapon="guard_sword";S.own["weapon|guard_sword"]=1;stats=calc();
  chapterPiece("armour",id).released=true;
  const e=makeEnemy(false,"ghoul");e.hp=e.maxHp=1e5;e.plate=0;G.enemies=[e];G.hp=stats.maxHp;G.inv=0;G.counterT=0;
  useMove("royalguard");const form=G.form,cd=G.cd.royalguard,guard=G.royal;
  useMove("royalguard");check(form?.charged&&guard&&G.royal===guard&&cd>0,"Cast");
  render();G.inv=.1;G.hs="dodge";hitHero(5,e);
  check(G.dodged&&G.royal===guard,"Dodge consumed guard");
  G.inv=0;G.hs="home";hitHero(1,{heavy:true,boss:true});
  const hp=G.hp;check(hp<stats.maxHp&&G.royal===guard,"Heavy bypass");
  // One caught hit, one counter, nothing echoed: no form charge, no parry window, no second guard.
  const kills=S.beast[e.rig]|0;
  G.counterT=0;hitHero(10,e);
  check(G.hp===hp&&!G.royal&&1e5-e.hp===guard.dmg,"Counter "+(1e5-e.hp)+"/"+guard.dmg);
  check(form.charged&&!G.counterT,"Echo");
  hitHero(10,e);check(G.hp<hp&&G.counterT>0,"Multiple catches");
  // A counter that kills settles the kill once.
  fireMove("royalguard",1);G.counterT=0;e.hp=1;hitHero(10,e);
  check(e.dead&&(S.beast[e.rig]|0)===kills&&!G.royal,"Lethal counter");
  fireMove("royalguard",1);check(G.royal.t===3,"Refresh");fireMove("royalguard",3);check(G.royal.t===4,"Stacked");
  G.enemies=[];updateForm(0);heroCombat(null,4.1);check(!G.royal,"Expiry");
  fireMove("royalguard",1);hitHero(5,null);check(!G.royal,"Sourceless hit");
  fireMove("royalguard",1);die();check(!G.royal,"Death");
  $("#respec").click();check(!stats.moves.royalguard,"Respec");
  chapterPiece("armour",id).released=false;
  return {cd,counter:guard.dmg};
}

function flurry(){
  const {check,step,until,tap}=bot,wait=()=>until(()=>G.hitDone&&G.t-G.lastTap>=TAP_GAP);
  G.nextSpawn=400;until(()=>G.hs==="home");
  S.lvl=30;Object.assign(S.stats,{str:2,vit:1});renderStats();
  check(!unlocked(STAT.flurry),"Premature flurry");
  $("button[data-s=vit][data-d='1']").click();$("button[data-s=flurry][data-d='1']").click();
  check(stats.moves.flurry===1,"Cannot learn");
  // Cast on an empty bar: the button, the cost and the spend all read the same zero.
  const dmg=stats.dmg,tired=()=>$("#atk").classList.contains("tired"),bar=$("#stamina");
  G.stamina=0;G.lastTap=G.t;step();G.stamina=0;step();check(tired(),"Empty bar not tired");
  G.inv=0;tap("#stats [data-mv=flurry]");
  check(G.flurry?.t===3&&G.inv<=0&&G.buff<=0&&stats.dmg===dmg,"Cast");
  G.lastTap=G.t-TAP_GAP;step();check(!tired()&&bar.dataset.cost==="0","HUD ignored flurry");
  let swings=0,most=0;const seen=new Set();
  while(G.flurry){
    const before=G.stamina,at=G.lastTap;tap("#atk");
    if(G.lastTap>at){swings++;seen.add(G.combo);check(G.stamina===before,"Free swing charged")}
    most=Math.max(most,G.stamina);step();
    if(G.flurry)check(G.cd.flurry===moveCd("flurry"),"Cooldown ran during the window");
  }
  check(swings>=6&&seen.size===3&&most<ATTACK_COST,"Swings "+swings+" combo "+seen.size+" stamina "+most);
  // The last free swing finishes unpaid, and the next one is refused.
  check(attackCost()===ATTACK_COST,"Cost after expiry");step();check(tired(),"Not tired after expiry");
  wait();const last=G.lastTap,left=G.stamina;tap("#atk");check(G.lastTap===last&&G.stamina===left,"Free swing after expiry");
  // Dodge stays free of stamina and keeps its own window; pause holds the timer.
  until(()=>G.hs==="home");G.cd.flurry=0;useMove("flurry");const w=G.flurry;
  useMove("flurry");check(G.flurry===w,"Recast during window");
  $("#pause").onclick();step(30);check(w.t===w.life,"Ran while paused");$("#pause").onclick();
  tap("#dodge");check(G.dodgeT===DODGE_T&&G.inv===DODGE_T,"Dodge changed");step();
  // Weapon and armour discounts never push the cost below zero, and return afterwards.
  G.chainT=0;const look={...S.look},costs=[];
  for(const [weapon,armour] of [["scale_knife",look.armour],["scale_knife","feathercoil"],[look.weapon,"gale_viper"]]){
    Object.assign(S.look,{weapon,armour});check(attackCost()===0,"Discounted flurry "+attackCost());
    const f=G.flurry;G.flurry=null;costs.push(attackCost());G.flurry=f;
  }
  check(costs.join()==="12,8,15","Discounts "+costs);Object.assign(S.look,look);
  // Ranks lengthen the window and the wait; death and respec end it.
  const cds=[],lives=[];
  for(let r=1;r<=5;r++){S.stats.flurry=r;stats=calc();fireMove("flurry",r);lives.push(G.flurry.t);cds.push(moveCd("flurry"))}
  check(lives.every((v,i)=>!i||v>lives[i-1])&&cds.every((v,i)=>!i||v>cds[i-1]),"Ranks "+lives+" / "+cds);
  $("#respec").click();check(!stats.moves.flurry&&!G.flurry&&attackCost()===ATTACK_COST,"Respec");
  $("#respec").click();check(stats.moves.flurry===5&&!G.flurry&&G.cd.flurry>0,"Undo");
  fireMove("flurry",1);die();check(!G.flurry,"Death");
  until(()=>!G.dead&&G.hs==="home");G.cd.flurry=0;useMove("flurry");step(40); // leave the live tell on screen
  return {swings,lives,cds,costs};
}

async function iceMantle(){
  const {check}=bot;
  S.lvl=80;S.chapter.cleared=4;
  Object.assign(S.stats,{str:10,vit:4,guard:6,bulwark:4,shockwave:3});
  renderStats();check(!unlocked(STAT.icemantle),"Premature mantle");
  S.chapter.cleared=5;S.stats.bulwark=3;renderStats();
  check(!unlocked(STAT.icemantle),"Missing prerequisite");
  S.stats.bulwark=4;renderStats();
  $("button[data-s=icemantle][data-d='1']").click();
  check(stats.moves.icemantle===1,"Cannot learn");
  const id="primordial_giant";
  await rigLoad(id);S.look.armour=id;S.own["armour|"+id]=1;
  chapterPiece("armour",id).released=true;
  const e=makeEnemy(false,"ghoul");G.enemies=[e];G.hp=stats.maxHp;G.inv=0;
  useMove("icemantle");const form=G.form,cd=G.cd.icemantle;
  useMove("icemantle");check(form&&form===G.form&&cd>0&&G.iceT===2,"Cast");
  render();G.inv=.1;G.hs="dodge";hitHero(5,e);
  check(G.dodged&&G.iceT===2,"Dodge consumed mantle");
  G.inv=0;G.hs="home";hitHero(1,{heavy:true,boss:true});
  const hp=G.hp;check(hp<stats.maxHp&&G.iceT===2,"Heavy bypass");
  fireMove("icemantle",5);check(G.iceT===4,"Stacked duration");
  hitHero(10,e);check(G.iceT===0&&hp===G.hp,"Missed absorb");
  hitHero(10,e);check(G.hp<hp,"Multiple absorbs");
  G.enemies=[];updateForm(0);G.cd.icemantle=0;useMove("icemantle");
  check(G.iceT===2&&!G.form,"Empty cast");
  heroCombat(null,2.1);check(!G.iceT,"Expiry");
  $("#respec").click();check(!stats.moves.icemantle,"Respec");
  return {cd};
}

async function reedFoes(){
  const {check}=bot;
  const sizes={};
  G.dist=16000;
  for(const id of ['reed_hydra', 'coil_archer', 'root_ox']){
    for(const mode of ["hit","dodge","miss"]){
      Object.assign(G,{hp:stats.maxHp,inv:0,hs:"home",dodgeT:-1,hx:HX,walk:false,fx:[]});
      const e=makeEnemy(false,id),other=makeEnemy(false,"ghoul");
      e.dmg=5; // keep the level-one fixture alive at endgame distance
      sizes[id]=e.size*(190-rigPt(id,"bar")[1])/(190-rigPt("samurai","bar")[1]);
      check(sizes[id]>=5&&sizes[id]<=15&&!SWARM_RIGS.includes(id),"Field size "+id);
      e.x=HX+heroReach(e)-2+(mode==="miss"?300:0);
      G.enemies=mode==="hit"?[e]:[e,other];
      if(id==="coil_archer"&&mode==="hit"){
        const rig=RIG.chars[id];
        for(const beat of [0,.27,.62,.84,.96,1,1.39,2]){
          const pose={clip:"strike",beat,pose:0,t:0};
          const layers=Object.fromEntries(rigLayers(enemyLoadout(e),pose).map(([,v,m])=>[v.bone,m]));
          const point=(k,[x,y])=>layers[k].transformPoint(new DOMPoint(x-rig.bones[k][0],y-rig.bones[k][1]));
          for(const [k,{bone,tip}] of Object.entries(rig.tension)){
            if(k==="arrow")continue;
            const a=point(k,tip),b=point(bone,tip),n=point(k,rig.bones[k]),hand=point("fingers",rig.bones.fingers);
            check(Math.hypot(a.x-b.x,a.y-b.y,n.x-hand.x,n.y-hand.y)<.01,"Loose string "+[k,beat]);
          }
          check(!!layers.arrow===(beat<1||beat>=1.85),"Arrow release "+beat);
          for(const x of [16,145])check(point("coils",[x,190]).y===190,"Sliding base "+beat);
        }
      }
      beginAttack(e);
      const advance=dt=>{updateEnemy(e,dt,0,null);if(G.enemies.length>1)updateEnemy(other,dt,0,e)};
      while(e.atk<e.wind-.08)advance(.02);
      check(G.hp===stats.maxHp,"Early contact");
      if(id==="root_ox"){ // ART-11: planted soles stay level, each foreleg scrapes under its own dust, its shoulder unloads and the horn goes in low
        check(e.paws===2,"No pawing");
        const rig=RIG.chars[id],strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),at=(bone,[x,y],beat)=>RigDetail.point(rig,bone,[x,y],strike(beat));
        const sole=(foot,dx,beat)=>at("foot_"+foot,[rig.bones["foot_"+foot][0]+dx,188],beat);
        for(let beat=0;beat<=2;beat+=.025){
          for(const foot of ["hind","back"])for(const dx of [-12,16]){
            const p=sole(foot,dx,beat);check(Math.hypot(p[0]-rig.bones["foot_"+foot][0]-dx,p[1]-188)<.8,"Sliding ox hoof "+[foot,beat,p]);
          }
          for(const foot of ["fore","front"]){
            const a=sole(foot,-12,beat),b=sole(foot,16,beat);
            check(Math.abs(a[1]-b[1])<1&&Math.max(a[1],b[1])<189,"Tilted or sunk ox hoof "+[foot,beat,a,b]);
          }
          for(const [bone,p] of [["horn",[178,159]],["horn",[200,155]],["jaw",[178,160]]])check(at(bone,p,beat)[1]<190,"Ox below the ground "+[bone,beat]);
        }
        for(const [foot,lift,land,end,blade] of [["fore",.14,.22,.38,"shoulder"],["front",.5,.57,.73,"shoulder_far"]]){
          const x=beat=>sole(foot,0,beat)[0],load=beat=>RigDetail.angle(rig,blade,strike(beat));
          check(sole(foot,0,lift)[1]<180&&x(land)-x(end)>12,"No hoof scrape "+foot);
          for(let beat=land;beat<=end;beat+=.02)check(Math.abs(sole(foot,0,beat)[1]-188)<1,"Scrape off the ground "+[foot,beat]);
          check(Math.abs(load(.14)-load(.5))>12,"The shoulder does not take the load "+blade);
        }
        const tip=[222,122];
        check(at("horn",tip,1)[1]>at("horn",tip,0)[1]+15&&at("horn",tip,1.25)[1]<at("horn",tip,1)[1]-35,"The horn does not go low and toss "+[0,1,1.25].map(b=>at("horn",tip,b)));
      }
      if(mode==="dodge")dodgeTap();
      updateFx(1);render();advance(.1);render();
      check(e.hit===1&&(G.hp<stats.maxHp)===(mode==="hit"),id+" "+mode);
      if(mode==="dodge")check(G.dodged,"No counter");
      if(id==="coil_archer")check(G.fx.some(f=>f.k==="reedArrow"),"No reedArrow");
      advance(e.end-e.atk+.01);
      check(!e.atk&&e.cd>0,"Recovery");
      if(id==="reed_hydra"){
        const rest=e.restNeck;beginAttack(e);
        check(rest&&rest!==e.restNeck,"Repeated neck");
        // Each neck: one hit, on the contact beat, from the drawn head. The other stays back. No joint jumps between frames.
        const c=RIG.chars[id],tips={reed_near:["skull_far",[174,58]],reed_far:["jaw_near",[205,134]]},mark=c.points?.strike||rigPt(id,"strike"),land=hitHero;
        let blows=0;hitHero=(...a)=>{blows++;return land(...a)};
        for(const neck of Object.keys(tips)){
          const f=makeEnemy(false,id);f.dmg=1;f.x=HX+heroReach(f)-2;f.cycle=neck==="reed_near"?1:0;G.enemies=[f];
          Object.assign(G,{hp:stats.maxHp,inv:0,dodgeT:-1});beginAttack(f);blows=0;
          if(f.restNeck!==neck){f.cycle++;f.atk=0;beginAttack(f)}
          check(f.restNeck===neck,"Neck order "+f.restNeck);
          const at=beat=>Object.fromEntries(Object.entries(tips).map(([rests,[bone,p]])=>[rests,Math.hypot(...RigDetail.point(c,bone,p,{clip:"strike",t:0,beat,restBone:neck}).map((n,i)=>n-mark[i]))]));
          const hit=at(1),other=Object.keys(tips).find(k=>k!==neck);
          check(hit[neck]<16&&hit[other]>40,"Contact pose "+neck+JSON.stringify(hit));
          let last=null,early=0;
          while(f.atk){
            updateEnemy(f,1/60,0,null);if(!f.atk)break;
            if(f.atk<f.wind&&blows)early=1;
            const beat=actPose(f).beat,turn=Object.keys(c.bones).map(k=>RigDetail.angle(c,k,{clip:"strike",t:0,beat,restBone:neck}));
            if(last)check(turn.every((n,i)=>Math.abs(n-last[i])<14),"Joint jump at "+beat);
            last=turn;
          }
          check(!early&&blows===1,"Hits per bite "+blows);
        }
        hitHero=land;
      }
    }
  }
  return sizes;
}

async function worldTwo(){
  const {check}=bot;
  await rigLoad("runic_ascendant");
  const id="world_serpent",phases=RIG.chars[id].colossal;
  const views=[];
  for(const reduced of [false,true]){
    reducedEffects=reduced;S.look.armour=reduced?"runic_ascendant":null;
    Object.assign(G,{hx:HX,hs:"home",dist:29000,nextSpawn:Infinity,nextBoss:29500,hp:stats.maxHp,inv:0,lift:+reduced});
    const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);
    const plane=partImpact(e).x;
    for(const [i,phase] of phases.entries()){
      e.hp=e.maxHp*phase.at;updateColossal(e);updateFx(1);
      check(e.phase===i+1&&!e.atk&&!e.p2&&G.enemies.length===1,"Phase "+i);
      check(Math.abs(partImpact(e).x-plane)<.01&&Math.abs(partImpact(e).y-GY+60)<.01,"Shifted contact");
      for(let j=0;j<2;j++){
        beginAttack(e);
        check(e.hits.length===e.warnings.length&&e.breakable===!!j,"Wrong pattern");
        for(const at of e.hits){
          e.atk=at-.06;render();
          if(j){heroHit(e,2);check(!e.atk,"Interrupt");break}
          G.hs="dodge";G.inv=.2;G.dodged=false;
          updateEnemy(e,.07,0,null);check(G.dodged,"Missed dodge");
          G.hs="home";G.inv=0;
        }
      }
      if(i===1){
        beginAttack(e);e.atk=e.wind*.8;render();
        e.hp=e.maxHp*.25;updateColossal(e);
        check(!e.atk&&!e.signature&&!G.shots.length,"Lingering venom");
      }
      heroHit(e,i%3);check(G.enemies.length===1,"Unexpected summon");
    }
    beginAttack(e);e.hp=-1;killEnemy(e);updateFx(1);render();
    check(!e.atk&&!G.shots.length&&G.pullback>10,"Unsafe reveal");
    views.push(G.pullback);
    while(G.reveal)update(.03);
  }
  return views;
}

async function secondBlock(){
  const {check}=bot;
  const route=["frost_wyrm","hollow_gaze","infernal_titan","world_serpent"],victories=[];
  Object.assign(G,{hs:"home",hx:HX,nextSpawn:Infinity,nextBoss:27500,dist:27500,moon:0,moonIn:Infinity});
  S.best=27500;S.chapter.cleared=4;S.chapter.last=27000;
  check(chapterPrice("armour","feathercoil")===4&&chapterVisible("weapon","scale_knife")&&!chapterVisible("weapon","fang_pike"),"Entry gates");
  renderLook();renderBeast();
  check(!$("#beast img[data-id=world_serpent]")&&!$("#look [data-id=ouroboros]"),"Spoiler");
  for(const [i,id] of route.entries()){
    const at=27500+500*i;
    G.dist=S.best=at;
    G.enemies=[];G.shots=[];G.nextSpawn=Infinity;G.hx=HX;G.hs="home";
    G.stamina=120;G.chainT=0;G.lastTap=-9;G.atkAnim=0;
    spawnEncounter(.03);
    if(i===0){
      die();check(load().chapter.pending===at&&G.nextBoss===at,"Lost retry");
      Object.assign(G,{dead:0,dist:at,hp:stats.maxHp,hs:"home",hx:HX});
      spawnEncounter(.03);
    }
    const e=G.enemies[0];
    check(e?.rig===id&&load().chapter.pending===at,"Pending "+id);
    if(e.colossal){
      check(e.atk===0&&e.plate,"Unsafe intro");
      for(let j=0;j<55;j++)update(1/30);
      render();const before=e.hp;
      attackTap();
      for(let j=0;j<12&&e.hp===before;j++){update(1/30);render()}
      check(e.hp<before&&G.dist===at,"Basic swing missed "+id);
    }
    Math.random=()=>.97;
    e.hp=1;e.plate=0;heroHit(e,2);
    check(load().chapter.cleared===i+5&&load().beast[id]===1&&!load().chapter.pending,"Victory "+id);
    if(e.colossal){
      check(G.reveal===e,"Missing reveal");
      while(G.reveal)update(1/30);
    }
    lootFlush();victories.push([at,id,S.chapter.marks]);
  }
  check(S.chapter.marks===5&&S.own["armour|sky_leviathan"]&&!S.own["armour|ouroboros"],"W2 guarantee");
  check(buyChapterGear("armour","feathercoil")&&S.chapter.marks===1,"Serpent purchase");
  await rigLoad("sky_leviathan");renderLook();
  $("#look button[data-id=sky_leviathan]").click();render();
  check(load().look.armour==="sky_leviathan"&&load().chapter.cleared===8,"Saved successor");
  G.dist=29500;G.enemies=[];spawnEncounter(.03);
  check(G.enemies[0].rig==="abyssal_spider"&&S.chapter.pending===29500,"Handoff");
  return victories;
}

async function fifthBlock(){
  const {check}=bot;
  const route=["solar_sphinx","legacy","hollow_moon","abyssal_one"],victories=[];
  Object.assign(G,{hs:"home",hx:HX,nextSpawn:Infinity,nextBoss:33500,dist:33500,moon:0,moonIn:Infinity});
  S.best=33500;S.chapter.cleared=16;S.chapter.last=33000;S.chapter.marks=0;
  check(chapterPrice("armour","deepwatch")===4&&chapterVisible("weapon","reef_hook")&&!chapterVisible("weapon","trench_fork"),"Entry gates");
  check(!milestoneMet(STAT.dawnshield)&&!milestoneMet(STAT.deepcurrent),"Early moves");
  renderLook();renderBeast();
  check(!$("#beast img[data-id=abyssal_one]")&&!$("#look [data-id=void_sovereign]"),"Spoiler");
  for(const [i,id] of route.entries()){
    const at=33500+500*i;
    G.dist=S.best=at;
    G.enemies=[];G.shots=[];G.nextSpawn=Infinity;G.hx=HX;G.hs="home";
    G.stamina=120;G.chainT=0;G.lastTap=-9;G.atkAnim=0;
    spawnEncounter(.03);
    if(i===0){
      die();check(load().chapter.pending===at&&G.nextBoss===at,"Lost retry");
      Object.assign(G,{dead:0,dist:at,hp:stats.maxHp,hs:"home",hx:HX});
      spawnEncounter(.03);
    }
    const e=G.enemies[0],want=id==="legacy"?chapterBoss(at):id;
    check(e?.rig===want&&load().chapter.pending===at,"Pending "+id);
    if(id==="legacy")check(!Object.values(CHAPTER_RIGS).includes(e.rig),"Legacy reused a chapter rig");
    if(e.colossal){
      check(e.atk===0&&e.plate,"Unsafe intro");
      for(let j=0;j<55;j++)update(1/30);
      render();const before=e.hp;
      attackTap();
      for(let j=0;j<12&&e.hp===before;j++){update(1/30);render()}
      check(e.hp<before&&G.dist===at,"Basic swing missed "+id);
    }
    Math.random=()=>.97;
    e.hp=1;e.plate=0;heroHit(e,2);
    check(load().chapter.cleared===i+17&&load().beast[e.rig]>=1&&!load().chapter.pending,"Victory "+id);
    if(e.colossal){
      check(G.reveal===e,"Missing reveal");
      while(G.reveal)update(1/30);
    }
    lootFlush();victories.push([at,e.rig,S.chapter.marks]);
  }
  check(milestoneMet(STAT.dawnshield)&&milestoneMet(STAT.deepcurrent),"Moves still locked");
  const regular=["deepwatch","voidwalker","leviathan","abyssal","trench_warden"];
  check(S.chapter.marks===5&&regular.some(id=>S.own["armour|"+id])&&!S.own["armour|void_sovereign"],"W5 guarantee");
  const won=regular.find(id=>S.own["armour|"+id]);
  const buy=won==="deepwatch"?"voidwalker":"deepwatch",price=chapterPrice("armour",buy);
  check(price>0&&buyChapterGear("armour",buy)&&S.chapter.marks===5-price&&S.own["armour|"+buy],"Abyss purchase");
  await rigLoad(won);renderLook();
  $(`#look button[data-id=${won}]`).click();render();
  check(load().look.armour===won&&load().chapter.cleared===20,"Saved successor");
  G.dist=35500;G.enemies=[];spawnEncounter(.03);
  check(G.enemies[0].rig==="iron_behemoth"&&S.chapter.pending===35500,"Handoff");
  return victories;
}

// R9: the finale block, then the story ending. It plays once: again after an interruption, never for a hero who has read it.
async function finaleBlock(){
  const {check}=bot;
  const route=["iron_behemoth","legacy","stone_giant","first_being"],victories=[];
  Object.assign(G,{hs:"home",hx:HX,nextSpawn:Infinity,nextBoss:35500,dist:35500,moon:0,moonIn:Infinity});
  S.best=35500;S.chapter.cleared=20;S.chapter.last=35000;S.chapter.marks=0;
  renderLook();renderBeast();
  check(!$("#beast img[data-id=first_being]"),"Spoiler");
  for(const [i,id] of route.entries()){
    const at=35500+500*i;
    G.dist=S.best=at;
    G.enemies=[];G.shots=[];G.nextSpawn=Infinity;G.hx=HX;G.hs="home";
    G.stamina=120;G.chainT=0;G.lastTap=-9;G.atkAnim=0;
    spawnEncounter(.03);
    if(i===0){
      die();check(load().chapter.pending===at&&G.nextBoss===at,"Lost retry");
      Object.assign(G,{dead:0,dist:at,hp:stats.maxHp,hs:"home",hx:HX});
      spawnEncounter(.03);
    }
    const e=G.enemies[0],want=id==="legacy"?chapterBoss(at):id;
    check(e?.rig===want&&load().chapter.pending===at,"Pending "+id);
    if(id==="legacy")check(!Object.values(CHAPTER_RIGS).includes(e.rig),"Legacy reused a chapter rig");
    if(e.colossal){
      check(e.atk===0&&e.plate,"Unsafe intro");
      for(let j=0;j<55;j++)update(1/30);
      render();const before=e.hp;
      attackTap();
      for(let j=0;j<12&&e.hp===before;j++){update(1/30);render()}
      check(e.hp<before&&G.dist===at,"Basic swing missed "+id);
    }
    Math.random=()=>.97;
    e.hp=1;e.plate=0;heroHit(e,2);
    check(load().chapter.cleared===i+21&&load().beast[e.rig]>=1&&!load().chapter.pending,"Victory "+id);
    if(id!=="first_being"){check(!load().chapter.finale,"Early ending");while(G.reveal)update(1/30);lootFlush()}
    victories.push([at,e.rig,S.chapter.marks]);
  }
  check(S.chapter.marks===5&&S.chapter.pickups.length===1&&S.own[S.chapter.pickups[0]],"Finale reward "+S.chapter.marks);
  // The game closes at any moment between the killing blow and the last line. The win stands and the ending waits.
  const won=JSON.stringify([S.chapter.marks,S.chapter.cleared,S.chapter.pickups,S.beast]),reopen=()=>{
    save();S=load();stats=calc();
    Object.assign(G,{dist:S.dist,nextBoss:nextBossAt(S.dist),nextSpawn:Infinity,enemies:[],shots:[],loot:[],reveal:null,ending:0,hs:"enter",hx:-50,hp:stats.maxHp});
    check(S.chapter.finale===1&&JSON.stringify([S.chapter.marks,S.chapter.cleared,S.chapter.pickups,S.beast])===won,"Interrupted win");
    check(G.nextBoss===37500&&chapterEncounter(chapterProgress())!=="W9","The finale came back");
  };
  const lines=[],draw=CanvasRenderingContext2D.prototype.fillText;
  const read=dt=>{let t=0;while(!G.ending&&t<9){update(dt);t+=dt}check(G.ending,"No ending");t=0;
    while(G.ending&&t<60){for(let i=0;i<speed;i++)update(dt);t+=dt;check(!G.enemies.length&&G.hp>0,"Danger in the ending")}return t};
  check(G.reveal,"Missing reveal");for(let i=0;i<20;i++)update(1/30);
  reopen(); // during the reveal
  for(let i=0;i<300&&!(G.ending>4);i++)update(1/30);
  check(G.ending>4&&load().chapter.finale===1,"Ending did not follow a restart");
  const stamina=G.stamina;attackTap();dodgeTap();check(G.stamina===stamina&&G.hs==="home","Fought in the ending");
  CanvasRenderingContext2D.prototype.fillText=function(t,...at){lines.push(t);const w=this.measureText(t).width;if(ENDING.includes(t))check(w<W-16,"Line too wide "+t);return draw.call(this,t,...at)};
  try{(bot.draw||render)()}finally{CanvasRenderingContext2D.prototype.fillText=draw}
  check(ENDING.every(t=>lines.includes(t)),"Lines missing");
  reopen(); // during the ending
  const from=G.dist,took=read(1/30);
  check(Math.abs(took-ENDING_T)<.2&&load().chapter.finale===2&&load().chapter.cleared===24,"Ending length "+took);
  check(G.dist>from&&G.dist<37500,"Road stopped");
  S=load();for(let i=0;i<60;i++)update(1/30);check(!G.ending,"Ending came twice");
  // The road goes on.
  G.nextSpawn=G.dist;for(let i=0;i<60&&!G.enemies.length;i++)update(1/30);check(G.enemies.length&&!G.enemies[0].boss,"Empty road");
  // A hero from a rank who never met the finale meets it on the endless road, with its ending. One who has read it only wins again.
  const again=finale=>{
    localStorage.setItem(KEY,JSON.stringify({...S,dist:13499,chapter:{cleared:finale?24:23,marks:0,last:0,finale},rank:{n:1,road:35500,slot:3}}));
    S=load();stats=calc();Object.assign(G,{dist:49000,nextBoss:nextBossAt(S.dist),enemies:[],shots:[],loot:[],hs:"home",hx:HX,hp:stats.maxHp});
    spawnEncounter(.03);const e=G.enemies[0];check(e?.rig==="first_being","Rank hero met "+e?.rig);
    e.hp=1;e.plate=0;heroHit(e,2);while(G.reveal)update(1/30);G.nextSpawn=Infinity;update(1/30);
    check(S.chapter.cleared===24&&S.chapter.endless===(finale?24:0)&&S.chapter.marks===(finale?4:3),"Rank hero's win "+JSON.stringify(S.chapter));
    return !!G.ending;
  };
  check(again(undefined)===true,"Rank hero without an ending");G.ending=0;
  check(again(2)===false,"Rank hero read it twice");
  return {victories,took};
}

async function fourthBlock(){
  const {check}=bot;
  const route=["thunder_golem","legacy","drowned_idol","eternal_king"],victories=[];
  Object.assign(G,{hs:"home",hx:HX,nextSpawn:Infinity,nextBoss:31500,dist:31500,moon:0,moonIn:Infinity});
  S.best=31500;S.chapter.cleared=12;S.chapter.last=31000;S.chapter.marks=0;
  check(chapterPrice("armour","crown_guard")===4&&chapterVisible("weapon","guard_sword")&&!chapterVisible("weapon","regent_halberd"),"Entry gates");
  renderLook();renderBeast();
  check(!$("#beast img[data-id=eternal_king]")&&!$("#look [data-id=last_dynasty]"),"Spoiler");
  for(const [i,id] of route.entries()){
    const at=31500+500*i;
    G.dist=S.best=at;
    G.enemies=[];G.shots=[];G.nextSpawn=Infinity;G.hx=HX;G.hs="home";
    G.stamina=120;G.chainT=0;G.lastTap=-9;G.atkAnim=0;
    spawnEncounter(.03);
    if(i===0){
      die();check(load().chapter.pending===at&&G.nextBoss===at,"Lost retry");
      Object.assign(G,{dead:0,dist:at,hp:stats.maxHp,hs:"home",hx:HX});
      spawnEncounter(.03);
    }
    const e=G.enemies[0],want=id==="legacy"?chapterBoss(at):id;
    check(e?.rig===want&&load().chapter.pending===at,"Pending "+id);
    if(id==="legacy")check(!Object.values(CHAPTER_RIGS).includes(e.rig),"Legacy reused a chapter rig");
    if(e.colossal){
      check(e.atk===0&&e.plate,"Unsafe intro");
      for(let j=0;j<55;j++)update(1/30);
      render();const before=e.hp;
      attackTap();
      for(let j=0;j<12&&e.hp===before;j++){update(1/30);render()}
      check(e.hp<before&&G.dist===at,"Basic swing missed "+id);
    }
    Math.random=()=>.97;
    e.hp=1;e.plate=0;heroHit(e,2);
    check(load().chapter.cleared===i+13&&load().beast[e.rig]>=1&&!load().chapter.pending,"Victory "+id);
    if(e.colossal){
      check(G.reveal===e,"Missing reveal");
      while(G.reveal)update(1/30);
    }
    lootFlush();victories.push([at,e.rig,S.chapter.marks]);
  }
  const regular=["crown_guard","bannerlord","thousand_blades","undying_king","royal_ascendant"];
  check(S.chapter.marks===5&&regular.some(id=>S.own["armour|"+id])&&!S.own["armour|last_dynasty"],"W4 guarantee");
  const won=regular.find(id=>S.own["armour|"+id]);
  const buy=won==="crown_guard"?"bannerlord":"crown_guard",price=chapterPrice("armour",buy);
  check(price>0&&buyChapterGear("armour",buy)&&S.chapter.marks===5-price&&S.own["armour|"+buy],"Royal purchase");
  await rigLoad(won);renderLook();
  $(`#look button[data-id=${won}]`).click();render();
  check(load().look.armour===won&&load().chapter.cleared===16,"Saved successor");
  G.dist=33500;G.enemies=[];spawnEncounter(.03);
  check(G.enemies[0].rig==="solar_sphinx"&&S.chapter.pending===33500,"Handoff");
  return victories;
}

async function thirdBlock(){
  const {check}=bot;
  const route=["abyssal_spider","legacy","mountain_troll","living_mountain"],victories=[];
  Object.assign(G,{hs:"home",hx:HX,nextSpawn:Infinity,nextBoss:29500,dist:29500,moon:0,moonIn:Infinity});
  S.best=29500;S.chapter.cleared=8;S.chapter.last=29000;S.chapter.marks=0;
  check(chapterPrice("armour","rootbound")===4&&chapterVisible("weapon","bark_maul")&&!chapterVisible("weapon","thorn_spear"),"Entry gates");
  renderLook();renderBeast();
  check(!$("#beast img[data-id=living_mountain]")&&!$("#look [data-id=living_fortress]"),"Spoiler");
  for(const [i,id] of route.entries()){
    const at=29500+500*i;
    G.dist=S.best=at;
    G.enemies=[];G.shots=[];G.nextSpawn=Infinity;G.hx=HX;G.hs="home";
    G.stamina=120;G.chainT=0;G.lastTap=-9;G.atkAnim=0;
    spawnEncounter(.03);
    if(i===0){
      die();check(load().chapter.pending===at&&G.nextBoss===at,"Lost retry");
      Object.assign(G,{dead:0,dist:at,hp:stats.maxHp,hs:"home",hx:HX});
      spawnEncounter(.03);
    }
    const e=G.enemies[0],want=id==="legacy"?chapterBoss(at):id;
    check(e?.rig===want&&load().chapter.pending===at,"Pending "+id);
    if(id==="legacy")check(!Object.values(CHAPTER_RIGS).includes(e.rig),"Legacy reused a chapter rig");
    if(e.colossal){
      check(e.atk===0&&e.plate,"Unsafe intro");
      for(let j=0;j<55;j++)update(1/30);
      render();const before=e.hp;
      attackTap();
      for(let j=0;j<12&&e.hp===before;j++){update(1/30);render()}
      check(e.hp<before&&G.dist===at,"Basic swing missed "+id);
    }
    Math.random=()=>.97;
    e.hp=1;e.plate=0;heroHit(e,2);
    check(load().chapter.cleared===i+9&&load().beast[e.rig]>=1&&!load().chapter.pending,"Victory "+id);
    if(e.colossal){
      check(G.reveal===e,"Missing reveal");
      while(G.reveal)update(1/30);
    }
    lootFlush();victories.push([at,e.rig,S.chapter.marks]);
  }
  const regular=["rootbound","mosswing","fault_knight","cloudpeak","earthshaker"];
  check(S.chapter.marks===5&&regular.some(id=>S.own["armour|"+id])&&!S.own["armour|living_fortress"],"W3 guarantee");
  const won=regular.find(id=>S.own["armour|"+id]);
  const buy=won==="rootbound"?"mosswing":"rootbound",price=chapterPrice("armour",buy);
  check(price>0&&buyChapterGear("armour",buy)&&S.chapter.marks===5-price&&S.own["armour|"+buy],"Mountain purchase");
  await rigLoad(won);renderLook();
  $(`#look button[data-id=${won}]`).click();render();
  check(load().look.armour===won&&load().chapter.cleared===12,"Saved successor");
  G.dist=31500;G.enemies=[];spawnEncounter(.03);
  check(G.enemies[0].rig==="thunder_golem"&&S.chapter.pending===31500,"Handoff");
  return victories;
}

async function abyssWeapons(){
  const {check}=bot;
  const ids=["reef_hook","trench_fork","undertow_axe"];
  await Promise.all([...ids,"dawn_buckler"].map(rigLoad));
  Object.assign(S.look,{shield:"dawn_buckler",armour:null});Math.random=()=>.5;stats=calc();stats.crit=0;
  const reach=[],finish=[];
  for(const [i,id] of ids.entries()){
    const piece=chapterPiece("weapon",id);
    check(piece.world===5&&piece.ordinal===i+1&&piece.released&&!chapterVisible("weapon",id),"Locked gate "+id);
    S.look.weapon=id;stats=calc();stats.crit=0;stats.dmg=1000;
    Object.assign(G,{stamina:120,hs:"home",hx:HX,chainT:0,lastTap:-9,enemies:[],lunge:0,counterT:0,inv:0});
    attackTap();render();check(G.stamina===100&&G.lunge>0,"Miss "+id);
    const pack=Array.from({length:3},()=>makeEnemy(false,"ghoul")),e=pack[0];
    reach.push(heroReach(e));
    pack.forEach((m,n)=>{m.hp=m.maxHp=1e6;m.plate=0;m.armor=0;m.x=HX+heroReach(e)+n*40});
    G.enemies=[...pack];G.inv=0;heroHit(e,2);finish.push(1e6-e.hp);
    check(pack.slice(1).every(m=>m.hp===1e6),"Spill "+id);
    check((G.inv>0)===(i===2),"Undertow "+id);
    if(i===2){
      const hp=G.hp;hitHero(5,pack[1]);check(G.hp===hp,"Undertow let a hit through");
      const b=makeEnemy(true,"ogre_brute");b.heavy=true;hitHero(5,b);check(G.hp<hp,"Undertow dodged a heavy");
    }
    G.inv=0;e.breakable=true;beginAttack(e);e.breakable=true;heroHit(e,2);check(e.staggers>=1&&!e.atk,"Interrupt "+id);
  }
  // Trench Fork: two prong strikes of 30% ride on the finisher only.
  S.look.weapon="trench_fork";stats=calc();stats.crit=0;stats.dmg=1000;
  const one=i=>{const f=makeEnemy(false,"ghoul");Object.assign(f,{hp:1e6,maxHp:1e6,plate:0,armor:0});G.enemies=[f];G.counterT=0;G.exchangeWeapon=null;G.exchange=null;heroHit(f,i);return 1e6-f.hp};
  const base=WEAPON_COMBAT.trench_fork;delete WEAPON_COMBAT.trench_fork.prongs;const plainFin=one(2);base.prongs={count:2,ratio:.3};
  const fork=one(2)/plainFin,opener=one(0);
  check(Math.abs(fork-1.6)<.03,"Prongs "+fork);
  delete base.prongs;const plainOpen=one(0);base.prongs={count:2,ratio:.3};
  check(opener===plainOpen,"Prongs on an opener");
  check(WEAPON_COMBAT.reef_hook.interval<1&&reach[0]<reach[1],"Reef Hook reach "+reach);
  return {reach,finish,fork};
}

async function kingWeapons(){
  const {check}=bot;
  const ids=["guard_sword","regent_halberd","crown_splitter"];
  await Promise.all([...ids,"dawn_buckler"].map(rigLoad));
  Object.assign(S.look,{shield:"dawn_buckler",armour:null});Math.random=()=>.5;stats=calc();stats.crit=0;
  const reach=[];
  for(const [i,id] of ids.entries()){
    const piece=chapterPiece("weapon",id);
    check(piece.world===4&&piece.ordinal===i+1&&piece.released&&!chapterVisible("weapon",id),"Locked gate "+id);
    S.look.weapon=id;
    Object.assign(G,{stamina:120,hs:"home",hx:HX,chainT:0,lastTap:-9,enemies:[],lunge:0,counterT:0});
    attackTap();render();check(G.stamina===100&&G.lunge>0,"Miss "+id);
    const pack=Array.from({length:4},()=>makeEnemy(false,"ghoul"));
    const e=pack[0],far=makeEnemy(false,"ghoul");
    reach.push(heroReach(e));
    pack.forEach((m,n)=>{m.hp=10000;m.plate=0;m.x=HX+heroReach(e)+n*40});
    far.hp=10000;far.x=HX+900;
    G.enemies=[...pack,far];beginAttack(e);render();
    heroHit(e,2);
    const swept=pack.slice(1).filter(m=>m.hp<10000).length;
    check(swept===(i===1?3:0)&&far.hp===10000,"Sweep "+id+" "+swept);
    e.breakable=true;beginAttack(e);e.breakable=true;heroHit(e,2);check(e.staggers>=1&&!e.atk,"Interrupt "+id);
  }
  // Crown Splitter: +40% on a lone foe only.
  const strike=(n)=>{const foes=Array.from({length:n},()=>makeEnemy(false,"ghoul"));foes.forEach(f=>{f.hp=f.maxHp=1e6;f.plate=0;f.armor=0});G.enemies=foes;G.counterT=0;stats.dmg=1000;heroHit(foes[0],0);return 1e6-foes[0].hp};
  S.look.weapon="crown_splitter";stats=calc();stats.crit=0;
  const solo=strike(1)/strike(2);
  check(Math.abs(solo-1.4)<.03,"Lone foe "+solo);
  // Guard Sword: an ordinary hit is parried for 25% and primes one counter; heavies ignore it.
  const taken=w=>{S.look.weapon=w;stats=calc();stats.guard=0;stats.maxHp=1e4;Object.assign(G,{hp:1e4,inv:0,form:null,iceT:0,dead:0,counterT:0});hitHero(100,null);return 1e4-G.hp};
  const parried=taken("guard_sword"),primed=G.counterT>0,plain=taken("quarry_blade");
  check(Math.abs(parried/plain-.75)<.02&&primed&&!G.counterT,"Parry "+parried+"/"+plain);
  S.look.weapon="guard_sword";stats=calc();G.counterT=0;G.hp=stats.maxHp;
  const boss=makeEnemy(true,"ogre_brute");boss.heavy=true;hitHero(5,boss);check(!G.counterT,"Heavy parried");
  check(reach[1]>reach[0]&&reach[1]>reach[2],"Reach "+reach);
  return {reach,solo,parried,plain};
}

async function giantSwords(){
  const {check,step}=bot;
  const ids=["gatebreaker","glacier_tomb","noonfall"],bases=["storm_maul","samurai","tide_axe"],landed={};
  const hero=RIG.master.ground[1]-rigPt("samurai","body")[1];
  await Promise.all(ids.map(rigLoad));
  for(const [i,id] of ids.entries()){
    S.own={};
    check(RIG.manifest.tips[id][0]>hero*1.5,"Not oversized "+id);
    check(gearStats("weapon",id).r===3&&locked("weapon",id),"Rarity "+id);
    for(const k of ["damage","interval","style","throughGuard"])check(WEAPON_COMBAT[id][k]===WEAPON_COMBAT[bases[i]][k],"Class rule "+id+" "+k);
    // Only a boss at or past the unlock distance can drop it.
    for(const r in RARES)if(r!==id)for(const s of LOOK_OPT)S.own[s+"|"+r]=1;
    const drops=(dist,boss)=>{S.best=G.dist=dist;G.loot=[];dropGear(boss);const hit=G.loot.some(l=>l.id===id);G.loot=[];return hit};
    check(!drops(RARES[id]-1,true)&&!drops(RARES[id],false)&&drops(RARES[id],true),"Drop gate "+id);
    awardGear("weapon",id);S.look.weapon=id;save();
    check(lookSanitize(load().look).weapon===id,"Restore "+id);
    stats=calc();G.dist=S.best=0;
    // Up to 80% of reach every live swing must land by tip contact. Nearer the limit some strokes whiff, as they do for
    // Tide Axe and Regent Halberd, so the 95% count is reported and not required.
    const e=makeEnemy(false,"ghoul"),swings=part=>{const x=HX+heroReach(e)*part;let hits=0;
    for(let n=0;n<9;n++){
      Object.assign(e,{x,hp:1e9,maxHp:1e9,plate:0,armor:0,atk:0,cd:1e9,ko:0,spd:0});
      Object.assign(G,{enemies:[e],hs:n%3?G.hs:"home",hx:HX,stamina:100,nextSpawn:Infinity,inv:9});
      if(n%3===0)G.chainT=0;
      attackTap();check(G.hs==="combo","No swing "+id);
      while(G.hs==="combo"){e.x=x;e.ko=0;e.atk=0;step()}
      if(e.hp<1e9)hits++;
    }
    return hits};
    landed[id]={melee:+(meleeRange(e)/heroReach(e)).toFixed(2),at80:swings(.8),at95:swings(.95)};
    check(landed[id].at80===9&&landed[id].melee<.8,"Tip whiffed "+id+" "+JSON.stringify(landed[id]));
  }
  return landed;
}

async function summitWeapons(){
  const {check}=bot;
  const ids=["bark_maul","thorn_spear","summit_edge"];
  await Promise.all([...ids,"dawn_buckler"].map(rigLoad));
  Object.assign(S.look,{shield:"dawn_buckler"});Math.random=()=>.5;stats.crit=0;
  const reach=[];
  for(const [i,id] of ids.entries()){
    S.look.weapon=id;
    Object.assign(G,{stamina:120,hs:"home",hx:HX,chainT:0,lastTap:-9,enemies:[],lunge:0});
    attackTap();render();check(G.stamina===100&&G.lunge>0,"Miss "+id);
    const pack=Array.from({length:4},()=>makeEnemy(false,"ghoul"));
    const e=pack[0],boss=makeEnemy(true,"the_colossus");
    reach.push(heroReach(e));
    pack.forEach((m,n)=>{m.hp=10000;m.x=HX+heroReach(e)+n*26});
    G.enemies=[...pack,boss];beginAttack(e);render();
    const old=boss.hp;heroHit(e,2);
    check(!e.atk===(i===0),"Stagger");
    check(pack.slice(1).filter(m=>m.hp<10000).length===(i===1?2:0)&&boss.hp===old,"Pierce limit");
    if(i===2)check(10000-e.hp>stats.dmg*TAP_DMG*1.5,"Heavy finisher");
    beginAttack(e);e.heavy=true;heroHit(e,2);check(e.atk>0,"Heavy bypass");
    e.breakable=true;heroHit(e,2);check(e.staggers===1&&!e.atk,"Interrupt");
  }
  check(reach[1]>reach[0]&&reach[1]>reach[2],"Reach");
  return reach;
}

async function abyssSets(){
  const {check}=bot;
  const ids=["deepwatch","voidwalker","leviathan","abyssal","trench_warden","void_sovereign"];
  await Promise.all(ids.map(rigLoad));
  Object.assign(G,{hs:"home",hx:HX,chainT:0,inv:0,nextSpawn:Infinity,counterT:0,buff:0,streak:0,streakT:0});
  for(const [i,id] of ids.entries()){
    const piece=chapterPiece("armour",id);
    check(piece.world===5&&piece.released&&!chapterVisible("armour",id),"Locked gate "+id);
    S.own["armour|"+id]=1;S.look.armour=id;save();
    check(lookSanitize(load().look).armour===id,"Restore "+id);
    check(!!RIG.chars[id].flight===[1,3,5].includes(i),"Flight "+id);
    stats=calc();render();
  }
  S.own["armour|titan"]=1;
  const big=armour=>{S.look.armour=armour;stats=calc();stats.maxHp=1e4;Object.assign(G,{hp:1e4,inv:0,hs:"home",form:null,iceT:0,dead:0,trenchT:0,royal:null});};
  const heavy=armour=>{big(armour);const b=makeEnemy(true,"ogre_brute");b.heavy=true;hitHero(5,b);return 1e4-G.hp};
  check(Math.abs(heavy("deepwatch")/heavy("titan")-.85)<.01,"Deepwatch heavy");
  const refund=armour=>{big(armour);G.stamina=0;G.inv=.2;G.hs="dodge";G.dodged=false;hitHero(5,makeEnemy(false,"ghoul"));return G.stamina};
  check(refund("voidwalker")-refund("titan")===10,"Voidwalker stamina");
  Math.random=()=>.5;
  const hit=(armour,i,make)=>{
    S.look.armour=armour;stats=calc();stats.crit=0;stats.leech=0;stats.dmg=1000;
    Object.assign(G,{counterT:0,form:null,streak:0,streakT:0,trenchT:0});
    const e=make();e.plate=0;e.guarding=e.warded=false;e.armor=0;e.hp=e.maxHp=1e6;G.enemies=[e];
    heroHit(e,i);return 1e6-e.hp;
  };
  const boss=()=>makeEnemy(true,"ogre_brute"),plain=()=>makeEnemy(false,"ghoul");
  const lev=hit("leviathan",0,boss)/hit("titan",0,boss),levPlain=hit("leviathan",0,plain)/hit("titan",0,plain);
  check(Math.abs(lev-1.15)<.03&&Math.abs(levPlain-1)<.03,"Leviathan bosses "+lev);
  // Abyssal: the steal is capped at 2% of max HP per hit.
  S.look.armour="abyssal";stats=calc();stats.maxHp=1e4;stats.leech=0;stats.crit=0;G.hp=5000;stats.dmg=10;
  let e=plain();e.hp=1e6;e.plate=0;G.enemies=[e];heroHit(e,0);const small=G.hp-5000,dealt=1e6-e.hp;
  check(Math.abs(small-dealt*.05)<1,"Abyssal share "+small);
  G.hp=5000;stats.dmg=1e5;heroHit(e,0);check(G.hp-5000===200,"Abyssal cap "+(G.hp-5000));
  // Trench Warden: one finisher anchors the next normal hit only.
  big("trench_warden");stats.dmg=10;e=plain();e.hp=1e6;G.enemies=[e];heroHit(e,0);check(!G.trenchT,"Anchored on an opener");
  heroHit(e,2);check(G.trenchT===3,"Missing anchor");
  hitHero(100,e);const half=1e4-G.hp;G.hp=1e4;hitHero(100,e);const full=1e4-G.hp;
  check(half*2===full&&!G.trenchT,"Anchor "+half+"/"+full);
  heroHit(e,2);heroCombat(null,3.1);check(!G.trenchT,"Anchor expiry");
  // Void Sovereign: basic hits on several foes fill one capped store, released once on expiry.
  S.look.armour="void_sovereign";stats=calc();stats.crit=0;stats.leech=0;stats.dmg=1000;
  const piece=chapterPiece("armour","void_sovereign");
  const pack=[0,1,2].map(()=>{const f=makeEnemy(false,"ghoul");Object.assign(f,{plate:0,armor:0,hp:1e7,maxHp:1e7});return f});
  G.enemies=[...pack];G.form=null;piece.released=false;startForm();check(!G.form,"Unreleased form");
  piece.released=true;startForm();const form=G.form;check(form&&form.store===0,"Disc missing");
  for(let k=0;k<20;k++)heroHit(pack[k%3],k%3);
  check(form.store===form.cap,"Store not capped "+form.store+"/"+form.cap);
  const before=pack.map(f=>f.hp);updateForm(form.left+.01);
  const pulse=pack.reduce((n,f,k)=>n+before[k]-f.hp,0);
  check(!G.form&&pulse>form.cap*.99&&pulse<=form.cap,"Pulse "+pulse+"/"+form.cap);
  updateForm(1);check(pack.every((f,k)=>before[k]-f.hp===pulse/3||Math.abs(before[k]-f.hp-pulse/3)<2),"Second pulse");
  // An empty battlefield discards the store.
  G.enemies=[...pack];startForm();heroHit(pack[0],0);const stored=G.form.store;
  for(const f of pack){f.hp=0;f.dead=.001}
  const left=pack.map(f=>f.hp);updateForm(.01);
  check(stored>0&&!G.form&&pack.every((f,k)=>f.hp===left[k]),"Pulse on an empty field");
  G.enemies=[makeEnemy(false,"ghoul")];startForm();die();check(!G.form,"Form survived death");
  return {lev,half,full,cap:form.cap,pulse};
}

async function kingSets(){
  const {check}=bot;
  const ids=["crown_guard","bannerlord","thousand_blades","undying_king","royal_ascendant","last_dynasty"];
  await Promise.all(ids.map(rigLoad));
  Object.assign(G,{hs:"home",hx:HX,chainT:0,inv:0,nextSpawn:Infinity,counterT:0,buff:0,streak:0,streakT:0});
  for(const [i,id] of ids.entries()){
    const piece=chapterPiece("armour",id);
    check(piece.world===4&&piece.released&&!chapterVisible("armour",id),"Locked gate "+id);
    S.own["armour|"+id]=1;S.look.armour=id;save();
    check(lookSanitize(load().look).armour===id,"Restore "+id);
    check(!!RIG.chars[id].flight===[1,4].includes(i),"Flight "+id);
    stats=calc();render();
  }
  S.own["armour|titan"]=1;
  // Crown Guard: ordinary hits land 10% lighter.
  const taken=armour=>{S.look.armour=armour;stats=calc();stats.guard=0;stats.maxHp=1e4;Object.assign(G,{hp:stats.maxHp,inv:0,form:null,iceT:0,dead:0});hitHero(100,null);return stats.maxHp-G.hp};
  check(Math.abs(taken("crown_guard")/taken("titan")-.9)<.02,"Crown Guard defence");
  Math.random=()=>.5;
  const hit=(armour,i,{streak=0,crit=0,make=()=>makeEnemy(false,"ghoul")}={})=>{
    S.look.armour=armour;stats=calc();stats.crit=crit;stats.leech=0;stats.dmg=1000;
    Object.assign(G,{counterT:0,form:null,streak,streakT:streak?2:0});
    const e=make();e.plate=0;e.guarding=e.warded=false;e.armor=0;e.hp=e.maxHp=1e6;G.enemies=[e];
    heroHit(e,i);return 1e6-e.hp;
  };
  const combo=hit("bannerlord",1,{streak:2})/hit("titan",1,{streak:2}),early=hit("bannerlord",1,{streak:1})/hit("titan",1,{streak:1});
  check(Math.abs(combo-1.15)<.03&&Math.abs(early-1)<.03,"Bannerlord combo "+combo);
  const blades=hit("thousand_blades",2)/hit("titan",2),bladeOpen=hit("thousand_blades",0)/hit("titan",0);
  check(Math.abs(blades-1.3)<.03&&Math.abs(bladeOpen-1)<.03,"Thousand Blades "+blades);
  const crit=hit("royal_ascendant",0,{crit:1})/hit("titan",0,{crit:1}),plain=hit("royal_ascendant",0)/hit("titan",0);
  check(Math.abs(crit-1.2)<.03&&Math.abs(plain-1)<.03,"Royal Ascendant crits "+crit);
  S.look.armour="undying_king";stats=calc();G.hp=stats.maxHp;check(healGain()===1,"Undying at full");
  G.hp=stats.maxHp*.3;check(healGain()===1.5,"Undying low");
  S.look.armour="titan";check(healGain()===1,"Heal leak");
  // Last Dynasty: misses spend nothing, three connected hits spend exactly three soldiers.
  S.look.armour="last_dynasty";stats=calc();stats.crit=0;stats.leech=0;stats.dmg=1000;
  const piece=chapterPiece("armour","last_dynasty");
  const boss=makeEnemy(true,"ogre_brute");Object.assign(boss,{plate:0,armor:0,hp:1e6,maxHp:1e6,x:HX+600});
  G.enemies=[boss];G.form=null;piece.released=false;startForm();check(!G.form,"Unreleased form");
  piece.released=true;startForm();check(G.form?.soldiers===3,"Court missing");
  Object.assign(G,{stamina:120,hs:"home",chainT:0,lastTap:-9,atkAnim:0});
  attackTap();for(let j=0;j<30;j++){update(1/30);render()}
  check(boss.hp===1e6&&G.form.soldiers===3,"Miss spent a soldier");
  const gains=[];
  for(let i=0;i<4;i++){
    G.counterT=0;const solo=G.form.soldiers;const before=boss.hp;heroHit(boss,i%3);gains.push([solo-G.form.soldiers,before-boss.hp]);
  }
  check(gains.map(g=>g[0]).join()==="1,1,1,0"&&G.form.soldiers===0,"Soldier count "+JSON.stringify(gains));
  G.form.left=4;G.form.soldiers=1;const weak=makeEnemy(false,"ghoul");weak.hp=1;G.form.foes.push(weak);G.enemies.push(weak);
  heroHit(weak,0);check(G.form?.soldiers===1||!G.form,"Soldier spent on a kill");
  G.enemies=[boss];startForm();check(G.form.soldiers===3,"Refresh stacked");
  render();die();check(!G.form,"Form survived death");
  return {combo,blades,crit,gains};
}

async function mountainSets(){
  const {check}=bot;
  const ids=["rootbound","mosswing","fault_knight","cloudpeak","earthshaker","living_fortress"];
  await Promise.all(ids.map(rigLoad));
  Object.assign(G,{hs:"home",hx:HX,chainT:0,inv:0,nextSpawn:Infinity,counterT:0,buff:0});
  for(const [i,id] of ids.entries()){
    const piece=chapterPiece("armour",id);
    check(piece.world===3&&piece.released&&!chapterVisible("armour",id),"Locked gate "+id);
    S.own["armour|"+id]=1;S.look.armour=id;save();
    check(lookSanitize(load().look).armour===id,"Restore "+id);
    check(!!RIG.chars[id].flight===[1,3].includes(i),"Flight "+id);
    stats=calc();render();
  }
  S.look.armour="rootbound";stats=calc();
  const regen=stats.regen;S.look.armour="titan";S.own["armour|titan"]=1;stats=calc();
  check(Math.abs(regen-stats.regen-.003)<1e-9,"Rootbound regen");
  S.look.armour="mosswing";check(healGain()===1.25,"Mosswing heal");
  S.look.armour="titan";check(healGain()===1,"Heal leak");
  // Fixed rolls: compare each set against Titan on the same hit.
  Math.random=()=>.5;
  const hit=(armour,i,make)=>{
    S.look.armour=armour;stats=calc();stats.crit=0;stats.leech=0;stats.dmg=1000;G.counterT=0;G.form=null;
    const e=make();e.plate=0;e.guarding=e.warded=false;e.armor=0;e.hp=e.maxHp=1e6;G.enemies=[e];
    heroHit(e,i);return 1e6-e.hp;
  };
  const elite=()=>makeEnemy(false,"ghoul",true),plain=()=>makeEnemy(false,"ghoul");
  const fault=hit("fault_knight",2,plain)/hit("titan",2,plain),faultOpen=hit("fault_knight",0,plain)/hit("titan",0,plain);
  check(Math.abs(fault-1.2)<.03&&Math.abs(faultOpen-1)<.03,"Fault Knight finisher "+fault);
  const cloud=hit("cloudpeak",0,elite)/hit("titan",0,elite),cloudPlain=hit("cloudpeak",0,plain)/hit("titan",0,plain);
  check(Math.abs(cloud-1.25)<.03&&Math.abs(cloudPlain-1)<.03,"Cloudpeak elites "+cloud);
  // Earthshaker: one finisher splash to a nearby foe only.
  S.look.armour="earthshaker";stats=calc();stats.crit=0;stats.dmg=1000;
  const [a,b,c]=[0,1,2].map(()=>makeEnemy(false,"ghoul"));
  for(const [k,e] of [a,b,c].entries()){e.x=HX+80+[0,90,400][k];e.hp=e.maxHp=1e6;e.plate=0;e.armor=0}
  G.enemies=[a,b,c];heroHit(a,0);check(b.hp===1e6,"Splash on opener");
  heroHit(a,2);const splash=1e6-b.hp;
  check(splash>0&&c.hp===1e6,"Splash range");
  // Living Fortress: dodge keeps the ward, one heavy spends it, a second heavy lands in full.
  S.look.armour="living_fortress";stats=calc();
  const boss=makeEnemy(true,"ogre_brute"),pack=makeEnemy(true,"ogre_brute");
  for(const e of [boss,pack]){e.plate=0;e.hp=e.maxHp=1e6;e.heavy=true}
  G.enemies=[boss,pack];
  const piece=chapterPiece("armour","living_fortress");
  piece.released=false;startForm();check(!G.form,"Unreleased form");
  piece.released=true;startForm();check(G.form?.charged,"Ward missing");
  G.hp=stats.maxHp;G.hs="dodge";G.inv=.1;G.dodged=false;hitHero(5,boss);
  check(G.form.charged&&G.hp===stats.maxHp,"Dodge spent the ward");
  G.hs="home";G.inv=0;hitHero(5,null);check(G.form.charged,"Ordinary hit spent the ward");
  G.hp=stats.maxHp;hitHero(5,boss);
  const warded=stats.maxHp-G.hp,shock=1e6-boss.hp;
  G.hp=stats.maxHp;hitHero(5,pack);const full=stats.maxHp-G.hp;
  check(!G.form.charged&&shock>0&&pack.hp===1e6,"Ward spent twice");
  check(warded<full*.5,"Ward absorbed too little");
  G.form.charged=true;die();check(!G.form,"Form survived death");
  return {fault,cloud,splash,warded,full,shock};
}

async function abyssFoes(){
  const {check}=bot;
  const sizes={},seen={};
  G.dist=22500;
  const ids=["reef_widow","lantern_eel","astral_ram"];
  for(const id of ids){
    check(RIG.manifest.combat[id].greater===4&&!Array.from({length:200},()=>enemyRig(false)).includes(id),"Ordinary roll "+id);
    for(const mode of ["hit","dodge","miss","back"]){
      Object.assign(G,{hp:stats.maxHp,inv:0,hs:"home",dodgeT:-1,hx:HX,walk:false,fx:[],dodged:false});
      const e=makeEnemy(false,id),other=makeEnemy(false,"ghoul");
      e.dmg=5;
      sizes[id]=e.size*(190-rigPt(id,"bar")[1])/(190-rigPt("samurai","bar")[1]);
      check(sizes[id]>=5&&sizes[id]<=15&&!SWARM_RIGS.includes(id),"Field size "+id);
      e.x=HX+heroReach(e)-2+(mode==="miss"?300:0);
      G.enemies=mode==="hit"||mode==="back"?[e]:[e,other];
      beginAttack(e);
      const advance=dt=>{updateEnemy(e,dt,0,null);if(G.enemies.length>1)updateEnemy(other,dt,0,e)};
      while(e.atk<e.wind*.35)advance(.02);
      if(id==="reef_widow"){
        check(e.breakable&&e.coils===1&&G.fx.some(f=>f.k==="coil"),"No coil");
        const rig=RIG.chars[id],end=rigPt(id,"strike");
        const tip=RigDetail.point(rig,"hook",[176,181],{clip:"strike",amp:1,beat:1});
        check(Math.hypot(tip[0]-end[0],tip[1]-end[1])<.1,"Hook missed the fixed G4 contact");
      }
      if(id==="astral_ram"){
        check(e.lowered,"Horns not lowered");
        const rig=RIG.chars[id], pose={clip:"strike",amp:1,beat:1};
        const [x,y]=RigDetail.point(rig,"head",[215,120],pose);
        const end=rigPt(id,"strike"), shift=actorShift(e,1,G.t,false);
        check(Math.hypot((x-end[0])*foeScale(e)+shift.e*e.size-RAM_RUSH,
                         (y-end[1])*foeScale(e)+shift.f*e.size)<1,"Ram muzzle missed rush contact");
        for(const beat of [0,.34,.68,1,2]){
          for(const foot of ["hind","back","fore","front"]){
            const base=[rig.bones[foot][0],190];
            const [u,v]=RigDetail.point(rig,foot,base,{...pose,beat});
            check(Math.hypot(u-base[0],v-190)<.01,foot+" shifted at "+beat);
          }
        }
      }
      while(e.atk<e.wind*.65)advance(.02);
      if(id==="reef_widow")check(e.coils===2,"Second coil");
      if(id==="lantern_eel"){
        check(e.flashed&&G.fx.some(f=>f.k==="flash"),"No flash");
        const rig=RIG.chars[id],end=rigPt(id,"strike"),at=beat=>({clip:"strike",amp:1,beat});
        const tip=RigDetail.point(rig,"lantern",[194,64],at(1));
        check(Math.hypot(tip[0]-end[0],tip[1]-end[1])<.1,"Lantern missed the fixed G4 contact");
        for(const beat of [0,.6,1,1.5,2]){
          const base=RigDetail.point(rig,"belly",[60,188],at(beat));
          check(Math.hypot(base[0]-60,base[1]-188)<.01,"Belly shifted at "+beat);
        }
        // The light runs down the rod into the gills, so each lamp peaks after the one before it.
        const lit=["lamp","bead_1","bead","gill_2","gill_1","gill"].map(k=>[...Array(98).keys()].map(i=>i/100).find(b=>RigDetail.swell(rig,k,at(b))>1.15));
        check(lit.every((b,i)=>b&&(!i||b>lit[i-1])),"Light out of order "+lit);
      }
      while(e.atk<e.wind-.08)advance(.02);
      check(G.hp===stats.maxHp,"Early contact");
      // Stepping back a hero length clears an ordinary blow but not the ram's rush.
      if(mode==="back")G.hx=HX-130;
      if(mode==="dodge")dodgeTap();
      updateFx(1);(bot.draw||render)();advance(.1);(bot.draw||render)();
      const hit=G.hp<stats.maxHp;
      check(e.hit===1&&hit===(mode==="hit"||mode==="back"&&id==="astral_ram"),id+" "+mode);
      seen[id+" "+mode]=hit;
      check(!e.breakable,"Coils open after contact");
      if(id==="lantern_eel"&&mode!=="miss")check(G.fx.some(f=>f.k==="pulse"),"No pulse");
      if(mode==="dodge")check(G.dodged,"No counter");
      advance(e.end-e.atk+.01);
      check(!e.atk&&e.cd>0,"Recovery");
    }
  }
  // Counter: a finisher during the coils staggers the widow, an ordinary hit does not.
  Object.assign(G,{hp:stats.maxHp,inv:0,hs:"home",hx:HX,fx:[],counterT:0});
  const widow=makeEnemy(false,"reef_widow");widow.x=HX+heroReach(widow)-2;widow.hp=widow.maxHp=1e5;G.enemies=[widow];
  beginAttack(widow);heroHit(widow,0);check(widow.atk>0,"Opener interrupted");
  heroHit(widow,2);check(!widow.atk&&widow.staggers===1,"Finisher missed the coils");
  return {sizes,seen};
}

async function mountainFoes(){
  const {check}=bot;
  const sizes={};
  G.dist=18000;
  const ids=["thorn_elder","crown_sentinel","bronze_herald"];
  for(const id of ids){
    check(RIG.manifest.combat[id].greater===3&&!Array.from({length:200},()=>enemyRig(false)).includes(id),"Ordinary roll "+id);
    for(const mode of ["hit","dodge","miss"]){
      Object.assign(G,{hp:stats.maxHp,inv:0,hs:"home",dodgeT:-1,hx:HX,walk:false,fx:[],dodged:false});
      const e=makeEnemy(false,id),other=makeEnemy(false,"ghoul");
      e.dmg=5;
      sizes[id]=e.size*(190-rigPt(id,"bar")[1])/(190-rigPt("samurai","bar")[1]);
      check(sizes[id]>=5&&sizes[id]<=15&&!SWARM_RIGS.includes(id),"Field size "+id);
      e.x=HX+heroReach(e)-2+(mode==="miss"?300:0);
      G.enemies=mode==="hit"?[e]:[e,other];
      beginAttack(e);
      const advance=dt=>{updateEnemy(e,dt,0,null);if(G.enemies.length>1)updateEnemy(other,dt,0,e)};
      while(e.atk<e.wind*.3)advance(.02);
      if(id==="thorn_elder")check(e.breakable&&G.fx.some(f=>f.k==="bud"),"Bud closed");
      if(id==="bronze_herald")check(e.guarding,"Shield not raised");
      while(e.atk<e.wind*.5)advance(.02);
      if(id==="crown_sentinel")check(e.feinted&&attackPose(e)>0&&G.hp===stats.maxHp,"Feint");
      while(e.atk<e.wind-.08)advance(.02);
      check(G.hp===stats.maxHp,"Early contact");
      if(id==="crown_sentinel"){ // ART-13: soles stay planted, both hands stay on the haft, the feint moves the shoulder and only the chop brings the edge down
        const rig=RIG.chars[id],strike=beat=>({clip:"strike",t:0,amp:0,wind:.45,beat,hold:1}),at=(bone,p,beat)=>RigDetail.point(rig,bone,p,strike(beat));
        const edge=beat=>at("axe",[210.5,96.6],beat),crown=beat=>at("pauldron",[30,20],beat);
        for(let beat=0;beat<=2;beat+=.0125){
          for(const [boot,left] of [["boot_far",102],["boot_near",34]])for(const x of [left,left+56]){
            const p=at(boot,[x,188],beat);check(Math.hypot(p[0]-x,p[1]-188)<.01,"Sliding Sentinel sole "+[boot,beat,p]);
          }
          const hand=rig.bones.grip_far,a=at("vambrace_far",hand,beat),b=at("grip_far",hand,beat);
          check(Math.hypot(a[0]-b[0],a[1]-b[1])<4,"The far hand left the haft "+[beat,a,b]);
          for(const p of [[190,118],[215,82]])check(at("axe",p,beat)[1]<190,"Axe below the ground "+[beat,at("axe",p,beat)]);
        }
        check(crown(.45)[0]>crown(.35)[0]+15&&edge(.45)[1]<130,"The feint is not a shoulder feint "+[crown(.35),crown(.45),edge(.45)]);
        const [x,y]=edge(1),[sx,sy]=rigPt(id,"strike");
        check(Math.hypot(x-sx,y-sy)<1&&edge(.91)[1]<40,"The chop missed its strike point "+[x,y,edge(.91)]);
      }
      if(id==="bronze_herald"){
        check(!e.guarding,"Shield held into the bash");
        const rig=RIG.chars[id],pose=beat=>({clip:"strike",beat,amp:0});
        const [x,y]=RigDetail.point(rig,"lance",[179,181],pose(1)),[sx,sy]=rigPt(id,"strike");
        check(Math.hypot(x-sx,y-sy)<.5,"Shield rim missed its field impact");
        for(const beat of [0,.34,.55,.76,1,1.14,1.45,2]){
          for(const [boot,left] of [["boot_far",99],["boot_near",36]]){
            for(const toe of [left,left+52]){
              const [u,v]=RigDetail.point(rig,boot,[toe,190],pose(beat));
              check(Math.hypot(u-toe,v-190)<.01,"Sliding Herald sole "+[boot,beat]);
            }
          }
        }
      }
      if(mode==="dodge")dodgeTap();
      updateFx(1);render();advance(.1);render();
      check(e.hit===1&&(G.hp<stats.maxHp)===(mode==="hit"),id+" "+mode);
      check(!e.breakable,"Bud open after contact");
      if(mode==="dodge")check(G.dodged,"No counter");
      advance(e.end-e.atk+.01);
      check(!e.atk&&e.cd>0,"Recovery");
    }
  }
  // Counters: a finisher shuts the bud, an ordinary hit does not; the raised shield blocks.
  Object.assign(G,{hp:stats.maxHp,inv:0,hs:"home",hx:HX,fx:[],counterT:0});
  const elder=makeEnemy(false,"thorn_elder");elder.x=HX+heroReach(elder)-2;elder.hp=elder.maxHp=1e5;G.enemies=[elder];
  beginAttack(elder);heroHit(elder,0);check(elder.atk>0,"Opener interrupted");
  heroHit(elder,2);check(!elder.atk&&elder.staggers===1,"Finisher missed the bud");
  const herald=makeEnemy(false,"bronze_herald");herald.hp=herald.maxHp=1e5;herald.plate=0;G.enemies=[herald];
  Math.random=()=>.5;stats.crit=0;stats.dmg=1000;
  beginAttack(herald);updateEnemy(herald,.05,0,null);heroHit(herald,0);const blocked=1e5-herald.hp;
  herald.atk=0;herald.guarding=false;herald.hp=1e5;heroHit(herald,0);const open=1e5-herald.hp;
  check(blocked<open*.5,"Shield did not block");
  return {sizes,blocked,open};
}

async function spiderWeb(){
  const {check}=bot;
  const e=makeEnemy(true,"abyssal_spider"),phases=RIG.chars.abyssal_spider.colossal;
  Object.assign(G,{dist:18500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,phases);
  check(beastBosses().includes("abyssal_spider")&&CHAPTER_RIGS.L5==="abyssal_spider","Not registered");
  // A dodged needle leaves no web.
  beginAttack(e);if(e.breakable)beginAttack(e);
  e.atk=e.hits[0]-.05;dodgeTap();updateEnemy(e,.06,0,null);
  check(G.dodged&&!(G.webT>0),"Web after a dodge");
  // A landed needle webs the lane: stamina pauses, dodge still answers.
  Object.assign(G,{hs:"home",inv:0,dodgeT:-9});beginAttack(e);beginAttack(e);
  e.atk=e.hits[0]-.05;updateEnemy(e,.06,0,null);check(G.webT>0,"No web");
  G.stamina=10;G.lastTap=-9;update(.2);check(G.stamina===10,"Stamina recovered in web");
  G.dodgeT=-9;dodgeTap();check(G.hs==="dodge"&&G.inv>0,"Web locked the dodge");
  // Second phase: dodging the first bite leaves the second dangerous.
  Object.assign(G,{hs:"home",inv:0,dodgeT:-9,webT:0,hp:stats.maxHp});
  e.hp=.5*e.maxHp;updateColossal(e);
  beginAttack(e);if(e.breakable)beginAttack(e);
  check(e.hits.length===2&&e.warnings.join()==="BITE,BITE","Double bite");
  e.atk=e.hits[0]-.05;dodgeTap();updateEnemy(e,.06,0,null);check(G.hp===stats.maxHp,"First bite landed");
  Object.assign(G,{hs:"home",inv:0});e.atk=e.hits[1]-.05;updateEnemy(e,.06,0,null);
  check(G.hp<stats.maxHp,"Second bite missing");
  G.webT=1;killEnemy(e);check(!G.webT,"Web outlived the spider");
  G.webT=1;die();check(!G.webT,"Web survived death");
  return {web:1.6};
}

async function idolTide(){
  const {check}=bot;
  const e=makeEnemy(true,"drowned_idol"),phases=RIG.chars.drowned_idol.colossal;
  Object.assign(G,{dist:21500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,phases);
  check(beastBosses().includes("drowned_idol")&&CHAPTER_RIGS.L8==="drowned_idol","Not registered");
  const ground=GY,gaps=[];
  const step=()=>{updateEnemy(e,1/30,0,null);heroCombat(null,1/30);bot.draw?.()??render();
    check(GY===ground&&heroLift()===0,"Ground line moved")};
  for(const phase of [1,2])for(const cycle of [0,1]){
    if(phase===2&&e.phase===1){e.hp=.5*e.maxHp;updateColossal(e)}
    beginAttack(e);const focus=e.focusY;
    check(e.warnings.join()===(phase===1?"ANCHOR DROP":"CHAIN,TIDE PULSE"),"Warnings "+e.warnings);
    // The blow lands the drawn anchor or fist on the hero at its own beat, flat on the road, and puts it back afterwards.
    const rig=RIG.chars.drowned_idol,[bone,name,toes]=phase===1?["anchor","anchor",[171,200]]:["fist","chain",[127,157]];
    const drawn=(t,at,b=bone)=>RigDetail.point(rig,b,at,{clip:"strike",amp:0,joints:stageJoints(e,t)});
    for(const t of e.hits){
      const [x,y]=drawn(t,rig.points[name]),target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
      check(Math.abs(x-target)<2.5&&Math.abs(y-rig.points[name][1])<.05,"Blow off the hero "+[bone,x,y,target]);
      for(const toe of toes)check(Math.abs(drawn(t,[toe,188])[1]-188)<.05,"Tilted base "+bone);
    }
    check(drawn(e.hits[0]*.85,rig.points[name])[1]<rig.points[name][1]-15,"Never lifted "+bone);
    const back=drawn(e.end,rig.points[name]);
    check(Math.hypot(back[0]-rig.points[name][0],back[1]-rig.points[name][1])<.05,"Slid after recovery "+bone);
    for(const [n,at] of e.hits.entries()){
      while(e.atk<at-.12)step();
      const ready=G.dodgeT<=-DODGE_REST;dodgeTap();
      check(ready&&G.hs==="dodge","Dodge not ready before "+e.warnings[n]);
      const hp=G.hp;while(e.hit<=n)step();
      check(G.hp===hp,"Beat landed through a dodge");
    }
    gaps.push(e.end-e.hits.at(-1));
    while(e.atk)step();
    check(e.focusY===focus,"Stage shifted during the cast");
    check(G.dodgeT<=-DODGE_REST,"No dodge after recovery");
  }
  beginAttack(e);while(!e.hit)step();
  check(G.hp<stats.maxHp,"Tide missed an idle hero");
  return {gaps,ground};
}

async function ironPistons(){
  const {check}=bot,rig=RIG.chars.iron_behemoth;
  const e=makeEnemy(true,"iron_behemoth");
  Object.assign(G,{dist:25500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,rig.colossal);
  const drawn=(t,b,at)=>RigDetail.point(rig,b,at,{clip:"strike",amp:0,joints:stageJoints(e,t)});
  // Each base has its own two bottom corners, so a tilt or a missed lane shows.
  const bases={boot:[153,209],hammer_near:[88,136],hammer_far:[181,229]},floor=b=>b==="hammer_far"?129:188;
  const step=()=>{updateEnemy(e,1/30,0,null);heroCombat(null,1/30);bot.draw?.()??render()};
  for(const phase of [1,2]){
    if(phase===2){e.hp=.5*e.maxHp;updateColossal(e)}
    beginAttack(e);
    check(e.warnings.join()===(phase===1?"PISTON STOMP":"HAMMER,TWIN HAMMER"),"Warnings "+e.warnings);
    const blows=phase===1?["boot"]:["hammer_far","hammer_near"],lane=phase===1?188:134,target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
    for(const [n,b] of blows.entries()){
      const t=e.hits[n],ends=bases[b].map(x=>drawn(t,b,[x,floor(b)])),from=e.hits[n-1]||0;
      check(ends.every(p=>Math.abs(p[1]-lane)<.05),"Blow not flat on its lane "+b+ends);
      const x=phase===1?drawn(t,b,rig.points.ankle)[0]:(ends[0][0]+ends[1][0])/2;
      check(Math.abs(x-target)<2.5,"Blow off the hero "+[b,x,target]);
      check(drawn(from+(t-from)*.85,b,[bases[b][0],floor(b)])[1]<lane-15,"Never lifted "+b);
    }
    // One hammer is home while the other is still raised, and everything returns after recovery.
    if(phase===2){const t=e.hits[0]+(e.hits[1]-e.hits[0])*.7,[x,y]=drawn(t,"hammer_far",[205,129]);
      check(Math.hypot(x-205,y-129)<8,"Far hammer did not recoil alone "+[x,y])}
    for(const b in bases)for(const x of bases[b]){const p=drawn(e.end,b,[x,floor(b)]);
      check(Math.hypot(p[0]-x,p[1]-floor(b))<.05,"Slid after recovery "+b)}
    for(let t=0;t<=e.end;t+=.05)for(const b of phase===1?["hammer_near"]:["boot"])for(const x of bases[b])
      check(Math.abs(drawn(t,b,[x,188])[1]-188)<.05,"Resting base left the road "+b);
    for(let n=0;n<e.hits.length;n++){
      while(e.atk<e.hits[n]-.12)step();
      const ready=G.dodgeT<=-DODGE_REST;dodgeTap();check(ready&&G.hs==="dodge","Dodge not ready "+n);
      const hp=G.hp;while(e.hit<=n)step();check(G.hp===hp,"Beat landed through a dodge");
    }
    while(e.atk)step();
  }
  beginAttack(e);while(!e.hit)step();
  check(G.hp<stats.maxHp,"Hammer missed an idle hero");
  return {phases:2};
}

async function titanVents(){
  const {check}=bot,rig=RIG.chars.infernal_titan;
  const e=makeEnemy(true,"infernal_titan");
  Object.assign(G,{dist:28500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,rig.colossal);
  const drawn=(t,b,at)=>RigDetail.point(rig,b,at,{clip:"strike",amp:0,joints:stageJoints(e,t)});
  // Each base has its own two bottom corners, so a tilt or a missed lane shows.
  const bases={foot:[111,169],knuckle_1:[173,189.6],knuckle_2:[189.6,206.4],knuckle_3:[206.4,223]};
  const step=()=>{updateEnemy(e,1/30,0,null);heroCombat(null,1/30);bot.draw?.()??render()};
  for(const phase of [1,2]){
    if(phase===2){e.hp=.5*e.maxHp;updateColossal(e)}
    beginAttack(e);
    check(e.warnings.join()===(phase===1?"HEEL SPARKS":"FIST,LAVA BURST"),"Warnings "+e.warnings);
    const blow=phase===1?["foot"]:["knuckle_1","knuckle_2","knuckle_3"],still=phase===1?["knuckle_2"]:["foot"];
    const [hit,burst]=e.hits,target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
    const level=(t,b)=>bases[b].every(x=>Math.abs(drawn(t,b,[x,188])[1]-188)<.05);
    for(const b of blow){
      check(level(hit,b)&&level(e.end,b),"Base not flat on the road "+b);
      check(drawn(hit*.85,b,[bases[b][0],188])[1]<173,"Never lifted "+b);
    }
    const at=drawn(hit,phase===1?"foot":"knuckle_2",rig.points[rig.colossal[phase-1].point]);
    check(Math.abs(at[0]-target)<2.5,"Blow off the hero "+[at,target]);
    if(phase===1){
      const gap=t=>drawn(t,"toe_plate",[152.6,172])[0]-drawn(t,"heel_plate",[127,172])[0];
      check(gap(hit*.88)>gap(hit)+4,"Heel plates never separated");
    }else for(let t=hit;t<=burst;t+=.05)check(blow.every(b=>level(t,b)),"Fist left the road before the eruption");
    for(let t=0;t<=e.end;t+=.05)for(const b of still)check(level(t,b),"Resting base left the road "+b);
    for(let n=0;n<e.hits.length;n++){
      while(e.atk<e.hits[n]-.12)step();
      const ready=G.dodgeT<=-DODGE_REST;dodgeTap();check(ready&&G.hs==="dodge","Dodge not ready "+n);
      const hp=G.hp;while(e.hit<=n)step();check(G.hp===hp,"Beat landed through a dodge");
    }
    while(e.atk)step();
  }
  beginAttack(e);while(!e.hit)step();
  check(G.hp<stats.maxHp,"Fist missed an idle hero");
  return {phases:2};
}

async function stoneGrip(){
  const {check}=bot,rig=RIG.chars.stone_giant;
  const e=makeEnemy(true,"stone_giant");
  Object.assign(G,{dist:26500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,rig.colossal);
  const drawn=(t,b,at)=>RigDetail.point(rig,b,at,{clip:"strike",amp:0,joints:stageJoints(e,t)});
  const step=()=>{updateEnemy(e,1/30,0,null);heroCombat(null,1/30);bot.draw?.()??render()};
  const base=[182,221],grip=[200,53]; // the boulder's two bottom corners, and where the claw holds it
  for(const phase of [1,2]){
    if(phase===2){e.hp=.5*e.maxHp;updateColossal(e)}
    beginAttack(e);
    check(e.warnings.join()===(phase===1?"BOULDER TOSS":"FINGER SWEEP,RETURN SWEEP"),"Warnings "+e.warnings);
    const [hit,back]=e.hits,target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
    const loose=t=>{const a=drawn(t,"boulder",grip),b=drawn(t,"palm_far",grip);return Math.hypot(a[0]-b[0],a[1]-b[1])};
    if(phase===1){
      const ends=base.map(x=>drawn(hit,"boulder",[x,97]));
      check(ends.every(p=>Math.abs(p[1]-188)<.05),"Boulder not flat on the road "+ends);
      check(Math.abs((ends[0][0]+ends[1][0])/2-target)<2.5,"Boulder off the hero "+[ends,target]);
      check(loose(hit*.85)<.05&&loose(hit)>30,"Boulder never left the claw");
      check(loose(e.end)<.05,"Boulder not picked up again");
    }else{
      for(const t of e.hits){const [x,y]=drawn(t,"tip_1",rig.points.wrist);
        check(Math.abs(x-target)<2.5&&Math.abs(y-134)<.5,"Fingers off the hero "+[x,y,target])}
      const x=t=>drawn(t,"tip_1",rig.points.wrist)[0];
      check(x(hit*.88)<target-20&&x(hit+(back-hit)*.86)>target+12&&x(back+.2)<target,"Fingers did not cross both ways");
    }
    for(let t=0;t<=e.end;t+=.05)for(const x of [147,208])
      check(Math.abs(drawn(t,"foot",[x,188])[1]-188)<.05&&Math.abs(drawn(t,"foot",[x,188])[0]-x)<.05,"Foot slid");
    for(let n=0;n<e.hits.length;n++){
      while(e.atk<e.hits[n]-.12)step();
      const ready=G.dodgeT<=-DODGE_REST;dodgeTap();check(ready&&G.hs==="dodge","Dodge not ready "+n);
      const hp=G.hp;while(e.hit<=n)step();check(G.hp===hp,"Beat landed through a dodge");
    }
    while(e.atk)step();
  }
  beginAttack(e);while(!e.hit)step();
  check(G.hp<stats.maxHp,"Sweep missed an idle hero");
  return {phases:2};
}

async function moonEclipse(){
  const {check}=bot;
  const e=makeEnemy(true,"hollow_moon"),phases=RIG.chars.hollow_moon.colossal;
  Object.assign(G,{dist:23500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,phases);
  check(beastBosses().includes("hollow_moon")&&CHAPTER_RIGS.L10==="hollow_moon","Not registered");
  sfxMuted=musicMuted=true;
  const texts=[],strikes=[],fill=CanvasRenderingContext2D.prototype.fillText,draw=drawWorldStrike;
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){texts.push(String(t));return fill.call(this,t,...a)};
  drawWorldStrike=(c,f,move,q)=>{strikes.push(move);return draw(c,f,move,q)};
  // The HUD rows look the same with and without the eclipse and flare drawn.
  const hudDiff=()=>{
    const k=cv.width/W,h=Math.floor(HUD_CLEAR*k),shot=()=>{G.shake=0;(bot.draw||render)();return mainCtx.getImageData(0,0,cv.width,h).data};
    const lit=shot();drawWorldStrike=()=>{};const plain=shot();drawWorldStrike=(c,f,move,q)=>{strikes.push(move);return draw(c,f,move,q)};
    let d=0;for(let i=0;i<lit.length;i+=4)d=Math.max(d,Math.abs(lit[i]-plain[i])+Math.abs(lit[i+1]-plain[i+1])+Math.abs(lit[i+2]-plain[i+2]));
    return d;
  };
  const diffs={};
  try{
    for(const phase of [1,2])for(const cycle of [0,1]){
      if(phase===2&&e.phase===1){e.hp=.5*e.maxHp;updateColossal(e)}
      beginAttack(e);
      check(e.warnings.join()===(phase===1?"FALLING SHARD":"ECLIPSE,LENS FLARE"),"Warnings "+e.warnings);
      for(const [n,at] of e.hits.entries()){
        while(e.atk<at-.12){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
        texts.length=strikes.length=0;(bot.draw||render)();
        const label=e.warnings[n]+"  "+(n+1)+"/"+e.hits.length;
        check(texts.some(t=>t.startsWith(label)),"Muted label "+label);
        check(strikes.includes(e.warnings[n]),"Muted strike "+label);
        if(phase===2){diffs[e.warnings[n]]=hudDiff();check(diffs[e.warnings[n]]<=8,"Whiteout over HUD "+label)}
        const ready=G.dodgeT<=-DODGE_REST;dodgeTap();
        check(ready&&G.hs==="dodge","Dodge not ready before "+label);
        const hp=G.hp;while(e.hit<=n){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
        check(G.hp===hp,"Beat landed through a dodge");
      }
      while(e.atk){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
      check(G.dodgeT<=-DODGE_REST,"No dodge after recovery");
    }
  }finally{CanvasRenderingContext2D.prototype.fillText=fill;drawWorldStrike=draw}
  beginAttack(e);while(!e.hit){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
  check(G.hp<stats.maxHp,"Eclipse missed an idle hero");
  return {diffs};
}

async function sphinxFeint(){
  const {check}=bot;
  const e=makeEnemy(true,"solar_sphinx"),phases=RIG.chars.solar_sphinx.colossal;
  Object.assign(G,{dist:22500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,phases);
  check(beastBosses().includes("solar_sphinx")&&CHAPTER_RIGS.L9==="solar_sphinx","Not registered");
  sfxMuted=musicMuted=true;
  const texts=[],strikes=[],rings=[],fill=CanvasRenderingContext2D.prototype.fillText,ell=CanvasRenderingContext2D.prototype.ellipse,draw=drawWorldStrike;
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){texts.push(String(t));return fill.call(this,t,...a)};
  let inStrike=false;
  CanvasRenderingContext2D.prototype.ellipse=function(...a){if(inStrike)rings.push(a);return ell.apply(this,a)};
  const tell=drawChapterTell;
  drawWorldStrike=(c,f,move,q)=>{strikes.push(move);return draw(c,f,move,q)};
  drawChapterTell=(c,f)=>{inStrike=true;try{return tell(c,f)}finally{inStrike=false}};
  let feints=0;
  try{
    for(const phase of [1,2])for(const cycle of [0,1]){
      if(phase===2&&e.phase===1){e.hp=.5*e.maxHp;updateColossal(e)}
      beginAttack(e);
      check(e.warnings.join()===(phase===1?"PAW SWIPE":"CHARGE,BEAM"),"Warnings "+e.warnings);
      for(const [n,at] of e.hits.entries()){
        if(phase===1){
          // Mid feint: the paw lifts, nothing marks the ground and nothing lands.
          while(castProgress(e)<.35){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
          rings.length=strikes.length=0;(bot.draw||render)();
          check(kingFeint(e)>.5&&strikes.includes("PAW SWIPE")&&!rings.length,"Feint drew a ring");
          check(G.hp===stats.maxHp,"Feint dealt damage");feints++;
        }
        while(e.atk<at-.12){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
        texts.length=strikes.length=rings.length=0;(bot.draw||render)();
        const label=e.warnings[n]+"  "+(n+1)+"/"+e.hits.length;
        check(texts.some(t=>t.startsWith(label)),"Muted label "+label);
        check(strikes.includes(e.warnings[n])&&rings.length,"Muted strike "+label);
        check(!kingFeint(e),"Feint into contact");
        const ready=G.dodgeT<=-DODGE_REST;dodgeTap();
        check(ready&&G.hs==="dodge","Dodge not ready before "+label);
        const hp=G.hp;while(e.hit<=n){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
        check(G.hp===hp,"Beat landed through a dodge");
      }
      while(e.atk){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
      check(G.dodgeT<=-DODGE_REST,"No dodge after recovery");
    }
  }finally{CanvasRenderingContext2D.prototype.fillText=fill;CanvasRenderingContext2D.prototype.ellipse=ell;drawWorldStrike=draw;drawChapterTell=tell}
  // An undodged beam lands.
  beginAttack(e);while(!e.hit){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
  check(G.hp<stats.maxHp,"Beam missed an idle hero");
  return {feints};
}

async function golemArcs(){
  const {check}=bot;
  const e=makeEnemy(true,"thunder_golem"),phases=RIG.chars.thunder_golem.colossal;
  Object.assign(G,{dist:20500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,phases);
  check(beastBosses().includes("thunder_golem")&&CHAPTER_RIGS.L7==="thunder_golem","Not registered");
  // Muted: every beat must still be readable from the label and the strike art alone.
  sfxMuted=musicMuted=true;
  const texts=[],strikes=[],fill=CanvasRenderingContext2D.prototype.fillText,draw=drawWorldStrike;
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){texts.push(String(t));return fill.call(this,t,...a)};
  drawWorldStrike=(c,f,move,q)=>{strikes.push(move);return draw(c,f,move,q)};
  const gaps=[];
  try{
    for(const phase of [1,2])for(const cycle of [0,1]){
      if(phase===2&&e.phase===1){e.hp=.5*e.maxHp;updateColossal(e)}
      beginAttack(e);
      check(e.warnings.join()===(phase===1?"ROD DISCHARGE":"ARC,ARC"),"Warnings "+e.warnings);
      for(const [n,at] of e.hits.entries()){
        while(e.atk<at-.12){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
        texts.length=strikes.length=0;(bot.draw||render)();
        const label=e.warnings[n]+"  "+(n+1)+"/"+e.hits.length;
        check(texts.some(t=>t.startsWith(label)),"Muted label "+label+JSON.stringify(texts.slice(0,30)));check(strikes.includes(e.warnings[n]),"Muted strike "+label+strikes);
        const ready=G.dodgeT<=-DODGE_REST;dodgeTap();
        check(ready&&G.hs==="dodge","Dodge not ready before "+label);
        const hp=G.hp;while(e.hit<=n){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
        check(G.hp===hp,"Beat landed through a dodge");
      }
      gaps.push(e.end-e.hits.at(-1));
      while(e.atk){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
      check(G.dodgeT<=-DODGE_REST,"No dodge after recovery");
    }
  }finally{CanvasRenderingContext2D.prototype.fillText=fill;drawWorldStrike=draw}
  // An undodged arc lands.
  beginAttack(e);while(!e.hit){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
  check(G.hp<stats.maxHp,"Arc missed an idle hero");
  return {gaps};
}

async function trollRecovery(){
  const {check}=bot;
  const e=makeEnemy(true,"mountain_troll"),phases=RIG.chars.mountain_troll.colossal;
  Object.assign(G,{dist:19500,hx:HX,hs:"home",hp:stats.maxHp,inv:0,nextSpawn:Infinity,dodgeT:-9});
  G.enemies=[e];startColossal(e,phases);
  check(beastBosses().includes("mountain_troll")&&CHAPTER_RIGS.L6==="mountain_troll","Not registered");
  // Dodge every beat with real input timing: each dodge must be accepted, each beat avoided.
  const gaps=[];
  for(const phase of [1,2])for(const cycle of [0,1]){
    if(phase===2&&e.phase===1){e.hp=.5*e.maxHp;updateColossal(e)}
    beginAttack(e);
    check(e.warnings.join()===(phase===1?"CLUB SLAM":"ELBOW,BACKSWING"),"Warnings "+e.warnings);
    let t=0;
    for(const at of e.hits){
      while(e.atk<at-.12){updateEnemy(e,1/30,0,null);heroCombat(null,1/30);t+=1/30}
      const ready=G.dodgeT<=-DODGE_REST;dodgeTap();
      check(ready&&G.hs==="dodge","Dodge not ready before "+e.warnings[e.hits.indexOf(at)]);
      const hp=G.hp;while(e.hit<=e.hits.indexOf(at)){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
      check(G.hp===hp,"Beat landed through a dodge");
    }
    gaps.push(e.end-e.hits.at(-1));
    while(e.atk){updateEnemy(e,1/30,0,null);heroCombat(null,1/30)}
    // Recovery fits the next dodge before the following cast can land.
    check(G.dodgeT<=-DODGE_REST,"No dodge after recovery");
  }
  return {gaps};
}

async function worldNine(){
  const {check}=bot;
  await Promise.all(["reef_hook","thorn_spear"].map(rigLoad));
  const id="first_being",phases=RIG.chars[id].colossal,rig=RIG.chars[id];
  check(beastBosses().includes(id)&&CHAPTER_RIGS.W9===id,"Not registered");
  const views=[],voices=[],cues=[["STOMP,QUAKE","FINGERFALL"],["FOCUS,RETURN","LENS FLARE"],["BACKSWING","CREATION,CREATION"]];
  let feint=0,gap=0,slip=0;
  const fight=()=>{const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);return e};
  for(const reduced of [false,true])for(const [weapon,lift] of [["reef_hook",0],["thorn_spear",1]]){
    reducedEffects=reduced;S.look.weapon=weapon;
    Object.assign(G,{hx:HX,hs:"home",dist:36000,nextSpawn:Infinity,nextBoss:36500,hp:stats.maxHp,inv:0,lift,parts:[],shots:[]});
    const e=fight(),plane=partImpact(e).x;
    for(const [i,phase] of phases.entries()){
      e.hp=e.maxHp*phase.at;updateColossal(e);updateFx(1);
      check(e.phase===i+1&&!e.atk&&G.enemies.length===1,"Phase "+i);
      check(Math.abs(partImpact(e).x-plane)<.01&&Math.abs(partImpact(e).y-GY+60)<.01,"Shifted contact");
      check(e.x-foeFront(e)<=HX+heroReach(e)-foeFront(e),"Exposed part out of reach");
      for(let j=0;j<2;j++){
        const play=sfx;sfx=(k,n)=>{if(k==="chord")voices.push(n)};
        try{e.cycle=j;beginAttack(e)}finally{sfx=play}
        check(e.hits.length===e.warnings.length&&e.breakable===!!j&&e.warnings.join()===cues[i][j],"Cue "+e.warnings);
        if(e.hits[1])check(e.hits[1]-e.hits[0]>=1,"Dodge windows overlap");
        // The open hand reaches the hero on every beat and its fingertips return to the road.
        const calm=reducedEffects;reducedEffects=true;e.hurt=0;
        const bone=rig.stage.contact[phase.point],at=rig.points[phase.point];
        const drawn=(t,b,q)=>RigDetail.point(rig,b,q,{clip:"strike",amp:0,joints:stageJoints(e,t)});
        for(const t of e.hits){
          const [x,y]=drawn(t,bone,at),target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
          slip=Math.max(slip,Math.abs(x-target));
          check(Math.abs(x-target)<3&&Math.abs(y-at[1])<.3,"Blow off the hero "+[weapon,phase.point,e.warnings,x,y,target]);
        }
        for(const [n,q] of [[0,[146,188]],[1,[166,188]],[2,[187,188]],[3,[208,188]]])
          check(Math.abs(drawn(e.end,"tip_"+n,q)[1]-188)<.05,"Fingertip left the road "+n);
        reducedEffects=calm;
        for(const [n,at] of e.hits.entries()){
          if(e.warnings[n]==="BACKSWING"){
            const sounds=[],play=sfx,hp=G.hp;sfx=k=>sounds.push(k);
            try{while(e.atk<at-.3){updateEnemy(e,1/30,0,null);feint=Math.max(feint,kingFeint(e))}}finally{sfx=play}
            check(feint>.9&&G.hp===hp&&!sounds.length,"Feint "+feint+sounds);
          }
          e.atk=Math.max(e.atk,at-.06);render();
          if(j&&!lift){heroHit(e,2);check(!e.atk,"Interrupt");break}
          G.hs="dodge";G.inv=.2;G.dodged=false;const hp=G.hp;
          updateEnemy(e,.07,0,null);check(G.dodged&&G.hp===hp,"Missed dodge "+e.warnings[n]);
          G.hs="home";G.inv=0;
        }
        while(e.atk)updateEnemy(e,.05,0,null);
      }
    }
    // A killing blow straight from phase one, in the middle of a cast, still ends the fight once.
    const f=lift?fight():e;
    beginAttack(f);f.atk=f.hits[0]-.05;f.hp=-1;killEnemy(f);const hp=G.hp;
    let dawns=0;const dawn=drawDawn;drawDawn=(c,x)=>{dawns++;return dawn(c,x)};
    try{updateEnemy(f,1,0,null);updateFx(1);(bot.draw||render)()}finally{drawDawn=dawn}
    check(G.hp===hp&&!f.atk&&G.pullback>1&&dawns,"Unsafe reveal "+[G.hp,hp,f.atk,G.pullback,dawns]);
    const key=stageJoints(Object.assign(f,{revealTime:REVEAL_T}));
    for(const k in key)if(k.startsWith("seal_"))check(key[k][3]<-.9,"Seal still lit "+k);
    f.revealTime=0;views.push(G.pullback);
    while(G.reveal){update(.03);check(G.hp>=hp,"Reveal hurt")}
    check(!G.enemies.length,"Boss outlived its reveal");
  }
  reducedEffects=false;S.look.weapon="samurai";G.lift=0;
  check(voices.slice(0,6).join()==="1,2,3,4,5,6"&&Math.max(...voices)<=8,"Chord "+voices);
  // One victory per slot, also when the game is resumed during the reveal, and a later meeting is a plain fight.
  const wins=[],was=structuredClone(S.chapter);
  for(const at of [36500,37000]){
    G.dist=at;check(beginChapterSlot(at),"Slot refused");
    const n=S.chapter.cleared+S.chapter.endless,e=fight();
    e.chapterAt=at;e.chapterKey="W9";e.hp=-1;killEnemy(e);
    const again=fight();again.chapterAt=at;again.chapterKey="W9";again.hp=-1;G.reveal=null;killEnemy(again); // the resumed copy
    check(!again.dead&&!G.reveal,"Resume won twice");
    wins.push(S.chapter.cleared+S.chapter.endless-n);
    G.enemies=[];
  }
  Object.assign(S.chapter,was);
  check(wins.join()==="1,1","Victories "+wins);
  return {views,feint,slip,voices:voices.slice(0,8)};
}

async function worldFive(){
  const {check}=bot;
  await rigLoad("runic_ascendant");
  const id="abyssal_one",phases=RIG.chars[id].colossal;
  check(beastBosses().includes(id)&&CHAPTER_RIGS.W5===id,"Not registered");
  const views=[],cues=[["LASH","INK JET"],["FIRST LIMB,SECOND LIMB","FIRST LIMB,SECOND LIMB"],["SURGE","WHIRLPOOL"]];
  const step=(e,dt=1/30)=>{updateEnemy(e,dt,0,null);updateShots(dt);heroCombat(null,dt)};
  for(const reduced of [false,true]){
    reducedEffects=reduced;S.look.armour=reduced?"runic_ascendant":null;
    Object.assign(G,{hx:HX,hs:"home",dist:24000,nextSpawn:Infinity,nextBoss:24500,hp:stats.maxHp,inv:0,lift:+reduced,parts:[],dodgeT:-9,shots:[]});
    const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);
    const plane=partImpact(e).x;
    for(const [i,phase] of phases.entries()){
      e.hp=e.maxHp*phase.at;updateColossal(e);updateFx(1);
      check(e.phase===i+1&&!e.atk&&G.enemies.length===1,"Phase "+i);
      check(Math.abs(partImpact(e).x-plane)<.01&&Math.abs(partImpact(e).y-GY+60)<.01,"Shifted contact");
      for(let j=0;j<2;j++){
        e.cycle=j;beginAttack(e);
        check(e.hits.length===e.warnings.length&&e.breakable===!!j,"Wrong pattern");
        check(e.warnings.join()===cues[i][j],"Cue "+e.warnings);
        // Sample the shared rig clock without advancing combat. A planted tip
        // must stay level even while its parent follows the mantle.
        const rig=RIG.chars[id], near="limb_near_2", far="limb_far_2";
        const atPoint=(t,b,point)=>RigDetail.point(rig,b,rig.points[point],{clip:"strike",amp:0,joints:stageJoints(e,t)});
        for(const [n,t] of e.hits.entries()){
          const outer=!i || (i===1&&!n);
          const [x,y]=atPoint(t,outer?near:far,outer?"tentacle":"limb");
          if(i<2){
            const target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
            check(Math.abs(x-target)<5&&Math.abs(y-176)<.05,"Lash off contact "+[i,n,x,y,target]);
          }
          const rest=atPoint(e.end,near,"tentacle");
          check(Math.hypot(rest[0]-206,rest[1]-176)<.05,"Outer pad slid after recovery");
        }
        if(i===1)check(e.hits[1]-e.hits[0]>=.99,"Limbs not offset");
        for(const [n,at] of e.hits.entries()){
          e.atk=Math.max(e.atk,at-.06);render();
          if(j&&e.breakable){heroHit(e,2);check(!e.atk,"Interrupt");break}
          G.hs="dodge";G.inv=.2;G.dodged=false;
          updateEnemy(e,.07,0,null);check(G.dodged||e.warnings[n]==="INK JET","Missed dodge "+e.warnings[n]);
          G.hs="home";G.inv=0;
        }
        if(e.atk)while(e.atk)updateEnemy(e,.05,0,null);
        G.shots.length=0;
      }
    }
    beginAttack(e);e.atk=e.hits[0]-.05;e.hp=-1;killEnemy(e);const hp=G.hp;
    let drained=0;const drain=drawDrain;drawDrain=(c,f)=>{drained++;return drain(c,f)};
    try{updateEnemy(e,1,0,null);updateFx(1);(bot.draw||render)()}finally{drawDrain=drain}
    check(G.hp===hp&&!e.atk&&G.pullback>10&&drained,"Unsafe reveal "+[G.hp,hp,e.atk,G.pullback,drained,!!G.reveal]);
    views.push(G.pullback);
    while(G.reveal)update(.03);
  }
  reducedEffects=false;S.look.armour=null;
  // Ink launched before the limb swap reaches the hero once: hit when idle, dodged once when timed.
  const resolved={};
  for(const dodge of [false,true]){
    Object.assign(G,{hx:HX,hs:"home",hp:stats.maxHp,inv:0,lift:0,dodgeT:-9,shots:[],dodged:false});
    const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);
    e.cycle=1;beginAttack(e);check(e.warnings[0]==="INK JET","No ink jet");
    while(!G.shots.length)step(e);
    e.hp=e.maxHp*.6;updateColossal(e);
    check(e.phase===2&&G.shots.length===1&&!e.atk,"Ink lost in the swap");
    let hits=0,dodges=0,dbg=null;const take=hitHero;
    hitHero=(a,src)=>{const hp=G.hp,d=G.dodged;take(a,src);if(G.hp<hp)hits++;if(G.dodged&&!d)dodges++};
    try{
      for(let k=0;k<90&&G.shots.length;k++){
        if(dodge&&G.shots[0].x-G.hx<190*.15&&G.hs!=="dodge"&&!G.dodged){dodgeTap();dbg=[G.hs,G.inv,G.dodgeT,G.shots[0].x-G.hx,!!G.reveal,!!G.scene,G.meteorCast]}
        step(e);
      }
      for(let k=0;k<30;k++)step(e);
    }finally{hitHero=take}
    check(!G.shots.length&&hits+dodges===1&&(dodge?dodges:hits)===1,"Ink resolved "+hits+"/"+dodges+" "+dbg);
    resolved[dodge?"dodged":"hit"]=hits+dodges;
  }
  // The whirlpool closes on the hero's own spot: no pull, a standing dodge clears the pulse.
  const pulls=[];
  for(const dodge of [false,true]){
    Object.assign(G,{hx:HX,hs:"home",hp:stats.maxHp,inv:0,lift:0,dodgeT:-9,shots:[],dodged:false});
    const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);
    e.hp=e.maxHp*.25;updateColossal(e);
    e.cycle=1;beginAttack(e);check(e.warnings[0]==="WHIRLPOOL"&&e.breakable,"No whirlpool");
    let moved=0;
    while(e.atk<e.hits[0]-.12){step(e);moved=Math.max(moved,Math.abs(G.hx-HX))}
    if(dodge)dodgeTap();
    while(!e.hit){step(e);if(G.hs!=="dodge")moved=Math.max(moved,Math.abs(G.hx-HX))}
    pulls.push(moved);
    check(moved<1,"Whirlpool moved the hero");
    check((G.hp<stats.maxHp)===!dodge,"Whirlpool pulse "+(dodge?"through a dodge":"missed"));
  }
  return {views,resolved,pulls};
}

async function worldFour(){
  const {check}=bot;
  await rigLoad("runic_ascendant");
  const id="eternal_king",phases=RIG.chars[id].colossal;
  check(beastBosses().includes(id)&&CHAPTER_RIGS.W4===id,"Not registered");
  const views=[];let feint=0;
  for(const reduced of [false,true]){
    reducedEffects=reduced;S.look.armour=reduced?"runic_ascendant":null;
    Object.assign(G,{hx:HX,hs:"home",dist:22000,nextSpawn:Infinity,nextBoss:22500,hp:stats.maxHp,inv:0,lift:+reduced,parts:[],dodgeT:-9});
    const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);
    const plane=partImpact(e).x;
    for(const [i,phase] of phases.entries()){
      e.hp=e.maxHp*phase.at;updateColossal(e);updateFx(1);
      check(e.phase===i+1&&!e.atk&&G.enemies.length===1,"Phase "+i);
      check(Math.abs(partImpact(e).x-plane)<.01&&Math.abs(partImpact(e).y-GY+60)<.01,"Shifted contact");
      for(let j=0;j<2;j++){
        e.cycle=j;beginAttack(e);
        check(e.hits.length===e.warnings.length&&e.breakable===!!j,"Wrong pattern");
        check(e.warnings.join()===["DOWNWARD CUT","DECREE","GAUNTLET,BACKSWING"][i],"Cue "+e.warnings);
        // Sword point and signet fist reach the hero on their own beats and settle back exactly where they rested.
        const rig=RIG.chars[id],bone=i?"hand":"sword",at=rig.points[phase.point];
        const drawn=(t,b,q)=>RigDetail.point(rig,b,q,{clip:"strike",amp:0,joints:stageJoints(e,t)});
        for(const t of e.hits){
          const [x,y]=drawn(t,bone,at),target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
          check(Math.abs(x-target)<2.5&&Math.abs(y-at[1])<.05,"Blow off the hero "+[bone,x,y,target]);
          if(!i)for(const edge of [198,206])check(Math.abs(drawn(t,"sword",[edge,188])[1]-188)<.05,"Tilted sword");
          for(const boot of ["boot_far","boot_near"])check(drawn(t,boot,[165,188])[1]===188,"Boot left the ground");
        }
        const back=drawn(e.end,bone,at);
        check(Math.hypot(back[0]-at[0],back[1]-at[1])<.05,"Slid after recovery "+bone);
        for(const [n,at] of e.hits.entries()){
          if(e.warnings[n]==="BACKSWING"){
            // The false lift: no damage, no dodge spent, never the live cue.
            const sounds=[],play=sfx,hp=G.hp,dodge=G.dodgeT;sfx=k=>sounds.push(k);
            const texts=[],fill=CanvasRenderingContext2D.prototype.fillText;
            CanvasRenderingContext2D.prototype.fillText=function(t,...a){texts.push(String(t));return fill.call(this,t,...a)};
            try{
              let peak=0;
              while(e.atk<at-.3){updateEnemy(e,1/30,0,null);heroCombat(null,1/30);peak=Math.max(peak,kingFeint(e));if(kingFeint(e)>.9){texts.length=0;bot.draw?.()??render()}}
              feint=Math.max(feint,peak);
              check(peak>.9&&G.hp===hp&&G.hs!=="dodge"&&G.dodgeT<=dodge&&!sounds.length,"Feint "+peak+sounds);
              check(!texts.some(t=>t.includes("DODGE NOW")),"Feint played the live cue");
            }finally{sfx=play;CanvasRenderingContext2D.prototype.fillText=fill}
          }
          e.atk=Math.max(e.atk,at-.06);render();
          if(j&&e.breakable){heroHit(e,2);check(!e.atk,"Interrupt");break}
          G.hs="dodge";G.inv=.2;G.dodged=false;
          updateEnemy(e,.07,0,null);check(G.dodged,"Missed dodge "+e.warnings[n]);
          G.hs="home";G.inv=0;
        }
        if(e.atk)while(e.atk)updateEnemy(e,.05,0,null);
      }
      heroHit(e,i%3);check(G.enemies.length===1,"Unexpected summon");
    }
    beginAttack(e);e.atk=e.hits[0]-.05;e.hp=-1;killEnemy(e);const hp=G.hp;
    updateEnemy(e,1,0,null);updateFx(1);render();
    check(G.hp===hp&&!e.atk&&G.pullback>10,"Unsafe reveal");
    views.push(G.pullback);
    while(G.reveal)update(.03);
  }
  return {views,feint};
}

async function worldThree(){
  const {check}=bot;
  await rigLoad("runic_ascendant");
  const id="living_mountain",phases=RIG.chars[id].colossal;
  check(beastBosses().includes(id)&&CHAPTER_RIGS.W3===id,"Not registered");
  const views=[];
  for(const reduced of [false,true]){
    reducedEffects=reduced;S.look.armour=reduced?"runic_ascendant":null;
    Object.assign(G,{hx:HX,hs:"home",dist:20000,nextSpawn:Infinity,nextBoss:20500,hp:stats.maxHp,inv:0,lift:+reduced,parts:[]});
    const e=makeEnemy(true,id);G.enemies=[e];startColossal(e,phases);
    const plane=partImpact(e).x;
    // Decorative pebbles fall through the slab windup without registering as attacks.
    beginAttack(e);if(e.breakable)beginAttack(e);
    while(e.atk<e.hits[0]-.05)updateEnemy(e,1/30,0,null);
    check(e.pebbles===3&&G.hp===stats.maxHp,"Pebbles hurt");
    e.atk=e.cycle=0;
    for(const [i,phase] of phases.entries()){
      e.hp=e.maxHp*phase.at;updateColossal(e);updateFx(1);
      check(e.phase===i+1&&!e.atk&&G.enemies.length===1,"Phase "+i);
      check(Math.abs(partImpact(e).x-plane)<.01&&Math.abs(partImpact(e).y-GY+60)<.01,"Shifted contact");
      for(let j=0;j<2;j++){
        beginAttack(e);
        check(e.hits.length===e.warnings.length&&e.breakable===!!j,"Wrong pattern");
        if(i===1)check(e.warnings[0]===(j?"FISSURE":"ERUPTION"),"Fault cue");
        // Hand, fault and chin reach the hero on their own beats, the planted fist holds and everything settles back.
        reducedEffects=true;e.hurt=0; // breathing and the last flinch would blur the measurement
        const rig=RIG.chars[id],bone=rig.stage.contact[phase.point],at=rig.points[phase.point];
        const drawn=(t,b,q)=>RigDetail.point(rig,b,q,{clip:"strike",amp:0,joints:stageJoints(e,t)});
        for(const t of e.hits){
          const [x,y]=drawn(t,bone,at),target=RIG.master.ground[0]+(e.x-HX)/foeScale(e);
          check(Math.abs(x-target)<2.5&&Math.abs(y-at[1])<.05,"Blow off the hero "+[bone,x,y,target]);
          check(drawn(t,"fist_near",[88,188])[1]===188,"Fist left the ground");
        }
        const back=drawn(e.end,bone,at);
        check(Math.hypot(back[0]-at[0],back[1]-at[1])<.05,"Slid after recovery "+bone);
        reducedEffects=reduced;
        for(const at of e.hits){
          e.atk=at-.06;render();
          if(j&&e.breakable){heroHit(e,2);check(!e.atk,"Interrupt");break}
          G.hs="dodge";G.inv=.2;G.dodged=false;
          updateEnemy(e,.07,0,null);check(G.dodged,"Missed dodge");
          G.hs="home";G.inv=0;
        }
        if(e.atk)while(e.atk)updateEnemy(e,.05,0,null);
      }
      heroHit(e,i%3);check(G.enemies.length===1,"Unexpected summon");
    }
    beginAttack(e);e.atk=e.hits[0]-.05;e.hp=-1;killEnemy(e);const hp=G.hp;
    updateEnemy(e,1,0,null);updateFx(1);render();
    check(G.hp===hp&&!e.atk&&G.pullback>10,"Unsafe reveal");
    views.push(G.pullback);
    while(G.reveal)update(.03);
  }
  return views;
}

async function rootChoir(){
  const {check}=bot;
  S.lvl=80;S.chapter.cleared=11;
  Object.assign(S.stats,{str:4,vit:6,guard:4,recovery:4});
  renderStats();check(!unlocked(STAT.rootchoir),"Premature choir");
  S.chapter.cleared=12;S.stats.recovery=3;renderStats();
  check(!unlocked(STAT.rootchoir),"Missing prerequisite");
  S.stats.recovery=4;renderStats();
  $("button[data-s=rootchoir][data-d='1']").click();
  check(stats.moves.rootchoir===1,"Cannot learn");
  G.enemies=[];G.nextSpawn=Infinity;
  // Pulses heal on the game clock and clamp to max HP.
  G.hp=Math.round(stats.maxHp*.5);const start=G.hp;
  useMove("rootchoir");const cd=G.cd.rootchoir;useMove("rootchoir");
  check(cd>0&&G.choir?.left===3&&G.cd.rootchoir===cd,"Cast");
  const heals=[];
  for(let i=0;i<60;i++){const hp=G.hp;heroCombat(null,1/30);if(G.hp>hp)heals.push(G.hp-hp)}
  check(heals.length===3&&!G.choir,"Pulse count "+heals);
  G.hp=stats.maxHp-1;G.cd.rootchoir=0;useMove("rootchoir");
  for(let i=0;i<60;i++)heroCombat(null,1/30);
  check(G.hp===stats.maxHp,"Overheal "+G.hp);
  // A recast restarts the pulses, death clears them.
  G.hp=start;fireMove("rootchoir",1);heroCombat(null,.35);fireMove("rootchoir",1);check(G.choir.left===3,"Stacked choir");
  die();check(!G.choir,"Choir survived death");
  $("#respec").click();check(!stats.moves.rootchoir,"Respec");
  return {cd,heals};
}

async function threadCutter(){
  const {check}=bot;
  S.lvl=80;S.chapter.cleared=8;
  Object.assign(S.stats,{str:10,luck:10,crit:4,finisher:4,rhythm:3,fury:3,whirlwind:3});
  renderStats();check(!unlocked(STAT.threadcutter),"Premature cutter");
  S.chapter.cleared=9;S.stats.whirlwind=2;renderStats();
  check(!unlocked(STAT.threadcutter),"Missing prerequisite");
  S.stats.whirlwind=3;renderStats();
  $("button[data-s=threadcutter][data-d='1']").click();
  check(stats.moves.threadcutter===1,"Cannot learn");
  // Two crossing arcs hit each living foe twice; a breakable cast is credited once.
  const boss=makeEnemy(true,"abyssal_spider");startColossal(boss,RIG.chars.abyssal_spider.colossal);
  const foe=makeEnemy(false,"ghoul");
  for(const e of [boss,foe]){e.hp=e.maxHp=1e6;e.plate=0}
  G.enemies=[boss,foe];G.nextSpawn=Infinity;
  beginAttack(boss);if(!boss.breakable)beginAttack(boss);
  const real=setTimeout;let queued=[];window.setTimeout=(f,ms)=>queued.push(f);
  useMove("threadcutter");window.setTimeout=real;
  check(queued.length===4,"Arc count "+queued.length);
  for(const f of queued)f();
  check(boss.staggers===1&&!boss.atk,"Interrupt credit "+boss.staggers);
  check(boss.hp<1e6&&foe.hp<1e6,"Arc missed");
  G.cd.threadcutter=0;stats.moves.threadcutter=5;queued=[];window.setTimeout=(f,ms)=>queued.push(f);
  useMove("threadcutter");window.setTimeout=real;check(queued.length===4,"Ranks added arcs");
  G.enemies=[];G.cd.threadcutter=0;useMove("threadcutter");check(G.cd.threadcutter>0,"Empty cast");
  $("#respec").click();check(!stats.moves.threadcutter,"Respec");
  return {staggers:boss.staggers};
}

// Fresh campaign profiles. Stop before the first respawn can spend points.
// Drive only player actions, preserving travel, damage, drops and simulation time.
// Rebuild a loose Colossus and nest only its arms in memory. Every other rig stays untouched.
function nestedJoints(){
  const {check}=bot,near=(a,b)=>Math.abs(a-b)<1e-6,mat=M=>[M.a,M.b,M.c,M.d,M.e,M.f];
  const pose=(L,o)=>Object.fromEntries(rigLayers(L,o).map(([im,v,M])=>[v.bone,M]));
  const rad=d=>d*Math.PI/180,samples=[];
  for(const clip of ["idle","walk","strike"])for(const amp of [-1,-.45,0,.5,1])samples.push({clip,pose:amp,t:.7});
  let legacy=0;
  for(const [id,c] of Object.entries(RIG.chars))if(c.motion&&!c.parents)for(const o of samples)
    for(const [k,M] of Object.entries(pose(enemyLoadout({rig:id}),o))){
      const a=o.clip==="strike"&&o.pose<0&&c.prepare?.[k]!=null?c.prepare[k]*(-o.pose/.45):o.pose*(c.motion[k][["idle","walk","strike"].indexOf(o.clip)]||0);
      const want=[Math.cos(rad(a)),Math.sin(rad(a)),-Math.sin(rad(a)),Math.cos(rad(a)),...c.bones[k]];
      check(!c.parts[k]||c.parts[k].rotation||mat(M).every((n,i)=>near(n,want[i])),id+" "+k+" moved");
      legacy++;
    }
  const id="the_colossus",c=RIG.chars[id],L=enemyLoadout({rig:id}),strike={clip:"strike",pose:1,t:0};
  const front=strikeFront(L,"slam"),tip=[c.bones.fist_near[0]+20,c.bones.fist_near[1]+9];
  const saved=c.parents,frontKey=Object.keys(GEO).find(k=>k[0]==="s"&&k.includes(id));
  let after,nestedFront,contact;
  try{
    c.parents={};const before=pose(L,strike);
    c.parents={arm_near:"cuirass",fist_near:"arm_near",arm_far:"cuirass",fist_far:"arm_far"};
    delete GEO[frontKey];
    after=pose(L,strike);nestedFront=strikeFront(L,"slam");
    // Hand-composed cuirass, arm and fist turns.
    const turn=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)],add=(p,q)=>[p[0]+q[0],p[1]+q[1]],off=(k,p)=>[c.bones[k][0]-c.bones[p][0],c.bones[k][1]-c.bones[p][1]];
    const A=k=>rad(c.motion[k][2]);
    let p=turn([20,9],A("fist_near"));
    p=turn(add(p,off("fist_near","arm_near")),A("arm_near"));
    p=add(turn(add(p,off("arm_near","cuirass")),A("cuirass")),c.bones.cuirass);
    const drawn=after.fist_near.transformPoint(new DOMPoint(20,9));
    contact=RigDetail.point(c,"fist_near",tip,{clip:"strike",amp:1,wind:.45});
    check(near(drawn.x,p[0])&&near(drawn.y,p[1]),"Drawn nested strike point");
    check(near(contact[0],p[0])&&near(contact[1],p[1]),"Sampled nested strike point");
    check(["boot_near","crown","jaw","heart","cuirass"].every(k=>mat(after[k]).every((n,i)=>n===mat(before[k])[i])),"Unparented joint moved");
    check(!near(after.fist_near.e,before.fist_near.e)||!near(after.fist_near.f,before.fist_near.f),"Fist ignored its parents");
    // Order of sampling must not matter.
    const again=pose(L,strike);pose(L,{clip:"idle",t:9});
    check(JSON.stringify(pose(L,strike).fist_near)===JSON.stringify(again.fist_near),"Sampling is not repeatable");
    for(const parents of [{arm_near:"fist_near",fist_near:"arm_near"},{jaw:"absent"}]){
      let failed=0;try{RigDetail.chain({...c,parents},Object.keys(parents)[0])}catch(e){failed=1}
      check(failed,"Accepted broken joints "+JSON.stringify(parents));
    }
  }finally{
    if(saved)c.parents=saved;else delete c.parents;
    delete GEO[frontKey];
  }
  check(strikeFront(L,"slam")===front,"Strike reach not restored");
  return {legacy,front,nestedFront,contact};
}

// Give a Colossus stripped of its own close art and motion a marked boot, a pinned overlay and cracked alternates in memory.
async function closeLayers(){
  const {check}=bot,id="the_colossus",c=RIG.chars[id],ink="#201726";
  const draw=(w,h,k,paint)=>{const im=document.createElement("canvas");im.width=w*k;im.height=h*k;const g=im.getContext("2d");g.scale(k/4,k/4);g.lineJoin=g.lineCap="round";paint(g);return im};
  const shape=(g,d,fill,line=0)=>{const p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(line){g.lineWidth=line;g.strokeStyle=ink;g.stroke(p)}};
  // Damage shows at ordinary resolution too, so the reveal keeps it.
  const marked=(part,k)=>{const [w,h]=c.parts[part].size;return draw(w,h,k,g=>{
    g.drawImage(RIG.imgs[id+"/"+part],0,0);
    shape(g,`M${w*2} 0L${w*2.6} ${h*1.4} ${w*1.6} ${h*2.2} ${w*2.4} ${h*4}`,null,k>4?9:14);
    g.globalCompositeOperation="destination-in";g.drawImage(RIG.imgs[id+"/"+part],0,0);
  })};
  const pins=draw(20,12,24,g=>{for(const x of [14,40,66]){shape(g,`M${x-9} 12h18v24h-18Z`,"#c8d8e2",4);shape(g,`M${x-6} 15h5v18h-5Z`,"#fff")}});
  const art={boot_near:marked("boot_near",24),toe_pins:pins,fist_worn:marked("fist_far",24),heart_open:marked("heart",24)};
  const net=window.fetch,decode=window.createImageBitmap,shut=ImageBitmap.prototype.close;
  const live=new Map();let bytes=0,peak=0,asked=[],missing=new Set();
  window.fetch=(u,o)=>{
    const k=/the_colossus\/close\/(\w+)\.png$/.exec(u)?.[1];
    if(!k)return net(u,o);
    asked.push(k);
    if(missing.has(k))return Promise.resolve(new Response("",{status:404}));
    return new Promise(r=>art[k].toBlob(b=>r(new Response(b))));
  };
  window.createImageBitmap=async(...a)=>{const im=await decode(...a),n=im.width*im.height*4;live.set(im,n);bytes+=n;peak=Math.max(peak,bytes);return im};
  ImageBitmap.prototype.close=function(){if(live.has(this)){bytes-=live.get(this);live.delete(this)}shut.call(this)};
  const held=()=>Object.keys(CLOSE.held).sort().join(),settle=async()=>{
    for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,10));if(Object.entries(CLOSE.held).every(([k,l])=>l.im||missing.has(k)))return}
    check(false,"Close layers never loaded");
  };
  const snap=name=>{bot.draw();const d=ctx.getImageData(0,0,cv.width,cv.height).data;let h=0;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return h};
  const shippedFist=RIG.imgs[id+"/fist_worn"],omits=[,,["cuirass","fist_far","arm_far"],["cuirass","fist_far","arm_far","skull","jaw","crown"]];
  const plain={phases:c.colossal,parts:c.parts,close:c.close,stage:c.stage};
  const start=()=>{
    Object.assign(G,{hx:HX,hs:"home",dist:16000,nextSpawn:Infinity,nextBoss:16500,hp:stats.maxHp,dead:0,reveal:null,shake:0,zoom:0,pullback:0,pan:0});
    G.parts=[];G.floats=[];G.fx=[];G.shots=[];G.loot=[];G.t=G.hurt=G.killFlash=0;
    const e=makeEnemy(true,id);e.seed=e.hue=0;G.enemies=[e];startColossal(e,c.colossal);updateFx(5);G.bossCard=null;return e;
  };
  const phase=(e,n)=>{e.hp=e.maxHp*c.colossal[n-1].at;updateColossal(e);G.parts=[];updateFx(5);G.bossCard=null};
  const out={};
  try{
    delete c.close;delete c.stage;
    RIG.imgs[id+"/fist_worn"]=marked("fist_far",4);
    RIG.imgs[id+"/heart_open"]=marked("heart",4);
    c.parts={...plain.parts,fist_worn:{...plain.parts.fist_far},heart_open:{...plain.parts.heart}};
    c.colossal=plain.phases.map(({swap,omit,...p},i)=>i?{...p,...(omits[i]&&{omit:omits[i]}),swap:{fist_far:"fist_worn",...(i===3&&{heart:"heart_open"})}}:p);
    // Reference frames before any close art is declared.
    let e=start();const ref=snap("plain-1");check(ref===snap()&&!asked.length,"Unstable reference frame");
    phase(e,2);const refSwap=snap("plain-2");
    const worn=c.colossal[1].swap;delete c.colossal[1].swap;check(snap()!==refSwap,"Phase swap not drawn");
    c.colossal[1].swap={fist_far:"absent"};snap();c.colossal[1].swap=worn;
    c.close={boot_near:{scale:24},toe_pins:{over:"boot_near",size:[20,12],anchor:[-12,-35],scale:24},fist_worn:{scale:24},heart_open:{scale:24}};
    // First frame: requests go out, the ordinary rig is drawn meanwhile.
    e=start();check(snap()===ref,"Pending layer changed the ordinary rig");
    check(held()==="boot_near,fist_worn,toe_pins","Loaded beyond the next phase: "+held());
    await settle();check(snap("close-1")!==ref,"Close layer not drawn");out.firstMB=+(bytes/2**20).toFixed(1);
    phase(e,2);check(snap("close-2")!==refSwap&&held()==="boot_near,fist_worn,toe_pins","Phase 2 layers: "+held());
    await settle();
    phase(e,3);snap();check(held()==="boot_near,heart_open,toe_pins","Phase 3 layers: "+held());
    phase(e,4);const early=snap();await settle();check(snap("close-4")!==early,"Opened heart not drawn");
    e.hp=-1;killEnemy(e);G.parts=[];updateFx(5);G.shake=0;
    // The full body is smaller than the ordinary art, so the reveal needs no close layer. The damage stays.
    const wide=snap("reveal"),kept=CLOSE.held;CLOSE.held={};check(snap()===wide,"Close layer drawn in the reveal");CLOSE.held=kept;
    const last=c.colossal[3].swap;delete c.colossal[3].swap;check(snap("reveal-plain")!==wide,"Reveal lost the damage");c.colossal[3].swap=last;
    while(G.reveal)update(.03);
    bot.draw();check(!held()&&!live.size&&bytes===0,"Memory held after the reveal");
    // Absent files leave the ordinary part.
    const layers=c.close;delete c.close;e=start();const bare=snap();c.close=layers; // the win changed the HUD
    missing=new Set(["boot_near","toe_pins"]);e=start();bot.draw();await settle();check(snap()===bare,"Missing layer fallback");
    die();G.dead=0;bot.draw();check(!live.size,"Fallback leak");
    missing=new Set();
    // Skip what does not fit.
    const budget=RIG.master.close_budget_mb;const mbOf=(w,h)=>w*h*24**2*4/2**20;RIG.master.close_budget_mb=mbOf(...c.parts.boot_near.size)+mbOf(20,12)+.5;
    e=start();bot.draw();check(held()==="boot_near,toe_pins","Budget ignored: "+held());RIG.master.close_budget_mb=budget;
    die();G.dead=0;bot.draw();
    // Retries, half of them abandoned while files are still loading.
    asked=[];peak=0;const marks=[];
    for(let i=0;i<12;i++){
      e=start();bot.draw();if(i%2){await settle();phase(e,1+i%4);bot.draw()}
      die();G.dead=0;bot.draw();
      await new Promise(r=>setTimeout(r,400));marks.push(live.size);
    }
    check(marks.every(n=>!n)&&!held()&&bytes===0,"Retry leak "+marks);
    check(peak<=budget*2**20,"Over budget "+peak);
    out.retries=marks.length;out.requests=asked.length;out.peakMB=+(peak/2**20).toFixed(1);
  }finally{
    window.fetch=net;window.createImageBitmap=decode;ImageBitmap.prototype.close=shut;
    Object.assign(c,{parts:plain.parts,colossal:plain.phases,close:plain.close,stage:plain.stage});
    delete RIG.imgs[id+"/heart_open"];RIG.imgs[id+"/fist_worn"]=shippedFist;
  }
  // The shipped Colossus: every phase loads its files, and the whole fight stays inside the budget.
  const e=start();out.shipped=[];
  for(let n=1;n<=4;n++){
    if(n>1)phase(e,n);bot.draw();for(let i=0;i<300&&!Object.values(CLOSE.held).every(l=>l.im);i++)await new Promise(r=>setTimeout(r,20));
    const mb=Object.values(CLOSE.held).reduce((sum,l)=>sum+l.im.width*l.im.height*4,0)/2**20;out.shipped.push(+mb.toFixed(1));
    check(mb>0&&mb<=RIG.master.close_budget_mb,"Shipped close art "+n+" "+mb);
  }
  G.enemies=[];bot.draw();check(!held(),"Shipped close art kept");
  return out;
}

async function freshRun({name,fast}){
  // Preserve rig transforms and all sampled contacts, skip only pixels in long runs.
  if(fast)for(const fn of ["fillRect","clearRect","strokeRect","drawImage","fill","stroke","fillText","strokeText"])ctx[fn]=()=>{};
  const {check}=bot;
  check(!S.dist&&!spent()&&S.lvl===1,"Expected a fresh campaign");
  const dodge=name!=="runBasic",points=["runStats","runBoth"].includes(name);
  const gear=["runGear","runBoth"].includes(name);
  // These two also dodge arrows, spells and ground waves on arrival. runDodge hops at launch instead, so it always eats the Ogre Brute's wave.
  const shots=["runDodgeAll","runDodgeHalf"].includes(name),odds=name==="runDodgeHalf"?.5:1;
  let policy=17;const picks=new Map(); // own random stream, so choices never shift the game's rolls
  const willDodge=key=>{
    if(!picks.has(key)){policy=(Math.imul(policy,1664525)+1013904223)>>>0;picks.set(key,policy/2**32<odds)}
    return picks.get(key);
  };
  const due=()=>G.enemies.some(f=>{
    const left=f.dead||!f.atk?0:f.hits[f.hit]-f.atk,launches=!f.ritual&&!f.signature&&(ranged(f)||f.move==="slam");
    return left>0&&left<=.12&&!launches&&willDodge(f.seed+"|"+f.attack);
  })||G.shots.some(q=>(q.x-G.hx)/(q.style==="arrow"?290:190)<=.15&&willDodge(q.foe?.seed+"|"+q.attack+"|shot"));
  const out={hits:0,avoided:0,stalls:0,swaps:0,points:0,bosses:[],areas:{}};
  const observed=new Set(),drops=new Set();
  const contact=hitHero,fall=die;
  die=()=>{out.firstDeath=Math.floor(G.dist);fall()};
  hitHero=(amount,src)=>{
    const hp=G.hp;
    contact(amount,src);
    if(G.dead||G.hp<hp)out.hits++;
    else if(G.hs==="dodge"&&G.inv>0)out.avoided++;
  };
  out.misses={};const judge=settle;
  settle=(e,mark,strike)=>{judge(e,mark,strike);if(e.result?.outcome==="miss"){const k=e.rig+(e.rank?"+rank":"");out.misses[k]=(out.misses[k]||0)+1}};
  // A stall is a minute with no new ground and no foe hurt. A slow run is not one: a giant sword's reach draws in twice the foes.
  let far=0,foeHp=0,gained=0;
  for(let frame=0;frame<30*1500&&!G.dead&&G.dist<2200;frame++){
    const hp=G.enemies.reduce((sum,e)=>sum+Math.max(0,e.hp),0);
    if(G.dist>=far+1||hp<foeHp)gained=frame;
    far=Math.max(far,Math.floor(G.dist));foeHp=hp;
    check(frame-gained<30*60,"Campaign stalled at "+far+" m");
    if(points&&free()){
      const id=S.stats.str<=S.stats.vit?"str":"vit";
      if(step(id,1))out.points++;
    }
    if(gear)for(const key of Object.keys(S.own)){
      if(drops.has(key))continue;
      drops.add(key);
      const [slot,id]=key.split("|");
      if(!LOOK_OPT.includes(slot))continue;
      const current=gearStats(slot,S.look[slot]);
      if(current&&gearStats(slot,id).r<=current.r)continue;
      await rigLoad(id);
      $('#look button[data-slot="'+slot+'"][data-id="'+id+'"]').click();
      check(S.look[slot]===id,"Equip "+id);
      out.swaps++;
    }
    for(const e of G.enemies){
      if(observed.has(e))continue;
      observed.add(e);
      const area=biomeName();
      const mix=out.areas[area]??={};
      mix[e.rig]=(mix[e.rig]||0)+1;
      if(e.boss)out.bosses.push({rig:e.rig,start:G.t});
    }
    const boss=out.bosses.at(-1);
    if(boss&&boss.seconds===undefined&&!G.enemies.some(e=>e.boss&&!e.dead))boss.seconds=+(G.t-boss.start).toFixed(2);
    const e=heroTarget();
    if(shots?due():dodge&&G.enemies.some(f=>!f.dead&&f.atk&&f.hits[f.hit]-f.atk<=.12&&f.hits[f.hit]>f.atk))dodgeTap();
    if(e&&e.x-HX<=heroReach(e)&&frame%6===0&&G.hs!=="dodge"){
      if(G.stamina<attackCost())out.stalls++;
      attackTap();
    }
    bot.step();
  }
  for(const b of out.bosses){
    if(b.seconds===undefined)b.elapsed=+(G.t-b.start).toFixed(2);
    delete b.start;
  }
  out.distance=out.firstDeath??Math.floor(G.dist);
  out.level=S.lvl;
  check(G.dead||G.dist>=2200,"Out of time at "+out.distance+" m");
  check(!!out.points===points&&(!out.swaps||gear)&&(!out.avoided||dodge),"Profile changed");
  return out;
}

// Attack-interval bonuses apply in full: the swing, its contact, the recovery and the next accepted tap all scale together.
async function attackSpeed(){
  const {check}=bot,round=x=>+x.toFixed(3),out={swing:{},gear:{}};
  const {BARE}=bot.duel();
  const hz=2000,dt=1/hz,none=Object.keys(ARMOUR_COMBAT).find(id=>ARMOUR_COMBAT[id].interval===undefined);
  // Mash one full string at a foe that never dies or acts. Times are the hero's own clock, with impact pauses left out.
  const string=(look,mod=null)=>{
    S.look={...BARE,...look};stats=calc();
    Object.assign(G,{t:10,hs:"home",hx:HX,combo:0,chainT:0,lastTap:-9,hitDone:true,atkAnim:0,swT:0,dodgeT:-9,lunge:0,mod,lift:0,hurt:0,form:null,flurry:null,enemies:[],shots:[],cd:{},counterT:0});
    G.lastBladeExchange=G.bladeAtReach=G.exchangeVariant=G.exchange=G.exchangeInterval=G.blendPose=G.blendRot=undefined;
    const e=makeEnemy(false,"ghoul");e.x=HX+40;e.unyielding=true;G.enemies=[e];
    const taps=[],hits=[];let end=0,done=true;
    for(let i=0;i<hz*3&&!end;i++){
      e.hp=e.maxHp=1e9;e.ko=e.atk=0;G.stamina=STAMINA_MAX;
      if(taps.length<3){const last=G.lastTap;attackTap();if(G.lastTap!==last){taps.push(G.t);done=false}}
      G.t+=dt;heroCombat(e,dt);
      if(!done&&G.hitDone){done=true;hits.push(G.t)}
      if(taps.length===3&&G.hs==="home")end=G.t;
    }
    check(end&&hits.length===3,"Unfinished string "+JSON.stringify(look));
    return {gaps:[taps[1]-taps[0],taps[2]-taps[1]],hits:hits.map((t,i)=>t-taps[i]),last:end-taps[2]};
  };
  const pace=(a,b,k,name)=>{
    const from=[...a.gaps,...a.hits,a.last],to=[...b.gaps,...b.hits,b.last];
    from.forEach((t,i)=>check(Math.abs(to[i]-t*k)<=2.5*dt,name+" part "+i+" took "+round(to[i])+" s, expected "+round(t*k)));
  };
  // The rule alone, on the starter sword, so reach and choreography stay the same.
  const rule=WEAPON_COMBAT.samurai,plain=string({armour:none});
  for(const k of [.88,1.25]){
    rule.interval=k;const t=string({armour:none});delete rule.interval;
    pace(plain,t,k,"Interval "+k);out.swing[k]={gaps:t.gaps.map(round),finisher:round(t.last)};
  }
  out.swing[1]={gaps:plain.gaps.map(round),finisher:round(plain.last)};
  // Armour stacks with the weapon, and Chill slows swings as its message says.
  rule.interval=.88;ARMOUR_COMBAT[none].interval=1.12;pace(plain,string({armour:none}),.88*1.12,"Weapon and armour");delete rule.interval;delete ARMOUR_COMBAT[none].interval;
  pace(plain,string({armour:none},"chill"),1.2,"Chill");
  // Every tooltip that gives an interval percentage states the real one, and every interval is mentioned.
  for(const [id,p] of [...Object.entries(WEAPON_COMBAT),...Object.entries(ARMOUR_COMBAT)]){
    const m=/(\d+)% (shorter|longer|slower)(?: attack)?(?: interval)?/.exec(p.note),k=p.interval??1;
    if(m)check(Math.abs(1+(m[2]==="shorter"?-1:1)*m[1]/100-k)<1e-9,"False tooltip "+id+": "+p.note);
    else check(k===1||/quick/.test(p.note)&&k<1,"Interval missing from tooltip "+id);
    if(k!==1)out.gear[id]=k;
  }
  out.gear=Object.keys(out.gear).length;
  return out;
}

// GAME-06a: the same seeded fights with different gear and stats. Measures only; it changes no rule or saved item.
async function gearAudit(){
  const {check}=bot;
  const slots=RIG.manifest.slots,round=(x,n=2)=>+x.toFixed(n);
  for(const id of new Set(LOOK_OPT.flatMap(s=>slots[s])))await rigLoad(id);
  const {equip,fight,BARE,LIMIT}=bot.duel();
  equip(9,{str:4,vit:4});
  const probe={dist:2000,rig:"wraith_knight",boss:true},again=JSON.stringify(fight(probe));
  fight({dist:550,rig:"ghoul",count:3});
  check(JSON.stringify(fight(probe))===again,"The same fight gave two results");
  const brief=f=>({s:round(f.ttk,1),hpLost:round(f.taken),heavy:round(f.heavy)});
  const out={};

  // 1. Redundant pieces: same stats and same combat rule, so a swap changes only the picture.
  const profile={weapon:WEAPON_COMBAT,armour:ARMOUR_COMBAT};
  const sig=(slot,id)=>JSON.stringify([gearStats(slot,id).fx,profile[slot]?.[id]??null,slot==="armour"&&!!RIG.chars[id].flight]);
  out.redundant={};
  for(const slot of LOOK_OPT){
    const groups={};for(const id of slots[slot])(groups[sig(slot,id)]??=[]).push(id);
    const sizes=Object.values(groups).map(g=>g.length);
    out.redundant[slot]={pieces:slots[slot].length,distinct:sizes.length,twins:sizes.filter(n=>n>1).reduce((a,b)=>a+b,0),largest:Math.max(...sizes),
      withRule:profile[slot]?slots[slot].filter(id=>profile[slot][id]).length:0};
  }

  // 2. Caps: every stat maxed plus the strongest worn value of each capped effect.
  equip(60,Object.fromEntries(STATS.filter(s=>s.kind!=="move").map(s=>[s.id,s.cap])));
  const tree=k=>STATS.reduce((n,s)=>n+(s.fx?.[k]||0)*(s.cap+1),0);
  const worn=k=>LOOK_OPT.reduce((n,slot)=>n+Math.max(0,...slots[slot].map(id=>gearStats(slot,id).fx[k]||0)),0);
  out.caps=Object.fromEntries([["guard",.6],["crit",.75],["move",.5]].map(([k,cap])=>[k,{cap,tree:round(tree(k)),gear:round(worn(k)),lost:round(Math.max(0,tree(k)+worn(k)-cap))}]));
  check(stats.crit===.75&&stats.guard<=.6,"Caps moved");

  // 3. Matched fights at about the level, distance and boss of the measured campaign runs.
  const stops=[{dist:550,lvl:9,boss:"ogre_brute"},{dist:1100,lvl:18,boss:"dusk_wyrm"},{dist:2000,lvl:28,boss:"wraith_knight"}];
  const spread=(n,ids)=>{const p={};for(let i=0,k=0;k<n&&i<999;i++){const id=ids[i%ids.length];if((p[id]||0)<STAT[id].cap){p[id]=(p[id]||0)+1;k++}}
    for(let i=0,left=n-Object.values(p).reduce((a,b)=>a+b,0);i<left;i++)p.luck=(p.luck||0)+1;return p};
  const reachable=(slot,dist)=>slots[slot].filter(id=>gate(slot,id)<=dist&&!Object.hasOwn(RARES,id));
  const offence=look=>{S.look={...BARE,...look};const s=calc();return s.dmg*(1+s.crit*(s.critX-1))*(1+s.fin/3)*(WEAPON_COMBAT[S.look.weapon]?.damage??1)*(ARMOUR_COMBAT[S.look.armour]?.damage??1)};
  const defence=look=>{S.look={...BARE,...look};const s=calc();return s.maxHp/(1-s.guard)/(ARMOUR_COMBAT[S.look.armour]?.taken??1)};
  const best=(dist,score,of)=>{const look={};for(const slot of of)look[slot]=reachable(slot,dist).reduce((a,id)=>a===null||score({...look,[slot]:id})>score({...look,[slot]:a})+1e-9?id:a,null);return look};
  let first;
  out.fights=stops.map(({dist,lvl,boss},i)=>{
    const even=spread(lvl-1,["str","vit"]);
    equip(lvl,even);check(!biomeMod(),"Biome modifier at "+dist);
    const off=best(dist,offence,["weapon","helmet"]),def=best(dist,defence,["armour","helmet","shield"]);
    const both={...best(dist,defence,["armour","shield"]),...best(dist,offence,["weapon","helmet"])};
    first??=both;
    const loads={bare:[even],offence:[even,off],defence:[even,def],both:[even,both],...(i?{firstSet:[even,first]}:{}),
      noPoints:[{}],strength:[spread(lvl-1,["str"])],vitality:[spread(lvl-1,["vit"])]};
    const rows={};
    for(const [name,[points,look]] of Object.entries(loads)){
      equip(lvl,points,look);
      const raw=fight({dist,rig:"ghoul"}),elite=fight({dist,rig:"ghoul",elite:true}),big=fight({dist,rig:boss,boss:true});
      rows[name]={dmg:stats.dmg,hp:stats.maxHp,guard:round(stats.guard),strikes:round(raw.strikes,1),miss:round(big.miss),trash:brief(raw),elite:brief(elite),boss:brief(big),
      };
    }
    check(rows.offence.dmg>=rows.bare.dmg&&rows.defence.hp>=rows.bare.hp,"Gear lost its stats");
    check(["bare","offence","defence","both","strength"].every(k=>rows[k].boss.s<LIMIT*.9),"Unfinished boss");
    check(rows.strength.boss.s<rows.noPoints.boss.s,"Strength did not shorten a boss");
    return {dist,lvl,looks:{offence:off,defence:def},rows};
  });

  // The four giants at their own crossings, for the hero a half-dodging campaign run brings there (regions, median level).
  // "half" dodges each attack at even odds.
  out.giants=[["wraith_knight",87],["dusk_wyrm",111],["hollow_gaze",180],["veiled_seraph",186]].map(([rig,lvl])=>{
    const dist=RIG.manifest.combat[rig].unlock,p={};let left=lvl-1;
    for(const ids of [["str","vit"],["luck","crit","guard","fury"],["bulwark","brutality","execute","sunder","finisher","leech","secondwind","ironwill","titan","executioner","precision","reaper","deadeye"]])
      for(let more=true;left&&more;){more=false;for(const id of ids)if(left&&(p[id]||0)<STAT[id].cap){p[id]=(p[id]||0)+1;left--;more=true}}
    const row={rig,dist,lvl};
    const def=best(dist,defence,["armour","helmet","shield"]),hpGear=best(dist,look=>{S.look={...BARE,...look};return calc().maxHp},["armour","helmet","shield"]);
    for(const [name,look] of Object.entries({bare:{},defence:def,hpGear})){
      equip(lvl,p,look);
      const f=(o={})=>brief(fight({dist,rig,boss:true,...o}));
      row[name]={hp:stats.maxHp,guard:round(stats.guard),never:f(),half:f({dodgeOdds:.5})};
    }
    check(row.defence.never.hpLost<row.bare.never.hpLost,"Defence gear does not help against "+rig);
    return row;
  });

  // 4. What one more point buys against everything a loadout adds, on the same offence and defence scores.
  out.worth=stops.map(({dist,lvl},i)=>{
    const p=spread(lvl-1,["str","vit"]),{looks}=out.fights[i],score=(f,q,look)=>{equip(lvl,q);return f(look)};
    const gain=(f,q,look)=>round(score(f,q,look)/score(f,p,{})-1);
    return {dist,strengthPoint:gain(offence,{...p,str:(p.str||0)+1},{}),offenceGear:gain(offence,p,looks.offence),offenceStatsOnly:round((()=>{equip(lvl,p,looks.offence);const d=calc().dmg;equip(lvl,p);return d/calc().dmg-1})()),
      vitalityPoint:gain(defence,{...p,vit:(p.vit||0)+1},{}),defenceGear:gain(defence,p,looks.defence)};
  });

  // 5. Weapon and armour rules alone: the same hero with every piece's stats removed.
  const kept={...gearCache};
  const mute=(slot,id)=>{gearCache[slot+"|"+id]={r:0,fx:{}}};
  const {dist,lvl,boss}=stops[2],even=spread(lvl-1,["str","vit"]);
  mute("weapon","samurai");
  const trial=look=>{
    for(const slot in look)mute(slot,look[slot]);
    equip(lvl,even,look);
    const b=fight({dist,rig:boss,boss:true}),s=fight({dist,rig:boss,boss:true,policy:"string"}),p=fight({dist,rig:"ghoul",count:3}),e=fight({dist,rig:"ghoul",elite:true});
    return {boss:round(b.ttk,1),bossString:round(s.ttk,1),pack:round(p.ttk,1),bossLost:round(b.taken),elite:round(e.ttk,1),eliteLost:round(e.taken),miss:round(b.miss),fin:round(b.fin),finString:round(s.fin)};
  };
  out.weapons=Object.fromEntries(["samurai","jade_sabre","thorn_lance","storm_maul","tide_axe"].map(id=>[id,trial({weapon:id})]));
  // Armour changes the silhouette, so compare with Titan and Mosswing: with stats muted their rules cannot act in these fights.
  // Inert means no number moved for a hero who never dodges, meets no archer, uses no special and has HP refilled every frame.
  const plain={false:trial({armour:"titan"}),true:trial({armour:"mosswing"})};out.plain={grounded:plain.false,flying:plain.true};out.inert=[];out.armour={};
  for(const id of Object.keys(ARMOUR_COMBAT)){
    const t=trial({armour:id});
    if(JSON.stringify(t)===JSON.stringify(plain[!!RIG.chars[id].flight]))out.inert.push(id);else out.armour[id]=t;
  }
  Object.assign(gearCache,kept);
  // The interval rule alone: the same sword and boss with the quickest and slowest interval in the tables.
  const rule=WEAPON_COMBAT.samurai,had=rule.interval;
  // "flurry" is the boss with free swings and a tap every frame, so nothing but the swing sets the pace.
  out.interval=Object.fromEntries([.88,1,1.25].map(i=>{
    rule.interval=i;equip(lvl,even);
    const s=o=>round(fight({dist,rig:boss,boss:true,hz:120,...o}).ttk);
    return [i,{boss:s(),bossString:s({policy:"string"}),pack:s({rig:"ghoul",boss:false,count:3}),flurry:s({policy:"flurry"})}];
  }));
  rule.interval=had;
  const [fast,base,slow]=[.88,1,1.25].map(i=>out.interval[i]);
  check(fast.flurry<base.flurry&&base.flurry<slow.flurry,"Attack interval does not change free-swing fights "+JSON.stringify(out.interval));
  return out;
}

// GAME-06b: one offence and one defence perk on ordinary armour, against the same piece without its perk. The values live
// only here; the game ships the two hooks (finStamina, heavyTaken) and no armour that uses them.
async function perkTrial(){
  const {check}=bot,round=(x,n=2)=>+x.toFixed(n);
  const slots=RIG.manifest.slots.armour;
  for(const id of slots)await rigLoad(id);
  check(!Object.values(ARMOUR_COMBAT).some(p=>"finStamina" in p||"heavyTaken" in p),"A trial perk is live in normal play");
  // Two exact twins with no rule that drop before 1,000 m, so nothing but the perk can differ in stats.
  const plain=slots.filter(id=>!ARMOUR_COMBAT[id]&&!RIG.chars[id].flight&&!gearFree("armour",id)&&!Object.hasOwn(RARES,id)&&gate("armour",id)<=1000).sort((a,b)=>gate("armour",a)-gate("armour",b));
  const twin=(a,b)=>a!==b&&JSON.stringify(gearStats("armour",a))===JSON.stringify(gearStats("armour",b));
  const breath=plain.find(a=>plain.some(b=>twin(a,b))),brace=plain.find(b=>twin(breath,b));
  check(breath&&brace,"No twins to carry the perks");
  const REFUND=10,TAKEN=.8;
  const PERK={
    [breath]:{finStamina:REFUND,note:`Second Breath · a finisher that hits restores ${REFUND} stamina · not during Flurry`},
    [brace]:{heavyTaken:TAKEN,note:`Brace · −${Math.round((1-TAKEN)*100)}% heavy-hit damage · dodging still avoids it all`}
  };
  const wear=(id,on=true,perk=PERK[id])=>{if(on)ARMOUR_COMBAT[id]=perk;else delete ARMOUR_COMBAT[id]};
  const settle=(armour,more={})=>Object.assign(G,{hs:"home",hx:HX,dead:0,inv:0,form:null,flurry:null,iceT:0,royal:null,dawn:null,trenchT:0,enemies:[],mod:null},more);
  const contact=hitHero; // the fight harness hides HP losses
  const {equip,fight}=bot.duel();
  const out={pieces:{breath:{id:breath,gate:gate("armour",breath)},brace:{id:brace,gate:gate("armour",brace)}}};

  // 1. Rules and stacking.
  const back=(armour,stamina,swing=2,more={})=>{
    equip(9,{str:4,vit:4},{armour});settle(armour,more);
    const e=makeEnemy(false,"ghoul");e.hp=e.maxHp=1e6;G.enemies=[e];G.stamina=stamina;
    heroHit(e,swing);return G.stamina-stamina;
  };
  G.dist=550;
  check(back(breath,40)===0,"Refund without the perk");
  wear(breath);wear(brace);
  check(back(breath,40)===REFUND,"Wrong refund");
  check(back(breath,40,0)===0&&back(breath,40,1)===0,"Refund before the finisher");
  check(back(breath,STAMINA_MAX-4)===4&&back(breath,STAMINA_MAX)===0,"Refund past the full bar");
  check(back(breath,40,2,{flurry:{t:1,life:1}})===0,"Refund during Flurry");
  check(["feathercoil","gale_viper","runic_ascendant","voidwalker",brace].every(id=>back(id,40)===0),"Another armour refunds stamina");
  // The cheapest string in the game must still cost stamina.
  out.stringCost={plain:3*ATTACK_COST,perk:3*ATTACK_COST-REFUND,cheapest:Math.min(...Object.values(WEAPON_COMBAT).map(w=>w.openerCost??ATTACK_COST))+2*ATTACK_COST-REFUND};
  check(out.stringCost.cheapest>0,"Free strings");
  const lost=(armour,src,hero={vit:4})=>{equip(9,hero,{armour});settle(armour);G.hp=1e6;contact(20,src);return 1e6-G.hp};
  const boss={heavy:true,boss:true},elite={heavy:true};
  const heavies=(armour,hero)=>{const one=lost(armour,boss,hero);return Math.ceil(stats.maxHp/one)}; // blows until death from full HP
  out.heaviesToKill={plain:heavies(breath),deepwatch:heavies("deepwatch"),brace:heavies(brace)};
  for(let vit=0;vit<=20;vit++)check(heavies(breath,{vit})===4&&heavies(brace,{vit})===5,"Brace misses its step at Vitality "+vit);
  const same=lost(breath,boss),less=lost(brace,boss);
  check(less===Math.round(same*TAKEN)&&lost(brace,elite)<lost(breath,elite),"Wrong heavy reduction");
  check(lost(brace,{})===lost(breath,{}),"Brace changed an ordinary hit");
  equip(9,{vit:4},{armour:brace});settle(brace,{hs:"dodge",dodged:false});G.hp=1000;contact(20,boss);
  check(G.hp===1000,"A dodge no longer avoids a heavy");

  // 2. The same piece with and without its perk, at the audit's distances and levels.
  const cols=f=>({s:round(f.ttk,1),lost:round(f.taken),won:round(f.won),lasted:round(f.lasted,1),fin:round(f.fin)});
  const modes={mash:{policy:"mash"},string:{policy:"string"},mashDodge:{policy:"mash",dodgeEvery:2},stringDodge:{policy:"string",dodgeEvery:2}};
  out.fights=[{dist:550,lvl:9,boss:"ogre_brute"},{dist:1100,lvl:18,boss:"dusk_wyrm"},{dist:2000,lvl:28,boss:"wraith_knight"}].map(({dist,lvl,boss})=>{
    const rows={},points={str:Math.ceil((lvl-1)/2),vit:Math.floor((lvl-1)/2)};
    for(const [name,id] of [["breath",breath],["brace",brace]])for(const on of [false,true]){
      wear(id,on);equip(lvl,points,{armour:id});
      const row=rows[name+(on?"":"Off")]={};
      for(const [mode,o] of Object.entries(modes)){
        const raw=fight({dist,rig:"ghoul",...o});
        row[mode]={foe:round(raw.ttk,1),elite:cols(fight({dist,rig:"ghoul",elite:true,...o})),boss:cols(fight({dist,rig:boss,boss:true,...o})),
          };
      }
    }
    // Brace has nothing to act on before the first heavy hits at 1,000 m.
    check(dist<1000?JSON.stringify(rows.brace)===JSON.stringify(rows.braceOff):rows.brace.string.boss.lost<rows.braceOff.string.boss.lost,"Unexpected Brace result at "+dist);
    check(rows.breath.string.boss.s<rows.breathOff.string.boss.s&&rows.brace.string.boss.s===rows.braceOff.string.boss.s,"Unexpected fight length at "+dist);
    return {dist,lvl,rows};
  });

  // 3. Other values for the same perks against the Wraith Knight.
  const points={str:14,vit:13},duel=(id,perk,policy)=>{wear(id,true,perk);equip(28,points,{armour:id});return cols(fight({dist:2000,rig:"wraith_knight",boss:true,policy}))};
  out.sweep={finStamina:Object.fromEntries([5,10,15,20].map(v=>[v,duel(breath,{finStamina:v},"string")])),heavyTaken:Object.fromEntries([.9,.85,.8,.75,.7].map(v=>[v,duel(brace,{heavyTaken:v},"string")]))};

  // 4. The GEAR tab prints the perk's own numbers.
  wear(breath);wear(brace);G.enemies=[];G.dist=0;
  for(const id of [breath,brace]){awardGear("armour",id);S.look={...RIG_DEFAULT,armour:id};renderLook();
    check([...document.querySelectorAll("#look .gear-note")].some(p=>p.textContent===PERK[id].note),"Tooltip missing for "+id)}
  // Leave a landed finisher and the Second Breath tooltip on screen for the screenshot.
  S.look={...RIG_DEFAULT,armour:breath};$("#gearTab").click();renderLook();
  [...document.querySelectorAll("#look .gear-note")].find(p=>p.textContent===PERK[breath].note).parentNode.scrollIntoView();
  back(breath,40);
  out.tooltips=Object.values(PERK).map(p=>p.note);
  return out;
}
// REG-04: every region boss through a campaign save: where it stands, a reload in the fight, a death, the grave, the retry and the win.
async function regionBosses(page,base){
  const ready=()=>page.waitForFunction(()=>window.__G&&RIG.ready,null,{timeout:90000});
  const reload=async()=>{ // keeps the save as it is now; the page would write once more on close
    await page.evaluate(()=>{localStorage.test_save=localStorage.getItem(KEY);resetting=true});
    await page.evaluate(()=>localStorage.setItem(KEY,localStorage.test_save));
    await page.goto(base);await ready();
  };
  const plan=await page.evaluate(()=>{
    const {check}=bot,combat=RIG.manifest.combat,ats=Object.keys(REGION_BOSSES).map(Number),end=REGIONS.at(-1).end;
    check(ats.every(at=>at%500===0&&combat[REGION_BOSSES[at]].unlock===at),"Crossing and unlock distance differ");
    check(REGIONS.every(r=>r.bosses[r.end]),"Region without a gate");
    const heights=ats.map(at=>{const id=REGION_BOSSES[at];return +(bossScale(id,combat[id])*(RIG.master.ground[1]-rigPt(id,"bar")[1])/(RIG.master.ground[1]-rigPt("samurai","bar")[1])).toFixed(2)});
    // The horror giants keep their authored height (Wraith Knight 4). The others grow up to 6.
    // Tempest Hydra's bar was raised over its horns at an unchanged drawn size, so it measures 6.67 but counts as 6 (ART-70).
    const grown=heights.map((h,i)=>REGION_BOSSES[ats[i]]==="tempest_hydra"&&h===6.67?6:h);
    check(grown.filter((_,i)=>!HORRORS[REGION_BOSSES[ats[i]]]).every((h,i,a)=>h<=6&&(!i||h>a[i-1]||h===6&&a[i-1]===6)),"Bosses do not grow "+heights);
    check(ats.length===27&&RIG.manifest.enemies.big.every(id=>combat[id].chapter||ats.includes(combat[id].unlock)),"Boss without a region crossing");
    // The last region's bosses take turns on the chapter road.
    const last=Object.values(REGIONS.at(-1).bosses);
    [1,2,3,4].forEach(n=>check(roadBoss(end+n*500)===last[(n-1)%3],"Boss rotation at "+(end+n*500)));
    S.best=1;renderBeast();
    const cards=[...document.querySelectorAll("#beast .bc")].map(c=>c.querySelector("img")?.dataset.id+" "+c.querySelector("i").textContent.replace(/\u00a0/g," "));
    ats.forEach((at,i)=>check(cards[i]===REGION_BOSSES[at]+" "+["Bandits · 0.5 km","Bandits · 1 km","Bandits gate · 2 km","Goblin Warcamp · 2.5 km","Goblin Warcamp · 3 km","Goblin Warcamp gate · 4 km","Thornwood · 5 km","Thornwood · 6 km","Thornwood gate · 7 km","Crypt · 8 km","Crypt · 9 km","Crypt gate · 10 km","Frozen North · 11 km","Frozen North · 12 km","Frozen North gate · 13 km","Sunken Coast · 14 km","Sunken Coast · 15 km","Sunken Coast gate · 16 km","Cinder Wastes · 17 km","Cinder Wastes · 18 km","Cinder Wastes gate · 19 km","Underworld · 20 km","Underworld · 21 km","Underworld gate · 22 km","Celestial Court · 23 km","Celestial Court · 24 km","Celestial Court gate · 25 km"][i],"Bestiary "+cards[i]));
    const weapon=RIG.manifest.slots.weapon.find(id=>locked("weapon",id)&&!chapterPiece("weapon",id)&&!RARES[id]);
    S.chapter=chapterState();S.own["weapon|"+weapon]=1;
    return {ats,heights,weapon,bosses:REGION_BOSSES};
  });
  const out={};
  for(const [i,at] of plan.ats.entries()){
    const arg={at,rig:plan.bosses[at],weapon:plan.weapon,next:plan.ats[i+1]??at+500};
    await page.evaluate(async({at,weapon})=>{await rigLoad(weapon);S.graves=[];S.fresh={};S.look=lookSanitize({...S.look,weapon});S.best=S.dist=G.dist=at-3;save()},arg);
    await reload();
    out[at]=await page.evaluate(({at,rig})=>{
      const {check,until,step}=bot;
      check(G.nextBoss===at,"Next boss "+G.nextBoss+" before "+at);
      G.nextSpawn=Infinity;until(()=>G.enemies.length,30);
      const e=G.enemies[0];check(e.boss&&e.rig===rig&&G.enemies.length===1,"Boss at "+at+": "+e.rig);
      const stood=G.dist;const safe=()=>G.hp=stats.maxHp=1e6;until(()=>safe()&&e.atk>0);for(let i=0;i<30;i++){safe();step()}
      check(!G.dead&&!G.walk&&G.dist-stood<60,"Walked past "+rig);
      G.dist+=60;step();save(); // lunges carry a long fight forward
      check(load().dist<at,"Save passes a living boss "+load().dist);
      return [rig,e.maxHp,e.dmg,e.xp].join(" ");
    },arg);
    await reload();
    await page.evaluate(({at,rig,weapon})=>{
      const {check,until}=bot;
      check(G.nextBoss===at,"Reload skipped "+rig);
      G.nextSpawn=Infinity;until(()=>G.enemies[0]?.boss,30);
      check(G.enemies[0].rig===rig,"Another boss after a reload");
      G.hp=1;until(()=>{G.hp=Math.min(G.hp,1);return G.dead>0},40);
      const s=load();
      check(s.dist===at-200&&G.nextBoss===at&&s.graves.length===1&&s.graves[0].dist===at&&s.graves[0].gear.join()==="weapon|"+weapon,"Death at "+rig+" "+JSON.stringify([s.dist,G.nextBoss,s.graves]));
    },arg);
    await reload();
    await page.evaluate(({at,rig,weapon,next})=>{
      const {check,until}=bot;
      check(G.dist<at-190&&G.nextBoss===at&&S.graves.length===1,"Reload after the death");
      G.nextSpawn=Infinity;G.dist=at-3;until(()=>G.enemies[0]?.boss,30);
      check(!S.graves.length&&S.fresh["weapon|"+weapon]&&G.enemies[0].rig===rig,"Grave at "+rig);
      const e=G.enemies[0],n=S.beast[rig]|0;Math.random=()=>.97;e.plate=0;e.hp=1;heroHit(e,2);
      check(e.dead&&S.beast[rig]===n+1,"Win over "+rig);
      G.enemies=[];until(()=>G.dist>at+1,30);
      check(G.nextBoss===next&&S.dist===G.dist,"After "+rig+": "+G.nextBoss);
      if(next-at>500){ // a multiple of 500 m without a boss
        G.dist=at+499.5;G.nextMile=at+500;G.nextSpawn=Infinity;until(()=>G.dist>at+502,30);
        check(!G.enemies.length&&$("#toast").textContent===at+500+" m","Boss or no milestone at "+(at+500)+": "+G.enemies.length+" "+$("#toast").textContent);
      }
      save();
    },arg);
    await reload();
    await page.evaluate(({rig,next})=>bot.check(G.nextBoss===next,rig+" returned after its defeat"),arg);
  }
  return {heights:plan.heights,...out};
}
// REG-08: what each region switches on, checked on both sides of its start through the real spawner, blows and clock.
function regionEffects(){
  const {check}=bot,END=REGIONS.at(-1).end,near=(a,b,t)=>Math.abs(a-b)<=t;
  const fresh=(dist,extra={})=>Object.assign(G,{dist,intro:null,enemies:[],shots:[],floats:[],parts:[],fx:[],swarm:null,waveLeft:0,waveDelay:0,nextSpawn:dist,nextBoss:Infinity,
    moon:0,moonIn:null,signatureBand:undefined,greaterBand:undefined,dead:0,hp:stats.maxHp,inv:0,hs:"home",hx:HX,atkAnim:0,mod:null,regen:0,...extra});
  const waves=(dist,n=400)=>{
    let elite=0,swarm=0;
    for(let i=0;i<n;i++){
      fresh(dist);G.signatureBand=Math.floor((dist-SIGNATURE_FROM)/(regionPool()?SIGNATURE_REGION:SIGNATURE_EVERY)); // the large foe has had its turn
      spawnEncounter(.03);elite+=G.enemies.some(e=>e.elite);swarm+=!!G.swarm;
    }
    return {elite,swarm};
  };
  const affixes=dist=>{fresh(dist);const n=new Set(Array.from({length:40},()=>{const e=makeEnemy(false,undefined,true);check(e.affix.every(a=>e[a]),"Affix without its flag");return e.affix.length}));check(n.size===1,"Affix counts at "+dist);return [...n][0]};
  const plate=dist=>{fresh(dist);return makeEnemy(true,"gale_chimera").plate>0};
  // Every third blow. It must take the heavy's share of max HP, not the foe's own damage.
  const heavy=(dist,boss)=>{
    fresh(dist);const e=boss?makeEnemy(true,"gale_chimera"):makeEnemy(false,"burrhog",true);
    e.hasted=false;e.haste=undefined;e.p={...e.p,signature:undefined};e.horror=undefined;
    const got=[];for(let i=0;i<3;i++){beginAttack(e);got.push(!!e.heavy)}
    check(!got[0]&&!got[1],"Heavy before the third blow");
    if(got[2]){stats.maxHp=G.hp=1e4;hitHero(1,e);check(near(1e4-G.hp,1e4*(boss?HEAVY_PCT:HEAVY_ELITE_PCT),1),"Heavy share "+(1e4-G.hp));stats=calc()}
    return got[2];
  };
  const adds=dist=>{fresh(dist);const e=makeEnemy(true,"gale_chimera");G.enemies=[e];e.hp=e.maxHp*.4;updateFx(.01);const n=G.enemies.length-1;updateFx(.01);check(G.enemies.length===n+1,"Adds twice");
    check(G.enemies.slice(1).every(a=>!a.boss&&swarmRigs().includes(a.rig)),"Adds");return n};
  const moon=dist=>{
    fresh(dist);moonUpdate(MOON_FIRST+1);const up=G.moon>0;
    if(up){ // tougher foes, then it sets
      const b=makeEnemy(false,"orc_warrior");G.moon=0;const q=makeEnemy(false,"orc_warrior");
      check(near(b.maxHp/q.maxHp,1.3,.01)&&near(b.dmg/q.dmg,1.2,.03)&&near(b.xp/q.xp,1.5,.02),"Moon stats");
      G.moon=30;moonUpdate(31);check(!G.moon&&G.moonIn>=MOON_GAP[0],"Moon does not set");
    }
    return up;
  };
  const before=d=>d-.01,out={};
  const sides=(name,at,read,off,on)=>{const a=read(before(at)),b=read(at);check(off(a)&&on(b),name+" at "+at+": "+JSON.stringify([a,b]));out[name]=[at,a,b]};
  sides("elites",700,d=>waves(d).elite,n=>n===0,n=>n>10);
  sides("swarms",1500,d=>waves(d).swarm,n=>n===0,n=>n>30);
  sides("plate",1000,plate,x=>!x,x=>x);
  sides("moon",1000,moon,x=>!x,x=>x);
  sides("elite heavies",1500,d=>heavy(d,false),x=>!x,x=>x);
  sides("boss heavies",1500,d=>heavy(d,true),x=>!x,x=>x);
  sides("boss adds",1500,adds,n=>n===0,n=>n===3);
  sides("affixes into region 2",2000,affixes,n=>n===1,n=>n===2);
  sides("affixes into region 4",7000,affixes,n=>n===2,n=>n===3);
  sides("affixes past the regions",END,affixes,n=>n===3,n=>n===3);
  check(Object.keys(EFFECT_FROM).sort().join()==="adds,elites,heavies,moon,plate,swarms","Effects "+Object.keys(EFFECT_FROM));
  // Area effects: one area each, only inside it, and each one bites.
  const keys=Object.values(BIOME_MOD).map(m=>m[0]);
  check(new Set(keys).size===4&&Object.keys(BIOME_MOD).every(n=>worldRig.biomes.filter(b=>b.name===n).length===1),"One area each");
  for(let d=0;d<END;d+=10){G.dist=d;check((biomeMod()?.key??null)===(d>=4020&&d<5020?"mire":d>=10020&&d<11020?"chill":d>=17020&&d<18020?"burn":d>=19020&&d<20020?"eclipse":null),"Area effect at "+d)}
  // Frames of the real clock. Walking heals and moves, a fight burns.
  const bite={
    chill:()=>{const d=G.dist;update(1/30);return G.dist-d},
    mire:()=>{stats.maxHp=1000;stats.regen=.1;G.hp=100;G.regen=.6;update(.001);const hp=G.hp-100;stats=calc();return hp},
    burn:()=>{const e=makeEnemy(false,"ghoul");Object.assign(e,{x:HX+20,cd:1e9,hp:1e9});G.enemies=[e];G.hp=stats.maxHp;update(.1);return (stats.maxHp-G.hp)/stats.maxHp},
    eclipse:()=>{const e=makeEnemy(false,"ghoul");Object.assign(e,{x:HX+60,hp:1e9});G.enemies=[e];stats.dmg=1e4;stats.crit=1;stats.critX=3;const r=Math.random;Math.random=()=>.5;heroHit(e,0);Math.random=r;stats=calc();return 1e9-e.hp}};
  const ratio={chill:[.8,.001],mire:[.5,.001],eclipse:[2.2/3,.001]},length=worldRig.length,blend=worldRig.blend,loop=World.loopFrom+worldRig.biomes.length*length;
  for(const [name,[key]] of Object.entries(BIOME_MOD)){
    let a=World.area(0);while(worldRig.biomes[a.index].name!==name)a=World.area(a.end);
    check(a.end<=loop+length,"No "+name);
    const from=a.start+blend/2,to=a.end+blend/2,at=d=>{fresh(d,{nextSpawn:Infinity});update(0);return G.mod};
    const got=[from-.5,from+.5,to-.5,to+.5].map(at);
    check(got[0]!==key&&got[1]===key&&got[2]===key&&got[3]!==key,name+" "+got);
    const measure=mod=>{fresh(from+10,{nextSpawn:Infinity,mod});const b=biomeMod;biomeMod=()=>mod&&{key:mod,text:""};const v=bite[key]();biomeMod=b;return v},on=measure(key),off=measure(null);
    check(key==="burn"?!off&&near(on,.001,.0002):near(on/off,...ratio[key]),key+" "+on+" against "+off);
    out[key]=[from,to];
  }
  // BUG-06: gate bosses ignore the Blood Moon, mini-bosses do not.
  const bossHp=(at,rig,moon)=>{fresh(at,{moon});return makeEnemy(true,rig).maxHp};
  for(const [at,rig,gate] of [[1000,"gale_chimera",false],[2000,"ogre_brute",true],[4000,"orc_warchief",true]]){
    const plain=bossHp(at,rig,0),lit=bossHp(at,rig,9);
    check(gate?lit===plain:lit>plain,rig+" under the moon: "+lit+" against "+plain);
  }
  return out;
}
// REG-01: fixed stats inside the regions and in the chapter after them.
function regionStatsCheck(){
  const {check}=bot,m=RIG.manifest,small=m.enemies.small.filter(id=>!m.combat[id].greater),END=REGIONS.at(-1).end;
  const heroes={weak:()=>{S.lvl=1;for(const s of STATS)S.stats[s.id]=0},
    maxed:()=>{S.lvl=600;for(const s of STATS)S.stats[s.id]=s.cap}};
  const read=(at,id,boss=false)=>{G.dist=at;const e=makeEnemy(boss,id);return [e.maxHp,e.dmg,e.xp,e.armor||0].join()};
  const same=(id,ats,boss)=>{ // one answer for every distance, hero and roll
    const seen=new Set();
    for(const hero of Object.values(heroes)){hero();for(const at of ats)for(let i=0;i<5;i++)seen.add(read(at,id,boss))}
    check(seen.size===1,id+" varies: "+[...seen].slice(0,4).join(" | "));
    return [...seen][0];
  };
  const spans=[[0,500,OPENING.end-.1],[OPENING.end,1500,1999.9],[2000,3000,3999.9],[4000,5500,6999.9],[7000,8500,9999.9],[10000,11500,12999.9],[13000,14500,15999.9],[16000,17500,18999.9],[19000,20500,21999.9],[22000,23500,END-.1]],rows={};
  for(const id of small)rows[id]=spans.map(ats=>same(id,ats));
  for(const [id,v] of Object.entries(OPENING.foes))check(rows[id].every(r=>r.startsWith(v.join()+",")),id+" opening values");
  for(const id of REGIONS[0].foes)check(rows[id][1]===rows[id][2]&&rows[id].slice(2).every(r=>r===rows[id][1]),id+" changed after its home region");
  rows.iron_boar=spans.map(ats=>same("iron_boar",ats)); // an area's large foe, before spawnSignature doubles its health and XP
  check(rows.iron_boar[0].startsWith(OPENING.large.join()+","),"Large foe in the first kilometre");
  // The boss on a boundary belongs to the region behind it.
  const bosses=Object.fromEntries(Object.entries(REGION_BOSSES).map(([at,id])=>[id,same(id,[+at,+at+3],true)]));
  check(bosses.iron_boar.startsWith(OPENING.bosses[500].join()+","),"First boss");
  const hp=id=>+bosses[id].split(",")[0];
  check(hp("gale_chimera")===OPENING.bosses[1000][0]&&hp("siege_tortoise")===OPENING.bosses[2500][0]&&hp("ogre_brute")===OPENING.bosses[2000][0]&&hp("sunbreaker")===Math.round(340*1.22*REGION_MINI[0])&&hp("orc_warchief")===OPENING.bosses[4000][0],"Boss row");
  G.dist=1500;
  const plain=makeEnemy(false,"ghoul"),elite=makeEnemy(false,"ghoul",true);
  check(Math.abs(elite.maxHp/(elite.unyielding?1.25:1)/plain.maxHp-2.2)<.02&&elite.xp===Math.round(plain.xp*2.2),"Elite "+elite.maxHp);
  // The regions meet the chapter with one gentle step: health, damage and XP.
  check(END===CHAPTER_ROAD,"Old road between the regions and the chapter");
  const numbers=at=>same("sun_knight",[at]).split(",").slice(0,3).map(Number),last=numbers(END-1),first=numbers(END);
  check(first.every((v,i)=>v>last[i]&&v/last[i]<1.5),"Cliff at "+END+": "+last+" to "+first);
  // The World boss chapter is fixed again: one row per 2 km for every type, and World bosses are its gates.
  const chapter=[];
  for(let n=0;n<CHAPTER_BLOCKS;n++){
    const from=CHAPTER_ROAD+n*CHAPTER_BLOCK,row=chapterRow(from),ats=[from,from+CHAPTER_BLOCK-.1];
    for(const id of small){const p=m.combat[id];check(same(id,ats).startsWith([row.hp*p.health,row.dmg*p.power,row.xp*p.health].map(Math.round).join()+","),id+" in block "+(n+1))}
    chapter.push(Object.values(row).map(Math.round).join());
  }
  for(const [key,id] of Object.entries(CHAPTER_RIGS)){
    const p=m.combat[id],row=chapterRow(p.unlock-1),slot=(p.unlock-CHAPTER_START)/500,tier=key[0]==="W"?REGION_GATE:REGION_MINI,[hp,dmg]=WORLD_TUNE[key]??[1,1];
    check(chapterEncounter({cycle:0,slot})===key,id+" unlock distance");
    check(same(id,[p.unlock,p.unlock+3],true).startsWith([row.hp*hp*p.health*tier[0],row.dmg*dmg*p.power*tier[1]].map(Math.round).join()+","),"Chapter boss "+id);
  }
  return {rows,bosses,seam:{last,first},chapter};
}
// REG-00: whole campaigns on today's game, 12 fixed seeds per profile, sampled every 500 m. Measures only.
// Real play: no injected XP, HP, kills or distance, and deaths use the game's own setback.
// END-01: after the finale the six blocks return in order for good, each stronger. Walks one loop and the first block of the next.
function endless() {
  const {check, until} = bot;
  const load1 = save => { localStorage.setItem(KEY, JSON.stringify({stats:{}, ...save})); S = load();
    Object.assign(G, {dist:S.dist, nextBoss:nextBossAt(S.dist), nextSpawn:1e9, enemies:[], shots:[], loot:[], moon:0, moonIn:1e9, dead:0, hs:"home", hx:HX}); stats = calc(); G.hp = stats.maxHp; };
  const slots = chapterLength(), end = CHAPTER_START + 500*(slots-1), loop = 500*slots;
  // Every 2 km adds one gentle step, from the block after the finale on, and nothing else does.
  const up = at => { const a = chapterRow(at-1), b = chapterRow(at); return ["hp","dmg","xp"].map(k => +(b[k]/a[k]).toFixed(6)).join(); };
  check(end === 37000 && CHAPTER_ROAD + CHAPTER_BLOCKS*CHAPTER_BLOCK === end, "Chapter end");
  for (let at = end; at < end+60000; at += 250) check(up(at) === ((at-end)%2000 ? "1,1,1" : Object.values(ENDLESS_STEP).join()), "Step at " + at + " " + up(at));
  // The walk: real road and spawns, with each boss ended by one blow.
  load1({dist:end+20, best:end+20, chapter:{cleared:slots, last:end, finale:2}, own:Object.fromEntries(Object.keys(CHAPTER_GEAR).map(k => [k,1]))});
  const met = [], firsts = {};
  for (let i = 0; i < slots+4; i++) {
    until(() => { G.hp = stats.maxHp; G.enemies = G.enemies.filter(e => e.boss && !e.dead); G.shots.length = 0; return G.enemies[0]; }, 60);
    const boss = G.enemies[0], at = end + 500*(i+1), marks = S.chapter.marks;
    check(boss.chapterAt === at && G.dist < at+20, "Boss at " + G.dist + ", not " + at);
    check(S.chapter.pending === at && load().chapter.pending === at, "Not pending " + at);
    if (i%4 === 3) {
      check(boss.chapterKey === "W" + CHAPTER_WORLDS[i/4%CHAPTER_WORLDS.length|0], "World boss " + boss.chapterKey + " at " + at);
      const first = regionStats(boss.rig, boss.p, boss.p.unlock, "boss"), before = firsts[boss.rig] || first;
      check(boss.maxHp > before[0] && boss.dmg > before[1] && boss.xp > before[2], "No stronger: " + boss.rig);
      firsts[boss.rig] = [boss.maxHp, boss.dmg, boss.xp];
    } else check(!boss.chapterKey.startsWith("W"), "World boss too early");
    boss.hp = -1; killEnemy(boss);
    check(load().chapter.endless === i+1 && S.chapter.cleared === slots && !S.chapter.pending, "Win " + i);
    // A loop adds a mark to every win; an owned family pays its one spare mark.
    const n = 1 + Math.floor(i/slots), pay = boss.chapterKey === "legacy" ? 0 : i%4 === 3 ? 4+n : 1+n;
    check(S.chapter.marks-marks === pay, "Marks " + (S.chapter.marks-marks) + " at " + at);
    until(() => !G.reveal); check(!G.ending, "Ending again"); lootFlush();
    met.push([at, boss.rig, boss.maxHp, boss.dmg, S.chapter.marks]);
  }
  check(met.filter((m,i) => i%4 === 3).map(m => m[1]).join() === [...CHAPTER_WORLDS, 1].map(w => CHAPTER_RIGS["W"+w]).join(), "Order");
  // A hero out of a rank keeps the metre, gear left behind and marks, and goes on at the fight of that block.
  const rank = (dist, more, r) => load1({dist, best:35500+dist, ...more, rank:{n:1, road:35500, slot:3, ...r}});
  rank(13480.5, {chapter:{cleared:slots, marks:44, finale:2}, own:{"armour|titan":1}, graves:[{id:1, dist:13700, gear:["armour|titan"]}]});
  check(!("rank" in S) && S.dist === 48980.5 && S.graves[0].dist === 49200 && G.nextBoss === 49000 && S.chapter.marks === 44, "Rank hero moved");
  check(chapterProgress().cycle === 1 && chapterEncounter(chapterProgress()) === "W9", "Wrong block " + JSON.stringify(chapterProgress()));
  check(chapterRow(G.dist).hp > chapterRow(end-1).hp*ENDLESS_STEP.hp**5.9, "Rank hero's block is weak");
  save(); const text = localStorage.getItem(KEY); S = load(); save(); check(localStorage.getItem(KEY) === text, "Moved twice");
  rank(27499, {chapter:{cleared:slots, last:27000, pending:27500, finale:2}}); check(G.nextBoss === 63000 && S.chapter.pending === 63000 && chapterEncounter(chapterProgress()) === "W1", "Boss of a rank lost");
  rank(13480.5, {chapter:{cleared:20}}); check(chapterProgress().cycle === 0 && chapterProgress().slot === 20, "First meetings skipped");
  for (const bad of [null, 5, {n:-1, road:500}, {n:"2", road:9000}, {n:0, road:0, slot:0}]) { load1({dist:9000, rank:bad}); check(S.dist === 9000 && !("rank" in S), "Bad rank " + JSON.stringify(bad)); }
  // A World boss added later is met before the loop goes on, at the same metre.
  const nine = CHAPTER_RIGS.W9; delete CHAPTER_RIGS.W9;
  load1({dist:40100, chapter:{cleared:20, endless:9}}); check(chapterProgress().cycle === 1 && chapterProgress().slot === 9, "Shorter loop");
  CHAPTER_RIGS.W9 = nine; check(chapterProgress().cycle === 0 && chapterProgress().slot === 20 && G.dist === 40100, "New block skipped");
  localStorage.removeItem(KEY);
  return {met};
}
// REG-00: the proposed region table, for the paper check and REGION_TRIAL=1. The game never reads it. The plan is in docs/plans/region-rework.md.
// Rows are health, damage and XP for a type with multipliers of 1. Pools hold only art that exists, one list per area.
const REGION_TABLE={
  opening:{burrhog:[8,1,6],bandit_raider:[16,2,12],briar_warden:[30,3,20],large:[16,2,15],boss:[320,14,250]},
  mini:[5, 2.2, 25],gate:[20, 12, 40],
  rows:[
    {name:"Bandits",hp:200,dmg:12,xp:40,areas:[["burrhog","bandit_raider","briar_warden"],["bandit_assassin","bandit_assassin","briar_warden","bandit_raider"]],bosses:["iron_boar","gale_chimera","ogre_brute"]},
    {name:"Goblin Warcamp",hp:340,dmg:24,xp:55,areas:[["goblin_scout","goblin_archer"],["goblin_shaman","orc_warrior","orc_warrior"]],bosses:["siege_tortoise","sunbreaker","orc_warchief"]},
    {name:"Thornwood",hp:580,dmg:45,xp:90,areas:[["dire_wolf"],["dire_wolf","thorn_sentinel"],["thorn_sentinel"]],bosses:["amber_stag","mire_king","tempest_hydra"]},
    {name:"Crypt",hp:1000,dmg:68,xp:130,areas:[["ghoul"],["ghoul","skeleton_guard"],["skeleton_guard"]],bosses:["bone_colossus","thunder_revenant","wraith_knight"]},
    {name:"Frozen North",hp:1700,dmg:88,xp:170,areas:[["rime_archer","frost_seer"],["frost_seer","rime_guard"],["rime_guard"]],bosses:["storm_roc","frost_harrow","dusk_wyrm"]},
    {name:"Sunken Coast",hp:2900,dmg:112,xp:215,areas:[["salt_imp"],["salt_imp"],["salt_imp"]],bosses:["reef_tyrant","sky_manta","abyss_leviathan"]},
    {name:"Cinder Wastes",hp:4900,dmg:140,xp:270,areas:[["fire_wisp"],["fire_wisp","ash_reaver"],["ash_reaver"]],bosses:["dune_serpent","cinder_basilisk","ember_drake"]},
    {name:"Underworld",hp:8300,dmg:170,xp:335,areas:[["hollow_strider"],["hollow_strider"],["hollow_strider"]],bosses:["blood_harbinger","rift_manticore","eclipse_devourer"]},
    {name:"Celestial Court",hp:14000,dmg:205,xp:420,areas:[["moon_duelist"],["moon_duelist","sun_knight"],["sun_knight"]],bosses:["prism_scorpion","hollow_gaze","veiled_seraph"]},
  ]};
// Runs in the page before a trial campaign: fixed stats, pools and bosses from the table instead of the game's own.
function regionTrial({rows,opening,mini,gate}){
  const make=makeEnemy,home={},starts=rows.map((_,i)=>rows.slice(0,i).reduce((a,r)=>a+r.areas.length*1000,0));
  const here=()=>Math.max(0,starts.findLastIndex(at=>G.dist>=at));
  rows.forEach((r,i)=>r.areas.flat().forEach(id=>home[id]??=i));
  // Two-area regions: 0.5, 1 and 2 km. Three-area regions: 1, 2 and 3 km. The last spawn of each region is its gate.
  const spots=rows.flatMap((r,i)=>(r.areas.length===2?[500,1000,2000]:[1000,2000,3000]).map((d,j)=>({at:starts[i]+d,rig:r.bosses[j],row:r,gate:j===2})));
  const spot=()=>spots.findLast(s=>G.dist>=s.at);
  const next=()=>spots.find(s=>s.at>G.dist)?.at??CHAPTER_START;
  const past=()=>G.dist>=CHAPTER_ROAD,real={nextBossAt,chapterBoss,spawnGreater,enemyRig}; // past the table the game's own chapter runs
  nextBossAt=at=>at>=CHAPTER_ROAD||S.chapter.cleared?real.nextBossAt(at):next();regionPool=()=>null;chapterBoss=at=>past()?real.chapterBoss(at):null;spawnGreater=()=>past()&&real.spawnGreater();G.nextBoss=next();
  const spawn=spawnEncounter;
  spawnEncounter=dt=>{const n=G.enemies.length;spawn(dt);if(G.enemies.length>n&&G.enemies.at(-1).boss&&!past())G.nextBoss=next()};
  enemyRig=boss=>past()?real.enemyRig(boss):boss?spot().rig:pick(rows[here()].areas[Math.min(rows[here()].areas.length-1,Math.floor((G.dist-starts[here()])/1000))]);
  makeEnemy=(boss,rig=enemyRig(boss),elite=false)=>{
    if(past()&&!(boss&&spot().at===G.nextBoss))return make(boss,rig,elite);
    const moon=G.moon;G.moon=0;const e=make(boss,rig,elite);G.moon=moon; // no Blood Moon stats
    const s=boss&&spot(),low=boss?G.dist<1000&&opening.boss:(opening[rig]||RIG.manifest.enemies.big.includes(rig)&&G.dist<1000&&opening.large),row=boss?s.row:rows[Math.min(here(),home[rig]??here())],el=e.elite;
    const [hp,dmg,xp]=low||[row.hp*e.p.health,row.dmg*e.p.power,row.xp*e.p.health],[bh,bd,bx=bh]=boss&&low?[1,1]:boss?(s.gate?gate:mini):el?[2.2,1.35]:[1,1];
    e.maxHp=e.hp=Math.round(hp*bh*(e.unyielding?1.25:1));e.dmg=Math.max(1,Math.round(dmg*bd));e.xp=Math.round(xp*bx);e.gate=!!s?.gate;e.fodder=!boss&&(!!low&&G.dist>=1000||home[rig]<here());
    if(e.arch==="armour")e.armor=Math.round(e.maxHp/(ARMOUR_K*bh));
    if(e.shielded)e.armor=(e.arch==="armour"?e.armor:0)+Math.round(e.maxHp/(ARMOUR_K*2.2));
    if(e.plate)e.plate=e.plateMax=Math.round(e.maxHp*PLATE_HP);
    return e;
  };
}
// walk:start
async function regionRun({odds,build,react=null,first=[],taps=5,flurry,end,stuck,minutes,resumed=false,luck=0,scale=null,focus=null,stopAtWin=false}){
  const {check}=bot,BAND=500;
  render=()=>{}; // contactClock proves outcomes do not depend on drawing
  check(resumed||!S.dist&&!spent()&&S.lvl===1,"Expected a fresh campaign");
  if(scale){const make=makeEnemy;makeEnemy=(...args)=>{const e=make(...args);if(e.boss){e.hp*=scale[0];e.maxHp*=scale[0];e.dmg*=scale[1]}return e}}
  // Own random stream, so the bot's choices never shift the game's rolls. One choice per attack.
  // A saved hero starts it at its own place: from 17 only 1 of the first 25 rolls is a miss, so every first fight was a lucky one (BUG-29).
  let policy=17+(resumed?luck*104729:0);const picks=new Map();
  const willDodge=key=>{
    if(!picks.has(key)){policy=(Math.imul(policy,1664525)+1013904223)>>>0;picks.set(key,policy/2**32<odds)}
    return picks.get(key);
  };
  // Blows are dodged within 120 ms of contact, arrows, spells and ground waves as they arrive.
  const due=()=>G.enemies.some(f=>{
    const left=f.dead||!f.atk?0:f.hits[f.hit]-f.atk,launches=!f.ritual&&!f.signature&&(ranged(f)||f.move==="slam");
    return left>0&&left<=.12&&!launches&&willDodge(f.seed+"|"+f.attack);
  })||G.shots.some(q=>(q.x-G.hx)/(q.style==="arrow"?290:190)<=.15&&willDodge(q.foe?.seed+"|"+q.attack+"|shot"));
  // A person sees the bar flash, reacts after a while and so sometimes taps too late, or misses the flash altogether.
  const noticed=new Set(),queue=[];
  const reactions=()=>{
    for(const f of G.enemies){
      const left=f.dead?null:blowDue(f),key=f.seed+"|"+f.attack+"|"+f.hit;
      if(left===null||left>DODGE_CUE||noticed.has(key))continue;
      noticed.add(key);
      if(willDodge(key)){willDodge(key+"|delay");queue.push(G.t+react[0]+(react[1]-react[0])*(policy/2**32))}
    }
    const ready=queue.some(t=>t<=G.t);
    if(ready)queue.splice(0,queue.length,...queue.filter(t=>t>G.t));
    return ready;
  };
  // Whichever open stat has the fewest points, or is the least full once the caps are gone. By share of the cap before that, Titan
  // and Reaper waited at 9 of 10 for the 20-point stats, and Bastion and Titan Slayer behind them stayed shut to level 460 (BUG-45).
  // Special moves come last: this bot does not cast them, but the caps only go once they are full.
  const open=()=>STATS.filter(s=>unlocked(s)&&S.stats[s.id]<capOf(s)).sort((a,b)=>S.uncapped?S.stats[a.id]/a.cap-S.stats[b.id]/b.cap:(a.kind==="move")-(b.kind==="move")||S.stats[a.id]-S.stats[b.id])[0]?.id;
  const spend=()=>{
    while(focus&&S.uncapped&&free()&&step([...focus].sort((a,b)=>S.stats[a]-S.stats[b])[0],1));
    while(build==="spread"&&free()){ // the cheapest basic stat each time: no plan, no advanced stats
      const id=["str","vit","luck","speed"].filter(k=>S.stats[k]<STAT[k].cap).sort((a,b)=>S.stats[a]-S.stats[b])[0]
        ??open(); // all four full at about level 80
      if(!id||!step(id,1))break;
    }
    while(free()){
      const id=first.find(([id,n])=>S.stats[id]<n)?.[0]??(S.stats.str<STAT.str.cap||S.stats.vit<STAT.vit.cap?(S.stats.str<=S.stats.vit?"str":"vit")
        :["luck","crit","guard","fury","bulwark","brutality","execute","sunder","finisher","leech","secondwind","ironwill","titan","executioner","precision","reaper","deadeye","colossus","bastion","overlord"]
          .find(id=>S.stats[id]<STAT[id].cap&&Object.entries(STAT[id].req||{}).every(([k,n])=>S.stats[k]>=n))??open()); // the list is full at about level 250
      if(!id||!step(id,1))break;
    }
    // Idle points twice made the late game look harder than it is (BUG-42).
    check(!free()||!open(),free()+" points unspent at level "+S.lvl+" while "+open()+" is open");
  };
  const rarity=(slot,id)=>gearStats(slot,id)?.r??-1;
  // "Gear recovered! Put it back on in GEAR": without this a hero walks on with another piece of the same rarity.
  let back=[];const recover=recoverGraves;
  recoverGraves=()=>{const found=S.graves.filter(g=>g.dist<=G.dist).flatMap(g=>g.gear);recover();back.push(...found)};
  const wear=async()=>{
    const returned=back;back=[];
    for(const slot of LOOK_OPT){
      const own=returned.filter(k=>k.startsWith(slot+"|")).map(k=>k.split("|")[1]).findLast(id=>!buried(slot,id)&&rarity(slot,id)>=rarity(slot,S.look[slot]));
      const best=Object.keys(S.own).map(k=>k.split("|")).filter(([s,id])=>s===slot&&!buried(s,id)&&rarity(s,id)>rarity(slot,own??S.look[slot]))
        .sort((a,b)=>rarity(slot,b[1])-rarity(slot,a[1]))[0]?.[1]??own;
      if(!best||best===S.look[slot])continue;
      await rigLoad(best);
      $('#look button[data-slot="'+slot+'"][data-id="'+best+'"]').click();
      check(S.look[slot]===best,"Equip "+best);
    }
  };
  const bands=[],marks=[],bosses=[],falls=[],band=()=>bands[Math.floor(G.dist/BAND)]??={sec:0,kills:0,xp:0,deaths:0,ttk:0,n:0,foeHp:0,foeDmg:0,foeXp:0,dmgShare:0,hits:0,lost:0,aim:0};
  const mark=()=>marks.push({at:marks.length*BAND,lvl:S.lvl,dmg:+stats.dmg.toFixed(1),hp:Math.round(stats.maxHp),min:+(G.t/60).toFixed(2),gear:LOOK_OPT.filter(s=>S.look[s]&&!gearFree(s,S.look[s])).length,look:LOOK_OPT.map(s=>S.look[s])});
  // "Common" is one ordinary foe: no boss, elite, swarm copy, or large or greater foe.
  const big=new Set(RIG.manifest.enemies.big),common=e=>!e.boss&&!e.elite&&!e.p.greater&&!big.has(e.rig)&&!G.swarm;
  const kill=killEnemy,fall=die,contact=hitHero,gain=addXp,award=awardGear,gear=[];
  awardGear=(slot,id)=>{if(locked(slot,id))gear.push({at:Math.floor(G.dist),slot,id,gate:gate(slot,id),r:gearStats(slot,id).r,boss:Object.hasOwn(RARES,id)});award(slot,id)};
  let killer=null,meter=null;
  addXp=n=>{band().xp+=n;gain(n)};
  hitHero=(amount,src)=>{const hp=G.hp;killer=src?.rig??meter?.rig??null;contact(amount,src);if(G.hp<hp){band().hits++;band().lost+=(hp-G.hp)/stats.maxHp}};
  killEnemy=e=>{
    const b=band();kill(e);if(!e.dead)return;b.kills++;
    if(e.plain){b.n++;b.aim+=e.aim||0;b.ttk+=(e.aim||0)/e.p.health;b.foeHp+=e.maxHp/e.p.health;b.foeDmg+=e.dmg/e.p.power;b.foeXp+=e.xp/e.p.health;b.dmgShare+=e.dmg/e.p.power/stats.maxHp}
  };
  die=()=>{band().deaths++;falls.push({at:Math.floor(G.dist),killer,boss:G.enemies.find(e=>e.boss)?.rig,foes:G.enemies.filter(e=>!e.dead).map(e=>e.rig+(e.elite?"*":"")),lvl:S.lvl});fall()};
  const seen=new Set();let best=0,reset=0,since=0,deaths=0,fight=null;
  mark();
  let frame=0;
  // A boss met just short of the goal is still fought out, or its result would be missing.
  for(;frame<30*60*minutes&&(G.dist<end||fight&&fight.won===undefined)&&since<stuck&&!(stopAtWin&&fight?.won);frame++){
    if(build&&frame%15===0&&!G.dead){if(free())spend();await wear()}
    for(const e of G.enemies)if(!seen.has(e)){
      seen.add(e);
      const at=REGIONS.findIndex(r=>G.dist<r.end),home=REGIONS.findIndex(r=>r.foes.includes(e.rig));
      e.fodder??=at>=0&&G.dist>=OPENING.end&&(!!OPENING.foes[e.rig]||home>=0&&home<at);
      e.plain=common(e)&&!e.fodder;
      if(e.boss){fight={foe:e,at:Math.floor(G.dist/BAND)*BAND,rig:e.rig,lvl:S.lvl,start:G.t,hp:e.maxHp,dmg:e.dmg,gate:e.gate??regionBoss(G.dist,e.p)===REGION_GATE};bosses.push(fight)}
    }
    const e=meter=heroTarget(),near=e&&e.x-HX<=heroReach(e);
    if(!G.dead){
      band().sec+=1/30;
      if(near)e.aim=(e.aim||0)+1/30;
      if(react?reactions():due())dodgeTap();
      if(near&&frame%Math.round(30/taps)===0&&G.hs!=="dodge")attackTap();
      if(near&&flurry)useMove("flurry"); // the other moves land on real timers, which this loop outruns
    }
    bot.step();
    if(falls.length>deaths){deaths=falls.length;since++;if(fight&&fight.won===undefined){fight.won=0;fight.left=fight.foe.hp/fight.foe.maxHp;fight.sec=+(G.t-fight.start).toFixed(1)}fight=null}
    if(fight&&fight.won===undefined&&!G.enemies.some(e=>e.boss&&!e.dead)){fight.won=1;fight.sec=+(G.t-fight.start).toFixed(1)}
    if(G.dist>best)best=G.dist;
    if(best>reset+50){reset=best;since=0} // only real progress ends a losing streak
    while(G.dist>=marks.length*BAND)mark();
  }
  for(const f of bosses){delete f.start;delete f.foe}
  save();
  return {saved:localStorage.getItem(KEY),best:Math.floor(best),min:+(G.t/60).toFixed(1),lvl:S.lvl,stop:G.dist>=end?"end":since>=stuck?"stuck":stopAtWin&&fight?.won?"won":"time",marks,bands,bosses,falls,gear};
}
// Every profile spends points and wears gear except bare. DODGE odds are per attack.
const REGION_PROFILES={mash:{odds:0,build:true},half:{odds:.5,build:true},perfect:{odds:1,build:true},bare:{odds:.5,build:false},person:{odds:.75,build:"spread",react:[.2,.4],taps:4},
  // The same person who puts every point past the caps into the strongest few stats (END-02).
  focus:{odds:.75,build:"spread",react:[.2,.4],taps:4,focus:["str","vit","apex","overlord","bastion"]},
  // Styles for REG-09, on top of the usual even split of Strength and Vitality. `first` is what they buy before it.
  quarter:{odds:.25,build:true},slow:{odds:.5,build:true,taps:2},flurry:{odds:.5,build:true,flurry:true,first:[["str",2],["vit",2],["flurry",5]]},
  power:{odds:.5,build:true,first:[["str",20],["luck",4],["crit",10],["fury",10]]},tank:{odds:.5,build:true,first:[["vit",20],["str",4],["guard",10],["luck",4],["leech",10]]}};
// walk:end
// Plays the fights tools/gates.mjs asks for, all in one queue: {roots:[game folders],heroes:[files],jobs:[{root,file,name,seed,luck,end,stuck}]}.
async function gateJobs(page,base){
  const {roots,heroes,jobs}=JSON.parse(readFileSync(process.env.REGION_JOBS)),saves=heroes.map(f=>JSON.parse(readFileSync(f))),total=jobs.length,runs=[];
  const servers=await Promise.all(roots.map(serve));
  try {
    await regionPages(page,jobs,async(job,open)=>{
      const tab=await open(address(servers[job.root]),job.luck,saves[job.file][job.name+"|"+job.seed]);
      const {bosses,stop,lvl}=await tab.evaluate(regionRun,{...REGION_PROFILES[job.name],end:job.end,stuck:job.stuck,minutes:360,resumed:true,luck:job.luck,stopAtWin:true});
      return ()=>{
        runs.push({...job,stop,lvl,bosses});
        writeFileSync(process.env.REGION_RAW,JSON.stringify(runs));
        console.error(`${runs.length} of ${total}: side ${job.root}, ${job.end} m, ${job.name} seed ${job.seed}, ${stop} after ${bosses.length}`);
      };
    });
  } finally { servers.forEach(s=>s.close()) }
  return {runs:runs.length};
}
// Takes jobs off one queue on every core. `play` opens its page with `open` and returns what to do once the page proved free of errors.
async function regionPages(page,jobs,play){
  await Promise.all(Array.from({length:availableParallelism()},async()=>{
    // One context per worker, as loading the game afresh takes longer than from the browser's cache. Each page
    // has its own sessionStorage, so `install` wipes what the last run saved. Two workers must not share: they would wipe each other.
    const context=await page.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true});
    for(let job;job=jobs.shift();){
      const tab=await context.newPage(),errors=[];tab.on("pageerror",e=>errors.push(e.message));tab.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
      // walk:start
      const open=async(base,luck,save)=>{
        await tab.addInitScript(install,{seed:luck*7919+17,save,blank:true});
        await tab.goto(base,{waitUntil:"domcontentloaded",timeout:60000});
        await tab.waitForFunction(()=>window.__G&&RIG.ready,null,{timeout:90000,polling:100});
        // Drawing would fetch the worn gear, but these runs do not draw, and a weapon without its art loses most of its reach.
        if(save)await tab.evaluate(()=>Promise.all(Object.values(S.look).filter(Boolean).map(rigLoad)));
        return tab;
      };
      // walk:end
      let done;
      // A broken page only shows as a timeout here, so every failure carries what the page itself said.
      try { done=await play(job,open) } catch(e) { errors.push(e.message) }
      if(errors.length)throw Error(job.name+" seed "+job.seed+": "+errors.join(" | "));
      done();
      await tab.close();
    }
    await context.close();
  }));
}
async function regions(page,base){
  if(process.env.REGION_JOBS)return gateJobs(page,base);
  const limits={end:Number(process.env.REGION_END??14500),stuck:12,minutes:360},seeds=Array.from({length:Number(process.env.REGION_SEEDS??12)},(_,i)=>i+1);
  const names=(process.env.REGION_PROFILES??"mash,half,perfect,bare").split(",");
  // Balance shortcuts: REGION_SAVE keeps each hero that reached REGION_END, REGION_LOAD starts from those heroes and
  // REGION_SWEEP tries several boss strengths (health x damage) on them in one go.
  const {REGION_SAVE,REGION_LOAD,REGION_SWEEP}=process.env,saves={},loaded=REGION_LOAD&&JSON.parse(readFileSync(REGION_LOAD));
  if(REGION_SWEEP&&!loaded)throw Error("REGION_SWEEP needs REGION_LOAD");
  const scales=REGION_SWEEP?REGION_SWEEP.split(",").map(s=>({sweep:s,scale:s.split("x").map(Number)})):[{}];
  if(scales.some(s=>s.scale&&!(s.scale.length===2&&s.scale.every(n=>n>0))))throw Error("REGION_SWEEP wants health x damage pairs, like 1x1,1.2x1");
  // Loaded heroes go by whichever seeds arrived, so stuck ones leave gaps. REGION_SEEDS then caps how many are used.
  const heroes=name=>{
    if(!loaded)return seeds;
    const saved=Object.keys(loaded).filter(k=>k.startsWith(name+"|")).map(k=>+k.split("|")[1]).sort((a,b)=>a-b),want=Number(process.env.REGION_SEEDS??saved.length);
    if(!saved.length||saved.length<want)throw Error("Only "+saved.length+" saved "+name+" heroes, wanted "+want);
    return saved.slice(0,want);
  };
  // REGION_REPEATS fights each saved hero's boss that many times with other luck: one fight says little.
  const repeats=loaded?Number(process.env.REGION_REPEATS??1):1;
  // REGION_SEED_FROM starts the seeds higher, for heroes.mjs to try new ones.
  const first=Number(process.env.REGION_SEED_FROM??1),jobs=scales.flatMap(s=>names.flatMap(name=>heroes(name).map(seed=>({name,seed:loaded?seed:seed+first-1,...s})))).flatMap(j=>Array.from({length:repeats},(_,again)=>({...j,luck:j.seed+1000*again}))),runs=[];
  if(REGION_SAVE)writeFileSync(REGION_SAVE,"{}");
  await regionPages(page,jobs,async(job,open)=>{
    const tab=await open(base,job.luck,loaded?.[job.name+"|"+job.seed]);
    if(process.env.REGION_TRIAL)await tab.evaluate(regionTrial,REGION_TABLE);
    const {saved,...run}=await tab.evaluate(regionRun,{...REGION_PROFILES[job.name],...limits,resumed:!!loaded,luck:job.luck,scale:job.scale});
    return ()=>{
      if(REGION_SAVE&&run.stop==="end"){saves[job.name+"|"+job.seed]=saved;writeFileSync(REGION_SAVE,JSON.stringify(saves))}
      delete job.scale;
      runs.push({...job,...run});
      console.error(`${job.name} seed ${job.seed}${job.sweep?" at "+job.sweep:""}: ${run.stop} at ${run.best} m, level ${run.lvl}, ${run.falls.length} deaths, ${run.min} min`);
      if(process.env.REGION_RAW)writeFileSync(process.env.REGION_RAW,JSON.stringify(runs));
    };
  });
  const mid=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:null},round=x=>x===null?null:+x.toPrecision(3);
  // A resumed run is only about the bosses it met.
  if(loaded)return Object.fromEntries(scales.flatMap(({sweep="1x1"})=>names.map(name=>{
    const all=runs.filter(r=>r.name===name&&(r.sweep??"1x1")===sweep),ats=[...new Set(all.flatMap(r=>r.bosses.map(f=>f.at)))];
    return [name+" "+sweep,Object.fromEntries(ats.map(at=>{
      const met=all.map(r=>r.bosses.filter(f=>f.at===at)).filter(f=>f.length),won=met.filter(f=>f.some(x=>x.won));
      return [at,{runs:met.length,firstTry:met.filter(f=>f[0].won).length,beaten:won.length,tries:mid(won.map(f=>f.findIndex(x=>x.won)+1)),
        // Per hero, because a median hides the stuck ones; a minus is that many tries without a win.
        each:met.map(f=>f.findIndex(x=>x.won)+1||-f.length).join()}];
    }))];
  })));
  return Object.fromEntries(names.map(name=>{
    const all=runs.filter(r=>r.name===name),far=Math.max(...all.map(r=>r.marks.length));
    const rows=Array.from({length:far},(_,i)=>{
      const here=all.filter(r=>r.marks[i]),b=here.map(r=>r.bands[i]).filter(Boolean),sum=k=>b.reduce((a,x)=>a+x[k],0);
      const boss=all.map(r=>r.bosses.filter(f=>f.at===i*500)).filter(f=>f.length);
      return {m:i*500,runs:here.length,lvl:mid(here.map(r=>r.marks[i].lvl)),dmg:mid(here.map(r=>r.marks[i].dmg)),hp:mid(here.map(r=>r.marks[i].hp)),min:round(mid(here.map(r=>r.marks[i].min))),
        // Totals below cover the 500 m after the mark, replays included.
        killsPerKm:round(sum("kills")/Math.max(1,b.length)*2),xpPerRun:round(sum("xp")/Math.max(1,b.length)),deaths:round(sum("deaths")/Math.max(1,b.length)),ttk:round(sum("ttk")/sum("n")),kill:round(sum("aim")/sum("n")),
        foeHp:round(sum("foeHp")/sum("n")),foeDmg:round(sum("foeDmg")/sum("n")),foeXp:round(sum("foeXp")/sum("n")),hitShare:round(sum("dmgShare")/sum("n")),
        boss:boss.length?{runs:boss.length,gate:boss[0][0].gate||undefined,firstTry:boss.filter(f=>f[0].won).length,beaten:boss.filter(f=>f.some(x=>x.won)).length,left:round(mid(boss.flatMap(f=>f.filter(x=>x.won===0).map(x=>x.left)))),tries:mid(boss.filter(f=>f.some(x=>x.won)).map(f=>f.findIndex(x=>x.won)+1)),sec:round(mid(boss.flatMap(f=>f.filter(x=>x.won).map(x=>x.sec))))}:undefined};
    });
    return [name,{best:all.map(r=>r.best).sort((a,b)=>a-b),deaths:mid(all.map(r=>r.falls.length)),level:mid(all.map(r=>r.lvl)),stops:all.map(r=>r.stop).join(" "),rows}];
  }));
}
// One per line, so parallel tickets merge cleanly.
const cases = {
  endless,
  worldBlows,
  attackSpeed,
  lightAttacks,
  perkTrial,
  gearAudit,
  giantSwords,
  closeLayers,
  nestedJoints,
  fifthBlock,
  finaleBlock,
  dawnShield,
  deepCurrent,
  worldFive,
  worldNine,
  moonEclipse,
  sphinxFeint,
  abyssFoes,
  abyssWeapons,
  abyssSets,
  fourthBlock,
  royalGuard,
  worldFour,
  idolTide,
  ironPistons,
  stoneGrip,
  titanVents,
  golemArcs,
  kingWeapons,
  kingSets,
  thirdBlock,
  threadCutter,
  rootChoir,
  worldThree,
  trollRecovery,
  spiderWeb,
  mountainFoes,
  mountainSets,
  summitWeapons,
  secondBlock,
  worldTwo,
  reedFoes,
  iceMantle,
  serpentWake,
  serpentSets,
  serpentWeapons,
  firstBlock,
  worldOne,
  giantPalm,
  quarryBlow,
  behemoth,
  musicFixes,
  musicRender,
  musicInstruments,
  musicPlay,
  musicWalk,
  musicBars,
  musicLogic,
  mute,
  foreshadow,
  greater,
  titanSets,
  quarryWeapons,
  discovery,
  purchases,
  chapterRewards,
  forms,
  rarities,
  armourMotion,
  colossal,
  contacts,
  flyingHits,
  schedule,
  chapterSave,
  boundaries,
  areas,
  opening,
  sizing,
  stamina,
  darkness,
  statTree,
  levelup,
  death,
  regen,
  gear,
  saves,
  oldSaves,
  uncapped,
  saveJourney,
  dodgeWindow,
  dodgeCue,
  contactClock,
  regionStats:regionStatsCheck,
  roadPay,
  regionEffects,
  regionBosses,
  regionFoes,
  vampiric,
  smoke,
  moveOrder,
  graveSave,
  graveRecovery,
  flurry,
  staminaHud,
  graveMarker,
  signatures,
};
for (const name of Object.keys(bosses)) cases[name] = boss;
const selected = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(cases);
// Opt-in longitudinal scenarios take longer than isolated checks.
for(const name of ["runBasic","runDodge","runDodgeAll","runDodgeHalf","runStats","runGear","runBoth"])cases[name]=freshRun;
cases.regions=regions;
for (const name of selected) if (!Object.hasOwn(cases,name)) throw Error("Available scenarios: " + Object.keys(cases));
if (!Number.isSafeInteger(seed)) throw Error("SEED must be an integer");
// Audio clips are large and must never be committed, so refuse any folder inside a git checkout (symlinks resolved).
function clipFolder(path) {
  if (!path) return;
  let real = resolve(path);
  const missing = [];
  while (!existsSync(real)) { missing.unshift(real.slice(dirname(real).length)); real = dirname(real); }
  real = realpathSync(real) + missing.join("");
  for (let at = real; ; at = dirname(at)) {
    if (existsSync(resolve(at, ".git"))) throw Error("MUSIC_CLIPS must be outside the repo: " + real);
    if (at === dirname(at)) break;
  }
  mkdirSync(real, {recursive:true});
  return real;
}
const clips = clipFolder(process.env.MUSIC_CLIPS);
const executablePath = process.env.CHROMIUM || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
const browser = await chromium.launch({executablePath, args:["--disable-accelerated-2d-canvas","--disable-audio-output"]});
const types = {".html":"text/html; charset=utf-8", ".css":"text/css", ".js":"text/javascript", ".png":"image/png", ".json":"application/json"};
const publicFiles = [
  /^(?:index\.html|apple-touch-icon\.png|styles\/game\.css|src\/game\/[\w-]+\.js)$/,
  /^world\/(?:index\.html|world\.js|rig\/manifest\.js)$/,
  /^rig\/(?:index\.html|detail\.js|rig\/(?:manifest|master)\.json)$/,
  /^rig\/(?:characters|equipment)\/[\w-]+\/(?:rig\.json|armed\.png|(?:parts|close)\/[\w-]+\.png)$/
];
const serve = root => new Promise(done=>{ const server = createServer((req,res)=>{
  let path = new URL(req.url, "http://localhost").pathname;
  if (path === "/favicon.ico") return res.writeHead(204).end();
  if (!path.startsWith("/onward/")) return res.writeHead(404).end();
  path = path.slice("/onward/".length);
  if (!path || path.endsWith("/")) path += "index.html";
  if (!publicFiles.some(pattern=>pattern.test(path))) return res.writeHead(404).end();
  const file = resolve(root,path);
  if (!existsSync(file) || realpathSync(file) !== file) return res.writeHead(404).end();
  readFile(file,(error,data)=>{
    if (error) return res.writeHead(404).end();
    res.writeHead(200, {"Content-Type":types[extname(path)], "Cache-Control":"max-age=600"}).end(data);
  });
}); server.listen(0,"127.0.0.1",()=>done(server)); });
const address = server => `http://127.0.0.1:${server.address().port}/onward/`;
// REGION_GAME plays another checkout's game, for tools/heroes.mjs.
const server = await serve(process.env.REGION_GAME ?? root);
try {
  const base = address(server);
  const context = await browser.newContext({viewport:{width:390,height:844}, hasTouch:true});
  for (const name of selected) {
    const errors = [];
    const page = await context.newPage();
    page.on("pageerror", e=>errors.push(e.message));
    page.on("console", msg=>{
      if (msg.type()==="error" || msg.text().includes("using the game code embedded")) errors.push(msg.text());
    });
    let metrics;
    try {
      await page.addInitScript(install, {seed});
      if (name.startsWith("music") && clips) await page.exposeFunction("saveClip", (file, data) => writeFileSync(resolve(clips, file), data, "base64"));
      await page.goto(base, {waitUntil:"domcontentloaded", timeout:60000});
      await page.waitForFunction(()=>window.__G && RIG.ready, null, {timeout:90000, polling:100});
      const failed = await page.evaluate(()=>Object.keys(RIG.failed));
      if (failed.length) throw Error("Rig load failed: " + failed);
      // Draw all contact frames. Travel and timer-driven rituals can sample at
      // 5 fps while simulation still runs at 30 fps. The sky check reads pixels.
      if (cases[name] !== freshRun && !process.env.FULL_RENDER && name !== "darkness" && name !== "smoke") await page.evaluate(()=>{
        const draw = render;
        let count = 0;
        render = ()=>{
          if (G.hs === "combo" || G.enemies.some(e=>e.atk && !e.ritual) || count++ % 6 === 0) draw();
        };
        bot.draw = draw;
      });
      if (["smoke","oldSaves","uncapped","saveJourney","graveRecovery","regions","regionBosses"].includes(name)) metrics = await cases[name](page,base);
      else {
        metrics = await page.evaluate(cases[name], {name,fast:!output&&!process.env.FULL_RENDER,...bosses[name]});
        if (output) await page.evaluate(()=>bot.draw?.());
      }
    } catch(e) {
      errors.push(e.message);
    }
    if (output) await page.screenshot({path:resolve(output,name+".png")});
    await page.close();
    if (errors.length) process.exitCode = 1;
    console.log(JSON.stringify({name, seed, ok:!errors.length, metrics, errors}));
  }
} finally {
  server.close();
  await browser.close();
}

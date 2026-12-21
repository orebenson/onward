// Run with Node 22+, Playwright and Chromium. See tests/README.md.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, existsSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, extname } from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = fileURLToPath(new URL("../", import.meta.url));
const seed = Number(process.env.SEED ?? 17);
const output = process.env.SHOTS;

// Runs before game scripts in an isolated browser context. Keep the real frame
// function and renderer so that hit detection still uses the drawn weapon tip.
function install(seed) {
  if (!["/onward/", "/onward/index.html"].includes(location.pathname)) return;
  if (!sessionStorage.botStarted) { localStorage.clear(); sessionStorage.botStarted = "1"; }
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
  // The game stores a count for every stat; an empty object would make a bought point NaN.
  const zero = () => Object.fromEntries(STATS.map(s=>[s.id,0]));
  window.bot = {check, step, until, tap, zero};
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
    G.dist = Math.max(SWARM_FROM, RIG.manifest.combat[id].unlock);
    for (const mode of ["normal","elite","swarm"]) {
      const foe = makeEnemy(lvlHere(), false, id, mode === "elite");
      if (mode === "swarm") swarmify(foe);
      check(foe.size === 1 && foeScale(foe) === RIG_K, id + " " + mode + " scale " + foe.size);
    }
  }
  G.dist = 1750;
  G.nextSpawn = G.nextBoss = Infinity;
  bot.until(()=>G.hs === "home");
  const strider = makeEnemy(lvlHere(), false, "hollow_strider");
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

function darkness() {
  const {check, step, until} = bot;
  G.nextSpawn = G.nextBoss = Infinity;
  until(()=>G.hs === "home");
  const lap = worldRig.length * worldRig.biomes.length;
  const depths = [0,1,2,3].map(i=>worldRig.length/2 + i*lap);
  const levels = depths.map(m => World.dread(m));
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
  return {levels, sky};
}

function escort() {
  const {check, until} = bot;
  G.dist = 899;
  G.nextSpawn = 917;
  G.nextBoss = 1000;
  until(()=>G.enemies.length >= 2);
  const guard = G.enemies.find(e=>e.rig === "rime_guard");
  const archer = G.enemies.find(e=>e.rig === "rime_archer");
  check(guard && archer, "Missing escort " + G.enemies.map(e=>e.rig));
  const distance = Math.floor(G.dist);
  check(distance === 900 && !guard.boss && !archer.boss, "Wrong escort milestone");
  check(!ranged(guard) && ranged(archer), "Missing melee and ranged pairing");
  until(()=>guard.atk > 0);
  check(archer.x > guard.x && G.dist < G.nextBoss, "Wrong escort formation");
  return {distance, front:guard.rig, rear:archer.rig};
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
  const foe = makeEnemy(1,false,"burrhog");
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
    check(G.inv===.3 && G.dodgeT===.4,"Dodge profile");
  }
  Object.assign(G,{dist:13499,nextBoss:13500});
  spawnEncounter(0);
  check(!G.enemies.length,"Early boss");
  for (const [distance,id] of [[13500,"eclipse_devourer"],[14000,"ogre_brute"]]) {
    G.dist = distance;
    spawnEncounter(0);
    spawnEncounter(0);
    check(G.enemies.length===1 && G.enemies[0].rig===id && G.nextBoss===distance+500,"Boss at "+distance);
    G.enemies.length=0;
  }
  return {travel,reach,nextBoss:G.nextBoss};
}

function death() {
  const {check, zero} = bot;
  G.nextSpawn = 400;
  G.dist = 650; G.dead = 0;
  S.stats = zero(); S.lvl = 1; renderStats();
  die();
  check(G.dead > 0 && G.dist === 600 && G.nextBoss === 1000, "Death penalty wrong " + G.dist + "/" + G.nextBoss);
  check(G.enemies.length === 0 && free() === 0, "Unspent points were not auto-spent " + free() + JSON.stringify(S.stats));
  check(S.stats.str + S.stats.vit + S.stats.luck === 3, "Auto-spend missed Str/Vit/Luck");
  G.dist = 20; G.dead = 0;
  die();
  check(G.dist === 0, "Distance went below zero");
  return {fails:G.fails};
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
  const e=makeEnemy(20,false,"burrhog");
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
    const e=makeEnemy(12,true,"ogre_brute");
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

async function contacts() {
  const {check}=bot;
  await rigLoad("thorn_lance");
  const e=makeEnemy(30,true,"ogre_brute");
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
  const {check} = bot;
  const sequence=[];
  for(let cycle=0;cycle<2;cycle++){
    const keys=Array.from({length:33},(_,slot)=>chapterEncounter({cycle,slot}));
    check(keys.filter(k=>k.startsWith("W")).join()==="W1,W2,W3,W4,W5,W6,W7,W8,W9","World order");
    check(keys.filter(k=>k==="legacy").length===8,"Legacy count");
    sequence.push(...keys);
  }
  sequence.filter(k=>k.startsWith("L")).forEach((k,i)=>check(k==="L"+(i%10+1),"Lesser wrap"));
  Object.assign(G,{dist:14500,nextBoss:14500,moonIn:0});
  check(!chapterBoss(14500)&&enemyRig(true)==="dusk_wyrm","Unreleased slot changed rotation");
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
  G.moon=1; spawnEncounter(0);
  check(!G.enemies.length,"Moon overlapped");
  G.moon=0; G.shots.push({}); spawnEncounter(0);
  check(!G.enemies.length,"Shot overlapped");
  G.shots.length=0;
  spawnEncounter(0); spawnEncounter(0);
  check(G.enemies.length===1&&G.enemies[0].rig==="test_L1","First slot");
  S=load();
  check(nextBossAt(S.dist)===14500,"Reload skipped boss");
  die();
  check(G.nextBoss===14500,"Death skipped boss");
  G.dist=14500; G.dead=0;
  spawnEncounter(0);
  const boss=G.enemies[0];
  killEnemy(boss); killEnemy(boss);
  check(load().chapter.cleared===1 && S.beast[boss.rig]===1,"Duplicate win or unsaved slot");
  check(nextBossAt(14490)===15000,"Reused a completed crossing");
  G.enemies.length=0;
  G.dist=16100;
  spawnEncounter(0);
  check(G.enemies.length===1 && G.enemies[0].rig==="dusk_wyrm" && G.nextBoss===16500,"Legacy cursor or backlog");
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
  check(!beginChapterSlot(14000) && !beginChapterSlot(31500),"Invalid crossing accepted");
  G.dist=31500;
  check(beginChapterSlot(31500) && !beginChapterSlot(31500),"Duplicate crossing");
  S=load();
  check(S.chapter.pending===31500 && chapterProgress().slot===0,"Pending lost on reload");
  die();
  check(G.nextBoss===31500 && S.chapter.pending===31500,"Death skipped slot");
  G.dead=0;
  G.dist=31500;
  check(!finishChapterSlot(32000) && finishChapterSlot(31500) && !finishChapterSlot(31500),"Victory credit");
  save(); S=load();
  check(!S.chapter.pending && chapterProgress().slot===1,"Victory lost");
  S.chapter.cleared=32;
  G.dist=47500;
  check(beginChapterSlot(47500) && finishChapterSlot(47500),"Finale");
  save(); S=load();
  check(chapterProgress().cycle===1 && chapterProgress().slot===0,"Cycle rollover");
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

async function boss({name, distance, rig, expectedHeight}) {
  const {check, step, until, tap} = bot;
  Object.assign(S.stats, {str:10, vit:12, guard:6, bulwark:4, shockwave:1});
  S.lvl = 31;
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
  until(()=>e.breakable);
  const hp = e.hp;
  tap("[data-mv=shockwave]");
  await new Promise(done=>setTimeout(done,0)); // Shockwave schedules damage after input.
  check(e.staggers === 1 && G.cd.shockwave > 0 && e.hp < hp, "Special failed");
  const specialDamage = hp-e.hp;
  // Skip the attrition between phases. Let beginAttack decide whether to enrage.
  e.hp = Math.min(e.hp, Math.floor(e.maxHp/2));
  const beforeCombo = e.hp;
  until(()=>e.atk > 0);
  check(e.phase === 2 && e.hits.length === dodges+1, "Missing extra phase-two beat");
  const enragedDodges = evadeCast();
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

// Drive the same relative URLs used by a GitHub Pages project deployment.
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
      ids.map(id=>[id, makeEnemy(1,pool==="big",id).size]))));
  await page.goto(base+"rig/");
  await page.waitForSelector("#look .card[data-id=iona]", {state:"attached"});
  await page.evaluate(expected=>{
    for (const [id,scale] of Object.entries(expected)) {
      foe.value=id;
      battleReset();
      if (B.id !== id || Math.abs(B.sc-scale)>1e-6 || !Number.isFinite(B.sc))
        throw Error(id+" preview scale "+B.sc+" vs campaign "+scale);
    }
  },scales);
  await page.goto(base+"world/");
  await page.waitForFunction(()=>document.querySelector("#biome")?.options.length && document.querySelector("#location").textContent);
  return {gear:gear.map(([,id])=>id), reload:true, practice:true, previewSizes:Object.keys(scales).length, studios:["rig","world"]};
}

const bosses = {
  dragon: {distance:1000, rig:"dusk_wyrm", expectedHeight:5},
  knight: {distance:1500, rig:"wraith_knight", expectedHeight:4},
  eye: {distance:2000, rig:"hollow_gaze", expectedHeight:5},
  angel: {distance:3000, rig:"veiled_seraph", expectedHeight:6}
};
async function rarities(){
  const {check}=bot;
  const ids=RIG.manifest.slots.armour.filter(id=>locked("armour",id)&&!chapterPiece("armour",id)&&!RARES[id]).slice(0,5);
  for(const p of Object.values(CHAPTER_GEAR))p.released=false;
  S.best=12000;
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
  const e=makeEnemy(30,true,"ogre_brute");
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
    CHAPTER_GEAR[key]={world:1,ordinal:i+1,tier:4,released:true};
    delete gearCache[key];
  }
  const [id,other]=ids;
  check(!chapterPrice(slot,id),"Early sale");
  S.best=12000;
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
  CHAPTER_GEAR[key]={world:1,ordinal:6,tier:8,released:true};
  S.beast={};$("#beastBtn").click();
  check(!$("#beast img[data-id=ogre_brute]")&&!$("#beast .record"),"Spoiler");
  S.beast[id]=4;renderBeast();
  const record=()=>$("#beast .record").textContent;
  check(record().includes("next win")&&record().includes("automatically"),"Missing protection");
  S.own[key]=1;renderBeast();
  check(record().includes("Signature owned")&&!$("#beast button, #beast a"),"Picker or wrong ownership");
  $("#gearTab").click();check(!$("#beast").classList.contains("on"),"Trapped in Bestiary");
  return {owned:true};
}

async function quarryWeapons(){
  const {check}=bot;
  const ids=["quarry_blade","pillar_lance","fault_axe"];
  const e=makeEnemy(40,true,"ogre_brute");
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
  return lengths;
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
  const e=makeEnemy(5,true,"ogre_brute");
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
      const e=makeEnemy(1,false,id),other=makeEnemy(1,false,"ghoul");
      e.dmg=5; // keep the level-one fixture alive at endgame distance
      sizes[id]=e.size*(190-rigPt(id,"bar")[1])/(190-rigPt("samurai","bar")[1]);
      check(sizes[id]>=5&&sizes[id]<=15&&!SWARM_RIGS.includes(id),"Field size "+id);
      e.x=HX+heroReach(e)-2+(mode==="miss"?300:0);
      G.enemies=mode==="hit"?[e]:[e,other];
      beginAttack(e);
      const advance=dt=>{updateEnemy(e,dt,0,null);if(G.enemies.length>1)updateEnemy(other,dt,0,e)};
      while(e.atk<e.wind-.08)advance(.02);
      check(G.hp===stats.maxHp,"Early contact");
      if(id==="bell_knight")check(e.chimes===2,"Missing bell");
      if(mode==="dodge")dodgeTap();
      updateFx(1);render();advance(.1);render();
      check(e.hit===1&&(G.hp<stats.maxHp)===(mode==="hit"),id+" "+mode);
      if(mode==="dodge")check(G.dodged,"No counter");
      if(id==="cinder_drake")check(G.fx.some(f=>f.k==="breath"),"No breath");
      advance(e.end-e.atk+.01);
      check(!e.atk&&e.cd>0,"Recovery");
    }
  }
  return sizes;
}

async function foreshadow(){
  const {check}=bot;
  Object.assign(G,{dist:11999,nextSpawn:0,nextBoss:12000,hs:"home",hx:HX});
  for(const slot of LOOK_OPT)for(const id of RIG.manifest.slots[slot])if(!chapterPiece(slot,id))S.own[slot+"|"+id]=1;
  renderLook();dropGear(false);
  check(!G.loot.length&&!$("#look .tier")&&!spawnGreater(),"Early release");
  G.dist=12000;spawnEncounter(.03);
  check(G.enemies.length===1&&G.enemies[0].rig==="frost_harrow","Legacy boss priority");
  G.enemies=[];renderLook();
  check($("#look").querySelectorAll(".offer").length===4,"Offer count");
  const ids=["titan","ancient_titan","runic_ascendant","quarry_blade"];
  for(let i=0;i<5;i++)dropGear(false);
  check(G.loot.length===4&&ids.every(id=>G.loot.some(l=>l.id===id)),"Drop gate");
  lootFlush();S.look.armour="titan";await rigLoad("titan");
  check(!RIG.chars.titan.flight&&S.own["armour|titan"],"No grounded option");
  for(const [i,id] of QUARRY_FOES.entries()){
    G.dist=12020+i*100;G.enemies=[];spawnEncounter(.03);spawnEncounter(.03);
    check(G.enemies.length===1&&G.enemies[0].rig===id&&!G.swarm&&!G.waveLeft,"Field rotation "+id);
    check(!spawnGreater(),"Repeated greater foe");
    G.walk=false;updateFx(1);render();
  }
  return ids;
}

async function behemoth(){
  const {check}=bot;
  const id="iron_behemoth",phases=RIG.chars[id].colossal;
  check(!beastBosses().includes(id),"Unreleased Bestiary entry");
  let xp;
  for(const reduced of [false,true]){
    reducedEffects=reduced;
    Object.assign(G,{dist:reduced?22500:14500,hx:HX,hs:"home",hp:stats.maxHp,inv:0});
    const e=makeEnemy(10,true,id);
    G.enemies=[e];startColossal(e,phases);updateFx(1);render();
    check(e.plate>0&&e.contact===rigPt(id,"ankle"),"Opening");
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
      beginAttack(e);check(e.breakable,"Missing interrupt");heroHit(e,2);
      check(!e.atk&&!e.signature,"Still active");
    }
    killEnemy(e);check(G.reveal===e,"No reveal");updateFx(1);render();
    G.reveal=null;G.enemies=[];
  }
  return {xp};
}

const cases = {behemoth, foreshadow, greater, titanSets, quarryWeapons, discovery, purchases, chapterRewards, forms, rarities, armourMotion, colossal, contacts, schedule, chapterSave, boundaries, opening, sizing, stamina, darkness, escort, statTree, levelup, death, gear, saves, smoke};
for (const name of Object.keys(bosses)) cases[name] = boss;
const selected = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(cases);
for (const name of selected) if (!Object.hasOwn(cases,name)) throw Error("Available scenarios: " + Object.keys(cases));
if (!Number.isSafeInteger(seed)) throw Error("SEED must be an integer");
const executablePath = process.env.CHROMIUM || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
const browser = await chromium.launch({executablePath, args:["--disable-accelerated-2d-canvas","--disable-audio-output"]});
const types = {".html":"text/html; charset=utf-8", ".css":"text/css", ".js":"text/javascript", ".png":"image/png", ".json":"application/json"};
const publicFiles = [
  /^(?:index\.html|apple-touch-icon\.png|styles\/game\.css|src\/game\/[\w-]+\.js)$/,
  /^world\/(?:index\.html|world\.js|rig\/manifest\.js)$/,
  /^rig\/(?:index\.html|detail\.js|rig\/(?:manifest|master)\.json)$/,
  /^rig\/(?:characters|equipment)\/[\w-]+\/(?:rig\.json|armed\.png|parts\/[\w-]+\.png)$/
];
const server = createServer((req,res)=>{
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
});
await new Promise(done=>server.listen(0,"127.0.0.1",done));
try {
  const base = `http://127.0.0.1:${server.address().port}/onward/`;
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
      await page.addInitScript(install, seed);
      await page.goto(base, {waitUntil:"domcontentloaded", timeout:60000});
      await page.waitForFunction(()=>window.__G && RIG.ready, null, {timeout:90000, polling:100});
      const failed = await page.evaluate(()=>Object.keys(RIG.failed));
      if (failed.length) throw Error("Rig load failed: " + failed);
      // Draw all contact frames. Travel and timer-driven rituals can sample at
      // 5 fps while simulation still runs at 30 fps. The sky check reads pixels.
      if (!process.env.FULL_RENDER && name !== "darkness" && name !== "smoke") await page.evaluate(()=>{
        const draw = render;
        let count = 0;
        render = ()=>{
          if (G.hs === "combo" || G.enemies.some(e=>e.atk && !e.ritual) || count++ % 6 === 0) draw();
        };
        bot.draw = draw;
      });
      if (name === "smoke") metrics = await smoke(page,base);
      else {
        metrics = await page.evaluate(cases[name], {name,...bosses[name]});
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

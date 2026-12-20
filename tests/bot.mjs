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
  window.bot = {check, step, until, tap};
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
const cases = {opening, sizing, stamina, darkness, escort, smoke};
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

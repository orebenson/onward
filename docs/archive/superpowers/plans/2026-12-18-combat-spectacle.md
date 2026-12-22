# Combat Spectacle and Goal Pops Implementation Plan

> **Status (2026-12-18): superseded.** Tasks 1-3, 5, 6 and 8 were built by another session (PR #34) before this plan ran, with different names. The remaining items (XP bar, +XP pop, dust and speed lines, hero squash, record flash, 100 m toasts) were built directly in `docs/index.html`. Do not execute this plan.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make watching auto-combat and walking forward visually striking and satisfying (impact, choreography, camera, sound), and add an XP bar, XP pop, new-record flash and 100 m milestone toasts.

**Architecture:** Everything lives in the single file `docs/index.html` (canvas game, no build step). A new real-time `step(raw)` wrapper sits between the frame loop and `update(dt)` so hit-stop and slow-mo can freeze or slow the simulation while camera effects keep decaying. Visual effects are a small capped list `G.fx` drawn with canvas primitives. All motion added to rig characters is a draw-time transform (translate, rotate, scale); the rig itself (`docs/rig/`) is never touched.

**Tech Stack:** Plain JavaScript in `docs/index.html`, Canvas 2D, Web Audio API. Checks run with the pre-installed Playwright (`require('playwright')`) against `python3 -m http.server`.

**Spec:** `docs/superpowers/specs/2026-12-18-combat-spectacle-design.md` (section "Selected scope and build order"). Rules: `CLAUDE.md`, `docs/CLAUDE.md`. Design source of truth: `docs/game-design.md`.

## Global Constraints

- Only `docs/index.html`, `docs/game-design.md` and the spec status lines change. No new files in the repo, no dependencies, no build step. Do not touch `docs/rig/` or `docs/world/`.
- Check scripts live outside the repo in `CHECKS=/tmp/claude-0/s/786956673217/scratchpad/onward-checks` and are never committed.
- Hero and enemies are drawn only by `rigDraw`. Effects (slashes, rings, dust, streaks) are canvas shapes, never characters.
- Balance does not change: enemy HP, damage, XP, spawn rates and the hero attack interval `stats.atkInt` stay as they are. Combo damage multipliers average exactly 1.0 per swing. The dash is visual only; every range check keeps using `HX`.
- Practice mode (`?practice=<id>`) never writes the campaign save, gives no XP, and shows no XP bar, XP pop, record flash or milestone toast.
- Match the existing style in `index.html`: compact one-line JS, existing helpers `rnd`, `clamp`, `burst`, `floatText`, `toast`, `TAU`. Comments explain why, not what.
- Remove only orphans your own change creates (for example `G.shake` once trauma replaces it).
- Every task ends with: `node $CHECKS/run.js all` passing, zero console errors, screenshots at 390x844 opened and looked at with the Read tool, one change-log bullet appended to `docs/game-design.md` "Change log" (top of the list is fine), and a commit on branch `claude/brave-gauss-9fm833`.
- Commit messages: short, bulleted, ending with these two lines:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_01Hpw3cPtpRaxj7hLENGMMRo`

## Shared tuning values (copy exactly)

Define once in Task 1, near the top of the "game state" section, and extend in later tasks only where stated:

```js
// Impact tuning. Stops are short and capped so fast Agility builds still feel fast.
const FX={stopHit:.05,stopHitFast:.03,stopCrit:.09,stopKill:.11,stopHeavy:.08,stopMax:.14,
  slowK:.35,slowBoss:.9,slowCritKill:.3,traumaDecay:1.6,shakeMax:10,zoomDecay:6,fxMax:120,partsMax:200};
```

| Event | Trauma (`addTrauma`) | Hit-stop (`hitStop`) | Zoom (`zoomPunch`, Task 8) | Knockback px (Task 2) |
|---|---|---|---|---|
| Light hit | .12 | `stats.atkInt<.4 ? FX.stopHitFast : FX.stopHit` | none | 10 |
| Heavy (3rd combo hit, Task 6) | .25 | `FX.stopHeavy` | .03 | 22 |
| Crit | .30 | `FX.stopCrit` | .05 | 18 |
| Kill (adds to the hit above) | .25 | `FX.stopKill` | .04 | n/a |
| Boss kill | .80 | `FX.stopMax` | .10 | n/a |
| Hero hurt (`hitHero`) | .35 | none | none | n/a |
| Ground wave (`enemyContact` slam) | .50 | none | none | n/a |

Knockback is multiplied by .3 on bosses. When several rows apply to one hit, `addTrauma` adds (capped at 1), `hitStop` and `zoomPunch` take the max.

## Review Focus

1. **Big enemy HP bar vs the new XP bar.** A boss HP bar is clamped to `y>=32`, which overlaps an XP bar at y 31-37. Expected: no overlap. Test in Task 4.
2. **Very fast Agility builds.** With `agi=40` the attack interval is about 0.21 s. Expected: hits still land every swing, the combo cycles, nothing stutters or locks up. Test in Task 6.
3. **Dying mid-effect.** Death during hit-stop, slow-mo, zoom or a dash must not leave the world frozen, slowed or the hero offset. Expected: `die()` clears them. Test in Task 6 and Task 8.
4. **Practice mode.** Expected: no XP pop, no XP bar, no record or milestone toast, no campaign save write. Tests in Task 3, Task 4 and Task 10.
5. **Long play and crowds.** Expected: `G.fx` never exceeds `FX.fxMax` and `G.parts` never exceeds `FX.partsMax`. Test in Task 9.

---

### Task 1: Check harness, real-time step, hit-stop, slow-mo and trauma shake

**Files:**
- Create (outside repo): `$CHECKS/run.js`, `$CHECKS/checks/t1.js`
- Modify: `docs/index.html` (game state section, `hitHero`, `enemyContact`, `update`, `render`, loop section)
- Modify: `docs/game-design.md` (change log)

**Interfaces:**
- Produces:
  - `const FX={...}` (values above).
  - `G.stop` (seconds of hit-stop left, real time), `G.slow` (seconds of slow-mo left, real time), `G.trauma` (0..1). Add them to the `G` literal with value 0. Remove `shake:0` from `G`.
  - `function hitStop(sec)` sets `G.stop=Math.max(G.stop,Math.min(sec,FX.stopMax))`.
  - `function addTrauma(a)` sets `G.trauma=Math.min(1,G.trauma+a*motionK)`.
  - `const motionK=matchMedia("(prefers-reduced-motion: reduce)").matches?.3:1;` so shake and zoom are gentler for people who ask for less motion.
  - `function shakeAmp()` returns `FX.shakeMax*G.trauma*G.trauma`.
  - `function step(raw)`: if `G.stop>0`, subtract `raw` (floor 0), call `fxTick(raw)` and return (the leftover time is dropped, not carried). Otherwise `k=G.slow>0?FX.slowK:1`, `G.slow=Math.max(0,G.slow-raw)`, `update(raw*k)`, `fxTick(raw)`.
  - `function fxTick(raw)`: real-time decay of camera state. In this task: `G.trauma=Math.max(0,G.trauma-FX.traumaDecay*raw)`. Tasks 4 and 8 extend it.
  - Debug pause hook: `frame()` starts with `if(window.__paused){last=now;requestAnimationFrame(frame);return}` so checks can drive time with `step()`.
- Harness helpers (used by every later check): `h.ev(fn,arg)`, `h.step(n,dt)`, `h.spawn({rig,boss,lvl,x,hp})` returns the enemy index, `h.shot(name)`, `h.assert(cond,msg)`, `h.open(query)`.

- [ ] **Step 1: Create the harness `$CHECKS/run.js`**

```js
// Onward check harness. Not committed. Usage: node run.js t1 t2 | node run.js all
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),fs=require('fs');
const ROOT='/home/user/onward/docs',PORT=8765,DIR=__dirname,SHOTS=path.join(DIR,'shots'),URL=`http://localhost:${PORT}/index.html`;
fs.mkdirSync(SHOTS,{recursive:true});
const arg=process.argv.slice(2);
const list=arg[0]==='all'?fs.readdirSync(path.join(DIR,'checks')).filter(f=>/^t\d+\.js$/.test(f)).map(f=>f.slice(0,-3)).sort((a,b)=>a.slice(1)-b.slice(1)):arg;
(async()=>{
  const srv=spawn('python3',['-m','http.server',String(PORT),'--directory',ROOT],{stdio:'ignore'});
  await new Promise(r=>setTimeout(r,800));
  const browser=await chromium.launch();let failed=0;
  try{for(const n of list){
    const ctx=await browser.newContext({viewport:{width:390,height:844}}),page=await ctx.newPage(),errs=[];
    page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    const open=async(q='')=>{await page.goto(URL+q);await page.waitForFunction(()=>RIG.ready,null,{timeout:20000});
      await page.evaluate(()=>{window.__paused=true;G.enemies.length=0;G.shots.length=0;G.nextSpawn=1e9;G.nextBoss=1e9;G.hp=stats.maxHp})};
    const h={page,open,
      ev:(fn,a)=>page.evaluate(fn,a),
      step:(k,dt=1/60)=>page.evaluate(([k,dt])=>{for(let i=0;i<k;i++)step(dt);render()},[k,dt]),
      spawn:(o={})=>page.evaluate(o=>{const id=o.rig||RIG.manifest.enemies[o.boss?'big':'small'][0],e=makeEnemy(o.lvl||1,!!o.boss,id);
        e.x=o.x??HX+100;if(o.hp)e.hp=e.maxHp=o.hp;G.enemies.push(e);return G.enemies.length-1},o),
      shot:async name=>{const f=path.join(SHOTS,`${n}-${name}.png`);await page.screenshot({path:f});console.log('  shot',f)},
      assert:(c,msg)=>{if(!c)throw new Error('ASSERT: '+msg)}};
    try{await open();await require(path.join(DIR,'checks',n+'.js'))(h);
      if(errs.length)throw new Error('console errors: '+errs.join(' | '));console.log('PASS',n)}
    catch(e){failed++;console.log('FAIL',n,e.message)}
    await ctx.close();
  }}finally{await browser.close();srv.kill()}
  process.exit(failed?1:0);
})();
```

- [ ] **Step 2: Write the failing check `$CHECKS/checks/t1.js`**

```js
module.exports=async h=>{
  const r=await h.ev(()=>{G.trauma=0;addTrauma(.5);const a=shakeAmp();addTrauma(.8);return [a,G.trauma,shakeAmp()]});
  h.assert(Math.abs(r[0]-2.5)<1e-9,'amp at trauma .5 is 2.5');h.assert(r[1]===1,'trauma capped at 1');h.assert(r[2]===10,'max amp 10');
  const d=await h.ev(()=>{G.trauma=0;G.stop=0;G.slow=0;const d0=G.dist;hitStop(.09);step(.02);const d1=G.dist;step(.08);const d2=G.dist;step(.02);return [d0,d1,d2,G.dist,G.stop]});
  h.assert(d[1]===d[0]&&d[2]===d[0],'world frozen during hit-stop');h.assert(d[4]===0,'hit-stop ended');h.assert(d[3]>d[2],'world moves after hit-stop');
  const s=await h.ev(()=>{G.slow=.5;const d0=G.dist;step(.02);return G.dist-d0});
  h.assert(Math.abs(s-70*.02*.35/6)<1e-9,'slow-mo scales sim time by .35');
  h.assert(await h.ev(()=>{G.stop=0;hitStop(1);const v=G.stop;G.stop=0;return v})===.14,'hit-stop capped at .14');
  h.assert(await h.ev(()=>{G.trauma=0;G.slow=0;hitHero(1);return G.trauma})>=.35,'hero hurt adds trauma');
  h.assert(await h.ev(()=>typeof G.shake)==='undefined','G.shake removed');
  await h.step(10);await h.shot('walk');
};
```

- [ ] **Step 3: Run it to verify it fails**

Run: `node $CHECKS/run.js t1`
Expected: `FAIL t1` with `addTrauma is not defined` (or similar).

- [ ] **Step 4: Implement in `docs/index.html`**

Add `FX`, `motionK`, `hitStop`, `addTrauma`, `shakeAmp`, `step`, `fxTick` and the `G` fields from the Interfaces block. Then:
- `hitHero`: replace `G.shake=4` with `addTrauma(.35)`.
- `enemyContact` slam branch: replace `G.shake=6` with `addTrauma(.5)`.
- `update`: delete `G.shake=Math.max(0,G.shake-dt*20);`.
- `render`: replace `if(G.shake>0)c.translate(rnd(-1,1)*G.shake,rnd(-1,1)*G.shake);` with a translate by `rnd(-1,1)*shakeAmp()` on each axis when `G.trauma>0`.
- `frame`: add the pause hook as the first line; replace `update(dt)` with `step(dt)`.
- Hero hit in `update` (the `if(!G.hitDone&&G.atkAnim>.45...)` block): after damage is applied call `hitStop(crit?FX.stopCrit:stats.atkInt<.4?FX.stopHitFast:FX.stopHit)` and `addTrauma(crit?.3:.12)`; in the kill branch also `hitStop(tgt.boss?FX.stopMax:FX.stopKill)` and `addTrauma(tgt.boss?.8:.25)`.
- `die()`: set `G.stop=G.slow=0`.

- [ ] **Step 5: Run it to verify it passes**

Run: `node $CHECKS/run.js t1` then `grep -c "G.shake" /home/user/onward/docs/index.html`
Expected: `PASS t1`, grep prints `0`. Open `$CHECKS/shots/t1-walk.png` with Read: hero walking, HUD intact.

- [ ] **Step 6: Change log and commit**

Append to `docs/game-design.md` change log: `- Combat feel step 1a: real-time step with hit-stop and slow-mo, trauma-based screen shake (replaces fixed shake).`

```bash
cd /home/user/onward && git add docs/index.html docs/game-design.md && git commit -m "- Add hit-stop, slow-mo and trauma shake
- Add real-time step() and debug pause hook

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Hpw3cPtpRaxj7hLENGMMRo"
```

---

### Task 2: Knockback, enemy squash, slash arc and impact star

**Files:**
- Create (outside repo): `$CHECKS/checks/t2.js`
- Modify: `docs/index.html` (`makeEnemy`, `updateEnemy`, `drawEnemy`, `G`, `updateFx`, `render`, hero hit block)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: `FX`, `hitStop`, `addTrauma` (Task 1).
- Produces:
  - Enemy fields set in `makeEnemy`: `kb:0,dx:0,dy:0,dvx:0,dvy:0,spin:0` (the death fields are used in Task 3).
  - `G.fx=[]` added to the `G` literal.
  - `function spawnFx(kind,x,y,o)` pushes `{kind,x,y,t:0,l,vx:0,vy:0,size:1,col:"#fff",ang:0,...o}` where `l` defaults per kind: `slash .16`, `star .1`, `ring .3`, `dust .45`, `streak .9`. If `G.fx.length>FX.fxMax` after pushing, drop the oldest (`G.fx.shift()`).
  - `updateFx(dt)` also ticks `G.fx`: `t+=dt; x+=vx*dt; y+=vy*dt`, remove when `t>=l`. (It runs in sim time, so effects hold still during hit-stop, which keeps the slash readable.)
  - `function drawFx(c)` draws every `G.fx` entry; called in `render` after enemies and the hero, before `drawShots`.
  - Kinds drawn in this task:
    - `slash`: a crescent arc centred on `(x,y)`, radius `26*size`, sweeping from angle `ang-1.1` to `ang+1.1`. The sweep grows from 0 to full during the first 40% of life; line width goes 6→0 and alpha 1→0 over life. Colour `col`.
    - `star`: a 4-point star, radius `10*size` growing to `18*size`, alpha 1→0, colour `col`.
  - Kind `ring` (drawn here, spawned in Task 3): stroked circle radius `8*size` growing to `40*size`, line width 4→0, alpha 1→0.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t2.js`**

```js
module.exports=async h=>{
  const i=await h.spawn({x:200,hp:9999});
  const r=await h.ev(i=>{const e=G.enemies[i];e.x=HX+90;e.cd=99;G.atkT=0;S.stats.crit=0;stats=calc();
    for(let k=0;k<60&&!e.hurt;k++)update(1/60);return {kb:e.kb,kinds:G.fx.map(f=>f.kind),stop:G.stop,trauma:G.trauma}},i);
  h.assert(r.kb>0,'enemy knocked back on hit');
  h.assert(r.kinds.includes('slash')&&r.kinds.includes('star'),'slash and star spawned');
  h.assert(r.stop>0&&r.trauma>0,'hit triggers hit-stop and shake');
  await h.shot('impact');
  const kb2=await h.ev(i=>{for(let k=0;k<30;k++)update(1/60);return G.enemies[i].kb},i);
  h.assert(kb2<r.kb,'knockback decays');
  const cap=await h.ev(()=>{for(let k=0;k<300;k++)spawnFx('star',100,100);return G.fx.length});
  h.assert(cap===120,'fx list capped at 120');
  const b=await h.ev(()=>{G.enemies.length=0;G.fx.length=0;const e=makeEnemy(5,true,RIG.manifest.enemies.big[0]);return [e.kb,e.dx,e.dy,e.dvx,e.dvy,e.spin]});
  h.assert(b.every(v=>v===0),'new enemy fields start at 0');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t2`
Expected: `FAIL t2` (`r.kb` undefined or `spawnFx is not defined`).

- [ ] **Step 3: Implement**

- Hero hit block: `tgt.kb+=(crit?18:10)*(tgt.boss?.3:1)` (Task 6 adds the heavy value). Spawn `slash` at `(tgt.x-14, GY-38*Math.min(tgt.size,1.6))` with `col:crit?"#ffd95a":"#fff"` and `ang:0`, and a `star` at the same point.
- `updateEnemy`: before the `e.dead` early return, decay `e.kb*=Math.exp(-12*dt)`.
- `drawEnemy`: replace `if(e.hurt)c.translate(-e.hurt*44,0);` with `c.translate(-e.kb,0);` (the context is mirrored, so negative x moves the enemy right on screen). Then if `e.hurt>0`, squash about the feet: `const q=e.hurt/.12;c.scale(1+.08*q,1-.08*q)`.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: `PASS t1`, `PASS t2`. Open `$CHECKS/shots/t2-impact.png`: a white crescent and star sit on the enemy and the enemy is pushed right.

- [ ] **Step 5: Change log and commit**

Change log: `- Combat feel step 1b: enemy knockback and squash, slash arc and impact star on every hero hit.`
Commit: `- Add knockback, enemy squash, slash and star effects` plus the attribution lines.

---

### Task 3: Death animation, kill burst, damage number pop and XP pop

**Files:**
- Create (outside repo): `$CHECKS/checks/t3.js`
- Modify: `docs/index.html` (hero kill branch, `updateEnemy` dead branch, `drawEnemy` dead branch, `burst`, `floatText`, float drawing in `render`)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: enemy fields `dx,dy,dvx,dvy,spin`, `spawnFx('ring',…)`, `FX.partsMax` (Tasks 1-2).
- Produces:
  - `function floatScale(f)` returns `1+(f.big?.9:.5)*Math.max(0,1-f.t/.12)`; floats are drawn scaled by it about their own position. Crit font size goes from 22 to 26 px.
  - `burst` drops the oldest particles so `G.parts.length<=FX.partsMax`.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t3.js`**

```js
module.exports=async h=>{
  const i=await h.spawn({x:200,hp:1});
  const r=await h.ev(i=>{const e=G.enemies[i];e.x=HX+90;e.cd=99;G.atkT=0;S.stats.crit=0;stats=calc();
    for(let k=0;k<60&&!e.dead;k++)update(1/60);for(let k=0;k<18;k++)update(1/60);
    return {dx:e.dx,dy:e.dy,ring:G.fx.some(f=>f.kind==='ring'),xp:G.floats.some(f=>/^\+\d+ XP$/.test(f.txt))}},i);
  h.assert(r.dx>0,'dead enemy flies right');h.assert(r.dy<0,'dead enemy is airborne');
  h.assert(r.ring,'kill spawns a ring');h.assert(r.xp,'kill shows +N XP');
  await h.shot('death');
  h.assert(await h.ev(()=>floatScale({t:0,big:true}))===1.9,'crit pop starts at 1.9');
  h.assert(await h.ev(()=>floatScale({t:.12,big:false}))===1,'pop settles at 1');
  h.assert(await h.ev(()=>{for(let k=0;k<20;k++)burst(100,100,'#fff',30);return G.parts.length})<=200,'particles capped');
  await h.open('?practice='+await h.ev(()=>RIG.manifest.enemies.small[0]));
  const p=await h.ev(()=>{const e=makeEnemy(1,false,RIG.manifest.enemies.small[0]);e.hp=1;e.x=HX+90;e.cd=99;G.enemies.push(e);G.atkT=0;
    for(let k=0;k<60&&!e.dead;k++)update(1/60);return G.floats.some(f=>/XP/.test(f.txt))});
  h.assert(!p,'no XP pop in practice');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t3`
Expected: `FAIL t3` (`dead enemy flies right`).

- [ ] **Step 3: Implement**

- Kill branch of the hero hit: set `tgt.dvx=tgt.boss?60:170`, `tgt.dvy=tgt.boss?-120:-240`, `tgt.spin=tgt.boss?1.5:7`; replace the burst count with `tgt.boss?40:24`; `spawnFx('ring',tgt.x,GY-30*Math.min(tgt.size,1.6),{size:tgt.boss?2:1})`; if `!practice`, `floatText(tgt.x,GY-60*tgt.size-22,"+"+tgt.xp+" XP","#8fe3ff")`.
- `updateEnemy` dead branch: `e.dead+=dt;e.dvy+=900*dt;e.dx+=e.dvx*dt;e.dy=Math.min(0,e.dy+e.dvy*dt);return`. (The detonating wisp keeps zero velocities and just fades.)
- `drawEnemy` dead branch: replace the alpha/scale line with `c.translate(-e.dx,e.dy)` (mirrored, so it travels right), rotate by `e.dead*e.spin` about a point 40 units above the feet, and alpha `clamp(1-(e.dead-.3)/.3,0,1)`. Removal at `e.dead<.6` stays.
- Floats: draw scaled by `floatScale(f)`; crit size 26.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t3 PASS. Open `$CHECKS/shots/t3-death.png`: enemy tumbling up and right, ring and "+N XP" visible.

- [ ] **Step 5: Change log and commit**

Change log: `- Combat feel step 1c: enemies tumble away on death with a ring burst; damage numbers pop; +XP number on kill.`
Commit: `- Add death tumble, kill ring, number pop and XP pop` plus the attribution lines.

---

### Task 4: XP bar under the health bar

**Files:**
- Create (outside repo): `$CHECKS/checks/t4.js`
- Modify: `docs/index.html` (`G`, `addXp`, `fxTick`, `hud`, `drawEnemy` HP bar clamp)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: `fxTick(raw)` (Task 1).
- Produces: `G.xpShow` (0..1, eased display fraction) and `G.lvlFlash` (seconds), both added to `G` with 0.
- Geometry (canvas logical px, `W=360`): HP bar unchanged at `y=10,h=18`. Level label `"L"+S.lvl` in Russo One 10 px, white, centred at `x=21,y=34`. XP bar background `#000a` at `x=36,y=31,w=8+bw-36,h=6` (`bw` as already computed in `hud`); fill width `w*G.xpShow`, colour `#6fd3ff`, or `#ffd95a` while `G.lvlFlash>0`. Hidden in practice.
- Easing in `fxTick`: `G.xpShow+=(S.xp/xpNeed(S.lvl)-G.xpShow)*Math.min(1,raw*8); G.lvlFlash=Math.max(0,G.lvlFlash-raw)`.
- `addXp` level-up loop: set `G.xpShow=0;G.lvlFlash=.6`.
- Enemy HP bar: change the clamp in `drawEnemy` from `practice?55:32` to `practice?55:42` so a boss bar never covers the XP bar.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t4.js`**

```js
module.exports=async h=>{
  const a=await h.ev(()=>{S.lvl=1;S.xp=0;G.xpShow=0;addXp(6);for(let k=0;k<120;k++)step(1/60);return [G.xpShow,S.xp/xpNeed(S.lvl)]});
  h.assert(Math.abs(a[0]-a[1])<.01,'xp bar eases to the xp fraction');
  await h.step(1);await h.shot('xpbar');
  const f=await h.ev(()=>{addXp(xpNeed(S.lvl));return [G.lvlFlash,G.xpShow<.2]});
  h.assert(f[0]>0&&f[1],'level-up resets bar and flashes');
  await h.step(3);await h.shot('levelup');
  // rr() is the global rounded-rect helper the HP bar uses; spy on it to read the bar's y
  const by=await h.ev(()=>{const i=G.enemies.push(makeEnemy(20,true,RIG.manifest.enemies.big.at(-1)))-1;G.enemies[i].x=250;
    const ys=[],o=rr;rr=(x,y,w,hh,r)=>{ys.push(y);o(x,y,w,hh,r)};drawEnemy(ctx,G.enemies[i],0);rr=o;return Math.min(...ys)});
  h.assert(by>=38,'boss HP bar stays below the XP bar');
  await h.shot('boss-bar');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t4`
Expected: `FAIL t4` (`xp bar eases…`, since `G.xpShow` never moves).

- [ ] **Step 3: Implement** the Interfaces block.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t4 PASS. Open the three t4 screenshots: thin blue bar under the HP bar with "L1", gold on level-up, boss bar clear of it.

- [ ] **Step 5: Change log and commit**

Change log: `- HUD: thin XP bar with level number under the health bar; flashes gold on level-up. Enemy HP bars clamp lower so they never cover it.`
Commit: `- Add XP bar under health bar` plus the attribution lines.

---

### Task 5: Synthesised sound effects and mute button

**Files:**
- Create (outside repo): `$CHECKS/checks/t5.js`
- Modify: `docs/index.html` (HTML `#stage`, CSS next to `#refresh`, a new "sound" section before "game state", hooks in hero hit, kill, `hitHero`, `addXp`, boss spawn in `update`)
- Modify: `docs/game-design.md`

**Interfaces:**
- Produces:
  - `const SFX={ctx:null,master:null,muted:<from localStorage "onward_mute"==="1">,last:{},played:0}`.
  - `function sfxInit()` creates the `AudioContext` (and a master `GainNode` at .6) on the first `pointerdown` or `keydown` anywhere (listener `{once:true}`), resumes it if suspended. Wrap in try/catch: no audio support means silence, never an error.
  - `function sfx(name)`: returns at once if `!SFX.ctx||SFX.muted`; ignores a repeat of the same name within 40 ms (`SFX.last[name]`); otherwise schedules the recipe and does `SFX.played++`.
  - Recipes (`osc` = oscillator with an exponential gain envelope to .001; `noise` = a buffer of white noise through the named filter):
    - `hit`: noise 60 ms, bandpass 1800 Hz, gain .25 + sine 220→110 Hz, 80 ms, gain .2
    - `heavy`: noise 90 ms, bandpass 900 Hz, gain .3 + sine 160→60 Hz, 120 ms, gain .35
    - `crit`: `hit` + square 880→1320 Hz, 60 ms, gain .08
    - `kill`: sine 300→80 Hz, 180 ms, gain .3 + noise 120 ms, lowpass 1200 Hz, gain .2
    - `hurt`: sawtooth 180→90 Hz, 120 ms, gain .15
    - `level`: triangle notes 523, 659, 784, 1047 Hz, 70 ms each in sequence, gain .15
    - `boss`: sawtooth 70 Hz, 600 ms, lowpass 400 Hz, gain .2
    - `record`: triangle notes 784, 1047, 1319 Hz, 90 ms each, gain .15
  - `#mute` button inside `#stage`, bottom-left, styled like `#refresh` (copy its rule, swap `right:8px` for `left:8px`). Text `🔊` when on, `🔇` when muted. Click toggles `SFX.muted` and writes `localStorage.onward_mute` `"1"`/`"0"` (try/catch). Mute is a device preference, so practice may write it.
  - Hooks: hero hit → `sfx(crit?"crit":"hit")` (Task 6 adds `heavy`); kill → `sfx("kill")`; `hitHero` → `sfx("hurt")`; level-up → `sfx("level")`; boss spawn toast → `sfx("boss")`. `record` is hooked in Task 10.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t5.js`**

```js
module.exports=async h=>{
  h.assert(await h.ev(()=>{sfx('hit');return SFX.ctx===null&&SFX.played===0}),'silent and error-free before any tap');
  await h.page.click('#cv');
  const p=await h.ev(()=>{SFX.muted=false;const n=SFX.played;sfx('hit');sfx('hit');for(const s of['heavy','crit','kill','hurt','level','boss','record'])sfx(s);return [!!SFX.ctx,SFX.played-n]});
  h.assert(p[0],'audio context created on first tap');h.assert(p[1]===8,'repeat within 40 ms ignored, all 8 recipes play');
  await h.page.click('#mute');
  h.assert(await h.ev(()=>SFX.muted&&localStorage.onward_mute==='1'&&document.querySelector('#mute').textContent==='🔇'),'mute toggles and persists');
  await h.open();
  h.assert(await h.ev(()=>SFX.muted&&document.querySelector('#mute').textContent==='🔇'),'mute survives reload');
  await h.shot('mute');
  await h.page.click('#mute');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t5`
Expected: `FAIL t5` (`sfx is not defined`).

- [ ] **Step 3: Implement** the Interfaces block.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t5 PASS. Open `$CHECKS/shots/t5-mute.png`: mute button bottom-left, not overlapping the UPDATE button or the hero.

- [ ] **Step 5: Change log and commit**

Change log: `- Sound: synthesised hit, heavy, crit, kill, hurt, level-up, boss and record sounds (Web Audio, no files); mute button bottom-left, saved per device.`
Commit: `- Add synthesised sound effects and mute button` plus the attribution lines.

---

### Task 6: Hero dash, 3-hit combo and retreat

**Files:**
- Create (outside repo): `$CHECKS/checks/t6.js`
- Modify: `docs/index.html` (`G`, hero attack block in `update`, `die`, hero draw in `render`)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: `hitStop`, `addTrauma`, `spawnFx`, `sfx`, `FX` (Tasks 1-5).
- Produces:
  - `const COMBO=[.75,.75,1.5];` damage multiplier per swing (light, light, heavy). Averages 1.0 so balance is unchanged.
  - `const DASH_MAX=40;` px.
  - `G` fields: `combo:0` (index of the next swing), `heavy:false`, `hx:0` (hero draw offset px), `hxTarget:0`, `swingDur:.28`.
  - Swing start (where `G.atkT=stats.atkInt;G.atkAnim=.01` is set today): `G.heavy=G.combo===2`; `G.swingDur=Math.min(.28,stats.atkInt*.9)*(G.heavy?1.25:1)`; if `G.combo===0`, `G.hxTarget=clamp(tgt.x-HX-70,0,DASH_MAX)` and `burst(HX+G.hx,GY-4,"#d9c9a5",5)` for dash dust; if heavy, `G.hxTarget+=12` (lunge).
  - Swing progress: `G.atkAnim+=dt/G.swingDur` (replaces `/.28`).
  - On hit: `dmg=Math.round(dmg*COMBO[G.combo])` before crit doubling. Heavy hit adds `hitStop(FX.stopHeavy)`, `addTrauma(.25)`, knockback 22 (`×.3` on bosses), slash `size:1.4,col:"#ffd95a"`, `sfx("heavy")` in place of `hit`.
  - On swing end (`G.atkAnim>=1`): `G.combo=(G.combo+1)%3`; if heavy, `G.hxTarget-=12`; if `G.combo===0`, `G.hxTarget=0` (retreat).
  - When there is no target in reach and no swing is playing: `G.combo=0;G.hxTarget=0`.
  - Every `update`: `G.hx+=(G.hxTarget-G.hx)*Math.min(1,dt*18)`.
  - `render`: draw the hero at `HX+G.hx`. Range checks, enemy contact and hero hurt text keep using `HX` (the dash is visual only).
  - `die()`: `G.combo=0;G.hx=G.hxTarget=0;G.heavy=false`.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t6.js`**

```js
module.exports=async h=>{
  h.assert(await h.ev(()=>COMBO.reduce((a,b)=>a+b)/COMBO.length)===1,'combo average multiplier is 1.0');
  const i=await h.spawn({x:200,hp:1e6});
  const r=await h.ev(i=>{const e=G.enemies[i];e.cd=99;G.hp=1e6;S.stats.crit=0;S.stats.str=20;stats=calc();
    // str 20 keeps rounding from blurring light vs heavy damage; let the enemy walk in until the hero starts swinging, record dash and combo progress
    let maxHx=0,swings=0,prev=0,heavyDmg=0,lightDmg=0;
    for(let k=0;k<600&&swings<3;k++){const hp=e.hp;update(1/60);maxHx=Math.max(maxHx,G.hx);
      if(e.hp<hp){const d=hp-e.hp;if(G.heavy)heavyDmg=d;else lightDmg=d}
      if(prev>0&&G.atkAnim===0)swings++;prev=G.atkAnim}
    return {maxHx,swings,combo:G.combo,target:G.hxTarget,heavyDmg,lightDmg}},i);
  h.assert(r.maxHx>5,'hero dashes forward');h.assert(r.swings===3&&r.combo===0,'three swings then the combo resets');
  h.assert(r.target===0,'hero retreats after the heavy');h.assert(r.heavyDmg>r.lightDmg*1.4,'heavy hits harder');
  await h.shot('combo');
  const fast=await h.ev(i=>{S.stats.agi=40;stats=calc();const e=G.enemies[i];let hits=0;
    for(let k=0;k<120;k++){const hp=e.hp;step(1/60);if(e.hp<hp)hits++}S.stats.agi=0;stats=calc();return hits},i);
  h.assert(fast>=6,'agility 40: hits keep landing (got '+fast+')');
  const d=await h.ev(()=>{G.hx=30;G.hxTarget=30;G.combo=2;G.stop=.1;G.slow=.5;die();return [G.hx,G.hxTarget,G.combo,G.stop,G.slow]});
  h.assert(d.every(v=>v===0),'die clears dash, combo, hit-stop and slow-mo');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t6`
Expected: `FAIL t6` (`COMBO is not defined`).

- [ ] **Step 3: Implement** the Interfaces block.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t6 PASS. Open `$CHECKS/shots/t6-combo.png`.

- [ ] **Step 5: Change log and commit**

Change log: `- Combat choreography: hero dashes in, swings light-light-heavy (x0.75, x0.75, x1.5, same average damage), then steps back; heavy hit gets a bigger stop, shake, gold slash and sound.`
Commit: `- Add hero dash, 3-hit combo and retreat` plus the attribution lines.

---

### Task 7: Wind-up squash and stretch on the hero

**Files:**
- Create (outside repo): `$CHECKS/checks/t7.js`
- Modify: `docs/index.html` (new pure function near the hero draw, hero draw in `render`)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: `G.atkAnim`, `G.heavy`, `G.hx` (Task 6).
- Produces: `function heroXform(a,heavy)` returning `{sx,sy,rot,dx}`. With `k=heavy?1.6:1`:
  - `a<=0` or `a>=.65`: `{sx:1,sy:1,rot:0,dx:0}`
  - `0<a<.45` (wind-up), `q=a/.45`: `sx=1+.05*q*k`, `sy=1-.05*q*k`, `rot=-.08*q*k`, `dx=-4*q*k`
  - `.45<=a<.65` (strike), `q=(a-.45)/.2`: `sx=1-.06*k*(1-q)`, `sy=1+.06*k*(1-q)`, `rot=.10*k*(1-q)`, `dx=6*k*(1-q)`
- `render`: around the hero `rigDraw`, pivot on the feet: `c.translate(HX+G.hx+x.dx,GY);c.rotate(x.rot);c.scale(x.sx,x.sy);c.translate(-(HX+G.hx),-GY)` using `x=heroXform(G.atkAnim,G.heavy)`. Positive rotation leans forward because the hero faces right. Keep the existing death rotation.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t7.js`**

```js
module.exports=async h=>{
  const r=await h.ev(()=>[heroXform(0,false),heroXform(.45*.9999,false),heroXform(.45,true),heroXform(.7,true)]);
  const near=(a,b)=>Math.abs(a-b)<1e-3;
  h.assert(r[0].sx===1&&r[0].sy===1&&r[0].rot===0&&r[0].dx===0,'identity at rest');
  h.assert(near(r[1].sy,.95)&&near(r[1].rot,-.08),'full wind-up squashes and leans back');
  h.assert(near(r[2].rot,.16)&&near(r[2].sy,1.096),'heavy strike stretches and leans forward');
  h.assert(r[3].sx===1&&r[3].rot===0,'identity after the strike');
  await h.ev(()=>{G.atkAnim=.3;G.heavy=true});await h.step(1,0);await h.shot('windup');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t7`
Expected: `FAIL t7` (`heroXform is not defined`).

- [ ] **Step 3: Implement** the Interfaces block.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t7 PASS. Open `$CHECKS/shots/t7-windup.png`: hero visibly leaning back and squashed, feet still on the ground line.

- [ ] **Step 5: Change log and commit**

Change log: `- Hero swings get anticipation and follow-through: squash and lean back on wind-up, stretch and lean in on the strike (stronger on the heavy).`
Commit: `- Add hero squash and stretch` plus the attribution lines.

---

### Task 8: Camera zoom punch and slow-mo

**Files:**
- Create (outside repo): `$CHECKS/checks/t8.js`
- Modify: `docs/index.html` (`G`, `fxTick`, `render`, hero hit and kill block, `die`)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: `FX`, `motionK`, `fxTick`, `G.slow` (Task 1); heavy hit point (Task 6).
- Produces:
  - `G.zoom` (extra scale, 0 at rest) added to `G`.
  - `function zoomPunch(a)` sets `G.zoom=Math.max(G.zoom,a*motionK)`.
  - `fxTick`: `G.zoom*=Math.exp(-FX.zoomDecay*raw); if(G.zoom<.001)G.zoom=0`.
  - `render`: right after the shake translate and before `World.draw`, if `G.zoom>0` scale by `1+G.zoom` about `(HX+90, GY-50)`. The HUD is drawn after `c.restore()`, so it never zooms.
  - Triggers (values from the shared table): heavy hit `zoomPunch(.03)`, crit `zoomPunch(.05)`, kill `zoomPunch(.04)`, boss kill `zoomPunch(.1)` and `G.slow=FX.slowBoss`; a crit that kills sets `G.slow=Math.max(G.slow,FX.slowCritKill)`.
  - `die()`: also `G.zoom=0`.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t8.js`**

```js
module.exports=async h=>{
  const z=await h.ev(()=>{G.zoom=0;zoomPunch(.05);const a=G.zoom;G.stop=0;G.slow=0;step(.1);return [a,G.zoom]});
  h.assert(z[0]===.05,'zoom punch sets zoom');h.assert(Math.abs(z[1]-.05*Math.exp(-.6))<1e-6,'zoom decays at rate 6');
  const i=await h.spawn({boss:true,x:200,hp:1});
  const b=await h.ev(i=>{const e=G.enemies[i];e.x=HX+90+e.size*14;e.cd=99;G.hp=1e6;G.atkT=0;S.stats.crit=0;stats=calc();
    for(let k=0;k<120&&!e.dead;k++)update(1/60);return [G.slow,G.zoom]},i);
  h.assert(b[0]===.9,'boss kill starts .9 s slow-mo');h.assert(b[1]>=.1-1e-9,'boss kill zooms');
  await h.step(1,0);await h.shot('boss-kill');
  h.assert(await h.ev(()=>{die();return G.zoom===0&&G.slow===0}),'die clears zoom and slow-mo');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t8`
Expected: `FAIL t8` (`zoomPunch is not defined`).

- [ ] **Step 3: Implement** the Interfaces block.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t8 PASS. Open `$CHECKS/shots/t8-boss-kill.png`: world zoomed in slightly, HUD unscaled and sharp.

- [ ] **Step 5: Change log and commit**

Change log: `- Camera: zoom punch on heavy hits, crits and kills; slow-mo on boss kills (0.9 s) and killing crits (0.3 s). HUD never zooms; gentler with reduced motion.`
Commit: `- Add camera zoom punch and slow-mo` plus the attribution lines.

---

### Task 9: Walking dust and speed lines

**Files:**
- Create (outside repo): `$CHECKS/checks/t9.js`
- Modify: `docs/index.html` (`G`, `update`, `drawFx`, dash start from Task 6)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: `spawnFx`, `drawFx`, `FX.fxMax` (Task 2); `G.walk`, `G.hx`.
- Produces:
  - `G.dustT:0`, `G.streakT:0` added to `G`.
  - In `update`, while `G.walk` and not dead: every .16 s `spawnFx('dust',HX+G.hx-6+rnd(-4,4),GY-2,{vx:-70,vy:-10})`; every .12 s `spawnFx('streak',W+10,rnd(GY-120,GY-15),{vx:-420,size:rnd(24,50)})`. Walking speed is 70 px/s, so dust stays planted on the ground as the world scrolls.
  - Dash start (Task 6): replace the dash `burst` with 5 `dust` puffs at the hero's feet, `vx:rnd(-60,-20)`.
  - `drawFx` kinds: `dust` is a filled circle, radius 3→8 over life, colour `#d9c9a5`, alpha .5→0. `streak` is a horizontal line of length `size`, width 2, white, alpha .18 fading to 0 in the last 30% of life.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t9.js`**

```js
module.exports=async h=>{
  const w=await h.ev(()=>{G.fx.length=0;for(let k=0;k<60;k++)step(1/60);return {dust:G.fx.filter(f=>f.kind==='dust').length,streak:G.fx.filter(f=>f.kind==='streak').length}});
  h.assert(w.dust>=3&&w.streak>=3,'walking makes dust and streaks');
  await h.shot('walking');
  const i=await h.spawn({x:HX+90,hp:1e6});
  const s=await h.ev(i=>{G.enemies[i].cd=99;G.hp=1e6;for(let k=0;k<120;k++)step(1/60);G.fx=G.fx.filter(f=>f.kind==='streak');const n=G.fx.length;for(let k=0;k<30;k++)step(1/60);return [n,G.fx.filter(f=>f.kind==='streak').length]},i);
  h.assert(s[1]<=s[0],'no new streaks while fighting');
  const cap=await h.ev(()=>{G.enemies.length=0;for(let k=0;k<3600;k++)step(1/60);return [G.fx.length,G.parts.length]});
  h.assert(cap[0]<=120&&cap[1]<=200,'fx and particles stay capped over a minute');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t9`
Expected: `FAIL t9` (`walking makes dust and streaks`).

- [ ] **Step 3: Implement** the Interfaces block.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t9 PASS. Open `$CHECKS/shots/t9-walking.png`: dust at the hero's feet, faint streaks, not noisy.

- [ ] **Step 5: Change log and commit**

Change log: `- Movement feel: footstep dust and faint speed lines while walking; dust puffs on the dash.`
Commit: `- Add walking dust and speed lines` plus the attribution lines.

---

### Task 10: New-record flash and 100 m milestone toasts

**Files:**
- Create (outside repo): `$CHECKS/checks/t10.js`
- Modify: `docs/index.html` (`G`, `update`)
- Modify: `docs/game-design.md`

**Interfaces:**
- Consumes: `toast`, `burst`, `sfx` (Task 5).
- Produces:
  - `G` fields: `bestStart:S.best||0` (best distance when the page loaded), `recordDone:false`, `nextMile:(Math.floor(S.dist/100)+1)*100`.
  - In `update`, skipped in practice, after distance moves:
    - Record: `if(!G.recordDone&&G.bestStart>0&&G.dist>G.bestStart)` → `G.recordDone=true; toast("NEW RECORD!","#ffd95a"); burst(HX,GY-60,"#ffd95a",30); sfx("record")`. Compare with `G.bestStart`, never `S.best` (the loop raises `S.best` every frame).
    - Milestone: `if(G.dist>=G.nextMile)` → unless the record fired this frame or `G.nextMile%500===0` (boss toast owns those), `toast(G.nextMile+" m","#ffe2a0")` and `burst(HX,GY-60,"#ffe2a0",10)`; then `G.nextMile+=100`. `die()` does not reset `G.nextMile`, so walking back over a milestone after a death does not repeat it.

- [ ] **Step 1: Write the failing check `$CHECKS/checks/t10.js`**

```js
module.exports=async h=>{
  const t=()=>h.ev(()=>document.querySelector('#toast').textContent);
  await h.ev(()=>{G.bestStart=50;G.recordDone=false;G.dist=49.95;G.nextMile=100;document.querySelector('#toast').textContent=''});
  await h.step(10);h.assert(await t()==='NEW RECORD!','record flash once past the best');
  await h.shot('record');
  await h.ev(()=>{G.dist=99.95;document.querySelector('#toast').textContent=''});await h.step(10);
  h.assert(await t()==='100 m','toast at 100 m');h.assert(await h.ev(()=>G.nextMile)===200,'next milestone 200');
  await h.ev(()=>{G.dist=499.95;G.nextMile=500;document.querySelector('#toast').textContent=''});await h.step(10);
  h.assert(await t()==='','no milestone toast on a boss distance');
  await h.ev(()=>{G.dist=560;G.nextMile=600;die();G.dead=0;G.nextBoss=1e9;G.hp=stats.maxHp;document.querySelector('#toast').textContent='';G.dist=499.95});await h.step(10);
  h.assert(await t()===''&&await h.ev(()=>G.nextMile)===600,'no repeat after dying');
  await h.open('?practice='+await h.ev(()=>RIG.manifest.enemies.small[0]));
  await h.ev(()=>{G.bestStart=1;G.recordDone=false;G.dist=99.95;G.nextMile=100;document.querySelector('#toast').textContent=''});await h.step(10);
  h.assert(await t()==='','no goal toasts in practice');
};
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node $CHECKS/run.js t10`
Expected: `FAIL t10` (`record flash once past the best`).

- [ ] **Step 3: Implement** the Interfaces block.

- [ ] **Step 4: Run it to verify it passes**

Run: `node $CHECKS/run.js all`
Expected: t1-t10 PASS. Open `$CHECKS/shots/t10-record.png`: gold "NEW RECORD!" toast, readable, not covering the HP or XP bar.

- [ ] **Step 5: Change log and commit**

Change log: `- Goal pops: "NEW RECORD!" flash when passing the best distance; a toast every 100 m (not on boss distances, not repeated after a death, not in practice).`
Commit: `- Add record flash and 100 m milestone toasts` plus the attribution lines.

---

### Task 11: Whole-game pass, performance check and design doc status

**Files:**
- Create (outside repo): `$CHECKS/checks/t11.js`
- Modify: `docs/game-design.md` (Proposed next steps item 4 and 6 status), `docs/superpowers/specs/2026-12-18-combat-spectacle-design.md` (status notes)

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Write the check `$CHECKS/checks/t11.js`**

```js
module.exports=async h=>{
  for(let n=0;n<3;n++)await h.spawn({x:200+n*40,hp:400});
  const ms=await h.ev(()=>{G.hp=1e6;const t0=performance.now();for(let k=0;k<120;k++){step(1/60);render()}return (performance.now()-t0)/120});
  console.log('  avg step+render ms',ms.toFixed(2));h.assert(ms<16,'3 enemies: under 16 ms per frame (headless, no GPU)');
  await h.ev(()=>{window.__paused=false});
  for(const s of['a','b','c','d']){await h.page.waitForTimeout(1500);await h.shot('play-'+s)}
};
```

- [ ] **Step 2: Run the full suite**

Run: `node $CHECKS/run.js all`
Expected: t1-t11 PASS, average frame cost printed under 16 ms. Open all four `t11-play-*.png` shots and check the hero, enemies, HUD and effects read clearly at 390x844.

- [ ] **Step 3: Update docs**

- `docs/game-design.md` Proposed next steps: item 4 gets `Steps 1-5 of the selected scope are built (2026-12-18); still proposed until the owner confirms the feel.` Item 6 gets `Built; awaiting owner review.` Do not move anything to Decided.
- Spec "Status notes": add a line that the selected scope steps 1-5 are built, and list anything left out.
- Change log: `- Combat spectacle selected scope built (impact, sound, dash combo, squash and stretch, camera, dust, XP bar, goal pops); awaiting owner review.`

- [ ] **Step 4: Commit and push**

```bash
cd /home/user/onward && git add docs/game-design.md docs/superpowers/specs/2026-12-18-combat-spectacle-design.md && git commit -m "- Mark combat spectacle scope as built, awaiting review

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Hpw3cPtpRaxj7hLENGMMRo" && git push origin claude/brave-gauss-9fm833
```
Expected: push succeeds; PR #33 shows the new commits.

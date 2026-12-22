# Dynamic Music Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generated backing music that follows biome, boss and fight state, with separate music and sound-effect mutes.

**Architecture:** `music.js` holds pure logic (state, palettes, boss themes, bar scheduling returning note events) and a thin player that turns events into Web Audio nodes on a look-ahead timer. `audio.js` keeps sound effects, the heartbeat and the iOS session handling, and gains the two mute flags. Music has its own gain node.

**Tech Stack:** Web Audio, classic scripts (no build), Playwright bot in `tests/bot.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-21-dynamic-music-design.md`

## Global Constraints

- No audio files, dependencies or build step. Only new source file is `src/game/music.js`, loaded after `audio.js` in `index.html`.
- Audio only: no visual, timing or balance change. Music never reads or writes gameplay state.
- Keep the iPhone audio-session code in `audio.js` unchanged.
- Mute state lives outside the campaign save. Legacy key `onward_mute` migrates to both new mutes.
- Comments explain why. Commit messages short, bulleted. Verify at 390x844, no console errors.

## Review Focus

- Practice mode (no distance, no biome mods): music must still play something sane, no exceptions from `worldRig`.
- Legacy `onward_mute=1` (the bot sets it): both mutes start on, no audio context needed, no errors.
- Tab hidden, pause, or `AC.state!=="running"`: scheduler must not pile up queued notes or throw.
- Distances past 14,000 m and route tiers: biome index wraps, boss themes still resolve, no NaN frequencies.
- Death mid-boss or a boss that vanishes: music returns to fight/explore on the next bar, never sticks in boss state.

---

### Task 1: Separate music and SFX mutes

**Files:** Modify `src/game/audio.js`, `index.html` (menu), `styles/game.css` only if the buttons need it. Test: `tests/bot.mjs` scenario `mute`.

**Interfaces:**
- Produces: globals `sfxMuted: boolean`, `musicMuted: boolean`; `anySound(): boolean`; keys `onward_mute_sfx`, `onward_mute_music` ("1"/"0"). `sfx()` checks `sfxMuted`. Buttons `#sfxMute` and `#musicMute` replace `#mute`.

- [ ] **Step 1:** Add scenario `mute` with assertions: legacy `onward_mute=1` gives `sfxMuted&&musicMuted`; with no keys both false; clicking `#musicMute` sets only `musicMuted` and persists `onward_mute_music="1"`; `#sfxMute` likewise; `localStorage.onward_v1` unchanged by either.
- [ ] **Step 2:** Run `node tests/bot.mjs mute`; expect FAIL (buttons missing).
- [ ] **Step 3:** In `audio.js` replace `muted` with the two flags (read legacy key once when the new keys are absent); `audioOn()` and the silent `<audio>` keep-alive run when `anySound()`; `sfx()` and the heartbeat use `sfxMuted`. Labels "SFX ON/OFF" and "MUSIC ON/OFF" in the ⋯ menu.
- [ ] **Step 4:** Run `node tests/bot.mjs mute smoke`; expect pass.
- [ ] **Step 5:** Commit "split mute into music and sfx".

### Task 2: Music logic (pure, no audio nodes)

**Files:** Create `src/game/music.js`; modify `index.html` (script tag after `audio.js`). Test: scenario `musicLogic`.

**Interfaces:**
- Produces: `musicIntensity(): "explore"|"fight"|"boss"|"phase2"|"final"|"kill"` from `G` (boss alive, `boss.p2||boss.phase===2`, boss hp ≤ 20%, kill-cam, enemies present); `biomeAt(dist): string` (same index formula as `biomeMod`, wraps); `PALETTES: {[biomeName]: {root:number(Hz), mode:number[](semitones), bpm:number, timbre:string}}` with all 12 biome names; `bossTheme(id:string): {motif:number[](scale degrees, length 8), bpmOffset:number, modeShift:number}` deterministic from a string hash.
- Constants (levels, tempos, scales) sit at the top of the file as tunables.

- [ ] **Step 1:** Scenario asserts: every name in `worldRig.biomes` has a palette; `biomeAt(0)` is Emerald Meadows and `biomeAt(1440)===biomeAt(0)`; `bossTheme(id)` is identical on repeat calls and differs for at least 20 of the 27 boss ids; no NaN anywhere; `musicIntensity()` is `explore` with no enemies, `fight` with a normal foe, `boss` with a boss, `phase2` at 50%, `final` at 20%, in Practice too.
- [ ] **Step 2:** Run `node tests/bot.mjs musicLogic`; expect FAIL.
- [ ] **Step 3:** Implement the signatures above. Starting palettes per spec (Meadows major pentatonic/plucked, Frostpeak lydian/bells, Cinder Wastes phrygian/heavy, Hollow Sun tritone drone); pick the other eight to suit their descriptions in `docs/game-design.md`.
- [ ] **Step 4:** Run `musicLogic`; expect pass.
- [ ] **Step 5:** Commit "add music state and palettes".

### Task 3: Bar scheduler and layers

**Files:** Modify `src/game/music.js`. Test: scenario `musicBars`.

**Interfaces:**
- Consumes: Task 2 functions.
- Produces: `musicBar(state:{intensity,biome,boss:string|null,bar:number}): Array<{at:number(beats from bar start), layer:"pad"|"bass"|"drum"|"arp"|"lead", freq:number, dur:number, vol:number}>`. Layers present per intensity follow the spec (explore pad+bass; fight +drums; boss +arp; phase2 +lead and faster; final bass only; kill empty).

- [ ] **Step 1:** Scenario asserts: layer sets per intensity as above; all `at` in [0,4); freq finite and >0; same inputs give same events; boss bars use the boss motif; `final` has no drum, arp or lead.
- [ ] **Step 2:** Run `musicBars`; expect FAIL.
- [ ] **Step 3:** Implement `musicBar` (4/4, one bar). Drum kinds are noise/tone hits chosen by `freq` ranges in constants.
- [ ] **Step 4:** Run `musicBars`; expect pass.
- [ ] **Step 5:** Commit "generate music bars".

### Task 4: Player and wiring

**Files:** Modify `src/game/music.js`, `src/game/audio.js` (`musicTick` loses the boss pulse, keeps heartbeat). Test: scenario `musicPlay` plus an offline render check.

**Interfaces:**
- Consumes: `musicBar`, `AC`, `NOISE`, `tone`/`noise` style helpers, `musicMuted`.
- Produces: `musicUpdate(dt:number): void` called from `musicTick`; master `musicGain` node; kill and boss-intro stingers on the next beat.

- [ ] **Step 1:** Scenario with a stub `AC` (records `currentTime` and scheduled notes): asserts at most ~2 bars are queued ahead; nothing scheduled when `musicMuted` or `AC.state!=="running"`; intensity change lands on the next bar line, not mid-bar; biome change after 120 m crossing lands on a bar line; `musicGain` is 0 when muted; a second call in the same frame schedules nothing new. Add a small script `tests/render-music.mjs` that renders 16 bars per intensity through `OfflineAudioContext` and fails on silence or peak above 1.0.
- [ ] **Step 2:** Run both; expect FAIL.
- [ ] **Step 3:** Implement the look-ahead player: tempo from palette plus boss offset; game-clock `dt` drives it so hit-stop and slow-mo drag the music as they do now. Death or boss removal returns to fight/explore on the next bar.
- [ ] **Step 4:** Run `node tests/bot.mjs musicPlay` and the render script; expect pass. Then run the full `node tests/bot.mjs` for regressions.
- [ ] **Step 5:** Commit "play dynamic music".

### Task 5: Docs and phone check

**Files:** Modify `docs/game-design.md`, `tests/README.md`.

- [ ] **Step 1:** Add a dated entry under audio in `docs/game-design.md` with Decided (separate mutes, synthesised, layered intensity), Proposed (palette choices, tempos, levels) and Open (volume slider, hand-tuned World Colossal themes). Mark as "not heard by the builder, tune by ear".
- [ ] **Step 2:** List the new scenarios in `tests/README.md`.
- [ ] **Step 3:** Load at 390x844, confirm no console errors and the ⋯ menu shows both toggles; screenshot it.
- [ ] **Step 4:** Commit "document dynamic music".

## Self-Review

Spec coverage: engine, intensity states, biome palettes, boss themes, split mutes with migration, reduced-effects unchanged, iOS code untouched are all covered by Tasks 1 to 4; open items go in Task 5.

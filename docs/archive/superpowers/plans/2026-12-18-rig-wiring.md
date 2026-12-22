# Rig Wiring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Draw the hero and enemies from the rig in the game, with a LOOK tab to choose body, head, weapon, shield, helmet, armour and accessory from whatever the rig contains.

**Architecture:** `tools/assemble.py` writes `docs/rig/rig/manifest.json` (character IDs and which slots each can fill). The game fetches the manifest, `master.json` and each needed `rig.json` and parts PNGs, and composes layers with a JS port of the `view.html` bone logic. `drawHero`/`drawEnemy` stay as fallback.

**Tech Stack:** Plain JS canvas in `docs/index.html` (no build), Python 3 + Pillow tools in `docs/rig/tools/`, Playwright (preinstalled) for manual verification only.

**Spec:** `docs/superpowers/specs/2026-12-18-rig-wiring-design.md`

## Global Constraints

- `docs/` is the Pages root; single file `docs/index.html`, no build step, no dependencies.
- New file allowed: `docs/rig/rig/manifest.json` only (generated). No other new files besides this plan and the spec.
- Test at 390x844 portrait; console must show no errors.
- Cosmetic only: no stat changes, Gear tab and `S.eq` untouched.
- Do not edit rig art, `locks.json`, or characters 01-18.
- Hardcode no character IDs except enemy goblins `13_horned_goblin`, `14_mohawk_goblin`, `15_spotted_goblin`, and the default hero `19_samurai`.
- Update `docs/game-design.md` (Proposed section, not Decided) with each task that changes behaviour.
- Commit messages: short bullets, ending with the attribution lines the session specifies.

## Review Focus

- Manifest stale or listing a missing file: `validate.py` must fail, game must fall back to `drawHero`.
- Saved loadout references a character that no longer exists: drop that slot to the default, no crash.
- Slow or failed PNG load (offline, 404): game keeps running with the code-drawn hero until ready.
- Long weapon or wide helmet from another family clipping or leaving the canvas: renderer sizes from the layers' extent, not a fixed box.
- Rapid tab scroll with 20+ characters: thumbnails render lazily and are cached once.

---

### Task 1: Manifest generator and stale check

**Files:**
- Modify: `docs/rig/tools/assemble.py` (add `manifest()`, call it from `build()`)
- Modify: `docs/rig/tools/validate.py` (add check)
- Create (generated): `docs/rig/rig/manifest.json`

**Interfaces:**
- Produces `manifest.json`: `{"version":1,"characters":["01_crown_sword",...],"slots":{"body":[ids],"head":[ids],"weapon":[ids],"shield":[ids],"helmet":[ids],"armour":[ids],"accessory":[ids]}}`. `body` lists every character; each other slot lists characters whose `rig.json` `parts` contains that key. IDs sorted.
- Produces `assemble.manifest() -> dict`.

- [ ] **Step 1: Failing check.** In `validate.py` add: `manifest.json` exists, equals `assemble.manifest()`, and every character it lists has `rig.json` plus a PNG for each part key. Message: `manifest stale (run tools/assemble.py)`.
- [ ] **Step 2:** From `docs/rig/` run `python tools/validate.py`. Expected: FAIL with `manifest stale`.
- [ ] **Step 3:** Implement `manifest()` in `assemble.py` and write the file in `build()` with `json.dumps(..., indent=1)`.
- [ ] **Step 4:** Run `python tools/assemble.py && python tools/validate.py`. Expected: no issues; `manifest.json["slots"]["shield"]` includes `17_grey_knight`, `body` has 19 entries. Delete a listed part PNG temporarily and confirm validate fails, then restore it.
- [ ] **Step 5: Commit** `assemble.py`, `validate.py`, `manifest.json`. Do not commit regenerated PNG/index changes unless git shows they differ for a reason; if `assemble.py` rewrites unrelated outputs, commit only the manifest and tools.

### Task 2: JS rig renderer and hero swap

**Files:**
- Modify: `docs/index.html` (new `/* ============ rig ============ */` section before the render section; hero call site in `render()`)

**Interfaces:**
- Produces `RIG = {ready:false, master, manifest, chars:{}, imgs:{}}`.
- Produces `async function rigInit()`: fetch `rig/rig/manifest.json` and `rig/rig/master.json`, set `RIG.ready=true` when the default loadout's images are loaded; on any failure leave `ready=false` (game uses `drawHero`).
- Produces `rigLoad(id) -> Promise` (fetch `rig/characters/<id>/rig.json`, preload its parts PNGs, cached).
- Produces `rigDraw(c, x, y, scale, loadout, opts)` with `loadout={body, head, weapon, shield, helmet, armour, accessory}` (IDs or null/"none") and `opts={clip:"idle"|"walk"|"strike", t:seconds, face:"open"|"closed"|"wide", armed:true, flip:false}`. Draws with ground point at (x,y), 1 logical unit = `scale` px; `flip` mirrors for left-facing.
- Produces `rigExtent(loadout) -> [l,t,r,b]` in logical units (union of layer corners, as `view.html` does).

- [ ] **Step 1: Port.** Implement `rigDraw` as the same algorithm as `rig/tools/view.html` `draw()`: bone chain with `amp*amplitude_deg` per clip (`amp=sin(2π t/seconds)`), draw order from `master.draw_order`, `hand_right`→`hand_grip` swap when a weapon is held, `states.unarmed` hides weapon, head swap carries `face_<expr>_*`, weapon rest rotation used for `hand_grip`. Draw images at `anchor` offset with size in logical units (images are 4x, scale by `scale`).
- [ ] **Step 2: Wire hero.** In `render()`, if `RIG.ready` call `rigDraw(c,HX,GY,1.6*K,S.look,{clip: G.atkAnim>0?"strike":G.walk?"walk":"idle", t:G.t})` else `drawHero(...)`. `K` converts rig logical units to the hero's current on-screen height (hero ≈ 100px tall at `s:1.6`; pick K so the samurai matches that height). Keep hurt filter and death rotation.
- [ ] **Step 3: Verify.** Playwright script (scratchpad, not committed) at 390x844: load page, wait for `RIG.ready`, assert no console errors and a screenshot of the hero. Also render `19_samurai` armed idle via `rigDraw` onto an offscreen canvas at scale 4 and compare its alpha bounding box with `assembled.png` (within 2px). Look at the screenshot.
- [ ] **Step 4: Fallback test.** Block `manifest.json` in Playwright (`route.abort`), reload: expect `drawHero` hero visible, no crash.
- [ ] **Step 5: Commit** `index.html`.

### Task 3: LOOK tab and persistence

**Files:**
- Modify: `docs/index.html` (tab button + `#look` page, `renderLook()`, `S.look` in `fresh()`/`load`)

**Interfaces:**
- Consumes: `RIG`, `rigLoad`, `rigDraw`, `rigExtent` from Task 2.
- Produces `S.look` = loadout object, default `{body:"19_samurai", head:"19_samurai", weapon:"19_samurai", shield:null, helmet:null, armour:null, accessory:null}`; saved in `KEY` localStorage via existing `save()`. `lookSanitize(S.look)` replaces IDs not in `manifest.slots[slot]` by the default (or null for optional slots).
- Produces `renderLook()` building one `.grow` row per slot present in `manifest.slots` with at least one character (rows: Body, Head, Weapon, Shield, Helmet, Armour, Accessory), reusing `.strip`/`.card` styles. Optional slots (weapon, shield, helmet, armour, accessory) start with a `✕` none card, as in Gear.

- [ ] **Step 1:** Add third tab `<button class="tab" data-p="look">LOOK</button>` and `<div id="look" class="page">`; tab handler already toggles by `data-p`.
- [ ] **Step 2:** `renderLook()` card thumbnails: render one 132x156 canvas per (slot,id) with only that slot varied from the current loadout, framed via `rigExtent`, cached in a `lookIcons` map keyed `slot|id|loadoutKey` (cache body/head thumbs per id only; thumbnails drawn lazily on first visible render via `IntersectionObserver`).
- [ ] **Step 3:** Click handler sets `S.look[slot]`, `save()`, re-renders. A body change does not reset other slots.
- [ ] **Step 4: Verify** at 390x844: open LOOK, screenshot; pick `08_blue_hair` body and `17_grey_knight` head and `05_mace` weapon, confirm the hero in-game changes, reload page and confirm it persists. Corrupt `S.look` in localStorage with a fake ID and reload: expect default loadout, no console error.
- [ ] **Step 5: Commit** `index.html`.

### Task 4: Goblin enemies

**Files:**
- Modify: `docs/index.html` (`makeEnemy`, `drawEnemy` branch)

**Interfaces:**
- Consumes: `rigDraw`, `rigLoad`.
- Produces: each enemy gets `rig` = one of the three goblin IDs (random at spawn, saved nowhere). `drawEnemy` uses `rigDraw(c, 0, 0, K*e.size, {body:e.rig,head:e.rig,weapon:e.rig}, {clip: e.dead>0?"idle":"walk", t:t+e.seed, flip:true})` when `RIG.ready` and its images are loaded, otherwise the existing code-drawn enemy. Hue variation: `c.filter="hue-rotate(<e.hue>deg)"` with small range so goblins stay green-ish, applied per enemy; keep size, hurt flash, death scale, HP bar and boss scaling unchanged.

- [ ] **Step 1:** Preload the three goblins in `rigInit`. Assign `e.rig` in `makeEnemy`.
- [ ] **Step 2:** Branch in `drawEnemy`. Replace the old `type` variants for display only; leave `type` and stats intact.
- [ ] **Step 3: Verify** at 390x844: run until an enemy and a mini-boss appear (`G.dist` can be set from the console); screenshot hero versus goblin; confirm feet sit on `GY`, size reads correctly, hurt flash and death animation work, no console errors.
- [ ] **Step 4: Commit** `index.html`.

### Task 5: Docs for other agents

**Files:**
- Modify: `docs/rig/AGENTS.md` (new "Game wiring" section), `docs/rig/README.md` (mention manifest), `docs/CLAUDE.md` (rule 8: "Rig characters appear in the game via `rig/rig/manifest.json`; after changing `docs/rig/characters/` run `tools/assemble.py` and `tools/validate.py`"), `CLAUDE.md` (repo map: rig is now wired, manifest, LOOK tab, goblins for enemies), `docs/game-design.md` (Proposed: Look tab cosmetic only, slots from rig, goblin enemies, fallback; Open: tie looks to gear; remove stale "not yet wired" line).

- [ ] **Step 1:** Make the edits above. The AGENTS.md section states: what a new character must contain to show up (a `rig.json` + parts, passing `validate.py`), that slots appear automatically, that `manifest.json` is generated (never hand-edit), where the game renderer lives (`rigDraw` in `docs/index.html`), and the enemy goblin IDs.
- [ ] **Step 2: Verify** by re-reading all four docs for contradictions (grep for "not wired" and "not yet wired" and fix).
- [ ] **Step 3: Commit.**

### Task 6: Rig characters only (remove code-drawn characters)

Owner decision 2026-12-18: hero and enemies are drawn ONLY from rig characters. Do not edit anything under `docs/rig/`.

**Files:**
- Modify: `docs/index.html`, `docs/game-design.md`

**Interfaces:**
- Consumes: `rigDraw`, `RIG`, `rigExtent`, `RIG_K`, `lookSanitize`, `renderLook` from Tasks 2-4.
- Produces: no `drawHero`, `drawEnemy`'s code path, `CHARS`/`renderChar`, `STYLE` part helpers used only by them, `#generator`, `#sheet`, genExport and gallery code left in the file. `drawEnemy(c,e,t,noBar)` draws the rig goblin only; if the rig is not ready yet it draws nothing for that character (hero and enemies pop in once loaded; HUD and world still run).

- [ ] **Step 1:** Delete the code-drawn hero (`drawHero` and helpers used only by it), code-drawn enemies (`CHARS`, `renderChar`, shared part helpers/`STYLE` used only by them), and the `#generator` / `#sheet` / gallery / genExport dev pages. Grep for every remaining caller before deleting each; keep anything still used by the world, HUD, background or UI.
- [ ] **Step 2:** Gear tab cards used `makeIcon` (drawHero with the item). Replace with a simple icon per slot (emoji or small canvas glyph for Head, Body, Legs, Weapon) tinted by the item's rarity colour, keeping the existing card layout, rarity borders, `new` badge and stat text. Gear stats, drops and `S.eq` are unchanged.
- [ ] **Step 3:** `render()`: when the rig is not ready, skip drawing the hero and enemies (no fallback). Keep hurt filter, death rotation, shadow, HP bars. Remove the `code` arg and `RIG_ENEMIES`-style bypass added in Task 4.
- [ ] **Step 4: Verify** at 390x844: game runs with hero and goblins, LOOK tab works, Gear tab shows icons, no console errors on a 20 s run plus a boss spawn; `grep -n "drawHero\|renderChar\|CHARS\|#generator\|#sheet" docs/index.html` prints nothing. Block `manifest.json` in Playwright: the game keeps running with no characters drawn and no crash.
- [ ] **Step 5:** Update `docs/game-design.md` (the code-drawn fallback and generator lines in Proposed are removed; Decided already states rig-only). Commit.

### Final check

- [ ] Do NOT touch `docs/rig/` (another agent edits it). Prove auto-discovery on a scratch copy outside the repo: copy `docs/` to the scratchpad, copy `characters/19_samurai` to `characters/99_test` there (set `"id":"99_test"` in its rig.json), add it to that copy's `manifest.json` lists, serve the copy and confirm `99_test` appears in LOOK rows and renders. Repo files are not changed by this check.
- [ ] Run `python tools/validate.py` once more; full 390x844 screenshot pass; push branch and open PR.

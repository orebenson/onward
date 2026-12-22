# Combat spectacle: design and plan (draft for walkthrough)

Status: **draft, updated after the owner interview (2026-12-18).** Owner answers are listed below. Nothing moves to `game-design.md` Decided until the owner confirms the whole plan.

## Why

Combat is automatic, so watching it is the whole game. Today it is boring to watch (owner, 2026-12-18). Automatic combat has to be visually striking to be worth watching.

## What it looks like today (from `index.html`)

- The hero walks until an enemy is in reach, stops dead at x=95, and plays one 0.28 s `strike` per attack. Enemies walk up and stand still facing the hero. At most 3 enemies, fought one at a time.
- Hit feedback is a 0.12 s white flash, 4 white dots and a floating number. Screen shake only fires when the hero is hit.
- A dead enemy plays no death animation: it idles for 0.6 s with a colour burst, then vanishes.
- The camera is fixed. No hit-stop, knockback, weapon trail, impact flash or sound.
- The rig only has three clips (`idle`, `walk`, `strike`), so any extra motion has to come from code (moving, rotating and squashing the whole drawn character), not new animation.

## Goals

- A kill feels like an event: weight, impact, a clear payoff.
- Fights have rhythm and variety (combos, packs, boss telegraphs), not one swing repeated.
- Still fully automatic, still the rig art, still a single file with no build step.
- Runs smoothly on a mid-range phone at 390x844.

## Non-goals (for this plan)

- Player-controlled combat, new stats, loot, new rig clips. Dragons and other non-humanoid enemies need a new enemy rig: later, separate work.
- Changing balance (damage, HP, spawn rates). Timings change, numbers do not.

## Status notes (2026-12-18)

- Phase 1 (impact effects and sound) is **built** (2026-12-18), together with the dash, 3-hit combo and retreat from Phase 2, and awaits the owner's review. Notes: knockback is a drawn offset (enemy spacing and hit checks are unchanged); light hits have no hit-stop (snappy), finishers 70 ms, crits 100 ms, kills 120 ms; the finisher does not deal extra damage (balance unchanged). The dash is short against melee enemies (about 20 px), because they already stand at weapon range; it is longer against shooters. Fx helpers `impact(x,y,power)`, `slowmo(t,scale)`, `hitstop(t)`, `zoomPunch(x,y,z)`, `slash(...)` and `sfx(name)` are top-level, for special moves later.
- Earlier: Phase 1 was parked while basic combat was fixed.
- Fixed instead: enemies stopped too close to the hero before the hero swung, and enemies never swung their weapon. Enemies now stop at `eRange` (78 + 14 x size px) and swing with the `strike` clip (hit lands at 45% of the swing, like the hero); the hero starts its swing 22 px earlier.
- A temporary UPDATE button (bottom right of the game view) reloads with `?r=<time>` and bypasses the cache for rig files. Remove it once caching is sorted.

## Owner answers (interview, 2026-12-18)

- **Tone:** mix. Light hits stay snappy; combo finishers, crits and bosses land heavy.
- **Enemy flow:** packs plus big singles.
- **Big moments:** full cinematic (slow-mo, zoom punch, flash on crits, kills and boss moments).
- **Sound:** yes, in Phase 1 (synthesised, no audio files).
- **Enemies:** the goblins are wrong: no variety, not threatening, weak art. Replace them with fantasy monsters, rival soldiers and an undead horde, built in the rig from existing donors. First round: 3 small and 1 big. Dragons and similar may need an enemy rig later.
- **Layout:** enemies always stay to the right of the hero (no flanking from behind).
- **Hero motion:** the hero dashes in, attacks (a combo) and retreats. Try this first; the owner will give tips to improve it.
- **Special moves:** certain stat combinations unlock special moves that fire occasionally during combat.
- **Pack behaviour:** not decided. Start simple: enemies rush in with a visible wind-up.
- **Big enemies:** ground slam and charge, both telegraphed.
- **Build order:** new enemies first.

## Approaches

**A. Impact juice only.** Add hit-stop, knockback, impact flashes, a slash arc, scaled shake and a proper death animation to the current one-on-one loop.
Cheapest and safest. But the fight is still two characters standing still, so it gets a punchier version of the same boredom.

**B. Juice plus choreography (recommended).** A, plus a change to how fights move: the hero lunges into enemies, chains a 3-hit combo, enemies arrive in packs and get cut through, enemies telegraph their attacks, and the camera reacts to big moments.
Fixes the "standing still" problem, which A cannot. More work and more tuning.

**C. Skill cinematics.** A or B, plus periodic ultimate moves (full-screen slash, slow-mo, zoom).
Very striking, but it implies new abilities, which is a bigger design decision. Park it until B is judged.

Recommendation: A first as the foundation, then the choreography half of B. Revisit C after seeing it.

## Selected scope and build order (owner picks from the engagement checklist, 2026-12-18)

Picked: hit-stop/shake/flash/knockback, death animation and kill burst, crit and damage number pop, hero dash with 3-hit combo and retreat, wind-up squash and stretch, walking dust and speed lines, camera zoom punch and slow-mo, synthesised sound, XP pop on kill, new record flash, next-100 m milestone toasts.

Not picked, so out of scope for now: packs and boss telegraphs, special moves, stat-unlock glow, bestiary, quests, gold currency, gear drops, rebirth, daily chest, offline rewards.

Build order (each step is playable and checked before the next; maps onto the phases below):

1. **Impact** (Phase 1): hit-stop, scaled shake, flash, knockback, death animation and kill burst, crit and damage number pop, XP pop (a floating +XP number on kill) and an XP bar. Check: Playwright frame sequence (hit, crit, kill) and frame time with 3 enemies at 390x844.
2. **Sound** (Phase 1 audio): synthesised hit, crit, kill and level-up, mute toggle, starts on first tap.
3. **Choreography** (Phase 2): dash, 3-hit combo (light, light, heavy) and retreat, wind-up squash and stretch, weapon trail only if cheap. Hit-stop on the heavy hit is longer. Agility speeds the rhythm; it does not add hits.
4. **Camera and ambience** (Phase 3, minus boss entrance): zoom punch and slow-mo on finishers, crits and boss kills; footstep dust and speed lines.
5. **Goal pops**: new-record flash and a toast every 100 m.

Calls made while writing this (change them if wrong):
- XP bar (owner request): a thin bar under the health bar showing progress to the next level, with the level number beside it. It fills smoothly on each kill and flashes gold on level-up. This replaces the earlier decided "no XP bar" rule, so the design doc was updated.
- Owner removed the coin pop (2026-12-18). Only a small +XP number on kill stays; there is no gold or coin visual.
- Slow-mo and hit-stop are capped so a high-Agility build still feels fast.
- A mute toggle persists in `localStorage`; sound starts after the first tap (browser rule).

## Plan (one system at a time; each phase is playable and checked before the next)

### Phase 0: New enemies (first) - done 2026-12-18 (4 enemies, flag `"enemy"` in `rig.json`; ghoul, bandit_raider, orc_warrior, ogre_brute)
- Author the first round in the rig from existing donors: 3 small (one per theme: fantasy monster, rival soldier, undead) and 1 big. Make each distinct in silhouette, colour and gear, with no hue-shifted copies.
- The game picks enemies from rig characters flagged as enemies. The flag needs a convention (open question 6), and the same rig-only rule applies.
- Replaced the goblins and the hue shift. The goblin folders stay in the rig archive.
- Check: each enemy at 390x844 next to the hero, readable at game size, no console errors, `validate.py` passes.

### Phase 1: Impact
- Hit-stop: freeze the world about 60 ms on a normal hit, 120 ms on a crit or kill.
- Knockback and squash on the enemy when hit; the hero recoils a little when hit.
- Impact flash (radial burst) plus a slash arc at the hit point, in the weapon's direction.
- Screen shake scaled to damage (also on the hero's hits, not only when hurt).
- Death animation: enemy launches, spins, fades with a colour burst; a boss gets a bigger one.
- Damage numbers pop in with scale, crits bigger with a brief colour flash.
- Particle cap and object reuse to protect frame rate.
- Check: record frame sequences with Playwright at 390x844 (hit, crit, kill) and look at them. Measure frame time with 3 enemies on screen.

### Phase 2: Choreography
- Dash and retreat: the hero dashes at the target (afterimage trail), attacks, then retreats to its home x.
- Combo: 3 attacks per dash in a rhythm (light, light, heavy). The heavy one has a longer wind-up, a bigger lunge and a bigger hit-stop. Attack speed (Agility) speeds the rhythm up; it does not change the shape.
- Packs and big singles: groups of 3 to 6 small enemies rush in staggered, with an occasional big enemy. The hero targets the nearest; the others queue.
- Enemy telegraph: a brief wind-up (lean back, flash) before their hit so you can see it coming.
- Weapon trail: a fading ribbon behind the weapon tip, taken from the rig's weapon transform.
- Enemies stay to the right of the hero; the dash retreats back to the hero's home x after the combo.
- Check: same frame-sequence review, plus a 30 s play-through for pacing.

### Phase 3: Camera and boss
- Small zoom punch on heavy hits and kills; slight pan toward the fight.
- Big enemies: entrance (zoom out, shake, name card), a telegraphed ground slam with a shockwave, a telegraphed charge, a big death.
- Environment reacts: dust on footsteps and lunges, speed lines on dashes.
- Check: boss encounter frame sequence; confirm no HUD overlap at 390x844.

### Phase 1 also: Audio
- Synthesised hit, crit and kill sounds with Web Audio (no audio files), mute toggle, starts on first tap (browser rule).
- Check: works after first tap, no console errors, mute persists.

### Phase 4: Special moves
- Certain stat combinations (for example the existing Crit, Guard and Leech unlocks) unlock special moves that trigger occasionally during the combo, with their own spectacle.
- Needs a design pass first: which combinations, which moves, how often. This adds a new ability system, so it is not built until confirmed.

## Constraints

- Only `docs/index.html` changes (no new files, dependencies or build step). `docs/rig/` is not touched.
- Rig art only; effects (flashes, trails, particles) are canvas drawing, not characters.
- `rigDraw` would need a small addition for whole-character rotate, squash and offset so one clip can look like many moves. Not a rig change.
- Performance budget: stay smooth on a mid-range phone. The per-layer hue filter on enemies is already a cost, so packs must be tuned against it.
- Update `game-design.md` with each phase, with decided and proposed kept separate.

## Risks

- Hit-stop and slow-mo make fights feel slower. Keep the stop short and scale it so Agility builds still feel fast.
- Packs plus effects could be too heavy for phones. Cap enemies and particles and test.
- Fast effects can be too busy to read. Check that hero HP and damage stay legible.

## Open questions (still to decide)

1. Which stat combinations unlock which special moves, and how often do they fire?
2. Pack behaviour beyond "rush in" (ranged, knockback chains): decide after seeing the simple version.
3. Weapon-specific moves: should the combo change with the equipped weapon?
4. Does Agility (attack speed) shorten the combo, or add hits?
5. After Phase 2, is the whirlwind (multi-hit) idea worth trying?
6. How does the rig mark a character as an enemy (a field in `rig.json`, or a name prefix)? My proposal: an `"enemy": true` flag in `rig.json`, read through the manifest.

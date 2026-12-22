# Engineering notes

How the game code fits together. Working rules are in [AGENTS.md](../AGENTS.md).

- `index.html` loads ordered classic scripts from `src/game/`. Preserve the order. No build step. GitHub Pages serves `main` from `/`.
- `rig/rig/manifest.json` connects the rigs to the game. It is generated, so never hand-edit it. Hero and enemies come only from rig characters.

## Rig wiring

- See `src/game/rig.js` and `src/game/gear.js` (`RIG`, `rigInit`, `rigLoad`, `rigDraw`, `rigExtent`, `lookSanitize`, `renderLook`). It lazily loads the manifest, `master.json` and each character's `rig.json` and parts.
- GEAR tab (second of two tabs; code name `look`): one scrolling row per slot present in the manifest (weapon, shield, helmet, armour, body; the head always follows the body, there is no head row). Picks are saved in `S.look`. Weapon, armour, helmet and shield pieces carry rarity stats (`gearStats`, added in `calc()`); bodies are cosmetic.
- Enemies are rig characters flagged `"enemy": "small"` or `"big"` in `rig.json`; the generated manifest lists them under `enemies` and keeps them out of the GEAR tab. Normal enemies unlock by distance from `small`. Bosses in the regions stand where `REGIONS` says, and their `unlock` repeats that distance. Later ones take turns from `big` in unlock order. A save keeps the distance just before a boss that still stands (`safeDist`), so a reload meets it again. The generated combat map contains tuning and timing. Practice must never modify campaign saves. Enemy stats come from `regionStats`, which `makeEnemy`, Practice and Rig Studio share. Past the last region the old scaling runs on `scaleDist()`. Use `enemyScale` in [enemies.js](../src/game/enemies.js) for gameplay and Studio. Rigs without custom motion share the hero skeleton and stay at 1× even in swarms. Custom creatures use authored proportions. Bosses use measured heights against the bare Samurai and the camera widens around the ground line. Rebuild Rig Studio after changing these functions or the rig bounds. Hero default is `samurai`.
- Collisions: reach and hit contact come from the art (`strikeFront`, `bodyFront`, `heroReach`, `meleeRange`). Weapon contact points are `manifest.tips`, measured by `rig/tools/assemble.py`; do not hand-tune reach constants. Hits are sampled on the game clock (`strikePoint`, `heroTip`), never read back from drawing; see the [timing contract](#timing-contract).
- Code-drawn character art is removed (no `drawHero`, `CHARS`, `#sheet`/`#generator`). Do not reintroduce it; if the rig has not loaded, nothing is drawn.

## Timing contract

All times are game-time seconds. Drawing reads these and decides nothing.

- `attackBeat(e)` gives the beat in progress or null: `beat` index, `start`, `at` (blow due), `from` and `until` (contact interval) and `windup` from 0 to 1. `start`, `at`, `from` and `until` are on `e.atk`, the time since the windup began.
- `strikePoint(e,atk)` gives the lane position of the weapon tip or leading limb at that moment. `actorShift` holds the drawn body movement and is shared with `drawEnemy`, so change it there, never in one place only. `heroTip(a)` and `heroSwing(a)` do the same for the hero.
- A plain hero swing lasts `stats.atkInt`, 0.28 s, and a finisher 1.3 times that. `G.exchangeInterval` is that time after the weapon, armour and Chill intervals, fixed when a string opens. Contact, recovery, pose blend and tap gap all scale with it through `swingPace()`. Impact pauses, stamina and the 0.7 s chain window do not.
- `e.result` is the single outcome of the latest beat: `beat`, `time` on `G.t`, `outcome` and the contact point `x`, `y` when sampled. Outcomes are `hit`, `dodge`, `blocked` (no HP lost), `miss`, or `launched` until that beat's projectile lands. It clears when the next attack begins.
- `blowDue(e)` gives the seconds until a foe's next blow reaches the hero, counting shots from their arrival. The attack bar flashes for the last `DODGE_CUE`, 0.35 s, which must stay below `DODGE_T` by more than a frame. `stretchDodge` holds a successful hop over a follow-up within `QUICK_GAP`. The `dodgeCue` scenario checks every foe.
- Ordinary melee waits up to 0.2 s for contact, then misses. Casts, including every chapter phase, signature moves, shots, ground slams, explosions and greater foes still resolve exactly on the beat with their existing reach. ART-03 can draw from `attackBeat` without changing that.
- The four giants alternate a heavy sequence with a light attack (`lightAttack`, `e.light`). It is ordinary melee, so it waits for contact like any other. Its pose is the rig's `light` map, blended by `RigDetail.light` for drawing and contact alike.
- A melee foe leaps for its swing at a flying hero (`updateLeap`, part of `actorShift`) so the blow touches him. The leap is vertical only, and contact is judged on the lane, so it never changes a beat, an outcome or `e.result.x`. A leaping foe is drawn in front of the hero, or a giant sword would hide the blow.
- Greater foes come as close as `greaterReach` needs, so a hero who out-reaches them is still in reach of their strike.
- Limb rigs whose contact pose falls short of their own stance get the shortfall credited (`limbCredit`). Thunder Revenant is the largest at about 36 px. A rebuild that reaches its stance needs no credit.

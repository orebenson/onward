# Working rules

These rules apply to the game and both studios.

1. **Super MVP only.** Build the smallest playable version. Don't expand scope without asking first.
2. **One system at a time.** Finish and check one system (e.g. combat, stats, gear) before starting the next.
3. **Decided vs proposed stays separate.** In `game-design.md`, only confirmed decisions go in *Decided*. Ideas go in *Proposed*. Open questions go in *Open*. Never mix them.
4. **Update `game-design.md` with every change.** It is the single source of truth; code follows it, not the other way round.
5. **Visuals are the top priority.** Stylised 2D cartoon fantasy (not pixel art). When trading off, choose the better look.
6. **Test at a portrait phone size** (e.g. 390x844) before calling anything done.
7. **Single-page browser game, no build step** for now: serve `index.html` from the repository root with `styles/game.css` and the scripts in `src/game/`.
8. **Rig characters appear in the game via `rig/rig/manifest.json`.** After changing `rig/characters/` run `tools/assemble.py` and `tools/validate.py` (from `rig/`) and commit the regenerated manifest. Never hand-edit it. Hero and enemies come only from rig characters (see `game-design.md`).

## Rig wiring

- See `src/game/rig.js` and `src/game/gear.js` (`RIG`, `rigInit`, `rigLoad`, `rigDraw`, `rigExtent`, `lookSanitize`, `renderLook`). It lazily loads the manifest, `master.json` and each character's `rig.json` and parts.
- GEAR tab (second of two tabs; code name `look`): one scrolling row per slot present in the manifest (weapon, shield, helmet, armour, body; the head always follows the body, there is no head row). Picks are saved in `S.look`. Weapon, armour, helmet and shield pieces carry rarity stats (`gearStats`, added in `calc()`); bodies are cosmetic.
- Enemies are rig characters flagged `"enemy": "small"` or `"big"` in `rig.json`; the generated manifest lists them under `enemies` and keeps them out of the GEAR tab. Normal enemies unlock by distance from `small`. Bosses rotate in unlock order from `big`. The generated combat map contains tuning and timing. Practice must never modify campaign saves. Use `enemyScale` in [enemies.js](../src/game/enemies.js) for gameplay and Studio. Rigs without custom motion share the hero skeleton and stay at 1× even in swarms. Custom creatures use authored proportions. Bosses use measured heights against the bare Samurai and the camera widens around the ground line. Rebuild Rig Studio after changing these functions or the rig bounds. Hero default is `samurai`.
- Collisions: reach and hit contact come from the art (`strikeFront`, `bodyFront`, `heroReach`, `meleeRange`). Weapon contact points are `manifest.tips`, measured by `rig/tools/assemble.py`; do not hand-tune reach constants. Hits are sampled on the game clock (`strikePoint`, `heroTip`), never read back from drawing; see the timing contract in `game-design.md`.
- Code-drawn character art is removed (no `drawHero`, `CHARS`, `#sheet`/`#generator`). Do not reintroduce it; if the rig has not loaded, nothing is drawn.
- Another agent edits `rig/` concurrently: keep changes there minimal.

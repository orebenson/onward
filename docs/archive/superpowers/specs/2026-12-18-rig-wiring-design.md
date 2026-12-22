# Wiring the character rig into the game (design)

Status: approved by owner in chat, 2026-12-18. Size: project.

## Intent
Characters are authored separately (ChatGPT, into `docs/rig/`). The game should show them with no game edits: add a character to the rig, and its parts are selectable in the game. Players customise their look in a new menu tab.

## Goals
- New third tab **LOOK** beside STATS and GEAR. One scrolling strip per slot, same layout as Gear (`.grow` / `.strip` / `.card`).
- Slots come from the rig, not the game: `body` (torso, sleeves, hands, boots), `head` (head + face), `weapon`, `shield`, and `helmet` / `armour` / `accessory`. A row is shown only if at least one rig supplies that part. A part that no rig supplies shows no row.
- Adding a character folder to `docs/rig/characters/` then running `tools/assemble.py` makes it appear in the game.
- The hero is drawn from the chosen parts using the rig's bones, anchors, draw order and clips (idle, walk, strike). Choice persists in `localStorage`.
- Enemies are drawn with the pack goblins (`13_horned_goblin`, `14_mohawk_goblin`, `15_spotted_goblin`), keeping the game's existing per-enemy hue, size and trait variation.
- Docs stay in step so other agents can follow: `docs/rig/AGENTS.md` gets a "game wiring" section, and `docs/CLAUDE.md`, `docs/game-design.md` and the repo map in the root `CLAUDE.md` are updated.

## Non-goals
- No stat link. The Look tab is cosmetic only. Gear drops (stats) are unchanged and unrelated to the rig. Linking them is a separate system.
- No build step, no dependencies, no engine change.
- No edits to rig art, locks or the original 18 characters.
- No new enemy types, enemy animation authoring or boss art.

## Anti-goals
- The game must not hardcode character IDs or part lists (except the goblin enemy IDs, which are a named game choice).
- A broken or missing rig must not break the game: fall back to the current `drawHero` / `drawEnemy`.

## Constraints
- GitHub Pages has no directory listing, so discovery needs a generated `docs/rig/rig/manifest.json` (new file, owner to confirm at plan review). `tools/assemble.py` writes it. `tools/validate.py` fails if it is stale or lists a missing file.
- Assembling logic exists only in Python (`assemble.py`) and `tools/view.html`. The game gets a small JS port of the same logic (bone chain, anchor/pivot rotation, `draw_order`, `hand_grip` swap when armed, `states`).
- Parts are PNGs at 4x. Load lazily per character and cache; thumbnails render once.
- Mobile portrait 390x844. Test there (rules in `docs/CLAUDE.md`).
- Whole-head swap uses the donor face with the recipient neck. Body, weapon and shield swap by ID with the recipient's bones, as in `assemble.py`.

## Approaches
1. **Python-generated manifest, JS renderer in `index.html` (chosen).** Manifest lists characters, slots and part files. Game fetches only what it shows. Simple, no build step, one source of truth in the tools.
2. Game fetches each `rig.json` from a hardcoded ID list. Not automatic; rejected.
3. Bake pre-assembled loadout PNGs per combination. Explodes combinatorially and cannot animate; rejected.

## Left to the builder
- Manifest schema, JS renderer structure, thumbnail framing, loadout validity (e.g. long weapons), animation mapping from `master.json` clips, motion for the enemy goblins, and the plan's check steps. Make each call and note it in `game-design.md` under Proposed.
- Where the player's current Gear-tab look (code-drawn) goes: the rig hero replaces it on screen. Keep the old code as fallback only.

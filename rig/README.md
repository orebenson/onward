# Rig Studio and tools

This file covers the studio and the tool commands. Rules for making art are in [AGENTS.md](AGENTS.md), quality standards in [OUTLINE.md](OUTLINE.md) and the Godot mapping in [GODOT.md](GODOT.md).

## Use the studio

Open **index.html** in a modern browser. It embeds every texture and script, so it also works offline without a server. Pick a hero and an enemy, toggle joints, preview motions, swap gear, simulate a battle or export the current frame. Open **Moves** (or link to `rig/#moves`) to replay any special at levels 1–5 against the selected foe. Pick **Cycle all moves** for a continuous reel. Use **•••** for fullscreen, clean playback, randomisation or PNG export. Tap the scene to restore hidden controls. Turn off joint markers before export. Reset restores the armed pose.

The viewer expands for long weapons. Texture limits depend on browser and available memory. Export stills with the Python tool when a browser cannot allocate a large canvas.

## Contents and provenance

- `characters/` and `equipment/` hold the active rigs. Each folder has a `rig.json` (rest joints, anchors, expression layers and sizes) and `parts/`, the 4× runtime images. Only these supply the viewer and authoring donors.
- `rig/master.json` controls shared conventions. `rig/variants.json` records measurements from the three original members of each family.
- `references/hand_masks/<id>` holds the hand shapes from the 18 purchased originals. The tools need them. Nothing else from the originals is kept.
- `references/` also has the supplied knight, warrior and dwarf previews that guided manual placement. Crown, skeleton and goblin poses are inferred from their parts. All joint positions, rotation ranges and motions are authored estimates.
- Older parts are Lanczos 4× enlargements, which add no detail. Closely cut features can retain sheet artefacts.

## Commands

Use Python 3.10+ with Pillow. Run these from `rig/`. New creatures draw with `tools/vec.py`, whose `publish` rasters the parts and writes the rig. It needs Python Playwright.

| Command | Result |
|---|---|
| `python tools/assemble.py` | Rebuilds the manifest, viewer, lineup and every character's exports |
| `python tools/validate.py` | Checks geometry, exports and the design gate. Run it after assembling |
| `python tools/validate.py sunbreaker` | Checks only the named rigs while drawing. Equipment and the manifest are skipped, so run it without names before merging |
| `python tools/author.py samurai new_hero my_cutouts` | Creates a character from a donor and a folder of PNGs with matching names. Omitted parts inherit the donor. Include `hand_fill.png` for new hands |
| `python tools/assemble.py samurai wide armour=crescent_samurai` | Writes one pose to `pose.png`. Accepts an expression, any slot (`head=samurai`, `helmet=jade_ranger`) and `state=unarmed` or `state=unequipped` |
| `python tools/outline.py fill.png outlined.png` | Adds the standard 14 px inward stroke to a new cutout painted to its edges, without changing alpha. Never use it on outlined art, closed lids, hand fills or fine internal marks |
| `python tools/draft.py frost_wyrm /tmp/draft` | Runs the creature's `source/build.py`, inspects it and prints the gate figures per view. `--record notes.json` writes `design.json` from what you saw in the images. `--renew` keeps the saved record when only a hash moved |
| `node tools/capture.mjs frost_wyrm /tmp/fight.png [metres] [--boss] [--baseline] [--proof]` | Phone sheet from the real game. For other than chapter bosses, `--phase2` (below half health), `--walk` and `--light` add what the default sheet misses. Chapter bosses show every phase, warning, hurt flash and defeat, others one attack, stagger and defeat. `--baseline` adds the ground line. `--proof` makes the [flat-bottom proof](AGENTS.md#flat-bottoms) instead: four poses with the full body and an enlarged base. |
| `python tools/boss_poses.py` | Writes the boss motion sheet. Run it after assembling |

`draft.py` and `build.py` need Python Playwright. If it is missing, run `pip install --target <scratch>/py playwright` and set `PYTHONPATH=<scratch>/py`.

`lineup.png` (all active characters) and `boss-poses.png` are contact sheets for looking at. They are not committed, so build them when you need them.

Assembly gives each new character `assembled.png` (idle pose at 4×, on a canvas that grows from 896 × 832 for large wings and weapons), `armed.png`, `unarmed.png`, `unequipped.png`, `exports.json` and `comparison.png`. The comparison columns are donor, armed, unarmed and unequipped, without the donor when it is no longer active. Ground coordinates in `exports.json` include expansion for long weapons.

Edit `tools/view.html` for viewer changes. The validator cannot judge stroke, highlights, layering or likeness, so review those by eye.

## Checking opponent size

Open [Moves with the Wraith Knight](index.html?enemy=wraith_knight#moves) and compare the two fighters on the same ground line. The knight stands four hero heights tall. Switching to the Dusk Wyrm should show five. The preview widens to fit the actors, so compare their relative heights within each scene.

The studio uses the campaign’s `regionStats`, `enemyScale` and `bossScale` functions and the measured points in the generated manifest. Rebuild after changing the source rigs or scale logic so the embedded offline copy also stays current. Check the weapon arc and labels at 390 × 844.

## Game integration

The Moves preview reads the classic scripts under `src/game/` in the order listed in the repository's root `index.html`. It loads `src/game/weapon-moves.js` separately. Keep the stats and combat section delimiters in `tools/assemble.py` and `tools/view.html` aligned when editing these scripts.

The standalone viewer embeds the same sections along with the theme from `styles/game.css`, the world renderer and rig details. After changes to these sources or the viewer template, refresh just the offline viewer from `rig/` with `PYTHONPATH=tools python3 -c 'from assemble import build_view; build_view()'`. Character changes still require the full assembly and validation above.

## Equipment

Swap heads, weapons, tunics and equipment by active ID. The recipient controls weapon tilt. Head swaps include eyes and expression pieces. Check the unarmoured pose first, then the equipped silhouette during walk and strike. The gripping hand and weapon pass behind the body. Choose Weapon → None to see the same hand art at the wrist.

Choose Crescent Samurai for the full kit. Armour includes the cuirass, both shoulder guards and greaves, each following its own bone. Helmet controls the kabuto and hides its crest when removed. Accessory can hide the gold crest independently. The same armour fits Samurai. Both samurai generate bare hands from skin_sample when no replacement fill is supplied. Loadout controls hide detachable items only.

## Standalone equipment

![Six example loadouts](equipment/preview.png)

Choose a helmet, armour and weapon independently in Gear or the studio. The studio also has an independent Accessory picker (original/none or a standalone accessory); the campaign retains its no-accessory-row rule. Each equipment folder has a unique ID, a rig.json with part transforms, and transparent PNGs under parts/. The manifest lists equipment separately from bodies and enemies. Shoulder guards and greaves follow the armour selection. Use a matching helmet for the Crescent crest.

Assemble and validate after adding gear. Check the result on each hero at phone size. The preview sheet is a curated selection.

## Enemy simulation

Open /rig/. It lays out like the game: SIMULATE, RANDOM and a download icon at the top, the scene and a wood panel with STATS and GEAR tabs. GEAR has the enemy level, then scrolling pickers for Enemy, Environment, Hero, each gear slot, Loadout, Expression and Motion; it is the game's scrolling picker with everything unlocked; STATS is the game's stat list with a box per stat. Press **Simulate** to run the battle. The icon button downloads the hero as a transparent PNG. The studio runs a battle between the chosen hero (gear and Player stats panel included) and that enemy: wind-up, recovery, cooldown and style come from the enemy's rig data, and enemy HP and damage use the game's formulas at the Opponent level. Changing any control resets the fight; press Simulate to run it again. Special moves, regen, projectiles' arcs and boss phase changes are not simulated. Nothing is saved.

The studio shows the enemy family, style, unlock distance and wind-up. Use Strike to inspect a motion cycle. Wolf, wisp and the two boss rigs use dedicated part layouts. Their incompatible humanoid controls are disabled. The former humanoid Ogre is preserved in references/legacy/.

### Inspect large creature drafts

From `rig/`, run `python tools/assemble.py --inspect-large frost_wyrm /tmp/onward-draft` or replace the ID with `all`. The output directory contains per-creature PNGs and `report.json`. It also writes the `design.json` form described below and, for a changed rig, `before-after.png` against the frozen R5 art. This command never publishes the manifest or Studio. It reports defects without a failing exit status so the agent can examine drafts. Lines starting `rig:` are joint and close layer faults that the validator would reject later. Run `python tools/validate.py --test-inspection` for the synthetic checks.

Open `sheet.png` first while drafting. It holds the full and phone views, the same two marked up, and every phase crop. Green marks count as drawing, red marks are noise that lowers coherence and amber marks are blotched fill that raises gradient. The issue list names the two cells with the most of each. The sheet is only for drafting. The gate still needs every separate image opened.

Compare `full` and `phone` at 192 and 96 px occupied height, then look at the silhouette, greyscale and nearest equal-height donor. Overlap is the intersection of opaque masks divided by their union. The 94% warning flags near-identical contours. Contrast measures surviving internal edges by the [R5 method](../docs/plans/enemy-art.md#art-00-baseline-at-r5). Cell A1 is upper left, C3 lower right. Cells covering less than 3.5% of measured interior or fewer than 20 pixels are omitted. High contrast alone cannot guarantee intentional design.

Chapter views isolate the neutral source at each phase's equilibrium camera, at 390×844 with the R5 starter reach and no HUD, environment or effects. Zoom measures displayed pixels per source texel, for the coarsest part or [close layer](AGENTS.md#close-up-layers-and-phase-swaps) in the crop. An upscaled copy of the ordinary part clears this number without adding detail. Reject it by eye. Inspect any enlargement, unsupported socket or missing crop and repeat with live captures for animation, HUD and alternate equipment. Keep the probe in sync when changing the camera, starter weapon or rig scale.

### Pass the design gate

Assembly and validation stop on any new or changed large rig that fails, before writing outputs. Unchanged legacy art is exempt and counted in a warning. Pool labels do not matter. A rig is covered if it is on the frozen list, is marked large, or its own skeleton stands two heroes tall.

1. Inspect the draft and redraw until its report shows no issues. The [limits](../docs/plans/enemy-art.md#art-00c-gate-calibration) are fixed.
2. Open every image and judge it against the [required pass conditions](OUTLINE.md#required-pass-conditions). Redraw anything that fails, then inspect again.
3. Fill in the draft's `design.json`. For each view set `result` to `pass` and write `notes` on what the image shows. For each test give located `examples` with a view, a cell from A1 to C3 and what is visible there. Identity needs two, construction three cells of `full`, material two, crop one per phase and detail gain two cells of `phone`. Never fill it in from the numbers or without looking.
4. Save it as `characters/<id>/design.json`, then assemble and validate.

The record is tied to hashes of the source art (`parts/` and `close/`), framing (including phase swaps) and each image. A changed view must be inspected again. Gameplay tuning and animation keys keep the pass. Do not edit `rig/design_baseline.json` or `references/design-baseline.png`. They hold the R5 art used for comparison. Hashes assume the same Pillow resampling, so a Pillow upgrade that changes pixels also requires new inspection.

### Reviewing large enemies

During generation, apply the [mandatory large enemy design standard](OUTLINE.md#large-enemy-design-standard) before animation and again at actual combat scale. The authoring agent must regenerate failing designs. Studio motion sheets and geometry validation alone do not certify design intricacy. Use internal campaign fixtures for chapter creatures excluded from Practice.

Run `python tools/boss_poses.py` from this directory after assembly to build the boss motion sheet, `boss-poses.png`. Each row shares a baseline. The columns show rest, preparation, halfway through the strike and contact. Use Simulate for timing; the game's `?practice=<enemy>` URL still shows camera movement, hovering and lunges.

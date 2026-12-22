# Tiny  /  Character kit

See [OUTLINE.md](OUTLINE.md) for the visual standard and four-way review. Open **index.html** locally in a modern browser. Pick a hero and an enemy, toggle joints, preview motions, swap gear, simulate a battle or export the current frame. Open **Moves** (or link to `rig/#moves`) to replay any special at levels 1–5 against the selected foe. Pick **Cycle all moves** for a continuous reel. Use **•••** for fullscreen, clean playback, randomisation or PNG export. Tap the scene to restore hidden controls. Turn off joint markers before export. **lineup.png** shows only the active characters. Each character's **assembled.png** is a transparent idle pose at 4×. The 896 × 832 canvas grows to fit large wings and weapons.

## Checking opponent size

Open [Moves with the Wraith Knight](index.html?enemy=wraith_knight#moves) and compare the two fighters on the same ground line. The knight stands four hero heights tall. Switching to the Dusk Wyrm should show five. The preview widens to fit the actors, so compare their relative heights within each scene.

The studio uses the campaign’s `enemyScale` and `bossScale` functions and the measured points in the generated manifest. Rebuild after changing the source rigs or scale logic so the embedded offline copy also stays current. Check the weapon arc and labels at 390 × 844.

## Contents and provenance

- references/originals/<id>/native holds the supplied PNGs, sheet and sheet crop coordinates unchanged. The crop coordinates describe the exploded sheet only.
- parts contains Lanczos 4× versions. Enlarging the originals adds no new detail. Closely cut features can retain sheet artefacts.
- rig.json holds each character's rest joints, anchors, expression layers and sizes. rig/master.json controls shared conventions. rig/variants.json records measurements from the three original members of each family.
- references contains the supplied knight, warrior and dwarf previews. Those guided manual placement. Crown, skeleton and goblin poses are inferred from their parts. All joint positions, rotation ranges and motions are authored estimates. No animation data came with the sheets.
- AGENTS.md is the generation and review guide. GODOT.md describes the runtime mapping.

## Editing

Use Python 3.10+ with Pillow installed. Run these from `rig/` in the repository.

    python tools/assemble.py samurai wide armour=crescent_samurai
    python tools/assemble.py crescent_samurai open head=samurai
    python tools/author.py samurai new_hero my_cutouts
    python tools/assemble.py
    python tools/validate.py

The first two commands write pose.png. The third creates a new folder from a donor. Supply replacement PNGs under matching names. Omitted parts inherit the donor. The last two rebuild the lineup, all assembled images and offline viewer, then check the rigs. Edit tools/view.html for viewer changes. The standalone index embeds the PNGs and JSON so it also works without a server.

## Game integration

The Moves preview reads the classic scripts under `src/game/` in the order listed in the repository's root `index.html`. It loads `src/game/weapon-moves.js` separately. Keep the stats and combat section delimiters in `tools/assemble.py` and `tools/view.html` aligned when editing these scripts.

The standalone viewer embeds the same sections along with the theme from `styles/game.css`, the world renderer and rig details. After changes to these sources or the viewer template, refresh just the offline viewer from `rig/` with `PYTHONPATH=tools python3 -c 'from assemble import build_view; build_view()'`. Character changes still require the full assembly and validation above.

## Equipment

Swap heads, weapons, tunics and equipment by active ID. The recipient controls weapon tilt. Head swaps include eyes and expression pieces. Check the unarmoured pose first, then verify the equipped silhouette during walk and strike.

## Template rules and far-side equipment

Start with samurai. The gripping hand and weapon pass behind the body. Choose Weapon → None to see the same hand art at the wrist. The native folder preserves the earlier hand interior source. Use parts for runtime images.

    python tools/author.py samurai ronin my_cutouts
    python tools/assemble.py
    python tools/validate.py

Include hand_fill.png for newly illustrated hands. Read AGENTS.md for the mask requirements. The original 18 templates retain their original art. Only characters/ supplies the viewer, lineup and authoring donors. Keep references/originals/ available for source masks and historical comparisons.

Choose Crescent Samurai for the full kit. Armour includes the cuirass, both shoulder guards and greaves, each following its own bone. Helmet controls the kabuto. Accessory can hide the gold crest independently. Removing the kabuto also hides its crest. The same armour fits Samurai. Use Unarmed to inspect the wrist pose and Unequipped to see the complete base. Both samurai generate bare hands from skin_sample when no replacement fill is supplied.

## Version 5 • Full local distribution

Open index.html directly after extracting the entire folder. The viewer contains all textures. Choose Loadout, Expression and Motion. Reset restores the armed pose. The viewer expands for long weapons. Texture limits depend on browser and available memory. Export stills using the Python tool when a browser cannot allocate a large canvas.

    python tools/assemble.py samurai open state=unequipped
    python tools/assemble.py samurai wide state=unarmed

Running tools/assemble.py without arguments rebuilds the viewer, lineup and exports for all authored rigs. Each new character folder has armed.png, unarmed.png, unequipped.png, exports.json and comparison.png. The four columns are donor, armed, unarmed, unequipped. Ground coordinates in exports.json include expansion for long weapons. The samurai wears base clothing with no separate armour or shield, so the final two poses match. The original 18 retain baked outfits. Loadout controls hide detachable items only.

For a new cutout painted to its edges without an existing outline, run:

    python tools/outline.py fill.png outlined.png

This applies the standard 14 px inward stroke at 4× without changing alpha. Never apply it to existing outlined art, closed lids, hand fills or fine internal marks. Inspect edges and thin sections following OUTLINE.md. Existing artwork is preserved. The validator checks geometry and exports. Stroke, highlights, layering and visual similarity require manual review.

Use Python 3.10+ and Pillow. All assets, guides and scripts are local. No GitHub connection is required.

## Standalone equipment

![Six example loadouts](equipment/preview.png)

Choose a helmet, armour and weapon independently in Gear or the studio. The studio also has an independent Accessory picker (original/none or a standalone accessory); the campaign retains its no-accessory-row rule. Each equipment folder has a unique ID, a rig.json with part transforms, and transparent PNGs under parts/. The manifest lists equipment separately from bodies and enemies. Shoulder guards and greaves follow the armour selection. Use a matching helmet for the Crescent crest.

    python tools/assemble.py samurai open armour=dawn_guard helmet=jade_ranger weapon=tide_axe

Run tools/assemble.py without arguments and then tools/validate.py after adding gear. Check the result on each hero at phone size. The preview sheet is a curated selection.

## Enemy simulation

Open /rig/. It lays out like the game: SIMULATE, RANDOM and a download icon at the top, the scene and a wood panel with STATS and GEAR tabs. GEAR has the enemy level, then scrolling pickers for Enemy, Environment, Hero, each gear slot, Loadout, Expression and Motion; it is the game's scrolling picker with everything unlocked; STATS is the game's stat list with a box per stat. Press **Simulate** to run the battle. The icon button downloads the hero as a transparent PNG. The studio runs a battle between the chosen hero (gear and Player stats panel included) and that enemy: wind-up, recovery, cooldown and style come from the enemy's rig data, and enemy HP and damage use the game's formulas at the Opponent level. Changing any control resets the fight; press Simulate to run it again. Special moves, regen, projectiles' arcs and boss phase changes are not simulated. Nothing is saved.

The studio shows the enemy family, style, unlock distance and wind-up. Use Strike to inspect a motion cycle. Wolf, wisp and the two boss rigs use dedicated part layouts. Their incompatible humanoid controls are disabled. The former humanoid Ogre is preserved in references/legacy/.

### Inspect large creature drafts

From `rig/`, run `python tools/assemble.py --inspect-large frost_wyrm /tmp/onward-draft` or replace the ID with `all`. The output directory contains per-creature PNGs and `report.json`. It also writes the `design.json` form described below and, for a changed rig, `before-after.png` against the frozen R5 art. This command never publishes the manifest or Studio. It reports defects without a failing exit status so the agent can examine drafts. Run `python tools/validate.py --test-inspection` for the synthetic checks.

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

Run `python tools/boss_poses.py` from this directory after assembly to rebuild the [boss motion sheet](boss-poses.png). Each row shares a baseline. The columns show rest, preparation, halfway through the strike and contact. Use Simulate for timing; the game's `?practice=<enemy>` URL still shows camera movement, hovering and lunges.

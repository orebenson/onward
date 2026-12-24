# Building a character, enemy or gear

This file holds the authoring rules. [OUTLINE.md](OUTLINE.md) holds the line, shading and large enemy quality standards. [README.md](README.md) covers Rig Studio and the tool commands.

**Creature or boss ticket?** Go straight to the [creature route](#creature-route). It lists the few parts of these guides you need.

For a humanoid, read rig/master.json, rig/variants.json and the selected active donor rig.json. Inspect both active characters unequipped at identical scale before drawing. Compare the armed poses separately.

## Art detail standard (owner, mandatory)

Existing human-sized enemies are fine as they are (owner, 2026-12-21); rebuild only bosses and mini bosses. All new or changed enemy and boss art matches the detail of the rebuilt Frost Wyrm, Reed Hydra and Colossus (ART-03 to 05), approved by the owner on 2026-12-21:

- Layered forms that show how the creature is built: jointed pieces, overlaps, recesses and fittings.
- Material detail (scales, ice, reeds, stone, metal) that reads at phone size.
- A distinct silhouette. Flat fills, a few accent lines or a recolour do not pass.
- Jointed animation, not sliding cut-outs.

Large creatures must also pass the [large enemy design standard](OUTLINE.md#large-enemy-design-standard) and its gate. The gate does not check small enemies, so inspect their stills by eye at 390x844.

Reuse the construction and motion techniques of [Reed Hydra](characters/reed_hydra/source/art.py), [Frost Wyrm](characters/frost_wyrm/source/wyrm.mjs) and [The Colossus](characters/the_colossus/source/motion.mjs). The [pilot comparison](../docs/plans/enemy-art.md#pilot-comparison-art-06) says what each did well and what it cost to render.

## Keep the art scripts (owner)

Keep the drawing script in `characters/<id>/source/` and commit it. Reuse [tools/vec.py](tools/vec.py) for curves, tubes, fills, leaves, braids, plates and spines. See [Reed Hydra](characters/reed_hydra/source/art.py) for importing the helpers relative to the repository and supplying a creature's own palette and bone frames.

Run the Hydra builder from `rig/characters/reed_hydra/source/` with `python build.py ..` in a disposable checkout. It overwrites parts and rig.json and leaves intermediate SVG data and rasters in the working directory. It needs Pillow, NumPy, Node and Playwright. Set `CHROMIUM` to a local executable when using system Chromium. Compare parsed rig data and decoded RGBA pixels against the originals before bringing changes back.

## Choose a template

Use samurai for a clothed base or crescent_samurai for modular armour. Keep samurai as scale_template. The 18 purchased originals were removed on 2026-12-22 and remain only in git history. Their hand shapes stay in references/hand_masks/, which the tools need. Keep their IDs reserved.

## Active proportions

Keep the approved wrist, hand mask and 94% display scale. Use master.shoulders, master.near_sleeve, master.far_sleeve and master.far_grip instead of their historical locks. Each shoulder pivot must lie inside both the torso and sleeve, and inside its shoulder guard when equipped. Use descriptive lowercase IDs starting with a letter, without numeric prefixes. Follow references/warrior.webp. Tuck the cuff toward the torso and expose a short handle between fist and guard. Align the visible gold cuff centres within one logical pixel in the base pose. At rest the sleeve must cover 22–26% of the armed fist and 25–29% of the relaxed fist before body and gear occlusion. Follow the curved gold trim on both cuffs. The validator samples the far trim at four points and checks the ink below it. Match the right cheek to Samurai within four texture pixels on rows 300, 350, 380 and 400 and the chin bottom to 431 ±4. Hair may vary. Inspect the shoulder guard separately in motion.

## Art brief for a new design

Read OUTLINE.md before authoring or accepting new art. It defines the mandatory outer stroke, material shading and four-way comparison. Its visual checks supplement the current geometry validator. Preserve the hand masks and the current calibrated eyes. Use the donor sheet, assembled view and matching references together.

Keep eye sockets blank on the head. Include no baked equipment on newly modular bodies. Complete covered shapes. Supply separate helmet and armour overlays only when requested. Fit the helmet opening above and around all expression states. Draw a weapon horizontally with grip at left, tip at right. Do not paint the hand onto it. The game uses the weapon's farthest opaque pixel from the grip as its contact point: `tools/assemble.py` publishes it as `manifest.tips`, and it sets reach and the moment a hit lands. Keep nothing opaque beyond the real tip. Do not redraw existing assets for assembly.

## Ears

Paint the ear directly into parts/head.png like Samurai. Keep the outer contour continuous and leave the cheek side open so skin connects across the join. Never add an ear sprite, slot or bone. Check the join at game scale. Set ear_sample in rig.json to a point inside the ear away from ink and jewellery, in 4× texture pixels. The validator follows opaque skin (red above 40, alpha at least 128) from skin_sample to ear_sample. Recheck both samples after replacing a donor head.

## Coordinate contract

- Canvas 224 × 208, ground (104,190), positive x right and y down. All positions and sizes are logical units. Multiply by 4 once for texture pixels. Preserve transparent margins in the assembled frame.
- left means screen left, the near side. right is the far side. Use the corresponding arm, hand, boot and eye. The weapon belongs to grip and shield to guard. Keep both boot bottoms at ground height.
- bones lists absolute rest positions. Local offset = child rest minus parent rest. A bone inherits parent motion. Positive angles rotate clockwise. Clamp animated deltas to the master's limits. Apply the sprite's rest rotation after the bone transform.
- anchor is the part-local point aligned to its bone. It is also the rotation pivot. For face pieces it references the neck and can lie outside the PNG. At zero rotation the image origin is bone minus anchor. For any angle the centre is bone plus the rotated vector from anchor to half size.
- head_box is [left,top,width,height]. head_fraction = head height / (ground y minus head top), excluding equipment. Compare to the corresponding family interval, including hair or plume. Keep the head over the shoulders and the torso short. A single global head fraction would distort dwarves and bare skulls.
- face_uv stores normalized near and far landmarks. For a new head the target is head origin plus UV times size, separately per axis. Preserve the donor's expression offsets from face_landmarks. The near eye has greater area. Keep pupils looking right. For any unrotated face part, anchor = neck minus target centre plus half size. Round to logical pixels. Use the donor's complete open, closed or wide group, never combine states. Some brows are integrated.
- Use the global draw order. Expand face to matching face_STATE_* keys in donor order. A whole-head swap uses the donor face and the recipient neck. For helmet or armour overlays anchor directly to neck or body. To author one on the full canvas, crop the layer and subtract its crop origin from the joint to obtain anchor. For hand equipment use the actual handle centre, not the blade centre.

## Locked geometry

Pick an approved scale_template from rig/locks.json. The file freezes rest bones, part transforms, face placement and alpha masks. Never regenerate it to pass a candidate. rig/scale.json reports measured extents. A template may change colours and interior clothing artwork. Preserve the exact canvas, outline geometry, alpha coverage, anchor, size and angle for every limb, torso and eye state. Preserve the calibrated eyes of samurai when using it. Hair may vary on the donor head canvas. Keep the cheeks and eye opening aligned. Helmet and weapon textures may use other multiples of four. Fit their pivots by hand. Review all expressions for occlusion.

### Hands

Recreate the interior art with a small cel shadow and optional single highlight. Keep the exact original rounded silhouette. No fingers, thumb, knuckles, notches or crease marks. Provide a transparent hand_fill.png in the replacement folder, or separate hand_left.png and hand_right.png fills. Use a near-black border and a solid contiguous interior with red channel above 40 for the automatic scanline mapper. tools/hands.py fits the interior into the template contour and restores its original alpha byte for byte. Review shading at native scale. For a donor with skin_sample, omit replacement hands to generate rounded fists from the new head. The sample is an opaque 7×7 cheek patch centred at [x,y] in 4× head texture pixels. Keep it clear of hair, eyes and ink. The generated outline uses a 14 texel inset. Explicit fills override sampling for gloves. Donors without a sample inherit their hand artwork by default.

Use identical right-hand pixels whether equipped or empty. Change only the pivot. Samurai hand sizes at 4× are 112 × 104 on canvas. At alpha >=128 the left hand measures 108 × 100 and the right 107 × 100. The held pivot is (14,13) in logical units. Keep these source sizes for all gear. Both renderers apply master.hand_scale about the texture centre to all fists. Draw the far sleeve and shoulder guard over the far fist in both poses.

### Far-side grip

The right arm, weapon and right hand are on the far side. Use rig/master.json draw_order. The hand covers the weapon shaft. The torso, head and near arm cover both when overlapping. Let the body hide the pommel where appropriate. The shield remains nearest. Parent hand_grip and weapon to grip. Apply the same tilt and motion to both. Use the weapon anchor on the handle centreline with at least three logical units of extension beyond the hand before body occlusion. Inspect the resulting contact at native size. Use hand_right on wrist_right when empty.

### Build

Run tools/author.py as in README, then tools/assemble.py and tools/validate.py (add the rig id for a quick check while drawing; run it without one before merging). Compare all expressions with the donor in index.html. Review unarmed, katana, short weapon and motion extremes. Check for gaps, visible fingers, incorrect depth and clipping. Retain the original source sheets and the rebuilt viewer.

## Required exports

Use separate armour, helmet, accessory, weapon and shield slots over a complete clothed base. Do not use a baked helmet as a removable layer. No maximum weapon length. Keep grip and body geometry fixed. Use tools/outline.py on newly painted, unoutlined silhouettes where suitable and record the OUTLINE.md checks. Build all three loadouts and review comparison.png at the same scale before approval. The original samurai expression strip is preserved as expressions.png.

## Game wiring

The game (`src/game/rig.js`, `rigDraw`) draws the hero and enemies from these rigs. A character appears in the game once its folder has a `rig.json` and parts, `tools/assemble.py` has been run and `tools/validate.py` passes. Commit the regenerated `rig/manifest.json` with it. The manifest is generated: never hand-edit it. The GEAR tab shows a row per slot found in it. Enemies are characters with `"enemy": "small"` or `"big"` in `rig.json` (listed under `enemies` in the manifest, kept out of the GEAR pickers); the hero defaults to `samurai`. Keep those folders valid.

## Measured combat data

`tools/assemble.py` measures these from the art and publishes them in the manifest. The game reads them; never hand-tune the matching numbers in code.

- `tips`: each weapon's contact point (farthest opaque pixel from the grip). It sets reach, the moment a hit lands and where arrows and spells leave a bow or staff.
- `trails`: swing trail colour per weapon, from the tip half of the blade.
- `points` per character, in logical canvas units: `body` box (hurtbox), `bar` (health bar), `hit` (spark point, the body's leading edge), `core` (buff glow), `feet` (left x, right x, ground y). Override any of them with a `points` object in `rig.json` when the measurement misreads the art. A boss is scaled by its height up to `bar`, so moving `bar` resizes it: set `height` in `combat` to keep its size.
- `gear_stats`: optional `"stats": {"rarity": "Rare", "fx": {"dmgP": 0.1}}` in `equipment/<id>/rig.json` fixes a piece's rarity and stats; without it the game picks them by unlock depth.
- Optional `combat.standoff` (game px) sets how far back a ranged enemy holds; the default is 280 for arrows and 260 for spells.

## Equipment without a character

For interchangeable items use equipment/<id>/rig.json and parts/. Never reuse a character ID. Use the master slot bone for each part. Preserve the weapon grip and leave the eye opening clear in every expression on every hero. Validate the pivot inside each shoulder guard and weapon. Run assembly and validation to refresh the Gear tab and offline viewer. Keep equipment out of body and enemy lists. Apply the gear shading checks in OUTLINE.md to every removable part, including character defaults. Reject flat fills even when geometry validation passes.

## Enemy authoring

**Generation requirement for large enemies** · Follow the [large enemy design standard](OUTLINE.md#large-enemy-design-standard) for every new or revised large opponent, including greater enemies stored in the small pool. Generate and inspect the static artwork first. All six criteria must pass on the generated images. Fix failures yourself and regenerate before authoring motion. Repeat at final gameplay framing before declaring completion. No owner review is required. A passing geometry validator, extra pivots or more animation never substitutes for intricate drawing.

### Creature route

Most of the cost of ART-03 to 05 was a large context carried through many small redraws ([measurements](../docs/plans/enemy-art.md#what-the-pilots-cost-flow-01)). Read little, draw first and fix several faults per draft. None of this relaxes a quality rule.

1. **Read these from the repository root, one command at a time.** Output over about 30 KB is cut and has to be read again.
   - `sed -n '/^## Art detail standard/,/^## Choose a template/p;/^## Enemy authoring/,$p' rig/AGENTS.md`
   - `sed -n '/^## Large enemy design standard/,/^## Line weights/p' rig/OUTLINE.md`
   - `sed -n '/^### Inspect large creature drafts/,$p' rig/README.md`
   - `grep -E '<Creature Name>|^\*\*(Per-creature|Acceptance)' docs/plans/enemy-art.md`, the ticket row, and the creature's rig.json and assembled.png. Look at both quality references.
2. **Draw before reading code.** Leave the game code, bots, assemble.py and validate.py until the still passes. The gate's limits are in the [calibration table](../docs/plans/enemy-art.md#art-00c-gate-calibration).
3. **Draw the body at 192 and 96 px first.** All three pilots failed their early body stills mainly on noise and blotched fills. The one or two blank cells left came from clearing that up.
   - Build texture from bold strokes that run the same way, about 5 to 7 units apart: plates, culms, ribs, braids. Crossing roots, round pads, rivets, toenails and small straps read as noise.
   - Keep marks thicker than about 1.25 units. Thin lines in a colour close to the fill count as blotches.
   - Use three clear tones per material. If a cell is blank, add one large form, not several small ones.
   - For a creature with close layers, draw the body art and the close art separately. Shrunk close art was the Colossus's main failure.
4. **Check each draft** with `--inspect-large` and open `sheet.png`. Red marks are noise, amber marks are blotches. Clear every listed fault in one edit, including the `rig:` ones, before animating. Aim two points past each limit so later touches do not fail it. **Stop after 5 drafts** that have not passed (owner, 2026-12-23): show the owner the best one with what still fails, and animate nothing until they answer. The quality bar does not change.
5. **Finish the still**: judge it by eye against all pass conditions, record the [gate](README.md#pass-the-design-gate) and push a checkpoint. Motion and tuning keep the pass. Changed art needs its changed views inspected again.
6. **Then animate**, using [keyed poses](#keyed-poses) as data where they can express the motion. Read only the game code the motion touches.
7. **Test in order**: the scenarios for this creature while working, then merge main, then `node tools/test_all.mjs --changed <scenario>`. Do not run the full suite. Wait for slow runs with `tools/wait.sh`, as the [token budget](../AGENTS.md#token-budget) explains.

### Flat bottoms

Every new or reworked enemy and boss owes [flat-bottom proof](../docs/plans/flat-bottoms.md#rework-proof), checked by eye. No automated check is trusted: [ART-76 measured one](../docs/plans/flat-bottoms.md#planted-span-check--art-76) and it cannot tell a pad from a tangent, slope or lifted foot.

1. After a redraw, save the design record (`python tools/draft.py <id> <folder> --record notes.json`) and assemble before capturing, or old sizes mix with new art.
2. From the repository root, run `node rig/tools/capture.mjs <id> <out.png> [metres] [--boss] --proof`. It shows idle, preparation, impact and recovery with the full body, a cyan line just under the ground and each base enlarged below. Use `--both` instead for one sheet that also holds the fight frames.
3. In every frame, follow each planted foot, root, coil or pad. For a flyer, compare its lower silhouette with the line, which stays parallel at hover height. Ignore weapons and shadows.
4. Pass each support only if a straight span runs along the line with no daylight under it. Rounded corners and 1 px of raster steps are fine.

![Passing and failing bases](../docs/plans/flat-examples.png)

| Example | Result | What to see |
|---|---|---|
| Bronze Herald, Root Ox | Pass | Each sole runs straight along the line, with a gap between the feet. |
| Coil Archer | Fail | The coil is an arc and touches only near its lowest point. |
| Reef Widow before ART-78 | Fail | Legs end in points, most of them off the line. |
| Thunder Golem | Fail | The bases sit at different heights and daylight shows under one. |
| Fire Wisp before ART-81 | Fail | The hovering body ends in a curve, not a level edge. |

### Give it a region

Every enemy and boss names its region, 1 to 9, as `"region"` in its `combat` profile. World boss chapter rigs have `chapter` instead. Follow [the steps in the region plan](../docs/plans/region-rework.md#give-a-new-enemy-or-boss-its-region): theme fit, roster slot, pool or boss schedule, and `held`. `node tests/bot.mjs smoke` fails on an enemy with no region or in another region's list.

### Who follows which rules

Use the humanoid rules above for joint-compatible enemies. All player-skeleton enemies, including small and heavy profiles, require combat.scale 1 with no spawn size variation. Use the same body scale in normal encounters, elite waves, swarms, summons, Practice and Rig Studio. Compare feet, hips and shoulders against the unarmoured hero. Headgear and weapons can extend beyond those landmarks.

A humanoid giant requires a separate creature rig. Compare both rigs without gear at equal height. The giant must read differently through body proportions, stance and motion before enlarging it. An enlarged hero skeleton with a new helmet or weapon does not qualify.

Creature rigs use their own bones, draw_order and motion maps. Each named part rotates about its own absolute pivot. The three motion angles describe idle, walk and strike. The optional prepare map controls the wind-up. Check foot contact and joint continuity at both extremes.

Set `"held": true` in the combat profile of finished art whose region does not exist yet. It stays in Studio and Practice, and no distance spawns it. Every enemy needs a combat profile. Store behaviour, family, first eligible distance, size, movement and damage multipliers, attack wind-up, recovery and cooldown in its rig.json. The assembler publishes those values to the manifest. The small and big pools are encounter roles, separate from rig family.

For a big encounter, design an original body at normal preview size first. Use a distinct silhouette and attack mechanism, record the extra forward extent in game pixels and define a preparation pose. Check the weapon arc, health bar and HUD in Practice. Add required family joints to the validator. Keep hero anatomy checks intact.

### Parented creature joints

Add an optional `"parents": {"fist_near": "arm_near", "arm_near": "cuirass"}` map to a creature's rig.json to chain joints. Keep `bones` as absolute rest positions. A listed joint inherits its parent's motion and then adds its own angle. An unlisted joint stays independent. Each pivot must sit on opaque art of both its own part and its parent's part at rest. The validator rejects cycles, unknown joints and disconnected pivots.

`RigDetail.point(rig, bone, [x, y], pose)` in detail.js gives the position of a rest-canvas point fixed to a bone, in the same units as `points`. Equal inputs always give equal output. Pass `wind: .45` to match the game's wind-up. In Studio, set **Motion** and drag **Hold pose** to freeze one instant. **Joints** marks both fighters, with parented joints in blue. Run `python tools/validate.py --test-joints` after changing this code.

### Keyed poses

A parented creature can replace the wind-up and strike columns with an optional `acts` map. The Reed Hydra is the example. Rigs without it are unchanged, and `motion` still supplies idle and walk.

A rig with `acts` must set `points.look` in rig.json, or the game throws. On a legacy rig, changing parts, part art, bones (pivots), draw order or any other drawing key triggers the full design gate; exempt are the keys `art_source` in assemble.py skips, such as `motion`, `acts`, `light` and `points`.

- **Strikes.** Any key holding `rests` is a strike, chosen when that neck is the resting one. `at` lists times: 0 to 1 is the wind-up, exactly 1 is contact, 1 to 2 the recovery. `turn` gives degrees per joint at each time. `swell` gives the size of a single part, for pouches. Start and end at rest.
- **Overlap.** `"over": {"slots": [...], "before": "reeds", "from": 0.74, "until": 1.44}` moves a crossing neck forward in the draw order. Swap while the necks are apart.
- **Reactions.** `stagger` runs from 0 to 1 after a hit and fades out near contact. `defeat` runs from 0 to 1 and replaces the shared tumble. An interrupted attack relaxes to rest by itself.
- **Idle.** `lag` delays each joint's sway, `breath` pulses a part, and `track` turns joints toward the hero. A strike's own `track` names the joints that keep watching.

Poses only draw. Hits still come from the `strike` point and the attack timing, so pin `points` when new art would move them.

### Light attack pose

The four giants (Dusk Wyrm, Wraith Knight, Hollow Gaze, Veiled Seraph) carry a `light` map beside `prepare` and `motion`. `name` is the on-screen label. `wind` and `hit` give `[degrees, dx, dy]` per bone at full wind-up and at contact, blended by `RigDetail.light`. Lead with a limb the heavy strike does not, and move joined parts together so no gap opens. Simulate in Rig Studio takes turns between the heavy strike and this one.

### Close-up layers and phase swaps

A creature with `colossal` phases can change parts between phases and carry sharper art for its crops. Both are optional.

- **Phase swap.** Put the alternate cutout in `parts/` and `parts`, bound to the bone of the part it replaces. Leave it out of `draw_order`. Add `"swap": {"fist_far": "fist_worn"}` to each phase that shows it. The reveal uses the last phase's swaps, including slots that phase omits, so repeat lasting damage there.
- **Close layer.** Save PNGs in `characters/<id>/close/` and list them under `close`. `"boot_near": {"scale": 24}` replaces that part. `"toe_pins": {"over": "boot_near", "size": [20, 12], "anchor": [-12, -35], "scale": 24}` sits on top. The anchor is the part's pivot measured from the layer's top left. `scale` is texture pixels per logical unit, above the ordinary 4. A phone at 3× pixel density shows the Colossus at about 31 in phase 1 and 26 later. `over` can name an alternate part.

Close art sharpens the ordinary part without changing its outline or contact. The game draws it only where ordinary art would be enlarged, so the reveal never uses it. It loads the current and next phase, holds at most `close_budget_mb` in rig/master.json of decoded pixels, and releases everything with the encounter. The ordinary part is drawn until a layer arrives, or if it fails.

Run `python tools/validate.py --test-close` and `node tests/bot.mjs closeLayers` after changing this code. `--inspect-large` includes both features in its phase crops and reports the coarsest art visible in each. Studio's **Phase** control shows swaps and hidden parts at ordinary resolution. See the [test fixture](reviews/art-02.jpg), ordinary art on the left.

### Boss design and review

1. Start from an anatomy reference and a gameplay action. Record the reference link and what you learned in the design notes. Draw original art. Check the outline at player scale before adding encounter scale. Prefer a readable creature with a clear face and weight-bearing structure. Avoid floating props with an eye as the entire design.
2. Give each creature a recognisable silhouette and one focal feature. Separate load-bearing anatomy, moving attack parts and supporting details. For example, Bone Colossus has an independent skull, mandible, ribcage and gauntlet. Amber Stag has separate jaws, wing cases and three leg groups. Use named anatomical pivots. Keep the resting pose complete under moving layers.
3. Match OUTLINE.md. Use broad cel shadows, a light-facing edge and restrained material details. Show overlapping plates on shells, socket depth on bone and visible hinges on claws. Keep accents clear of outlines and eyes. Inspect at phone size and remove marks that merge into dark patches.
4. Register the required family parts in tools/validate.py. Bosses need at least four required parts with two or more moving joints in both preparation and strike. Keep anchors inside cutout bounds. Set a unique unlock distance and measure frontExtent against the reach of the attack.
5. After assembly and validation run python tools/boss_poses.py. Inspect the boss-poses.png it writes (not committed) at rest, full preparation, halfway through the swing and at contact. Keep eyes readable and joints connected. Check that planted limbs meet the baseline. Test every phase for root movement, HUD clearance, damage timing and spacing. For chapter encounters excluded from Practice, use internal campaign fixtures without exposing a boss selector. The sheet isolates joint rotation and omits whole-body movement.

For a threatening expression, shape the eye socket and brow around the direction of attack. Keep a small catchlight visible. Use the jaw, horns, tusks or claws to reinforce the pose. Keep teeth grouped and readable. For bites, give the lower jaw its own pivot near the hinge and inspect its overlap with the head throughout the attack. Keep moving crowns and horns attached through the full arc.

In staged rigs, `RigDetail.solve` ignores a parent's growth. Scaling a limb's parent therefore lifts its planted hand or foot, so leave growth off anything above a limb.

In creature rigs, `validate.py` treats any part whose name starts with `fore` as a foot that must touch the ground, so never name a forearm that way.

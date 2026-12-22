# Porcelain / prism batch — candidate, 2026-12-19

Base: main `6098e6fd28afce20e97834e84b6b72529ba9214b`. This review does **not** approve a merge: live browser and Practice acceptance are still outstanding.

## Asset inventory and intent

| Category | ID | New artwork |
|---|---|---|
| Playable body + head | `vesper_cartographer` | Windswept slate and ice-blue quiff, layered travel clothes, compass-hilt cutlass |
| Small encounter | `salt_imp` | Kelp-fin crest, salt-green skin, driftwood and coral cudgel; humanoid chop at 1,280 m |
| Big encounter | `prism_scorpion` | Nine independent scorpion cutouts, amethyst shell, mineral pincers and curling stinger; chop then flurry at 6,500 m |
| Modular armour | `porcelain_vanguard` | Ceramic cuirass, two swivelling shoulder plates, two greaves, short mantle |
| Helmet | `glassmariner` | Open glass/metal mariner cap with offset compass fin |
| Accessory | `waypoint_pin` | Brass compass pin with red cloth tassel |
| Weapon | `seam_ripper` | Broad asymmetric mineral edge set in a copper blade cage |
| Shield | `tessera_guard` | Flared ceramic fan, brass rib and central diamond |

All hero geometry, eye-state textures, original hand masks and cuff trim contracts are inherited from active Samurai using `tools/author.py`; the head and body artwork, weapon and equipment were painted at texture resolution. Both humanoids have independent head, clothes, hands, eyes and weapon layers. The 18 archived characters and existing runtime assets are unchanged. The source cutouts and manifests are the authoritative edit files; [source parts](source-parts.png) shows the new cuts on one grid. All independent gear uses the master slot joints; the head + body pair is one playable ID. Flight is an armour property, not a separate picker. Accessory is available independently in the studio but the campaign's existing no-accessory-picker rule is unchanged.

The [San Diego Zoo scorpion anatomy reference](https://animals.sandiegozoo.org/animals/scorpion) informed the boss's raised curved metasoma, two pedipalps and four leg pairs. The stinger belongs to the metasoma cutout to maintain continuity; each pedipalp rotates separately. The broad shell and jewel-like surfaces are original fantasy artwork. It faces the hero with a claw chop, and alternates flurry attacks below half HP. The resting forward extent is 90.05 game units at scale 1.18 × 0.75, versus 39 for the unarmed Samurai; the extra spacing is 51. Preparation/contact forward extent is 88.28/89.61. Rest, prepare and strike bottom is 189.75 logical units (ground 190); both gait extremes are 190.5, less than one logical unit of platform overlap. These are static rig-space measurements, not live game clearance certification.

## Offline review

- [Vesper four-way comparison](../../characters/vesper_cartographer/comparison.png), [Salt Imp four-way comparison](../../characters/salt_imp/comparison.png): shared baseline and donor scale. Armed uses its own weapon; unarmed and unequipped are the same because the humanoids carry no detachable armour or helmet.
- [All six heroes, full new gear, open/closed/wide and walk/strike extrema](cross-hero-gear.png); [individual gear swaps](single-equipment.png); [new humanoids, base/armed/katana/short weapon](humanoids-motion.png). Offline frames use the repository assembler with the master bone hierarchy applied and rounded to a logical pixel; panels are drawn at 390/440 × 0.75 px per logical unit. The review canvas expands to retain the full downward swing. Full rear wind-up conceals the weapon behind the body by design; both fists and shoulder joints remain attached. The full kit's shield stays in front, and the helmet leaves all eyes visible. Armour, boots and mantle can be inspected in the individual swaps.
- Boss four poses (build with `python tools/boss_poses.py`): inspect final row (rest, wind-up, half swing, contact). Check the raised stinger, moving pincers and planted feet. Corrected initial below-ground render and reduced leg swing to avoid deep platform penetration.

## Outline screening

[Native-pixel outline readings](outline-screening.json) record each new painted part (including both generated hands; grip uses the identical far hand image). At near-axis alpha edges, measured from the 50% alpha boundary to a continuous opaque colour brighter than dark ink. Every clean reading is within 12–16 texels; median 14 except hands (13) and shield (15). At least three cardinal directions per part, four on all except the two small greaves. Dark-on-dark ink merges, seams touching the edge, pointed tips, and narrow corners are excluded from the clean range and recorded as merged/dark candidates. No thin readings. Visually inspect the source sheet and the assembled comparisons; these are screening measurements, not a claim that ambiguous edges were individually certified. All newly painted cutouts use the 14 texel inward outline and broad upper-left cel shading; eye states and exact hand geometry remain locked.

## Automated and logic-only checks

- `python tools/assemble.py` regenerated each assembled frame, the four-way comparisons, embedded studio, lineup and manifest.
- `python tools/validate.py`: **35 rigs including 29 enemies and 66 standalone gear packs**. No geometry/manifest errors.
- `python tools/boss_poses.py`: regenerated the pose sheet.
- Node syntax check of extracted inline game and assembled studio scripts: pass.
- Isolated Node test of the actual game enemy movement, attack-clock and contact functions, a 60 Hz clock with fixed hero, deterministic rolls, no UI, and a stub damage receiver: Salt Imp contacted twice at 0.683 s against scheduled 0.670 s, stopped at x=193.24 (target 193). Prism Scorpion contacted at 0.950 s against 0.940 s, then two phase-2 hits at 0.717 and 0.933 s against scheduled 0.705 and 0.925 s, stopped at x=246.99 (target 246.52). The hits were within a simulation tick of their scheduled times and the 0.217 s flurry interval matches the 0.22 s target. This checks clock and spacing formulas only, not real Practice, visual timing, health bar/HUD, hit feedback, camera, browser console, or actual hero AI.

## Required acceptance still blocked

Chromium could not launch in the execution environment because the installed wrapper points to a missing browser binary; the cloud browser rejected the local file protocol under its URL policy. No browser screenshot or inspection at the actual 390×844 viewport, console review, or live Practice run was possible. Do not merge until browser tests are run and all issues fixed. Check both `/?practice=salt_imp` and `/?practice=prism_scorpion` (including both boss phases) with the new equipment and the original loadout. Verify the new Studio accessory row, Gear, portrait viewport, all expressions and motion extrema using the actual renderer.

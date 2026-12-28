# Ground contact · ART-75

[Game renderer captures](ground.png) · [Reduced stance comparison](stance.png)

Each number identifies the same rig in both sheets. Chromium, seed 17, idle at t=0, using makeEnemy and drawEnemy for every manifest enemy. The red line is GY. The first sheet isolates the bottom 102 pixels above the floor at 390 pixels wide. For oversized enemies the marked cells zoom out to scale 2 and remove phase cropping and focus translation to expose the supports. The second sheet caps scale at 0.85. These are stance checks, not an animation sweep.

## Rework proof

Show a straight, visible load-bearing span per planted foot, root, coil or pad on the same ground line. Keep the gaps between feet. Rounded corners are fine. A tangent point, visible daylight, tilted sole or buried outline fails. Allow a pixel of raster rounding. Judge the supporting anatomy independently of weapons and shadows. For flyers check the lower silhouette against a parallel line at hover height. Preserve deliberate lift.

Capture idle, full preparation, impact and recovery at phone framing with a baseline overlay. Include the full reveal where focus hides the base. Check the supporting side during weight transfer. Link the proof to the corresponding repair row so a later pass only fixes outstanding faults.

## Idle audit

| Cell | Rig | Result | Observation or follow-up |
|---:|---|---|---|
| 0 | Ash Reaver | Pass | Level support |
| 1 | Astral Ram | Pass | Level support |
| 2 | Bandit Assassin | Pass | Level support |
| 3 | Bandit Bruiser | Pass | Level support |
| 4 | Bandit Marksman | Pass | Level support |
| 5 | Bandit Raider | Pass | Level support |
| 6 | Bell Knight | Pass | Level support |
| 7 | Briar Warden | Pass | Repaired in ART-79: two level root feet with a gap, [phone proof](../../rig/reviews/art-79.png). The unchanged walk still rocks each foot. |
| 8 | Bronze Herald | Pass | Level support |
| 9 | Burrhog | Pass | Level support |
| 10 | Cinder Drake | Pass | Level support |
| 11 | Coil Archer | Pass | Fixed by the ART-10 rebuild |
| 12 | Crown Sentinel | Pass | Level support |
| 13 | Dire Wolf | Pass | Level support |
| 14 | Fire Wisp | Pass | Repaired in ART-81: a level underside at the old hover height that stays level while the core turns, [phone proof](../../rig/reviews/art-81.png). |
| 15 | Frost Seer | Pass | Level support |
| 16 | Ghoul | Pass | Level support |
| 17 | Goblin Archer | Pass | Level support |
| 18 | Goblin Outrider | Pass | Level support |
| 19 | Goblin Sapper | Pass | Level support |
| 20 | Goblin Scout | Pass | Level support |
| 21 | Goblin Shaman | Pass | Level support |
| 22 | Hollow Strider | Pass | Level support |
| 23 | Lantern Eel | Pass | Rebuilt in ART-16: planted level belly that never turns, [phone proof](../../rig/reviews/art-16.png) in the lower rows |
| 24 | Moon Duelist | Pass | Level support |
| 25 | Orc Warrior | Pass | Level support |
| 26 | Quarry Guard | Pass | Level support |
| 27 | Reed Hydra | Pass | Level support |
| 28 | Reef Widow | Pass | Repaired in ART-78: four flat pads on one line, [phone proof](../../rig/reviews/art-78.png). The unchanged walk still tilts the feet |
| 29 | Rime Archer | Pass | Level support |
| 30 | Rime Guard | Pass | Level support |
| 31 | Root Ox | Pass | Level support |
| 32 | Salt Imp | Pass | Level support |
| 33 | Skeleton Guard | Pass | Level support |
| 34 | Sun Knight | Pass | Level support |
| 35 | Thorn Elder | Pass | Repaired in ART-80: six level root toes on the ground line, [phone proof](../../rig/reviews/art-80.png). The unchanged walk still rocks each foot. |
| 36 | Thorn Sentinel | Pass | Level support |
| 37 | Abyss Leviathan | Pass | Repaired in ART-67: level chest and tail pad, [phone proof](enemy-art.md#abyss-leviathan-art-67) |
| 38 | Abyssal One | Pass | Fixed by the ART-30 rebuild |
| 39 | Abyssal Spider | Fail | ART-78 · Broaden pointed or dangling ends into pads on one line. |
| 40 | Amber Stag | Pass | Repaired in ART-58: six planted flat feet, [phone proof](enemy-art.md#amber-stag-art-58) |
| 41 | Blood Harbinger | Pass | Repaired in ART-69: two level feet at hover height, [phone proof](enemy-art.md#blood-harbinger-art-69) |
| 42 | Bone Colossus | Pass | Rebuilt in ART-55: flat feet and fingertips, [phone proof](enemy-art.md#bone-colossus-art-55) |
| 43 | Cinder Basilisk | Pass | Level support |
| 44 | Drowned Idol | Pass | Fixed by the ART-24 rebuild |
| 45 | Dune Serpent | Pass | Repaired in ART-53: planted flat coil, [phone proof](enemy-art.md#dune-serpent-art-53) |
| 46 | Dusk Wyrm | Pass | Level support, kept through motion in ART-72, [phone proof](enemy-art.md#dusk-wyrm-art-72) |
| 47 | Eclipse Devourer | Pass | Level support |
| 48 | Ember Drake | Pass | Level support |
| 49 | Eternal King | Pass | Level support |
| 50 | Frost Harrow | Pass | Repaired in ART-68: four planted level feet, [phone proof](enemy-art.md#frost-harrow-art-68) |
| 51 | Frost Wyrm | Pass | Repaired in ART-77: planted level coil, [phone proof](../../rig/reviews/art-77.png) in full framing with the base enlarged below: P1 then P2, each idle, preparation, impact, recovery |
| 52 | Gale Chimera | Pass | Repaired in ART-62: four planted level paws, [phone proof](enemy-art.md#gale-chimera-art-62) |
| 53 | Hollow Gaze | Pass | Repaired in ART-49: four level tendril pads, [phone proof](enemy-art.md#hollow-gaze-art-49) |
| 54 | Hollow Moon | Pass | Level support |
| 55 | Infernal Titan | Pass | Redrawn by ART-20, flat through every blow |
| 56 | Iron Behemoth | Pass | Redrawn by ART-18, flat through every blow |
| 57 | Iron Boar | Pass | Repaired in ART-57: four planted split hooves, [phone proof](enemy-art.md#iron-boar-art-57) |
| 58 | Living Mountain | Pass | Level range, fists and strata since [ART-28](enemy-art.md#living-mountain-art-28) |
| 59 | Mire King | Pass | Repaired in ART-59: four planted flat webbed feet, [phone proof](enemy-art.md#mire-king-art-59) |
| 60 | Mountain Troll | Pass | Level support |
| 61 | Ogre Brute | Pass | Rebuilt in ART-40: flat feet and finger tips, [phone proof](enemy-art.md#ogre-brute-art-40) |
| 62 | Orc Warchief | Pass | Rebuilt in ART-51: flat boots, [phone proof](enemy-art.md#orc-warchief-art-51) |
| 63 | Prism Scorpion | Pass | Level support |
| 64 | Reef Tyrant | Pass | Repaired in ART-54: four planted flat feet, [phone proof](enemy-art.md#reef-tyrant-art-54) |
| 65 | Rift Manticore | Pass | Level support |
| 66 | Siege Tortoise | Pass | Rebuilt in ART-50: four planted clawed feet and a flat shell floor, [phone proof](enemy-art.md#siege-tortoise-art-50) |
| 67 | Sky Manta | Pass | Repaired in ART-52: level belly plates at hover height, [phone proof](enemy-art.md#sky-manta-art-52) |
| 68 | Solar Sphinx | Fail | ART-80 · Align raised, uneven or sloping bases with the floor. |
| 69 | Stone Giant | Pass | Redrawn by ART-19, flat through every blow |
| 70 | Storm Roc | Pass | Repaired in ART-60: two level feet at hover height, [phone proof](enemy-art.md#storm-roc-art-60) |
| 71 | Sunbreaker | Pass | Rebuilt in ART-66: flat feet, [phone proof](enemy-art.md#sunbreaker-art-66) |
| 72 | Tempest Hydra | Pass | Rebuilt in ART-70: four flat paws, [phone proof](enemy-art.md#tempest-hydra-art-70) |
| 73 | The Colossus | Pass | Level support |
| 74 | Thunder Golem | Fail | ART-80 · Align raised, uneven or sloping bases with the floor. |
| 75 | Thunder Revenant | Pass | Rebuilt in ART-64: flat feet and landing fists, [phone proof](enemy-art.md#thunder-revenant-art-64) |
| 76 | Veiled Seraph | Fail | ART-81 · Flatten the lowest contour while preserving flight height and motion. |
| 77 | World Serpent | Fail | ART-77 · Replace the rounded or tilted resting arc with a straight bearing edge. |
| 78 | Wraith Knight | Pass | Level through motion since ART-73, [phone proof](enemy-art.md#wraith-knight-art-73) |

## Planted-span check · ART-76

Not added. The check tried was the widest run of pixels within 1 game px of a rig's lowest row, on neutral renders without gear.

| Synthetic support | Widest run, game px |
|---|---:|
| Flat 12 px pad | 12 |
| Round end, radius 20 px | 12 |
| Round end, radius 100 px | 26 |
| 40 px sole tilted 2 degrees | 20 |
| 40 px sole tilted 5 degrees | 9 |
| Two 12 px feet, one lifted 3 px | 12 |

A large curve or slight tilt reads as a wider pad than a real small one, and a lifted foot simply drops out. On the 79 audited rigs the best single threshold (13 px) matched 64 verdicts. The failing Coil Archer measured 489 px and the passing Rift Manticore only 6 px. Telling these apart needs every support marked by hand on each pose, which is the same work as looking. Use the [manual check](../../rig/AGENTS.md#flat-bottoms).

## Motion recheck · BUG-46

The idle audit and the passes before ART-18 judged staged bosses at rest. All seven rebuilt before it were recaptured with `capture.mjs --proof`, and every stage key was measured at the foot of each supporting part. Frost Wyrm has no stage keys and was judged from her sheet.

| Rig | Result | Observation |
|---|---|---|
| Abyssal One, Drowned Idol, Eternal King, Frost Wyrm, The Colossus | Pass | Supports stay level. Only deliberate lifts of a boot, limb, fist, sword or anchor leave the line. |
| Living Mountain | Repaired | The cliff turned with every lean and sank up to 4 units below the road. The lean now moves the head and the wall only slides. The lava seam grows upwards. |
| First Being | Repaired | The mantle turned and lifted one end of its hem by 2 units. It now swells from the hem. |

[Phone proof of both repairs](../../rig/reviews/bug-46.png). Staged bosses still on legacy art were not rechecked.

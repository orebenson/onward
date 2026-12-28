# Enemy art plan

Making one? Start with the [creature route](../../rig/AGENTS.md#creature-route), which names the few parts of this file to read.

Tickets: [art queue](../tickets.md#art-queue) and [legacy art queue](../tickets.md#legacy-art-queue).

## Full enemy and boss art rework

Every rework, including legacy rigs, needs [flat-bottom proof](flat-bottoms.md#rework-proof). Keep planted supports level throughout the strike and show the whole stance at reveal.

**Direction** · Use Terraria as a reference for intricate silhouettes, moving anatomy, material detail, phase transformations and memorable attack rhythms. Keep Onward's own designs and readable outlines. Each crop should show what is alive, where the weight rests and what is about to strike. A player should be able to recognise a boss from a close-up of the attacking limb. Keep the ground fixed and the hero, target and warning clear.

**Diagnosis at R5** · The 27 assembled rigs have 4–10 parts each. Several limbs and entire heads are single cutouts. In `enemy-combat.js` the focused pose is forced to zero. `drawChapterTell` and `drawWorldStrike` in `effects.js` independently enlarge and translate images of parts. The G3 and G4 change logs also record that six opponents were recoloured from G1 and G2. Of those six, prioritise Thorn Elder and Reef Widow after the pilots. Compare both against their donors as black silhouettes at gameplay size. Extra texture alone would leave the underlying problems visible. Solve motion, contact, framing and surface detail together.

1. **V0 · Shared rig and generation checks.** Capture the current 27 at phone size and mark the planted joint, active socket, damaging frame and reveal. Extend the creature rig, assembler, validator and Studio to support parented pivots, chained segments, bounded idle motion, per-phase layer swaps and separate close-detail layers anchored to the same bones. Choose detail resolution from actual pixels occupied by the crop. Load high-detail parts for the current encounter on demand and release them after exit. Preserve old rigs until migrated. Measure startup bytes, peak memory and frame times on the same phone before and after. Include a missing-detail fallback to the ordinary rig and a deterministic pose scrubber in Studio.
2. **V1 · Colossus pilot, counts as W1 art.** Replace the frozen pose with a sequence driven by GAME-01b's shared combat clock. An ankle flexes under weight, overlapping greaves shear apart, tendons draw articulated fingers into a fist, the planted wrist buckles, the jaw drops and the chest opens around a suspended beating heart. Build oversized rivets, chipped bevels and moving dust seams that stay sharp in the crop. Keep damage visible through later phases and the collapsing full-body reveal. The wrist must remain connected as the fist travels. Use the same transforms for the rendered fist, contact, warning and hit spark. Keep one HP pool through all four phases.
3. **V2a · Reed Hydra pilot, counts as G2a art.** Give each neck a different chain of vertebrae, jaw hinge and throat sac. The inactive head tracks the hero and the striking neck compresses, extends and recoils. Change overlap order as the necks cross. A clipped fang or a decorative rear head cannot deal a second hit.
4. **V2b · Frost Wyrm pilot, counts as L3 art.** Connect the planted coil to overlapping ice scutes, a flexing tail fan, hinged jaw and illuminated throat. Show frost climbing the throat before the breath, a contracting chest at release and ice shedding on stagger. Keep the tail-to-jaw handoff at grounded reach. Verify cancellation midway through the charge.

**Per-creature delivery** · Each named entry below is one further art ticket. The original IDs in parentheses identify shipped encounters. Each design must pass all six static tests in the rig guide before motion work. These 24 tickets plus the three pilots cover all 27 existing expansion opponents. Keep the existing rig ID, save keys, unlocks, rewards, attack counts and timing unless a separate balance ticket changes them. For staged art, use internal fixtures only. Check fifthBlock and the preceding route before moving the legacy fallback assertion to sixthBlock at R6. Retain the G4 pool through R6. Start from anatomy and a silhouette sketch in the shared rig. Redraw the major masses and joints, add occluded anatomy behind moving parts, close-up material detail, eye or breathing motion, anticipation, contact, recovery and a distinctive stagger or defeat. Preserve local damage in later phases. Use shared world motifs for scenery and shared effects for dust, water, sparks and projectiles. Retire the old detached attack path as each rig migrates.

| Art ID | Creature | Defining reconstruction and movement |
|---|---|---|
| ART-07 (G1a) | Quarry Guard | Layered quarried plates, leather suspension and a chipped pick. Shoulders lift before the pick arcs through both grips. |
| ART-08 (G1b) | Bell Knight | Openwork bronze bell, swinging clapper and chain mail. Show two separate clapper contacts before the lance thrust. |
| ART-09 (G1c) | Cinder Drake | Folding sail ribs, expanding chest and split jaw. Ember light runs from the ribs to the muzzle before the cone. |
| ART-10 (G2b) | Coil Archer | Stacked coils carry an armoured torso. Bend bow limbs under a taut string, then release the nocked arrow from the drawn tip. |
| ART-11 (G2c) | Root Ox | Braided root horns and independently loaded shoulders. Two planted hoof scrapes lead into a low, heavy charge. |
| ART-12 (G3a) | Thorn Elder | Twisting bark fingers part around a pulsing bud. Petals fold shut on interruption. |
| ART-13 (G3b) | Crown Sentinel | Offset layered pauldrons, articulated visor and two-handed grip. Separate the shoulder feint from the committed chop. |
| ART-14 (G3c) | Bronze Herald | Engraved shield bosses and hinged forearm straps. Brace behind the shield and drive the bash through the planted foot. |
| ART-15 (G4a) | Reef Widow | Coral sockets, alternating jointed legs and serrated hook. Show tension passing along the hook limb before release. |
| ART-16 (G4b) | Lantern Eel | Curved spine, transparent fin rays and luminous organs. Light travels from lure to gills before the pulse. |
| ART-17 (G4c) | Astral Ram | Segmented spiral horns, star inlays and a fleece mantle. Horns dip as hind legs compress and push off. |
| ART-18 (L1) | Iron Behemoth | Sliding piston sleeves, hoses and pressure valves. A seized knee vents before paired hammers recoil independently. |
| ART-19 (L2) | Stone Giant | Separate stone phalanges grip the boulder. Pebbles escape before release and fingers drag through the return sweep. |
| ART-20 (L4) | Infernal Titan | Basalt heel plates separate over lava seams. Pressure rises through the arm, the fist embeds, then a fissure erupts. |
| ART-21 (L5) | Abyssal Spider | Eight alternating leg chains, layered abdomen and folding fangs. Web tension and two distinct jaw closures cue bites. |
| ART-22 (L6) | Mountain Troll | Scarred knuckles, rope-bound club and rolling shoulders. The elbow absorbs the slam and drives a weighted backswing. |
| ART-23 (L7) | Thunder Golem | Sliding conductive rings and an exposed capacitor. Visible arcs step between rods before crossing the chest. |
| ART-24 (L8) | Drowned Idol | Barnacle-covered masonry and individually tensioned links. The anchor pulls the shoulder down and water drains through its mask. |
| ART-25 (L9) | Solar Sphinx | Flexing paw pads, retracting claws and articulated sun discs. A harmless feint precedes the real lens alignment and beam. |
| ART-26 (L10) | Hollow Moon | Fractured crust around a nested iris. Orbiting fragments cast shadows as the lens closes, keeping HUD contrast intact. |
| ART-27 (W2) | World Serpent | A continuous spine drives overlapping scales behind the foreground coil. The return ripple reverses, fang embeds and venom sac empties. Unwind across distant valleys. |
| ART-28 (W3) | Living Mountain | Integrate forests and strata into moving fingers, chin and spine. Roots stretch over the widening fault. Reveal the mountain range settling. |
| ART-29 (W4) | Eternal King | Articulate the sword grip, signet hand and crown segments. Cloth and chain lag behind the leaning throne. The decree draws breath and the crown fractures on defeat. |
| ART-30 (W5) | Abyssal One | Tapered tentacle chains compress individual suckers. Transfer weight between anchored limbs. Open layered eyelids and drain water to reveal the complete seabed creature. |

**Future designs** · Four new creatures ship under G5, W7, W8 and W9. Build Ash Wyvern with folding wing spars, The First Dragon with a chest-to-throat ignition chain, The Devourer of Worlds with a layered consuming maw and The First Being with eight individually moving seals. Apply the complete generation checks to all four. W6 uses the shared Hollow Gaze rig.

**Acceptance for every art ticket** · Review side-by-side gameplay clips at 390×844 of idle, anticipation, impact, recovery, interrupted attack, transition and defeat where applicable. Include one comparison with the camera locked and particles hidden. Movement must remain legible in silhouette. Reject visible gaps, detached limbs, stretched or blurry edges, static crops behind moving overlays, sliding feet, warning occlusion and decorative hits. Verify a short grounded weapon and long flying weapon, normal and reduced effects, muted cues, pause, stagger, defeat mid-cast and reload. Record contact frame versus damage frame, peak memory and frame-time change. Rebuild and validate from `rig/`, inspect boss poses and Studio Moves, and run relevant bot scenarios before merging. Check for extra hitboxes from detail layers at ART-31 and again as each new creature ships.

## Intricacy checks in the generation pipeline

**Enforced for new and changed large rigs.** Use [Dusk Wyrm](../../rig/characters/dusk_wyrm/assembled.png) and [Wraith Knight](../../rig/characters/wraith_knight/assembled.png) as the quality floor for organic and armoured designs respectively. In the dragon, examine the cranial plates, recessed eye, teeth, wing struts, rib gaps and articulated claws. In the knight, examine the visor vents, fitted overlapping plates, linked chains, blade inlays and segmented boots. Their richness is distributed across the body. Match that degree of purposeful construction in an original design. Never require the same anatomy, colours or ornament.

- **ART-00** freezes reference stills and measured ranges. Compare [R5 Frost Wyrm](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/frost_wyrm/assembled.png) and [R5 Eternal King](../../rig/characters/eternal_king/assembled.png) as known under-detailed controls. Pin all four to baseline commit `2e3ff20` so redesigning them cannot silently move the benchmark. Include organic, armoured and unusual silhouettes in calibration. Keep reference versions explicit and reproducible offline.
- **ART-00b** adds a shared preflight to the existing creature rig pipeline. `rig/tools/author.py` only maps humanoid donors. Creature source cutouts enter through `render()` and `build()` in `rig/tools/assemble.py`. Expose draft diagnostics there and reuse the same checks from `rig/tools/validate.py`. Score neutral composites at equal occupied height, at phone scale and in each actual phase crop. Mask background and outer outline. Measure internal boundaries that survive downsampling, distinct nested shapes and how widely detail is distributed across occupied regions. Compare greyscale and silhouette similarity against earlier rigs to catch recolours. Test noisy textures, outline inflation, tiny decorations and identical art divided into more parts. Never award points for bone count, animation, particles or file size.
- **ART-00c** calibrates per-measure limits from the reference renders and records measured values, thresholds and false positives. No arbitrary minimum part count or single density score. Both references must pass. Both sparse controls must fail for insufficient interior construction even when animated or subdivided. A recolour must fail originality. Require the weakest gameplay crop to pass independently. A dense patch on a crown cannot compensate for a blank torso. Keep warnings for unchanged legacy sources until each migrates. New or changed large art cannot bypass the gate by changing pool labels.
- **Failure path** · Stage outputs before writing the manifest, assembled images or Studio. Exit nonzero on failed checks, identify the region and comparison image, preserve the last passing build and let the generating agent redraw the source and rerun. The present assembler combines supplied artwork and cannot invent a better illustration. The agent also assesses the six semantic criteria against the images because pixel statistics alone cannot certify intentional design. No owner approval, automatic threshold relaxation or manual pass flag. Test stale evidence, partial failures, a corrected redraw and identical results on rerun.

## ART-00 baseline at R5

Measured from the [R5 source tree](https://github.com/orebenson/onward/tree/2e3ff20/rig/characters). Freeze the four assembled images below by commit and SHA-256 prefix. Use the same files from that checkout offline. The two sparse controls must stay pinned as their live replacements change.

| R5 still | SHA-256 prefix | Interior contrast at 192 px / 96 px | Observation |
|---|---|---|---|
| [Dusk Wyrm](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/dusk_wyrm/assembled.png) | 494cc8467971 | 66.8% / 89.6% | Readable struts, individually fitted teeth and gaps between ribs even at small scale. |
| [Wraith Knight](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/wraith_knight/assembled.png) | 6f67c499e416 | 57.2% / 79.7% | Bevels, chain crossings and segmented greaves distribute detail beyond the visor. |
| [Frost Wyrm](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/frost_wyrm/assembled.png) | b40500aa82c3 | 26.4% / 43.7% | Long flat stretches of neck between the head and coil. |
| [Eternal King](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/eternal_king/assembled.png) | 48aba5ffb6dc | 17.9% / 29.5% | Unbroken panels occupy most of the throne and robe. |

For the contrast probe, crop the RGBA composite to its alpha bounds. Resize to the given height with Lanczos, rounding proportional width. Keep pixels with alpha above 246 throughout a centred 7×7 window. Report the percentage whose 3×3 greyscale range is at least 56 on a 0–255 scale. This measures surviving boundaries. Noise or a thick internal outline can also score highly, so never accept a rig on contrast alone.

[**Portrait baseline**](../../rig/reviews/art-00.jpg) · Rows run left to right in alphabetical rig ID order, with each reveal after its phase crops. Chromium at 390×844, 12 greater preparations, 36 chapter phase preparations and 15 full reveals. Use a stationary starter at 15 km with an empty lane in an isolated fixture, force one actor, use hero reach minus two for greater spacing, and start each chapter phase at its declared HP threshold. Capture 62% of the first windup and 36 updates of 1/30 s after defeat. Keep combat zoom and HUD. This checks framing only. Use these observations with the matching [reconstruction briefs](#full-enemy-and-boss-art-rework).

| Rig | Preserve | Rebuild first |
|---|---|---|
| Quarry Guard | Bent pick profile | Grip merges into pick. Separate collar, strap and hand. |
| Bell Knight | Flared helm | Blank bell wall. Hollow the skirt and expose clapper. |
| Cinder Drake | Serrated wing | Solid sail. Separate membrane panels and ribs. |
| Reed Hydra | Paired jaws | Neck overlap hides the far throat. Separate both roots. |
| Coil Archer | Wide bow arc | String bypasses hand. Connect nock and fingers. |
| Root Ox | Horn sweep | Plain brow. Interlock root bands through the horn base. |
| Thorn Elder | Raised bud | Guard chassis dominates. Replace boots with spreading buttress roots. |
| Crown Sentinel | Visor slit | Bell outline dominates. Build an asymmetric layered crest. |
| Bronze Herald | Round shield | Bell armour repeats. Expose the bracing arm behind a curved shield. |
| Reef Widow | Hook tip | Archer torso dominates. Replace coils with a jointed reef carapace. |
| Lantern Eel | Blue spines | Hydra-like paired heads. Build one flowing spine and suspended lure. |
| Astral Ram | Yellow horn arc | Ox chest repeats. Separate fleece from the curling horn base. |
| Iron Behemoth | Burning joint hub | Knee fills with rings. Expose piston and hoses behind the hub. |
| Stone Giant | Boulder grip | Wrist crop reads as a gem. Carve knuckle recesses around it. |
| Frost Wyrm | Curved ice spine | Tail crop becomes a stripe and jaw a dot. Give both interlocking scutes. |
| Infernal Titan | Crown flame | Fist crop is a hot seam. Wrap it over articulated knuckles. |
| Abyssal Spider | Tall leg arch | Needle and fang share white wedges. Distinguish sockets and barbs. |
| Mountain Troll | Long reach | Elbow and club are rectangles. Add tendons and separate lashings. |
| Thunder Golem | Coil crown | Chest becomes concentric circles. Build insulating rings around a recessed capacitor. |
| Drowned Idol | Seated statue | Anchor and chain are thick curves. Expose link joins and rusted flukes. |
| Solar Sphinx | Gold fan | Paw and chin become bands. Add recessed claws and split jaw plates. |
| Hollow Moon | Broken crescent | Lens loses its position in a plain field. Nest shutters around the exposed pupil. |
| The Colossus | Crowned lean | Ankles and knuckles lose anatomy. Carry the heart seal through articulated armour. |
| World Serpent | Wide loops | Fang crop is flat gold. Build enamel ribs around a venom channel. |
| Living Mountain | Ridge silhouette | Fault crop becomes a stripe. Expose tilted strata and buried roots. |
| Eternal King | Seat and crown | Signet consumes the hand. Show fingers bearing the ring and an inset stone. |
| Abyssal One | Central eye | Disc suckers and pupil lose scale. Add pleated lids and recessed rims. |

## ART-00c gate calibration

The line, coverage, weakest and contrast limits sit near the midpoint between the weaker reference and the stronger sparse control. Coherence and gradient reject noise, so they sit just outside the reference range. All must pass. There is no combined score. `Line` is the share of interior showing directional boundaries, `coverage` the share within three pixels of one, `weakest` the lowest coverage in a 3×3 cell, `coherence` the share of edges that keep a direction and `gradient` the share of fill that is not flat.

| View | Measure | Dusk Wyrm | Wraith Knight | Frost Wyrm | Eternal King | Limit |
|---|---|---:|---:|---:|---:|---:|
| Full, 192 px | Line | 52.1 | 41.3 | 24.6 | 16.7 | 33 |
| | Coverage | 96.6 | 93.7 | 71.8 | 51.7 | 83 |
| | Weakest | 89.8 | 84.8 | 52.3 | 29.1 | 68 |
| | Coherence | 78.3 | 75.4 | 88.0 | 81.8 | 65 |
| | Gradient | 63.3 | 59.5 | 15.1 | 17.4 | 65 at most |
| Phone, 96 px | [Contrast](#art-00-baseline-at-r5) | 89.6 | 79.7 | 43.7 | 29.5 | 62 |
| | Weakest | 81.7 | 88.0 | 64.1 | 30.5 | 73 |
| | Coherence | 57.9 | 53.6 | 77.0 | 68.6 | 46 |
| Phase crop | Line | 28.7 | 25.5 | 19.2 | 11.7 | 22 |
| | Coverage | 78.8 | 74.5 | 62.0 | 35.4 | 68 |
| | Coherence | 82.8 | 79.0 | 96.7 | 91.0 | 70 |

Crop figures for the references are the weakest 390×371 window at source resolution. For the controls, line and coverage are the strongest actual phase crop. Any enlargement above source resolution also fails.

**Detail gain** · A redraw must raise phone contrast by 5 points and put new boundaries, where the old art had no tonal change, across 3% of the interior. Hue shifts, channel swaps and stronger contrast on 54 rigs added at most 1.6%. Other finished designs measured against seven rigs due a redraw added at least 4.6%.

**False positives and limits of the measures** · Mire King, Sunbreaker and Veiled Seraph meet the full and phone limits as they stand, and so does The Colossus, though all 36 legacy phase crops fail. Weakest cell is not used on crops because one good Dusk Wyrm window scores 18.7. Nested shape counts were dropped because they did not separate references from controls at 96 px. In 840 noise trials on three sparse rigs, nothing up to 70% opacity passed. One of 210 at 85% opacity did. Neat repeated hatching and an old drawing that is both stretched and recoloured can fool the numbers. The agent must reject those by eye.

## Legacy enemy audit

**Requested by the owner, 2026-12-21.** Check every existing enemy against the [art detail standard](../../rig/AGENTS.md#art-detail-standard-owner-mandatory) and add a ticket for each one that misses it. This queue comes after the art queue and before the endgame queue.

**Decided · bosses and mini bosses only (owner, 2026-12-21).** Human-sized enemies are fine as they are. ART-32 to 39 and ART-41 to 48 are dropped and their ids are not reused. ART-40 and ART-49 to 71 remain (24 tickets).

**Audit result** · The game has 75 enemies and bosses. 27 already have a rebuild ticket (ART-03 to 05 and ART-07 to 30). Of the other 48, 5 fit and 43 do not. The 43 are covered by 40 tickets, ART-32 to ART-71.

**Method** · Every assembled still was inspected by eye, large and at phone size, beside the rebuilt Frost Wyrm and Reed Hydra, Dusk Wyrm and Wraith Knight. The ART-00 contrast probe agreed. At 96 px the four references score 80–90%, the other three that fit 72–77%, and everything that fails 66% or less. Outlines of the part files were compared to find reused art.

| Creature | Verdict | Reason | Ticket |
|---|---|---|---|
| Briar Warden | Fits | Layered canopy, bark mask, stone fists and blossoms. Bark, leaf and stone read apart. | None |
| Hollow Strider | Fits | Jagged outline, open ribcage, jointed-looking limbs and separate claws. | None |
| Dusk Wyrm | Fits | Quality reference. [Motion rebuilt](#dusk-wyrm-art-72), art kept. | ART-72 |
| Wraith Knight | Fits | Quality reference. | None |
| Veiled Seraph | Fits | Feather rows, recessed veil, halo and glaive overlap clearly. The plainest of the five. | None |
| Bandit Raider | Does not fit | Hero body in leather with a plain knife. Face, hair and blade are flat fills. | ART-32 |
| Burrhog | Does not fit | Leaf quills are layered and charming. The face, belly and four stub legs are smooth fills with no joins. | ART-33 |
| Ghoul | Does not fit | Large flat head with a few scar lines on the shared tunic. | ART-34 |
| Goblin Scout, Goblin Archer, Goblin Shaman | Does not fit | One goblin head and body in three palettes. Hat and weapon are the only differences. | ART-35 |
| Orc Warrior | Does not fit | Shares the Bandit Raider's armour outline. Flat head and a plain mace. | ART-36 |
| Skeleton Guard | Does not fit | Smooth head with lines for a skull, human eyes, a tunic and a flat shield. No bones visible. | ART-37 |
| Bandit Assassin | Does not fit | Shared tunic recoloured. Flat hood, mask and blade. | ART-38 |
| Thorn Sentinel | Does not fit | Shared tunic in green with a leaf crown and a plain spear. | ART-39 |
| Ogre Brute | Rebuilt | [Bedded rock slabs under turf, roots sunk in the seams, jointed fingers and lit cracks that run into both fists](#ogre-brute-art-40) | ART-40 |
| Dire Wolf | Does not fit | Flat blue shapes with straight peg legs. No fur structure. | ART-41 |
| Ash Reaver | Does not fit | Shared tunic with horns and a studded club. Skin and hair are single fills. | ART-42 |
| Fire Wisp | Does not fit | Three shapes. The sparsest art in the field pool. | No ticket |
| Rime Guard, Rime Archer | Does not fit | Best of the hero-built foes, with layered helmets. Both reuse one skull, tunic, sleeves and boots. | ART-44 |
| Frost Seer | Does not fit | Shared tunic in blue with a flat hat and hammer. | ART-45 |
| Sun Knight | Does not fit | Shared tunic, with the Skeleton Guard's shield. Flat helmet band and wing. | ART-46 |
| Moon Duelist | Does not fit | Shared tunic in purple. Hair, mask and sabre are flat. | ART-47 |
| Salt Imp | Does not fit | Hero body with painted colour patches and a simple cudgel. | ART-48 |
| Hollow Gaze | Rebuilt | [Lapped shell, layered lids and jointed tendrils](#hollow-gaze-art-49) | ART-49 |
| Siege Tortoise | Rebuilt | [Ringed scutes, strapped timbers and a shell that tucks and rolls](#siege-tortoise-art-50) | ART-50 |
| Orc Warchief | Rebuilt | [Fingers round a bound haft, scarred tusks, a beast skull on lapped plates and a torn standard](#orc-warchief-art-51) | ART-51 |
| Sky Manta | Rebuilt | [Ribbed wings, gill covers, layered mouth and jointed lamp](#sky-manta-art-52) | ART-52 |
| Dune Serpent | Rebuilt | [Two scaled loops, ribbed hood, venom glands and a hinged jaw](#dune-serpent-art-53) | ART-53 |
| Reef Tyrant | Rebuilt | [Lapped spined shell, coral and barnacles, hinged claws and planted jointed legs](#reef-tyrant-art-54) | ART-54 |
| Bone Colossus | Rebuilt | [Hunched skeleton with a stapled skull, spurred vertebrae, loose ribs and finger bones out of a riveted gauntlet](#bone-colossus-art-55) | ART-55 |
| Ember Drake | Does not fit | Clear head. The body is a smooth ball, with no scales and a flat sail. | ART-56 |
| Iron Boar | Rebuilt | [Lapped bristle rows, riveted face irons, ringed tusks on a hinged jaw and planted split hooves](#iron-boar-art-57) | ART-57 |
| Amber Stag | Rebuilt | [Hinged amber wing cases with a trapped fern and ant, opposed toothed jaws and six planted jointed legs](#amber-stag-art-58) | ART-58 |
| Mire King | Rebuilt | [Domed warts on wet hide, a ribbed throat sac, a corroded crown sunk in the scalp and four planted webbed feet](#mire-king-art-59) | ART-59 |
| Storm Roc | Rebuilt | [Rows of separate feathers on a three-joint wing, a hooked beak with a tongue, banded legs and level gripping talons](#storm-roc-art-60) | ART-60 |
| Prism Scorpion | Does not fit | Segmented tail reads well. The body is smooth, the legs merge and crystal appears only at the tips. | ART-61 |
| Gale Chimera | Rebuilt | [Bare tusked skull on a neck of vertebrae and sinew, wind-torn plume rows on a jointed wing and four planted paws](#gale-chimera-art-62) | ART-62 |
| Cinder Basilisk | Does not fit | Reuses the Siege Tortoise shell and Dune Serpent head in orange. | ART-63 |
| Thunder Revenant | Rebuilt | [Burnt skeleton in storm iron with a caged core, wound copper forearms, finger bones and two insulator rods](#thunder-revenant-art-64) | ART-64 |
| Rift Manticore | Does not fit | Ember Drake head on the Prism Scorpion body, recoloured. | ART-65 |
| Sunbreaker | Rebuilt | [Sun-forged giant with furnace doors, slag-crusted plates, a sun plate and a forge-hot maul](#sunbreaker-art-66) | ART-66 |
| Abyss Leviathan | Rebuilt | [Arched eel body with muscle bands and light organs, gill plumes, see-through fangs and webbed fins](#abyss-leviathan-art-67) | ART-67 |
| Frost Harrow | Rebuilt | [Lapped frost shields with raked spines, rows of parted ice fur, a wedge head with a saw jaw and two toothed rakes](#frost-harrow-art-68) | ART-68 |
| Blood Harbinger | Rebuilt | [Beaked skull on bare spurred vertebrae, bone wing arms with torn feathers hanging like a cloak, open ribs and hanging sinew](#blood-harbinger-art-69) | ART-69 |
| Tempest Hydra | Rebuilt | [Two storm heads on one four-legged body](#tempest-hydra-art-70). | ART-70 |
| Eclipse Devourer | Does not fit | Mire King head, Ogre Brute body and Reef Tyrant claws. | ART-71 |

## Pilot comparison (ART-06)

Use [ART-00 at R5](#art-00-baseline-at-r5) as the control. Compare commit `2e3ff20` with `5db5f22`. The three pilots pass visual review. Reuse their construction and motion techniques. Check rendering cost separately, especially when a large crop fills the screen.

| Pilot | What the 390×844 still and attack sequence show | Interior contrast at 192 / 96 px, R5 → rebuilt | Mean CPU ms per frame, R5 → rebuilt in phase order |
|---|---|---|---|
| [Reed Hydra](../../rig/characters/reed_hydra/source/art.py) | The old bite showed a wedge and a fang. Braids separate the orange throat from the reed bed. The shovel jaw folds down toward the hero and opens back out on recoil. Use the two neck chains for alternating strikes. | 18.7 / 38.5% → 66.9 / 90.3% | 12.1 → 12.6 |
| [Frost Wyrm](../../rig/characters/frost_wyrm/source/wyrm.mjs) | A flat blue point becomes a fan of overlapping ice blades. The raised tail clears the lane before the rake. The jaw opens around a tongue and rows of fitted teeth as frost gathers and releases. Use the jaw hinge and throat for interruptible breath. | 26.4 / 43.7% → 63.9 / 83.2% | 8.5 → 16.0, 13.8 → 16.8 |
| [The Colossus](../../rig/characters/the_colossus/source/motion.mjs) | The old diamond on a flat band is now a seal repeated below broken steps, over segmented fingers and above the heart. The planted foot lifts, the wrist turns with the sweep and the jaw hinges under the eye beam. The broken shell stays open during collapse. Use the staged joints for contact and damage swaps for the reveal. | 44.0 / 68.8% → 63.9 / 88.7% | 13.4 → 13.2, 27.0 → 10.9, 11.0 → 13.6, 10.5 → 20.4 |

Reproduce with seed 17 and the [bot harness](../../tests/bot.mjs). Hold a starter at 15 km in an empty lane, place Hydra at hero reach minus two and set each chapter phase to its HP threshold. Wait for close images. Sample the first attack at 2, 32, 62, 85, 100, 110, 125 and 145 percent of windup, including the 62% baseline still. Compare the chapter reveals 36 updates of 1/30 s after defeat. Use reedFoes, worldOne, firstBlock and behemoth for live timing checks.

For the CPU sample, use Chromium software Canvas at the same viewport, five warmup draws and 30 measured draws cycling through 62–81% of windup with a one-pixel readback per draw. Divide the change in Chromium Performance.ThreadTime by 30. This measures renderer thread work on the cloud host. Handset frame rate remains unverified. Profile the Wyrm tail (+7.5 ms) and Colossus heart (+9.9 ms) on device before using their costs as a target.

Manifest, master, starter and 75 enemies (rig JSON and ordinary parts) grew from 12,220,976 to 13,609,536 bytes. Estimated decoded ordinary RGBA grew from 237.24 to 242.90 MiB. Additional peak close art was zero for Hydra, 45.56 MiB for Wyrm and 47.46 MiB for Colossus against a 48 MiB cap.

### Reef Widow (ART-15)

The spider crab carries a segmented mantle on four legs that end in flat pads (ART-78). The first coil loads the shoulder and the second folds the wrist. The ivory tip reaches [190, 181] when the 1.78 s wind-up ends, then curls inward. A finisher breaks the load. The art keeps the original G4 hit and strike points. No new contact, phase or close layer.

- Rebuild from the repository root with `CHROMIUM=/usr/bin/chromium python rig/characters/reef_widow/source/build.py` and follow the rig assembly instructions. Run `node tests/bot.mjs abyssFoes` to check the moving point, both cues, interruption, recovery and dodging.
- At 390×844, seed 17, set distance to 22,500 m and place the Widow at `HX + heroReach(e) - 2`. With the starter weapon, HP held at 40 before contact and reached 35 on the contact frame. With Gatebreaker and Aether Seraph in reduced motion, HP stayed at 40 at the longer distance, as before. Checked the loaded wrist against both HUD bars, paused at half wind-up, and compared the black outline with Coil Archer.
- The ordinary cutouts grew from 111,151 to 261,195 compressed bytes and 3,328,448 to 3,662,528 decoded RGBA bytes. In a shared Chromium worker with software rendering, median draw time over 40 calls went from 11 to 30 ms grounded and 26 to 49 ms airborne. Concurrent builds and stalls over one second make those timings noisy. The higher sampled JS heap across the two cases went from 7.58 to 5.09 MB. This omits GPU memory and is not a device peak.

## What the pilots cost (FLOW-01)

Study of 2026-12-22 from the build session's own records, commits and PRs. The session record covers ART-03 (up to its unfinished handoff), ART-04 and ART-05 completely: 196 model calls and 396 tool uses. ART-03 was finished and ART-06 done in another tool that left no record. Their commits and PRs span about 11 and 3 minutes. Their tokens are unknown and not included.

**Average per creature, by step**

| Step | Calls | Minutes | New context, k tokens | Re-read context, k tokens | Output, k tokens | Share of cost |
|---|---:|---:|---:|---:|---:|---:|
| Read guides, code and tests | 7 | 4.2 | 157 | 778 | 23 | 13% |
| Drawing kit and first draft | 3 | 3.6 | 59 | 682 | 29 | 9% |
| Redraw until the gate's numbers pass | 17 | 7.9 | 69 | 4,735 | 32 | 24% |
| Pose data and game code | 6 | 3.3 | 64 | 1,526 | 27 | 12% |
| Fix joints and close art after animating | 2 | 1.4 | 9 | 620 | 3 | 3% |
| Look at motion in game and fix | 10 | 4.9 | 59 | 2,600 | 36 | 17% |
| Inspect images, record the gate | 4 | 2.0 | 13 | 499 | 3 | 3% |
| Tests, docs, merging main | 14 | 10.9 | 57 | 2,442 | 19 | 14% |
| Context full, summarised and reloaded | 1.3 | in the steps above | 88 | 63 | 1 | 4% |
| Context reprocessed after a 7 minute wait | 0.3 | in the steps above | 40 | 16 | 0.2 | 2% |
| **Total** | **65** | **38** | **615** | **13,962** | **173** | **100%** |

- **Measured:** calls, minutes, new and re-read context. New context is what the model processed for the first time, re-read is what it carried into each later call.
- **Estimated:** output, from how much the context grew after each call less the tool results and images it received. Step boundaries were set by hand from the timeline.
- **Share of cost** is estimated. It weights re-read context at 0.1, new context at 1.25 and output at 5. Those weights reproduce the session's own recorded cost for this work to within 1%.
- **By creature:** Colossus 737k new and 16.0M re-read tokens in 40 minutes, unfinished. Hydra 502k and 14.5M in 34. Wyrm 606k and 11.3M in 40.

**What drove it**

- **A big context, many small steps.** Agents held about 208k to 256k tokens before drawing anything, and 273k on average while redrawing. Every small edit paid for all of it again. All three ran out of room and restarted from a summary, the Colossus twice.
- **Redraws.** The Hydra took 22 calls and the Colossus 18 to pass the numbers, the Wyrm 12. The causes were noise (low coherence) and blotched fills (high gradient). The Colossus shrank its close-up detail into the body art. The Hydra crossed roots and stacked round pads. The report gave no location for either fault, so two agents wrote their own heat map and the Hydra agent tried a blind search.
- **Hidden faults.** Disconnected joints and mismatched close art showed only in the full validator. The Colossus had them in its first draft at 23:32 and in the draft marked clear at 23:42. It fixed them from 23:47 in seven calls. The Wyrm needed four.
- **Needless reading.** Each agent read about 97k characters of guides and plans, most of it for humanoids or finished work, and 190k of code and tests, all before drawing. Fourteen outputs were cut for length, and at least two agents fetched the missing parts again.
- **Repeated tools.** Each agent wrote its own rasteriser, contact sheets and game capture scripts.
- **Reruns.** The Wyrm ran the full bot suite twice and began a third. One seven minute wait made the model process 119k tokens again. A shared scratch folder cost it one rewritten file. Separate folders are already the rule.

**Fixed in this ticket**

| Fix | Before | After | Estimated saving per creature |
|---|---|---|---:|
| Joint and close art checks run on every draft | Colossus draft of 23:42 ([206d193](https://github.com/orebenson/onward/commit/206d193)): "diagnostics clear" | Same draft: 2 disconnected pivots and 6 mismatched close layers named | 4% |
| Noise and blotches are located | First Colossus draft ([ca8127c](https://github.com/orebenson/onward/commit/ca8127c)): "coherence 37.8 below 65, reads as texture or noise" | Same draft: adds "most in B2 and C1", with the marks painted on `sheet.png` | 5–8% |
| One draft sheet | 10 separate images for a four phase creature, or a hand-written script | `sheet.png` with stills, marks and crops. The gate still needs each image opened | with the row above |
| [Creature route](../../rig/AGENTS.md#creature-route) | About 97k characters of guides, then 190k of code, before drawing | About 25k characters of guides. Code waits until the still passes | 10–14% |
| Drawing rules from the pilots' redraws | Not written down | Spacing, line weight and separate body art in the route | not estimated |
| Test order and short waits | Full suite up to three times | Once, after merging main | 2–4% |

The before and after outputs are measured on those drafts in a disposable copy. The savings are estimates from the shares above, overlap, and are untested until the next creature is built. Together expect roughly 20 to 30%.

**Bigger options for the owner, best first.** Savings are estimates of one creature's cost and do not add up exactly. Nothing here is started.

| Rank | Option | Expected saving | Cost and risk |
|---:|---|---:|---|
| 1 | **One pose player.** The three pilots move in three ways: Hydra by data (`acts`), Colossus by its own stage tables, Wyrm by code in effects.js. Extend `acts` to cover phases and effects, so a new creature needs data and no game code. | 10–15% | One medium ticket. Touches live boss drawing, so needs the full suite and before and after captures of all three |
| 2 | **Two agents per creature.** One draws and records the gate, then a fresh one animates and tests. The second skips the drawing history and the summary restarts. | about 10% | No code, only a workflow rule. The handoff note must be good |
| 3 | **Shared capture tool.** One command that writes a 390×844 contact sheet of any creature's wind-up, contact, recovery, stagger, phases and defeat. | 4–6% | One small ticket. Also makes review evidence consistent |
| 4 | **Shared drawing kit and builder.** Merge the Hydra, Wyrm and Colossus helpers and builders into one, with shapes already known to pass. | 2–4%, more if it also cuts redraws | One small to medium ticket. Must rebuild the three pilots pixel for pixel |
| 5 | **Stop committing `rig/index.html`** (31 MB, rebuilt by every art ticket). | under 1% | Mainly fewer merge conflicts and a smaller repo. The hosted Rig Studio link needs another way to be built |

Recommended: 2 now, since it is free, then 3 and 1 before the next creature ticket. Doing similar creatures in one long session is not recommended, because context size is the main cost.

### Thorn Elder (ART-12)

At 96 px the split roots and raised fork read separately from the Guard's boots and helmet. The kernel swells between hooked fingers, then the petals fold across it on a finisher. The ring tracks the drawn kernel through the wrist turn. The original body bounds, strike and hit points stay fixed.

In muted 390×844 Chromium comparisons at 30 Hz, both grounded knife runs took one 5 HP hit on frame 50 at 1.50 s. The reduced-effects flying spear run stayed out of range and dealt 3 damage. Interruption and defeat during wind-up cancelled contact. Checked pause, reload, a fixed camera with particles hidden, Studio and Moves. The boss sheet covers big enemies only, so the field encounter supplied the motion review.

Median renderer task CPU at 65% wind-up was 22.52 ms before and 22.64 ms after over 12 alternating samples per rig with pixel readback. Separate 210-frame runs peaked at 15.24 and 7.82 MB of JS heap. Collection timing varies and those figures exclude decoded textures. Shared host contention made wall-clock timing unreliable.

## Quarry Guard (ART-07)

The recessed lamp, split shoulder slab and copper pick collar replace the original flat planes. The first hammer poll crowded the visor. Opening that gap separated the silhouettes. The shoulder lifts before the elbow and both hands ride on the handle through the swing. At beat 1 the four joints from chest through pick return to zero together, putting the chipped point at the original strike socket (190, 182). No new collision surface or damage event.

At 390×844 in Chromium, the raised hammer initially crossed the warning. Shortening the lift and reserving headroom at the bar socket cleared the arc. To repeat the review, use the seed 17 `greater` fixture at 12,000 m with Quarry Guard alone at hero reach minus two. Settle the camera with `updateFx(2)`. Compare scale knife on foot against thorn lance with Aether Seraph and reduced effects. Sample attack time at 0, 47%, 73% and 100% of windup and halfway through recovery. Freeze at 70%, release into hurt and inspect collapse separately. The bot checks early damage, the single hit, dodge, miss and recovery.

A fixed-camera comparison before the final warning adjustment sampled 134 draws per version with particles cleared and forced canvas readback. Median and 95th percentile changed from 145 and 399 ms to 127 and 307 ms. Peak sampled JavaScript heap went from 5,094,252 to 5,101,548 bytes. Shared CPU load and readback dominate these measurements. They do not predict phone frame rate or include decoded textures.

## Bell Knight (ART-08)

[Phone sequence](../../rig/reviews/art-08.png) · The top row shows rest and the two chimes at 15% and 53% of the windup. The middle row shows the raised lance, contact and recovery. The last row shows the hit flash and defeat. The clapper swings to opposite sides before the lance lands. Both boots stay flat on y=190 throughout the attack.

The greater scenario checks both ring positions, seven samples of each sole, the lance tip at (187,187) on beat 1, no early damage and one hit on the update crossing the end of windup. Dodge and out-of-range controls passed. Reviewed Gear and Moves at 390×844. The boss pose sheet only covers the big pool, so the phone sequence shows this field enemy.

Seed 17, fixed camera with particles cleared, starter gear and Gatebreaker with Aether Seraph in reduced effects. With assembly running, 60 forced-readback samples per rig gave median and p95 of 52.1 and 154.4 ms before, 67.4 and 199.6 ms after. Repeating after assembly with 120 samples gave 52.9 and 116.4 ms before, 26.4 and 98.5 ms after. Peak sampled JS heap in the repeat was 7,942,980 bytes before and 7,583,908 after. The timings varied under shared CPU load and do not estimate phone performance.

## Coil Archer (ART-10)

[Phone sequence](../../rig/reviews/art-10.png) · The two string layers span from the fingers to the moving horn tips. The shaft rotates with the line from the fingers to the grip. It leaves the rig at the first damage beat, where the reed arrow effect begins. The bottom scutes hold their line throughout the draw and recoil.

At seed 17, reedFoes checked the strings against the live transforms at eight samples from rest to recovery, both ends of the base at y=190 and arrow visibility either side of release. HP stayed unchanged before contact. A step crossing the end of the windup registered a single hit, with no damage on a dodge or miss.

At 390×844 with particles cleared and the camera fixed, 60 readback samples per version covered starter gear and a reduced-effects Gatebreaker with Aether Seraph. Median draw time moved from 49.9 to 37.1 ms and p95 from 127.7 to 206.3 ms. Sampled JS heap peaked at 7,884,513 and 7,734,205 bytes respectively. The tail worsened on a shared CPU during concurrent test runs. These timings include canvas readback.

## Cinder Drake (ART-09)

[Phone sequence](../../rig/reviews/art-09.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The drake crouches and shuts its sail, then fans it open while light runs from the ribs through the chest and throat. The head whips down, the jaw opens and the cone leaves the muzzle.

Each of the five ribs carries the panel behind it, so the fan folds without tearing. The hot vents are parts that swell in turn. The [pose script](../../rig/characters/cinder_drake/source/pose.py) solves each leg from its sole and the neck from the unchanged breath point. The greater scenario checks the soles, the fold, the order of the light, the muzzle, and hit, dodge and miss. Spacing, health, damage and timing are unchanged. Frame cost was not measured.

## Root Ox (ART-11)

[Phone sequence](../../rig/reviews/art-11.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The near hoof scrapes while the far shoulder takes the weight, then they trade. The ox sinks, drives in with its horn along the ground and tosses its head.

The hind hooves are the roots and carry the trunk. Each foreleg hangs from its own shoulder, and the [pose script](../../rig/characters/root_ox/source/pose.py) solves it down to a level hoof, so it can lift and slide. The two scrapes fall on the game's existing beats, and each raises its dust under its own hoof. The reedFoes scenario checks the soles, both scrapes, the shoulder load, the low horn and the toss, and hit, dodge and miss. Spacing, health, damage and timing are unchanged. Frame cost was not measured.

## Crown Sentinel (ART-13)

[Phone sequence](../../rig/reviews/art-13.png) · Rest, the draw back, the shoulder feint, the raised axe, contact, two stages of recovery, then a hit and the defeat. The cyan line is the ground. The feint throws the crowned pauldron forward while the axe stays up. The real chop goes overhead first, with the visor hanging open until the blow lands.

The boots and hips stay planted. The [pose script](../../rig/characters/crown_sentinel/source/pose.py) keys the near grip and the axe, then solves both arms from their shoulders, so neither hand leaves the haft. The boots do not swing on the walk either, because a swing tilts the soles. The feint falls on the game's existing beat. The mountainFoes scenario checks the soles, the far hand, the feint, the edge at the unchanged strike point, and hit, dodge and miss. Spacing, health, damage and timing are unchanged. Frame cost was not measured.

## Bronze Herald (ART-14)

[Phone sequence](../../rig/reviews/art-14.png) · Rest, the guard, the draw back, the drive, contact, two stages of recovery, then a hit and the defeat. A sun shield with a dished rim hangs from a hinged forearm by two separate straps. The arm lifts it for the guard and slams the rim down on the damage beat while both boots stay planted.

The mountainFoes scenario checks that the rim lands within half a unit of the unchanged impact point and that both ends of each sole hold y=190 at eight moments. The guard still blocks early hits, and the hit, dodge and out-of-range cases passed. Frame cost was not measured.



## Astral Ram (ART-17)

[Phone sequence](../../rig/reviews/art-17.png) · Rest, two stages of the crouch, the bound, contact, two stages of recovery, then a hit and the defeat. The ram lowers its head over four planted hooves, leaves the ground only during the bound and lands flat on the damage beat. The horn is a spiral of overlapping sheaths around a star, set over a layered fleece.

The abyssFoes scenario checks that the muzzle meets the unchanged rush contact point and that all four soles stay at y=190 at five moments of the attack. It also passed the hit, dodge, out-of-range and stepping-back cases. Frame cost was not measured.


## Abyssal One (ART-30)

[Phone sequence](../../rig/reviews/art-30.png) · One row per phase, with the last image showing the full reveal. Two chained lashes of three joints end in ribbed suckers, four webbed anchors carry the mantle, and layered lids surround the eye. The effects no longer draw a second, enlarged limb over the rig.

The worldFive scenario samples the rig on the live attack clock. Each lash tip lands within 5 rig units of the hero at its own damage beat, with its pad level on y=176, and returns to the same spot after recovery. Hit times, warnings and the one-second gap between the two limbs are unchanged.

## Drowned Idol (ART-24)

[Phone sequence](../../rig/reviews/art-24.png) · Phase one shows the anchor hauled up and dropped. Phase two shows the chain-bound fist and then the tide. The last images show the hit flash and the reveal. Both arms are solved to the anchor and the fist, so each stays flat on the road until its own blow. The falling weight drags the shoulder down, the head tips back as water gathers, and the mask spills it on the tide beat. The effects no longer draw a second, enlarged arm or chain.

The idolTide scenario samples the live attack clock. The gem or the links land within 2.5 rig units of the hero on each beat with both ends of the base level, each rises at least 15 units first, and each returns to its resting spot. Warnings, hit times and the fixed ground line are unchanged. Frame cost was not measured.

## Eternal King (ART-29)

[Phone sequence](../../rig/reviews/art-29.png) · The king sits before a fan of surrendered swords and carries three working parts: a greatsword cut with names, a signet fist, and the crown he tears off and fights with in phase three. Stage keys drive both arms from the sword point and the fist, so the detached sword, hand and crown drawings are gone from the effects code. Only the decree rings remain. BACKSWING lifts the fist falsely on the existing feint clock before the real blow. On defeat the crown splits, both halves fall and he bows over the sword.

`worldFour` now checks that each blow lands on the hero at its damage time, the sword stands flat, the boots stay planted and the limb returns to rest. Hit timing, damage, rewards and saves are unchanged. Frame cost was not measured and Rig Studio was not opened.

## Lantern Eel (ART-16)

[Phone sequence and flat-bottom proof](../../rig/reviews/art-16.png) · One spine doubles back over a planted belly and rises into an open neck with a clear, rayed sail. The lantern flashes at 60% of the wind-up. The light then runs down two beads into three gills, and the neck throws the lantern down on the damage beat. The gills fire the pulse. In defeat every lamp goes out.

The abyssFoes scenario checks that the lantern's filament meets the unchanged strike point, that the belly never moves, and that each lamp lights after the one before it. Reach, timing and damage are unchanged. The eel now has one strike pose instead of two alternating heads, and its health bar sits higher to clear the rod. Frame cost was not measured.

## Living Mountain (ART-28)

[Phone sequence](../../rig/reviews/art-28.png) · Phase one shows the hand itself peeled off the road, hung overhead and dropped as the slab. Phase two shows the folded strata parting under the root in the breakable fissure. Phase three shows two chin drops, the second starting lower. The last images show the hit flash, the giant settling into its own range and the base on a level line. The effects no longer draw loose slabs or rocks.

The worldThree scenario samples the attack clock. The thumb, fault or chin lands within 2.5 rig units of the hero on each beat, the near fist never leaves the ground and each part returns to its resting spot. Warnings and hit times are unchanged. Frame cost was not measured.
## Hollow Gaze (ART-49)

[Phone sequence](../../rig/reviews/art-49.png) · Rest, four stages of the cast, two of recovery, four of the hook, then a hit and the defeat. The cyan line is the ground. Two upper and two lower lids slide under a ring of scutes. They squint through the wind-up, snap open on the cast and fall shut on defeat. Four tendrils of three joints are solved from their pads, so the soles rise and land together.

The lightAttacks scenario checks that all eight sole ends stay within 0.8 rig units of one level through idle, walk, cast and hook. The largest spread measured was 0.25. Defeat curls the pads on purpose. Size, reach, damage and timing are unchanged. A rig may now carry both `acts` and `light`: the light attack skips the keyed strike and moves its own joints. Frame cost was not measured.

## Sky Manta (ART-52)

[Phone sequence](../../rig/reviews/art-52.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. Each wing is three hinged panels that tuck under each other, so a bend opens no gap. The wings gather overhead while the jaw gapes and the lamp brightens, then slam down as the jaw shuts.

The belly plates are the lowest part and never turn. The lightAttacks scenario checks that they stay level, and that the jaw, tail and wing hem stay above them, through idle, walk, strike and hits. Size, reach, damage and timing are unchanged. Frame cost was not measured.

## Dune Serpent (ART-53)

[Phone sequence](../../rig/reviews/art-53.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. Three lapped neck lengths draw back into an S while the hood ribs fan and the gland swells. They unroll from the coil up, and the jaw shuts on the bite. Each hood rib is a joint that carries its own web, tucked under the next.

The lower loop never turns, and the body no longer hops during its lunge, so the flat belly stays planted. The lightAttacks scenario checks both through idle, walk, bite, hits and defeat, and that nothing sinks below the coil. Size, reach, damage and timing are unchanged. Frame cost was not measured.

### Reef Tyrant (ART-54)

[Phone sequence](../../rig/reviews/art-54.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The near claw rears open over the shell, chops and snaps, then snaps again for the second blow of its double strike. The mouth doors and the far claw's finger work against it.

Each leg is a chain that starts at its foot, and the shell rides on one of them. The [pose script](../../rig/characters/reef_tyrant/source/pose.py) solves every leg from the sole up, so the weight shifts and the belly drops while all four flat soles stay still. The lightAttacks scenario checks the soles, the hip sockets and that nothing sinks below them, through idle, walk, chop, hits and defeat. The feet do not step while it walks in. Size, damage and timing are unchanged. Frame cost was not measured.

### Iron Boar (ART-57)

[Phone sequence](../../rig/reviews/art-57.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The boar loads its weight back over its hams and drops its snout, then drives off its shoulders and hooks both tusks up, with a second, smaller toss. The tusks sit on the jaw, and each bristle row trails the trunk.

Each leg is a chain that starts at its hoof, and the trunk rides on the near foreleg. The [pose script](../../rig/characters/iron_boar/source/pose.py) solves every leg from the sole up, as for the Reef Tyrant, and the body no longer hops during its dash. The lightAttacks scenario checks the soles, the hip sockets and that nothing sinks below the hooves, through idle, walk, hook, hits and defeat. The hooves do not step while it walks in, and they slide with the dash. The new snout is longer, so the hero stands about 19 rig units further out to keep the old overlap. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Amber Stag (ART-58)

[Phone sequence](../../rig/reviews/art-58.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The beetle loads its weight back, gapes its jaws and flares its wing cases off the folded hind wings. Then it drives forward, the cases drop and the jaws shut, with a second bite after.

Each of the six legs is a chain that starts at its foot, and the body rides on the near middle leg. The [pose script](../../rig/characters/amber_stag/source/pose.py) solves every leg from the sole up, as for the Iron Boar, and the body no longer hops during its dash. The lightAttacks scenario checks the soles, the hip sockets, the jaws opening and shutting, and that nothing sinks below the feet, through idle, walk, clamp, hits and defeat. The feet do not step while it walks in, and they slide with the dash. The new jaws are longer, so the hero stands about 18 rig units further out to keep the old overlap. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Mire King (ART-59)

[Phone sequence](../../rig/reviews/art-59.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The toad sinks back onto its folded hind legs while its throat sac fills in gulps, and it gapes just before the blow. Then the hind legs spring open, the sac empties and the jaws shut, with a second snap after.

Each leg is a chain that starts at its foot, and the body rides on the near foreleg. The [pose script](../../rig/characters/mire_king/source/pose.py) solves every leg from the sole up, as for the Iron Boar, and the body no longer hops during its pounce. The lightAttacks scenario checks the soles, the hip sockets, the hind legs folding and springing, the sac filling and emptying, and that nothing sinks below the feet, through idle, walk, lunge, hits and defeat. The feet do not step while it walks in, and they slide with the pounce. The new snout is longer, so the hero stands about 10 rig units further out to keep the old overlap. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Storm Roc (ART-60)

[Phone sequence](../../rig/reviews/art-60.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground, and the roc hovers just above it. It hauls its wings up in two strokes, draws its neck back and spreads its toes. Then the wings beat down, the beak shuts and the feet swing forward and grip, with a shorter peck after.

The roc flies, so its trunk is the root and the feet hang from it. The [pose script](../../rig/characters/storm_roc/source/pose.py) solves each leg from the hip and turns the foot back, so both soles stay level at one height. Only the toes lift, in the wind-up, hits and defeat. The lightAttacks scenario checks the soles, the wings rising and beating, the talons opening and gripping, and that nothing hangs below the feet, through idle, walk, stoop, hits and defeat. The new beak is longer, so the hero stands about 18 rig units further out to keep the old overlap. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Gale Chimera (ART-62)

[Phone sequence](../../rig/reviews/art-62.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The body sinks back while the neck coils and the wings haul up. Then the wings slam down, the neck whips out and the skull hooks both tusks through the hero, with a shorter toss after.

Each leg is a chain that starts at its paw, and the body rides on the near foreleg. The [pose script](../../rig/characters/gale_chimera/source/pose.py) solves every leg from the sole up, as for the Iron Boar, and the body no longer hops during its pounce. The lightAttacks scenario checks the soles, the hip sockets, the wings rising and beating, the neck coiling and whipping out, and that nothing sinks below the paws, through idle, walk, strike, hits and defeat. The feet do not step while it walks in, and they slide with the pounce. The tusks reach further, so the hero stands about 15 rig units further out to keep the old overlap. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Abyss Leviathan (ART-67)

[Phone sequence](../../rig/reviews/art-67.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The neck coils back while the jaws unhinge, the gills flare and both fins lift. Then the arched back heaves forward, the neck whips out, the jaws shut on the hero and the fins beat down, with a shorter snap after.

The tail pad and the chest are separate roots that never turn, so both stay flat. The [pose script](../../rig/characters/abyss_leviathan/source/pose.py) solves the three lengths of the arch between them, so its end stays seated in the chest. The fangs are drawn with partial alpha, so gums and scenery show through. The lightAttacks scenario checks both bases, the arch, the jaws, neck and near fin, and that nothing sinks below the ground, through idle, walk, strike, hits and defeat. The body does not crawl while it moves in; it slides, as the coil of the Dune Serpent does. The jaws reach further than the old claw, so the hero stands about 36 rig units further out. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Frost Harrow (ART-68)

[Phone sequence](../../rig/reviews/art-68.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The body sinks onto its high knees while the near rake is hauled up and the back plates bristle. Then the arm swings over, the rake opens out and its teeth come down on the hero and drag back, with a shorter pull of the far rake after.

Each leg is a chain that starts at its foot, and the body rides on the near foreleg. The [pose script](../../rig/characters/frost_harrow/source/pose.py) solves every leg from the sole up, as for the Iron Boar. The lightAttacks scenario checks the soles, the hip sockets, the rake lifting, falling and dragging back, and that nothing sinks below the feet, through idle, walk, strike, hits and defeat. The feet do not step while it walks in. The rakes reach further than the old pincer, so the hero stands further out, clear of the far one. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Blood Harbinger (ART-69)

[Phone sequence](../../rig/reviews/art-69.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground, and the harbinger hovers just above it. It mantles its wings up in two hitches, folds its bare neck back and spreads its toes. Then the neck unfolds link by link, the bill shuts on the hero and the wings sweep down, with a shorter tear after.

It flies as Storm Roc does, so its [pose script](../../rig/characters/blood_harbinger/source/pose.py) solves each leg from the hip and turns the foot back, and both soles stay level at one height. Only the toes lift, in the wind-up, hits and defeat. The lightAttacks scenario checks the soles, the wings rising and sweeping, the neck folding and reaching, the bill shutting, and that nothing hangs below the feet, through idle, walk, dive, hits and defeat. The stance follows the reach of the new bill, so it meets the hero at contact. Size, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Siege Tortoise (ART-50)

[Phone sequence](../../rig/reviews/art-50.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The shell sits down, draws in its head, tail and feet, tips back and rolls once around into the hero. It rocks to a stop on its flat floor before the feet and neck come out again. A hit makes it flinch halfway into its shell.

The shell has to leave its feet, so the limbs hang from it instead of carrying it. A hidden two-link arm places the shell, and the [pose script](../../rig/characters/siege_tortoise/source/pose.py) keeps its lowest corner on the ground through the turn and solves each standing leg back to its own spot. The whole turn is taken up in one unseen 360 degree jump, so every joint still ends at rest. Reuse this for any creature that rolls or curls up. The lightAttacks scenario checks the soles, the tuck, the full turn and that nothing sinks below the ground.

The feet do not step while it walks in. The new head is longer, so the hero stands about 23 rig units further out to keep the old overlap. The old hanging charms are gone. Size, health, damage and timing are unchanged. As the feet come back out, one near fore shin dips about 4 rig units below the ground line for a moment (beat 1.36), which the test does not catch. Frame cost and boss win rates were not measured.

### Ogre Brute (ART-40)

[Phone sequence](../../rig/reviews/art-40.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The near fingers dig in and the sheets of rock rear back one after another while the front fist climbs overhead, opens and clenches. It drops on the beat. Its fingers then lift in turn as the ground wave leaves them, and the jolt runs back up through the sheets to the stump.

The near foot is the root and carries the trunk. The [pose script](../../rig/characters/ogre_brute/source/pose.py) solves both arms from the shoulder to a level fist, and the body no longer hops during its slam. The lightAttacks scenario checks the soles, the hip sockets, the planted fists, the drop on the beat, the finger wave and that nothing sinks below the feet, through idle, walk, slam, hits and defeat. The feet do not step while it walks in. Size, reach, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Orc Warchief (ART-51)

[Phone sequence](../../rig/reviews/art-51.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. He bellows as the axe climbs overhead, then brings the blade down on the beat, and the standard and its torn tails whip over after it. Below half health his double cut has its own pose, with the blade down on each of its two beats. In defeat his legs fold and the standard keels over.

The near boot is the root and carries the trunk. The [pose script](../../rig/characters/orc_warchief/source/pose.py) solves the axe arm from the shoulder to the grip, and `beginAttack` picks the chop or the double cut. The lightAttacks scenario checks the soles, the hip sockets, the blade on each beat, the banner's whip and that nothing sinks below the feet, through idle, walk, both attacks, hits and defeat. The feet do not step while he walks in. Boss size is measured up to the health bar, so raising the bar over the standard needed `height` 5.7 to keep his size. Health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Bone Colossus (ART-55)

[Phone sequence](../../rig/reviews/art-55.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. The bare far hand digs in and the spine rears back one length after another while the gauntlet climbs over the skull and its finger bones clench. It opens as it falls and lands flat on the beat. The jolt then lifts its fingers in turn, ripples up the loose ribs and rattles the jaw. In defeat the knees fold and the skull nods down onto the gauntlet.

The near foot is the root and carries the pelvis. The [pose script](../../rig/characters/bone_colossus/source/pose.py) solves both arms from the shoulder to a level hand, and the body no longer hops during its slam. The lightAttacks scenario checks the soles, the hip sockets, the planted hands, the drop on the beat, the finger ripple and that nothing sinks below the feet, through idle, walk, slam, hits and defeat. The feet do not step while it walks in. Size, reach, health, damage and timing are unchanged. Frame cost and boss win rates were not measured.

### Thunder Revenant (ART-64)

[Phone sequence](../../rig/reviews/art-64.png) · Rest, two stages of the chop's wind-up, contact and recovery, then the two-fisted slam overhead and on the beat, a hit and the defeat. The cyan line is the ground. The lead arm folds overhead with its finger bones splayed, swings over the top, closes and drops onto the hero. Below half health, and for every third attack, both fists come down flat and stay planted while the core pulses three times. The insulator rods whip after each blow. In defeat the core gutters out, the knees fold and both fists drop to the ground.

The near foot is the root and carries the pelvis. The [pose script](../../rig/characters/thunder_revenant/source/pose.py) solves both arms from the shoulder to a level fist, and `beginAttack` picks the chop or the slam. The body no longer hops during its slam. The old fist stopped 36 px short of the hero on the beat. The new one reaches 30 px past his front, and the reach credit fell from 92 px to 3. The lightAttacks scenario checks the soles, the hip sockets, that reach, the drop on the beat, the planted fists and that nothing sinks below the feet, through idle, walk, both attacks, hits and defeat. The feet do not step while it walks in. Size, health, damage and timing are unchanged. A hero with a very long weapon meets it up to 23 px closer. Frame cost and boss win rates were not measured.

### Sunbreaker (ART-66)

[Phone sequence](../../rig/reviews/art-66.png) · Rest, three stages of the wind-up, contact, two of recovery, then a hit and the defeat. The cyan line is the ground. His chest doors are shut while he guards. They burst open as the maul climbs, the fire swells and the sun plate on his back turns. The maul lands flat on the beat, then the doors clap shut. In defeat his knees fold and the doors drop open on a dying fire.

The near foot is the root and carries the trunk. The [pose script](../../rig/characters/sunbreaker/source/pose.py) solves the maul arm from the shoulder to the grip. The lightAttacks scenario checks the soles, the hip sockets, the doors, the maul on the beat, its reach and that nothing sinks below the feet, through idle, walk, strike, hits and defeat. The feet do not step while he walks in. Raising the health bar over the sun plate needed `height` 4.165 to keep his size. Health, damage and timing are unchanged. Frame cost was not measured.

### Dusk Wyrm (ART-72)

[Phone sequence](../../rig/reviews/art-72.png) · Rest, three stages of the wind-up, contact, four of recovery, three of the talon rake, then a hit and the defeat. The cyan line is the ground. Motion only: every part image and pivot is unchanged. The head, wings, tail and talons now ride the chest and the jaw rides the head. The wyrm rears in two hitches with its wings hauled up and its jaw gaping, then the head whips down, the jaw shuts and the wings slam, with a shorter snap after.

Its [pose script](../../rig/characters/dusk_wyrm/source/pose.py) never turns the hind feet, and the shared hop on the pounce is off, so both soles stay flat. The lightAttacks scenario checks the soles, that nothing hangs below them, the jaw, wings and head, and that the stance has not moved, through idle, walk, both attacks, hits and defeat. Size, health, damage and timing are unchanged. Two limits come from keeping the art. The neck and chest are one image, as is each wing and the tail, so they turn whole and do not bend along their length: cutting them would send unchanged art through the design gate, which demands new detail. The head's fire has no art under its pivot, so it cannot be parented and turns with the head from its own place.

### Tempest Hydra (ART-70)

[Phone sequence](../../rig/reviews/art-70.png) · Rest, three stages of the wind-up, the slim head's bite, the heavy head's bite and the recovery, then a hit and the defeat. The last three frames are the ground wave below half health. The cyan line is the ground. Two different heads rise from one four-legged body: a slim teal viper with lightning horns on a tall neck, and a blunt violet one with a flat storm-cloud crown, a cloud mane and an underbite. Reed Hydra's heads match each other. The slim head darts over the crown on the first beat, and the heavy one rams on the second. In the wave, and in every third attack, both rear and fall together. In defeat the legs fold, the heavy chin settles on the ground and the slim neck drapes over it.

The fore paw is the root and carries the trunk. The [pose script](../../rig/characters/tempest_hydra/source/pose.py) solves each leg from its sole and each neck from the chest to a wanted head position. `beginAttack` picks the bites or the wave, and the body no longer hops during the wave. The lightAttacks scenario checks the soles, the hip sockets, both jaws on their beats, the reach, the wave, the size and that nothing sinks below the paws, through idle, walk, both attacks, hits and defeat. The paws do not step while it walks in. Raising the health bar over the horns needed `height` 6.667 to keep its size. Health, damage and timing are unchanged. Frame cost was not measured.

### The First Being (W9)

A pale maker kneels behind one great hand. Its palm holds eight wedge seals: the five World bosses, the Watcher, a sun and a moon. Each seal is its own part with its own idle, so it can swell, turn and go dark alone.

- **Poses.** The palm is a limb end, so the arm is solved to it and the fingertips stay on the road. The exposed part keeps its size at contact, or the blow lands off the hero.
- **Phases.** Fingertip (stomp and quake, or one fingerfall), lens (focus and delayed return, or lens flare), seed (false lift and backswing, or two creation pulses). The second sequence of each can be interrupted.
- **Reveal.** Seals go dark in turn, the seed rises from the hand and dawn lifts off the road.
- **Not on the road yet.** R9 adds it to `CHAPTER_RIGS`, Practice, rewards and `WORLD_TUNE`. Sheet: `rig/reviews/w9.png`.

### Wraith Knight (ART-73)

[Phone sequence](../../rig/reviews/art-73.png) · Rest, the double cut, the walk, the kick and a hit, with each base enlarged beneath. The cyan line is the ground. Motion only: the art is untouched. The sword arm hangs from the breastplate and carries the hand and the runeblade, so he lifts the blade overhead for each cut instead of turning it at the wrist. The near forearm follows its pauldron. Bending the sword arm in the middle would need its single cutout split. That counts as new art in the design gate, even with an identical still.

The blade lands where it did before, so his reach, timing, health and damage are unchanged. His legs no longer tilt while he walks in: each is one cutout, and tilting it lifted the sole. The lightAttacks scenario checks the joints, the soles, the overhead blade and the contact. Frame cost was not measured.

## Iron Behemoth (ART-18)

[Fight frames and flat-bottom proof](../../rig/reviews/art-18.png) · The torso robot is now a horned bull engine with stacks, a pressure gauge, a braided hose to its seized knee and a steam valve. Sleeves slide along straight rods in the shin and both forearms. The boot rises on its piston and stamps flat. In phase two the knee vents, the far hammer falls and springs home, and only then does the near hammer land. The effects no longer drop a second, enlarged boot or hammer.

`ironPistons` checks that each base lands flat on its lane within 2.5 rig units of the hero, rises at least 15 units first and returns to rest, and that planted bases never move. Hit times, damage, rewards and saves are unchanged. Frame cost was not measured and Rig Studio was not opened.

Until this ticket, `capture.mjs --proof` drew staged chapter bosses in their rest pose in every frame, so their earlier proof sheets show no motion. It now holds the real pose.

## Stone Giant (ART-19)

[Fight frames and flat-bottom proof](../../rig/reviews/art-19.png) · The round golem is now a walking stone circle, with a henge on its mossy back and a carved spiral on its shoulder. A crane arm carries the boulder in separate stone phalanges. It holds the boulder over the hero while grit runs out between the fingers, drops it flat on the road, then reaches down for it. In phase two the near hand rakes its fingertips past the hero, hooks them and hauls them back. The effects no longer drop a second, enlarged boulder or fist.

`stoneGrip` checks that the boulder stays gripped before release, lands flat within 2.5 rig units of the hero and is picked up again, that both sweeps cross the hero, and that the front foot never moves. Hit times, damage, rewards and saves are unchanged. Frame cost was not measured and Rig Studio was not opened.

## Infernal Titan (ART-20)

[Fight frames and flat-bottom proof](../../rig/reviews/art-20.png) · The round golem is now a hunched lava vent that leans on one huge fist, with cooled basalt columns along its back. In phase one the heel lifts, its plates part over the melt and the stamp shuts them. In phase two the crust on the fist has burst. Pressure swells from elbow to cuff before the fist falls, then the fist stays in the road while he forces the melt down the arm and a fissure erupts. The effects no longer drop a second, enlarged heel or fist.

`titanVents` checks that the heel and all three finger columns land flat within 2.5 rig units of the hero, that the heel plates part first and that the fist stays down until the eruption. Hit times, damage, rewards and saves are unchanged. Frame cost was not measured and Rig Studio was not opened.

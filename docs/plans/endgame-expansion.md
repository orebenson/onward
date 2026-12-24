# Endgame expansion plan

Tickets: [endgame queue](../tickets.md#endgame-queue). W1 to W5 are shipped. The owner un-deferred the rest on 2026-12-22 at the lowest priority.

**Newer decisions win over the text below** (owner, 2026-12-22):

- The chapter follows region 9. REG-17 moved it 11 km further: 25.5 km for the first boss, 37 km for the finale. The [live route](#live-route-through-r5) has the new distances. Add 11 km to any other below.
- Enemy stats are [fixed](../game-design.md#regions-and-fixed-enemy-stats). Ignore depth, adaptive and per-cycle scaling.
- The [endless road](../game-design.md#unlimited-endgame) (END-01) replaces R10 and the REG-18 ranks.
- Greater enemies belong to regions and no longer wait for chapter wins. That includes G5.
- W6 waits for the Hollow Gaze redraw (ART-49), so its poses are made once. Hollow Gaze itself becomes a region 9 mini-boss.

## Agent handoff after R5

**Baseline** · Main at `2e3ff20`, PR #200. Five of eight World blocks are live. The twentieth victory is the Abyssal One at 24 km on an uninterrupted run. The game falls back to legacy bosses at 24.5 km. Keep the next chapter slot unearned until R6. The original rollout shipped E01–E11, R0–R5, A1–A5, K1–K5, G1–G4, L1–L10, W1–W5, S1–S8 and S10. That includes 30 armour sets, 15 weapons, nine specials and 27 new opponents. Preserve all 27 opponents. Only the selected 13 receive redesigns.

**Remaining original scope** · 20 tickets. These are separate from the playtest and art work. Preserve their IDs and dependencies.

| Release | Prerequisites still to build | First uninterrupted finish |
|---|---|---|
| R6 | A6, K6, W6 Celestial Watcher (reuse Hollow Gaze), S9 | 26 km |
| R7 | A7, K7, G5 Ash Wyvern only, W7 First Dragon, S11 | 28 km |
| R8 | A8, K8, W8 Devourer of Worlds, S12 | 30 km |
| R9 | W9 First Being and story resolution | 30.5 km |
| R11 | Release audit. R10 is retired | After finale |

**Decided** · Preserve manual Attack, Dodge and tapped specials. No jump, aiming, flight input or boss selector. Flight remains optional. Armour sets stay independent. Keep the stage steady and withhold the full World silhouette until defeat. Rework only the [selected opponents](../game-design.md#approved-creature-budget). Apply the same standard to future encounters on first delivery. Keep the [original playtest notes](../archive/playtest-notes-2026-12-21.md) intact. Their Decided section supersedes conflicting older design targets. Older descriptions of the current implementation remain useful baselines.

## Live route through R5

| First uninterrupted crossing | Encounter | Progress after the win |
|---|---|---|
| 23 km | Prism Scorpion, region 9's first mini-boss. | Titan, Ancient Titan, Runic Ascendant and Quarry Blade enter eligible drops and mark offers. |
| 25 km | Veiled Seraph | Region 9's gate boss. |
| 25.5 km | Iron Behemoth | 1 mark. Quarry Blow can be learned with Sunder 3. |
| 26 km | Prism Scorpion, ordinary | 1 mark total. The ordinary bosses move on by one. |
| 26.5 km | Stone Giant | 2 marks total. |
| 27 km | The Colossus | 5 marks total before spending. Guaranteed unowned regular armour if available, separate Primordial Giant roll. Giant’s Palm can be learned with Shockwave 3. |

The firstBlock fixture advances to each crossing and checks an actual rendered basic strike on each new rig. It reduces remaining HP for the killing blow. It forces a regular Worldbreaker reward, purchases Titan for four marks, then equips Worldbreaker and checks the saved look. This measures progression and contact, not natural clear times. Veteran saves start at the next eligible crossing. After the fourth win, Feathercoil, Scaleguard, Gale Viper and Scale Knife enter eligible drops and mark offers. Distance alone cannot open the second family.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 27.5 km | Frost Wyrm | 6 marks total before spending. Ice Mantle opens with Bulwark 4. |
| 28 km | Hollow Gaze, ordinary | 6 marks. |
| 28.5 km | Infernal Titan | 7 marks. Its delayed lava strike ends on defeat. |
| 29 km | World Serpent | 10 marks. Guaranteed unowned regular armour if available, separate Ouroboros roll. Serpent Wake opens with Shockwave 4. |

The secondBlock fixture begins at four clears with an empty purse, dies and retries at Frost Wyrm, then follows the same accelerated method. It receives Sky Leviathan, buys Feathercoil, equips Sky Leviathan and verifies the saved look. After the eighth win, Rootbound, Mosswing, Fault Knight and Bark Maul enter eligible drops and mark offers.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 29.5 km | Abyssal Spider | 1 mark from an empty purse. A landed needle webs stamina recovery for 1.6 s. Root Choir opens with Recovery 4 and Thread Cutter with Whirlwind 3 from nine clears. |
| 30 km | Legacy boss | 1 mark. One legacy encounter consumed. |
| 30.5 km | Mountain Troll | 2 marks. |
| 31 km | Living Mountain | 5 marks. Guaranteed unowned regular armour if available, separate Living Fortress roll. |

The thirdBlock fixture begins at eight clears with an empty purse, dies and retries at the Abyssal Spider, then follows the same accelerated method. It equips the guaranteed armour, buys a second mountain piece and verifies the saved look, then checks the 31.5 km handoff. After the twelfth win, Crown Guard, Bannerlord, Thousand Blades and Guard Sword enter eligible drops and mark offers.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 31.5 km | Thunder Golem | 1 mark from an empty purse. |
| 32 km | Legacy boss | 1 mark. One legacy encounter consumed. |
| 32.5 km | Drowned Idol | 2 marks. |
| 33 km | Eternal King | 5 marks. Guaranteed unowned regular armour if available, separate Last Dynasty roll. Royal Guard opens with Shield Charge 3. |

The fourthBlock fixture repeats the method from twelve clears. After the sixteenth win, Deepwatch, Voidwalker, Leviathan and Reef Hook open for offers and eligible drops.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 33.5 km | Solar Sphinx | 17 clears. Dawn Shield opens with Guard 8. |
| 34 km | Legacy rotation | 18 clears. |
| 34.5 km | Hollow Moon | 19 clears. |
| 35 km | Abyssal One | 20 clears. Deep Current opens with Serpent Wake 3. |

The fifthBlock fixture covers the retry, item guarantee, purchase and saved successor. The finale block (R9) follows:

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 35.5 km | Iron Behemoth again | 21 clears. |
| 36 km | Legacy rotation | 22 clears. |
| 36.5 km | Stone Giant again | 23 clears. |
| 37 km | The First Being | 24 clears. 3 marks and one unowned regular piece from any World family, or a fourth mark. The story ending plays once. |

- **Ending.** Four lines over the road at dawn, 11 s at any game speed, while the hero walks on. No fight or input until the last line.
- **Record.** The killing blow saves `chapter.finale` as 1 with the win and the reward. The last line makes it 2. A game closed in between plays the ending, never the fight, on the next start. A hero who left a rank without seeing it gets it on the endless road.
- **Tuning.** 1.36 x gate health and 26.9 x damage. See [World bosses](region-rework.md#world-bosses-again).
 The signature guarantee across repeats now belongs to END-01.

## Foundation and first playable encounter

**E01 — Baseline and boundaries** · Verified on ec57574 with Chromium at 390×844, seed 17. Reproduce with `node tests/bot.mjs boundaries death saves stamina gear smoke`.

| Probe | Before chapter activation | Required after |
|---|---|---|
| 13,499 / 13,500 / 14,000 m | No early spawn / Eclipse Devourer / Ogre Brute | Same. Next crossing 14,500 m |
| Samurai vs Burrhog at fixed stats | Ground 110 world units/s, each of the three flyers 143 at full lift. Reach 149.38, vulnerable throughout travel | Same for existing kits |
| Attack / Shockwave / Dodge | Cost 20 of 120, chain 0.7 s, cooldown 6.6 s, dodge 0.4 s, safe for all of it | Same inputs and timings |

`campaign.js` advances G.dist by speed × dt / 6 or a lunge and copies it to S.dist. `state.js` resumes at the next strictly higher multiple of 500. A save during a boss can therefore skip that crossing. Persist a pending chapter slot before its intro. Death flushes loot, buries worn gear and backs up 500 m (50 m before GAME-04c), then recomputes the crossing. Gear drops reserve unowned pieces until pickup. Reset clears onward_v1 and blocks late writes. Practice starts fresh and cannot save.

Original scope. Trace campaign distance, next boss, death/reset, save, drop and Practice paths in current main. Record a reproducible before/after table here for 13,499 / 13,500 / 14,000 m, the 27th boss and Ogre Brute rollover. Capture one grounded run and Aether Seraph, Ivory Ascendant and Obsidian Revenant at equal stats. Record travel, reach, stamina, vulnerability, combo, special and dodge timings. Verify the actual route against this draft before locking gates. Documentation and test evidence only.

**E02 — Chapter state** · Complete. Campaign saves now track completed slots and the pending crossing. Milestones and cycle derive from victories. No new spawns. Chromium passed chapterSave, boundaries, saves, death and smoke including Practice isolation. Original scope.  After E01. Extend the existing campaign save minimally with chapter progress, pending encounter, completed milestones and cycle. Derive unlocks from legitimate campaign progress. A returning veteran beyond the threshold starts at the first unearned slot on the next eligible crossing, never a backlog of spawns or retroactive loot. Test omitted fields, repeated load, reset, defeat, respawn, same-frame crossing and Practice isolation. No chapter spawns yet.

**E03 — Schedule** · Complete. Added gated slots with retry, legacy rotation, Blood Moon deferral and victory tracking. R1 subsequently registered the first block. All 18 Chromium scenarios passed across runs including a corrected fixture rerun of schedule. Original scope.  After E02. In the existing enemy rotation reserve slots only for released content. Trial route follows the first 27 bosses and preserves Ogre Brute at 14 km. Start foreshadowing at 12 km. Begin chapter at 14.5 km. Each of eight 2 km blocks uses four consecutive 500 m slots for a Lesser, legacy rotation, Lesser, then the next World. Carry a ten-entry Lesser cursor across blocks. After W8 use the next boss slot for W9. Continue ordinary travel between encounters. Preserve the legacy cursor when substituting, defer Blood Moon overlap and prevent a simultaneous boss or pack. Verify a printed two-cycle sequence, large distance step, reload and death. A failed required encounter stays pending for the next valid progression slot. Players never choose the occupant.

**E04 — Reachable body parts** · Complete. Added one active rig point with stable weapon reach and shared boss health. Chromium contacts and smoke passed, including the five-hit handoff. Reassembled and validated rigs and checked the Moves preview at 390×844. Original scope.  After E01. Extend enemy rig contact with one active authored socket per phase. Resolve it through rig extents, weapon tips and existing reach math. Keep hero left, retreat space clear, boss HP singular and plate damage counted once. Use the existing break/stagger model. A hand replacing an ankle inherits remaining HP. Check short blade, lance, ranged effect, area effect and multi-hit across a threshold. No doubled hit or unreachable frame during live combat.

**E05 — Colossal phase director** · Complete. Chapter rigs can provide a colossal array of descending HP fractions (at), exposed rig point (point) and ritual family (pattern). Tested with a 7x Ogre Brute fixture only. Colossal, contacts, smoke and dragon passed at 390×844, including pause, fast play, interrupts and reduced effects. Rig build and validation passed. Original scope.  After E04. Build one stationary test fight using an active rig. Sequence intro → live exchange → safe pose change → next exchange → death → loot → restore. Apply crossed thresholds once in order, skip obsolete attacks on burst kills, cancel queued strikes, hazards and summons on death. Replace overlapping generic enrage, minions and kill zoom for authored encounters. Keep interrupt rings, finisher and special counters. Hold ground line and HUD steady, frame only hero and target in play. Telegraph offscreen attacks with shape, audio and closing ring before impact. Pull out for the full silhouette only after danger ends. Reduced effects uses a stable wide cut, no shake or flash. Test lethal overkill, death mid-cast, pause, speed settings and return to ordinary camera.

**E06 — Armour presentation** · Complete. Wing motion follows strikes, dodges and specials. Grounded armour finishers fracture the lane. Verified at 390×844 with armourMotion, boundaries, stamina, gear, contacts and smoke. Rebuilt and validated rigs and reviewed the Aether Seraph combo in Moves. Original scope.  After E01. Extend existing armour selection and rig motion. Flight follows armour alone, including mixed helmets, shields and bodies. Hover with shadow, thrust on accepted swings, dip at contact, fan wings on dodge, settle on recovery. Grounded equivalents brace, dash and crack the ground. Keep current flight travel bonus and combat vulnerability. No free immunity or speedup of combat. Test swapping mid-hover, sealed helmet removal, unowned preview, stamina miss and clipping of tall wings against bars. Restore all old sets unchanged.

**E07 — Rarity and item identity** · Complete. Added tier labels, distinct frames, drop rays and bounded slot stats. Chapter pieces use independent ownership and never enter distance rolls. Verified rarities, gear, saves, smoke and portrait cards with temporary registrations. Original scope.  After E01. Define stable per-piece ownership and sources through existing gear data and S.own. Count one armour selection per set. Matching cosmetics never gate the effect. Extend gearStats and calc with bounded budgets, preserving legacy values and the 12 endgame stats. Give each new tier a readable label, distinct border geometry and drop beam, with static reduced variants. Test all nine tiers, duplicate suppression, old equipped items, narrow rows and stat comparisons. No generic distance roll may grant an exclusive.

**E08 — Special-triggered transformations** · Complete. Added a four-second encounter-local rig projection and single-use finisher echo for signature testing. Verified forms, contacts, armourMotion and colossal, rig build and validation, and a portrait fixture. Individual signature art and perks belong to A1–A8. Original scope.  After E06 and E07. Hook once after a learned move is accepted. Preserve cost, cooldown, target and base effect. Layer one rig manifestation and a bounded bonus for a trial four game seconds. Refresh without stacking, exclude triggered hits from retriggering, clear on swap, death, reset or encounter end. Pause freezes time. Test heal, barrage, rejected tap, repeated tap, simultaneous lethal hit and save/reload. Confirm bonus expires numerically and effects never cover the next warning.

**E09 — Rewards** · Complete. Added guaranteed family rewards, independent fifth-win signature protection, marks and visual-only pickup replay. Tested chapterRewards, schedule, rarities, chapterSave and smoke. No live sources enabled yet. Original scope.  After E02 and E07. Reuse automatic ground pickup, ownership checks, drop pity and Bestiary kills. Each first World kill guarantees one unowned regular item from its family, favouring armour. Every World kill also rolls its own signature independently (trial 10%, guaranteed on fifth eligible win). Later variants improve the roll by five percentage points per cycle up to 30%. No reset of misses on death. Store award and kill together before presenting the reveal, retry only the animation on reload. On exhausted pools grant earned credit. Test forced misses, fifth kill, ownership before kill, simultaneous drops, reset and Practice. Verify Blood Moon, generic pity and legacy legendary pools cannot grant signatures.

**E10 — Gear purchases** · Complete. Added mark prices, source and balance, deliberate purchase review and duplicate checks. First affordable four-mark choice follows two Lessers and W1 at 16 km on the trial route. Verified purchases, chapterRewards, gear, smoke and portrait offers. Original scope.  After E09. Trial one earned mark per Lesser and three per World plus one for exhausted pools. In the existing Gear row show source, cost and balance on released regular pieces 1–3 and first weapon after their chapter block opens. Trial prices 4/6/8 marks and 6 for the weapon. Spend once on deliberate purchase, never on preview. No real money, stat-point spending or new combat control. Recheck eligibility and balance on commit. Test insufficient funds, double tap, simultaneous drop, save and full collection. Remaining regular items come from family victories. Record time to affordable choice.

**E11 — Bestiary and discovery** · Complete. Added hidden unrevealed chapter cards, a rig portrait on victory, collection status and automatic return guidance. Checked discovery, chapterRewards, schedule, smoke and 390×844 layout. No boss picker. Original scope.  After E09. Reuse silhouettes, unlock distance, kill counts and first-kill toast. Hide full art until victory. Afterwards show defeated pose, family drops, owned status, guarantee progress and automatic return rule. No interactive boss destinations. Check spoiler prevention in player-facing previews, zero-kill migration, exhausted family and scrolling back to Stats/Gear.

## Field encounters

Each G row is one group ticket after E01. G1–G4 each contain three greater foes. G5 adds only Ash Wyvern. Keep the 5–15 hero-height range. Give each a readable tell, one counter and a recovery, no chapter spawn until integration. Test each alone and in normal rotation with a second attacker. Keep any large silhouette out of cramped swarms. Demonstrate a distinct hit and miss at actual contact.

| ID | First foe | Second foe | Third foe |
|---|---|---|---|
| G1 | Quarry Guard lifts pick before slam | Bell Knight rings twice before thrust | Cinder Drake inhales before cone |
| G2 | Reed Hydra alternates neck bites | Coil Archer draws a delayed arrow | Root Ox paws before charge |
| G3 | Thorn Elder exposes interruptible bud | Crown Sentinel feints then chops | Bronze Herald raises shield then bashes |
| G4 | Reef Widow coils before hook | Lantern Eel flashes before pulse | Astral Ram lowers horns before rush |
| G5 | Ash Wyvern lifts wing before sweep | — | — |

Each L row is one Lesser ticket after E05. Use a partial 20–50× silhouette, plate, one target handoff at half health, then a brief reveal. Test both phases, interrupted and uninterrupted sequences, offscreen cues, reduced effects and a repeat appearance with increased reward. Bring every target down to the same reach plane.

| ID | Encounter | Opening → second phase | Proof |
|---|---|---|---|
| L1 | Iron Behemoth | Piston stomp → jammed knee, twin hammer | Two distinct rings |
| L2 | Stone Giant | Boulder toss → lowered wrist, finger sweep | Shadow predicts landing |
| L3 | Frost Wyrm | Tail rake → jaw, interruptible frost breath | Frost clears on stagger |
| L4 | Infernal Titan | Heel sparks → fist, delayed lava burst | No lingering hit after death |
| L5 | Abyssal Spider | Needle leg → fang, double bite | Web never locks dodge |
| L6 | Mountain Troll | Club slam → elbow, backswing | Recovery fits next dodge |
| L7 | Thunder Golem | Rod discharge → chest, chained arcs | Visible muted timing |
| L8 | Drowned Idol | Anchor drop → chain, tide pulse | Ground line remains fixed |
| L9 | Solar Sphinx | Paw feint → chin, charged beam | Feint has no damage ring |
| L10 | Hollow Moon | Falling shard → lens, eclipse cast | No whiteout over HUD |

## World encounters and finale

Each unchecked W story depends on E05. Use the shared Hollow Gaze rig for W6. Apply the new design standard to W7–W9. One agent owns one encounter's rig, poses, exposed contact points, attack sequence, sound motif, local scenery cues and defeat framing. Keep it out of live rotation, Practice selection and reward tables until integration. Use internal test fixtures. Rebuild shared outputs against the latest merged sources. W9 uses its own rig with echoes of earlier cues, so it can land independently.

For each story, test a grounded short weapon and a flying long weapon at 390×844. Capture the opening crop, each target handoff and the reveal. The nearest exposed part always comes into ordinary reach. Show one closing ring per damaging beat with enough recovery to dodge again. Interruptible casts accept the existing third hit or a ready special and remain dodgeable if neither is available. Verify a no-special clear, a missed interrupt, muted reduced effects, a lethal hit across a phase boundary and a clean return to the same ground line. Keep the full silhouette hidden until lethal damage. All thresholds below use remaining HP and are tuning proposals.

### W1 · The Colossus

- [x] **Build the mountain-sized warrior.** Start with dust shedding from two greaves and a bass drum like a distant quarry. Above 75%, target the ankle plates. A lifting heel casts a widening shadow. Dodge the stomp, then the separately marked shockwave. Rain of grit warns of a fist from above.
- At 75%, the broken leg folds. Widen once around the knee and bring the knuckles down. Fingers uncurl before a sweep, then brace for a combo. At 50%, the arms buckle and the face fills the backdrop. Target the lowered jaw. Eyes narrow to a line before a beam, then palms frame an interruptible crush.
- At 20%, the breastplate splits. Transfer contact to its low hanging heart. Alternate a pulsing core blast and a delayed fist. On death, cut the drums, let the warrior tip backwards and pull wide until the hero is a speck beside the entire body. Let dust settle before restoring framing.
- **Proof.** Break each target during a combo. No lost follow-up, duplicate HP pool, extra generic phase attack or lingering beam after death. Keep the boss ID separate from the Colossus stat.

### W2 · The World Serpent

- [x] **Teach delayed beats.** Scales slide past a fixed foreground rock to a rattling rhythm. Attack a planted coil. A raised ridge warns of a tail slap, then a second ridge travels back before the return strike. Below 60%, a fang pins the coil and becomes the contact point. Interrupt the swelling venom sac or dodge at droplet impact. Below 25%, alternate a single slow slap and a paired snap.
- **Reveal and proof.** Unwind the creature across several valleys as the rattle slows. Confirm that moving background coils cannot take extra area damage and no venom survives the fang's withdrawal.

### W3 · The Living Mountain

- [x] **Turn scenery into an enemy.** Wind stops, birds scatter and the ridge opens its eyes. Target a root-covered stone thumb. Loose pebbles mark a falling slab. Below 65%, the cliff tilts down, exposing a fault line. Interrupt its widening fissure or dodge the eruption. Below 30%, a cracked chin rests on the road. Follow two separate rock shadows through a staggered collapse.
- **Reveal and proof.** Pull out to show the whole range was its spine. Silence the low stone choir as the ridge settles. Restore the original biome after victory, death or interruption. Verify decorative falling rocks never register as attacks.

### W4 · The Eternal King

- [x] **Alternate offence and restraint.** Open on a boot, throne steps and a sword point. A bell and rising crossguard predict a downward cut. Strike the planted blade between cuts. At 70%, the king leans forward. His signet glows before an interruptible decree. At 35%, the crown drops to road level as the king bows. Dodge a gauntlet slam, wait through a false lift without a ring, then dodge the marked backswing.
- **Reveal and proof.** Show the entire throne towering over a continent as the crown splits. Check that the feint spends no dodge automatically, causes no damage and never plays the real warning cue.

### W5 · The Abyssal One

- [x] **Alternate exposed limbs.** A deep sonar note accompanies ripples beneath the unchanged stage. A tentacle anchors at the front. Suckers closing in sequence predict a lash. At 60%, the second limb plants before the first retracts. Dodge their offset impacts. At 25%, strike the surfaced eye and interrupt the contracting whirlpool or evade its final pulse.
- **Reveal and proof.** Water drains away to expose a body spanning the ocean floor. Verify a projectile in transit resolves once through a limb swap and the whirlpool never requires lateral movement.

### W6 · The Celestial Watcher

**Encounter only** · Reference the existing `hollow_gaze` parts and bones. Use encounter-specific phase data, poses, reflected beams, rings and sound. No duplicate creature asset, recolour or replacement rig. Treat W6 as a separate encounter key for saves, Bestiary, rewards, retry and slot selection. Separate chapter identity from the visual rig in scheduling and discovery filters. Registering the shared rig as a reserved boss ID would remove the original from rotation. Test both in one save. Legacy kills cannot unlock W6, advance its guarantee or spoil its reveal. W6 cannot change the legacy boss or become selectable through Practice.

- [ ] **Read a sky-sized eye.** A thin choral note rises as the pupil focuses. Strike the grounded lens that reflects the eye. Dodge when the narrowing beam meets its ring. At 55%, two reflected pupils close in order. At 20%, a halo segment lands and replaces the lens. Break its cast or dodge the eclipse pulse.
- **Reveal and proof.** The iris closes and the view widens to a planet cradled by the Watcher. Check the pupil's shape and rings remain legible without glow, sound or colour. The background eye never attracts melee lunges.

### W7 · The First Dragon

- [ ] **Distinguish breath from claw.** Wingbeats blot out the sun. Pin the near talon in reach. A flexing claw precedes a rake. At 70%, the snout lowers. Interrupt the expanding throat or dodge two distinct fire fronts. At 30%, the broken horn digs into the road. Alternate a delayed jaw snap with one wing shockwave.
- **Reveal and proof.** The wings fold away from the sun to expose the dragon spanning the horizon. Confirm flames become harmless after the marked beats and hovering grants no automatic immunity.

### W8 · The Devourer of Worlds

- [ ] **Make the sky close in.** A low descending chord follows fragments rising into a jaw above the frame. Strike a tooth embedded in the road. Dodge when its shadow snaps shut. Below 60%, target a fallen fragment of the jaw and evade two orbiting debris impacts. Below 25%, a star core descends. Interrupt its inward spiral or dodge the final collapse.
- **Reveal and proof.** Pull out past a chain of planets to show the entire mouth and body dissolving into stars. Gravity affects scenery alone. Verify constant hero footing and stable UI even at the widest framing.

### W9 · The First Being

- [x] **Close the story.** Eight seals in a creator's palm echo the World Colossals. A single chord gains a voice for each lit seal. Strike the grounded fingertips through a familiar stomp rhythm. At 65%, a broken seal presents a lens and repeats the Watcher's focus followed by the Serpent's delayed return. At 30%, the palm unfolds around a seed. Alternate interruptible creation pulses with the King's delayed backswing. Never overlap independent dodge windows.
- **Reveal and proof.** The eight seals go dark, the full figure releases the world and dawn returns to the same road. Emit one finale victory outcome for progression to consume. Verify the cinematic cannot deal damage or grant a second victory on resume. A later encounter must work without the first-clear story beat.

## Armour delivery — A1 to A8

Each row is one independently mergeable collection. Each depends on **E06 + E08**. Use the W number as the reward family key, so the collection can be verified in Studio and a local test encounter before its boss ships. Keep unreleased entries out of live rolls. Each row supplies five regular sets in the listed order (Mythical, Ascended, Divine, Divine, Primordial) plus one Transcendent signature exclusive to that World Colossal. **F** means automatic flight, **G** means grounded. The regular pool splits 20 F / 20 G, the signatures 4 F / 4 G. Total 48. Each entry names a silhouette and a proposed combat benefit. Tune magnitudes against same-tier alternatives.

| Ticket / source | Regular sets 1–3 | Regular sets 4–5 | Signature and temporary transformation on a successful special | Collection acceptance check |
|---|---|---|---|---|
| A1 / W1 Colossus | **G Titan** riveted shoulders, more HP · **G Ancient Titan** gold pillars, stronger blocks · **F Runic Ascendant** floating slabs, quicker stamina recovery | **F Stonewing** basalt fans, stronger first strike after dodge · **G Worldbreaker** cracked earth, more plate damage | **G Primordial Giant** orbiting stones become a spectral giant. Its fist echoes the next finisher against the same target. | Break a plate with the initial finisher. The echo resolves once against the surviving target and never spills into the next encounter. |
| A2 / W2 World Serpent | **F Feathercoil** green pinions, reduced opening attack cost · **G Scaleguard** overlapping scales, less projectile damage · **F Gale Viper** ribbon wings, cheaper lunges | **G Coil Knight** spiral shield mantle, counter after a block · **F Sky Leviathan** twin fin sails, stronger opening hit | **F Ouroboros** a tail ring closes around the hero. The next successful dodge restores stamina and primes a venom strike. | Evade one beat of a sequence. Grant one charge, leave the later beats dangerous and consume the charge on contact only. |
| A3 / W3 Living Mountain | **G Rootbound** bark cuirass, stronger regeneration · **F Mosswing** leaf canopy, bonus healing received · **G Fault Knight** split granite gauntlets, heavier finishers | **F Cloudpeak** drifting snow crest, stronger hits against elites · **G Earthshaker** seismic boots, splash on finishers | **G Living Fortress** shield fragments lock into a stone bastion. Absorb part of the next heavy hit and send one shockwave back. | A dodge leaves the ward intact. An actual heavy hit spends it once, even in a pack. |
| A4 / W4 Eternal King | **G Crown Guard** fluted gorget, better defence · **F Bannerlord** pennant wings, stronger combos · **G Thousand Blades** sword halo, extra finisher strike | **G Undying King** ghost crown, more healing at low HP · **F Royal Ascendant** gilded cape wings, stronger critical hits | **G Last Dynasty** a spectral court rises. The next three connected basic attacks each call one soldier to strike. | Misses spend no soldiers. A three-hit combo spends exactly three, with no recursive strikes. |
| A5 / W5 Abyssal One | **G Deepwatch** diving helm motif, reduced heavy damage · **F Voidwalker** trailing shadows, stamina on dodge · **G Leviathan** sea-serpent pauldrons, stronger boss hits | **F Abyssal** tendril wings, capped life steal · **G Trench Warden** anchor chains, shield after a finisher | **F Void Sovereign** a dark disc swallows the mantle. Basic hits store a capped share of damage, released in a single pulse on expiry. | Hit several enemies, then test an empty battlefield. Cap the combined pulse and discard it if the encounter ended. |
| A6 / W6 Celestial Watcher | **F Archangel** gold wings, stronger healing · **G Sun Guard** radiant crest, damage reduction at full HP · **F Seraphim** four wings, bonus special damage | **G Solar Knight** sunburst plate, area burst after a block · **F Divine Seraphim** six wings, ward on encounter entry | **F Heaven’s Sovereign** six luminous wings unfold behind rotating halos. The next finisher calls pillars of light across the active enemies. | One pillar per living foe. Count a multipart boss once. Verify the outer wings never hide a warning. |
| A7 / W7 First Dragon | **G Dragonscale** horned scales, less damage from repeated hits · **F Dragonlord** leather wings, burn on finisher · **G Ember Guard** glowing ribs, counter on heavy hit | **F Ancient Dragon** plated wings, stronger boss finishers · **F First Flame** living fire wings, bonus damage at low HP | **F Dragon God** spectral wings frame a dragon head. Its breath adds a short burn to enemies hit by basic attacks during the form. | Repeated hits refresh a single burn per foe. Ticks cannot trigger more burns or award a second kill. |
| A8 / W8 Devourer of Worlds | **F Nebula** galaxy veil, bonus critical chance · **G Starforged** meteor shoulders, stronger plate breaks · **F Eternity** clockwork rings, faster stamina refill | **F Fallen God** six broken wings, counter after dodge · **G Event Horizon** orbiting stars, stronger last combo hit | **G Armour of Oblivion** the silhouette fills with stars. A spectral eclipse marks the current foe and amplifies the next direct strike against it. | A phase change retains the mark on the same foe. A kill clears it without transferring it to adds. |

**Handoff for every A ticket.** Use the existing armour slot as the source of flight, silhouette, passive and form. Matching helmets remain independently earned and interchangeable. Show the full look with the matching helmet and with a mixed kit. Keep defining features on the armour itself. Follow Caldera Regent and Sunfire Archon into the stone and solar families, Tide Empress into the serpent family, Obsidian Revenant into the void family, Aether Seraph and Ivory Ascendant into the angelic family, and Astral Oracle into the cosmic family. Preserve earlier IDs, stats and ownership. A successor can be the first item owned in its family.

For each collection, prove all six armour IDs can be granted separately, equipped, saved, restored and removed. Compare idle, attack, dodge and special at phone size and with reduced effects. Show a grounded and airborne clear with the same weapon. Measure damage, survival and clear time against a same-tier reference. Record the row-specific check above. Preserve the equipped special's original resolution even for healing or multi-hit moves. A rejected tap never starts a form. Trigger at most once per cast, refresh without stacking, and clear temporary state on death, gear change, encounter exit or reload. Do not let a secondary effect dispatch another special.

## Weapons and learned moves

Each K row after E07 delivers three separately owned weapons for the corresponding W family. First is purchasable or dropped, second and third are boss drops. Trial Mythical, Divine and Primordial budgets respectively. Use existing weapon profiles where possible. Author tips, three-hit string, reach response, trails, stats and a trade-off. For every weapon test miss, stamina cost, finisher, interrupt, shield overlap, Studio preview and a short target next to a Colossal. Keep triggered effects out of combo counting.

| ID | First | Second | Third |
|---|---|---|---|
| K1 | Quarry Blade, quick cut | Pillar Lance, long thrust | Fault Axe, plate cleave |
| K2 | Scale Knife, cheap opener | Fang Pike, delayed sting | Coil Saber, return cut |
| K3 | Bark Maul, stagger | Thorn Spear, piercing line | Summit Edge, heavy finisher |
| K4 | Guard Sword, block counter | Regent Halberd, wide sweep | Crown Splitter, single-target burst |
| K5 | Reef Hook, close slash | Trench Fork, three prongs | Undertow Axe, retreat arc |
| K6 | Prism Sword, bright thrust | Lens Lance, focused tip | Orbit Blade, circling echo |
| K7 | Ember Fang, fast flurry | Wing Cleaver, broad chop | Sunspike, burning thrust |
| K8 | Night Shard, low cost | Horizon Pike, distant strike | Starfall Reaper, slow sweep |

Each S row is one move ticket after E08. Add a learned special in STATS after the listed first clear and an existing class-appropriate prerequisite. Use existing points, caps, manual activation and cooldown feedback. Never reserve a new input. Test locked and learned rows, respec, rejected tap, cooldown, no target, one signature proc per accepted cast and the specific invariant. Audit the prerequisite graph for cycles. Leave existing unlocks untouched.

| ID | Gate | Special and action | Invariant |
|---|---|---|---|
| S1 | L1 | Quarry Blow fractures plate | No extra HP hit on break |
| S2 | W1 | Giant's Palm slams a line | One contact per enemy |
| S3 | W2 | Serpent Wake returns along the lane | No hit on next wave |
| S4 | L3 | Ice Mantle absorbs one impact | Expires without stacking |
| S5 | W3 | Root Choir heals in pulses | Clamp to max HP |
| S6 | W4 | Royal Guard counters the next strike | No recursion on echo |
| S7 | L5 | Thread Cutter sends crossing arcs | Single interrupt credit |
| S8 | W5 | Deep Current bursts under the front foe | Works on airborne foe |
| S9 | W6 | Prism Rain marks then fires three rays | Stops on encounter exit |
| S10 | L9 | Dawn Shield converts damage to guard | No healing loop |
| S11 | W7 | Dragon Choir breathes through a pack | No obscured rings |
| S12 | W8 | Last Star detonates a delayed nova | Cancel on death |

## Integration and completion

- **R0 — Foreshadowing.** Complete in #156. Original scope. After E03, E09, E10, G1, A1 and K1. Introduce G1 in late ordinary slots, distant footprints and the first Mythical family drops. At 12 km open only A1 regular 1–3 and K1 first for eligible drops and purchases. Verify no earlier change, no spoiler silhouette and a reachable grounded option.
- **R1 — First complete block.** Complete with G1, A1, K1, L1–2, W1 and S1–2. Reproduce with `node tests/bot.mjs foreshadow firstBlock behemoth worldOne quarryBlow giantPalm`. Original scope. After R0, E11, L1–2, W1 and S1–2. Enable four slots and gate rewards on campaign kills. Capture 14.5 / 15 / 15.5 / 16 km, the first reveal, the guaranteed item, a mark purchase and equipped successor. Until the next block ships, fall back to legacy encounters beyond released slots and retain the next unearned block.
- **R2 — Second complete block.** Integrated K2, A2, G2, S3, S4, L3, L4 and W2. Reproduce with `node tests/bot.mjs secondBlock worldTwo reedFoes iceMantle serpentWake serpentSets serpentWeapons firstBlock behemoth`.
- **R5 — Fifth complete block.** Integrated K5, A5, G4, S8, S10, L9, L10 and W5. Reproduce with `node tests/bot.mjs fifthBlock fourthBlock worldFive sphinxFeint moonEclipse abyssFoes abyssSets abyssWeapons deepCurrent dawnShield`.
- **R4 — Fourth complete block.** Integrated K4, A4, S6, L7, L8 and W4. Reproduce with `node tests/bot.mjs fourthBlock thirdBlock worldFour golemArcs idolTide kingSets kingWeapons royalGuard`.
- **R3 — Third complete block.** Integrated K3, A3, G3, S5, S7, L5, L6 and W3. Reproduce with `node tests/bot.mjs thirdBlock secondBlock worldThree spiderWeb trollRecovery mountainFoes mountainSets summitWeapons rootChoir threadCutter`.
- **R2–R8 — One PR per block in order.** Require previous R, matching W/A/K and these additions. R2 adds G2, L3–4, S3–4. R3 adds G3, L5–6, S5 and S7. R4 adds L7–8 and S6. R5 adds G4, L9–10, S8 and S10. R6 adds S9 and verifies both Hollow Gaze and W6 remain reachable independently. R7 adds G5 (Ash Wyvern only) and S11. Rotate the Wyvern alongside existing eligible foes and test that no deferred ID can spawn. R8 adds S12. Open regular 1–3 and first weapon at block entry. Verify all four slots, correct Lesser wrap, one new family, its exclusive, moves, death retry and no access to future releases. Check each new enemy has a reachable spawn.
- **R9 — Story ending.** After R8 and W9. At the following slot (30.5 km in an uninterrupted run) resolve the creator's eight seals, grant a guaranteed unowned regular reward or marks, record completion once and restore travel. Test interrupted reveal and returning veteran. No credits loop or save reset.
- **R10 — Endless cycles.** Retired, replaced by REG-18. Original scope. After R9. Repeat the 33-slot schedule automatically, advancing the cycle only on finale victory. Retain unlocks, rotate familiar enemies and add one readable variation per World, such as reversed beat order or a delayed return. Trial +8% HP and +4% damage per cycle against the chapter baseline, avoiding compounding with distance, elite and adaptive multipliers. Bound values for long saves and preserve minimum dodge recovery. Increase marks on harder Lessers and Worlds. Verify two full loops, a late-cycle stress case and eventual signature guarantee. No chosen reruns.
- **R11 — Release audit.** After R10. Verify 13 greater foes, 10 Lesser Colossals, eight World encounters and one finale. Count encounter keys separately from artwork. Confirm the [17-build budget](../game-design.md#approved-creature-budget), shared W6 rig and unchanged access to every shipped opponent. Simulate fresh, max-stat, returning and exhausted-pool saves. Compare matched grounded and flying runs at first, middle and final Worlds. Investigate clear-time gaps over 15%, unavoidable damage or permanently suppressed warnings. Capture the smallest viewport, 390×844, fast speed and reduced effects. Profile peak particles and repeated reveal cleanup against E01. Verify no Practice rewards or targeted rematch paths. Record results, remaining tuning and any regressions here before closing.

## Release audit results (R11)

2026-12-24. Run on main after END-02, with the creature build budget left out.

| Item | Result |
|---|---|
| Counts | 10 Lesser Colossals, 5 Worlds and the finale in 24 slots. 43 boss rigs, all reachable and all in the Bestiary. 12 greater foes: the thirteenth, Ash Wyvern (G5), and Worlds 6 to 8 are retired or held in the backlog. All 45 released chapter pieces have rigs. |
| Scenarios | All 107 isolated scenarios pass, including `endless`, `oldSaves`, `uncapped`, `saveJourney` and `dodgeCue`. The long `regions` and `run*` balance runs were not repeated. |
| Saves | Fresh, old and returning saves through the scenarios. A level 900 hero owning everything: Bestiary 43 of 43, gear and stats pages work. With nothing left to drop, chapter wins pay marks only. |
| Grounded against flying | The same level 400 hero and armour, wings on and off, eight fights each, dodging. Mean kill time, grounded and flying: The Colossus 15.1 and 14.7 s, Abyssal One 61.8 and 61.6 s, First Being 101.7 and 97.1 s. No gap over 5%, same damage taken, nobody died. |
| Speed, reduced effects, smallest phone | World fight at 390×844, x3 and reduced effects, looked at. Particles stay at their cap of 160 and effects at 6 or fewer. Reveal cleanup and its memory cap pass in `closeLayers`. |
| Practice | The 70 ordinary foes and region bosses load and fight. It refuses the 28 chapter bosses and greater foes, so there is no targeted rematch, and it pays nothing and saves nothing. |
| Sandbox | All 98 enemies, all gear and all 25 entries of the move player work. Fixed: the level stopped at 99 and stats at their caps, so a finished hero could not be set up. |

**Remaining tuning.** World boss strength was left to BUG-44, which landed while this audit ran. The World fight numbers above were measured before it, so they compare wings on and off and are not balance figures. BUG-45 (Abyssal One stops many heroes) is open.

**Not tested.** A real phone, frame rate on phone hardware, and balance.

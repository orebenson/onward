# Tickets

Every ticket has a stable ID, one row and one PR. Order and pauses are in [STATUS](STATUS.md). A ticket is done only when its row says **Complete** on main. Never reuse an ID. To add one, take the next free number in its queue and update the STATUS count.

## How to take one ticket

1. Pick one ready ID on direction. Each numbered entry or ID row is a separate one-agent PR. Where an entry defines a series, take one explicitly numbered instance. Start from latest main, list prerequisites and the single observable outcome. Leave downstream tickets alone.
2. Keep incomplete content unreachable in ordinary play. Use a deterministic local fixture or existing Studio preview to demonstrate a single change. Never ship test selection UI. Share fixtures and exact setup in the PR. No new build step. Follow [AGENTS.md](../AGENTS.md) and [engineering notes](engineering.md).
3. Own only the named behaviour, assets, generated outputs and corresponding status here. Record evidence against that ID when it lands. Preserve Decided vs Proposed. Coordinate shared registries, assemble tools and generated manifests serially. Rebase and regenerate after any intervening rig merge. Other agents can review or prepare independent content against merged contracts.
4. For each implementation PR serve the root via HTTP, check console and inspect 390×844 captures. Verify normal and reduced effects, old and fresh campaign, pause/resume and unchanged Practice saves. For combat include input timing, damage and before/after captures on foot and airborne. For data include deterministic positive, negative and reload cases. Show rollback by withholding the registration without erasing ownership. Do not mark done on a mock alone.
5. Character work requires active donors or creature rigs, source parts, pivots, layers, motions, assembly and validation from rig/, Studio and game review. Use world/ sources, assembly and World Studio for scenery. Extend shared combat/effects and weapon moves, rebuild Moves preview when extracted code changes. No flattened actors, hand-edited manifests or separate preview renderer.

6. Merge the first ready PR when two touch the same file, then rebase the other and rerun its checks. Keep each save change readable by older saves and each visual migration reversible.

## Region rework queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** 30 tickets, one PR each, for the [region rework plan](plans/region-rework.md#region-rework-plan). Every PR also passes the [common PR checks](#how-to-take-one-ticket), updates any bot scenario it changes and loads an old save. Art tickets are blocked while art and new creatures are paused.

| ID | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|
| REG-00 | None | Opus | Balance table and harness. Add a `regions` scenario that logs hero level, damage, HP, kills per km, XP and time to kill every 500 m on today's game. Settle all nine rows, the opening types and XP. No tuning in play. Proof: report from 12 seeds, plus a table that passes the gentle test on paper. |
| REG-01 | REG-00 | Opus | Fixed stats and XP for the first 4 km. `makeEnemy` reads the region row times the type's multipliers. No level, ease, depth, tier or adaptive factor there. Add the shift for old content. Match Practice and the Rig Studio preview, which copies the old formula. Proof: the same type has equal stats at both ends of a region and with a weak or maxed hero. No cliff at 4 km. |
| REG-02 | REG-00 | Opus | Areas with their own length, at 1 km for regions 1–2. Replace the four copies of the area formula (enemies, music, effects, world) with one lookup. Stretch the darkness curve, now 63% dark by 2 km. Ember Woods fills 2–4 km until REG-07. Proof: `areas` and `darkness` pass, with screenshots every 250 m through one area and a note on repetition. |
| REG-03 | REG-01, REG-02 | Opus | Enemy pools, mixes and fodder for regions 1–2, with tougher types in later areas. Keep the opening trio and a large signature foe. Remove the 900 m vanguard, which returns with region 5 (REG-12b). Proof: a spawn log per area shows only the region's types and fodder. |
| REG-04 | REG-03 | Opus | Boss schedule and gates for regions 1–2, including boss size and the Bestiary distances. Proof: the gate test passes for both gates. Deaths, graves and reloads at each boss work. |
| REG-05 | Art resumed | Opus | Two new Bandit enemies to the [art standard](../rig/AGENTS.md#art-detail-standard-owner-mandatory). Proof: rig validation, phone screenshots and contact checks. |
| REG-06 | Art resumed | Opus | Two new Goblin Warcamp enemies. Same proof. |
| REG-07 | REG-02, art resumed | Opus | New Goblin Warcamp area with scenery and ambient particles, using its region's music. Proof: both boundaries checked in World Studio and the game. |
| REG-08 | REG-04 | Opus | Move everything keyed on distance or area name to regions: elites and affix count, heavies, boss plate, boss adds, swarms, area modifiers and Blood Moon. Update Bestiary and tooltips. Proof: a table of what is active per region, and each effect tested on both sides of its start. |
| REG-09 | REG-04, REG-08 | Opus | Playtest checkpoint. Bot matrix plus the owner's hands-on run through 4 km. Works without REG-05 to 07. Proof: results recorded in the [region plan](plans/region-rework.md) and the owner's go-ahead before region 3. |
| REG-10a to 16a | REG-09, art resumed | Opus | Seven tickets, one each for the art of regions 3–9: new enemies and areas from the plan tables. Same proof as REG-05 and REG-07. Split a row if it is too big for one PR and recount. |
| REG-10b to 16b | Matching a, previous b (REG-09 for 10b) | Opus | Seven tickets, one each to convert regions 3–9: stats, areas, pools, bosses, gate and effects. REG-10b also needs REG-19. REG-12b (10–13 km) onwards also needs REG-17. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-17 | REG-09, owner answer on chapters | Opus | Apply the chosen chapter and region arrangement, covering 15 chapter bosses, greater enemies, foreshadowing, marks, chapter gear and the eight specials unlocked by chapter wins. Proof: `firstBlock` to `fifthBlock` updated and passing with a mid-chapter save. |
| REG-18 | REG-16b, REG-20 | Opus | Ranks: name, tint, one region-wide buff and stat step. Proof: walk 25–50 km and the start of a third rank. The tint reads at phone size. |
| REG-19 | REG-09 | Opus | Save compatibility. Old saves keep distance, level, gear, graves and pending bosses. Proof: fixtures at 0.4, 3, 6, 12, 16 (pending boss) and 24 km load, fight, die and reload. |
| REG-20 | REG-16b, REG-17 | Sonnet | Delete the old scaling: level roll, ease, depth curves, route tiers, adaptive scaling, the shift and the T2 tag. Proof: none of the names remain and all scenarios pass. |
| REG-21 | REG-09 | Opus | Gear pacing. All ordinary gear can drop by about 2.1 km and there are 27 bosses per 25 km instead of 50. Spread gates and drops over the regions. Proof: every region offers new gear before its gate on most seeds. |
| REG-22 | REG-18, REG-19, REG-20, REG-21 | Opus | Full audit from a fresh save through 25 km and into the first rank, with no injected XP or kills. Proof: deaths, tries per gate, level and time per region recorded in the [region plan](plans/region-rework.md). |

**First playable step** · REG-00, 01, 02, 03, 04, 08, 09. No new art needed.

## Dungeon music queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** Five tickets, one PR each, for the [dungeon music plan](plans/dungeon-music.md#dungeon-music-plan). They need no art or REG ticket and can start any time. The builder cannot hear audio, so every PR must pass these checks:

- `musicLogic`, `musicBars`, `musicPlay`, `musicFixes`, `musicRender` and `mute` pass, updated where the design changes.
- Offline renders have no silence (except the kill bar), no invalid samples and no clipping (peak under 0.8).
- Music mute silences everything at once, reverb included, and leaves sound effects alone. Unmuting plays no backlog.

| ID | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|
| MUS-01 | None | Sonnet | Baseline. Extend `musicRender` to cover every palette and state, report peak and average loudness, and save audio clips outside the repo on request. Record today's CPU cost and voice count. No sound change. Proof: a results table in the [music plan](plans/dungeon-music.md). |
| MUS-02 | MUS-01 | Opus | Instruments: drone, pad, organ, bell, lute, war drum and the shared reverb. Not used in play yet. Proof: each renders cleanly alone. One reverb per audio context, and voices are released. |
| MUS-03 | MUS-02 | Opus | Nine palettes, the area map and four-bar palette changes. Explore and fight states use the new sound. Proof: all 12 areas resolve to a palette, unknown names fall back safely, and a fast walk through all 12 never lurches mid-phrase. |
| MUS-04 | MUS-03 | Opus | Boss, phase 2, final stand and kill states. Proof: each boss keeps a stable, distinct theme, the heartbeat stays audible and boss peaks do not clip with sound effects on. |
| MUS-05 | MUS-04 | Opus | Owner listening and tuning. Send clips of each region and state, then check on the owner's phone, including iPhone home-screen sound and frame rate in a boss fight at x3 speed. Proof: owner approval and CPU against MUS-01 recorded in the [music plan](plans/dungeon-music.md). |

## Art queue

Paused. Plan, creature briefs and generation checks: [enemy art plan](plans/enemy-art.md). Keep hit timing, difficulty, rewards, controls, save fields and unlocks unchanged. Drawing reads the [timing contract](engineering.md#timing-contract) and decides nothing.

**Owner art wishes.** Much more enemy art detail, and proper combat animations for the large creatures. The remaining close-up creatures are frozen poses with moving cut-outs. Read the [pilot comparison](../rig/AGENTS.md#pilot-comparison-art-06) and use `rig/tools/vec.py`.

| ID | Requires | Mergeable outcome and proof |
|---|---|---|
| ART-00 | R5 | **Complete.** See [measurements and 27 observations](plans/enemy-art.md#art-00-baseline-at-r5). Establish the 27-creature baseline and reference comparisons in the existing design notes. Capture current phone crops, poses and reveals in the PR. Identify each creature's strongest shape, weak detail and proposed reconstruction. No runtime change. |
| ART-00b | ART-00 | **Complete.** See [draft inspection](../rig/README.md#inspect-large-creature-drafts). Add deterministic still generation and structural preflight to the existing rig tools. Render actual phase crops, silhouette, greyscale, donor comparison and reveal from source. Check empty crops, missing landmarks, upscaling, duplicate silhouettes and absent evidence. Emit region-specific diagnostics. Test a recolour, extra inert bones, magnified flat art and a valid detailed fixture. Run in report mode on unchanged legacy assets. |
| ART-00c | ART-00b | **Complete.** See [the gate](../rig/README.md#pass-the-design-gate) and [calibration](plans/enemy-art.md#art-00c-gate-calibration). Enforce the [six visual tests](../rig/OUTLINE.md#required-pass-conditions) for new and changed large rigs during generation. The generating agent inspects actual images and redraws failures without user input. Bind per-view results to source and render hashes. Block release validation on missing, stale or failed checks. Allow draft rendering for retries. Prove a changed crop invalidates an earlier pass and that adding noise or splitting layers cannot rescue a rejected design. Deterministic checks catch mechanical defects. Semantic design judgments require agent image inspection. |
| ART-01 | ART-00 | **Complete.** See [parented joints](../rig/AGENTS.md#parented-creature-joints). Add optional parented creature joints and deterministic pose sampling in the shared rig and Studio. Reject cycles and disconnected pivots. Compare unchanged legacy poses and measured strike points with a nested-joint fixture. |
| ART-02 | ART-01 | **Complete.** See [close-up layers](../rig/AGENTS.md#close-up-layers-and-phase-swaps). Support authored close-up layers, phase swaps and bounded loading. Show one fixture at reveal and maximum crop, including missing-layer fallback, unloading and stable memory across retries. No live replacement yet. |
| ART-03 | ART-00c, ART-02, GAME-01b | **Complete.** Rebuild The Colossus per V1. Show a monumental ruined guardian with a load-bearing bronze frame, carved processional reliefs, broken stairs on the greaves and ribs built around a suspended reliquary. Follow one recurring seal from ankle to exposed heart. Verify all four phases and reveal. |
| ART-04 | ART-00c, ART-02 | **Complete.** See [keyed poses](../rig/AGENTS.md#keyed-poses). Rebuild Reed Hydra per V2a. Differentiate the heads through a split reed crown and a low, shovel-like jaw. Show how woven root fibres meet throat membranes and a hollow reed bed. Verify alternating contacts. |
| ART-05 | ART-00c, ART-02, GAME-01b | **Complete.** Rebuild Frost Wyrm per V2b. Give it a glacial shelf brow, translucent ice wedges over dark whale-like ribs, and trapped air pockets around a split ivory jaw. Preserve both targets and prove stagger clears frost. |
| ART-06 | ART-03, ART-04, ART-05 | **Complete.** See [pilot comparison](../rig/AGENTS.md#pilot-comparison-art-06). Compare three stills, clips and performance deltas against ART-00. Document the accepted examples in the rig guide. Correct any failing pilot in its own follow-up before propagating the pattern. |

After ART-06 each of the 24 rows in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework) is a separate PR with ART-06 as its only prerequisite. Start with Thorn Elder and Reef Widow. Keep the other ticket numbers stable.

| ID | Requires | Mergeable outcome and proof |
|---|---|---|
| ART-31 | ART-06, ART-09, ART-11, ART-12, ART-15, ART-18, ART-21, ART-25, ART-27, ART-29, ART-30, ART-07, ART-08, ART-10, ART-13, ART-14, ART-16, ART-17, ART-19, ART-20, ART-22, ART-23, ART-24, ART-26, ART-28 | Audit the 27 redesigned rigs, run the visual and contact matrix and log performance risks. Smoke-test the legacy opponents for regressions. Retain shared render paths they use. Check that decorative layers never affect damage. Future expansion content never blocks ART-31. |

## Legacy art queue

Paused. Audit: [legacy enemy audit](plans/enemy-art.md#legacy-enemy-audit). These come after all other active tickets.

**Tickets** · Each row is one PR and requires ART-06. Order follows the distance where the creature first appears. Briefs are proposals. Keep rig IDs, unlocks, rewards, timing and save keys. The [acceptance list](plans/enemy-art.md#full-enemy-and-boss-art-rework) for art tickets applies. Large rigs must also pass the design gate once changed.

- The ten bosses from Gale Chimera onward are mostly recoloured parts of earlier bosses. Draw each one new, without borrowing from the rebuilt donors.

| ID | Creature | First seen | Rebuild | Jointed animation needed |
|---|---|---|---|---|
| ART-40 | Ogre Brute | 500 m | Stacked strata with deep seams, knuckle joints, embedded roots and lit cracks that lead into the fists. | Yes. Shoulder, elbow and fingers for the ground wave. |
| ART-49 | Hollow Gaze | 2,000 m | Layered eyelids over a wet socket, plated shell with veins and tendrils with suckers. W6 reuses this art. | Yes. Eyelids and chained tendrils. |
| ART-50 | Siege Tortoise | 2,500 m | Raised, chipped scutes with growth rings, siege timbers and iron straps on the rim, folded neck skin. | Yes. Neck, knees and a shell that tucks before the roll. |
| ART-51 | Orc Warchief | 3,500 m | Fingers around a bound axe haft, scarred tusks, layered trophy armour and a torn standard. | Yes. Elbows, wrists and banner. |
| ART-52 | Sky Manta | 4,000 m | Ribbed translucent wings, gill slits, a layered mouth and a glowing lure on a jointed stalk. | Yes. Chained wing ribs, tail and lure. |
| ART-53 | Dune Serpent | 4,500 m | Overlapping belly and back scales, a ribbed hood, a hinged jaw with venom glands and a coil with real depth. | Yes. Neck chain, hood ribs and jaw. |
| ART-54 | Reef Tyrant | 5,000 m | Spined shell with coral and barnacles, serrated claws with visible hinges, segmented legs, mouthparts. | Yes. Claw hinges and leg segments. |
| ART-55 | Bone Colossus | 5,500 m | Sutured skull with deep sockets, separate ribs and vertebrae, finger bones in a riveted gauntlet. | Yes. Fingers, elbow, jaw and spine. |
| ART-56 | Ember Drake | 6,000 m | Scale rows, a heated throat, folded wing ribs, haunches and clawed toes. Keep it distinct from Cinder Drake (ART-09). | Yes. Haunches, jaw, wing and tail. |
| ART-57 | Iron Boar | 6,500 m | Bristle rows, riveted overlapping face plates, ridged tusks, muscled shoulders and split hooves. | Yes. Shoulders, legs and jaw. |
| ART-58 | Amber Stag | 7,000 m | Trapped inclusions in translucent amber, layered plates with hinges, toothed jaws and segmented legs. | Yes. Leg segments, opposed jaws, wing cases. |
| ART-59 | Mire King | 7,500 m | Warty wet hide, throat sac, webbed toes with bones and a corroded crown grown into the skin. | Yes. Folding hind legs and throat sac. |
| ART-60 | Storm Roc | 8,000 m | Rows of separate feathers, a hooked beak with a tongue, scaled legs and gripping talons. | Yes. Wing joints, neck and talons. |
| ART-61 | Prism Scorpion | 8,500 m | Crystal plates breaking through the shell, separate leg pairs, toothed pincers and a faceted stinger. | Yes. Tail chain, pincers and legs. |
| ART-62 | Gale Chimera | 9,000 m | Own anatomy joining tusked skull to feathered shoulders, with wind-torn plumage. | Yes. Wing, neck and legs. |
| ART-63 | Cinder Basilisk | 9,500 m | A low crested lizard with cooled lava plates over glowing seams and its own skull. | Yes. Spine, jaw and legs. |
| ART-64 | Thunder Revenant | 10,000 m | Charred bones caged in storm iron, coils on the forearms and separate finger bones. Close the reach gap. | Yes. Shoulder, elbow and fists that meet the hero. |
| ART-65 | Rift Manticore | 10,500 m | A maned beast with muscled forelegs, a rift-split hide and its own barbed tail. | Yes. Tail chain, forelegs and jaw. |
| ART-66 | Sunbreaker | 11,000 m | Sun-forged giant with a furnace chest, slag-crusted plates and its own great weapon. | Yes. Elbows, wrists and chest doors. |
| ART-67 | Abyss Leviathan | 11,500 m | Deep-sea body with gill frills, translucent teeth, light organs and real fins in place of the claw. | Yes. Spine chain, jaw and fins. |
| ART-68 | Frost Harrow | 12,000 m | Ice-furred harvester with raking forelimbs, frosted plates and its own head. | Yes. Raking limbs and leg segments. |
| ART-69 | Blood Harbinger | 12,500 m | Carrion bird with a beaked skull, bare neck vertebrae, matted feathers and hanging sinew. | Yes. Wing joints, neck chain and beak. |
| ART-70 | Tempest Hydra | 13,000 m | Two related but distinct storm heads on scaled necks rising from one body. Keep it unlike Reed Hydra (ART-04). | Yes. Two neck chains and jaws. |
| ART-71 | Eclipse Devourer | 13,500 m | One creature built around a layered maw, with an eclipse ring recessed in its chest and its own grasping limbs. | Yes. Maw, elbows and claws. |

**Decided · motion passes (owner, 2026-12-22).** Dusk Wyrm, Wraith Knight and Veiled Seraph get animation-only tickets. Briar Warden and Hollow Strider stay as they are.

| ID | Creature | First seen | Work |
|---|---|---|---|
| ART-72 | Dusk Wyrm | Legacy boss | Motion only: chain neck, jaw, wings and tail into joints. Keep the art. |
| ART-73 | Wraith Knight | Legacy boss | Motion only: chain shoulder, elbow and weapon hand. Keep the art. |
| ART-74 | Veiled Seraph | Legacy boss | Motion only: chain wing segments and arms. Keep the art. |

Each requires ART-06.

## Deferred

G5, W6 to W9 and R6 to R11 with their A, K and S prerequisites. Not cancelled and not counted. Rows and dependencies: [endgame expansion plan](plans/endgame-expansion.md).

## Complete or retired

GAME-00 to 06b are Complete. GAME-07a, 07b, 08 and 09 are retired. Rows and results: [completed tickets](archive/completed-tickets.md). ART-32 to 39 and ART-41 to 48 were dropped.

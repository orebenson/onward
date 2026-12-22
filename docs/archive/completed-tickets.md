# Completed gameplay tickets and their evidence

History. Results here were measured when each ticket landed.

## Two-agent ticket board

**Planning status** · Track completion in each ticket row. Each row with a ticket ID is one independently mergeable PR after its listed dependencies. The P and V headings below are design briefs, not extra PRs. Use the board IDs in branch names, test reports and the change log. The 20 remaining original expansion tickets above stay separate. No new chapter content is required to complete either workstream.

**Agent A · Creature design** resumes at ART-00c. Own the appearance and animation of all 27 shipped expansion creatures, rig source, Studio, visual effects and presentation. Read [the mandatory large enemy standard](../../rig/OUTLINE.md#large-enemy-design-standard). The authoring agent checks generated stills without effects, repairs failures and repeats the checks independently. No owner review or approval step. Do the concept, final rig and verification in that creature's PR. Do not alter hit timing, difficulty, rewards, controls, save fields or unlocks.

**Agent B · Gameplay** resumes at GAME-01a. Own combat simulation, progression, inventory, saves, stats UI, encounters and balance. Read [the playtest response](#playtest-response) and [the owner's notes](playtest-notes-2026-12-21.md). Use existing enemies and rigs, including for area experiments. Record any missing art as follow-up work for A. Gameplay must work with the original R5 assets throughout.

**Merge discipline** · Each PR must run without the other agent's unmerged branch. Scope edits to owned functions, one board row and one change-log entry. For a shared file, merge the first ready PR, rebase the other and rerun the affected checks. The author whose change requires assembly regenerates outputs last from rebased sources, including Studio if extracted combat code changed. Never resolve generated files by choosing one side. If a prerequisite is missing, pick another ready row. Keep each save change backward readable and each visual migration independently reversible. Apply the [common PR checks](../tickets.md#how-to-take-one-ticket) to every ticket.

## Agent B queue

| ID | Requires | Mergeable outcome and proof |
|---|---|---|
| GAME-00 | R5 | Complete.  P0 baseline. Commit deterministic scenarios and record fresh-run measurements separately from accelerated fixtures. No tuning. |
| GAME-01a | GAME-00 | Complete.  P1 dodge protection. Align the visible window and protection, give success feedback once, preserve rest and later beats. Demonstrate boundary tests on original art. |
| GAME-01b | GAME-01a | Complete.  P1 contact. Share one simulation-time sample for weapon, projectile and limb contact. Preserve prior rigs and test low frame rates, misses and delayed or skipped renders. Publish the timing contract for A. |
| GAME-02 | GAME-00 | Complete.  P2 move ordering. Verify nearest locked prerequisite, stable ties, respec, milestone hiding and scroll position. |
| GAME-03a | GAME-01a | Complete.  P3 Flurry. Ship the learned move using the shared attack-cost calculation. Test activation at zero stamina, expiry and discounts. Keep damage and dodge unchanged. |
| GAME-03b | GAME-03a | Complete.  P3 stamina readability. Compare a threshold and readiness indicator on phone, including exhausted, discounted and free swings. Leave costs unchanged pending evidence. |
| GAME-04a | GAME-00 | Complete.  P4a save schema. Add grave IDs, gear reservations and backup validation with old-save and round-trip fixtures. Leave death behaviour inactive. |
| GAME-04b | GAME-04a | Complete.  P4b recovery transaction. Implement and test automatic crossing pickup, simultaneous graves, duplicate suppression and reload in fixtures before allowing loss in live play. |
| GAME-04c | GAME-04b | Complete.  Activate grave creation, backup and recovery together. Verify the 500 m retry, stacked deaths and boss pending state in a real campaign save. A rollback must restore reserved gear. |
| GAME-04d | GAME-04c | Complete.  Fixture-only marker prototype. Compare nearest-grave distance and stacked counts without obscuring combat. Keep the proposal out of normal play until selected. |
| GAME-05a | GAME-00 | Complete.  P5 area selection. Map biome IDs to existing local enemies and safe fallback pools. Verify all transitions, onboarding and chapter gates. Preserve encounter frequency. |
| GAME-05b | GAME-05a, GAME-01b | Complete. See [the trial](#game-05b-large-area-foes-proposed-trial). P5 large encounters. Compare the two proposed cadences, verify every eligible area and preserve boss priority. Record the selected trial separately from existing chapter pacing. |
| GAME-06a | GAME-00 | Complete.  P6 equipment audit. Measure the same fights with different gear and stats. Identify redundant sets, capped bonuses and scaling that cancels upgrades. No perk changes. |
| GAME-06b | GAME-06a, GAME-03a | Complete.  P6 trial perks. Compare one early offence and one defence option, with truthful tooltips and bounded stacking. Keep experimental values fixture-only pending gameplay evidence. |
| GAME-07a | GAME-01b, GAME-03b, GAME-04c, GAME-05b, GAME-06a | **Retired (owner, 2026-12-22).** Replaced by the [REG queue](../tickets.md#region-rework-queue). P7 opening balance. Compare fresh, unequipped and upgraded runs against P0. Tune only the approach to 1 km and verify no forced loss. |
| GAME-07b | GAME-07a | **Retired (owner, 2026-12-22).** Replaced by the [REG queue](../tickets.md#region-rework-queue). P7 boss trial. Measure the Dragon and Wraith Knight with deliberate dodges versus mashing. Isolate telegraph and damage changes, retain fair grounded clears and record any proposed values separately. |
| GAME-08 | GAME-02, GAME-04d, GAME-06b, GAME-07b | **Retired (owner, 2026-12-22).** Replaced by the [REG queue](../tickets.md#region-rework-queue). Replay the full P0 matrix, old saves and R1–R5 progression. Document results, remaining open decisions and regressions. No dependency on the art queue finishing. |

**Final joint check** · **GAME-09 retired (owner, 2026-12-22).** REG-22 covers its balance checks and ART-31 takes over the check that decorative layers never affect damage. Notes elsewhere that defer tuning to GAME-07a now belong to REG-00. Resume the original R6 sequence independently of the later R11 release audit.

## Playtest response

The playthrough reached about 2,200 m. It provides evidence about the opening, including the Dragon and Wraith Knight. The accelerated chapter fixtures verify progression and contact only. Measure later difficulty separately.

| Ticket | Work and acceptance |
|---|---|
| P0 · Baseline | Extend `tests/bot.mjs` with deterministic runs from fresh saves comparing basic attacks alone, deliberate dodging, spending points, equipping drops and using both. Record first death, boss duration, hits taken, avoided beats, stamina stalls, gear changes and area mix. Keep a separate uninterrupted test without injected kills, XP, HP or distance. Preserve the existing fast route tests. |
| P1 · Dodge correctness | In `combat.js` movement lasts 0.40 s and protection lasts 0.30 s. Give the visible evasive motion and protection one clock. In `enemy-combat.js` resolve each beat when its actual swept weapon, limb or projectile reaches the hero, including large frame steps. Replace the dependency on a previously rendered tip for hit authority. A spatial miss does no damage. Give one flash or reduced-effects outline and one refund on a successful dodge. Keep the remaining beats dangerous. Test just before, during and after the dodge, the final 100 ms, heavy and ordinary attacks, projectiles, slowed time, pause and 30/60/120 Hz. Verify with a frame-by-frame recording and hit log. |
| P2 · Move discovery | In `stats-ui.js` retain available specials first and available stats next. Combine visible locked specials and stats, sort by minimum additional prerequisite points, count shared prerequisites once, then break ties by stable stat order. Keep future milestones hidden. Show the missing requirement and cost. Recheck after spending, respec, load and chapter victory. Preserve scroll position and tap targets. |
| P3 · Flurry and stamina | Add the early learned Flurry special with zero attack stamina cost for a timed window. No damage, swing-speed, dodge-cost or invulnerability change. Increase duration and cooldown with level. Use the same cost calculation for the bar, disabled state, combo and actual spend. Test zero stamina, the last free swing, expiry, death, pause, respec and overlapping weapon discounts. Prototype a visible next-swing threshold and separate dodge readiness cue before changing the economy. |
| P4a · Persistent graves | Replace the 50 m setback in `campaign.js` with about 500 m, clamped at zero. In `save.js` atomically save distance, the equipped gear snapshot, a unique grave ID and a usable backup loadout. Start old saves with no graves. Keep cosmetic body and earned stats. Proposed fallback is the last valid unequipped loadout, then starter gear. Reserve the dropped gear so it cannot be re-equipped, purchased or rerolled while missing. Preserve ownership, prior graves, marks, pending rewards and pending boss identity. Never delete an unrecovered grave. No repairs, durability, gold cost or extra return enemies. |
| P4b · Recovery | Recover automatically on reaching or crossing the marker, including travel overshoot and a grave at a boss crossing. Resolve recovery before locking the lane. Return each item once, retain the backup and offer deliberate re-equip. Prototype an edge marker with distance and stacked count. Test two deaths before recovery, coincident graves, starter-only death, page close during pickup, reload at the crossing, repeated boss attempts, no duplicate rewards, Practice isolation and saved gear unavailable during flight. Ship P4a behind an inactive path until recovery works. |
| P5 · Area identity | Use the active world biome ID in the encounter pool. Give each area a recognisable family and a frequent large signature enemy. Preserve onboarding, boss priority, Blood Moon, safe lane spacing and chapter gates. Trial one guaranteed signature appearance in the first eligible stretch, then compare one per 100 m versus 150 m. Do not place chapter monsters in the opening. Log actual encounters per area and verify every transition and short area. |
| P6 · Gear and stats | Compare the same encounter with starter gear, one persistent set and two area-appropriate loadouts at fixed stat spend. Audit `gearStats`, perk text, guard limits, adaptive enemy scaling and actual damage taken. Trial distinct perks for early sets where a swap currently changes only numbers. Show the trade-off before equipping. Verify that defence saves a hit, offence shortens a fight and switching can beat wearing one set through 2.2 km. Preserve grounded alternatives and avoid requiring rare drops. |
| P7 · Difficulty | After P1, P3, P4b, P5 and P6, repeat P0 across multiple seeds and human runs. Aim for an unequipped, unupgraded player to struggle around 800–1,000 m and hit a wall near 1 km. Include a separate unequipped run with points spent. Test Dragon at 1 km and Wraith Knight at 1.5 km first. Trial one clearly signalled dodge check per boss before increasing HP. Compare deliberate play against mashing at matched gear. Check later Worlds with natural finishes, then repeat after art changes. No unavoidable hit, artificial death or forced flight. |

**Proposed area studies for P5** · Use existing local silhouettes where possible. Pair the meadow with charging tusks, autumn with branching antlers, blossom with sweeping petals, swamp with a lunging jaw, desert with a burrowing crest, crystal with refracting shell plates, tundra with a frost mane, volcano with a vented carapace, stormcoast with storm wings, sunken with a lantern lure, hellscape with a horned furnace and starfall with an orbiting stone ring. For each, map small, large and boss roles to actual available IDs before authoring missing rigs. Make the large enemy teach a slower version of the area boss's tell. Test recognition with backgrounds hidden and sound muted.

**Open for playtesting** · Stamina layout and costs, Flurry numbers, signature frequency, exact area lineups, perk balance, boss strength, backup selection and marker presentation. Keep normal pressure on the return walk unless later feedback calls for a change. The 500 m setback, persistent stacked graves and early difficulty target are decided.

### GAME-05b large area foes (proposed trial)

Each area has one large signature foe. It takes one ordinary wave per 100 m stretch from 100 m, always alone. The first arrives in the Meadows right after the opening trio. This is separate from chapter pacing: from 12 km the existing greater foes own the one-per-100 m slot and signature foes stop.

| Area | Signature | Area | Signature |
|---|---|---|---|
| Emerald Meadows | Iron Boar | Mire Hollow | Mire King |
| Blossom Vale | Siege Tortoise | The Sunken Crown | Reef Tyrant |
| Ember Woods | Amber Stag | Twilight Grotto | Prism Scorpion |
| Amber Reach | Dune Serpent | Starfall Expanse | Thunder Revenant |
| Stormbreak Coast | Storm Roc | Cinder Wastes | Cinder Basilisk |
| Frostpeak | Frost Harrow | The Hollow Sun | Eclipse Devourer |

They are existing boss rigs from 2.5 km onwards at 1.75 times the hero's height, with double an ordinary foe's HP and XP. They have no boss bar, plate, phases, Bestiary entry or boss drop. The trade-off is that players see these silhouettes before the boss version, whose own distance gate is unchanged. No chapter rig, greater foe or any of the first four bosses is used.

Cadence comparison over the real spawner, 0 to 12 km, seed 17 (`signatures` scenario):

| Cadence | First at | Appearances | Share of waves | Longest gap | Area visits with none | First loop skips |
|---|---|---|---|---|---|---|
| 100 m | 100.5 m | 119 | 8.4% | 120.5 m | 0 of 100 | none |
| 150 m | 101.5 m | 80 | 5.5% | 170.5 m | 20 of 100 | Ember Woods, The Sunken Crown |

**Trial choice (Proposed): 100 m.** An area is 120 m long, so 150 m cannot reach every visit. In fresh runs (seeds 17, 23 and 41) the first death without points or gear averaged 315 m before, 292 m at 100 m and 286 m at 150 m. All runs with stat points still reached the 2,200 m limit under all three. Hits taken fell with either cadence because one large foe replaces a pack. GAME-07a owns the difficulty tuning.

### GAME-00 baseline

Chromium at 390×844, seed 17, 30 Hz on the unchanged R5 game. Run `node tests/bot.mjs runBasic runDodge runStats runGear runBoth` separately from the accelerated route tests. Start fresh and tap five times per second in range. The dodge policy reacts to scheduled attacks within 120 ms. Spend earned points alternating Strength and Vitality, or equip the first available drop per slot and later higher rarities, only in the specified profiles. No special moves or injected kills, HP, XP or travel. Stop at death or 2,200 m. The JSON reports the full area mix and boss timing.

| Profile | First death or limit | Hits | Avoided contacts | Low stamina taps | Points spent | Gear swaps | Cleared bosses in seconds |
|---|---|---|---|---|---|---|---|
| runBasic | 351 m | 38 | 0 | 237 | 0 | 0 | None |
| runDodge | 430 m | 35 | 12 | 342 | 0 | 0 | None |
| runStats | 1897 m | 158 | 59 | 457 | 27 | 0 | ogre brute 9.9, dusk wyrm 11.4, wraith knight 16.27 |
| runGear | 431 m | 52 | 29 | 401 | 0 | 3 | None |
| runBoth | 1633 m | 102 | 34 | 653 | 29 | 10 | ogre brute 6.98, dusk wyrm 20.57, wraith knight 16.32 |

The fully painted runBasic result matched the paint-skipping run exactly. Keep every frame's pose sampling and visual random draws, as sampling travel at 5 Hz changed the seed stream. These are observations for one input policy and seed. Different play styles or equipment choices can diverge. Re-run multiple seeds after correcting dodge and contact before changing early difficulty.

### REG-00 today's difficulty every 500 m

Measured 2026-12-22 on the unchanged game with `REGION_END=25000 node tests/bot.mjs regions`, 12 fixed seeds per hero. The hero starts fresh, taps five times a second in range, uses no specials, spends points and wears the rarest gear. Values are medians or means for the hero that dodges half of all attacks. Enemy columns are per type multiplier of 1, for ordinary foes only, and include adaptive scaling from 1.5 km. Kills, XP and deaths cover the 500 m after the mark, replays included. Deaths are totals over 12 runs for never, half and always dodging.

| From (m) | Level | Damage | Max HP | Kills per km | XP | Seconds to kill | Enemy health | Enemy damage | Enemy XP | Deaths |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 0 | 1 | 5 | 40 | 66.2 | 573 | 1.17 | 22.6 | 2.84 | 15 | 0 / 0 / 0 |
| 500 | 8 | 26 | 147 | 76 | 1,940 | 1.51 | 64 | 6.3 | 28.4 | 1 / 0 / 0 |
| 1,000 | 15 | 61 | 311 | 74.7 | 4,390 | 1.99 | 169 | 11.4 | 60.6 | 7 / 2 / 0 |
| 1,500 | 23 | 135 | 646 | 128 | 7,490 | 1.6 | 288 | 14.8 | 79.9 | 8 / 0 / 0 |
| 2,000 | 33 | 312 | 1,310 | 132 | 11,600 | 1.62 | 505 | 20.9 | 125 | 23 / 0 / 1 |
| 2,500 | 42 | 471 | 2,060 | 157 | 18,300 | 1.9 | 751 | 27 | 165 | 16 / 2 / 0 |
| 3,000 | 53 | 540 | 2,210 | 146 | 20,400 | 2.24 | 1,080 | 34.2 | 215 | 17 / 1 / 0 |
| 3,500 | 64.5 | 572 | 2,180 | 175 | 29,900 | 2.59 | 1,450 | 42.5 | 271 | 6 / 1 / 0 |
| 4,000 | 74 | 597 | 2,520 | 182 | 42,600 | 2.7 | 1,970 | 52.6 | 329 | 4 / 1 / 0 |
| 4,500 | 86.5 | 782 | 2,890 | 180 | 47,400 | 2.25 | 2,750 | 64.9 | 406 | 2 / 0 / 0 |
| 5,000 | 96.5 | 858 | 3,680 | 172 | 56,500 | 2.37 | 3,530 | 77.2 | 475 | 3 / 1 / 0 |
| 5,500 | 115 | 1,740 | 4,200 | 200 | 72,100 | 2.24 | 4,450 | 92.6 | 562 | 1 / 0 / 0 |
| 6,000 | 132 | 2,230 | 4,390 | 183 | 71,500 | 2.13 | 5,200 | 103 | 601 | 1 / 0 / 0 |
| 6,500 | 146 | 2,420 | 4,820 | 182 | 88,600 | 2.25 | 6,100 | 120 | 718 | 1 / 0 / 0 |
| 7,000 | 158 | 2,570 | 5,660 | 195 | 129,000 | 2.61 | 11,200 | 174 | 968 | 0 / 1 / 0 |
| 7,500 | 176 | 3,010 | 6,830 | 172 | 123,000 | 2.42 | 14,900 | 204 | 1,090 | 0 / 0 / 0 |
| 8,000 | 190 | 3,540 | 8,040 | 171 | 142,000 | 2.08 | 17,500 | 227 | 1,180 | 0 / 0 / 0 |
| 8,500 | 206 | 4,320 | 8,600 | 216 | 178,000 | 1.78 | 24,400 | 270 | 1,340 | 0 / 0 / 0 |
| 9,000 | 223 | 6,360 | 9,300 | 165 | 164,000 | 1.72 | 30,700 | 309 | 1,500 | 0 / 0 / 0 |
| 9,500 | 238 | 7,030 | 13,900 | 174 | 203,000 | 1.48 | 34,200 | 340 | 1,610 | 0 / 0 / 0 |
| 10,000 | 254 | 9,980 | 18,000 | 203 | 228,000 | 1.53 | 40,300 | 371 | 1,670 | 0 / 0 / 0 |
| 10,500 | 272 | 11,200 | 21,600 | 186 | 230,000 | 1.59 | 48,200 | 424 | 1,870 | 0 / 0 / 0 |
| 11,000 | 290 | 12,100 | 25,800 | 174 | 254,000 | 1.62 | 46,700 | 450 | 2,050 | 0 / 0 / 0 |
| 11,500 | 307 | 13,800 | 29,200 | 202 | 287,000 | 1.69 | 56,800 | 503 | 2,220 | 0 / 0 / 0 |
| 12,000 | 325 | 14,300 | 30,500 | 55.7 | 134,000 | 1.23 | 60,100 | 512 | 2,110 | 0 / 0 / 0 |
| 12,500 | 334 | 14,700 | 32,300 | 60.8 | 153,000 | 1.27 | 62,900 | 555 | 2,230 | 0 / 0 / 0 |
| 13,000 | 342 | 15,000 | 32,900 | 71.3 | 162,000 | 1.29 | 78,100 | 625 | 2,560 | 0 / 0 / 0 |
| 13,500 | 350 | 15,200 | 33,400 | 51.7 | 171,000 | 1.55 | 95,900 | 779 | 3,120 | 0 / 0 / 0 |
| 14,000 | 361 | 15,500 | 34,100 | 65.3 | 221,000 | 2.03 | 99,100 | 866 | 3,640 | 0 / 0 / 0 |
| 14,500 | 375 | 16,000 | 35,000 | 44.5 | 170,000 | 1.83 | 113,000 | 949 | 3,890 | 0 / 0 / 0 |
| 15,000 | 386 | 16,300 | 35,800 | 39.8 | 168,000 | 1.59 | 103,000 | 890 | 3,330 | 0 / 0 / 0 |
| 15,500 | 398 | 16,700 | 36,500 | 58.2 | 254,000 | 2.19 | 117,000 | 1,060 | 4,360 | 0 / 0 / 0 |
| 16,000 | 411 | 17,100 | 37,400 | 38 | 246,000 | 1.95 | 135,000 | 1,150 | 4,370 | 0 / 0 / 0 |
| 16,500 | 419 | 17,300 | 38,000 | 38.2 | 236,000 | 2.22 | 136,000 | 1,210 | 4,870 | 0 / 0 / 0 |
| 17,000 | 426 | 17,500 | 38,500 | 41.2 | 218,000 | 2.73 | 143,000 | 1,300 | 5,280 | 0 / 0 / 0 |
| 17,500 | 432 | 17,700 | 38,900 | 44.5 | 221,000 | 1.98 | 138,000 | 1,270 | 4,710 | 0 / 0 / 0 |
| 18,000 | 438 | 17,900 | 39,300 | 37.3 | 257,000 | 2.39 | 154,000 | 1,430 | 5,320 | 0 / 0 / 0 |
| 18,500 | 450 | 18,300 | 40,100 | 72.2 | 406,000 | 3.01 | 176,000 | 1,590 | 6,200 | 0 / 0 / 0 |
| 19,000 | 464 | 18,700 | 41,100 | 41.5 | 285,000 | 2.34 | 179,000 | 1,610 | 6,140 | 0 / 0 / 0 |
| 19,500 | 480 | 19,200 | 42,200 | 37.8 | 311,000 | 2.65 | 189,000 | 1,720 | 6,430 | 0 / 0 / 0 |
| 20,000 | 492 | 19,500 | 43,000 | 64.3 | 482,000 | 4.45 | 290,000 | 2,220 | 7,920 | 1 / 0 / 0 |
| 20,500 | 502 | 19,800 | 43,600 | 41 | 397,000 | 4.79 | 354,000 | 2,560 | 9,670 | 1 / 0 / 0 |
| 21,000 | 519 | 20,400 | 44,800 | 31.8 | 439,000 | 4.22 | 322,000 | 2,430 | 8,350 | 0 / 0 / 0 |
| 21,500 | 534 | 20,800 | 45,800 | 62.3 | 587,000 | 5.18 | 363,000 | 2,690 | 9,260 | 1 / 0 / 0 |
| 22,000 | 553 | 21,400 | 47,100 | 28.7 | 378,000 | 4.33 | 357,000 | 2,660 | 8,940 | 0 / 0 / 0 |
| 22,500 | 570 | 21,900 | 48,200 | 39.8 | 523,000 | 6.31 | 427,000 | 3,040 | 10,600 | 0 / 0 / 0 |
| 23,000 | 583 | 22,300 | 49,100 | 70.7 | 706,000 | 5.77 | 422,000 | 3,080 | 10,300 | 0 / 0 / 0 |
| 23,500 | 602 | 22,900 | 50,400 | 36.3 | 495,000 | 5.27 | 466,000 | 3,330 | 11,100 | 1 / 0 / 0 |
| 24,000 | 618 | 23,400 | 51,500 | 48.7 | 653,000 | 7.51 | 459,000 | 3,290 | 11,100 | 0 / 0 / 0 |
| 24,500 | 634 | 23,900 | 52,600 | 61.5 | 743,000 | 5.97 | 506,000 | 3,580 | 11,900 | 0 / 0 / 0 |

- **Spending points beats every wall today.** Half-dodging heroes die about once in 25 km.
- **The curve flattens after about level 300.** The hero's best stats are full while enemy health keeps rising, so fights go from 1.5 to 7 seconds by 24 km.
- **With no points or gear** the first death falls between 327 and 555 m, mostly to packs. The game then spends the points itself.
- One never-dodging run stopped for about three simulated hours at 24,450 m against an elite Sun Knight with Vampiric, Shielded and Warded. It heals as fast as it is hurt and cannot kill the hero either (BUG-03).

### GAME-06a equipment audit

Measured with `node tests/bot.mjs gearAudit` on unchanged rules. Each row is the mean of the same 12 seeded fights. The hero mashes five taps a second and never dodges. "Lost" is damage taken as a share of max HP, so 1.00 is one death. Loadouts use the best-scoring non-boss pieces that can drop by that distance. Points are split between Strength and Vitality unless named.

| Hero | 550 m, level 9: elite / Ogre Brute | 1,100 m, level 18: elite / Dusk Wyrm | 2,000 m, level 28: elite / Wraith Knight | Wraith Knight with adaptive scaling |
|---|---|---|---|---|
| Points, no gear | 5.3 s, 0.18 / 8.1 s, 0.23 | 5.6 s, 0.17 / 12.2 s, 0.65 | 9.6 s, 0.53 / 16.7 s, 0.85 | 20.9 s, 1.22 |
| + offence gear | 4.0 s, 0.13 / 6.6 s, 0.17 | 1.7 s, 0.03 / 6.9 s, 0.34 | 6.2 s, 0.34 / 7.7 s, 0.29 | 14.7 s, 0.70 |
| + defence gear | 5.4 s, 0.14 / 8.3 s, 0.16 | 6.0 s, 0.14 / 12.3 s, 0.73 | 8.7 s, 0.41 / 16.7 s, 0.85 | 18.3 s, 1.05 |
| + the 550 m set | — | 3.5 s, 0.08 / 17.1 s, 1.06 | 5.5 s, 0.24 / 22.6 s, 1.16 | 24.5 s, 1.28 |
| All points in Strength | 1.1 s, 0.01 / 2.3 s, 0.05 | 0.7 s, 0.00 / 3.3 s, 0.07 | 6.7 s, 1.42 / 6.6 s, 0.29 | 15.8 s, 0.73 |
| All points in Vitality | 27.7 s, 0.58 / 32.2 s, 0.53 | 86.2 s, 1.11 / 113 s, 8.47 | over 118 s, 7.00 / over 115 s, 6.88 | over 115 s, 6.88 |

**Upgrades that cancel or do nothing**
1. **Attack interval has no effect.** A swing lasts `min(0.28, interval × 0.8)` seconds and every weapon and armour interval (0.88 to 1.25) is far above that cap, so all give 0.28 s. The same fight with the interval forced to 0.88 and to 1.25 gives identical results. "12% shorter interval" and "25% longer interval" are both untrue, and so is the CHILL biome's slower swing. Jade Sabre is therefore a plain −8% damage (18.0 s against 16.7 s) and Storm Maul a free +20% (12.0 s). Jade Ranger's set has only its penalty, Dawn Guard's only its benefit.
2. **Defence does nothing against the horror bosses.** Every attack of the Dusk Wyrm (1,000 m), Wraith Knight (1,500 m), Hollow Gaze and Veiled Seraph is a heavy, which takes a share of max HP and ignores guard. Vitality, HP, guard and −% damage taken pieces cannot save a single hit there. All the HP lost in those fights was heavy. Against elites with ordinary blows defence gear saves 18 to 23% of the HP lost.
3. **Adaptive scaling hands back most of an offence upgrade past 1,500 m.** Enemy HP rises with remembered damage to the power 0.7, so once scaling applies, doubling damage shortens a fight by only about 19%. Offence gear halved the raw Wraith Knight fight (16.7 to 7.7 s) but saved 30% after scaling. It also adds ordinary enemy damage. In the seed-17 campaign runs before GAME-05a, runBoth (geared and nine levels higher) met Hollow Gaze with 1.96 times the HP, runStats with 1.28 times.
4. **Finishers rarely happen when mashing.** Once stamina runs out the next swing comes after the 0.7 s chain window, so the string restarts. Only about 9% of landed blows are finishers against 33% when the hero waits for three swings of stamina. Finisher stats, finisher armour (Fault Knight, Thousand Blades) and Rhythm give a masher almost nothing.
5. **HP regeneration works only while walking.** It never ticks in range of a foe, so regen gear is worth nothing inside a boss fight. The chip does not say so.

**Gear is weaker than points.** The offence loadouts raise the damage stat by 9 to 14%. One Strength point adds 18% at level 9 and 12% at level 28. Most of the offence loadout's gain comes from the Storm Maul class (+20% and no real penalty).

**Reach decides more than stats.** Lance and axe openers often stop short of the Wraith Knight. Thorn Lance, the guaranteed first weapon, missed 41% of swings when mashing and Tide Axe 44%, against 8% for the starter sword and 1% for Storm Maul. The higher-stat 550 m set was slower than no gear against both horror bosses for this reason. Holding for a full string mostly removes the gap (15.7 and 15.5 s against 14.4 s).

**Redundant pieces.** Same stats and same rule, so only the picture differs.

| Slot | Pieces | Distinct | Pieces with an exact twin | Largest group |
|---|---|---|---|---|
| Weapon | 73 | 64 | 15 | 3 |
| Helmet | 53 | 25 | 42 | 4 |
| Armour | 85 | 58 | 37 | 6 |
| Shield | 5 | 2 | 4 | 4 |

Half the armour (43 of 85) and every helmet and shield have no rule of their own. The chapter sets each have one. With stats muted, Cloudpeak (elites), Sky Leviathan, Runic Ascendant, Feathercoil, Bannerlord and Leviathan clearly shorten a matching fight. Crown Guard and Trench Warden saved about 2% of max HP per elite.

**Caps**

| Effect | Cap | Maxed stat tree | Best gear | Lost above the cap |
|---|---|---|---|---|
| Critical chance | 75% | 120% | 20% | 65% |
| Special cooldown | 50% | 87% | 13% | 50% |
| Guard | 60% | 44% | 33% | 17% |

Crit and cooldown gear is dead weight on a maxed hero. None of these caps is reachable by 2,200 m, so they are a late-game problem.

**Not measured.** Dodging, archers, healing pieces, special forms, damage above 2,000 m and human play. The adaptive column feeds back a quarter of the hero's lone-foe damage per second, which matches the values remembered at bosses in runStats and runBoth. Pieces that depend on those conditions are listed as `inert` by the scenario and are not faults.

**Proposed for GAME-06b, not confirmed** (measured in [GAME-06b trial perks](#game-06b-trial-perks))
- **Offence · Second Breath.** A landed finisher returns 10 stamina, at most once per string. It rewards playing the full string instead of mashing, and a string's net cost falls from 60 to 50. No damage number changes. It does not stack with another stamina perk and does nothing during Flurry. Adaptive scaling will take part of it back after 1,500 m, so judge it before then as well.
- **Defence · Brace.** Heavy hits that land deal 20% less. A boss heavy falls from 30 to 24% of max HP, so a hero at full HP survives four instead of three. Deepwatch's existing 15% just misses that step (25.5%, still dead on the fourth). It does not stack with Deepwatch, and dodging stays the better answer.
- Put both on ordinary armour or helmets that have no rule and can drop before 1,000 m, starting with exact twins.

**Other recommendations, proposed**
- Make attack interval real or remove it from the tooltips. This decides whether Jade Sabre and Storm Maul are trade-offs.
- Check lance and axe openers against the Dusk Wyrm and Wraith Knight before tuning weapon damage in REG-00.
- Label regen as "while walking", and tell the player that heavies ignore guard.
- Consider a lower adaptive exponent, or leaving gear damage out of the remembered value, so a new weapon is felt past 1,500 m.

### GAME-06b trial perks

Measured with `node tests/bot.mjs perkTrial`, using the audit's fights, levels and 12 seeds. Each perk is compared with the same armour piece without it (Ash Drake for Second Breath, Briar Queen for Brace, exact twins from 40 m and 80 m). "String" waits for a full string of stamina and never dodges. "String + dodge" also dodges every second enemy beat. Cells show seconds to win and HP lost as a share of max HP.

| Boss | Play | No perk | Second Breath | Brace |
|---|---|---|---|---|
| Ogre Brute, 550 m | mash | 8.0 s, 0.22 | 7.5 s, 0.18 | same as no perk |
| | string | 7.5 s, 0.16 | 6.5 s, 0.15 | same as no perk |
| | string + dodge | 8.0 s, 0.21 | 6.4 s, 0.15 | same as no perk |
| Dusk Wyrm, 1,100 m | mash | 12.2 s, 0.67 | 11.9 s, 0.67 | 12.2 s, 0.53 |
| | string | 11.0 s, 0.51 | 9.8 s, 0.32 | 11.0 s, 0.41 |
| | string + dodge | 10.4 s, 0.11 | 9.1 s, 0.11 | 10.4 s, 0.09 |
| Wraith Knight, 2,000 m | mash | 16.7 s, 0.85 | 15.3 s, 0.74 | 16.7 s, 0.68 |
| | string | 14.4 s, 0.59 | 12.7 s, 0.55 | 14.4 s, 0.47 |
| | string + dodge | 12.6 s, 0.22 | 11.3 s, 0.17 | 12.6 s, 0.18 |

- **Second Breath works from the first metres and rewards the full string.** Bosses fall 11 to 13% sooner when playing strings and 2 to 8% sooner when mashing. Its lower HP loss comes only from shorter fights, so it swings with the timing of single heavies and should not be sold as defence.
- **Brace does nothing before the first heavies at 1,000 m.** At 550 m every row matches no perk. From there it removes 20% of heavy damage and never changes fight length. A masher with adaptive scaling won 10 of 12 Wraith Knight fights on one HP bar instead of none.
- **Dodging stays the better answer.** Dodging half the beats cut the masher's Wraith Knight loss from 0.85 to 0.28. Brace alone cut it to 0.68.
- **Bounds.** Both sit in the armour slot, so they cannot stack with each other, Deepwatch, Feathercoil, Gale Viper, Runic Ascendant or Voidwalker. Second Breath pays once per string, never past the full bar and never during Flurry. A string costs 50, or 42 with the cheapest opener, so it is never free. At every Vitality level from 0 to 20 Brace lets a full-HP hero survive four full boss heavies instead of three. Deepwatch still survives three.
- **Other values, Wraith Knight, string play.** A refund of 5, 10, 15 or 20 stamina gives 14.5, 12.7, 11.8 or 11.2 s. A cut of 10, 15, 20, 25 or 30% loses 0.53, 0.50, 0.47, 0.44 or 0.41 HP.

**Not measured.** Human play, archers, weapons other than the starter sword and what adaptive scaling takes back from Second Breath. The audit's remembered damage comes from one ordinary foe that dies before the refund matters, so its adapted saving (17.7 to 15.6 s) is too high.

**Proposed, not confirmed**
- Second Breath at 10 stamina. Going from 5 to 10 is the clearest step, and more adds less each time.
- Brace at 20%, the smallest tested cut that adds a survived heavy. Put it on a piece that drops close to 1,000 m, since it is dead weight earlier.
- Tooltips: "Second Breath · a finisher that hits restores 10 stamina · not during Flurry" and "Brace · −20% heavy-hit damage · dodging still avoids it all".

Neither perk is in normal play. The game has only the two hooks, `finStamina` and `heavyTaken` on an `ARMOUR_COMBAT` row, and no shipped row sets them. To try one by hand, run `ARMOUR_COMBAT.ash_drake={finStamina:10,note:"Second Breath"}` in the browser console and wear Ash Drake.

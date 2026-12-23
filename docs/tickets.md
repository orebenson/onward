# Tickets

One row is one ticket and one PR. `node tools/tickets.mjs` reads these tables, checks them and prints progress, the next ticket and any interrupted work. Run it with `--write` after changing a row, which refreshes [STATUS](STATUS.md).

## Rows

- **ID** is stable and never reused. Take the next free number in a queue. The endgame queue keeps its original short IDs, such as W6. Use `BUG-` for bugs and a new short prefix for a new feature.
- **State** is `Open`, `Paused` (owner stopped it), `Owner` (cannot start without the owner's answer, which the row names), `Complete` or `Retired`. A ticket is Complete only when that is what main says.
- **Requires** lists ticket IDs only, or `None`.
- **Outcome** says what changes for the player or developer and how to prove it.

## Priority

| Pri | Features the owner wants | Bugs |
|---|---|---|
| P0 | "Do this next" | Crash, lost save or blocked progress |
| P1 | Really wants it soon | Players hit it often, or it undermines a core system |
| P2 | Wants it, no rush | Noticeable, with a way around it |
| P3 | Nice to have | Cosmetic or rare |
| P4 | Wanted, but after everything else | Not used |

The owner sets feature priorities. The agent proposes bug priorities and says so. The script then orders ready tickets by:

1. Priority. A ticket that blocks a more urgent one inherits its priority.
2. Bugs before other work of the same priority.
3. The number of unfinished tickets it unblocks at that priority or higher.
4. Row order.

To reorder work, change **Pri** or **Requires**, never the script's output.

## How to take one ticket

1. One row is one PR. Name its single observable outcome before you start. Leave downstream tickets alone.
2. Keep incomplete content unreachable in ordinary play. Use a deterministic local fixture or existing Studio preview to demonstrate a single change. Never ship test selection UI. Share fixtures and exact setup in the PR. No new build step. Follow [AGENTS.md](../AGENTS.md) and [engineering notes](engineering.md).
3. Own only the named behaviour, assets, generated outputs and corresponding status here. Record evidence against that ID when it lands. Preserve Decided vs Proposed. Coordinate shared registries, assemble tools and generated manifests serially. Merge main and regenerate after any intervening rig merge. Other agents can review or prepare independent content against merged contracts.
4. For a PR that changes play or visuals, serve the root via HTTP, check console and inspect 390×844 captures. Verify normal and reduced effects, old and fresh campaign, pause/resume and unchanged Practice saves. For combat include input timing, damage and before/after captures on foot and airborne. For data include deterministic positive, negative and reload cases. Show rollback by withholding the registration without erasing ownership. Do not mark done on a mock alone.
5. Character work requires active donors or creature rigs, source parts, pivots, layers, motions, assembly and validation from rig/, Studio and game review. Use world/ sources, assembly and World Studio for scenery. Extend shared combat/effects and weapon moves, rebuild Moves preview when extracted code changes. No flattened actors, hand-edited manifests or separate preview renderer.
6. Merge the first ready PR when two touch the same file, then merge main into the other and rerun its checks. Keep each save change readable by older saves and each visual migration reversible.

## Inbox

Raw owner ideas that have not been through [idea intake](new-ideas.md) yet. Newest last. Remove an entry when its tickets exist or the owner drops it.

- None.

## Workflow queue

How agents build the game. Scope agreed with the owner on 2026-12-22.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| FLOW-01 | P0 | Complete | None | Opus | See [cost, fixes and options](plans/enemy-art.md#what-the-pilots-cost-flow-01). Make creature art tickets use fewer tokens and come out right first time. Study how ART-03 to 06 were made, from their PRs, commits and available session records: tokens and time per step, what was redrawn and why, what was read or rerun needlessly. Make the small, safe fixes to guides, tools and checks in the same PR, and give the owner a ranked list of bigger ones with expected savings to choose from. No creature is drawn or changed in this ticket, and trials use a disposable copy. The [art standard](../rig/AGENTS.md#art-detail-standard-owner-mandatory) and design gate stay as strict. Proof: a step-by-step cost table that marks measured and estimated figures, a before and after for each fix, and rig validation passing with unchanged output. |
| FLOW-02 | P1 | Complete | None | Sonnet | When a `regions` bot run fails because the page crashed, print the page's own error, not just "Timeout 90000ms exceeded" (REG-16b friction; owner, 2026-12-23). Proof: a deliberately broken script shows its error in the run's output. |
| FLOW-03 | P1 | Complete | None | Sonnet | Gate sweeps cope with stuck heroes (REG-16b friction; owner, 2026-12-23). `REGION_LOAD` skips heroes stuck before the target, and `tools/heroes.mjs` tops up until the asked number arrive. Proof: a sweep past a gate that stops one hero needs no hand filtering and still runs the asked number of different heroes. |

## Region rework queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** For the [region rework plan](plans/region-rework.md#region-rework-plan). Every PR also passes the [common PR checks](#how-to-take-one-ticket), updates any bot scenario it changes and loads an old save.

**First playable step** · REG-00, 01, 02, 03, 04, 08, 09. No new art needed.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| REG-00 | P1 | Complete | None | Opus | See the [proposed table and trial](plans/region-rework.md#starting-stats). Balance table and harness. Add a `regions` scenario that logs hero level, damage, HP, kills per km, XP and time to kill every 500 m on today's game. Propose all nine rows, the opening types and XP for the owner to approve. No tuning in play. Proof: report from 12 seeds, plus a table that passes the gentle test on paper. |
| REG-01 | P1 | Complete | REG-00 | Opus | See [what it measured](plans/region-rework.md#first-4-km-in-the-game). Fixed stats and XP for the first 4 km. `makeEnemy` reads the region row times the type's multipliers. No level, ease, depth, tier or adaptive factor there. Add the shift for old content. Match Practice and the Rig Studio preview, which copies the old formula. Proof: the same type has equal stats at both ends of a region and with a weak or maxed hero. No cliff at 4 km. |
| REG-02 | P1 | Complete | REG-00 | Opus | See the [repetition note](plans/region-rework.md#region-rework-plan). Areas with their own length, at 1 km for regions 1–2. Replace the four copies of the area formula (enemies, music, effects, world) with one lookup. Stretch the darkness curve, now 63% dark by 2 km. Ember Woods fills 2–4 km until REG-07. Proof: `areas` and `darkness` pass, with screenshots every 250 m through one area and a note on repetition. |
| REG-03 | P1 | Complete | REG-01, REG-02 | Opus | See [who walks where](plans/region-rework.md#who-walks-where-in-regions-12). Enemy pools, mixes and fodder for regions 1–2, with tougher types in later areas. Keep the opening trio and a large signature foe. Remove the 900 m vanguard, which returns with region 5 (REG-12b). Release finished region art by deleting `combat.held` from its rig.json. Proof: a spawn log per area shows only the region's types and fodder. |
| REG-04 | P1 | Complete | REG-03 | Opus | See the [schedule and tries](plans/region-rework.md#boss-schedule-in-regions-12). Boss schedule and gates for regions 1–2, including boss size and the Bestiary distances. Proof: the gate test passes for both gates. Deaths, graves and reloads at each boss work. |
| REG-05 | P2 | Complete | None | Opus | Bandit Marksman and Bandit Bruiser, held out of ordinary play until REG-03 adds them. Two new Bandit enemies to the [art standard](../rig/AGENTS.md#art-detail-standard-owner-mandatory). Proof: rig validation, phone screenshots and contact checks. |
| REG-06 | P2 | Complete | None | Opus | Goblin Sapper and Goblin Outrider, held out of ordinary play until REG-03 adds them. Two new Goblin Warcamp enemies. Same proof. |
| REG-07 | P2 | Complete | REG-02 | Opus | See [Skullpike Camp](plans/region-rework.md#region-rework-plan). New Goblin Warcamp area with scenery and ambient particles, using its region's music. Proof: both boundaries checked in World Studio and the game. |
| REG-08 | P1 | Complete | REG-04 | Opus | See [what is active where](plans/region-rework.md#what-is-active-in-each-region). Move everything keyed on distance or area name to regions: elites and affix count, heavies, boss plate, boss adds, swarms, area modifiers and Blood Moon. Update Bestiary and tooltips. Proof: a table of what is active per region, and each effect tested on both sides of its start. |
| REG-09 | P1 | Complete | REG-04, REG-08 | Opus | Playtest checkpoint, by bots only (owner, 2026-12-22): ten heroes, 24 seeds each, through 4 km. Nine always get past, the pure defence build did not until BUG-19. Proof: results recorded in the [region plan](plans/region-rework.md#bot-matrix-0-to-4-km-reg-09). |
| REG-10a | P2 | Complete | REG-09 | Opus | See [the new areas and enemies](plans/region-rework.md#region-rework-plan). Region 3, Thornwood: art. New enemies and areas from the [region plan](plans/region-rework.md). Same proof as REG-05 and REG-07. Split the row if it is too big for one PR. |
| REG-10b | P2 | Complete | REG-10a, REG-09, REG-19 | Opus | See [what landed](plans/region-rework.md#region-3-thornwood-in-the-game). Region 3, Thornwood: convert stats, areas, pools, bosses, gate and effects. Add its greater enemies, Root Ox and Thorn Elder, to `GREATER_FOES`. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-11a | P2 | Complete | REG-09 | Opus | Region 4, Crypt: art. Four enemies and two areas, all held until REG-11b. New enemies and areas from the [region plan](plans/region-rework.md). Same proof as REG-05 and REG-07. Split the row if it is too big for one PR. |
| REG-11b | P2 | Complete | REG-11a, REG-10b | Opus | See [what landed](plans/region-rework.md#region-4-crypt-in-the-game). Region 4, Crypt: convert stats, areas, pools, bosses, gate and effects. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-12a | P2 | Complete | REG-09 | Opus | Region 5, Frozen North: art. [Three enemies and two areas](plans/region-rework.md#enemies-per-region), held until REG-12b. Same proof as REG-05 and REG-07. Split the row if it is too big for one PR. |
| REG-12b | P2 | Complete | REG-12a, REG-11b, REG-17 | Opus | See [what landed](plans/region-rework.md#region-5-frozen-north-in-the-game). Region 5, Frozen North: convert stats, areas, pools, bosses, gate and effects. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-13a | P2 | Complete | REG-09 | Opus | Region 6, Sunken Coast: art. [One enemy and one area](plans/region-rework.md#enemies-per-region), held until REG-13b. Same proof as REG-05 and REG-07. Split the row if it is too big for one PR. |
| REG-13b | P2 | Complete | REG-13a, REG-12b, REG-17 | Opus | See [what landed](plans/region-rework.md#region-6-sunken-coast-in-the-game). Region 6, Sunken Coast: convert stats, areas, pools, bosses, gate and effects. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-14a | P2 | Complete | REG-09 | Opus | Region 7, Cinder Wastes: art. [Three enemies and one area](plans/region-rework.md#enemies-per-region), held until REG-14b. Same proof as REG-05 and REG-07. Split the row if it is too big for one PR. |
| REG-14b | P2 | Complete | REG-14a, REG-13b, REG-17 | Opus | See [what landed](plans/region-rework.md#region-7-cinder-wastes-in-the-game). Region 7, Cinder Wastes: convert stats, areas, pools, bosses, gate and effects. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-15a | P2 | Complete | REG-09 | Opus | Region 8, Underworld: art. [Five enemies and two areas](plans/region-rework.md#enemies-per-region), held until REG-15b. Same proof as REG-05 and REG-07. Split the row if it is too big for one PR. |
| REG-15b | P2 | Complete | REG-15a, REG-14b, REG-17 | Opus | See [what landed](plans/region-rework.md#region-8-underworld-in-the-game). Region 8, Underworld: convert stats, areas, pools, bosses, gate and effects. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-16a | P2 | Complete | REG-09 | Opus | Region 9, Celestial Court: art. [Two areas](plans/region-rework.md#region-rework-plan), held until REG-16b. No new enemies. Same proof as REG-05 and REG-07. Split the row if it is too big for one PR. |
| REG-16b | P2 | Complete | REG-16a, REG-15b, REG-17 | Opus | See [what landed](plans/region-rework.md#region-9-celestial-court-in-the-game). The gate narrowly misses, see BUG-23. Region 9, Celestial Court: convert stats, areas, pools, bosses, gate and effects. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-17 | P2 | Complete | REG-09 | Opus | See the [rows and test](plans/region-rework.md#world-boss-chapter-from-25-km). Move the World boss chapter to after region 9, so its first boss is at 25.5 km. Cover the 15 shipped chapter bosses, the ordinary boss in each block, fixed stats, greater enemies, foreshadowing, marks, chapter gear and the eight specials unlocked by chapter wins. Proof: `firstBlock` to `fifthBlock` updated and passing with a mid-chapter save, which keeps its wins and gear. |
| REG-18 | P2 | Open | REG-16b, REG-20 | Opus | Ranks: name, tint, one region-wide buff and stat step. A rank starts after the World boss chapter, and those bosses return in every rank with more marks and a better signature chance. R6 to R9 lengthen the chapter later, so first settle how saves keep their rank when that happens. Proof: walk one whole rank and the start of a third. The tint reads at phone size. |
| REG-19 | P2 | Complete | REG-09 | Opus | Save compatibility. Old saves keep distance, level, gear, graves and pending bosses. Proof: fixtures at 0.4, 3, 6, 12, 16 (pending boss) and 24 km load, fight, die and reload. |
| REG-20 | P2 | Complete | REG-16b, REG-17 | Sonnet | Delete the old scaling: level roll, ease, depth curves, route tiers, adaptive scaling, the shift and the T2 tag. Proof: none of the names remain and all scenarios pass. |
| REG-21 | P2 | Complete | REG-09 | Opus | Gear pacing. All ordinary gear can drop by about 2.1 km and there are 27 bosses per 25 km instead of 50. Spread gates and drops over the regions. Proof: every region offers new gear before its gate on most seeds. |
| REG-22 | P2 | Open | REG-18, REG-19, REG-20, REG-21 | Opus | Full audit from a fresh save through 25 km, the World boss chapter and into the first rank, with no injected XP or kills. Proof: deaths, tries per gate, level and time per region recorded in the [region plan](plans/region-rework.md). |
| REG-23 | P2 | Complete | None | Sonnet | Region rules for new enemies (owner, 2026-12-22). Write into the [rig guide](../rig/AGENTS.md) and [region plan](plans/region-rework.md#enemies-per-region) how a new enemy or boss gets its region: theme fit, roster slot, pool or boss schedule, and `held` until the region is converted. Extend an existing check so an enemy with no region, or in the wrong region's pool, fails. Proof: the check passes on main and fails on a deliberately misplaced enemy. |
| REG-24 | P2 | Open | REG-12b | Sonnet | Hands-on playtest of regions 1–5 on a real phone (owner, 2026-12-22). The agent writes a short checklist (feel, readability, difficulty, frame rate, sound) with practice and save links. The owner plays; each finding becomes a row. Proof: the checklist with the owner's answers. |

## Bug queue

Priorities confirmed by the owner on 2026-12-22: soon, once the new enemy stats land, so they are balanced once.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| BUG-07 | P0 | Complete | None | Sonnet | On opening the game, characters are invisible while art loads, then pop in mid-screen. Keep them off screen until loaded, then walk them in from the side (owner's suggestion; high priority). Proof: throttled-network phone screenshots showing the walk-in, no console errors. |
| BUG-06 | P1 | Complete | None | Sonnet | Gate bosses (2 and 4 km) are exempt from Blood Moon (owner). With it, bot wins fell from about 32% to 6% at 2 km and 22% to 4% at 4 km. Proof: a gate fought during a Blood Moon has normal health and damage. |
| BUG-08 | P2 | Complete | BUG-04 | Opus | Tombstone (owner request). A grave shows as an actual tombstone on the road where the gear lies, drawn with the shared rigs, and the edge marker has a small tombstone emoji (🪦 GRAVE 100 m ▶). Proof: phone screenshots of both and the `graveMarker` scenario. |
| BUG-09 | P0 | Complete | None | Opus | 1 km boss, Gale Chimera, too hard (owner, hand play, 2026-12-22: "slaughtered me 3 times in a row and I barely put damage on him"). The owner confirmed the 1 km boss (priority proposed by the agent). REG-04 had raised its power from 1.48 to 1.7; bots won only about a third of first tries, and people do worse, so they model people badly: add human-like reaction delay and missed dodges to the measure. Landed: 450 health and 14 damage, was 1,220 and 45. The human-like bot wins 9 of 12 first tries and 11 by the second, was none, and lost first tries leave the boss 16% of its health, was 81%. Proof: that bot usually beats it first try and visibly damages it when losing. |
| BUG-10 | P0 | Complete | None | Opus | Dodges are very difficult to time (owner, hand play, 2026-12-22; priority proposed by the agent). Owner: "the attack bar fills, then flashes, but I don't know how long the flash will last, the flash should be a smaller amount of time". Shorten the flash so the moment to dodge is obvious, keep the timing forgiving, and agree the feel with the owner. Do before or with BUG-09. Landed: the bar flashes only for the last 0.35 s before each blow, shots flash on arrival, and a dodged blow carries through a quick follow-up. Taps at sampled moments of the flash that were still hit: 1,686 of 2,276 before, 0 of 3,742 after. The owner's hand check is still to come. Proof: `dodgeCue`, `dodgeWindow` and `contactClock` pass. |
| BUG-11 | P1 | Complete | None | Sonnet | When a boss hurts the hero, no damage number shows (owner, hand play; priority proposed by the agent). The number did show, small and on the hero's face under the boss; it is now large and above the head. Proof: a phone screenshot of the number for a normal and a heavy boss blow. |
| BUG-12 | P1 | Complete | None | Opus | New updates must never wipe an existing player's progress (owner; priority proposed by the agent). The `oldSaves` scenario loads saves in the shape of seven earlier releases, fails if progress is lost and is required for save changes. REG-19 covers the region rework's own migration. Proof: the test passes on old saves and fails when a field is dropped. |
| BUG-13 | P1 | Complete | None | Opus | With a flying hero holding a big sword, enemy attacks do not visually reach them (owner, hand play; priority proposed by the agent). Blows passed under the hovering hero and behind the sword, and ten greater foes stopped too far from a giant sword to hit at all. Foes now leap for the blow in front of the hero, ground waves rear up and greater foes step in. Proof: contact checks and phone screenshots of blows touching a flying hero with the largest swords, with the timing contract unchanged. |
| BUG-14 | P1 | Complete | None | Opus | A save that fails to load must not be lost (owner). `load()` treated any error as a new hero and the next autosave overwrote it. It now copies the unreadable save to `onward_v1_broken` first. Proof: the `oldSaves` scenario shows a broken save is kept after a reload and autosave (priority proposed by the agent). |
| BUG-15 | P0 | Complete | None | Opus | Soften the 2 km gate boss, Ogre Brute (owner, 2026-12-22): an ordinary player beats it within about three tries, still the hardest fight so far. Landed: 1,600 health and 80 damage, was 4,000 and 266, XP unchanged. Over 36 seeds the human-like bot wins 10 first tries and 28 by the third, against 28 and 34 at 1 km. Before, 10 of 12 runs never won. Proof: that bot wins most runs by the third try and loses more first tries than at 1 km. |
| BUG-16 | P0 | Complete | None | Opus | Soften the 4 km gate boss, Orc Warchief (owner, 2026-12-22), as BUG-15 did at 2 km: an ordinary player beats it within about three tries, still the hardest fight so far. Landed: 4,400 health and 260 damage, was 7,616 and 389, XP unchanged. Of 66 human-like runs that reach it, 19 win first time, 46 by the third try and all in the end. Before, 5 of 11 never won. It matches the 2 km gate, but the 2.5 km boss is still harder for that bot. Proof: that bot wins most runs by the third try and loses most first tries. |
| BUG-17 | P1 | Complete | None | Opus | "Making it so that when I open the game it doesn't stop the music I have playing from Spotify" (owner, 2026-12-22, on a phone; priority proposed by the agent). The game asked iPhone for the playback session and looped a silent audio element, and both take the sound from other apps. Landed: the ambient session and Web Audio only. The iPhone silent switch now mutes the game. Proof: the `mute` scenario checks the session and that no media element plays; the owner checks on the phone. |
| BUG-18 | P0 | Complete | None | Opus | Soften the 2.5 km boss, Siege Tortoise (owner, 2026-12-22), as BUG-15 and BUG-16 did at the gates: an ordinary player beats it within about three tries, nobody stays stuck, and it is not easier than the 1 km boss. Landed: 1,600 health and 42 damage, was 2,057 and 83, XP unchanged. Of 144 human-like runs, 60 win first time, 115 by the third try and all within 8. Before, 3 of 36 never won. Proof: that bot wins most runs by the third try, always wins in the end and loses more first tries than at 1 km. |
| BUG-19 | P2 | Complete | None | Opus | A hero who puts nearly all early points in Vitality, then Guard and Leech, does worse than any other (found by bots in REG-09; priority proposed by the agent). It deals so little damage that it dies about 26 times before 4 km, against none for an even split, takes 119 minutes instead of 14, and 3 of 24 runs never pass 2.5 or 3 km. Landed: each Vitality point above Strength also counts as 0.45 Strength for damage. Now all 24 pass 4 km, in 21 minutes with 0.5 deaths at the median, and every `half` and `person` run is identical to before. |
| BUG-05 | P0 | Complete | None | Sonnet | A death sets the hero back 250 m instead of 500 m (owner request, high priority). Proof: full bot suite. |
| BUG-04 | P0 | Complete | None | Sonnet | After a death that leaves gear behind, a marker shows how far the grave is (owner request, high priority). It existed only behind a test flag. Proof: the `graveMarker` scenario, a real death and a phone screenshot. |
| BUG-01 | P1 | Complete | REG-04 | Opus | Attack-interval bonuses change attack speed. Today a 0.28 s swing floor hides them all. Landed: the swing floor and tap gap now scale in full. Free-swing boss fight 7.3 s at 0.88, 8.3 s plain and 10.3 s at 1.25. Fights limited by stamina or by five taps a second change by about 2%. Proof: `gearAudit` shows different fight times for the 0.88 and 1.25 intervals, and tooltips are true. |
| BUG-02 | P1 | Complete | REG-04, REG-08 | Opus | Defence, HP and damage-taken gear helps against the Dusk Wyrm, Wraith Knight, Hollow Gaze and Veiled Seraph. Before, every blow there was a heavy that takes a share of max HP and ignores guard. Proof: `gearAudit` shows defence gear losing a smaller share of HP to them. Landed: a light attack of two ordinary blows between their heavy sequences. In `gearAudit`, never dodging, defence gear now cuts HP lost from 0.51 to 0.41, 1.07 to 1.01, 1.21 to 0.98 and 1.35 to 0.96 bars (Knight, Wyrm, Gaze, Seraph). Without gear they took 0.60, 1.13, 1.16 and 1.17 bars before. |
| BUG-03 | P3 | Complete | None | Opus | A fight can never end. An elite with Vampiric, Shielded and Warded can heal as fast as a hero who never dodges hurts it, while that hero heals too. Seen on one of 36 bot runs with points and gear, at 24.4 km (priority proposed by the agent). A Vampiric elite now heals one full health bar at most per fight. Main no longer stuck seed 3, but seed 12 fought one Hollow Strider for 4,424 s at 23,782 m, now 267 s. Proof: the `vampiric` scenario, and `REGION_PROFILES=mash REGION_END=25000 node tests/bot.mjs regions` seed 3 gets past 24,450 m. |
| BUG-20 | P2 | Complete | None | Opus | See [what landed](plans/region-rework.md#gates-at-10-13-16-and-19-km-retuned). Only 13 km passes, the rest is BUG-22. The 10, 13, 16 and 19 km gate bosses are too soft (found in REG-14b; priority proposed by the agent). With the `person` bot fixed to keep spending points it wins 11, 12 and 12 of 12 first tries at 10, 13 and 16 km, and Ember Drake at 19 km loses first try to 11 of 12. Retune them ([numbers](plans/region-rework.md#region-7-cinder-wastes-in-the-game)). Proof: a 12-seed `regions` run where each takes a `person` hero about 2 to 3 tries with none stuck. |
| BUG-21 | P3 | Open | None | Opus | The 22 km gate, Eclipse Devourer, is a wall for heroes who arrive under-levelled (found in REG-15b, where the owner capped the tuning; priority proposed by the agent). `person` passes the gate test, but 4 of 12 heroes who dodge half need 12 to 14 tries and one was still stuck after 12, while the other 8 win first time. Heroes who never dodge were not measured at the final damage ([numbers](plans/region-rework.md#region-8-underworld-in-the-game)). Retune it after BUG-20, which may change the level heroes arrive at. Proof: a 12-seed `regions` run with `person`, `half` and `mash` where `person` still takes a median of 2 to 5 tries and nobody is stuck. |
| BUG-22 | P3 | Open | None | Opus | Finish the 10, 16 and 19 km gates (found in BUG-20, which reached its tuning cap; priority proposed by the agent). `person` wins at 16 and 19 km in a median of 1 try. 10 km was lowered to 21,000 health after the last run and is not confirmed, and its damage stops most heroes who never dodge ([numbers](plans/region-rework.md#gates-at-10-13-16-and-19-km-retuned)). Find first why a few heroes arrive about 45 levels behind the rest, as that limits every gate. Proof: a 12-seed `regions` run with `person`, `half` and `mash` where `person` takes a median of 2 to 3 tries at each and is never stuck, and the share of `mash` stopped at 10 km is recorded. |
| BUG-23 | P3 | Open | None | Opus | The 25 km gate, Veiled Seraph, is slightly soft (found in REG-16b, which reached its tuning cap; priority proposed by the agent). `person` wins 6 of 12 first tries where most should lose, and heroes who dodge half win all 12 ([numbers](plans/region-rework.md#region-9-celestial-court-in-the-game)). More health at the same damage is the next thing to try: 6 times the formula's health gave a median of 5 tries on 5 heroes. Proof: the gate test on 12 different heroes. |

## Dungeon music queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** For the [dungeon music plan](plans/dungeon-music.md#dungeon-music-plan). They need no art or REG ticket and can start any time. The builder cannot hear audio, so every PR must pass these checks:

- `musicLogic`, `musicBars`, `musicPlay`, `musicFixes`, `musicRender`, `musicInstruments` and `mute` pass, updated where the design changes.
- Offline renders have no silence (except the kill bar), no invalid samples and no clipping (peak under 0.8).
- Music mute silences everything at once, reverb included, and leaves sound effects alone. Unmuting plays no backlog.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| MUS-01 | P2 | Complete | None | Sonnet | Baseline. Extend `musicRender` to cover every palette and state, report peak and average loudness, and save audio clips outside the repo on request. Record today's CPU cost and voice count. No sound change. Proof: a results table in the [music plan](plans/dungeon-music.md). |
| MUS-02 | P2 | Complete | MUS-01 | Opus | See [instruments](plans/dungeon-music.md#instruments-mus-02). Instruments: drone, pad, organ, bell, lute, war drum and the shared reverb. Not used in play yet. Proof: each renders cleanly alone. One reverb per audio context, and voices are released. |
| MUS-03 | P2 | Complete | MUS-02 | Opus | Nine palettes, the area map and four-bar palette changes. Explore and fight states use the new sound. Proof: all 12 areas resolve to a palette, unknown names fall back safely, and a fast walk through all 12 never lurches mid-phrase. |
| MUS-04 | P2 | Complete | MUS-03 | Opus | Boss, phase 2, final stand and kill states. Proof: each boss keeps a stable, distinct theme, the heartbeat stays audible and boss peaks do not clip with sound effects on. |
| MUS-05 | P2 | Complete | MUS-04 | Opus | Owner listening and tuning. Closed on the owner's approval, 2026-12-22 ("the music is perfect"), with no tuning. Send clips of each region and state, then check on the owner's phone, including iPhone home-screen sound and frame rate in a boss fight at x3 speed. Proof: owner approval and CPU against MUS-01 recorded in the [music plan](plans/dungeon-music.md). |

## Art queue

Un-paused and lowered to P3 by the owner on 2026-12-22. After ART-75, take the eight owner picks in table order, starting with ART-30. Plan, creature briefs and generation checks: [enemy art plan](plans/enemy-art.md). Keep hit timing, difficulty, rewards, controls, save fields and unlocks unchanged. Drawing reads the [timing contract](engineering.md#timing-contract) and decides nothing.

**Owner art wishes.** Much more enemy art detail, and proper combat animations for the large creatures. The remaining close-up creatures are frozen poses with moving cut-outs. Read the [pilot comparison](plans/enemy-art.md#pilot-comparison-art-06) and use `rig/tools/vec.py`.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| ART-00 | P2 | Complete | None | Opus | See [measurements and 27 observations](plans/enemy-art.md#art-00-baseline-at-r5). Establish the 27-creature baseline and reference comparisons in the existing design notes. Capture current phone crops, poses and reveals in the PR. Identify each creature's strongest shape, weak detail and proposed reconstruction. No runtime change. |
| ART-00b | P2 | Complete | ART-00 | Opus | See [draft inspection](../rig/README.md#inspect-large-creature-drafts). Add deterministic still generation and structural preflight to the existing rig tools. Render actual phase crops, silhouette, greyscale, donor comparison and reveal from source. Check empty crops, missing landmarks, upscaling, duplicate silhouettes and absent evidence. Emit region-specific diagnostics. Test a recolour, extra inert bones, magnified flat art and a valid detailed fixture. Run in report mode on unchanged legacy assets. |
| ART-00c | P2 | Complete | ART-00b | Opus | See [the gate](../rig/README.md#pass-the-design-gate) and [calibration](plans/enemy-art.md#art-00c-gate-calibration). Enforce the [six visual tests](../rig/OUTLINE.md#required-pass-conditions) for new and changed large rigs during generation. The generating agent inspects actual images and redraws failures without user input. Bind per-view results to source and render hashes. Block release validation on missing, stale or failed checks. Allow draft rendering for retries. Prove a changed crop invalidates an earlier pass and that adding noise or splitting layers cannot rescue a rejected design. Deterministic checks catch mechanical defects. Semantic design judgments require agent image inspection. |
| ART-01 | P2 | Complete | ART-00 | Opus | See [parented joints](../rig/AGENTS.md#parented-creature-joints). Add optional parented creature joints and deterministic pose sampling in the shared rig and Studio. Reject cycles and disconnected pivots. Compare unchanged legacy poses and measured strike points with a nested-joint fixture. |
| ART-02 | P2 | Complete | ART-01 | Opus | See [close-up layers](../rig/AGENTS.md#close-up-layers-and-phase-swaps). Support authored close-up layers, phase swaps and bounded loading. Show one fixture at reveal and maximum crop, including missing-layer fallback, unloading and stable memory across retries. No live replacement yet. |
| ART-03 | P2 | Complete | ART-00c, ART-02, GAME-01b | Opus | Rebuild The Colossus per V1. Show a monumental ruined guardian with a load-bearing bronze frame, carved processional reliefs, broken stairs on the greaves and ribs built around a suspended reliquary. Follow one recurring seal from ankle to exposed heart. Verify all four phases and reveal. |
| ART-04 | P2 | Complete | ART-00c, ART-02 | Opus | See [keyed poses](../rig/AGENTS.md#keyed-poses). Rebuild Reed Hydra per V2a. Differentiate the heads through a split reed crown and a low, shovel-like jaw. Show how woven root fibres meet throat membranes and a hollow reed bed. Verify alternating contacts. |
| ART-05 | P2 | Complete | ART-00c, ART-02, GAME-01b | Opus | Rebuild Frost Wyrm per V2b. Give it a glacial shelf brow, translucent ice wedges over dark whale-like ribs, and trapped air pockets around a split ivory jaw. Preserve both targets and prove stagger clears frost. |
| ART-06 | P2 | Complete | ART-03, ART-04, ART-05 | Opus | See [pilot comparison](plans/enemy-art.md#pilot-comparison-art-06). Compare three stills, clips and performance deltas against ART-00. Document the accepted examples in the rig guide. Correct any failing pilot in its own follow-up before propagating the pattern. |
| ART-75 | P2 | Complete | ART-06 | Opus | [Audit and captures](plans/flat-bottoms.md). Flat bottoms (owner: all enemies need flat bottoms so they sit properly on the flat ground; some have curved bottoms). Analyse every existing enemy and boss at game framing, then add tickets in this queue for the ones to fix, grouped so each is one PR. Also add a ticket to write the flat-bottom rule into the rig guides (with a check if practical). No art changes in this ticket. Proof: a list of every enemy marked pass or fail, with captures of the failures, and the new ticket rows. |
| ART-76 | P2 | Open | ART-75 | Sonnet | Document [flat-bottom proof](plans/flat-bottoms.md#rework-proof) in the rig guides. Test whether a planted-span check can distinguish a pad from a tangent, gap or slope. Add it if reliable, otherwise document the manual overlay test with passing and failing examples. |
| ART-30 | P3 | Complete | ART-06 | Opus | Rebuilt [Abyssal One](plans/enemy-art.md#abyssal-one-art-30). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-17 | P3 | Complete | ART-06 | Opus | Rebuilt [Astral Ram](plans/enemy-art.md#astral-ram-art-17). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-08 | P3 | Complete | ART-06 | Opus | Rebuilt [Bell Knight](plans/enemy-art.md#bell-knight-art-08). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-14 | P3 | Complete | ART-06 | Opus | Rebuilt [Bronze Herald](plans/enemy-art.md#bronze-herald-art-14). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-10 | P3 | Complete | ART-06 | Opus | Rebuilt [Coil Archer](plans/enemy-art.md#coil-archer-art-10). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-24 | P3 | Complete | ART-06 | Opus | Rebuilt [Drowned Idol](plans/enemy-art.md#drowned-idol-art-24). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-29 | P3 | Complete | ART-06 | Opus | Rebuilt [Eternal King](plans/enemy-art.md#eternal-king-art-29). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-28 | P3 | Complete | ART-06 | Opus | Rebuilt [Living Mountain](plans/enemy-art.md#living-mountain-art-28). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-77 | P3 | Open | ART-75 | Opus | Level the coils for Coil Archer, Lantern Eel, Abyss Leviathan, Dune Serpent, Frost Wyrm, World Serpent. Replace the rounded or tilted resting arc with a straight bearing edge. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-78 | P3 | Open | ART-75 | Opus | Plant the tips for Reef Widow, Abyssal One, Abyssal Spider, Reef Tyrant. Broaden pointed or dangling ends into pads on one line. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-79 | P3 | Open | ART-75 | Opus | Flatten hooves and paws for Briar Warden, Amber Stag, Frost Harrow, Gale Chimera, Iron Boar. Give the pointed or rounded feet level soles. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-80 | P3 | Open | ART-75 | Opus | Seat the bases for Thorn Elder, Drowned Idol, Living Mountain, Mire King, Solar Sphinx, Thunder Golem. Align raised, uneven or sloping bases with the floor. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-81 | P3 | Open | ART-75 | Opus | Level the hovering silhouettes for Fire Wisp, Blood Harbinger, Hollow Gaze, Sky Manta, Storm Roc, Veiled Seraph. Flatten the lowest contour while preserving flight height and motion. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-12 | P3 | Complete | ART-06 | Opus | See [Thorn Elder proof](plans/enemy-art.md#thorn-elder-art-12). Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). |
| ART-15 | P3 | Complete | ART-06 | Opus | Rebuild Reef Widow. See [contact and phone checks](plans/enemy-art.md#reef-widow-art-15). |
| ART-07 | P3 | Complete | ART-06 | Opus | Rebuilt [Quarry Guard](../rig/characters/quarry_guard/design.json). Both grips follow the pick, the warning clears its raised head and the tip returns to (190, 182) at contact. Proof in the greater scenario and [phone review](plans/enemy-art.md#quarry-guard-art-07). |
| ART-09 | P3 | Open | ART-06 | Opus | Rebuild Cinder Drake. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-11 | P3 | Open | ART-06 | Opus | Rebuild Root Ox. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-13 | P3 | Open | ART-06 | Opus | Rebuild Crown Sentinel. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-16 | P3 | Open | ART-06 | Opus | Rebuild Lantern Eel. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-18 | P3 | Open | ART-06 | Opus | Rebuild Iron Behemoth. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-19 | P3 | Open | ART-06 | Opus | Rebuild Stone Giant. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-20 | P3 | Open | ART-06 | Opus | Rebuild Infernal Titan. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-21 | P3 | Open | ART-06 | Opus | Rebuild Abyssal Spider. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-22 | P3 | Open | ART-06 | Opus | Rebuild Mountain Troll. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-23 | P3 | Open | ART-06 | Opus | Rebuild Thunder Golem. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-25 | P3 | Open | ART-06 | Opus | Rebuild Solar Sphinx. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-26 | P3 | Open | ART-06 | Opus | Rebuild Hollow Moon. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-27 | P3 | Open | ART-06 | Opus | Rebuild World Serpent. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-31 | P3 | Open | ART-06, ART-09, ART-11, ART-12, ART-15, ART-18, ART-21, ART-25, ART-27, ART-29, ART-30, ART-07, ART-08, ART-10, ART-13, ART-14, ART-16, ART-17, ART-19, ART-20, ART-22, ART-23, ART-24, ART-26, ART-28 | Sonnet | Audit the 27 redesigned rigs, run the visual and contact matrix and log performance risks. Smoke-test the legacy opponents for regressions. Retain shared render paths they use. Check that decorative layers never affect damage. Future expansion content never blocks ART-31. Verify [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |

## Legacy art queue

Un-paused by the owner on 2026-12-22 and still P3. Audit: [legacy enemy audit](plans/enemy-art.md#legacy-enemy-audit). These come after the art queue.

**Tickets** · Each row is one PR and requires ART-06. Order follows the distance where the creature first appears. Briefs are proposals. Keep rig IDs, unlocks, rewards, timing and save keys. The [acceptance list](plans/enemy-art.md#full-enemy-and-boss-art-rework) for art tickets applies. Large rigs must also pass the design gate once changed.

- The ten bosses from Gale Chimera onward are mostly recoloured parts of earlier bosses. Draw each one new, without borrowing from the rebuilt donors.

**Decided · motion passes (owner, 2026-12-22).** Dusk Wyrm, Wraith Knight and Veiled Seraph get animation-only tickets. Briar Warden and Hollow Strider stay as they are.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| ART-40 | P3 | Open | ART-06 | Opus | Rebuild Ogre Brute (first seen 2,000 m). Stacked strata with deep seams, knuckle joints, embedded roots and lit cracks that lead into the fists. Joints: Shoulder, elbow and fingers for the ground wave. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-49 | P3 | Open | ART-06 | Opus | Rebuild Hollow Gaze (first seen 14,000 m). Layered eyelids over a wet socket, plated shell with veins and tendrils with suckers. W6 reuses this art. Joints: Eyelids and chained tendrils. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-50 | P3 | Open | ART-06 | Opus | Rebuild Siege Tortoise (first seen 2,500 m). Raised, chipped scutes with growth rings, siege timbers and iron straps on the rim, folded neck skin. Joints: Neck, knees and a shell that tucks before the roll. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-51 | P3 | Open | ART-06 | Opus | Rebuild Orc Warchief (first seen 4,000 m). Fingers around a bound axe haft, scarred tusks, layered trophy armour and a torn standard. Joints: Elbows, wrists and banner. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-52 | P3 | Open | ART-06 | Opus | Rebuild Sky Manta (first seen 11,000 m). Ribbed translucent wings, gill slits, a layered mouth and a glowing lure on a jointed stalk. Joints: Chained wing ribs, tail and lure. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-53 | P3 | Open | ART-06 | Opus | Rebuild Dune Serpent (first seen 4,500 m). Overlapping belly and back scales, a ribbed hood, a hinged jaw with venom glands and a coil with real depth. Joints: Neck chain, hood ribs and jaw. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-54 | P3 | Open | ART-06 | Opus | Rebuild Reef Tyrant (first seen 5,000 m). Spined shell with coral and barnacles, serrated claws with visible hinges, segmented legs, mouthparts. Joints: Claw hinges and leg segments. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-55 | P3 | Open | ART-06 | Opus | Rebuild Bone Colossus (first seen 5,500 m). Sutured skull with deep sockets, separate ribs and vertebrae, finger bones in a riveted gauntlet. Joints: Fingers, elbow, jaw and spine. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-56 | P3 | Open | ART-06 | Opus | Rebuild Ember Drake (first seen 6,000 m). Scale rows, a heated throat, folded wing ribs, haunches and clawed toes. Keep it distinct from Cinder Drake (ART-09). Joints: Haunches, jaw, wing and tail. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-57 | P3 | Open | ART-06 | Opus | Rebuild Iron Boar (first seen 500 m). Bristle rows, riveted overlapping face plates, ridged tusks, muscled shoulders and split hooves. Joints: Shoulders, legs and jaw. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-58 | P3 | Open | ART-06 | Opus | Rebuild Amber Stag (first seen 7,000 m). Trapped inclusions in translucent amber, layered plates with hinges, toothed jaws and segmented legs. Joints: Leg segments, opposed jaws, wing cases. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-59 | P3 | Open | ART-06 | Opus | Rebuild Mire King (first seen 7,500 m). Warty wet hide, throat sac, webbed toes with bones and a corroded crown grown into the skin. Joints: Folding hind legs and throat sac. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-60 | P3 | Open | ART-06 | Opus | Rebuild Storm Roc (first seen 8,000 m). Rows of separate feathers, a hooked beak with a tongue, scaled legs and gripping talons. Joints: Wing joints, neck and talons. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-61 | P3 | Open | ART-06 | Opus | Rebuild Prism Scorpion (first seen 8,500 m). Crystal plates breaking through the shell, separate leg pairs, toothed pincers and a faceted stinger. Joints: Tail chain, pincers and legs. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-62 | P3 | Open | ART-06 | Opus | Rebuild Gale Chimera (first seen 1,000 m). Own anatomy joining tusked skull to feathered shoulders, with wind-torn plumage. Joints: Wing, neck and legs. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-63 | P3 | Open | ART-06 | Opus | Rebuild Cinder Basilisk (first seen 9,500 m). A low crested lizard with cooled lava plates over glowing seams and its own skull. Joints: Spine, jaw and legs. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-64 | P3 | Open | ART-06 | Opus | Rebuild Thunder Revenant (first seen 10,000 m). Charred bones caged in storm iron, coils on the forearms and separate finger bones. Close the reach gap. Joints: Shoulder, elbow and fists that meet the hero. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-65 | P3 | Open | ART-06 | Opus | Rebuild Rift Manticore (first seen 10,500 m). A maned beast with muscled forelegs, a rift-split hide and its own barbed tail. Joints: Tail chain, forelegs and jaw. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-66 | P3 | Open | ART-06 | Opus | Rebuild Sunbreaker (first seen 3,000 m). Sun-forged giant with a furnace chest, slag-crusted plates and its own great weapon. Joints: Elbows, wrists and chest doors. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-67 | P3 | Open | ART-06 | Opus | Rebuild Abyss Leviathan (first seen 11,500 m). Deep-sea body with gill frills, translucent teeth, light organs and real fins in place of the claw. Joints: Spine chain, jaw and fins. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-68 | P3 | Open | ART-06 | Opus | Rebuild Frost Harrow (first seen 12,000 m). Ice-furred harvester with raking forelimbs, frosted plates and its own head. Joints: Raking limbs and leg segments. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-69 | P3 | Open | ART-06 | Opus | Rebuild Blood Harbinger (first seen 12,500 m). Carrion bird with a beaked skull, bare neck vertebrae, matted feathers and hanging sinew. Joints: Wing joints, neck chain and beak. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-70 | P3 | Open | ART-06 | Opus | Rebuild Tempest Hydra (first seen 6,500 m). Two related but distinct storm heads on scaled necks rising from one body. Keep it unlike Reed Hydra (ART-04). Joints: Two neck chains and jaws. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-71 | P3 | Open | ART-06 | Opus | Rebuild Eclipse Devourer (first seen 13,500 m). One creature built around a layered maw, with an eclipse ring recessed in its chest and its own grasping limbs. Joints: Maw, elbows and claws. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-72 | P3 | Open | ART-06 | Opus | Dusk Wyrm. Motion only: chain neck, jaw, wings and tail into joints. Keep the art. Verify [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-73 | P3 | Open | ART-06 | Opus | Wraith Knight. Motion only: chain shoulder, elbow and weapon hand. Keep the art. Verify [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-74 | P3 | Open | ART-06 | Opus | Veiled Seraph. Motion only: chain wing segments and arms. Keep the art. Track silhouette repair in ART-81. Verify [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |

## Gameplay queue

Finished. Full rows and results: [completed tickets](archive/completed-tickets.md).

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| GAME-00 | P1 | Complete | None | Opus | Baseline. Commit deterministic scenarios and record fresh-run measurements separately from accelerated fixtures. |
| GAME-01a | P1 | Complete | GAME-00 | Opus | Dodge protection. |
| GAME-01b | P1 | Complete | GAME-01a | Opus | Contact. Share one simulation-time sample for weapon, projectile and limb contact. |
| GAME-02 | P1 | Complete | GAME-00 | Opus | Move ordering. |
| GAME-03a | P1 | Complete | GAME-01a | Opus | Flurry. Ship the learned move using the shared attack-cost calculation. |
| GAME-03b | P1 | Complete | GAME-03a | Opus | Stamina readability. |
| GAME-04a | P1 | Complete | GAME-00 | Opus | Save schema. Add grave IDs, gear reservations and backup validation with old-save and round-trip fixtures. |
| GAME-04b | P1 | Complete | GAME-04a | Opus | Recovery transaction. |
| GAME-04c | P1 | Complete | GAME-04b | Opus | Activate grave creation, backup and recovery together. |
| GAME-04d | P1 | Complete | GAME-04c | Opus | Fixture-only marker prototype. |
| GAME-05a | P1 | Complete | GAME-00 | Opus | Area selection. |
| GAME-05b | P1 | Complete | GAME-05a, GAME-01b | Opus | Large encounters. |
| GAME-06a | P1 | Complete | GAME-00 | Opus | Equipment audit. |
| GAME-06b | P1 | Complete | GAME-06a, GAME-03a | Opus | Trial perks. Compare one early offence and one defence option, with truthful tooltips and bounded stacking. |
| GAME-07a | P1 | Retired | GAME-01b, GAME-03b, GAME-04c, GAME-05b, GAME-06a | Opus | Replaced by the REG queue. |
| GAME-07b | P1 | Retired | GAME-07a | Opus | Replaced by the REG queue. |
| GAME-08 | P1 | Retired | GAME-02, GAME-04d, GAME-06b, GAME-07b | Opus | Replaced by the REG queue. |
| GAME-09 | P1 | Retired | None | Opus | Final joint check, covered by REG-22 and ART-31. |

## Endgame queue

The rest of the World boss chapter, un-deferred by the owner on 2026-12-22 at the lowest priority. Checked against the active queues that day. Details for every ID: [endgame plan](plans/endgame-expansion.md). The chapter follows region 9, so distances here are working targets that start at 25.5 km. Enemy stats are fixed, as in the [region rules](game-design.md#regions-and-fixed-enemy-stats).

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| G5 | P4 | Open | REG-17 | Opus | New greater enemy, Ash Wyvern: it lifts a wing before a sweep. Greater enemies now live in regions, so aim it at region 7 and keep it distinct from Cinder Drake. Proof: rig validation, the large enemy gate, and a clear hit and miss at contact. |
| W6 | P4 | Open | REG-17, ART-49 | Opus | World boss, The Celestial Watcher. Reuses the rebuilt Hollow Gaze art under its own encounter key. Proof: both fights work in one save, plus the World checks in the plan. |
| W7 | P4 | Open | REG-17 | Opus | World boss, The First Dragon. New rig. Proof: the large enemy gate and the World checks in the plan. |
| W8 | P4 | Open | REG-17 | Opus | World boss, The Devourer of Worlds. New rig. Same proof as W7. |
| W9 | P4 | Open | REG-17 | Opus | Finale, The First Being. New rig that echoes the earlier World bosses. Same proof as W7. |
| A6 | P4 | Open | REG-21 | Opus | Six Celestial Watcher armour sets. An earlier attempt was lost, so start from scratch. Proof: the armour handoff checks in the plan, compared with same-tier gear after gear pacing. |
| A7 | P4 | Open | REG-21 | Opus | Six First Dragon armour sets. Same proof as A6. |
| A8 | P4 | Open | REG-21 | Opus | Six Devourer of Worlds armour sets. Same proof as A6. |
| K6 | P4 | Open | REG-21 | Opus | Prism Sword, Lens Lance and Orbit Blade. Proof: the weapon checks in the plan, compared with same-tier gear after gear pacing. |
| K7 | P4 | Open | REG-21 | Opus | Ember Fang, Wing Cleaver and Sunspike. Same proof as K6. |
| K8 | P4 | Open | REG-21 | Opus | Night Shard, Horizon Pike and Starfall Reaper. Same proof as K6. |
| S9 | P4 | Open | REG-17 | Opus | Special move Prism Rain, learned after W6. Marks, then fires three rays. Proof: the move checks in the plan. It stops when the encounter ends. |
| S11 | P4 | Open | REG-17 | Opus | Special move Dragon Choir, learned after W7. Breathes through a pack. Proof: the move checks in the plan. It never hides a warning ring. |
| S12 | P4 | Open | REG-17 | Opus | Special move Last Star, learned after W8. A delayed nova. Proof: the move checks in the plan. It cancels on death. |
| R6 | P4 | Open | W6, A6, K6, S9 | Opus | Put the sixth World block on the road, about 35.5 to 37 km. Proof: a `sixthBlock` scenario, with Hollow Gaze and W6 both reachable. |
| R7 | P4 | Open | R6, W7, A7, K7, G5, S11 | Opus | Put the seventh World block on the road, about 37.5 to 39 km, and Ash Wyvern in its region. Proof: a `seventhBlock` scenario. |
| R8 | P4 | Open | R7, W8, A8, K8, S12 | Opus | Put the eighth World block on the road, about 39.5 to 41 km. Proof: an `eighthBlock` scenario. |
| R9 | P4 | Open | R8, W9 | Opus | Story ending at about 41.5 km. Records completion once, gives its reward and lets the road continue into the next rank. Proof: interrupted reveal and returning veteran. |
| R10 | P4 | Retired | R9 | Opus | Endless cycles. Replaced by ranks (REG-18), owner 2026-12-22. |
| R11 | P4 | Open | R9, REG-18 | Sonnet | Release audit of the finished chapter, including its return in the next rank. Proof: the audit list in the plan, without its creature build budget, which later decisions replaced. |

ART-32 to 39 and ART-41 to 48 were dropped and stay dropped.

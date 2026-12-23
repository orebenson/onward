# Tickets

One row is one ticket and one PR. `node tools/tickets.mjs` reads these tables, checks them and prints progress, the next ticket and any interrupted work. Run it with `--write` after changing a row, which moves Complete and Retired rows to the [archive](archive/done-tickets.md) and refreshes [STATUS](STATUS.md).

## Rows

- **ID** is stable and never reused. Take the next free number in a queue, counting the archive. The endgame queue keeps its original short IDs, such as W6. Use `BUG-` for bugs and a new short prefix for a new feature.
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

## Backlog

Owner, 2026-12-23: work in agile steps. These tickets were cut from the active scope, not abandoned. Do not start them or count them until every active ticket is Complete. Then offer the owner the backlog; a ticket picked up moves back from the [archive](archive/done-tickets.md) into its queue as Open, with its requirements restored.

- **Endgame:** G5, W6, W7, W8, A6, A7, A8, K6, K7, K8, S9, S11, S12, R6, R7, R8.
- **Art:** ART-16, 18 to 23, 25 to 27, 31, 56, 61, 63, 65, 71, 74, 77 to 81.

## Workflow queue

How agents build the game. Scope agreed with the owner on 2026-12-22.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|

## Region rework queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** For the [region rework plan](plans/region-rework.md#region-rework-plan). Every PR also passes the [common PR checks](#how-to-take-one-ticket), updates any bot scenario it changes and loads an old save.

**First playable step** · REG-00, 01, 02, 03, 04, 08, 09. No new art needed.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|

## Bug queue

Priorities confirmed by the owner on 2026-12-22: soon, once the new enemy stats land, so they are balanced once.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|

## Dungeon music queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** For the [dungeon music plan](plans/dungeon-music.md#dungeon-music-plan). They need no art or REG ticket and can start any time. The builder cannot hear audio, so every PR must pass these checks:

- `musicLogic`, `musicBars`, `musicPlay`, `musicFixes`, `musicRender`, `musicInstruments` and `mute` pass, updated where the design changes.
- Offline renders have no silence (except the kill bar), no invalid samples and no clipping (peak under 0.8).
- Music mute silences everything at once, reverb included, and leaves sound effects alone. Unmuting plays no backlog.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|

## Art queue

Un-paused and lowered to P3 by the owner on 2026-12-22. After ART-75, take the eight owner picks in table order, starting with ART-30. Plan, creature briefs and generation checks: [enemy art plan](plans/enemy-art.md). Keep hit timing, difficulty, rewards, controls, save fields and unlocks unchanged. Drawing reads the [timing contract](engineering.md#timing-contract) and decides nothing.

**Owner art wishes.** Much more enemy art detail, and proper combat animations for the large creatures. The remaining close-up creatures are frozen poses with moving cut-outs. Read the [pilot comparison](plans/enemy-art.md#pilot-comparison-art-06) and use `rig/tools/vec.py`.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| ART-13 | P3 | Open | ART-06 | Opus | Rebuild Crown Sentinel. Brief in the [creature table](plans/enemy-art.md#full-enemy-and-boss-art-rework). Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |

## Legacy art queue

Un-paused by the owner on 2026-12-22 and still P3. Audit: [legacy enemy audit](plans/enemy-art.md#legacy-enemy-audit). These come after the art queue, except the P2 rows: redraws that also need a flat base (owner, 2026-12-23), so the flat-bottom tickets ART-77 to ART-81 skip those creatures.

**Tickets** · Each row is one PR and requires ART-06. Order follows the distance where the creature first appears. Briefs are proposals. Keep rig IDs, unlocks, rewards, timing and save keys. The [acceptance list](plans/enemy-art.md#full-enemy-and-boss-art-rework) for art tickets applies. Large rigs must also pass the design gate once changed.

- The ten bosses from Gale Chimera onward are mostly recoloured parts of earlier bosses. Draw each one new, without borrowing from the rebuilt donors.

**Decided · motion passes (owner, 2026-12-22).** Dusk Wyrm, Wraith Knight and Veiled Seraph get animation-only tickets. Briar Warden and Hollow Strider stay as they are.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| ART-40 | P3 | Open | ART-06 | Opus | Rebuild Ogre Brute (first seen 2,000 m). Stacked strata with deep seams, knuckle joints, embedded roots and lit cracks that lead into the fists. Joints: Shoulder, elbow and fingers for the ground wave. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-50 | P3 | Open | ART-06 | Opus | Rebuild Siege Tortoise (first seen 2,500 m). Raised, chipped scutes with growth rings, siege timbers and iron straps on the rim, folded neck skin. Joints: Neck, knees and a shell that tucks before the roll. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-51 | P3 | Open | ART-06 | Opus | Rebuild Orc Warchief (first seen 4,000 m). Fingers around a bound axe haft, scarred tusks, layered trophy armour and a torn standard. Joints: Elbows, wrists and banner. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-55 | P3 | Open | ART-06 | Opus | Rebuild Bone Colossus (first seen 5,500 m). Sutured skull with deep sockets, separate ribs and vertebrae, finger bones in a riveted gauntlet. Joints: Fingers, elbow, jaw and spine. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-64 | P3 | Open | ART-06 | Opus | Rebuild Thunder Revenant (first seen 10,000 m). Charred bones caged in storm iron, coils on the forearms and separate finger bones. Close the reach gap. Joints: Shoulder, elbow and fists that meet the hero. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-66 | P3 | Open | ART-06 | Opus | Rebuild Sunbreaker (first seen 3,000 m). Sun-forged giant with a furnace chest, slag-crusted plates and its own great weapon. Joints: Elbows, wrists and chest doors. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-70 | P3 | Open | ART-06 | Opus | Rebuild Tempest Hydra (first seen 6,500 m). Two related but distinct storm heads on scaled necks rising from one body. Keep it unlike Reed Hydra (ART-04). Joints: Two neck chains and jaws. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-72 | P3 | Open | ART-06 | Opus | Dusk Wyrm. Motion only: chain neck, jaw, wings and tail into joints. Keep the art. Verify [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-73 | P3 | Open | ART-06 | Opus | Wraith Knight. Motion only: chain shoulder, elbow and weapon hand. Keep the art. Verify [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |

## Gameplay queue

Finished. Full rows and results: [completed tickets](archive/completed-tickets.md).

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|

## Endgame queue

The rest of the World boss chapter, un-deferred by the owner on 2026-12-22 at the lowest priority. Checked against the active queues that day. Details for every ID: [endgame plan](plans/endgame-expansion.md). The chapter follows region 9, so distances here are working targets that start at 25.5 km. Enemy stats are fixed, as in the [region rules](game-design.md#regions-and-fixed-enemy-stats). Cut down by the owner on 2026-12-23.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| W9 | P4 | Open | REG-17 | Opus | Finale, The First Being. New rig that echoes the earlier World bosses. Same proof as W7. |
| R9 | P4 | Open | W9 | Opus | Put the finale block, The First Being, on the road at about 35.5 to 37 km, then the story ending. Records completion once, gives its reward and lets the road continue. Proof: interrupted reveal and returning veteran. |
| END-01 | P4 | Open | R9 | Opus | Endless road after the finale replaces ranks: 2 km blocks with two mini-bosses and then a World boss, like the chapter today, all six in order then again, each block stronger. A save in a rank moves to the matching block. Keep the mark and signature chance per repeat win. [Rules](game-design.md#unlimited-endgame). Proof: walk one full loop and the start of the next, plus `oldSaves` with a rank save. |
| END-02 | P4 | Open | R9 | Opus | Once every stat and move is maxed, remove the caps. Damage and cooldown reduction get diminishing returns and never reach 100%. [Rules](game-design.md#unlimited-endgame). Proof: a maxed save keeps buying, both reductions stay under 100%, `oldSaves`, and a balance run on the endless scaling. |
| R11 | P4 | Open | R9, END-01, END-02 | Sonnet | Release audit of the finished chapter, including the endless road. Proof: the audit list in the plan, without its creature build budget, which later decisions replaced. |
ART-32 to 39 and ART-41 to 48 were dropped and stay dropped.

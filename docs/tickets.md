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

R6 to R8 are out of date: the finale and the endless road now start where they would put their blocks. Settle where new World bosses go before picking any of those up.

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
| ART-79 | P3 | Open | ART-75 | Opus | Flatten hooves and paws for Briar Warden. Give the pointed or rounded feet level soles. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-78 | P3 | Open | ART-75 | Opus | Plant the tips for Reef Widow. Broaden pointed or dangling ends into pads on one line. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-77 | P3 | Open | ART-75 | Opus | Level the coils for Frost Wyrm. Replace the rounded or tilted resting arc with a straight bearing edge. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-80 | P3 | Open | ART-75 | Opus | Seat the bases for Thorn Elder. Align raised, uneven or sloping bases with the floor. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
| ART-81 | P3 | Open | ART-75 | Opus | Level the hovering silhouette for Fire Wisp. Flatten the lowest contour while preserving flight height and motion. Recheck any completed reworks first. Supply [flat-bottom proof](plans/flat-bottoms.md#rework-proof) for each. |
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

## Legacy art queue

Un-paused by the owner on 2026-12-22 and still P3. Audit: [legacy enemy audit](plans/enemy-art.md#legacy-enemy-audit). These come after the art queue, except the P2 rows: redraws that also need a flat base (owner, 2026-12-23), so the flat-bottom tickets ART-77 to ART-81 skip those creatures.

**Tickets** · Each row is one PR and requires ART-06. Order follows the distance where the creature first appears. Briefs are proposals. Keep rig IDs, unlocks, rewards, timing and save keys. The [acceptance list](plans/enemy-art.md#full-enemy-and-boss-art-rework) for art tickets applies. Large rigs must also pass the design gate once changed.

- The ten bosses from Gale Chimera onward are mostly recoloured parts of earlier bosses. Draw each one new, without borrowing from the rebuilt donors.

**Decided · motion passes (owner, 2026-12-22).** Dusk Wyrm, Wraith Knight and Veiled Seraph get animation-only tickets. Briar Warden and Hollow Strider stay as they are.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
| ART-74 | P3 | Open | ART-06 | Opus | Veiled Seraph. Motion only: chain wing segments and arms. Keep the art. Also level its lowest contour, keeping flight height and motion. Verify [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-56 | P3 | Open | ART-06 | Opus | Rebuild Ember Drake (first seen 6,000 m). Scale rows, a heated throat, folded wing ribs, haunches and clawed toes. Keep it distinct from Cinder Drake (ART-09). Joints: Haunches, jaw, wing and tail. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-61 | P3 | Open | ART-06 | Opus | Rebuild Prism Scorpion (first seen 8,500 m). Crystal plates breaking through the shell, separate leg pairs, toothed pincers and a faceted stinger. Joints: Tail chain, pincers and legs. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-63 | P3 | Open | ART-06 | Opus | Rebuild Cinder Basilisk (first seen 9,500 m). A low crested lizard with cooled lava plates over glowing seams and its own skull. Joints: Spine, jaw and legs. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-65 | P3 | Open | ART-06 | Opus | Rebuild Rift Manticore (first seen 10,500 m). A maned beast with muscled forelegs, a rift-split hide and its own barbed tail. Joints: Tail chain, forelegs and jaw. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |
| ART-71 | P3 | Open | ART-06 | Opus | Rebuild Eclipse Devourer (first seen 13,500 m). One creature built around a layered maw, with an eclipse ring recessed in its chest and its own grasping limbs. Joints: Maw, elbows and claws. Show [flat bottoms](plans/flat-bottoms.md#rework-proof) through motion. |

## Gameplay queue

Finished. Full rows and results: [completed tickets](archive/completed-tickets.md).

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|

## Endgame queue

The rest of the World boss chapter, un-deferred by the owner on 2026-12-22 at the lowest priority. Checked against the active queues that day. Details for every ID: [endgame plan](plans/endgame-expansion.md). The chapter follows region 9, so distances here are working targets that start at 25.5 km. Enemy stats are fixed, as in the [region rules](game-design.md#regions-and-fixed-enemy-stats). Cut down by the owner on 2026-12-23.

| ID | Pri | State | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|---|---|
ART-32 to 39 and ART-41 to 48 were dropped and stay dropped.

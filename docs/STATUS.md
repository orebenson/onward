# Status

Updated 2026-12-22. How to resume: [AGENTS.md](../AGENTS.md#resume-work). Work in progress is on GitHub as `backup/<ticket>` branches, not listed here.

## Progress: 23 of 110 active tickets (21%)

| Queue | Done | State |
|---|---:|---|
| [Region rework (REG)](tickets.md#region-rework-queue) | 0 of 30 | Active |
| [Dungeon music (MUS)](tickets.md#dungeon-music-queue) | 0 of 5 | Active, independent of REG |
| [Art](tickets.md#art-queue) and [legacy art](tickets.md#legacy-art-queue) | 9 of 61 | **Paused by the owner, 2026-12-22** |
| [Gameplay (GAME)](archive/completed-tickets.md) | 14 of 14 | Complete |
| [Deferred](tickets.md#deferred) | Not counted | New creatures and R6 to R11, paused by the owner |

## Next

1. **REG-00**, then REG-01 to 04, 08 and 09. This is the first playable step and needs no new art. REG-00 must account for a perfect dodger getting much further since GAME-01a. `backup/game-07a` holds opening measurements and dodge test profiles it can reuse.
2. **MUS-01**, then MUS-02 to 05, at any time alongside REG.
3. After REG-09: REG-19, 21 and 17.
4. When art resumes: ART-12, ART-15, the other creature rebuilds, then ART-31. Region tickets that need art follow REG-09. Legacy art comes last.
5. Unlimited endgame is [decided](game-design.md#unlimited-endgame) and has no ticket yet.

## Questions for the owner

Full wording is in [Open](game-design.md#open). Ask when the ticket comes up.

| Question | Blocks |
|---|---|
| Region step size and hero XP pace (2, 3) | REG-01 values. REG-00 can propose them from data |
| Early wall, early giant, large area foes (5, 6, 7) | REG-03 and REG-04 |
| Area modifiers, Blood Moon, percentage hits (9, 10) | REG-08 |
| Chapters against regions (1) | REG-17 |
| Art pause exception for regions 1 and 2 (4) | REG-05 to 07 |
| Reference track and opening mood | MUS-03. Final listening is MUS-05 |

## Known issues

**Gameplay**

- Attack-interval bonuses do nothing (0.28 s swing floor), and defence does nothing against the four horror bosses. See the [equipment audit](archive/completed-tickets.md#game-06a-equipment-audit).
- The 500 m setback equals the boss spacing, so below 14.5 km most deaths should replay a boss. Read in code, not played.
- Attack-only runs die sooner on some seeds since GAME-01b.
- Some limb rigs fall short of the hero, Thunder Revenant by about 36 px.
- Recent work is bot-tested only. No hands-on play or real phone check.

**Art**

- The design gate cannot tell a redrawn close layer from an upscaled copy. The agent inspecting the crop must reject copies.
- `rig/boss-poses.png` does not match what its tool generates.
- Frost Wyrm phase 1 and Colossus phase 4 cost 7.5 and 9.9 ms more CPU per frame than before in cloud Chromium. Profile them on a phone.
- Unmigrated effect strikes still draw ordinary images.

**Lost work.** Ticket A6 (six armour sets) was never pushed when its session ended. Start it from scratch if it returns.

## Leftover branches

Ignore these when looking for interrupted work. Cloud agents cannot delete them, so the owner deletes them on the [GitHub branches page](https://github.com/orebenson/onward/branches).

- **Merged into main:** `backup/` game-02, game-03a, game-03b, game-04a to 04d, game-05a, game-05b, game-06a, game-06b, gate-close-layers, art-audit.
- **Older drafts of tickets that are Complete on main:** `backup/` art-00c, art-02, art-04, art-05, game-01b, game-01b-2, giant-swords, giant-swords-2.
- **Owner asked to delete:** `codex/wayfarers`.
- **Unmerged old work, owner to decide:** `feature/dread-ascent`, `rig/twenty-relics`, `ui/wood-panel`.
- **Keep until REG-00 is Complete:** `backup/game-07a`.

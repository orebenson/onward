# Stat tree: design (draft for walkthrough, v3)

Status: **rules confirmed by the owner; engine implemented** (2026-12-18) in `index.html` as the `STATS` table (50 rows: every row below plus 14 extra stats: Precision, Stride, Recovery, Brutality, Sunder, Frenzy, Aegis, Lifebloom, Deadeye, Windwalker, Jackpot, Titan, Vampirism, Reaper; Shield Charge and Phantom Barrage use ids `shieldcharge`, `barrage`). Stats whose mechanic needs combat code (Flurry, Dodge, Execute, Bleed, Thorns and others) currently give plain numbers (damage, speed, guard, HP) shown in their descriptions. The MAX bonus is one extra level. Move combat effects are not built yet. Names and numbers remain placeholders.

## Owner direction (v3)

- Stats do not fuse. A stat is simply **unlocked** when other stats reach certain levels.
- It is a **tree with no dependency loops**, not a web. Example: Strength and Agility both at 8 or more unlock another stat.
- Special moves are **stats too**: listed like any stat, harder to unlock, with level caps.
- Still true from before: nothing is shown about locked stats (no counters, no hints), the game should feel close to infinite, stats can be maxed out, reallocation is free.

## Rules

1. **Unlock:** each stat has a list of prerequisites (other stats at minimum levels). When all are met, the stat appears in the list with a glow and a toast. Until then it is not shown in any form.
2. **No loops:** a stat may only depend on stats defined before it in the table. The code checks this at start-up (a loop is a bug, caught in testing). Depth is not formal tiers; it just falls out of the table.
3. **Relock:** if a prerequisite drops below its requirement (respec), the stat locks again and its points are refunded. Anything that depended on it relocks too, in order, until stable. A short toast names what relocked.
4. **Caps:** every stat has a maximum level. At the cap the row shows MAX in gold and gives a small flat bonus. Base stats 20, normal stats 10, special moves 5.
5. **Special moves:** a move is a stat with its own level and cap. It is harder to unlock (three prerequisites, at higher levels, often including other unlocked stats). Its level raises its power and how often it fires. On a combo finisher, a move may fire with a chance of `5% + 3% per move level + Luck bonus`, with a cooldown, so it is occasional.
6. **Points:** 3 at start, +1 per level, no end. Free respec.

## Starting table (placeholder)

Each row only depends on rows above it.

**Base** (visible from the start; cap 20): Strength (damage), Vitality (max HP), Agility (attack and dash speed), Luck (special-move chance, a little crit).

**Stats** (cap 10):

| Stat | Unlocked by | Effect |
|---|---|---|
| Crit | Str 4, Agi 4 | crit chance and damage |
| Guard | Str 4, Vit 4 | damage reduction |
| Leech | Vit 6, Luck 4 | heal from damage |
| Flurry | Agi 4, Luck 4 | chance of an extra combo hit |
| Dodge | Vit 4, Agi 4 | chance to avoid a hit |
| Plunder | Str 4, Luck 4 | bonus XP per kill |
| Fury | Str 8, Agi 8 | damage grows through a combo |
| Execute | Crit 4, Str 8 | extra damage to enemies below 30% HP |
| Bleed | Crit 4, Agi 8 | hits cause damage over time |
| Thorns | Guard 4, Vit 8 | reflect part of damage taken |
| Bulwark | Guard 4, Str 8 | short shield after each dash |
| Second Wind | Leech 4, Vit 8 | once per fight, heal when low |
| Bloodlust | Leech 4, Crit 4 | each kill adds a stacking damage bonus |
| Phantom Step | Dodge 4, Flurry 4 | dash passes through enemies untouched |
| Fortune | Plunder 4, Luck 8 | raises special-move chance |
| Momentum | Fury 4, Flurry 4 | faster combos |
| Executioner | Execute 6, Bleed 4 | kills below 15% HP are instant |
| Iron Will | Thorns 4, Second Wind 4 | cannot die from one hit above 50% HP |
| Bounty | Fortune 4, Plunder 6 | bonus XP and a small heal on kill streaks |

**Special moves** (cap 5, harder):

| Move | Unlocked by | What it does |
|---|---|---|
| Whirlwind | Crit 6, Flurry 6, Fury 4 | spin hitting every nearby enemy |
| Shockwave | Str 10, Guard 6, Bulwark 4 | ground slam knocking back the pack |
| Phantom Barrage | Agi 10, Dodge 6, Phantom Step 4 | burst of fast slashes with afterimages |
| Blood Rite | Leech 6, Bloodlust 4, Vit 8 | heavy strike that heals for the damage dealt |
| Shield Charge | Guard 6, Bulwark 4, Dodge 4 | shield dash bowling through enemies |
| Guillotine | Crit 8, Execute 6, Str 12 | one huge crit strike |
| Meteor Strike | Str 12, Luck 8, Fortune 4 | impact from above, area damage |
| Chain Lightning | Agi 8, Luck 8, Flurry 6 | arcs between enemies |
| Last Stand | Vit 12, Second Wind 4, Iron Will 4 | surge that fires more often at low HP |
| Time Slip | Dodge 8, Luck 8, Phantom Step 6 | brief slow-mo while slipping through enemies |
| Tempest | Whirlwind 4, Phantom Barrage 4 | moves that chain into each other |
| Cataclysm | Shockwave 4, Blood Rite 4 | slam that also heals per enemy hit |
| Storm | Tempest 3, Cataclysm 3 | full-screen cinematic finisher |

33 stats to start with.

## Making it feel infinite

Owner decision (2026-12-18): the tree is **handcrafted, never automatic**, and needs to be **extensive**. The infinite feel comes from:

- **Size:** a large authored table, growing with each update (add rows, no new code).
- **Points never run out:** +1 per level, no end, while the tree needs far more points than a player has for hours, so every build is a choice and respec is free.

## UI

- One scrolling list, newest unlock first, new stats glow. Each row: name, level (current/cap), one-line effect, +/- buttons. Moves get an icon.
- Nothing is shown about locked stats.
- Free "Respec all" button.

## Data and code

- One table in `index.html` (extending `DERIVED`): `id, name, cap, needs:{stat:level}, effect`, with moves flagged `move:true`.
- `unlocked()` and `enforceUnlocks()` become a loop that repeats until nothing changes (the relock cascade).
- Saved in the existing `S.stats` keyed by ID. A stat not in an old save reads as 0.
- Because depth is just table order, no tier field is stored.

## Constraints

- Super MVP: first the table and unlock loop for the stats that already have effects (Crit, Guard, Leech, plus Flurry and Dodge once combat supports them), then more rows as the combat plan lands.
- Many effects (dash, combo finish, wind-ups) only exist once `2026-12-18-combat-spectacle-design.md` is built. Moves are built with those phases.
- Numbers need playtesting.

## Risks

- A stat whose requirements sit on a long chain may be found only by a few players; fine, but a power spike deep in the tree needs balancing.
- A fixed table can feel finite: it has to be extensive and keep growing (see "Making it feel infinite").
- No hints may frustrate players. The only guidance is the glow and toast on unlock.

## Open questions

1. Is this starting table the right flavour? Which stats or moves would you change or add?
2. How large should the first full table be (the 33 here is a starting set)?
3. Should the list be sortable or pinnable once it gets long, or is newest-first enough?
4. Should moves fire only automatically, or also by tap?

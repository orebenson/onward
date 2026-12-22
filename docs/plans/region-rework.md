# Region rework plan

**Proposed (2026-12-22), plan only, nothing built.** The rules are in [Decided](../game-design.md#regions-and-fixed-enemy-stats), conflicts in [Open](../game-design.md#open), tickets in the [REG queue](../tickets.md#region-rework-queue). Every name, number and roster here is a working target.

**Road** · Nine regions, 25 areas, 25 km, then the World boss chapter, then ranks. "New" means art that does not exist yet.

| # | Region | Road | Areas | New areas |
|---|---|---|---|---:|
| 1 | Bandits | 0–2 km | Emerald Meadows, Blossom Vale | 0 |
| 2 | Goblin Warcamp | 2–4 km | Ember Woods, new | 1 |
| 3 | Thornwood | 4–7 km | Mire Hollow, new ×2 | 2 |
| 4 | Crypt | 7–10 km | Twilight Grotto, new ×2 | 2 |
| 5 | Frozen North | 10–13 km | Frostpeak, new ×2 | 2 |
| 6 | Sunken Coast | 13–16 km | Stormbreak Coast, The Sunken Crown, new | 1 |
| 7 | Cinder Wastes | 16–19 km | Amber Reach, Cinder Wastes, new | 1 |
| 8 | Underworld | 19–22 km | The Hollow Sun, new ×2 | 2 |
| 9 | Celestial Court | 22–25 km | Starfall Expanse, new ×2 | 2 |

**Repetition risk** · A biome now lasts 120 m. At 1 km the same scenery runs over eight times longer, about 55 s of walking plus fights. Before drawing 13 new areas, REG-02 tests one 1 km area. Cheap fixes come first: a palette shift or different part weights halfway through, or one landmark per area.

## Enemies per region

| # | Existing | New art needed |
|---|---|---:|
| 1 | Burrhog, Bandit Raider, Bandit Assassin, Briar Warden, Bandit Marksman, Bandit Bruiser | 0 |
| 2 | Goblin Scout, Goblin Archer, Goblin Shaman, Orc Warrior | 2 |
| 3 | Thorn Sentinel, Dire Wolf, *Thorn Elder*, *Root Ox* | 2 |
| 4 | Ghoul, Skeleton Guard | 4 |
| 5 | Rime Guard, Rime Archer, Frost Seer | 3 |
| 6 | Salt Imp, *Coil Archer*, *Reed Hydra*, *Reef Widow*, *Lantern Eel* | 1 |
| 7 | Ash Reaver, Fire Wisp, *Cinder Drake* | 3 |
| 8 | Hollow Strider | 5 |
| 9 | Sun Knight, Moon Duelist, *Bell Knight*, *Quarry Guard*, *Bronze Herald*, *Crown Sentinel*, *Astral Ram* | 0 |

Total 20 new enemies still to draw. *Italics* are today's greater enemies.

- **Region 1's new pair (REG-05).** The marksman is the region's only shooter: a slow, readable crossbow shot. The bruiser is its shield: a stolen cart wheel blocks between blows and swings aside when the club goes up. Both carry `combat.held`, so no distance spawns them until REG-03. See them at `?practice=bandit_marksman` and `?practice=bandit_bruiser`. Their unlocks and multipliers are placeholders for REG-01 and REG-03.
- **Greater enemies stay special.** They are about five hero heights and their hits need the lane. They keep spawning alone, once per 100 m, never in packs or swarms. Their higher multipliers (health 1.5, power 1.35) stay. They stop depending on chapter progress.
- **Signature slot.** Each area still needs a frequent large foe. Use the region's greater enemies there. Regions with none keep a boss rig at field size, as today.
- **Pack shortage.** Region 6 has only Salt Imp for packs and region 9 only two types. Region 6 needs a second new pack enemy, or fodder from older regions.
- **Art fit, checked by eye.** Hollow Strider is a horned demon, so it moved from Celestial Court to Underworld. Weak fits: Briar Warden and Burrhog are forest creatures, not bandits. Reed Hydra and Coil Archer look like swamp creatures. Quarry Guard is plain stone.
- **Fodder.** At most two types from older regions, with their original stats, only in packs or swarms.

## Starting stats

For a normal enemy with health and power multipliers of 1. Each type keeps its own multipliers from the manifest. "Today" is the current formula at the region's midpoint. "Smoothed" keeps the same first and last region with an even step.

| # | Today: health / damage / XP | Smoothed: health / damage / XP |
|---|---|---|
| 1 | 100 / 9 / 39 | 100 / 9 / 39 |
| 2 | 910 / 32 / 189 | 250 / 17 / 73 |
| 3 | 3,700 / 85 / 500 | 610 / 33 / 140 |
| 4 | 11,000 / 200 / 1,060 | 1,500 / 64 / 260 |
| 5 | 23,000 / 365 / 1,800 | 3,700 / 124 / 490 |
| 6 | 41,000 / 600 / 2,700 | 9,200 / 240 / 930 |
| 7 | 66,000 / 900 / 3,700 | 23,000 / 460 / 1,750 |
| 8 | 98,000 / 1,260 / 4,900 | 56,000 / 880 / 3,300 |
| 9 | 138,000 / 1,700 / 6,200 | 138,000 / 1,700 / 6,200 |

These are placeholders. REG-00 must settle three problems:

- **The today column is not gentle.** Region 2 has 9 times region 1's health. The smoothed column steps ×2.5 health, ×1.9 damage and ×1.9 XP each time, but makes regions 2–8 softer than today.
- **The numbers leave out** adaptive scaling, and route tiers (×1.5 health at 7 km, ×2.25 at 13.5 km, ×3.4 at 20 km).
- **Region 1 is too wide for one row.** Today health runs from 11 at the start to 103 at 1 km and 368 at 2 km. A fresh hero has 5 damage and 40 HP, so 100 health and 9 damage would break the [forgiving opening](../game-design.md#combat-and-the-opening). The three opening types need their own low fixed stats, near 10–40 health, 2–4 damage and 4–15 XP. Later types in the region rise towards the row.

**Gentle, as a test** · Entering a new region, its first common enemies take at most 1.5 times as long to kill as the last common enemies of the previous region, for a hero who fought all the way there.

**Hero XP (not decided)** · Each region gives more XP per kill than the last. No farming rule is needed because the road only goes forward. Past the first few levels, aim for steady levels at a similar number of kills each. REG-00 measures kills per km first.

## Bosses

Each area ends with a boss, plus one at 500 m into the two-area regions. Every spot is a multiple of 500 m, which the respawn and grave code relies on.

- Two-area regions: mini-bosses at +0.5 and +1 km, gate at +2 km.
- Three-area regions: mini-bosses at +1 and +2 km, gate at +3 km.
- Starting stats: mini-boss 3.5× health and 1.3× damage of its region row (today's boss multipliers), gate 6× and 1.6×.
- A living boss already blocks the road, so a gate needs no new lock or save field.
- After most boss deaths the 500 m replay is ordinary fights that give XP, not the previous boss again.

| # | Mini-boss | Mini-boss | Gate boss |
|---|---|---|---|
| 1 | Iron Boar | Gale Chimera | Ogre Brute |
| 2 | Siege Tortoise | Sunbreaker | Orc Warchief |
| 3 | Amber Stag | Mire King | Tempest Hydra |
| 4 | Bone Colossus | Thunder Revenant | Wraith Knight |
| 5 | Storm Roc | Frost Harrow | Dusk Wyrm |
| 6 | Reef Tyrant | Sky Manta | Abyss Leviathan |
| 7 | Dune Serpent | Cinder Basilisk | Ember Drake |
| 8 | Blood Harbinger | Rift Manticore | Eclipse Devourer |
| 9 | Prism Scorpion | Hollow Gaze | Veiled Seraph |

All 27 non-chapter bosses are used once. Weak fits: Gale Chimera, Tempest Hydra and Prism Scorpion. Boss size follows the manifest `unlock` distance today, so moving a boss also resizes it. Dusk Wyrm moves from 1 km to 13 km, which removes the early giant fight.

**Gate test** · Over at least 12 seeds, an on-curve hero loses the first try in most runs and the median win comes on try 2–5, with respec, gear or levels between tries. A strong, dodging player may win first time.

## Ranks

- After the World boss chapter region 1 returns as Veteran, then Ancient, and so on. Rank comes from distance, so it needs no save field unless the chapter grows later. REG-18 settles that.
- Each rank tints enemies, adds one region-wide buff and multiplies the whole table so the first region of a rank is one gentle step above the last one passed. With the smoothed table that is about ×3,400 health per rank.
- Beyond the named ranks, repeat the last name with a number.

## While only regions 1–2 are converted

- The first 4 km use regions. Beyond that the old enemies, biomes, bosses, chapters and scaling run as today. No flag or build step: the region table simply ends at 4 km.
- Without help the hero would hit a cliff at 4 km, where today's common foe has about 1,700 health. The old stat formulas therefore read a shorter distance, using one constant set in REG-01 so the first old enemy is about one gentle step above region 2. Bosses, chapters and gear keep real distance.
- Each later region extends the table and re-sets that constant. REG-20 deletes it.

# Region rework plan

**Proposed (2026-12-22), plan only, nothing built.** The rules are in [Decided](../game-design.md#regions-and-fixed-enemy-stats), conflicts in [Open](../game-design.md#open), tickets in the [REG queue](../tickets.md#region-rework-queue). Every name, number and roster here is a working target.

**Road** · Nine regions, 25 areas, 25 km, then the World boss chapter, then the [endless road](#endless-road). "New" means art that does not exist yet.

| # | Region | Road | Areas | New areas |
|---|---|---|---|---:|
| 1 | Bandits | 0–2 km | Emerald Meadows, Blossom Vale | 0 |
| 2 | Goblin Warcamp | 2–4 km | Ember Woods, Skullpike Camp | 0 |
| 3 | Thornwood | 4–7 km | Mire Hollow, Toadstool Deep, Briarheart | 0 |
| 4 | Crypt | 7–10 km | Twilight Grotto, Gravemoor, Ossuary Deep | 0 |
| 5 | Frozen North | 10–13 km | Frostpeak, Whalebone Bay, Jotun Hold | 0 |
| 6 | Sunken Coast | 13–16 km | Stormbreak Coast, The Sunken Crown, Siren Shallows | 0 |
| 7 | Cinder Wastes | 16–19 km | Amber Reach, Cinder Wastes, Slagworks | 0 |
| 8 | Underworld | 19–22 km | The Hollow Sun, Asphodel Fields, Pandemonium | 0 |
| 9 | Celestial Court | 22–25 km | Starfall Expanse, Sunspire Terraces, Orrery Heights | 0 |

**Repetition risk** · A biome used to last 120 m. At 1 km the same scenery runs over eight times longer, about 55 s of walking plus fights. Before drawing 13 new areas, REG-02 tests one 1 km area. Cheap fixes come first: a palette shift or different part weights halfway through, or one landmark per area.

**What REG-02 showed** · It does repeat. Judged from stills every 250 m, not from play.

- In Emerald Meadows the captures at 250, 500 and 750 m are hard to tell apart: same sky, sun, hills and oaks. Only the order of trees and gates changes. Blossom Vale is the same with one willow shape.
- Ember Woods holds up better over its 2 km, because its grove mixes three tree shapes.
- So variety comes from the number of grove and skyline shapes, not from length. New areas should list at least three grove shapes and two skylines.
- **Proposed fix, not built:** let an area change its part weights and shift its palette halfway, with one landmark near the middle. Try it on Emerald Meadows before REG-07.
- The large area foe repeated too: Iron Boar about 10 times in the first kilometre. REG-03 halved that.

**Skullpike Camp (REG-07)** · Region 2's second area, 3–4 km: a goblin stockade under a smoky, mustard and green sky, against the purple and orange of Ember Woods.

- Five new grove shapes (hide hut, stake wall, watchtower, skull totem, bonfire), a hilltop fort on the skyline and small bones at the road's edge. Any area can reuse them. Drifting embers and dust, plus fast yellow sparks blown forward.
- It plays the Goblin Warcamp music, so the music does not change at 3 km.
- Its large foe is Sunbreaker, the plan's second mini-boss here. REG-03 set its pool.
- No palette shift or single landmark: the first areas to have them are Thornwood's (REG-10a).
- The old loop is one area longer, so scenery past about 5 km moves. Saves store distance only and load as before.

**Gravemoor and Ossuary Deep (REG-11a)** · Region 4's second and third areas, 8–9 and 9–10 km. On the road since REG-11b, after Twilight Grotto.

- **Gravemoor:** a teal graveyard under a gutted cathedral. Headstones, iron fences with lamps, stone mourners. Halfway it turns to blue moonlight. Landmark: a lit mausoleum.
- **Ossuary Deep:** burial tiers in plum and candle amber. Skull walls, open coffins, candelabra. Halfway the fires turn to green soulfire. Landmark: a giant ribcage.
- Both play the Crypt music.

**Thornwood's new areas (REG-10a)** · On the road since REG-10b, after Mire Hollow.

- **Toadstool Deep, 5–6 km.** Giant mushrooms, lamp caps, mossy root arches and hollow stumps. Red caps turn violet and mint halfway. Landmark: a toadstool house with lit windows.
- **Briarheart, 6–7 km.** Thorn brambles, giant roses and ruins held up by canes. Red roses turn pale halfway. Landmark: a thorned tree with a cracked heart.
- Both have their own skyline, road-edge detail and ambient motes, and play Thornwood's music.

**Whalebone Bay and Jotun Hold (REG-12a)** · Region 5's second and third areas, 11–12 and 12–13 km after Frostpeak. Both play the Frozen North music. On the road since REG-12b.

- Whalebone Bay is a frozen bay at dawn: whale ribs, longships caught in the ice, pressure ridges and fish racks, with icebergs behind. The light turns to dusk halfway. Its landmark is a whale's skull with a lantern in the eye.
- Jotun Hold lies under a green aurora that turns violet halfway: stave halls, rune stones, blue fires and a toppled giant's head. Its landmark is a stone king leaning on his sword.

**Siren Shallows (REG-13a)** · Region 6's third area, 15–16 km after The Sunken Crown. It plays the Sunken Coast music. On the road since REG-13b.

- A coral reef at sunset, warm against the two dark blue areas before it: sea fans, tube coral, anchors and broken galleons, with wrecks and sea arches behind and shells along the road. Halfway it turns to glowing night blue. Its landmark is a giant clam holding a pearl.

**Slagworks (REG-14a)** · Region 7's third area, 18–19 km after Cinder Wastes. It plays the Cinder Wastes music. On the road since REG-14b.

- A foundry at night: blast furnaces, a crane pouring melt, giant anvils, chains and heaps of cooled glass. Slate blue against molten amber, so it stands apart from the red of Cinder Wastes.
- Halfway the fires turn copper green. Its landmark is a great crucible held up by two iron smiths.

**Asphodel Fields and Pandemonium (REG-15a)** · Region 8's second and third areas, 20–21 km and 21–22 km after The Hollow Sun. They play the Underworld music. On the road since REG-15b.

- Asphodel Fields is the quiet one: tall white flowers of the dead, trees of reaching hands, weeping stone heads and curtained standing stones under lilac hills. Halfway it turns blood pink. Its landmark is a chained three-headed hound.
- Pandemonium is the devils' city: crooked lit towers, gates carved as mouths, hanging cages, spiked wheels and great scales, violet and gold. Halfway the light turns brimstone green. Its landmark is an empty horned throne.

**Sunspire Terraces and Orrery Heights (REG-16a)** · Region 9's second and third areas, 23–24 km and 24–25 km after Starfall Expanse. They play the Celestial Court music. On the road since REG-16b. The region has all its enemies already, so none were drawn.

- Sunspire Terraces is the sun's half of the court: pale marble and gold, with halo arches, winged guards, sundials, cloud trees and pillars holding a small sun, under a domed palace. Halfway the marble turns moonlit blue. Its landmark is a great bell carried by its own wings.
- Orrery Heights is the moon's half: teal night, with armillary spheres, moon gates, telescopes, star charts and hung crescents, under open observatories and a ringed planet. Halfway it turns violet with candle-gold light. Its landmark is a kneeling titan holding up the orrery.

## Enemies per region

| # | Existing | New art needed |
|---|---|---:|
| 1 | Burrhog, Bandit Raider, Bandit Assassin, Briar Warden, Bandit Marksman, Bandit Bruiser | 0 |
| 2 | Goblin Scout, Goblin Archer, Goblin Shaman, Orc Warrior, Goblin Sapper, Goblin Outrider | 0 |
| 3 | Thorn Sentinel, Dire Wolf, Sporecap Hermit, Snapvine, *Thorn Elder*, *Root Ox* | 0 |
| 4 | Ghoul, Skeleton Guard, Crypt Bat, Gravedigger, Candle Wight, Pallbearer | 0 |
| 5 | Rime Guard, Rime Archer, Frost Seer, Glacier Lynx, Tusk Harpooner, Hoar Yeti | 0 |
| 6 | Salt Imp, Reef Nipper, *Coil Archer*, *Reed Hydra*, *Reef Widow*, *Lantern Eel* | 0 |
| 7 | Ash Reaver, Fire Wisp, Soot Salamander, Slag Slinger, Kiln Golem, *Cinder Drake* | 0 |
| 8 | Twinmaw Hound, Dirge Moth, Pitfork Fiend, Gibbet Crawler, Gorge Devil, Hollow Strider | 0 |
| 9 | Sun Knight, Moon Duelist, *Bell Knight*, *Quarry Guard*, *Bronze Herald*, *Crown Sentinel*, *Astral Ram* | 0 |

No new enemies are left to draw for these rows. *Italics* are today's greater enemies.

- **Region 1's new pair (REG-05).** The marksman is the region's only shooter: a slow, readable crossbow shot. The bruiser is its shield: a stolen cart wheel blocks between blows and swings aside when the club goes up. In play since REG-03. See them at `?practice=bandit_marksman` and `?practice=bandit_bruiser`.
- **Region 2's new pair (REG-06).** The sapper is its bomber: a long fuse, then the bomb goes off in front of him and he dies with it, giving no XP. Kill him first or dodge. The outrider is its cavalry: a lancer on a war badger that rears, then lunges with the point level. In play since REG-03. See them at `?practice=goblin_sapper` and `?practice=goblin_outrider`.
- **Region 3's new pair (REG-10a).** The hermit is its caster: a toadstool elder who raises a spore lantern, then sweeps it down and the spell leaves the light. The snapvine is its bruiser: a walking flytrap whose neck coils back with the trap open, then whips forward. It bites faster when hurt. In play since REG-10b. See them at `?practice=sporecap_hermit` and `?practice=snapvine`.
- **Region 4's new four (REG-11a).** In play since REG-11b with the multipliers they were drawn with. See them at `?practice=<id>`.
  - `crypt_bat`: the quick one. It hovers, rears, then dives behind its skull mask. Light and frail, meant for packs and swarms.
  - `gravedigger`: plain melee. He hauls the shovel back over his hood, then brings it down.
  - `candle_wight`: the caster. It draws its censer back and flings soulfire.
  - `pallbearer`: the shield. A coffin lid covers him between blows and swings aside when the headstone hammer goes up.
- **Region 5's new three (REG-12a).** The Glacier Lynx is the fast pack foe: it sinks back, then springs with claws and ice sabres. The Tusk Harpooner lifts his point, then charges behind it. The Hoar Yeti is the slow heavy: both ice fists go up over the horns, then down. In play since REG-12b with the multipliers they were drawn with. See them at `?practice=glacier_lynx`, `?practice=tusk_harpooner` and `?practice=hoar_yeti`.
- **Region 6's new foe (REG-13a).** The Reef Nipper is the region's second pack enemy, at 0.8 health as [the test asks](#gentle-test): a land shark pup that rears with its jaws wide, then lunges and bites. In play since REG-13b with the multipliers it was drawn with. See it at `?practice=reef_nipper`.
- **Region 7's new three (REG-14a).** In play since REG-14b with the multipliers they were drawn with. See them at `?practice=<id>`.
  - `soot_salamander`: the fast pack foe. It rears with the jaw open, then whips forward and bites.
  - `slag_slinger`: the shooter. A mole smelter tips his ladle back, then throws the melt.
  - `kiln_golem`: the slow heavy. The anvil goes up over its chimney, then drops.
- **Region 8's new five (REG-15a).** In play since REG-15b with the multipliers they were drawn with. See them at `?practice=<id>`. The first three are light enough for the first area (0.85, 0.8 and 1.0 health).
  - `twinmaw_hound`: the fast pack foe. Both heads rear back, then bite one over the other.
  - `dirge_moth`: the shooter, and it flies. A death's-head moth swings a censer and throws its pink smoke.
  - `pitfork_fiend`: the ordinary fighter. A small devil heaves up a long trident, then stabs.
  - `gibbet_crawler`: a gallows cage on iron legs. The ghost inside reaches out through the bars and rakes down.
  - `gorge_devil`: the slow heavy. His stomach mouth opens as the cleaver goes up behind his horns.
- **Greater enemies stay special.** They are about five hero heights and their hits need the lane. They keep spawning alone, once per 100 m, never in packs or swarms. Their higher multipliers (health 1.5, power 1.35) stay. They stop depending on chapter progress.
- **Signature slot.** Each area still needs a frequent large foe. Use the region's greater enemies there. Regions with none keep a boss rig at field size, as today.
- **Pack shortage.** Region 9 has only two types for packs, like region 6. Both take fodder from the region before.
- **Art fit, checked by eye.** Hollow Strider is a horned demon, so it moved from Celestial Court to Underworld. Weak fits: Briar Warden and Burrhog are forest creatures, not bandits. Reed Hydra and Coil Archer look like swamp creatures. Quarry Guard is plain stone.
- **Fodder.** At most two types from older regions, with their original stats, only in packs or swarms.

### Give a new enemy or boss its region

Owner, 2026-12-22. Do all four for new art, in the same ticket.

1. **Theme fit.** Pick the region whose [theme](#regions) it belongs to by eye, and write its number as `combat.region` in its rig.json.
2. **Roster slot.** Say what it adds to that row of the table above (pack, shooter, caster, shield, slow heavy, large foe or boss) and add its name to the row.
3. **Pool or boss schedule.** In a converted region, add an ordinary or large foe to the region's `foes` in `REGIONS` and set `unlock` to its first distance: for an ordinary foe the `from` of its first `REGION_POOLS` stretch, for a large one its `GREATER_FOES` entry. A boss goes in the region's `bosses` at its crossing, with `unlock` equal to it.
4. **`held` until then.** A region not in `REGIONS` yet lists nothing: set `"held": true`, and the ticket that converts the region removes it and does step 3.

The `smoke` scenario checks every non-chapter enemy: it has a region, a converted region lists it (and no other does), its pools hold only their own region's types (fodder and swarms may be older), and nothing else is listed. It cannot check theme fit, or `held` in an unconverted region, where older art still walks the old road.

### Who walks where in regions 1–2

In the game since REG-03 (`REGION_POOLS` in [enemies.js](../../src/game/enemies.js)). The mix is proposed, not confirmed.

| From | Full strength | Fodder | Swarms, from 1.5 km | Large foe |
|---|---|---|---|---|
| 0 m, Emerald Meadows | Burrhog, Bandit Raider, Briar Warden | none | none | Iron Boar |
| 1,000 m, Blossom Vale | Bandit Assassin, Bandit Marksman | the opening three | none | Siege Tortoise |
| 1,500 m | the same, plus Bandit Bruiser half the time | the opening three | Burrhog, Bandit Assassin | Siege Tortoise |
| 2,000 m, Ember Woods | Goblin Scout, Goblin Archer | Burrhog, Bandit Raider | Goblin Scout | Amber Stag |
| 2,500 m | the same, plus Goblin Sapper | Burrhog, Bandit Raider | Goblin Scout | Amber Stag |
| 3,000 m, Skullpike Camp | Goblin Sapper, Goblin Shaman, Orc Warrior, Goblin Outrider | Burrhog, Bandit Raider | Goblin Scout | Sunbreaker |
| 3,500 m | Goblin Shaman, Goblin Outrider, Orc Warrior half the time | Burrhog, Bandit Raider | Goblin Scout | Sunbreaker |

- **Fodder** is 35% of the followers in a pack, about a fifth of ordinary foes. It never comes alone or as an elite.
- **Help** called by a boss or a Summoner elite comes from the swarm column. Before 1.5 km that is Burrhog, joined by Bandit Assassin from 1 km.
- **Large foes** come once per 200 m here and once per 100 m past 4 km, as before.
- The area name, music and large foe change 20 m after the boundary, in the middle of the scenery blend. The pools change on it.
- The Rime Guard and Rime Archer at 900 m are gone until region 5. [Region 3](#region-3-thornwood-in-the-game), [region 4](#region-4-crypt-in-the-game), [region 5](#region-5-frozen-north-in-the-game), [region 6](#region-6-sunken-coast-in-the-game), [region 7](#region-7-cinder-wastes-in-the-game) and [region 8](#region-8-underworld-in-the-game) have their own tables, and so has [region 9](#region-9-celestial-court-in-the-game). The chapter past them uses the old area pools.

### What is active in each region

In the game since REG-08 (`effects` and `affixes` in `REGIONS`, [enemies.js](../../src/game/enemies.js)). An effect starts at its metre and stays on for the rest of the road. The starting metres are the ones the game had before, still proposed.

| Effect | 1 Bandits, 0–2 km | 2 Goblin Warcamp, 2–4 km | 3 Thornwood, 4–7 km | 4 Crypt, 7–10 km | 5 Frozen North, 10–13 km | 6 Sunken Coast, 13–16 km | 7 Cinder Wastes, 16–19 km | 8 Underworld, 19–22 km | 9 Celestial Court, 22–25 km | Chapter, from 25 km |
|---|---|---|---|---|---|---|---|---|---|---|
| Elites, 12% of full-strength spawns | from 700 m | all | all | all | all | all | all | all | all | all |
| Abilities per elite | 1 | 2 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| Boss plate | from 1 km, its boss included | all | all | all | all | all | all | all | all | all |
| Blood Moon, first after 90 s | from 1 km | all | all | all | all | all | all | all | all | all |
| Swarms, 15% of waves | from 1.5 km | all | all | all | all | all | all | all | all | all |
| Heavies, every third blow of elites and bosses | from 1.5 km, so first at the 2 km gate | all | all | all | all | all | all | all | all | all |
| Boss calls 3 helpers at half health | from 1.5 km, so first at the 2 km gate | all | all | all | all | all | all | all | all | all |
| Chill, Mire, Burn, Eclipse | none | none | Mire in Mire Hollow | none | Chill in Frostpeak | none | Burn in Cinder Wastes | Eclipse in The Hollow Sun | none | each in its own area, 120 m at a time |

- **The one change in play:** elites carry two abilities from 2 km, not 3 km (owner confirmed), so the count is the same across a region.
- **Measured:** whole campaigns past 4 km against main, four heroes, 12 seeds each. Nobody died to ordinary foes or elites between 2 and 3 km before or after. Levels at 2, 3 and 4 km stay within one, and kill times on that kilometre within 0.2 s.
- **The 4 km gate** stops about a third of heroes who never dodge: 17 of 48 runs gave up there, before and after this change.
- **Area effects** belong to one named area each: Mire Hollow in region 3 (Mire), Frostpeak in 5 (Chill), Cinder Wastes in 7 (Burn) and The Hollow Sun in 8 (Eclipse). The other areas of those regions have none. Like the area name, they switch 20 m after the boundary.
- **Blood Moon** can still be up after a death sets the hero back below 1 km. It then runs out as usual.
- The Bestiary names the region and gate of each region boss.

### Region 3, Thornwood, in the game

Since REG-10b. The mix is the agent's choice, not confirmed. Effects are [above](#what-is-active-in-each-region).

| From | Full strength | Swarms |
|---|---|---|
| 4,000 m, Mire Hollow | Dire Wolf two times in three, Thorn Sentinel | Dire Wolf |
| 5,000 m, Toadstool Deep | Sporecap Hermit, Dire Wolf, Thorn Sentinel | Dire Wolf |
| 5,500 m | Sporecap Hermit, Thorn Sentinel | Dire Wolf |
| 6,000 m, Briarheart | Snapvine, Thorn Sentinel, Sporecap Hermit | Dire Wolf |
| 6,500 m | Snapvine half the time, Thorn Sentinel, Sporecap Hermit | Dire Wolf |

- **Fodder** is Goblin Scout and Goblin Archer, with their region 2 stats.
- **Root Ox and Thorn Elder** take turns once per 100 m, instead of a large area foe.

| At | Boss | Health | Damage | XP | First-try wins, `person` | By the third | Median try |
|---|---|---:|---:|---:|---:|---:|---:|
| 5 km | Amber Stag | 3,509 | 156 | 2,723 | 31 of 36 | 36 | 1 |
| 6 km | Mire King | 3,509 | 156 | 2,723 | 33 of 36 | 36 | 1 |
| 7 km, gate | Tempest Hydra | 9,000 | 460 | 4,392 | 21 of 36 | 29 | 1 |

- **The gate was softened** as at 4 km. The formula gives 14,152 health and 799 damage, which stopped 4 of 12 human-like runs for good. 10,000 and 560 still stopped 4 of 36. Now none stop. A well-levelled hero often wins first time and an under-levelled one needs several tries, so the median misses the 2 to 5 of the gate test. The 4 km gate stays harder: 12 of 36 first tries.
- **Other heroes at the gate, 12 seeds, first try then by the third:** dodges half 8, 11. Dodges everything 12, 12. No points or gear 5, 8. `tank` and `power` 11, 12. Never dodges 4, 8, and 3 of the 12 never win.
- **Both mini-bosses are easy**, like those of region 2.
- **Gentle test passes.** Seconds to kill an ordinary foe in the 500 m before and after: at 4 km 2.41 and 2.43 (`person`), 1.31 and 1.36 (dodges half). At 7 km 1.93 and 1.83, 1.34 and 1.44. The largest step at 7 km is ×1.41, for `power`. The old road climbs faster after that: 2.75 and 2.22 from 7.5 km.
- **Level at 7 km** is 61 for the hero who dodges half and 73 for `person` (target 73).

### Region 4, Crypt, in the game

Since REG-11b. The mix is the agent's choice, not confirmed. Effects are [above](#what-is-active-in-each-region).

| From | Full strength | Large foe |
|---|---|---|
| 7,000 m, Twilight Grotto | Ghoul two times in three, Crypt Bat | Prism Scorpion |
| 7,500 m | Crypt Bat, Ghoul, Skeleton Guard | Prism Scorpion |
| 8,000 m, Gravemoor | Gravedigger, Candle Wight, Ghoul | Blood Harbinger |
| 8,500 m | Gravedigger, Candle Wight, Skeleton Guard | Blood Harbinger |
| 9,000 m, Ossuary Deep | Pallbearer, Skeleton Guard, Candle Wight | Bone Colossus |
| 9,500 m | Pallbearer half the time, Skeleton Guard, Candle Wight | Bone Colossus |

- **Swarms** are Crypt Bats. **Fodder** is Dire Wolf and Thorn Sentinel, with their region 3 stats.
- **No greater enemies** live here, so a large area foe comes once per 200 m.

| At | Boss | Health | Damage | XP | First-try wins, `person` | By the third | Median try |
|---|---|---:|---:|---:|---:|---:|---:|
| 8 km | Bone Colossus | 6,050 | 236 | 3,932 | 36 of 36 | 36 | 1 |
| 9 km | Thunder Revenant | 6,100 | 221 | 3,965 | 35 of 36 | 36 | 1 |
| 10 km, gate | Wraith Knight | 14,000 | 650 | 5,824 | 21 of 36 | 31 | 1 |

- **The gate was softened** as at 4 and 7 km. The formula gives 22,400 health and 1,126 damage, which stopped 4 of 12 human-like runs for good, and only 3 won by the third try. Now none stop, in 8 tries at most. It is as hard as the 7 km gate for that hero and, like it, misses the median of 2 to 5 tries.
- **Other heroes at the gate, 12 seeds, first try then by the third:** no points or gear 7, 12. Dodges half, dodges everything, `tank` and `power` 12, 12. Never dodges 6 of the 7 who got there, and the last on try 6. The other 5 stopped at the 7 km gate.
- **Both mini-bosses are easy**, like those before.
- **Wraith Knight keeps his four hero heights**, so he stands lower than the two mini-bosses before him, which reach six. His size is authored with his attacks.
- **Gentle test passes.** Seconds to kill an ordinary foe in the 500 m before and after: at 7 km 1.92 and 1.95 (`person`), 1.36 and 1.37 (dodges half). At 10 km 2.63 and 2.42, 1.68 and 1.37. The largest step is ×1.39 at 7 km, for no points or gear. From 10.5 km the old road takes 3.15 and 1.98.
- **Level at 10 km** is 87 for the hero who dodges half and 108 for `person` (target 109).

### Region 5, Frozen North, in the game

Since REG-12b. The mix is the agent's choice, not confirmed. Effects are [above](#what-is-active-in-each-region).

| From | Full strength | Large foe |
|---|---|---|
| 10,000 m, Frostpeak | Rime Archer, Frost Seer, Glacier Lynx | Frost Harrow |
| 10,500 m | Glacier Lynx, Rime Archer, Rime Guard | Frost Harrow |
| 11,000 m, Whalebone Bay | Tusk Harpooner, Glacier Lynx, Frost Seer | Abyss Leviathan |
| 11,500 m | Tusk Harpooner, Rime Guard, Rime Archer | Abyss Leviathan |
| 12,000 m, Jotun Hold | Hoar Yeti, Rime Guard, Frost Seer | Ogre Brute |
| 12,500 m | Hoar Yeti half the time, Tusk Harpooner, Rime Guard | Ogre Brute |

- **Swarms** are Glacier Lynxes. **Fodder** is Ghoul and Skeleton Guard, with their region 4 stats. **No greater enemies** live here.

| At | Boss | Health | Damage | First-try wins, `person` | By the third | Median try |
|---|---|---:|---:|---:|---:|---:|
| 11 km | Storm Roc | 10,285 | 223 | 12 of 12 | 12 | 1 |
| 12 km | Frost Harrow | 10,370 | 287 | 10 of 12 | 12 | 1 |
| 13 km, gate | Dusk Wyrm | 24,000 | 840 | 7 of 12 | 9 | 1 |

- **The gate was softened** in the same proportion as at 10 km. The formula gives 38,080 health and 1,457 damage. No human-like run stops there, in 6 tries at most. Like the 10 km gate it misses the median of 2 to 5 tries.
- **Other heroes at the gate, 12 seeds.** Dodges half: 12 first-try wins. Never dodges: all 7 who got there won first time, the other 5 stopped at the 7 km gate. **No points or gear: 10 of 12 stop there for good.** The 10 km gate let that hero through. Not softened further, because it is already easy for heroes who spend points.
- **Dusk Wyrm keeps its five hero heights**, below the six of the two mini-bosses before it.
- **Gentle test passes.** Seconds to kill an ordinary foe in the 500 m before and after: at 10 km 2.62 and 3.30 (`person`, ×1.26), 1.68 and 1.40 (dodges half). At 13 km 3.74 and 3.67, 1.54 and 1.41. The largest step is ×1.15 at 13 km and ×1.26 at 10 km over all four heroes. From 13.5 km the old road takes 4.43 and 1.58.
- **Level at 13 km** is 111 for the hero who dodges half and 143 for `person` (target 128).

### Region 6, Sunken Coast, in the game

Since REG-13b. The mix is the agent's choice, not confirmed. Effects are [above](#what-is-active-in-each-region).

| From | Full strength |
|---|---|
| 13,000 m, Stormbreak Coast | Reef Nipper two times in three, Salt Imp |
| 13,500 m | Reef Nipper, Salt Imp |
| 14,000 m, The Sunken Crown | Salt Imp, Reef Nipper |
| 14,500 m | Salt Imp two times in three, Reef Nipper |
| 15,000 m, Siren Shallows | Reef Nipper, Salt Imp |
| 15,500 m | Salt Imp two times in three, Reef Nipper |

- **Only two ordinary types** live here, so the areas differ by scenery, bosses and mix. **Swarms** are Reef Nippers. **Fodder** is Rime Archer, the region's only ordinary shooter, and Tusk Harpooner, with their region 5 stats.
- **Large foes** are the greater enemies: Reed Hydra, Coil Archer, Reef Widow and Lantern Eel, one per 100 m, now with this region's stats.

| At | Boss | Health | Damage | First-try wins, `person` | By the third | Median try |
|---|---|---:|---:|---:|---:|---:|
| 14 km | Reef Tyrant | 17,545 | 283 | 2 of 12 | 8 | 2.5 |
| 15 km | Sky Manta | 17,545 | 389 | 4 of 12 | 8 | 2.5 |
| 16 km, gate | Abyss Leviathan | 20,000 (17,000 since REG-21) | 550 (490) | 4 of 12 | 9 | 2.5 |

- **The gate was softened, further than the others.** The formula gives 70,760 health and 1,989 damage. In the proportion of the 13 km gate (44,500 and 1,150) 11 of 12 human-like runs stopped there for good. At 26,000 and 650 the first six runs needed 5 tries at the median and 12 at most. Now none stops, in 8 tries at most, and the gate test passes. XP is unchanged.
- **Other heroes at the gate, 12 seeds.** Dodges half: 12 first-try wins. Never dodges: all 7 who got there won first time, the other 5 stopped at the 7 km gate. No points or gear: all 12 stop at the 13 km gate, so none gets here.
- **Gentle test passes.** Seconds to kill an ordinary foe in the 500 m before and after 13 km: 3.68 and 3.78 (`person`, ×1.03), 1.54 and 1.19 (dodges half, ×0.77).
- **Into the old road at 16 km** it is 3.76 and 5.48 (`person`, ×1.46), 1.07 and 1.58 (dodges half, ×1.48). That is close to the limit of 1.5, because the loop now opens with its tougher types.
- **Level at 16 km** is 128 for the hero who dodges half and 164 for `person` (target 147).

### Region 7, Cinder Wastes, in the game

Since REG-14b. The mix is the agent's choice, not confirmed. Effects are [above](#what-is-active-in-each-region).

| From | Full strength |
|---|---|
| 16,000 m, Amber Reach | Soot Salamander, Fire Wisp |
| 16,500 m | Soot Salamander two times in three, Fire Wisp |
| 17,000 m, Cinder Wastes | Slag Slinger, Ash Reaver, Soot Salamander |
| 17,500 m | Ash Reaver, Slag Slinger, Fire Wisp |
| 18,000 m, Slagworks | Kiln Golem, Ash Reaver, Soot Salamander |
| 18,500 m | Kiln Golem two times in four, Ash Reaver, Slag Slinger |

- **Swarms** are Soot Salamanders. **Fodder** is Salt Imp and Reef Nipper, with their region 6 stats. The **large foe** is the greater enemy Cinder Drake, one per 100 m, now with this region's stats.

| At | Boss | Health | Damage | First-try wins, `person` | Median try |
|---|---|---:|---:|---:|---:|
| 17 km | Dune Serpent | 29,645 | 487 | 12 of 12 | 1 |
| 18 km | Cinder Basilisk | 29,890 | 456 | 12 of 12 | 1 |
| 19 km, gate | Ember Drake | 118,580 | 2,654 | 11 of 12, the other on try 4 | 1 |

- **The gate was not softened in REG-14b** ([retuned since](#gates-at-10-13-16-and-19-km-retuned)). It was the first gate to keep the formula. It is still easier than the gate test asks: at 70,000 and 1,600 all 12 won first time.
- **The `person` hero was wrong before this ticket.** It stopped spending once its four basic stats were full, at about level 80, so half its points lay unused at 16 km. With that fault nobody got past region 7, even at 4,500 health and 115 damage with softer bosses. It now goes on to whichever open stat has the least points, and all 12 runs finish.
- **So the earlier gates are probably too soft.** The 10, 13 and 16 km gates were tuned with the faulty hero. The corrected one wins 11, 12 and 12 of 12 first tries there, and every mini-boss from 11 km first time. [Retuned in BUG-20](#gates-at-10-13-16-and-19-km-retuned).
- **Other heroes at the gate, 12 seeds.** Dodges half: 12 first-try wins. Never dodges: all 11 who got there won first time, the other stopped at the 7 km gate.
- **Gentle test passes.** Seconds to kill an ordinary foe in the 500 m before and after 16 km: 1.38 and 1.53 (`person`, ×1.11), 1.00 and 1.11 (dodges half, ×1.11), 1.11 and 1.27 (never dodges, ×1.14).
- **Into the old road at 19 km** it is 1.18 and 1.42 (dodges half, ×1.20), 1.27 and 1.47 (never dodges, ×1.16).
- **Level at 19 km** is 198 for the hero who dodges half and 216 for `person` (target 162).

### Region 8, Underworld, in the game

Since REG-15b. The mix is the agent's choice, not confirmed. Effects are [above](#what-is-active-in-each-region).

| From | Full strength |
|---|---|
| 19,000 m, The Hollow Sun | Twinmaw Hound, Dirge Moth, Pitfork Fiend |
| 19,500 m | Pitfork Fiend two times in four, Twinmaw Hound, Dirge Moth |
| 20,000 m, Asphodel Fields | Gibbet Crawler, Dirge Moth, Twinmaw Hound |
| 20,500 m | Gibbet Crawler, Hollow Strider, Pitfork Fiend |
| 21,000 m, Pandemonium | Gorge Devil, Hollow Strider, Dirge Moth |
| 21,500 m | Gorge Devil two times in four, Hollow Strider, Gibbet Crawler |

- **Swarms** are Twinmaw Hounds. **Fodder** is Soot Salamander and Ash Reaver, with their region 7 stats.
- **Large foes**, one per 200 m, are Eclipse Devourer, Rift Manticore and Blood Harbinger, by area. The region has no greater enemy. Blood Harbinger also stands in Gravemoor. The unused boss rigs are the giants with scripted spells, which do not suit field size.

| At | Boss | Health | Damage | First-try wins, `person` | Median try |
|---|---|---:|---:|---:|---:|
| 20 km | Blood Harbinger | 50,630 | 554 | 12 of 12 | 1 |
| 21 km | Rift Manticore | 50,630 | 554 | 12 of 12 | 1 |
| 22 km, gate | Eclipse Devourer | 315,000 | 20,500 | 6 of 12 | 2, at most 9 |

- **The gate is harder than the formula,** which gives 202,520 health and 3,019 damage. BUG-21, BUG-27 and BUG-34 [retuned it](#22-km-gate-slightly-harder), and the bullets below are from before that. All 35 heroes who got there won first time on those. XP is unchanged.
- **The gate test passes for `person`.** Seven of 12 win by try 3 and all win. First tries won, then median and most tries, 12 seeds each:

| Health, damage | `person` | Dodges half | Never dodges |
|---|---|---|---|
| 420,000, 14,000 | 8, 1, 2 | not run | not run |
| 420,000, 18,000 | 6, 1.5, 7 | 8, 1, 10 | 3 of 11, 2, 11 |
| **420,000, 23,400** | 0, 3, 11 | 8, 1, 14 | stopped before a result |
| 520,000, 18,500 | 7, 1, 5 | 8, 1, 12 | 8 of 11, 1, 12 |
| 650,000, 14,000 | 10, 1, 4 | 8, 1, 9 | 9 of 11, 1, 10 |

- **Damage decides it, not health.** In sweeps of 6 saved `person` heroes, damage 27,000 left one hero stuck, and up to twice the health changed little.
- **Under-levelled heroes suffered** until BUG-21. Eight of 12 half-dodging heroes arrive near level 245 and win first time. The other four need 12 to 14 tries, and one of them was still stuck after 12.
- **Gentle test passes.** Seconds to kill an ordinary foe in the 500 m before and after 19 km: 1.65 and 1.73 (`person`, ×1.05), 1.18 and 1.45 (dodges half, ×1.23), 1.72 and 1.60 (never dodges, ×0.93).
- **Into the old road at 22 km** it is 1.36 and 1.30 (`person`, ×0.96), 1.31 and 1.02 (dodges half, ×0.78), 1.16 and 1.01 (never dodges, ×0.87). Measured with the formula's gate.
- **Level at 22 km** is 245 for the hero who dodges half and 282 for `person` (target 190).

### Region 9, Celestial Court, in the game

Since REG-16b. The mix is the agent's choice, not confirmed. No area effect covers it.

| From | Full strength |
|---|---|
| 22,000 m, Starfall Expanse | Moon Duelist two times in three, Sun Knight |
| 23,000 m, Sunspire Terraces | Sun Knight, Moon Duelist |
| 24,000 m, Orrery Heights | Sun Knight two times in three, Moon Duelist |

- **Swarms** are Moon Duelists. **Fodder** is Twinmaw Hound and Dirge Moth, with their region 8 stats.
- **Greater enemies**, one per 100 m, are Quarry Guard, Bell Knight, Bronze Herald, Crown Sentinel and Astral Ram, as before. They take the large foe's place. Sunspire Terraces and Orrery Heights name Sunbreaker and Prism Scorpion as large foes, but greater enemies also fill the chapter, so nobody meets them there today.

| Boss | Health | Damage | XP |
|---|---|---|---|
| 23 km, Prism Scorpion | formula | formula | formula |
| 24 km, Hollow Gaze | formula | formula | formula |
| 25 km, Veiled Seraph, gate | 1,180,000 | 41,000 | 18,816 |

- **The gate narrowly misses its test** (BUG-23). Over 12 seeds `person` won 6 first tries, the others needed 2 to 5, and one was stuck after 12. Heroes who dodge half won all 12 first tries. The 12 seeds reused 5 saved heroes per type, so they are not 12 different heroes.
- **How it was tuned.** Times the formula (313,600 health, 3,395 damage), 5 heroes per type: up to 6× damage nobody dies. At 12× damage, 3× health is soft (3 of 5 first tries), 4.5× leaves 2 `person` heroes stuck after 12 tries and 6× none, with a median of 5. From 18× damage results no longer change, so one hit kills, and 2 to 3 of 5 get stuck at 3× health.
- **23 and 24 km** use the formula, and all 5 of each type won first time.
- **Gentle.** Seconds to kill go from 1.23 to 0.92 for heroes who dodge half and from 1.42 to 1.33 for `person`.
- **Levels** near 24.5 km are about 308 for `person` and 258 for those who dodge half, above the target of 210.
- **One of 6 heroes of each type** never passed the 22 km gate (BUG-21) and is not counted here.
- **Load bug fixed.** A hero wearing a chapter weapon, such as Quarry Guard's, could not load the save and saw nothing drawn.

### Gates at 10, 13, 16 and 19 km, retuned

Since BUG-20 (2026-12-23). These values replace the gate rows in the region tables above. XP is unchanged. Tries to win for each seed that arrived, from one full-road run of 12 seeds:

| Gate | Health, damage before | Now | `person`, median and most | Dodges half, median and most |
|---|---|---|---|---|
| 10 km, Wraith Knight | 14,000, 650 | 21,000, 9,100 | 5.5, 11 at 24,500 health | 2, 8 at 24,500 health |
| 13 km, Dusk Wyrm | 24,000, 840 | 52,800, 10,000 | 2, 7 | 1, 5 |
| 16 km, Abyss Leviathan | 17,000, 490 | 102,000, 2,940 | 1, 2 | 1, 1 |
| 19 km, Ember Drake | 118,580, 2,654 | 83,000, 6,600 | 1, 8 | 1, 2 |

- **Only 13 km passes.** Nobody of these two heroes was stuck at any of the four, but 16 and 19 km are still soft. BUG-22 follows up.
- **10 km at 21,000 health, 12 seeds (BUG-21's run, 2026-12-23).** `person` wins in a median of 2 tries, 10 at most, but one of 12 stays stuck. Dodging half: 4 and 10, nobody stuck. Never dodging: 6 of 12 stay stuck.
- **10 km was lowered after that run,** because 24,500 health was too hard. At 21,000 six saved `person` heroes needed 1, 1, 1, 8, 1 and 1 tries, and six who dodge half 4, 1, 1, 1, 12 and 1.
- **Never dodging now stops at 10 km.** Of 11 such heroes who fought there at 24,500 health, 9 gave up and 2 won on tries 9 and 13.
- **Since changed:** 10 km has new values and the bot was fixed, see [below](#why-some-heroes-arrive-45-levels-behind).
- **Heroes come in two groups.** Of the saved ones, most reach 16 km near level 175 and a few near 130. Longer fights with moderate damage stop only the second group, while the first still wins first time. Damage that kills either in one or two blows, with less health, narrows the gap.
- **22 km in the same run,** unchanged: the 11 `person` heroes who won needed 5 tries at the median and the other stayed stuck. Dodging half wins 10 of 12 first tries, 3 at most.
- **Saved heroes were wrong before this ticket.** After a reload the bot never loaded the worn gear's art, so weapon reach fell from 284 to 110 px and heroes levelled too slowly. Sweeps from saved heroes made earlier, including those for 22 km, understate the hero. Full-road runs were not affected.

### Why some heroes arrive 45 levels behind

BUG-22 (2026-12-23). **The weapon decides it.** Gatebreaker reaches 282 px and Rift Splitter 197 px, against the same foe. Both are Legendary drops from the early bosses. A new wave only comes once the last is dead, and the hero walks on until a foe is in reach. A shorter weapon therefore spends more road on every wave and meets fewer foes. From 8 to 10 km, in stretches without a death, a hero who dodges half killed 340 foes and earned 45,000 XP per km with Gatebreaker, and 172 foes and 24,000 XP with Rift Splitter.

- **The bot blurred this.** After a death it never put its recovered gear back on, though the game says "Put it back on in GEAR". It kept whichever Legendary the death left it with, so heroes changed group at random. It now puts the gear back on, and every hero behind the rest carries Rift Splitter.
- **Changed: only Wraith Knight at 10 km,** from 21,000 health and 9,100 damage to **10,500 and 7,300**. XP is unchanged.

One full-road run of 12 seeds with the fixed bot. Tries are median and most among heroes who arrived, with the stuck count after the slash:

| Gate | `person` | Dodges half | Never dodges |
|---|---|---|---|
| 10 km, old values (separate run) | 6, 11 / 1 | 8, 11 / 0 | 9.5, 12 / 4 |
| **10 km, new values** | 2, 7 / 0 | 1, 2 / 0 | 2, 5 / 0 |
| 13 km | 2, 9 / 0 | 2, 11 / 0 | 7, 9 / 0 |
| 16 km | 2.5, 14 / 1 | 1, 8 / 0 | 1, 3 / 0 |
| 19 km | 2, 12 / 0 | 1, 3 / 0 | 3.5, 6 / 0 |
| 22 km | 2, 10 / 0 | 2, 3 / 0 | 2, 5 / 0 |

- **10 and 19 km pass. 16 km misses by one stuck hero.** The medians mix two groups: Gatebreaker heroes nearly always win first time, Rift Splitter heroes often need 5 to 12 tries.
- **Never dodging no longer stops anyone at 10 km** (0 of 12, was 4 of 12 with the old values). The numbers that stop such heroes also stop `person` heroes with Rift Splitter.
- **A softer 10 km costs levels later.** Every lost fight pays XP, so Rift Splitter heroes now reach 16 km at level 136 to 166, not 153 to 166. With the old 10 km values nobody was stuck at 16 km (median 2, most 5).
- **No numbers fix 16 km for both groups.** Eighteen pairs were tried on six saved `person` heroes. Gatebreaker heroes won first time at all of them. The Rift Splitter ones mostly win at once or not at all: at 0.8 x health and 0.7 x damage all six win first time, at 0.8 x health and full damage two are stuck. The values stayed until BUG-28 [closed the gap](#foes-pay-for-the-road-walked).

### Foes pay for the road walked

BUG-28 (2026-12-23). **The agent's choice, not confirmed:** the recommended answer to [open question 15](../game-design.md#open). From 1 to 25 km an ordinary foe pays more XP the more road the hero walked per foe. The walk is averaged over about 20 kills. Up to 4.5 m per foe, roughly Gatebreaker's pace, pays plain XP. Twice the walk pays twice, up to three times. Bosses, the first kilometre, the World boss chapter and ranks pay as before. The three numbers sit above `roadXp` in `src/game/combat.js`; `ROAD_XP_MAX=1` turns it off.

`person`, 12 seeds before (BUG-22) and after, level on arrival:

| Weapon | 10 km | 16 km | 19 km | 22 km |
|---|---|---|---|---|
| Gatebreaker, before | 118 to 119 | 180 to 184 | 217 to 220 | 280 to 289 |
| Gatebreaker, after | 119 to 123 | 185 to 192 | 223 to 230 | 289 to 295 |
| Rift Splitter, before | 90 to 96 | 136 to 166 | 176 to 190 | 222 to 243 |
| Rift Splitter, after | 106 to 110 | 172 to 185 | 207 to 223 | 252 to 266 |

At 16 km the typical gap is 7 levels (median 186 against 179.5), and 20 between the best and worst hero.

Tries in the same run, median and most. All 36 heroes reached 22.1 km, so nobody was stuck:

| Gate | `person` | Dodges half | Never dodges |
|---|---|---|---|
| 10 km | 1, 4 | 1, 2 | 1, 2 |
| 13 km | 2.5, 8 | 2, 4 | 6, 7 |
| 16 km | 1, 1 | 1, 1 | 1, 1 |
| 19 km | 1, 2 | 1, 1 | 1, 2 |
| 22 km | 1, 5 | 1, 3 | 1, 3 |

- **The gates did not change.** 10, 16 and 19 km miss the target median of 2 to 3 because they are now too easy. That is BUG-29.
- **Stronger numbers do not give 2 to 3 tries** (wrong, see [BUG-29](#lucky-first-fights-and-the-10-16-and-19-km-gates-again)). On six saved `person` heroes, 22 other pairs at 16 km (1 to 3.8 x health, 1 to 2.2 x damage) and 7 at 19 km all kept a median of 1. From about 1.4 x damage one hero at 16 km could stay stuck after 13 or more tries. With health alone, even 3.8 x, nearly every hero still won first time. Heroes who dodge half won first time at every pair.
- **13 km is now the hardest gate,** above all for heroes who never dodge.

### Lucky first fights, and the 10, 16 and 19 km gates again

BUG-29 (2026-12-23). A lost first fight was rarely won later because of the test, not the game.

- **Every saved hero began with the same dodge luck.** After a reload the bot's dodge rolls restarted at one fixed point, where only 1 of the first 25 is a miss. So first fights in every sweep were too easy, whatever the boss's numbers, and later tries showed the real odds. Full-road runs were not affected.
- **Nothing gets worse after a death.** The hero meets the boss again with the same gear, full health and about half a level more. Only the weaker heroes ever had later tries, which made those look worse still.
- **With separate luck, stronger numbers do work.** Each saved hero now has their own, and `REGION_REPEATS` fights each one several times.
- **Sweeps made before this ticket overstate first-try wins,** including those above and the 22 km table below.

New health and damage, XP unchanged: 10 km 10,500 and 7,300 to **12,600 and 7,300**, 16 km 102,000 and 2,940 to **56,000 and 6,300**, 19 km 83,000 and 6,600 to **116,000 and 9,900**. At 16 km two heavy blows in a row now fell any hero, not only the weaker ones.

One full-road run of 12 seeds, tries at the median and most. All 36 heroes reached 19.1 km, so nobody was stuck:

| Gate | `person` | Dodges half | Never dodges |
|---|---|---|---|
| 10 km | 2, 3 | 1, 2 | 2, 4 |
| 13 km, unchanged | 2, 5 | 2, 5 | 5.5, 7 |
| 16 km | 3.5, 9 | 1, 2 | 4, 7 |
| 19 km | 2.5, 5 | 1, 2 | 3.5, 5 |

- **10 and 19 km pass. 16 km is now slightly too hard:** the target was 2 to 3. The three tuning rounds are used up, so BUG-33 follows up.
- **At 16 km the odds stay uneven.** In the last sweep, 30 fights per pair with 6 saved heroes, 0.5, 0.6 and 0.7 x the old health at 6,300 damage gave medians of 2.5, 3 and 3.5, with 1, 2 and 0 heroes giving up after 12 losses. In the full run 5 of 6 Gatebreaker heroes won first time, while the 6 with Rift Splitter needed 3 to 9 tries.

### Gate at 22 km, retuned

Since BUG-21 (2026-12-23). Eclipse Devourer went from 420,000 health and 23,400 damage to **126,000 and 19,900**. XP is unchanged. One full-road run of 12 seeds, counting the heroes who arrived:

| Hero | Arrived | First-try wins | Tries, median and most | Stuck |
|---|---:|---:|---|---:|
| `person` | 11 | 7 | 1, 8 | 0 |
| Dodges half | 12 | 12 | 1, 1 | 0 |
| Never dodges | 6 | 6 | 1, 1 | 0 |

- **The wall is gone, but the gate is now soft for `person`.** The proof asked for a median of 2 to 5. BUG-27 [followed up](#gate-at-22-km-again).
- **Everyone missing was stopped at 10 km,** one `person` and six who never dodge.
- **One blow seems to decide it.** Losses come after the same 3 to 14 seconds whatever the damage or health. `person` heroes near level 285 win first time up to about 22,200 damage and lose first at 23,400. Those near 230 need about 30 more levels even at 19,900, at 3 to 5 levels a try.
- **So no pair of numbers passes for both groups.** Tries for six saved `person` heroes, arriving at level 281, 285, 281, 256, 232 and 229 (minus is stuck):

| Health, damage | Tries |
|---|---|
| 420,000, 23,400 | 2, 3, 2, 9, -12, 12 |
| 126,000, 26,910 | 3, 9, 2, 3, 11, 12 |
| 420,000, 19,890 | 1, 1, 1, 4, -12, 9 |
| 126,000, 21,528 | 1, 1, 1, 3, 11, 16 |
| **126,000, 19,890** | 1, 1, 1, 3, 7, 8 |
| 420,000, 16,380 | 1, 1, 1, 1, 8, 6 |
| 84,000, 20,592 | 1, 1, 1, 3, 2, 11 |

### Gate at 22 km, again

BUG-27 (2026-12-23). Eclipse Devourer went from 126,000 health to **315,000**. Damage stays 19,900 and XP is unchanged. One full-road run of 12 seeds, all 36 heroes past the gate:

| Hero | First-try wins | Tries, median and most | Stuck |
|---|---:|---:|---:|
| `person` | 6 of 12 | 1.5, 3 | 0 |
| Dodges half | 7 of 12 | 1, 5 | 0 |
| Never dodges | 4 of 12 | 2, 5 | 0 |

- **Just short of the proof,** which asked for a `person` median of 2 to 5. The one confirming run is used up, so BUG-34 follows up.
- **It still needed work.** Before the change, 36 fights with 12 saved `person` heroes gave 27 first-try wins and a median of 1.
- **Health works better than damage.** More damage hurts the heroes who arrive near level 265 far more than those near 295. More health costs both a little.

Two sweeps with 6 saved `person` heroes, 5 fights each. Factors are on 126,000 and 19,900, and stuck means the run gave up after 12 or 13 losses:

| Health x damage | First-try wins of 30 | Tries, median and most | Stuck |
|---|---:|---:|---:|
| 2 x 1 | 12 | 2, 5 | 0 |
| **2.5 x 1** | 8 | 2.5, 5 | 0 |
| 3 x 1 | 10 | 2, 5 | 0 |
| 2 x 1.05 | 8 | 3, 7 | 0 |
| 1 x 1.15 | 9 | 2.5, 7 | 0 |
| 1.5 x 1.15 | 8 | 3, 8 | 0 |
| 2 x 1.15 | 8 | 5, 10 | 0 |
| 1 x 1.3 | 6 | 3, 12 | 2 |
| 1.5 x 1.3 | 3 | 6, 13 | 2 |

### 22 km gate, slightly harder

BUG-34 (2026-12-23). Eclipse Devourer went from 19,900 damage to **20,500**. Health stays 315,000 and XP is unchanged.

`person`, 12 saved heroes with 10 fights each, giving up after 12 or 13 lost tries. Factors are on 315,000 and 19,900:

| Health x damage | First-try wins of 120 | Median tries | Gave up |
|---|---:|---:|---:|
| 1 x 1, before | 54 | 2 | 1 |
| **1 x 1.03** | 43 | 3 | 3 |
| 1 x 1.05 | 42 | 3 | 2 |
| 1.15 x 1.05 | 46 | 3 | 3 |
| 1 x 1.1 | 41 | 4.5 | 10 |
| 1.25 x 1 | 55 | 2 | 1 |
| 1.5 x 1 | 48 | 2 | 3 |
| 1.5 x 0.95 | 64 | 1 | 0 |

One full-road run of 12 seeds with the new value, all 36 heroes past the gate:

| Hero | First-try wins | Tries, median and most | Stuck |
|---|---:|---:|---:|
| `person` | 6 of 12 | 2, 9 | 0 |
| Dodges half | 7 of 12 | 1, 2 | 0 |
| Never dodges | 2 of 12 | 4.5, 7 | 0 |

- **The smallest step was enough.** 1.03 and 1.05 x damage are within chance of each other. More health alone did not move the median.
- **The full run only just passes.** Six heroes won first time, so its median of 2 falls between a 1 and a 3. The 120 fights are the firmer proof.
- **The odds stay uneven.** Some heroes nearly always win first time and others need about 10 tries, before and after the change. More damage mostly adds tries for the second group.

## Starting stats

**Regions 1 and 2 are in the game since REG-01, region 3 since REG-10b, region 4 since REG-11b, region 5 since REG-12b, region 6 since REG-13b, region 7 since REG-14b, region 8 since REG-15b, region 9 since REG-16b** (`REGIONS` and `OPENING` in [enemies.js](../../src/game/enemies.js)). For a normal enemy with health and power multipliers of 1. Each type keeps its own multipliers from the manifest. The same numbers are in `REGION_TABLE` in [tests/bot.mjs](../../tests/bot.mjs), so they can be [run](../../tests/README.md#fresh-campaign-profiles).

| # | Region | Health | Damage | XP | Hero level at its end |
|---|---|---:|---:|---:|---:|
| 1 | Bandits | 200 | 12 | 40 | 24 |
| 2 | Goblin Warcamp | 340 | 24 | 55 | 43 |
| 3 | Thornwood | 580 | 45 | 90 | 73 |
| 4 | Crypt | 1,000 | 68 | 130 | 109 |
| 5 | Frozen North | 1,700 | 88 | 170 | 128 |
| 6 | Sunken Coast | 2,900 | 112 | 215 | 147 |
| 7 | Cinder Wastes | 4,900 | 140 | 270 | 162 |
| 8 | Underworld | 8,300 | 170 | 335 | 190 |
| 9 | Celestial Court | 14,000 | 205 | 420 | 210 |

Final values, not multiplied by anything, for the forgiving first kilometre:

| Enemy | Health | Damage | XP |
|---|---:|---:|---:|
| Burrhog | 8 | 1 | 6 |
| Bandit Raider | 16 | 2 | 12 |
| Briar Warden | 30 | 3 | 20 |
| Large area foe, first 1 km only (health and XP double as today) | 16 | 2 | 15 |
| Iron Boar at 500 m | 320 | 14 | 250 |
| Gale Chimera at 1 km (BUG-09) | 450 | 14 | 1,220 |

- **Damage** keeps an ordinary hit near 2% of the hero's max HP, as today.
- **From 1 km** the opening three are one-hit fodder. Bandit Assassin, Marksman and Bruiser are the full-strength types.
- **The large area foe** has two sets of values, which bends the fixed stats rule. With the region row it killed the half-dodging hero about five times before 500 m.

### Gentle test

Entering a new region, its first common enemies take at most 1.5 times as long to kill as the last common enemies of the previous region, for a hero who fought all the way there. At the boundary the hero is the same, so on paper it is the ratio of health. Fodder does not count.

| Into | Last common before | First common after | Paper | Measured |
|---|---|---|---:|---:|
| 2 | Bandit Assassin, 180 | Goblin Scout and Archer, 267 | 1.48 | 0.76 |
| 3 | Goblin Shaman and two Orc Warriors, 401 | Dire Wolf, 568 | 1.42 | 1.34 |
| 4 | Thorn Sentinel, 638 | Ghoul, 950 | 1.49 | 1.12 |
| 5 | Skeleton Guard, 1,060 | Rime Archer and Frost Seer, 1,505 | 1.42 | 0.97 |
| 6 | Rime Guard, 1,955 | Salt Imp and Reef Nipper, 2,784 | 1.42 | 0.77 |
| 7 | Salt Imp, 3,248 | Soot Salamander and Fire Wisp, 3,920 | 1.21 | 1.11 |
| 8 | Kiln Golem, Ash Reaver and Slag Slinger, 6,529 | Twinmaw Hound, Dirge Moth and Pitfork Fiend, 7,332 | 1.12 | 1.23 |
| 9 | Gorge Devil, Hollow Strider and Gibbet Crawler, 12,243 | Two Moon Duelists and Sun Knight, 15,400 | 1.26 | 0.75 |

- **All eight pass on paper, two only with new enemies.** Today's art alone gives 1.66 into region 6 (measured 0.98) and 2.00 into region 8 (measured 2.11, a fail). Region 6 needs its new pack enemy at 0.8 health or less in the first area. Region 8 needs first-area types averaging 1.08 or less, with Hollow Strider saved for later areas.
- **×1.7 is about the largest step that passes.** The earlier ×2.5 idea gives about 2.2 into region 2. A region should open with its weaker types and end with its tougher ones.
- Measured is the last 500 m against the first 500 m, half-dodging hero, 12 seeds. It is usually lower than paper because the gate boss gives levels in between. For a hero who never dodges, region 5 came out just over, at 1.56 on six runs.

### What the trial showed

Whole campaigns to 25 km, 12 seeds each, five taps a second, no special moves. All but the last spend points and wear the rarest gear. [Today's numbers](../archive/completed-tickets.md#reg-00-todays-difficulty-every-500-m) use the same heroes.

Deaths are the median per run.

| Hero | Today: deaths, end | Proposed: deaths, end |
|---|---|---|
| Dodges everything | 0 (one run died once), 25 km | 0 (three died once), 25 km |
| Dodges half | 1, 25 km | 7.5, 25 km |
| Never dodges | 8.5, 25 km (one run stalled at 24.4 km) | 20.5, half stop at the 4 km gate |
| No points or gear, dodges half | First death 327–555 m | First death at the 500 m boss |

The last hero gets points anyway: the first death spends them automatically.

- **XP.** 15 to 35 levels per region, against about 650 levels by 25 km today. Ordinary fights stay between 1 and 2 seconds, except about 3 with Hollow Strider.
- **Regions 1 to 3 gates work.** The half-dodging hero loses the first try in 10, 9 and 7 of 12 runs and wins on try 2, 3 and 2 (median). A perfect dodger wins first time.
- **Gates from region 4 are too easy.** 10 of 12 win first time in region 4 and all of them after that. Stronger multipliers (×32 health, ×16 damage) did not fix it and made the first gates take 6 to 9 tries. Removing life steal and regeneration fixed only region 7. Each region's own ticket must tune its gate, probably with longer fights.
- **Not in the trial:** new enemies, new areas, greater enemies, chapters, respec between tries. Swarms, elites, heavies and area modifiers started at today's distances. Blood Moon kept its double drops but not its stats.

### First 4 km in the game

REG-01, 12 seeds each to 6 km, same heroes as above, with REG-02's 1 km areas. "Before" is main without REG-01 and REG-02. Measured before the REG-03 pools and REG-04 bosses.

| | Before | Now |
|---|---:|---:|
| Level at 2 and 4 km, dodges half | 33, 74 | 27.5, 44 |
| Kill time into region 2 (last 500 m, first 500 m), dodges half | 1.52 s, 1.60 s | 1.34 s, 1.33 s (×0.99) |
| Same, dodges all and never dodges | ×0.94, ×1.14 | ×1.09, ×1.21 |
| Kill time across 4 km, dodges half | 2.52 s, 3.11 s | 0.96 s, 1.42 s (×1.48) |
| Same, dodges all and never dodges | ×1.28, ×0.94 | ×1.52, ×1.30 |
| 1 km boss, dodges half: first-try wins, median try | 10 of 12, 1 | 5 of 12, 2 |
| 1 km boss, never dodges | 10 of 12, 1 | 0 of 12, 6.5 |

- **The 1 km wall works,** with Dusk Wyrm in that spot then. A perfect dodger beats it first time.
- **Bosses from 1.5 km were easy.** All used the mini-boss numbers. REG-04 [replaced them](#boss-schedule-in-regions-12).
- **The sharpest step is at 1 km.** For the half-dodging hero ordinary foes go from 0.4 s to 2.2 s to kill, back to 1.3 s by 1.5 km.
- A type without a home region yet uses the row it stands in. A type from an earlier region keeps its own.
- Swarm copies and Blood Moon still multiply the fixed values. The owner [kept Blood Moon's](../game-design.md#regions-and-fixed-enemy-stats).

**With the REG-03 pools, before REG-04** · Same heroes and 12 seeds each, "before" is main without REG-03. Measured before Skullpike Camp joined. A rerun with it for two heroes gave the same levels and ×1.12 at 4 km.

| Dodges half | Before | Now |
|---|---:|---:|
| Level at 2 and 4 km (target 24, 43) | 27.5, 44 | 25, 42.5 |
| Kill time in the 500 m before and after 1 km | 0.43 s, 2.23 s | 0.49 s, 1.85 s |
| Kill time in the 500 m before and after 2 km | 1.34 s, 1.33 s | 2.07 s, 1.22 s |
| Kill time in the 500 m before and after 4 km | 0.96 s, 1.42 s | 1.18 s, 1.48 s (×1.25) |
| 1 km boss: first-try wins | 5 of 12 | 9 of 12 |

- **The gentle test passes at 2 and 4 km** for all four heroes. The largest step is ×1.25, for the half-dodging hero at 4 km.
- **The 1 km wall got softer** for the half-dodging hero, though nothing about the boss changed. With 12 seeds that may be chance. The heroes who never dodge or never spend points still lose every first try. REG-04 replaced this boss and [measured it again](#boss-schedule-in-regions-12).
- **1.5 to 2 km is now the slowest stretch of region 1,** because half its foes are bruisers who block.

## Bosses

Each area ends with a boss, plus one at 500 m into the two-area regions. Every spot is a multiple of 500 m, which the respawn and grave code relies on.

- Two-area regions: mini-bosses at +0.5 and +1 km, gate at +2 km.
- Three-area regions: mini-bosses at +1 and +2 km, gate at +3 km.
- Starting stats, on top of the boss's own multipliers: mini-boss 5× health and 2.2× damage of its region row, gate 20× and 12×. XP is 25× and 40× the row. Today's 3.5× and 1.3× with a 6× and 1.6× gate never stopped a hero in the trial.
- A living boss blocks the road, so a gate needs no lock or save field. The save keeps a distance just before a boss that still stands. Before REG-04 a reload in the fight skipped it.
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

All 27 non-chapter bosses are used once. Weak fits: Gale Chimera, Tempest Hydra and Prism Scorpion. Boss size follows the manifest `unlock` distance today, so moving a boss also resizes it. Dusk Wyrm moves from 1 km to 13 km, which removes the early giant fight (owner approved, 2026-12-22).

**Giants** · Wraith Knight, Dusk Wyrm, Hollow Gaze and Veiled Seraph use their damage only for the light attack between heavies (BUG-02). On the old road it is 5× an ordinary foe's (`bossMight`) and other bosses' 1.3×. A region uses its own mini-boss or gate damage instead, so tune those four when their regions are built.

**Gate test** · Over at least 12 seeds, an on-curve hero loses the first try in most runs and the median win comes on try 2–5, with respec, gear or levels between tries. A strong, dodging player may win first time.

### Boss schedule in regions 1–2

In the game since REG-04 (`bosses` in `REGIONS`, [enemies.js](../../src/game/enemies.js)). There is no boss at 1.5 or 3.5 km. Height is in hero heights. Damage is for one ordinary blow, before guard.

| At | Boss | Height | Health | Damage | XP | First-try wins, dodges half | Median try |
|---|---|---:|---:|---:|---:|---:|---:|
| 500 m | Iron Boar | 2.0 | 320 | 14 | 250 | 12 of 12 | 1 |
| 1 km | Gale Chimera | 2.4 | 450 | 14 | 1,220 | 12 of 12 | 1 |
| 2 km, gate | Ogre Brute | 3.0 | 1,600 | 80 | 1,600 | 11 of 12 | 1 |
| 2.5 km | Siege Tortoise | 3.4 | 1,600 | 42 | 1,664 | 12 of 12 | 1 |
| 3 km | Sunbreaker | 3.7 | 2,074 | 78 | 1,677 | 12 of 12 | 1 |
| 4 km, gate | Orc Warchief | 5.0 | 4,400 | 260 | 2,464 | 9 of 12 | 1 |

Same runs, first-try wins and median try of the other heroes:

| Hero | 500 m | 1 km | 2 km gate | 2.5 km | 3 km | 4 km gate |
|---|---:|---:|---:|---:|---:|---:|
| Dodges everything | 12, 1 | 12, 1 | 12, 1 | 12, 1 | 12, 1 | 10, 1 |
| Never dodges | 11, 1 | 0, 6.5 | 0, 3 | 11, 1 | 12, 1 | 0, 9.5 (2 never won) |
| No points or gear, dodges half | 0, 2 | 0, 6 | 0, 6.5 | 12, 1 | 11, 1 | 0, 6 |

- **Both gates passed the gate test** for the hero on the curve, the one who dodges half, before BUG-15 softened 2 km and BUG-16 softened 4 km.
- **1 km was softened after the owner's hand play (BUG-09, 2026-12-22).** The first table above has the new 1, 2, 2.5 and 4 km numbers. The table of other heroes is from before those changes. The `person` hero reacts 0.2 to 0.4 s after the attack bar flashes, misses a quarter of the flashes, taps four times a second and spreads points over the four basic stats. 12 seeds, the boss's XP unchanged:

| 1 km boss, person | 1,220 health, 45 damage | 450 health, 14 damage |
|---|---:|---:|
| First-try wins | 0 | 9 |
| Won by the second try | 0 | 11 |
| Never won in 12 tries | 6 | 0 |
| Boss health left after a lost first try, median | 81% | 16% |
| Seconds to win | 35 | 27 |

- **The 2 km gate was softened next (BUG-15, 2026-12-22).** It had become the wall for that person. Same `person` hero, XP unchanged. The gate stays harder than 1 km, where 28 of 36 win first time and 34 by the third try:

| 2 km gate, person | 4,000 health, 266 damage, 12 seeds | 1,600 health, 80 damage, 36 seeds |
|---|---:|---:|
| First-try wins | 0 | 10 |
| Won by the third try | 0 | 28 |
| Never won in 12 tries | 10 | 0 |
| Boss health left after a lost first try, median | 94% | 62% |
| Seconds to win | 44 | 25 |

- **A steadier dodger now passes 2 km first time.** Dodging half wins 11 of 12 first tries, so the gate test no longer holds there. Never dodging wins 8 of 12.
- **The 4 km gate was softened the same way (BUG-16, 2026-12-22).** Same `person` hero, XP unchanged. Seeds 1 to 12 before and 1 to 72 after, counting only runs that reach it:

| 4 km gate, person | 7,616 health, 389 damage, 11 runs | 4,400 health, 260 damage, 66 runs |
|---|---:|---:|
| First-try wins | 0 | 19 |
| Won by the third try | 0 | 46 |
| Never won in 12 tries | 5 | 0 |
| Boss health left after a lost first try, median | 68% | 40% |
| Seconds to win | 33 | 28 |

- **The same 72 seeds at the other bosses, before BUG-18.** The gate was level with 2 km and harder than 3 km. Siege Tortoise at 2.5 km was the hardest of the four and stopped some runs:

| Person, 72 seeds | Runs | First try | By the third | Never won | Median try |
|---|---:|---:|---:|---:|---:|
| 2 km gate | 72 | 20 | 50 | 0 | 2 |
| 2.5 km | 72 | 7 | 28 | 6 | 4 |
| 3 km | 66 | 27 | 56 | 0 | 2 |
| 4 km gate | 66 | 19 | 46 | 0 | 3 |

- **The 2.5 km boss was softened too (BUG-18, 2026-12-22).** Same `person` hero, XP unchanged. Seeds 1 to 36 before and 1 to 144 after. At 1 km the same 144 runs win 105 first tries and 142 by the third, so 2.5 km stays harder:

| 2.5 km boss, person | 2,057 health, 83 damage, 36 seeds | 1,600 health, 42 damage, 144 seeds |
|---|---:|---:|
| First-try wins | 3 | 60 |
| Won by the third try | 16 | 115 |
| Never won in 12 tries | 3 | 0 |
| Most tries needed by a winner | 12 | 8 |

- **After BUG-18, seeds 1 to 72 at the later bosses.** 3 km: 27 first tries, 54 by the third, 1 never. 4 km gate: 71 runs, 24 first tries, 42 by the third, 0 never. The other four heroes, 12 seeds each, all beat 2.5 km by the third try.
- **Other heroes at the softer 4 km gate, 12 seeds.** Dodging half wins 9 first tries, dodging everything 12. Never dodging wins none, but 11 by the third try. No points or gear wins on try 5 at the median.
- **The mini-bosses at 2.5 and 3 km are easy for the four older heroes.** Nearly every one won first time in the runs behind the table of other heroes.
- Level at 2 and 4 km is 24 and 45 (target 24 and 43). Ordinary foes take ×1.32 as long past 4 km, inside the gentle test. Into region 2 they fall quicker.
- **Past the regions** the three bosses of region 9 take turns in the chapter's ordinary slots: Prism Scorpion, Hollow Gaze and Veiled Seraph, with the chapter's stats. Other region bosses do not come back later.

### Bot matrix, 0 to 4 km (REG-09)

Bots only, as the owner decided. 24 seeds per hero to 4.6 km on 2026-12-22, after BUG-02 to BUG-18, so with the softer bosses, the short dodge flash and the 250 m death setback. The `tank` row was measured again after BUG-19. These are the current numbers; the boss tables above are from single tickets. The [heroes](../../tests/README.md#fresh-campaign-profiles) are in the bot guide. Boss cells are first-try wins, then wins by the third try, of 24:

| Hero | Past 4 km gate | Minutes, level at 4 km | Deaths before 4 km | 1 km | 2 km gate | 2.5 km | 3 km | 4 km gate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `person`, human-like | 24 | 38, 46 | 10 | 18, 23 | 7, 21 | 10, 17 | 11, 17 | 7, 12 |
| Dodges half | 24 | 14, 41 | 0 | 24, 24 | 21, 24 | 24, 24 | 22, 24 | 17, 23 |
| Same, two taps a second | 24 | 16, 41 | 0 | 24, 24 | 17, 24 | 23, 24 | 23, 24 | 20, 23 |
| Dodges a quarter | 24 | 15, 40 | 1 | 19, 24 | 20, 24 | 20, 24 | 20, 24 | 13, 23 |
| Never dodges | 24 | 20, 43 | 4 | 8, 23 | 18, 22 | 16, 24 | 18, 23 | 11, 21 |
| No points or gear, dodges half | 24 | 24, 39 | 7 | 11, 24 | 7, 20 | 13, 24 | 14, 24 | 0, 15 |
| Dodges everything | 24 | 13, 41 | 0 | 24, 24 | 24, 24 | 24, 24 | 24, 24 | 24, 24 |
| `power`, dodges half | 24 | 10, 42 | 1 | 24, 24 | 22, 24 | 24, 24 | 21, 24 | 9, 19 |
| `flurry`, dodges half | 24 | 14, 40.5 | 0 | 23, 24 | 22, 24 | 23, 24 | 24, 24 | 21, 24 |
| `tank`, dodges half, since BUG-19 | 24 | 21, 41 | 0.5 | 23, 24 | 20, 24 | 22, 24 | 18, 24 | 6, 16 |

- **Regions 1 and 2 are playable for every hero.** All 240 runs pass 4 km and beat every boss, in 11 tries at most.
- **The human-like hero needs a median of 1, 2, 2, 2 and 3.5 tries** at 1, 2, 2.5, 3 and 4 km. The 4 km gate is the hardest, as intended, and at the edge of "about three tries". BUG-18 had 42 of 71 by the third try there, so it stays as it is.
- **No cliff at 4 km.** The hero who dodges half takes 1.35 s per kill before the gate and 1.49 s after (×1.10). At 2 km it falls from 3.09 to 1.49 s.
- **A nearly pure defence build was a trap until BUG-19.** `tank` puts its first 20 points in Vitality and then buys Guard and Leech. It dealt so little damage that it took 119 minutes, died 26 times and 3 of 24 runs stopped at 2.5 or 3 km. Vitality above Strength now adds some damage. At 0.4 Strength a point 1 of 24 still stuck at the 4 km gate, at 0.45 none.
- **Bosses cause most deaths.** Ordinary foes cause 1 of 26 for the hero who dodges half, but 123 of 330 for the human-like one.
- **Blood Moon at the gates.** Runs before BUG-06 won 6% of such fights at 2 km against 32% without it, and 4% against 22% at 4 km. Gates are now exempt.
- **Runs repeat exactly.** Four runs played twice came out identical.

### Gear pacing (REG-21)

Gates and rare distances are in [Gear drops](../game-design.md#gear-drops-proposed-numbers-are-placeholders). `person`, 24 seeds to 16.1 km, against main before the change:

- **New gear.** Every region offers pieces that open there before its gate, on every seed that reached it: 7 at least, 13 to 19 at the median. The old road from 16 to 25 km does too (hero who dodges half, 12 seeds: 16 at least). Before, regions 2 to 6 opened nothing new after 2.1 km.
- **Boss tries.** The median is the same or lower at every boss except the 10 km gate (1 to 2). The 16 km gate needed 4 with the new gear, so it went from 20,000 health and 550 damage to 17,000 and 490, and now needs 1 to 2 (22 of 24 runs reach it).
- **Stopped for good.** 2 of 24 runs, as before: one at the 13 km gate and one at 15 km.
- **Giant swords set the pace.** Their reach roughly doubles kills per kilometre, so when they open matters more than their stats.

## World boss chapter, from 25 km

In the game since REG-17 (`CHAPTER_ROW` in [enemies.js](../../src/game/enemies.js)). The numbers are proposed. Fifteen chapter bosses stand between 25.5 and 35 km, with one ordinary boss in each 2 km block. The [live route](endgame-expansion.md#live-route-through-r5) lists every crossing.

| Road | World boss at its end | Health | Damage | XP | World boss health / damage |
|---|---|---:|---:|---:|---|
| 25–27 km | Colossus | 20,000 | 235 | 490 | 800,000 / 5,358 |
| 27–29 km | World Serpent | 28,000 | 268 | 568 | 868,000 / 5,465 |
| 29–31 km | Living Mountain | 39,200 | 305 | 659 | 1,254,400 / 6,230 |
| 31–33 km | Eternal King | 54,880 | 348 | 765 | 1,811,040 / 7,311 |
| 33–35 km | Abyssal One | 76,832 | 397 | 887 | 2,612,288 / 8,573 |
| 35–37 km | W6 | 107,565 | 452 | 1,029 | not built |
| 37–39 km | W7 | 150,591 | 516 | 1,194 | not built |
| 39–41 km | W8 | 210,827 | 588 | 1,385 | not built |
| from 41 km | W9, then every foe after it | 295,158 | 670 | 1,606 | not built |

- **Each row** is ×1.4 health, ×1.14 damage and ×1.16 XP over the last, about the pace per kilometre of the regions. The first is one gentle step above region 9.
- **World bosses** use the gate multipliers, since changed by [BUG-31](#world-bosses-retuned), all other bosses there the mini-boss ones. The plate is extra.
- **Greater enemies** follow the road: Reed Hydra, Coil Archer, Reef Widow and Lantern Eel from 13 km, Cinder Drake from 16, none from 19, the five of region 9 from 22 and all twelve from 25. Root Ox and Thorn Elder live in region 3, 4 to 7 km.
- **The step at 25 km is gentle** since REG-16b: ×1.43 health, ×1.15 damage and ×1.17 XP on the same foe.

**Tested on the finished road** · `REGION_TRIAL=1 REGION_END=35600`: the proposed table to 25 km, then the real chapter. The `half` hero, four seeds, all reach 35.6 km:

| | 25 km | 27 km | 29 km | 31 km | 33 km | 35 km |
|---|---:|---:|---:|---:|---:|---:|
| Level | 261 | 270 | 282 | 291 | 304 | 320 |
| Seconds to kill an ordinary foe, next 500 m | 0.8 | 0.6 | 0.7 | 1.0 | 1.5 | 2.0 |

- **The steps are gentle, but the bosses are not walls.** Nobody died after 25 km. World bosses took up to about 80 s. The hero arrives about 50 levels above the plan and already wins the later region gates first time, so REG-22 should judge the chapter after those regions are tuned.
- The `mash` and `person` heroes stop before 5 km in the trial, which still has the first bosses from before they were softened. They say nothing about the chapter.

### 16 km gate rechecked

BUG-33 (2026-12-23). The Abyss Leviathan was meant to be softened. The recheck found it already on target, so its 56,000 health and 6,300 damage stay.

`person`, 12 saved heroes with 10 fights each, giving up after 12 lost tries:

| Health x damage | First-try wins of 120 | Median tries | Gave up |
|---|---|---|---|
| 1 x 1, kept | 56 | 2 | 4 |
| 1.4 x 0.9 | 56 | 2 | 1 |
| 1.6 x 0.9 | 52 | 2 | 3 |

- **The full road does not show the median of 2.** One run of 12 seeds on the unchanged game gave `person` a median of 1 and 6 at most, `half` 1 and 2, `mash` 3.5 and 8. All 36 got past, so nobody was stuck. About 47% of first fights are won, so with 12 heroes the median falls on 1 or on 2 and more by chance. BUG-29's 3.5 and this 1 are the same boss. It was not rerun to get a better number.
- **Other values are no clear gain.** 4 fights each at 1.1 or 1.2 x health, or 1.1 x damage, also gave 2, and at 0.7 or 0.8 x damage with 1.4 or 1.7 x health it fell to 1. The difference in heroes giving up at 1.4 x 0.9 is within chance.
- **The odds stay uneven.** The 7 Rift Splitter heroes take a median of 3, the 5 with Gatebreaker 1. They also arrive with less HP, so the weapon may not be the cause. None of the values closed that gap.

### World bosses retuned

BUG-31 (2026-12-23). Nobody died to a World boss because their damage never counted. They only threw heavy blows, which take 30% of max HP from everyone, and a late hero's Leech heals that within about a second.

- **They now alternate, like the giants.** The sequence that cannot be interrupted is an ordinary blow with a red bar, where damage, guard and HP count. The one that can be interrupted stays heavy, at the same 30%.
- **New strength** (`WORLD_TUNE`), times the values in the table above. XP is unchanged. The endless road keeps them (END-01).
- **A bigger heavy share does not work.** Up to 69% nobody died. At 102% `person` needed a median of 4 to 11 tries and `mash` lost every fight at 27 km.

One full-road run to 37.6 km, 12 seeds per hero. All 36 arrived, so nobody was stuck:

| World boss | Health x damage | `person`: first-try wins, median and most | `half` | `mash` | Seconds to win, `person`, `half`, `mash` |
|---|---|---|---|---|---|
| Colossus | 0.5 x 6 | 4; 3.5, 11 | 12; 1, 1 | 12; 1, 1 | 16, 13, 12 |
| World Serpent | 0.8 x 6 | 6; 1.5, 10 | 12; 1, 1 | 12; 1, 1 | 15, 19, 18 |
| Living Mountain | 0.7 x 6.5 | 5; 2.5, 7 | 12; 1, 1 | 12; 1, 1 | 18, 21, 24 |
| Eternal King | 0.55 x 7 | 10; 1, 12 | 12; 1, 1 | 12; 1, 1 | 17, 24, 27 |
| Abyssal One | 0.7 x 9 | 12; 1, 1 | 10; 1, 7 | 9; 1, 3 | 13, 44, 49 |

- **Only Living Mountain passes** (median 2 to 3). The tuning rounds are used up, so BUG-35 follows up.
- **Health was cut to keep weak heroes from getting stuck,** so fights are short.
- **It is a cliff.** A missed dodge either kills or heals at once. `person` has about 11,000 to 27,000 HP there and the other two 15,000 to 32,000, so the damage that threatens one spares the other. At 10 x damage the Abyssal One beat every `mash` hero.
- The ordinary chapter bosses are unchanged and still killed nobody.

### World bosses again

BUG-35 (2026-12-23, the agent's choice). Twelve heroes of each profile, saved at 26.9 km, walked on to 37.6 km three times each. In brackets, fights lost 12 times in a row:

| World boss | Health x damage | `person`: first-try wins, median | `half`, median | `mash`, median | Seconds to win, `person` |
|---|---|---|---|---|---|
| Colossus | 0.5 x 6, unchanged | 36%, 3 | 1 | 1 | 15 |
| World Serpent | 0.8 x 6, unchanged | 42%, 3 | 1 | 1 | 17 |
| Living Mountain | 0.7 x 7.15, was 6.5 | 17%, 3 (1 of 36) | 1 | 1 | 20 |
| Eternal King | 0.55 x 9.1, was 7 | 31%, 3 (1 of 35) | 1 | 1 | 17 |
| Abyssal One | 0.7 x 8, was 9 | 97%, 1 | 1 | 1 | 13 |

- **The first two already passed.** Their 3.5 and 1.5 in BUG-31 were chance: 12 fights say little.
- **Abyssal One trapped `half`.** At 9 x damage it lost 12 times in a row in 3 of 31 fights, at 8 x never. At 9.9 x `mash` lost every fight, while `person` still won 94% first time.
- **A Leech cap does not work.** At 2% of max HP a hit or less, `mash` lost nearly every fight from 31 km. Caps of 5 and 10% were tried on `person` only, who still won 79 and 98% first time at 35 km. Leech is unchanged.
- **More health mostly traps weak heroes.** At 1.5 x (31 km) and 1.8 x (33 km) `person` lost 12 times in a row in 5 and 4 of 36 fights. So fights stay short.
- The rest is BUG-36, below.

BUG-36 (2026-12-23, the agent's choice). Twelve heroes of each profile, saved 100 m before each boss, in 36 to 192 fights per row. Damage is unchanged.

| World boss | Health x damage | `person`: first-try wins, median | Lost 12 times in a row | Seconds to win, `person` |
|---|---|---|---|---|
| Living Mountain | 0.39 x 7.15, was 0.7 | 34%, 2 | 0 of 192, was 3 of 72 | 10, was 18 |
| Eternal King | 0.3 x 9.1, was 0.55 | 50%, 1.5 | 0 of 192, was 2 of 192 | 9, was 17 |
| Abyssal One | 0.7 x 8, unchanged | 100%, 1 | 0 of 36 | 14 |

- **Why heroes were trapped.** One ordinary blow kills most `person` heroes at 31 and 33 km, so a win needs every such blow dodged. Less damage did not free the weakest: at 0.87 x (31 km) 2 of 72 fights were still lost 12 times in a row. Less health means fewer blows to dodge.
- **Not quite gone.** Walking on from 30.9 to 35.1 km in one run, 1 of 36 `person` fights was still lost 12 times in a row, at Eternal King. `half` and `mash` never lost more than twice in a row anywhere in that run.
- **Abyssal One cannot meet the target with fixed numbers.** `person` arrives about 180 levels above `half` and `mash`, with as much HP, and kills three times as fast. At 1.3 x damage `person` still wins 92% first time, `half` 8% and `mash` never. At 1.8 x `person` reaches a median of 2. With a Leech cap of 3 or 5% for this boss, `mash` never won, even at 0.8 x damage. The choice left is the owner's, in BUG-37.

BUG-37 (2026-12-23). The owner chose to make Abyssal One harder and to let a hero who never dodges fail. It is now 0.62 x health and 16.8 x damage, was 0.7 x 8 (values chosen by the agent). "Stuck" means lost 12 times in a row:

| Profile | Saved at 34.9 km: first-try wins, median, stuck | Walked on from 30.9 km: first-try wins, median, stuck | Seconds to win |
|---|---|---|---|
| `person` | 38%, 2, 3 of 60 | 26%, 3, 1 of 35 | 11 |
| `half` | 6%, over 12, 31 of 54 | 3%, over 12, 20 of 36 | 32 |
| `mash` | never, 51 of 51 | never, 36 of 36 | none |

- **`half` pays too.** It kills three times as slowly, so it must dodge more blows in a row. Even at 11.6 x damage 24 of 54 were stuck, while `person` won 75% first time.
- **Not more damage.** At 24 x damage and 0.49 x health `person` was stuck in 6 of 60 fights.
- **Eternal King** still trapped `person` in 1 of 36 fights on the same walk. Nothing changed there.

R9 (2026-12-24, the agent's choice). The First Being (37 km) has 1.36 x health and 26.9 x damage. Heroes saved at 36.9 km, 3 fights each. No `person` hero got stuck:

| Health x damage | Heroes | First-try wins, median, worst | Seconds to win |
|---|---|---|---|
| 0.62 x 16.8, as Abyssal One | 6 | 78%, 1, 4 | 10 |
| 0.87 x 33.6 | 6 | 44%, 2.5, 11 | 12 |
| 1.36 x 26.9, chosen | 6 | 39%, 2, 5 | 20 |
| 1.36 x 26.9, chosen | 12 | 53%, 1, 9 | 20 |

- **`half` never won:** 3 heroes, 9 fights, 12 lost tries each. The owner accepted that for Abyssal One only, so it is in BUG-42.
- **More health, not more damage.** The longer fight suits a finale and has the shorter losing streaks. The 12-hero run shows it is still a little easy: BUG-42.

BUG-42 (2026-12-24, the agent's choice). The First Being now has 0.68 x health and 48.4 x damage:

| Health x damage | Profile | Fights | First-try wins, median, worst | Stuck | Seconds to win |
|---|---|---|---|---|---|
| 1.36 x 26.9, before | `person` | 18 | 44%, 2.5, 5 | 0 | 19 |
| 1.36 x 26.9, before | `half`, bot corrected | 18 | never | 18 | none |
| 0.68 x 48.4, chosen | `person` | 36 | 25%, 2.5, 10 | 0 | 8 |
| 0.68 x 48.4, chosen | `half`, bot corrected | 36 | 8%, over 12 (18 won), over 12 | 18 | 29 |

- **The `half` hero was wrong before this ticket.** Its shopping list ran out at 280 points, about level 250, and the rest lay unused, as [`person` once did](#region-7-cinder-wastes-in-the-game). It now goes on to whichever open stat has the least points, as do the other styles with a list. This made `half` stronger, so its earlier results past level 250 are too pessimistic. The boss change was needed too: at the old strength the corrected hero still lost all 18 fights.
- **Abyssal One again, unchanged boss.** The corrected `half` wins 11% first time, median 5, stuck in 4 of 36 fights, not 31 of 54. `mash` was not fought again.
- **Less health, more damage.** One ordinary blow kills `half` either way, so only fewer blows to dodge help it. The damage makes up for that against `person`. The cost is a finale of 8 seconds instead of 19 for `person`.
- **Longer and softer does not work.** At 1.9 x health and 16.1 x damage `person` won 89% first time and `half` was stuck in 14 of 18 fights.

BUG-45 (2026-12-24, the agent's choice). `person` stuck at Abyssal One because of the bot. The boss is unchanged. The same game and boss with four sets of saved 34.9 km heroes, 72 fights each. "Stuck" means lost 12 times in a row:

| Heroes | Level | First-try wins, median | Stuck |
|---|---|---|---|
| `person` before END-02 | 457-538 | 47%, 2 | 0 |
| `person` since END-02 | 436-462 | 1%, 7 | 16 |
| `person`, bot corrected | 463-519 | 60%, 1 | 0, worst 9 |
| `half`, bot corrected | 311-343 | 7%, 6 | 16 |

- **Cause.** END-02 made the bot fill the stat with the smallest share of its cap instead of the fewest points. Titan and Reaper then waited at 9 of 10 while 20-point stats filled, so Bastion and Titan Slayer, which need them full, were still at 0 at level 460. It goes by points again until the caps are gone.
- **`person` results from END-02 and BUG-44 are too pessimistic** up to the level that fills every stat, about 728. They were not run again.
- **`half` did not change.** Heroes from before END-02 are stuck in 13 of 72 fights. BUG-42's 4 of 36 was a small sample.
- **`gates.mjs` counted some wins as losses.** It stopped a run 100 m past the gate, but a boss can arrive later than that: 28 stuck `half` fights were really 16. It now allows 400 m.

### Regen in fights

GAME-11 (2026-12-23). HP regen used to run only on the walk. It now also runs in a fight, at `FIGHT_REGEN` = 0.1 of that rate.

First-try wins of 24 (6 saved heroes, 4 fights each) and median tries, same heroes and luck in each column:

| Gate | `person`: none, 0.1, 0.2 | `half`: none, 0.1, 0.2 |
|---|---|---|
| 2 km | 19, 21, 22; all 1 | 24, 24, 24; all 1 |
| 4 km | 11, 11, 16; 2, 2, **1** | 22, 23, 24; all 1 |
| 7 km | 18, 20, 21; all 1 | 24, 24, 24; all 1 |
| 10 km | 12, 13, 13; 1.5, 1, 1 | 21, 21, 21; all 1 |
| 13 km | 8, 8, 8; all 2 | 12, 12, 12; all 1.5 |
| 16 km | 7, 8, 9; 3.5, 3.5, 3 | 20, 21, 22; all 1 |
| 19 km | 2, 2, 2; 4, 3.5, 4 | 20, 21, 21; all 1 |
| 22 km | 7, 7, 7; all 5 | 15, 15, 16; all 1 |

- **0.2 was rejected** because it makes 4 km clearly easier. Its run was stopped after 24.9 km.
- **At 0.1 the 25 km gate and the World bosses gave the same results as before** (World bosses with `person` only). One missed dodge decides those fights.
- **Full road to 25 km, 12 seeds per hero, with and without it:** nobody was stuck, and each gate had at most two more or fewer first-try wins. The `person` median moved from 3 to 1.5 at 19 km and from 2 to 3.5 at 25 km, on one and two more first-try wins, so that is mostly chance.
- **Several gates read softer than their sections above,** with or without regen: at 16 km `person` took a median of 1.5 tries on main in this run, against 3.5 in BUG-29's.

## Endless road

Built in END-01. It replaces the [ranks](#ranks).

- **Blocks.** From 37 km each 2 km block has two mini-bosses with a region 9 boss between them, then a World boss. The six World bosses return in chapter order. The mini-bosses take turns through all ten.
- **Stats.** Each block adds ×1.15 health, ×1.15 damage and ×1.06 XP to the last chapter row, by metre (`ENDLESS_STEP`, tuned in [END-02](#stats-past-the-caps)). World bosses keep `WORLD_TUNE`. The rank tints and buffs are gone.
- **Rewards.** Each loop of six blocks adds one mark per chapter win and 5 points of signature chance, up to 30%.
- **Saves.** `S.chapter.endless` counts wins past the chapter, `S.chapter.cleared` stops at 24. `S.rank` is gone: such a hero keeps the metre it read on the HUD, its graves and marks, and goes on at the boss of that block. First meetings it has missed come first. By metre the foes are within about three steps of the rank's.
- **A World boss added later** is met before the loop goes on. Nobody moves.

Walk with the first steps (×1.06, ×1.05, ×1.06) from saved 36.9 km heroes to 51.6 km, one loop and the first block of the next, six seeds each:

| Hero | Level, 37 to 51.5 km | Seconds per kill | Bosses won first try | The First Being again, tries |
|---|---|---|---|---|
| `person` | 579 to 1208 | 0.8-1.4 | all others | 1, 1, 1, 3, 1, 1 |
| `half` (3 of 6) | 349 to 1046 | 1.0-2.0 | all others | 1, 5, 9 |

- Three `half` heroes were stuck at the first First Being, before this road.
- Kill times held steady, but the road was easy apart from The First Being. END-02 raised the steps.

## Stats past the caps

Built in END-02. The owner's rule is in [Unlimited endgame](../game-design.md#unlimited-endgame). The agent chose the details and numbers.

- **Unlock.** Filling the last stat or move lifts every cap for good (`S.uncapped`). A respec keeps it, and so does a stat added later. Filling all 75 rows takes level 728.
- **Diminishing returns** (`taper` in save.js). Up to the old cap nothing changes. Past it each point cuts what is left, so the total nears 100% and never reaches it: damage taken from 60%, damage from bosses from 50%, special cooldown from 50%, the finisher's cooldown skip from 50%, crit chance from 75%. These rows show the hero's total.
- **Also bent.** Walk speed nears ×5, so the road stays playable. XP and boss XP bend, or levels buy XP and run away. Strength and Vitality stop compounding at 20 and add their flat share.
- **The rest has no limit.** Plate Breaker goes past full damage. Phantom Barrage gains damage but no more hits.
- **Levels** past 728 cost (level / 728)³ times more. At the old pace damage grew 50 times between 42 and 78 km.

Walk from saved 36.9 km heroes. `focus` is `person` with every point past the caps in Strength, Vitality, Apex, Overlord and Bastion.

| Hero | Runs | Level | Seconds per kill | Deaths past the first First Being |
|---|---|---|---|---|
| `half` to 60 km | 10, 4 got past the first First Being | 332-378 to about 1100 | 2 to 48 km, then 0.6-1.0 | 3, 14, 0 and 7, all to World bosses |
| `person` to 150 km | 2 | 600 to 2750 | 0.5, 1.3 at 100 km, 3.8-4.8 at 150 km | 0 |
| `focus` to 150 km | 2 | 600 to 2140 | 0.5, 1.1 at 100 km, 9-10 at 150 km | 4 and 6, from about 126 km |

- **Steps tried.** ×1.06 health and ×1.05 damage: kills took 0.4 s for good. ×1.2 and ×1.2: a wall at 110 to 140 km, and the only `half` hero to pass the first First Being was stuck at the second.

BUG-44 (2026-12-24, the agent's choice). On the endless road a blow above 5% of a World boss's max HP is bent: 5% x (blow / 5%)^0.3 (`WORLD_HIDE`). More damage always does more, and smaller blows are untouched. More health would have stopped the weaker heroes. Seconds per win, median of saved 36.9 km heroes:

| Hero | 39 km | 41 km | 43 km | 45 km | 47 km | 49 km | Past 49 km |
|---|---|---|---|---|---|---|---|
| `person`, 6 runs, before | 7 | 5 | 0.4 | 0.4 | 0.7 | 0.5 | |
| `person`, 6 runs, after | 14 | 14 | 10 | 9 | 11 | 12 | 5 to 10 up to 85 km |
| `half`, 30 runs, before | 25 | 38 | 19 | 13 | 25 | 24 | |
| `half`, 30 runs, after | 28 | 39 | 22 | 15 | 20 | 22 | |

- **`half` still passes 37 to 49 km:** 20 of 30 runs, 23 before. Median tries went from 3.5 to 5 at 47 km and from 6 to 7 at 49 km, so it may be a little harder there.
- **The chapter keeps its fights.** `gates.mjs` calls all six World bosses from 27 to 37 km the same as before. Bent there too, The First Being beat every `person` 12 times: one missed dodge kills, so its fights must stay short.
- **Tried for `person`:** 2% and 0.2 took 17 to 46 s, 3% and 0.2 10 to 29 s, 5% and 0.2 7 to 20 s.

## Ranks

History, replaced by the [endless road](#endless-road) in END-01. Built in REG-18. The agent chose the names, buffs and numbers, because the owner asked not to be paused with questions.

- **Start.** A rank begins at the first boss crossing after every released chapter boss is won, now 37.5 km. A dark screen names it, then the road starts again at region 1 and ends with the World boss chapter.
- **Ranks.** Veteran: blue tint, every foe wears armour. Ancient: gold tint, every foe heals with its hits. After that Ancient 2, Ancient 3 and so on. Buffs do not add up over ranks.
- **Stats.** Every foe starts one step above the end of the chapter. Each region or 2 km of chapter adds a step: ×1.06 health, ×1.05 damage, ×1.06 XP (`RANK_STEP`). The regions' own ×1.7 steps would stall any hero.
- **Bosses.** Each rank adds one mark per win and 5 points of signature chance, up to 30%.
- **Saves.** `S.rank` holds the rank number, the metres walked before it and the place in this rank's chapter. `G.dist` and `S.dist` count from the start of the rank. `roadMetre()` gives the whole road, for the HUD and records.
- **When R6 to R9 lengthen the chapter,** nobody moves. A hero already in a rank keeps it and meets the new bosses at the end of that rank. A hero who has not started one meets them first. Rank stats rise with the new last row of the chapter.
- **Blood Rite** now heals a boss at most a quarter bar per fight. Before, the Veteran World Serpent outhealed a slow axe for ever. This limit holds on the first road too.

Walk from saved 35.4 km heroes to 74 km, two seeds each, with no deaths and every boss beaten:

| Hero | Level | Seconds per kill, start and end of Veteran, Ancient | Longest boss | Time |
|---|---|---|---|---|
| `half` | 307-321 to 623-630 | 2.2-2.4, 3.2-3.4, 2.8-3.0 | 148 s | 184-196 min |
| `person` | 391-414 to 1484-1592 | 2.1-2.6, 1.0-1.5, 1.6 | 76 s | 60-66 min |

- With ×1.08 health `half` rose to 4.2-4.5 s a kill, so the step came down.
- Ranks are easy for `person`: it outgrows them. Nobody died, so damage is on the low side for both. Ancient was walked for 3 km only.

## With all nine regions converted

- **Areas (REG-02).** `opening` in [world/rig/master.json](../../world/rig/master.json) holds each area's length: 25 areas of 1 km. The chapter then loops through all of them from Emerald Meadows, 120 m each.
- **Darkness (REG-02, proposed values).** Full daylight to 1 km, then 10% dark at 2 km, 26% at 4 km, half near 8 km and 91% at 25 km. It was 63% at 2 km and 87% at 4 km. Content past 4 km is therefore brighter than before.
- **The old stat formulas are gone (REG-20).** The regions end where the [chapter](#world-boss-chapter-from-25-km) starts, and both have fixed stats. A type with no home region shows region 9's row in Practice and Rig Studio.

## Full audit (REG-22)

2026-12-23, on main after BUG-28. Twelve seeds each of `person`, `half` (dodges half) and `mash` (never dodges), from a fresh save to 37.6 km, nothing injected. `person` was then run again to 42 km. Nothing was tuned. **All 36 reached the goal and nobody was stuck.** Deaths per hero, median and most: `person` 10, 16; `half` 4.5, 8; `mash` 9, 11.

**Per region, median hero.** Time is game time, replays included. Deaths are the total of 12 heroes and count a gate boss in the region it opens. Kill is seconds per ordinary foe.

| Region, end | Level at the end, target | `person` | `half` | `mash` | Minutes `person`, `half`, `mash` | Deaths `person`, `half`, `mash` | Kill `person`, `half`, `mash` |
|---|---:|---:|---:|---:|---|---|---|
| 1, 2 km | 24 | 32.5 | 29 | 30 | 13.8, 6.8, 8.3 | 19, 0, 5 | 2.8, 1.2, 1.8 |
| 2, 4 km | 43 | 53.5 | 49 | 51 | 17.7, 6.1, 7.4 | 20, 0, 3 | 2.2, 0.9, 1.5 |
| 3, 7 km | 73 | 81.5 | 77 | 78.5 | 15.4, 8.0, 11.5 | 12, 1, 6 | 1.8, 1.1, 1.4 |
| 4, 10 km | 109 | 114.5 | 104.5 | 106 | 20.8, 12.3, 15.8 | 1, 1, 8 | 1.6, 1.2, 1.4 |
| 5, 13 km | 128 | 152.5 | 131 | 133 | 23.6, 10.1, 12.6 | 10, 1, 4 | 1.6, 0.9, 1.1 |
| 6, 16 km | 147 | 185 | 158 | 172.5 | 14.1, 8.9, 18.6 | 26, 13, 49 | 1.3, 0.8, 1.0 |
| 7, 19 km | 162 | 223 | 183 | 196 | 13.4, 11.2, 11.2 | 0, 0, 0 | 1.4, 1.2, 1.0 |
| 8, 22 km | 190 | 277.5 | 213 | 223.5 | 19.2, 14.5, 17.1 | 1, 0, 2 | 1.4, 1.2, 1.2 |
| 9, 25 km | 210 | 323.5 | 242.5 | 250 | 6.5, 6.7, 7.4 | 8, 5, 4 | 1.3, 0.9, 0.9 |
| Chapter, 35 km | none | 423.5 | 307.5 | 313.5 | 15.7, 22.3, 23.4 | 18, 27, 10, all at the 25 km gate | 1.1 to 2.0, 0.5 to 1.8, 0.6 to 2.2 |

The whole way to 25 km takes `person` 145 minutes, `half` 85 and `mash` 109.

**Tries per gate.** First-try wins of 12, then median and most tries:

| Gate | `person` | `half` | `mash` |
|---|---|---|---|
| 2 km, Ogre Brute | 10; 1, 3 | 12; 1, 1 | 12; 1, 1 |
| 4 km, Orc Warchief | 4; 2, 4 | 11; 1, 2 | 9; 1, 3 |
| 7 km, Tempest Hydra | 11; 1, 2 | 11; 1, 2 | 9; 1, 3 |
| 10 km, Wraith Knight | 7; 1, 4 | 11; 1, 2 | 8; 1, 2 |
| 13 km, Dusk Wyrm | 5; 2.5, 8 | 4; 2, 4 | 3; 6, 7 |
| 16 km, Abyss Leviathan | 12; 1, 1 | 12; 1, 1 | 12; 1, 1 |
| 19 km, Ember Drake | 11; 1, 2 | 12; 1, 1 | 10; 1, 2 |
| 22 km, Eclipse Devourer | 7; 1, 5 | 8; 1, 3 | 9; 1, 3 |
| 25 km, Veiled Seraph | 5; 2, 6 | 2; 3, 9 | 6; 1.5, 3 |
| All 15 chapter bosses | 12; 1, 1 | 12; 1, 1 | 12; 1, 1 |

At 37.6 km four of the `person` heroes had not met the last chapter boss. Three met it in the longer run and one still had not at 42 km. No hero lost to any they met.

- **A Blood Moon empties the chapter road (BUG-30).** A chapter boss waits for the moon to set, and no foe spawns once its crossing is passed. So the hero walks on alone for up to 60 seconds: about 0.5 to 3 km without a foe, a boss or XP. It hit 11 of 12 `person` heroes, who walk fastest, and 5 of the 8 others checked. It pushes the first rank from 35.5 km to as far as 41 km. The regions are not affected. Fixed since: the moon now sets when a chapter boss is due.
- **Nothing after 25 km is dangerous (BUG-31).** Nobody died there in 36 runs, nor in 12 to 42 km. World bosses fall first time, in 26 to 46 s at the median for the Colossus and 33 to 96 s for the Abyssal One.
- **The first rank is as easy.** Eleven of 12 `person` heroes won the chapter, at level 444 to 589, and those who got to the rank's bosses won all of them first time, Orc Warchief at the latest in 14 s. `half` and `mash` enter near level 315 and need 50 to 67 s for Ogre Brute. Kill times are 0.8 to 1.5 s for most `person` heroes and 2 to 3 s for the others.
- **Gates.** Only 4, 13 and 25 km pass the gate test for `person`. 25 km now passes with new heroes and no change, which is evidence for BUG-23. 10, 16 and 19 km stay soft (BUG-29), and so does 22 km (BUG-27, now [nearly there](#gate-at-22-km-again)). 2 and 7 km are soft too, as accepted when they were built, so they have no ticket.
- **13 km is the hardest place** for heroes who never dodge: 49 of their 91 deaths.
- **Gentle test: all nine borders pass** for all three heroes, 25 km included. The largest step is ×1.41, `half` into region 4.
- **The road itself is safe after 8 km.** All 27 deaths to ordinary foes came before that, 18 of them `person` before 3.2 km, 7 of those to Bandit Bruiser.
- **Mini-bosses from 5 to 24 km never won a fight,** 0 losses in 36 runs each.
- **Levels** run ahead of target from region 5 on: at 25 km by 33 for `half` and 114 for `person`.
- **Not covered:** the later regions of the rank, Ancient, real play on a phone, and heroes who spend no points.

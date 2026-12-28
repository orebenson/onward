# Onward browser bots

From the repository root, use Node 22+ and Playwright with Chromium. A machine that already has both can skip the first two commands. These are developer tools only.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/bot.mjs
SEED=17 SHOTS=/tmp/onward node tests/bot.mjs stamina eye
```

The runner uses `CHROMIUM`, then `/usr/bin/chromium` if installed, then Playwright's Chromium. It serves only browser assets under `/onward/` on a temporary loopback port. Each scenario opens a fresh page in a private test context with empty storage and a 390 × 844 viewport. Nothing touches a player's save.

Read one JSON line per scenario on stdout. Each includes the name, seed, pass flag, metrics and errors. Any assertion, console error or page exception fails the command. Replay with the same name, seed (default 17), browser and checkout. Set `SHOTS` to save a final phone screenshot per case including failures. The runner controls game frames at 30 Hz and seeds Math.random. Weapon contact frames and the sky check render at full rate. Travel and timed boss rituals sample at 5 Hz to save CPU. Use `FULL_RENDER=1` to draw every frame. Browser layout, timers, image loading and CSS transitions still run in real time.

### Fresh campaign profiles

Run `SEED=17 node tests/bot.mjs runBasic runDodge runStats runGear runBoth` explicitly. These longer scenarios stop at the first death or 2,200 m. They fail after a minute with no new ground and no foe hurt (a stall), or after 1,500 s of play. Each starts a new page, spends no time or resources outside play, attacks in range at five taps per second, and uses no specials. All except runBasic attempt a dodge within 120 ms of a scheduled beat. RunStats spends earned points alternating Strength and Vitality. RunGear equips a drop when its slot is empty or rarity increases. RunBoth does both.

`runDodgeAll` and `runDodgeHalf` spend nothing, like runDodge, but also dodge arrows, spells and ground waves as they arrive. The half profile dodges each attack with 50% odds. runDodge hops when a wave launches, so the Ogre Brute always hits it.

Read `distance` as the distance before respawn and `firstDeath` as absent for a survivor. Hits and avoided beats count enemy contacts, excluding spatial misses, which `misses` counts by rig (`+rank` for a foe behind the front one). Stalls count attempts while under the displayed stamina cost. Boss times are simulation seconds from encounter start to defeat, with `elapsed` for interrupted fights. The area mix counts each spawned actor once. The scenario uses the same simulation and transform sampling as the other bots. It calls render on every frame to preserve the visual random draws interleaved with combat rolls. For speed it skips canvas paint calls except with `SHOTS` or `FULL_RENDER=1`. Keep seed, renderer settings and browser constant for comparisons. Use the accelerated route scenarios separately to verify later progression.

`regions` plays whole campaigns on fixed seeds (12 per hero), ignoring `SEED`, and reports level, damage, HP, kills per km, XP, time to kill and boss tries every 500 m. The heroes are `mash` (never dodges), `half`, `perfect` and `bare` (half, no points or gear until a death spends them). A run ends at the goal, after 12 deaths without progress or after six simulated hours. Settings:

- `REGION_END=25000` sets the goal in metres, 14,500 by default.
- `REGION_PROFILES=half,perfect` picks heroes. Five more styles run only when named, all of them building: `quarter` dodges a quarter, the others half. `slow` taps twice a second, `power` buys Strength and Critical first, `tank` Vitality, Guard and Leech, `flurry` buys and casts Flurry.
- `REGION_SEEDS=40` sets the seeds per hero.
- `REGION_PROFILES=person` adds a human-like hero, off by default: 0.2 to 0.4 s reaction to the attack-bar flash, a quarter of the flashes missed, four taps a second, points spread over the basic stats and, once those are full, over every open one. Tune first-time difficulty with it. `focus` is the same hero with every point past the caps in five strong stats. A bot hero with points to spend and a stat still open fails the run.
- `REGION_RAW=/tmp/regions.json` saves every run as it finishes. Each run lists the gear it picked up (`gear`) and each death with its killer and the foes in play (`falls`), and `region_report.py` prints how many new pieces each 500 m gave.
- Tune a boss without replaying the road. `REGION_END=21900 REGION_SAVE=h.json` keeps each hero that got just short of it (stuck ones are left out), then `REGION_LOAD=h.json REGION_END=22200 REGION_SWEEP=1x1,1.2x1,1.2x1.1` fights it at each health x damage factor and reports first-try wins and tries. Save again after changing anything before that metre. Add `REGION_REPEATS=4` to fight each hero's boss four times with other luck: one fight per hero says little. With `REGION_RAW` set, `region_report.py` sums such a run up per boss, strength and profile. Heavy blows that take a share of max HP ignore the damage factor. Confirm the chosen value with one full 12-seed run.
  - `node tools/heroes.mjs 9900 12900` builds and reuses those heroes, running new seeds until `REGION_SEEDS` of each profile arrive; pass the printed path as `REGION_LOAD`. Branches never overwrite each other's: a branch reuses the heroes of the nearest commit it stems from, and only a change to the bot's walk (between the `walk` marks in `bot.mjs`) rebuilds them all. Use `--fresh` after changing anything they met on the way.
- **Did a change move a gate?** `node tools/gates.mjs [gate metre...]` fights all 14 gates, or those named, with the same saved heroes and luck in main's game and in yours, and prints first-try wins, median and worst tries side by side. It screens with 2 fights per hero given up after 6 lost tries, and goes on to 4 fights and 12 tries only at gates that got harder or easier. `--full` does that everywhere, `REGION_PROFILES`, `REGION_SEEDS` and `REGION_REPEATS` work as above. Results are kept per game, so main is fought once per version. The heroes walked main's road, so a change to the road itself still needs a full `regions` run.
- `REGION_TRIAL=1` plays the proposed region table instead of the game's stats. It replaces the enemy, pool and boss functions in the test page only. Past 25 km it hands over to the real World boss chapter, so `REGION_END=35600` tests that on the finished road. The game never reads the table.

All four heroes to 25 km take about 10 minutes, so run it in the background. For the gentle test compare `kill` (seconds to kill an ordinary foe) on both sides of a region boundary.

### Regression cases

- `smoke` checks that every non-chapter enemy names its region and stands in that region's bosses, foes and pools only, then equips Sol, Iona and two relic pieces, reloads the campaign, checks Practice save isolation, compares every enemy’s campaign scale with Rig Studio, then opens World Studio.
- `nestedJoints` compares every unparented creature pose with its independent formula, then nests the Colossus arms in memory and checks the drawn and sampled strike point, unchanged joints, repeatability and broken parent maps.
- `closeLayers` gives the Colossus temporary close-up art and phase swaps, then checks fallback, the largest crops, reveal damage, the memory cap and release across 12 retries.
- `opening` attacks in range from a new campaign and records each of the first three targets’ rig, scale, ground-to-bar height in game pixels and distance. It requires a short Burrhog, a hero-sized Bandit Raider and a tall Briar Warden in sequence.
- `sizing` checks every enemy that uses the hero skeleton (no custom motion). It constructs normal, elite and swarm variants, applies the swarm adjustment, and requires all three to render at the hero’s scale. It then stages the Hollow Strider at 1,750 m and checks its height as it prepares to strike. Run `node tests/bot.mjs opening sizing smoke` to include the studio comparison.
- `areas` checks the length and order of the opening areas, the region pools (home types, fodder, swarms and first distances), the pool and music on both sides of every boundary over the opening road and two loops and the general-pool fallback. Then it walks the first 4 km ten times through the real spawner, fails on any other region's type and logs the mix per stretch.
- `signatures` walks 28 km, greater foes set aside, through the real spawner at one large area foe per 200 m in the regions, then per 100 m and per 150 m, logs both, then checks the opening, boss priority, Blood Moon, spacing, the handover to greater foes at 13 km and back between 19 and 22 km and that each foe's blows connect.
- `stamina` postpones spawns, drains stamina through lunges, checks double taps, the bar, exhaustion, dodge, recovery and a new attack.
- `flurry` learns Flurry, casts it on an empty bar and checks free swings through the whole combo, the HUD, expiry, pause, dodge, weapon and armour discounts, ranks, respec, undo and death.
- `staminaHud` checks the next-swing threshold mark when full, exhausted, exactly affordable, discounted, chained and free, and the dodge readiness cue.
- `dodgeWindow` checks that a hit is avoided exactly while the dodge is on screen: boundaries at 30, 60 and 120 Hz, heavy and ordinary blows, a waiting blade, an arrow, slowed time, pause, a meteor cast mid-dodge, one refund per dodge and a later beat landing.
- `dodgeCue` fights every foe and chapter phase and taps the dodge 0, 0.1, 0.2 and 0.3 s into the attack-bar flash. No blow may land.
- `regionStats` checks that every type has one health, damage and XP across a region for a fresh and a maxed hero, the opening values, boss rows, the step at 25 km into the World boss chapter, and that the chapter is fixed too. `smoke` compares the fixed stats in Practice with Rig Studio.
- `roadPay` checks that foes pay more XP the more road was walked per foe, never less than plain and never above the cap, and nothing extra for bosses, in the opening, or past 25 km.
- `regionEffects` checks both sides of the start of elites, their ability count, the boss plate, Blood Moon, swarms, heavies and boss adds, then that Chill, Mire, Burn and Eclipse each act in their one area only.
- `regionBosses` checks the boss schedule, sizes and Bestiary distances, then meets each region boss through a campaign save: a reload during the fight, a death, the grave, a reload, the retry, the win and the next crossing, with no boss at 1.5 and 3.5 km.
- `regionFoes` checks that a rig marked held never spawns, that the Bandit Bruiser's wheel blocks between blows only, that a Goblin Sapper killed in time never explodes, that the Pallbearer's lid is down between blows only, and one hit and one dodge each for the marksman, bruiser, sapper, outrider and the foes of regions 3 to 8.
- `vampiric` puts a Vampiric, Shielded and Warded elite against a weak hero who never dodges or dies, and checks it heals one full bar at most and falls, while the same fight without the limit does not end.
- `contactClock` compares the sampled strike point with the drawn one for all enemies and the hero, then checks that hits, misses and arrows give one outcome at the same time at 20, 30, 60 and 120 Hz with drawing skipped or late.
- `darkness` checks the world darkness curve, that the opening areas stay light, and samples rendered sky brightness in the first meadow and three on the loop past the regions.
- `statTree` spends points, checks the point cap, unlock and relock refunds, the MAX multiplier, respec and undo.
- `moveOrder` checks locked rows sort by points still needed, shared prerequisites count once, ties and milestones, and that unlocking keeps the pressed button in place.
- `levelup` checks XP thresholds, the stat point and heal on level up, and chained levels.
- `boundaries` checks travel and combat at fixed stats across four kits and the bosses at 13.5 and 14 km.
- `regen` checks HP regen on the walk and at its smaller share in a fight, with Mire and healing gear, never past full health or while dead.
- `death` checks the 200 m setback, boss reset, that the starter kit leaves no grave, auto-spend of unspent points and the floor at 0 m.
- `gear` checks that locked pieces are not wearable, awards, `lookSanitize` fallbacks, boss drops preferring rares and gear stats.
- `rarities` checks nine tiers, bounded stats, ownership and source isolation.
- `forms` checks the four-second special-triggered form and isolated echo.
- `chapterRewards` checks World exclusivity, mark fallback and persisted pickups.
- `purchases` checks offer gates, cancellation, race protection, affordability and double spend.
- `discovery` checks spoiler hiding, automatic returns, guarantees and read-only collection progress.
- `attackSpeed` checks that the 0.88 and 1.25 intervals scale contact, tap gap and recovery in full, that weapon, armour and Chill multiply, and that every interval tooltip states the real percentage.
- `lightAttacks` checks the four giants: heavy and light attacks take turns in both phases, both light blows land on their beat and share one attack's damage, guard, HP and damage-taken armour soften them, a heavy still takes 30% whatever is worn, one dodge slips both, and the rig's `light` pose is exact at contact.
- `worldBlows` checks the World bosses: ordinary and heavy sequences take turns, an ordinary one shares its damage over its blows and guard softens it, and a heavy still takes its share of max HP.
- `gearAudit` replays the same seeded fights with different gear and points at 550, 1,100 and 2,000 m and reports duplicate pieces, caps, fight seconds, HP lost (as a share of max HP, `heavy` is the part guard cannot reduce), missed swings, and each weapon and armour rule with its stats muted. `interval` repeats four fights at 120 Hz with only the attack interval changed. `flurry` there has free swings and a tap every frame, so the swing alone sets the pace. `giants` fights the four giants at their own distances, bare, with defence gear and with HP gear, never dodging and dodging each attack at even odds. It uses 12 fixed seeds of its own, so `SEED` does not change it. Nobody dodges, HP refills every frame and an unfinished fight stops at 120 s. Compare rows with each other, not with campaign runs.
- `perkTrial` compares the two GAME-06b trial perks, Second Breath and Brace, with the same armour piece without its perk, in the `gearAudit` fights and with every second beat dodged. The perk values exist only in this scenario. It checks the refund and its limits, heavy hits survived, that another armour cannot stack, the GEAR tooltips and that normal play has neither perk. `won` is the share of 12 fights finished before losing one full HP bar.
- `quarryWeapons` checks W1 tips, swings, plate wear and campaign exclusion.
- `titanSets` checks the six independent Colossus sets, lift, stamina and signature gate.
- `greater` verifies the first three field encounters, their tells, close hits, dodges, misses and recovery with a follower.
- `foreshadow` checks the 23 km threshold, that greater foes follow distance and not chapter wins, gear visibility and independent grounded drops.
- `behemoth` checks Iron Behemoth, Stone Giant, Frost Wyrm, Infernal Titan, Abyssal Spider, Mountain Troll, Thunder Golem and Drowned Idol joints, the two hammer impacts, interrupt and repeat XP.
- `quarryBlow` checks the L1 milestone, Sunder prerequisite, single hit on plate break, cooldown, no target and respec.
- `giantPalm` verifies W1, Shockwave, one hit per living enemy, one form activation, empty casts and respec.
- `worldOne` checks all four Colossus joint handoffs, both attack sequences, overkill, grounded and airborne play.
- `firstBlock` runs the live 25.5–27 km crossing sequence, checks real swing contacts, rewards, purchase, equipment, reload and the fallback.
- `serpentWeapons` checks opening cost, shield, reach, delayed sting, return cut and cancellation when the first target dies.
- `threadCutter` checks the L5 and Whirlwind gates, two arcs per foe at rank 1 and 5, a single stagger credit, an empty cast and respec.
- `rootChoir` checks the W3 and Recovery gates, three healing pulses, the max HP clamp, recast refresh, death and respec.
- `worldFive` walks the Abyssal One's three phases, checks ink in flight resolves once through the limb swap and the whirlpool never moves the hero.
- `worldNine` plays the First Being's three phases on the ground and in flight, checks the hand, the chord and the false lift, a harmless reveal and one victory per slot.
- `worldFour` plays the Eternal King's three phases in normal and reduced effects and checks the false lift deals no damage, spends no dodge and never shows the live cue.
- `worldThree` checks the Living Mountain thumb, fault and chin handoffs, decorative pebbles, both fault cues, interrupts, dodges and a safe reveal.
- `idolTide` dodges every Drowned Idol beat and checks the ground line, hero footing and stage focus never move.
- `ironPistons` dodges the Iron Behemoth's stomp and both hammers and checks every base lands flat on its lane.
- `stoneGrip` checks the Stone Giant's boulder leaves the claw, lands flat and is picked up again, and that both sweeps cross the hero.
- `titanVents` dodges every Infernal Titan beat and checks the heel and fist land flat, the heel plates part and the fist stays down until the eruption.
- `moonEclipse` dodges every Hollow Moon beat with sound muted and checks the eclipse and lens flare leave the HUD rows unchanged.
- `sphinxFeint` checks that the Solar Sphinx's paw feint draws no ring and deals no damage, then dodges the swipe, charge and beam with muted labels and strikes.
- `golemArcs` dodges every Thunder Golem beat with sound muted and checks each label and strike drawing still appears.
- `trollRecovery` frame-steps a dodge before every Mountain Troll beat in both phases and checks the dodge is ready again after each recovery.
- `spiderWeb` checks the Abyssal Spider needle web, stamina pause, unblocked dodge, the double bite and web cleanup on defeat and death.
- `abyssFoes` checks the coil, flash and lowered-horn tells with hit, dodge, miss, step-back and recovery, plus the finisher interrupt on the widow's coils.
- `mountainFoes` checks the bud, feint and raised shield tells with hit, dodge, miss and recovery, a finisher interrupt and shield blocking.
- `abyssWeapons` stages the three Abyssal weapons and checks miss cost, prong strikes, undertow against normal and heavy hits, interrupt and reach.
- `kingWeapons` stages the three Eternal King weapons and checks miss cost, parry counter, halberd sweep, lone-foe burst, interrupt and reach.
- `abyssSets` stages the six Abyssal One sets and checks heavy reduction, dodge stamina, boss damage, capped life steal, the anchor ward and the capped void pulse with an empty-field discard.
- `kingSets` stages the six Eternal King sets and checks defence, combo, blade, low-HP healing, crit and the three-soldier court.
- `mountainSets` checks six Living Mountain sets: gate, restore, flight, regen, healing, finisher, elite damage, splash range and the Living Fortress ward against a dodge, an ordinary hit and two heavies.
- `serpentSets` checks four flying and two grounded sets, opener costs, projectile protection, shield counter and one venom charge.
- `serpentWake` checks unlock, cooldown, respec, form activation and delayed contacts bound to the original targets.
- `dawnShield` checks the gate, guard building to its cap with HP unchanged, soaking and overflow, and that the shield never heals.
- `deepCurrent` checks the gate and that Deep Current strikes only the front foe, including a flyer listed after a grounded foe.
- `royalGuard` learns Royal Guard and checks the single caught hit, one non-recursive counter, heavy bypass, refresh, expiry, death and respec.
- `iceMantle` checks the clear gate, respec, cooldown, expiry, dodge, heavy bypass and single absorption.
- `reedFoes` checks neck alternation, delayed arrow, pawing, misses, dodges and recovery.
- `worldTwo` checks one actor, stable contact, venom cancellation, dodge beats, staggers and reveal with and without flight.
- `secondBlock` plays the Serpent crossings, death retry, grounded attacks, gates, guarantee and the 29.5 km handoff.
- `thirdBlock` plays the Mountain crossings, death retry, grounded attacks, gates, guarantee, purchase and the 31.5 km handoff.
- `fifthBlock` plays the 33.5–35 km crossings from sixteen clears: entry gates, a death retry, four victories, the W5 guarantee, a purchase, move gates and the finale block that follows.
- `finaleBlock` plays the 35.5–37 km crossings, then closes the game during the reveal and during the ending: one win, one reward, an ending that plays to its last line once, and a hero out of a rank who meets it on the endless road.
- `fourthBlock` plays the Eternal King crossings, death retry, grounded attacks, gates, guarantee, purchase and the 33.5 km handoff.
- `giantSwords` checks the three oversized swords: tip length against the hero, class rules, boss-only drop gates, save restore and tip contact on live swings.
- `summitWeapons` checks stagger exclusions, line penetration, finisher damage, stamina, reach and single interrupt credit.
- `armourMotion` checks mixed-kit flight, sealed helmets, rejected taps, strike and dodge motion, landing and grounded finishers.
- `colossal` stages a stationary Ogre Brute with four contact phases, interrupt, reveal, pause, speed and reduced effects.
- `flyingHits` gives a hovering hero each giant sword and checks that every foe's blow lands, touches him rather than passing under his feet, and lands at the same time and place as on the ground.
- `contacts` checks sword and lance reach, armour plates, area damage and a five-hit barrage across a boss part handoff.
- `schedule` exercises two automatic chapter cycles and a simulated release, including death and reload. A hero walking under a Blood Moon must meet the chapter boss at its crossing (BUG-30).
- `mute` checks the separate music and SFX mutes, the legacy `onward_mute` key that the campaign save is untouched, and that game sound asks to mix with other apps and plays no media element.
- `musicLogic` checks that all 13 areas resolve to one of the nine region palettes, the fallback for unknown areas, related keys, biome looping, a different and stable tune for each boss, and the intensity states.
- `musicBars` checks the layers, note events and tempo for every intensity and region, that a fight only adds slow war drums to the explore music, and that every boss keeps its own tune, in key, in both phases.
- `musicPlay` drives the player against a fake audio clock: look-ahead, bar-line and phrase changes, one key per boss fight, suspended or muted contexts and odd boss ids.
- `musicWalk` runs down the whole road from 0 m at 18.5, 60 and 400 m/s with fights on the way. The region may only change at the start of a four-bar phrase and the tempo only on a bar line. It starts on the road because the 120 m areas after it alias with a phrase at high speed.
- `musicFixes` checks that music tempo ignores game speed, that a one-frame boss corpse still gets the victory bells at once, and that audio exceptions never reach the game loop.
- `musicRender` renders every region palette in every music state (explore, fight, boss, phase2, final, kill) offline. It fails on silence, invalid samples, clipping or a peak of 0.8 or more, and reports loudness, longest quiet gap, voices and CPU cost. It then plays all 42 bosses with busy sound effects on top, and checks clipping, that the heartbeat stands out in the final stand and that the kill bells are on time. The [method](../docs/plans/dungeon-music.md#baseline-mus-01) is in the music plan. `MUSIC_CLIPS=/tmp/onward-clips node tests/bot.mjs musicRender` also saves one WAV per combination there, and one whole boss fight per region. Explore and fight clips run for 12 bars, until the music repeats. The folder must be outside any git checkout.
- `musicInstruments` plays each dungeon instrument alone at three pitches and checks level, clicks, invalid samples, that the note and its reverb end, and that finished notes leave the audio graph. It also checks one reverb per audio context, no use of Math.random and that the music mute cuts notes and reverb at once, even with no game frame running. `MUSIC_CLIPS` saves its clips too.
- `chapterSave` checks migration, an old save with a boss still due at 16 km, pending crossings, duplicate victory, the rank after the finale and reset.
- `endless` walks one loop of the endless road and the first block of the next: order, stat steps, marks, how a save in a rank moves, and what a save keeps when the chapter grows.
- `saves` checks save round trip, old save migration and corrupt save fallback.
- `uncapped` fills the last stat, checks that every stat and move keeps giving something past its cap, that the unlock survives a reload and a respec, that no reduction reaches 100% at any level, and that one blow of a full hero cannot end a World boss.
- `oldSaves` loads every save in [old-saves.json](old-saves.json), each written in the shape of an earlier release, through a real page load and save. It fails if level, XP, stats, gear, distance, graves, chapter progress or Bestiary kills are lost, or if a new save field has no example there. Add an entry for a new release; never edit an old one to make it pass. It then loads two unreadable saves and checks each is kept under `onward_v1_broken` after autosaves and reloads.
- `saveJourney` plays on from a save at 0.4, 3.3, 6.3, 12.3, 16 (boss pending) and 24.3 km: load, win a fight (the foe falls to the blow after the first that lands), die to a blow, reload and walk back to the grave. Level, XP, stats, gear, graves, retry distance and chapter progress must hold. The boss pending at 16 km must stand there again after the death and reload, and its win must count once.
- `graveSave` checks the grave save: old and damaged saves, round trip, backup and starter fallback, reserved gear that cannot be worn, bought or dropped, a boss crossing and a live death.
- `graveMarker` checks the grave marker shows the nearest distance and stacked count, that each tombstone stands at its own distance, and that both clear on recovery.
- `graveRecovery` crosses fixture graves: stacked, coincident, overshot, airborne and at a repeated boss crossing, then reloads before and on the marker. It checks one return per piece, the kept backup, deliberate re-equip, unchanged rewards and Practice isolation. It then plays a chapter boss death and a stacked field death from a campaign save, reloading after each, and checks the pending boss, the 500 m retry and that gear is wearable without graves.
- `dragon` (13,000 m, 5×), `knight` (9,000 m, 4×), `eye` (14,000 m, 5×), `angel` (15,000 m, 6×) start a level 31 fixture one metre before each milestone. The game spawns the boss. The bot times dodges from the cast state, slips the light attack that follows each sequence, breaks the next cast with Shockwave, sets boss HP to half, dodges the longer second phase and interrupts a cast with a three-hit combo. Height ratios use the rig bar-to-ground measurement relative to Samurai.

These are targeted feature checks. They read internal state and dispatch synthetic input through DOM handlers. They do not measure human reaction time, progression balance, touch target placement or visual quality.

## Add a scenario

Write a function in bot.mjs and register it by name in `cases`. Playwright runs the function inside the page, so use browser globals and the supplied argument only. Set up a fixture, drive inputs, make assertions, then return serializable metrics. Bound loops so broken gameplay fails promptly.

```js
function evade() {
  const {until, tap, check, step} = bot;
  until(() => G.hs === "home"); // 10 simulated seconds by default
  tap("#dodge");
  check(G.inv > 0, "Missing invulnerability");
  step(30);
  check(G.hs !== "dodge", "Dodge did not end");
  return {hp:G.hp};
}
```

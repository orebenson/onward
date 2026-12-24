# Game design (single source of truth for design)

Name: **Onward**.

> Sections are strictly separated: **Decided** = confirmed by the owner. **Proposed** = ideas/placeholders in the prototype that are not confirmed. **Open** = not yet decided.

## Decided
Bosses grow with distance. The camera pulls back to keep large encounters in view. Later bosses can use attacks on the scale of hero specials.
- Stamina limits repeated attacks. Players can still dodge and use learned specials when exhausted.
- Enemies vary in height from the opening fights. Dragons, eyes and angels reach four to six hero heights. Enemies taller than the hero have more intricate parts and movement. A bright, approachable world gradually gives way to eldritch horror.
- Giant battles reward reading attack timing, dodging successive blows and saving finishers or specials to interrupt casts.

### Endgame expansion — approved direction

Five blocks and the finale with its [story ending](plans/endgame-expansion.md#live-route-through-r5) are playable from 25.5 to 37 km. The [endless road](#unlimited-endgame) goes on from there. See the [R5 handoff](plans/endgame-expansion.md#agent-handoff-after-r5), [playtest response](archive/completed-tickets.md#playtest-response) and [enemy art rework](plans/enemy-art.md#full-enemy-and-boss-art-rework). See the [delivery order](STATUS.md) and [acceptance checks](tickets.md#how-to-take-one-ticket). This governs new endgame content only. How it fits the new [regions](#regions-and-fixed-enemy-stats) is [Open](#open).

- Foreshadow the chapter late in the existing route, then introduce a dedicated chapter, a story finale and endlessly harder cycles. Keep 13 greater enemies, 10 recurring Lesser Colossals, eight named World encounters and one ultimate boss in the completed chapter. Follow the [approved creature budget](#approved-creature-budget). Repeat encounters occur through progression only. Never offer a boss picker, replay link, summon item or targeted rematch in the campaign, Bestiary or player-facing Practice for these encounters.
- Keep ATTACK, DODGE and learned specials exactly as the inputs. Automatic targeting and authored poses bring vulnerable parts into reach. No jump, steering, altitude control, extra targeting, transformation input or meter. Every fight and reward is accessible on foot.
- Keep the ground and stage steady. Flight means hover, thrust, dips, aerial dodge and brief special flourishes. Grounded sets get equally strong effects. No sky travel sequences. Escalate from mountain through continental and planetary to cosmic scale. For Colossals the camera may crop the body during combat and pull back as far as needed for the death reveal. Preserve readable timing cues and fixed UI.
- Add 48 independent armour sets (20 flying, 20 grounded, eight additional boss signatures), 24 weapons and 12 specials. Successors can echo earlier designs with more wings, halos, plates or guardians. Never consume, evolve, require or overwrite a previous set. Rare transformations triggered by a successful special activation carry real temporary combat effects and preserve the chosen move.
- Keep existing rarities, then add Mythical, Ascended, Divine, Primordial and Transcendent with distinctive inventory frames and drop celebrations. Mix random drops, guaranteed milestones and earned purchases in Gear. Signature sets come only from their own World Colossal. No boss-specific purchase or replay shortcut.

### Regions and fixed enemy stats

**Decided (owner, 2026-12-22).** Fixed stats, areas, enemy pools and bosses are built for all nine regions, 0 to 25 km, and fixed stats for the World boss chapter after them. Plan and tickets: [region rework plan](plans/region-rework.md#region-rework-plan) and [REG queue](tickets.md#region-rework-queue).

- **Fixed stats.** Each enemy type has its own fixed health, damage and XP. No level, depth curve, early ease, route tier or adaptive scaling, and no random ±10% on health or damage. This reverses the 2026-12-21 choice of uncapped adaptive scaling.
- **One forward road.** Near-endless, never replayable levels. Areas may be added or changed freely.
- **Regions.** A region is 2–3 areas of about 1 km each, one tier and one clear faction, with about 6 normal enemy types. Stats stay the same across a region. Later areas bring tougher types and new mixes. A few weak older enemies may return as one-hit fodder.
- **Bosses are the walls.** Normal enemies step up gently between regions. Each region has themed mini-bosses and a gate boss that takes a few tries (2–5) through respec, gear or a few levels.
- **Death** sets the hero back 200 m (owner, 2026-12-23). Replaying it gives XP.
- **Health regen** (owner, 2026-12-23; GAME-11): HP regen also works mid-fight, slowly, and faster while walking. No new skill. In a fight it runs at a tenth of the walking rate (`FIGHT_REGEN`, set by the agent): 0.2% of max HP per second for a new hero, about 1.5% late with every regen stat. Mire and healing gear count in both. [Why a tenth](plans/region-rework.md#regen-in-fights).
- **Strong builds** may one-hit a region. That is a reward, not a fault.
- **Buffs** are elite spice only, never the difficulty curve.
- **World boss chapter (owner, 2026-12-22).** It follows region 9 as the endgame, instead of sharing the road with regions 5–9. Built in REG-17: first boss at 25.5 km, last one, The First Being, at 37 km since R9. The numbers are [proposed](#proposed-implemented-in-the-prototype-as-placeholders-not-confirmed).
- **Abyssal One (owner, 2026-12-23, BUG-37).** Make it harder and keep fixed stats. A hero who dodges should need about 2 tries; one who never dodges cannot pass it. [Numbers](plans/region-rework.md#world-bosses-again).
- **Over-levelled heroes (owner, 2026-12-23).** Leave it. A tester far ahead of the road, on a save from many versions ago, is not a reason to change stats; the Eternal King and Abyssal One will deal with him.
- **After the chapter** the road becomes [endless](#unlimited-endgame) (owner, 2026-12-23). Built in END-01. It replaces the looping ranks of REG-18.
- **Underworld**, a hellish region, sits just before Celestial Court.
- **Build order.** Regions 1–2 come first.
- **Old saves (REG-19, agent decision, owner asked not to be consulted).** An old hero stays at the distance, level and gear they saved, in the converted world, with no reset or refund. Graves open where they lie. A chapter boss already pending keeps its saved distance until it is beaten, even after the chapter moves.
- **Blood Moon (owner, 2026-12-22).** It keeps its tougher enemies (health ×1.3, damage ×1.2), a temporary exception to fixed stats.
- **Gate bosses (owner, 2026-12-22)** are exempt from Blood Moon.
- **Blood Moon and chapter bosses (BUG-30, agent decision, owner asked not to be questioned).** The moon sets at once when a chapter boss is due and the lane is clear.
- **Area effects (owner, 2026-12-22).** Chill, Mire, Burn and Eclipse each cover one area, not a whole region.
- **Area variety (2026-12-22, recommended option taken: the owner asked not to be questioned).** New long areas shift their palette and scenery halfway and have one landmark in the middle. Thornwood's new areas are the first. Older areas stay as they are.
- **Thornwood (REG-10b, 2026-12-22, same).** Region 3 runs from 4 to 7 km. Elites keep two abilities until its end. Its gate boss is softened as at 4 km, so an ordinary player is never stuck. Goblin Scouts and Archers return as its weak foes.
- **Crypt (REG-11b, 2026-12-22, same).** Region 4 runs from 7 to 10 km. Elites carry three abilities. It has no area effect. Its gate boss, Wraith Knight, is softened like the 4 and 7 km ones and keeps his four hero heights. Dire Wolf and Thorn Sentinel return as its weak foes. Its large area foes are Prism Scorpion, Blood Harbinger and Bone Colossus.
- **Frozen North (REG-12b, 2026-12-22, same).** Region 5 runs from 10 to 13 km. Elites keep three abilities. Frostpeak has Chill. Its gate boss, Dusk Wyrm, is softened like the ones before and keeps its five hero heights. Ghoul and Skeleton Guard return as its weak foes. Its large area foes are Frost Harrow, Abyss Leviathan and Ogre Brute.
- **Sunken Coast (REG-13b, 2026-12-22, same).** Region 6 runs from 13 to 16 km. Elites keep three abilities. It has no area effect. Its gate boss, Abyss Leviathan, is softened like the ones before. Rime Archer and Tusk Harpooner return as its weak foes. Its large foes are the four sea greater enemies.
- **Cinder Wastes on the road (REG-14b, 2026-12-22, same).** Region 7 runs from 16 to 19 km. Elites keep three abilities. Burn covers its middle area. Its gate boss, Ember Drake, has its own values ([BUG-20](plans/region-rework.md#gates-at-10-13-16-and-19-km-retuned)). Salt Imp and Reef Nipper return as its weak foes. Its large foe is Cinder Drake.
- **Underworld on the road (REG-15b, 2026-12-23, same).** Region 8 runs from 19 to 22 km. Elites keep three abilities. Eclipse covers its first area. Its gate boss is Eclipse Devourer, made harder than the formula. Soot Salamander and Ash Reaver return as its weak foes. Its large area foes are Eclipse Devourer, Rift Manticore and Blood Harbinger, who also stands in Gravemoor.
- **Celestial Court on the road (REG-16b, 2026-12-23, same).** Region 9 runs from 22 to 25 km. Elites keep three abilities and no area effect covers it. Its gate boss is Veiled Seraph, made harder than the formula. Twinmaw Hound and Dirge Moth return as its weak foes. Five greater enemies stand there instead of large area foes. Its three bosses return in the World boss chapter's ordinary slots.
- **Crypt art (2026-12-22, recommended option taken, same).** Its new areas are Gravemoor and Ossuary Deep. Its new enemies are the Crypt Bat, Gravedigger, Candle Wight and Pallbearer. Green soulfire marks the region. Names and looks can still change.
- **Frozen North (2026-12-22, same).** Its new areas are Whalebone Bay and Jotun Hold. Its new foes are the Glacier Lynx, Tusk Harpooner and Hoar Yeti. Names can still change.
- **Sunken Coast (2026-12-22, same).** Its new area is Siren Shallows. Its new foe is the Reef Nipper. Names can still change.
- **Cinder Wastes (2026-12-22, same).** Its new area is Slagworks. Its new foes are the Soot Salamander, Slag Slinger and Kiln Golem. Names can still change.
- **Underworld (2026-12-22, same).** Its new areas are Asphodel Fields and Pandemonium. Its new foes are the Twinmaw Hound, Dirge Moth, Pitfork Fiend, Gibbet Crawler and Gorge Devil. Names can still change.
- **Celestial Court (2026-12-22, same).** Its new areas are Sunspire Terraces and Orrery Heights. It needs no new foes. Names can still change.
- **Darkness pace (2026-12-22, same).** Keep it: full daylight to 1 km, 26% dark at 4 km, 91% at 25 km.
- **Percentage hits (owner, 2026-12-22).** Heavies and bruisers keep hitting for a share of the hero's max HP.
- **Giants mix in ordinary attacks (owner, 2026-12-22).** Dusk Wyrm, Wraith Knight, Hollow Gaze and Veiled Seraph add ordinary attacks to their fights, where defence and HP gear count. Their heavy blows stay as they are, and only a dodge avoids those.
- **Elite abilities (owner, 2026-12-22).** Elites carry two abilities from 2 km.
- **Attack speed gear (owner, 2026-12-22).** Attack-interval bonuses apply in full, even at the fastest swing.
- **Step and XP pace (owner, 2026-12-22).** ×1.7 health per region and 15 to 35 levels per region, as in the [starting stats](plans/region-rework.md#starting-stats). About level 210 at 25 km, so levelling is slower than today.
- **Playtest by bots (owner, 2026-12-22).** Bot testing stands in for the owner's hands-on run through 4 km and for the go-ahead before region 3.
- **1 km boss (owner, 2026-12-22, after hand play).** An ordinary player usually beats it on the first or second try and visibly hurts it when losing. This replaces the earlier wish for a wall there.
- **2 km gate boss (owner, 2026-12-22).** Ogre Brute is softer: an ordinary player beats it within about three tries, and it is still the hardest fight so far.
- **4 km gate boss (owner, 2026-12-22).** Orc Warchief is softer on the same terms: an ordinary player beats it within about three tries, and it is meant to be the hardest fight so far.
- **2.5 km boss (owner, 2026-12-22).** Siege Tortoise is softer on the same terms: an ordinary player beats it within about three tries and nobody stays stuck. It stays harder than the 1 km boss.
- **Moved bosses (owner, 2026-12-22).** Ogre Brute is region 1's gate boss at 2 km. Dusk Wyrm moves from 1 km to about 13 km, so the early giant fight goes.
- **Large area foes stay (owner, 2026-12-22).** They are boss models at field size, even where the player meets one before its boss fight.
- **Early large foe (owner, 2026-12-22).** The large area foe in the first kilometre has its own weaker values, an exception to one stat line per type.

### Dungeon music

**Decided (owner, 2026-12-22).** Built in MUS-03 and MUS-04, not yet heard by the owner (MUS-05). Plan: [dungeon music plan](plans/dungeon-music.md#dungeon-music-plan). Tickets: [MUS queue](tickets.md#dungeon-music-queue).

- Style is dark dungeon synth: slow lo-fi synths and drones, medieval and mysterious.
- It plays everywhere, coloured per region. Bandits are brighter, Underworld is dire.
- **Opening mood (owner, 2026-12-22).** The first region sounds gentle and only slightly mysterious, growing darker region by region.
- It stays generated in code with Web Audio. No audio files. Original music only.

### Unlimited endgame

**Decided (owner, 2026-12-23), built** (END-01 and END-02, [the road](plans/region-rework.md#endless-road), [stats past the caps](plans/region-rework.md#stats-past-the-caps)).

- **No restart.** After the finale (The First Being and the story ending) the hero stays on an endless road. Ranks are removed, and heroes already in a rank move onto this road.
- **Blocks.** Like the chapter today: normal enemies and two mini-bosses, then a World boss (mini-bosses confirmed 2026-12-23). When all six World bosses (the five built and The First Being) have been fought, the same ones return in order, stronger.
- **Scaling.** Each 2 km block adds to every foe's health, damage and XP, compounding. +6%, +5% and +6% to start, tuned by balance runs. END-02 set them to +15%, +15% and +6%.
- **Diminishing returns.** Damage reduction and cooldown reduction keep improving but never reach 100%. This replaces the 2026-12-21 choice to uncap them fully.
- **Build order.** The finale comes first (priority P4).
- **Scope cut (owner, 2026-12-23).** The Celestial Watcher, The First Dragon and The Devourer of Worlds move to the [backlog](tickets.md#backlog) with their armour, weapons, specials and road blocks, as is the Ash Wyvern. The finale follows the five built blocks. Only ten creature art tickets stay: ART-13, 40, 50, 51, 55, 64, 66, 70, 72 and 73. The rest are in the backlog and keep their current art for now. This replaces the counts in the approved direction and creature budget.

The 2026-12-21 decisions below stand except where the list above replaces them.

**Decided (owner, 2026-12-21), built.** Once every stat and special move is fully maxed, the player unlocks unlimited stats: all caps are removed. Enemies keep scaling without limit. This replaces the fixed stat caps after that point only.

**Decided (owner, 2026-12-21).** Uncap everything, including percentage effects such as damage taken reduction and cooldown reduction, even where this can break combat.

### Concept
- Endless side-scrolling auto-battler RPG.
- Mobile-first, **portrait only**, single-player.
- 2D side view. One character, **no companions**.
- Effectively infinite horizontal world, **no discrete stages**. A shared world rig assembles scenery and the continuous walking platform from swappable parts across biomes.
- Combat is **manual** (owner, 2026-12-19; was automatic): the hero walks on by itself and stops at enemies; the player taps ATTACK to swing (quick taps chain a 3-hit string with a heavy finisher), DODGE to hop back and forward out of an attack, and a learned special move's row in STATS to fire it.
- Progression is **permanent**. **No offline progression.**

### Art direction
- **Flat bottoms (owner, 2026-12-22).** Every enemy has a flat bottom so it sits properly on the flat ground.
- Combat shows 520 world units across, centered on the original 400. Keep the HUD at its original size and preserve existing impact punches. Boss framing follows the size of the active creature.
- Stylised 2D cartoon fantasy, **not pixel art**.
- Inspirations: Mini Warriors (main), Stick War, Risk of Rain.
- **Strictly rig characters (owner, 2026-12-18):** the hero and all enemies come only from characters in the rig (`rig/`). No code-drawn characters.
- **Rig-based visual generation.** Generate characters, gear and motion through the character rig, and biomes, scenery and weather through the world rig. Build combat effects on the shared game effect code, using live rig poses and silhouettes for fighters. Agent workflows are in [AGENTS.md](../AGENTS.md).

### Enemy direction

- All opponents built on the hero skeleton fight at hero scale, including goblins, orcs, elites and summons. Gear can change their visible height. Humanoid giants need distinct anatomy and movement that remain recognisable at equal height.

- Broad fantasy across cultures, history and mythology. Use species-specific anatomy with the same outlines and shading as the heroes. Large enemies need distinct silhouettes, moving parts and signature attacks at equal scale. Scaling a regular unit is insufficient.
- Unlock families through distance. Reuse compatible gear, controlled appearance variations and behaviour profiles. Future elites get visible equipment changes and an ability. Unique bosses change tactics between phases.

### Character rig decisions
- Give every equippable piece a readable cel shadow and a restrained upper-left highlight. Check the gear on the hero and in the Gear picker at phone size.
- Solara and Neris are playable bodies with removable default kits. The additional armour sets and weapons are Gear choices. Equipped pieces with combat profiles show their effects in Gear. Other pieces have baseline combat stats. Helmet and armour can be mixed independently, with both shoulder guards and greaves following the armour choice.
- Paint ears into the head texture for every character. Leave the ear open into the cheek like Samurai and keep Orc Warrior’s pointed silhouette. The rig validator checks that the skin connects and rejects separate ear parts and bones.
- Arm pivots sit inside the shoulders. Sleeves and shoulder guards follow those joints while wrist and grip positions stay fixed at rest. Use descriptive names without numeric prefixes for characters and gear.
- The active roster starts with Samurai and Crescent Samurai. The 18 purchased originals were deleted (owner, 2026-12-22). Only their hand masks remain, because the rig tools need them. Match both base poses at the cheeks, chin, cuffs and wrists. Tuck the far cuff toward the torso. Align the visible gold cuff centres within one logical pixel in the base pose. At rest it covers 22–26% of the sword fist and 25–29% of the relaxed fist before other layers. Leave a short visible handle below the sword guard.
- At 4×, target 14 px for silhouettes and 5–7 px for interior lines. The armoured samurai wears a removable kabuto, crescent crest, cuirass, shoulder guards, skirt and greaves over a complete clothed base.
- Keep the samurai design and calibrated eyes. Use the pack's skeleton, outlines and eye proportions. Vary silhouettes through hair, clothing and body shapes within approved templates. Allow expression, eyebrow and eye colour options.
- Render rounded fingerless fists at 94% about their centres. The near fist overlaps its cuff. The far cuff overlaps the far fist, which covers the weapon handle. Sample bare skin from the face, with one cel shadow and one small highlight. Gloves replace the fill within the same contour. The hand covers the handle, leaving the pommel visible where the body allows.
- Equipment targets include separate weapons, helmets, armour and accessories over complete hair and clothing. Two-handed weapons need two dedicated grip points that follow the weapon together.
- The creator should support AI-assisted authoring, visual editing and random generation by class, faction, rarity and theme. Reject invalid proportions, outlines, hand placement and equipment alignment before accepting a design.

### Stats
- Simple list UI with +/- buttons.
- Some stat combinations unlock new stats.
- Special moves fire on conditions (owner, 2026-12-18). The Stats tab lists each trigger. Luck and its related stats shorten the shared special cooldown.
- Stat tree rules (owner, 2026-12-18, spec v3): a handcrafted, loop-free tree (no tiers, no fusion, no automatic generation); locked stats whose prerequisite stats are all open show greyed as "???" with their requirements (owner, 2026-12-18), the rest only as a "+N more to discover" count; newest unlock first with a glow and toast; every stat has a cap and shows MAX in gold; special moves are stats (three prerequisites, cap 5); free respec with cascading relocks; it feels near-infinite through size and unbounded points.
- Stats can be **reallocated freely at any time**. This is how the player beats bosses they can't otherwise beat.

### Combat and the opening

- Combat is tap-driven (owner, 2026-12-19), with fast exchanges and meaningful variation in ordinary attacks. The hero stays left of every enemy. Encounters flow into each other, with frequent pairs, crowds of three or four, and enemies that attack at the same time (a second-rank melee foe reaches past the front one). Enemy arrivals and attacks should read clearly on a portrait phone.
- The opening is forgiving and shows the appeal of the combat early. Give players one or two full-screen impact moments, early stat upgrades and an early weapon drop whose moves they can see in the next fight.
- Increase difficulty, reward variety and opportunities for signature impact frames over the run. Weapons change attack patterns and offer different combat stats or trade-offs. Armour changes how the hero handles pressure. Gear remains earned.

### Gear
- Separate from the stat tree.
- Armour is rare but not too rare.
- Armour is made of interchangeable sections, drawn as swappable sprite layers.
- Customisation menu: a vertical stack of rows; each row scrolls sideways.
- Gear is earned, not given (owner, 2026-12-18): weapons, shields, helmets and armour drop from kills, with distance deciding what can drop. Locked gear shows as a silhouette with a hint. The sandbox (Rig Studio) still shows everything, for development.

### Randomisation
- Equipment stats are randomly generated where practical. Each enemy type's health and damage are fixed, with no random ±10% (owner, 2026-12-22).

### UI
- Game view controls (owner, 2026-12-18): the combat view carries no button rows. One icon-only three-dot (⋯) button at the right end of the health-bar row, beside the distance readout, opens a small dropdown holding speed (x1/x2/x3), pause, sound, Sandbox and Get latest (the last two are alpha links). The game view stays clear for fighting and special-move effects. The ground band is thin so the fight gets the height: about 12% of the combat view (was 20%), tunable.
- During alpha, the game links to Rig Studio and offers Get latest from the ⋯ menu. Studio links back to the game and shares its look (see Studio layout below). Exports keep a transparent background.
- Studio layout (owner request, 2026-12-18, reversed the earlier plain look): the sandbox looks and lays out like the game so switching between them is easy: the 520 px column, scenery canvas on top, wood panel with tabs below, the game's gold buttons, Russo One type. SIMULATE, RANDOM and a download/share icon sit at the very top. Over the canvas: GAME and GET LATEST buttons (bottom right). The panel has STATS and GEAR tabs. GEAR starts with Enemy level and a Joints toggle, then the game's scrolling picker rows (Enemy, Environment (biome, scenery thumbnails), Hero, Head + face, Weapon, Shield, Tunic / armour, Helmet, Armour, Loadout, Expression, Motion) with everything unlocked; each card shows only the part it changes. STATS is the game's full stat list with a value box per stat, a Level box, points left, ENFORCE UNLOCKS, MAX ALL, CLEAR and a totals block. Simulate runs the hero-vs-enemy battle once in the studio (hero numbers from STATS, enemy HP and damage from the game's formulas at the chosen level; special moves, regen and boss phases are not simulated; nothing is saved) and the result stays up until pressed again. Any control change resets the fight. The download icon saves the hero as a transparent PNG, or opens the share sheet where supported.
- Studio Player stats panel (owner request, 2026-12-18): set level, every stat and move (optional unlock enforcement) and read the derived numbers. The table and `calc()` are copied from the game by `rig/tools/assemble.py`, so they cannot drift.
- Menu panel is wood-brown with sharp corners (no purple, no rounded corners).
- Top HUD is minimal: health bar (with the number) and current distance side by side, with a thin XP bar and level number under the health bar (owner, 2026-12-18; replaces the earlier "no XP bar" rule). No best distance.
- Manual combat (owner request, 2026-12-19, proposed pending hands-on review; reverses the Decided line "Combat is automatic"): the hero still walks on by itself and stops when an enemy is in reach, but only attacks when the player taps the ATTACK row pinned above the Stats/Gear pages (label is just "ATTACK"; the combo is left to be discovered). Revised same day: every tap swings at once, wherever the enemy is (with nothing in reach it whiffs), with no dash, no queueing and no waiting. A swing can start again after one attack interval (Agility shortens it), shown as a shadow sweeping across the row; taps inside it are ignored, not stored. Taps close together (within the interval plus 0.45 s) chain into a three-swing string whose third swing is the heavy finisher; a longer pause starts a fresh string. Damage per hit is unchanged, so continuous tapping matches the old automatic damage per second. Headless bot taps once ready after a reaction delay: 0.1 s reaction balanced build 0 deaths ~1.3 km in 5 game-minutes; 1.0 s reaction 1 death ~800 m; no-points hero ~550 to 1000 m with 2 to 3 deaths. Fixed along the way: a tap during the respawn walk-in and a tap with no enemy did nothing (a missing-target error), found with touch-emulated taps.
- Dodge (owner request, 2026-12-19, proposed): DODGE sits left of ATTACK. A tap hops the hero 52 units back and forward again over 0.4 s; hits are ignored for the whole 0.4 s hop (owner: if it looks dodged, it is dodged); a success pops "DODGE" and leaves an afterimage (a still outline with reduced effects), once per dodge; it cancels a swing, and it can be used again 0.2 s after landing, so it cannot be chained into permanent safety. A dodged blow stretches the hop over a follow-up due within 0.25 s (flurries and signature moves). No cooldown bar.
- Denser encounters (owner request, 2026-12-19, proposed): enemies no longer take turns to attack; any number can swing at once. A melee foe in the second rank can strike past the front one (48 units extra reach, `RANK`). Waves: pairs from 40 m (35%), threes from 150 m (25%), fours from 300 m (15%); up to four live at once; gaps between waves 4 to 9 m (was 7 to 15). Bot (no dodging, tapping every N s, balanced / no-points, 300 game-seconds): 0.17 s 2.0 km, 0 deaths / 1.45 km, 3; 0.5 s 1.2 km, 2 / 1.0 km, 3; 1.0 s 0.7 to 0.8 km, 2 to 3 / 0.6 km, 3 to 4. Harder than before by design; dodging should make up the difference for a real player. Needs a hands-on check of the first 300 m.
- Contact hits (owner, 2026-12-19, proposed): reach comes from the rig art. A fighter's strike reach is the farthest its weapon tip gets over the strike clip (the tip point is measured from the weapon PNG by the rig assembler into `manifest.tips`); unarmed creatures use their farthest part; the target's hurtbox is its body's leading edge. The hero's blow lands the frame the drawn tip touches the target's body, and a swing that passes without touching whiffs. Enemies keep their windup timing (so the attack bar stays honest for dodging) but stand at their own art-derived reach, never beyond the hero's. Bigger weapons now reach further (hero weapons 126–185 px against a normal foe). Bot check (no dodging, 300 s, balanced, tap every 0.5 s): 1.0–1.3 km, 2–4 deaths.
- Rig-measured combat data (owner, 2026-12-19, proposed): beyond weapon tips, the rig assembler now publishes swing trail colours per weapon, per-character points (hurtbox, health bar, hit spark, core, feet), optional authored gear stats and an optional ranged stand-off. The game uses them for hurtboxes, bar height, spark placement, trail tint, walk dust, arrow and spell origins (the drawn bow or staff tip) and ranged spacing. See `rig/AGENTS.md` "Measured combat data".
- Melee pile (owner, 2026-12-19, proposed): melee foes behind a melee front take almost the same spot (2–6 px apart), all overlapping on the hero; seeing every body does not matter. The front foe holds its spot; each one behind it waits a full step (45 px, drawn only) back and steps in for its swing. Draw order puts attackers over waiters and the newest windup on top; the hero's blows go to that top foe (else the nearest). Several can swing at once. Each foe keeps its own HP and attack bar over it, overlapping. Melee only queues behind melee, so a shooter never blocks the pile. Bot check (no dodging, 300 s, balanced, tap every 0.5 s): 1.15–1.2 km, 4 deaths.
- Playtest fixes (owner, 2026-12-19, proposed):
  - An ATTACK tap with nothing in reach also dashes the hero 57 px forward (the world scrolls), so tapping closes on a foe and a kiting archer cannot stall the run.
  - Waves arrive together as one group (sizes up to 5 from 450 m and 6 from 800 m), and up to 6 foes can be alive at once (was 4).
  - Combat text stacks: each pop near still-fresh ones starts a row higher, zigzagging, so a busy fight builds a tower of numbers up the screen. The owner likes the floating text (damage, CRIT, DODGE, MISS) and wants more of it.
  - A swing that passes without touching plays a soft whoosh, leaves a pale streak and pops a grey MISS.
  - Enemy melee damage lands when the weapon tip or leading limb touches the hero (up to 0.2 s after the windup ends, else it whiffs, so a dodge pulls you out of it). The red attack-bar flash still warns first. Contact is sampled on the game clock from the same pose that is drawn, so frame rate and skipped drawing do not change it.
  - Health bars of foes waiting at the back of the pile fade to 40%; the front and attacking foes stay solid.
  - Chained taps ease from the blade's current pose over 0.09 s instead of snapping back to the wind-up, so double and triple taps read as one flowing string.
  - Special moves stay pinned at the top of STATS (usable ones first), so new unlocks never push them down. Order (owner, 2026-12-21): unlocked moves, then unlocked stats (newest first, base stats last), then every locked row (locked moves and next-up locked stats together, fewest points still needed first, shared prerequisites counted once, table order on ties; each shows that cost; then "more to discover"); a locked row never sits above an unlocked one.
  - A shooter only queues behind melee foes already ahead of it, so a late arrival walks past instead of teleporting it back.
  - Bot check (headless, so enemy hits use the old timing; no dodging, 300 s, balanced, tap every 0.5 s): 1.06–1.13 km, 4–7 deaths. Harder than before because waves now arrive whole.
- Zoomed-out view (owner, 2026-12-19, proposed): the combat view shows 520 world px across (was 440), about 15% further out, so a full pile, its step-ins and the shooters behind it fit on a portrait phone with room to read them.
- Enemy attack bar (owner, 2026-12-19, proposed): under each foe's HP bar a yellow bar fills while it is in reach and getting ready, then goes full red for the windup and flashes only for the last 0.35 s before each blow (owner, 2026-12-22: "the flash should be a smaller amount of time"). A tap at any moment of the flash avoids the blow. For arrows, spells and ground waves the bar stays red and flashes just before they arrive, not when they leave. A white tick marks the end of the bar and a small crossed-swords icon labels it as an attack bar, so the player can time DODGE to the flash.
- Ranged foes (owner, 2026-12-19, proposed): archers and casters always hold back at long range (280 / 260 px, well behind the pile) and shoot; arrows are drawn larger with fletching. Shots are dodged by DODGE and reduced by guard like any hit. When the hero closes in (under 62% of their range) they hop back (0.4 s, 300 px/s) and rest 2.6 s before the next hop, so walking at them still catches them and the hero can hit back. Bot check (no dodging, 300 s, balanced, tap every 0.5 s): 1.2 km, 3 deaths. A shooter queues behind the hindmost melee foe even when it arrived first, so the hero's walk never shoves it into the melee pile (playtest fix, 2026-12-19).
- Ground button row (owner, 2026-12-19, proposed): pause and speed moved out of the ⋯ menu; together with DODGE and ATTACK they form one row on the ground at the bottom of the combat view (pause, speed, DODGE, ATTACK, left to right), above the STATS / GEAR tabs.
- Gear stats (owner, 2026-12-19): weapon, armour, helmet and shield pieces each have a rarity (Common, Rare, Epic, Legendary) and 1 to 3 stats taken from the stat tree's own effects. Deeper pieces have a higher rarity, and boss rares are Legendary. The weapon style still sets the swing. In GEAR each card has a rarity-coloured frame, the worn piece's stats show as chips under the slot name, and each other card shows how many stats go up (▲) or down (▼) against what is worn. The STATS tab does not show gear bonuses.
- Sandbox shares the game's code (owner request, 2026-12-19): the studio's own script is stored as inert text and, on load, the page reads the script order from `../index.html`, loads shared game source from `../src/game/` and splices in the same spans `tools/assemble.py` used to copy at build time (stats table and calc(), attack, specials and effects), then runs it. Every game change shows up in the preview with no rebuild. Offline, or if a span marker is missing, it falls back to the copy embedded at build time (`#studio-fallback`) and logs a warning. The weapon-combo preview now plays the tap combat (three taps a beat apart). `tools/view.html` and `assemble.py` carry the change, so a future rebuild keeps it.
- Auto update (owner request, 2026-12-19): the game and the preview check on opening, and whenever they come back to the foreground, whether GitHub Pages has a newer deploy than the running copy (Last-Modified of the page, revalidated, at most once a minute). If so they run GET LATEST by themselves, with a toast in the game. A two-minute session guard prevents a reload loop.
- Sound mixes with other apps (owner, 2026-12-22): opening the game must not stop music playing from Spotify. The game uses only Web Audio, never an audio or video element, and asks iPhone for the "ambient" session. Side effect on iPhone: the silent switch mutes the game, because the web has no session that both mixes and ignores the switch. This replaces the "playback" session and silent looping element of 2026-12-19. Not yet checked on a real phone.
- Sound on iPhone home-screen app (owner report, 2026-12-19): Web Audio was silent there. The game unlocks sound with a one-sample buffer and resumes it on touchend, click and pointerup, which iOS accepts as gestures (pointerdown and touchstart do not), including after it was interrupted by going to the background. Not verifiable here on a real iPhone: needs a check on the device.
- Stat tree rewrite for tap combat (owner request, 2026-12-19, proposed): Agility and all attack-speed stats are removed (swing speed is fixed; taps set the pace). Removed with them: Flurry, Dodge, Bleed, Thorns, Phantom Step, Momentum, Frenzy, Aegis. Base stats are now Strength, Vitality, Luck and Speed (walk). New combo stats after Fury: Finisher (+8% damage on the 3rd hit per level; needs Strength 6, Crit 4), Rhythm (+3% damage per hit already in the string per level; Finisher 4, Luck 4), Tempo (+0.06 s tap chain window per level; Finisher 4, Vitality 4) and Overdrive (a finisher also skips 4% of each move's cooldown per level; Rhythm 4, Tempo 4). Every landed hit takes 0.15 s off all special-move cooldowns and a finisher takes 0.5 s, so active fighting readies moves sooner. Requirements of Crit, Precision, Stride, Recovery, Fury, Executioner, Iron Will, Windwalker (now +2% damage instead of attack speed), Whirlwind, Phantom Barrage, Shield Charge, Chain Lightning and Time Slip were re-pointed at surviving stats. Old saves keep known stats only: points on removed stats or on rows whose requirements now fail are refunded. Death auto-spend now goes to Strength, Vitality and Luck. Bot (tapping every N s, balanced / no-points): 0.17 s 1.7 km, 0 deaths / 1.3 km, 2; 0.5 s 1.1 km, 1 / 0.9 km, 2; 1.0 s 0.8 km, 1 to 2 / 0.5 to 0.65 km, 2 to 3. The Sandbox studio still carries its own copy of the old stat list and needs a matching update (kept out of this change to avoid clashing with the rig work).
- Historical tap balance before stamina (owner request, 2026-12-19, proposed): the ATTACK row has no cooldown or shadow. A tap swings at once once the previous swing's blow has landed and 0.12 s have passed since the last tap; taps within 0.7 s chain 1-2-3 with the heavy finisher on the third. Per-hit damage is scaled by `TAP_DMG` 0.5 so unpaced tapping does not run away. Agility (and every `spd` stat) now sets how fast each swing plays, so it also sets how fast taps are accepted. Bot, tapping every N s (balanced / no-points build, 300 game-seconds): 0.17 s 1.7 km, 0 deaths / 1.3 km, 1 to 2; 0.35 s 1.4 km, 0 to 1 / 1.0 km, 2; 0.7 s 0.9 to 1.0 km, 1 to 2 / 0.8 km, 2; 1.2 s 0.7 km, 2 / 0.5 km, 3. Slow tappers hit the 500 m boss hard; fast tappers outrun the curve, so tune `TAP_DMG` after hands-on play. The other stats still assume the old automatic model: see the open stat rewrite discussion.
- Punchier attacks (owner request, 2026-12-19, proposed): the swing lands at 36% of the animation (was 45%) so a tap is felt sooner; every swing steps into the target (finisher further); stronger squash and stretch; hit-stop on every landed hit (0.045 s, finisher 0.09 s with a small zoom punch); more knockback, screen shake and impact sound; the ATTACK button brightens and presses in. Damage numbers and attack intervals are unchanged (bot runs match the previous balance).
- Get Latest (owner request, 2026-12-19): a Safari home-screen app keeps serving cached pages, so the button in the game and in the Sandbox now force-refetches the page under every URL a bookmark may use (directory and index.html, game and preview) plus the scripts, clears any Cache Storage, then reopens with a fresh `?r=`. In that mode the rig data and part images are also force-refetched under their normal URLs, so the next plain launch of the bookmark finds fresh copies. GitHub Pages takes about a minute to deploy a merge, so tap it after that.
- Full-screen specials (owner request, 2026-12-19, proposed): the biggest moves (Black Hole, Storm, Meteor Strike, Cataclysm, Tempest, Guillotine) and the rank 1+ impact frames take over the entire phone screen, including the Stats panel, the ⋯ dropdown and the area under the game canvas. A fixed full-viewport overlay canvas (`#fs`, above everything, ignores taps) repeats the scene drawing outside the game canvas with the same transform, so it joins the in-canvas effect seamlessly; the fighters stay visible on the game canvas. Reduced effects still dims it. Hidden the rest of the time.
- Special moves are player-triggered (owner request, 2026-12-19, proposed pending hands-on review): once a move is learned, tap its row in the STATS list to fire it (no separate section; the +/- buttons still change its level). Auto-firing on the combo finisher is removed. Each move has its own cooldown, `(5 + 2 x damage multiplier) s` (Tempest 14 s), scaled by the existing Luck/Fortune/Jackpot cooldown stats; a dark shadow covers the row and sweeps away as it recharges, with seconds left on the icon, and a gold outline shows when ready. Cooldowns are per move, so several can be chained. With no enemy on screen the move still plays but hits nothing, and still costs its cooldown. Damage numbers per move are unchanged, so total damage now depends on how often the player taps; balance needs a re-check (the bot no longer fires moves).
- Reset game (owner request, 2026-12-19): the ⋯ dropdown ends with RESET GAME. It asks for confirmation, then clears the campaign save (`onward_v1`) and reloads; sound and speed settings are kept. Hidden in Practice.
- Menu has two tabs: Stats and Gear (owner, 2026-12-18: the placeholder Combat tab was removed). DODGE (left) and ATTACK (right), equal width, sit on the ground row of the combat view next to pause and speed, above both tabs (owner, 2026-12-19); the labels carry no hints, so players discover the combo themselves.
- The Gear tab is the customisation picker (formerly the Look tab; code names stay `look`). The old stat-gear (random item drops with stats) is removed.
- Gear tab pickers (weapon, shield, helmet, armour) show only the part each card changes. The Body card shows the whole character including its head: head and body are one pick (owner, 2026-12-18), no mixing.
- Gear tab row order: weapon, shield, armour parts (helmet, armour), body. No head row and no accessory row.
- Menu items (tabs, rows, cards, buttons) share a hard drop shadow for depth.
- No ground shadow under the hero or enemies.
- Text uses Russo One (simple, blocky), embedded in `styles/game.css` so it works offline.

### Tech
- Safari’s Add to Home Screen uses an icon featuring the Samurai hero.
- Web-based for now.
- Single-page browser game, no build step (see [AGENTS.md](../AGENTS.md)).

### Approved creature budget

**Decided · more art detail (owner, 2026-12-21, important).** Existing enemies need visibly more detail in their art. Every creature art ticket must show that gain at phone size against its current art.

**Decided · art standard (owner, 2026-12-21).** The owner approved the look of the ART-03, 04 and 05 pilots. All enemy art from now on keeps that standard. The rule is in [rig/AGENTS.md](../rig/AGENTS.md#art-detail-standard-owner-mandatory).

**Decided · nothing is paused (owner, 2026-12-22).** Creature art, new creatures and the endgame tickets are all active again at a low priority instead. This replaces the 2026-12-21 pause on new enemies and the 2026-12-22 pause on art.

**Decided · all redraws are back (owner, 2026-12-21).** All 14 deferred redraws are active again, so all 27 shipped expansion creatures get rebuilt: 34 ART tickets in total. This replaces the 17-build budget below for existing creatures.

**Decided · giant swords (owner, 2026-12-21).** Add a few ridiculously large swords for the hero. Done, and they keep their long reach.

**Decided · 17 character builds instead of 34.** Prioritise distinctive, intricate designs. This selection supersedes the earlier full-roster redraw. Keep all shipped creatures playable. Preserve every gameplay ticket, all eight World encounters, the finale, the equipment and move schedules, and the [large enemy design standard](../rig/OUTLINE.md#large-enemy-design-standard).

| Category | Existing designs to rebuild | New designs | Builds |
|---|---|---|---:|
| Greater enemies | Cinder Drake, Reed Hydra, Root Ox, Thorn Elder, Reef Widow | Ash Wyvern | 6 |
| Lesser Colossals | Iron Behemoth, Frost Wyrm, Abyssal Spider, Solar Sphinx | None | 4 |
| World Colossals | The Colossus, World Serpent, Eternal King, Abyssal One | The First Dragon, The Devourer of Worlds | 6 |
| Finale | None | The First Being | 1 |

The Celestial Watcher remains a distinct encounter using Hollow Gaze's existing artwork. Count it once for progression and zero times for new character art. Defer the Eclipse Monk and Star Hound entirely. Do not replace deferred designs with recolours or silently add them back through biome work.

**Ticket accounting** · 20 active-scope ART tickets, 18 GAME tickets and 20 original expansion tickets. Three were merged at this revision (ART-00, ART-00b, GAME-00), leaving 55. The 14 deferred redraws each remove a PR. G5 still delivers Ash Wyvern and W6 still delivers an encounter, so those two tickets shrink in scope. The 50% reduction applies to character builds only.

## Proposed (implemented in the prototype as placeholders, not confirmed)

- **Stat tree engine** (built from the stat-tree spec v3; rules confirmed by the owner, table and numbers are placeholders): one ordered `STATS` table in `src/game/stats.js` with 50 rows: 4 base seeds (cap 20), 33 stats (cap 10), 13 special moves (cap 5, three prerequisites each, Storm at the end of the chain). A row may only require earlier rows; a start-up check logs an error otherwise. Only unlocked stats are listed, newest unlock first, with a glow and a toast; base stats close the list. Lowering a stat relocks dependants in cascade and refunds their points (toast names them). At the cap the row shows a gold MAX and counts one bonus level. A RESPEC button refunds everything. Unlock order is saved in `S.order`; old saves keep known stats clamped to caps (unless the hero has [lifted them](#unlimited-endgame)) and anything no longer unlocked is refunded.
- **Stat effects** are per-level numbers in each row's `fx`. A row's description shows what it gives at its current level (MAX counts one bonus level) and, at level 0, what one level gives, so the number grows as the stat is raised (owner, 2026-12-19). Effects: damage, damage %, max HP, max HP %, finisher damage, damage per hit in a string, tap chain window, finisher cooldown skip, crit chance (max 75%), crit damage, damage taken (max 60%), heal from damage, regen, walk speed, XP, special cooldown. Luck gives 1% shorter special cooldown and +0.5% crit per level.
- **Vitality adds some damage (BUG-19, 2026-12-22, number proposed by the agent).** Each Vitality point above Strength also counts as 0.45 Strength for damage. Heavy blows take a share of max HP, so HP alone could not win a long fight. An even split gets nothing from it and still hits harder: 20 Vitality alone hits like 9 Strength, 10 of each like 10. The row says so.
- **Speed base stat** (owner request, 2026-12-18): +3% walk speed per point, cap 20. It raises the world scroll, distance gained and walk animation pace, and stacks with Stride and Windwalker. Base walk speed is 110 world units/s (owner, 2026-12-19: was 70 and felt like a stroll), `WALK` in code.
- **Points:** 3 at start, +1 per level.
- **XP/level:** kills give XP; level-up heals fully.
- **Enemies:** player-skeleton opponents always use player scale. Custom creatures have fixed authored sizes. HP and damage vary per spawn. Level scales with distance.
- **Enemy art** comes from the two enemy pools in the generated manifest. The combat profile controls progression and timing. The player's Gear tab excludes enemy bodies.
- **Boss encounters** stand at 0.5, 1, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24 and 25 km in the [regions](plans/region-rework.md#boss-schedule-in-regions-12). In the World boss chapter there is one every 500 m, and the three of region 9 take turns in its ordinary slots. Spacing uses each rig's forward extent so wide bodies leave room for the attack to read.
- **Endless road: save move and loop marks (END-01, chosen by the agent).** [Rules and walk](plans/region-rework.md#endless-road).
- **World boss chapter numbers (REG-17, chosen by the agent).** [Table and test](plans/region-rework.md#world-boss-chapter-from-25-km).
  - Fixed stats in rows of 2 km, one per World boss. Each is a gentle step above the last. World bosses use gate strength, the others mini-boss strength.
  - World bosses alternate ordinary and heavy sequences, and have [their own health and damage](plans/region-rework.md#world-bosses-again) (BUG-31, BUG-35 to BUG-37 and BUG-42, chosen by the agent).
  - On the endless road very big blows on World bosses are [bent](plans/region-rework.md#stats-past-the-caps), so a hero with full stats needs about 10 s instead of 1 (BUG-44, chosen by the agent).
  - Every foe in the chapter takes its row, whatever region it comes from, so old types are not one-hit fodder there.
  - Greater enemies stand by distance: 4–7 km, 13–19 km, 22–25 km and all of them in the chapter. From 19 to 22 km the large area foe returns.
  - The first chapter gear shows from 23 km, or anywhere once a chapter boss has fallen.
  - An old save with a chapter boss still waiting fights it where it stands, at its old strength. After that it meets ordinary bosses until 25.5 km, where the chapter goes on from its next boss. Wins, marks, gear and moves stay.
- **Stamina tuning.** Six segments hold 120 points. Accepted attacks spend 20, including misses and lunges. After 0.4 s without a swing, 44 points return per second. Respawning or starting a practice round refills the bar.
- **Flurry numbers (placeholders).** Flurry opens at Strength 2 and Vitality 2, five points in all, so a new hero can learn it from level 3. Attacks cost no stamina for 3 s, plus 0.5 s per rank up to 5 s. The cooldown is 14 s, plus 2 s per rank up to 22 s, before cooldown stats. It starts when the window ends. Damage, swing speed and dodge are unchanged. Like every special, casting it interrupts a breakable boss cast.
- **Stamina readability (GAME-03b trial).** A white mark on the ATTACK bar shows what the next swing costs, so it moves with weapon and armour discounts and between openers and chained swings. When the hero cannot pay, the button dims and the bar turns amber. During Flurry the bar is solid gold with no mark, even if stamina is empty. DODGE dims while it is hopping or resting. Compared at 390×844: the mark alone does not show Flurry and dimming alone does not show how far the next swing is, so both are kept. Costs and recovery are unchanged.
- **Height and lighting.** New campaigns introduce Burrhog, Bandit Raider and Briar Warden individually, then draw from the unlocked pool. Field enemies use their authored scale. Only custom creatures shrink in swarms. Daylight holds through the first kilometre. The sky then darkens with absolute distance, even when the biome repeats. Zooming out in a boss fight accelerates the eclipse.
- **Rig detail.** [Secondary layers](../rig/detail.js) attach moving plates, plumes, eyes, horns and pendants to the parent joints of oversized foes. The Wyrm and Knight use their own articulated parts. Motion varies by joint so wings, chains and cloth follow the body through a swing. Rig Studio widens the move preview for long weapons. The camera accounts for overhang and the hero strikes the lower silhouette, so a wing or sword above the player does not set melee distance.
- **Giant encounters.** The Wyrm, Knight, Gaze and Seraph alternate dodge sequences and interruptible casts, with a light attack between them (proposed numbers): two quick blows that share one attack's damage, with a red bar, no rings and their own label. The Wyrm rakes with its talons, the Knight kicks, the Gaze hooks and the Seraph buffets with a wing. One dodge slips both blows, and guard, HP and damage-taken gear soften them. Dodge each closing ring separately. Before the first beat of an interruptible cast, land a third-hit finisher or use a ready special to stagger the boss for 1.5 seconds. Below half health expect one more beat. From 3.5 km, every third attack of the other bosses uses a sequence, retaining their signature effects where available. Practice uses the same attacks.
- **Repeatable checks.** Run `node tests/bot.mjs` from the repository root. Scenarios also cover the stat tree, level up, death, gear drops and saves. See [bot instructions](../tests/README.md) for individual scenarios and seeds.

  | Distance | Boss | Signature | Anatomy and action |
  | --- | --- | --- | --- |
  | 9 km | Gale Chimera | Whirlwind | A roc wing sweeps over a tusked boar’s back. |
  | 9.5 km | Cinder Basilisk | Meteor Strike | A hinged shell protects the coiling neck during a slam. |
  | 10 km | Thunder Revenant | Storm | Stone fists conduct three bolts around a skeletal core. |
  | 10.5 km | Rift Manticore | Phantom Barrage | A scorpion tail curls over snapping dragon jaws. |
  | 11 km | Sunbreaker | Last Stand | A cyclops braces behind a shield and swings an axe. |
  | 11.5 km | Abyss Leviathan | Black Hole | A finned deep-sea serpent coils its neck, opens its jaws and snaps them shut on the hero. |
  | 12 km | Frost Harrow | Guillotine | An ice-furred harvester hauls up a toothed forelimb, brings it down on the hero and drags it back. |
  | 12.5 km | Blood Harbinger | Blood Rite | A carrion bird uncoils its bare neck, tears with its bill and heals 5% on a successful cast. |
  | 13 km | Tempest Hydra | Tempest | Two separate necks open their jaws in a double strike. |
  | 13.5 km | Eclipse Devourer | Cataclysm | A crowned amphibian braces on stone feet and slams its claws. |

  Dusk Wyrm has 11 articulated parts including two torn wings, a hinged jaw, a spectral halo and separate talons. Wraith Knight has 14 parts including a trailing cloak, chain, crown and a runeblade about 90% of its height. Hollow Gaze frames a moving iris with opposing scorpion claws and curling tentacles. Veiled Seraph fans four wings around a halo and a hinged glaive. Each uses original, independently animated parts in the shared creature rig.

  Anatomy references are the [active creature rigs](../rig/characters/) and joint poses (run `rig/tools/boss_poses.py`). The hybrids retain the donors’ load-bearing pivots and outline masks. The Hydra needs separate jaw hinges and the Basilisk’s face must sit above the moving shell. Encounter scale grows up to six times the bare Samurai height while the camera widens around the baseline. Difficulty tiers remain independent of roster length.
- **Combat feel (spectacle Phase 1, built; superseded in part by manual combat):** each tap is one swing from where the hero stands; the third swing of a quick string is the heavier finisher with a lunge, more knockback and hit-stop. Hits show a white flash on the enemy rig, squash, knockback (a drawn offset only, so spacing and enemy hits are unchanged), a slash crescent and impact flash, screen shake scaled to damage and a popping damage number (gold and larger on crits). Crits and finishers add hit-stop; crits add a short slow-mo and zoom. Enemies die by being knocked back, tipping over, shrinking and fading with a burst. A boss kill adds slow-mo (0.6 s at 0.3x), a zoom punch, a white flash and "Boss defeated!". Synthesised Web Audio sounds (hit, heavy, crit, block, enemy swing, enemy death, hero hurt, boss slam) start on the first tap; a mute button (bottom left of the game view) is stored under `onward_mute`, apart from the save.
- **Death:** the hero goes back 200 m (never below 0 m) and leaves the worn gear in a grave where they fell, or at the crossing if a boss is alive or still due there. Each emptied slot takes the last piece swapped out of it, else the starter gear. The free starter kit is never lost. Graves stack and are never deleted, and reaching one returns its gear (see [Playtest response](archive/completed-tickets.md#playtest-response)). A pending chapter boss stays pending. Earlier versions cost 100 m, then 50 m. The hero's soul rises as a pale translucent ghost that sways and fades over 2 s (no falling over).
- **Grave marker (owner, 2026-12-22).** While a grave waits, a small tag on the right edge under the HUD shows the distance still to walk to the nearest one, and how many wait if more than one: "GRAVE 223 m ×2 ▶".
- **Save:** browser `localStorage`. A save that cannot be read is copied to `onward_v1_broken` before a new hero starts.
- **HUD/menu:** canvas world on top, with pause, speed, DODGE and ATTACK in one row on its ground; tabbed panel (Stats / Gear) below that.

- **Visual style:** the rig owns character art (see Decided). The world rig uses layered vector art. Combat effects are next.
- **World prototype:** twenty-three biomes in route order: Emerald Meadows, Blossom Vale, Ember Woods, Skullpike Camp, Mire Hollow, Toadstool Deep, Briarheart, Twilight Grotto, Gravemoor, Ossuary Deep, Frostpeak, Whalebone Bay, Jotun Hold, Stormbreak Coast, The Sunken Crown, Siren Shallows, Amber Reach, Cinder Wastes, Slagworks, The Hollow Sun, Asphodel Fields, Pandemonium, Starfall Expanse. Bright valleys give way to storm cliffs and glacial peaks, then drowned towers, floating rock, volcanic ash, and a full eclipse. Each biome has its own palette and mixes swappable silhouettes and weather, including light shafts, petals, rain, auroras and embers. The first twenty-two last 1 km each. Skullpike Camp is a goblin stockade with huts, watchtowers, bonfires and skull totems (REG-07). From 16 km, until later regions are converted, biomes last 120 m and loop every 2,400 m with different scenery placements on each pass. Blends are 40 m. Sky, eclipse and terrain blend at boundaries. Seeded parallax anchors carry the scenery and keep the walking surface level. Preview and export biome rigs from [the studio](../world/).

- **Character art pipeline:** hero and enemies are drawn from rig characters (layered parts from the rig kit in `rig/`, viewable at `/rig/`). The hero comes from the rig (default `samurai`) by a JS port of the studio's bone/layer logic (`rigDraw` in `src/game/rig.js`); the loadout lives in `S.look` and includes the flight armour. Enemies use their own rig profiles. There is no code-drawn fallback: if the rig files have not loaded (or fail to load) no hero or enemies are drawn, while the world, HUD and HP bars keep running. The GEAR tab (code name `look`: `S.look`, `#look`, `renderLook`) lists one scrollable row per rig slot present in `manifest.json` (Weapon, Shield, Helmet, Armour, Body; no accessory row; optional slots have a ✕ none card); picks are saved in `S.look`, thumbnails are drawn lazily and cached, and unknown or failed ids in a saved loadout fall back to the default (or none).

### Rare gear and flight

Best campaign distance opens the drop pool (see Gear drops below) for Rift Splitter at 250 m, Starfall Glaive at 5 km, Aether Seraph at 12 km and Caldera Regent at 17 km. Rift Splitter uses the axe profile, and Starfall Glaive uses the lance profile. The mantle, shoulder plates and greaves follow the armour selection.

Five additional matching helmet and armour pieces open for drops at 350 m (Astral Oracle), 3 km (Tide Empress), 8 km (Sunfire Archon), 20 km (Obsidian Revenant) and 23 km (Ivory Ascendant). Sealed helmets replace the hair, face and accessory layers. Removing one restores the chosen head. Each helmet works independently of the armour.

**Giant swords (proposed choices for the owner's request).** Three original blades, each longer than the hero is tall:

| Sword | Design | Opens at | Move class |
|---|---|---:|---|
| Gatebreaker | A castle door with hinge straps, ring knocker and lit window, edged in steel | 1 km | Maul (+20% damage, 25% slower) |
| Glacier Tomb | An iceberg with an ordinary sword and a fish frozen inside | 11 km | Blade (baseline) |
| Noonfall | A clock tower with exposed gears, its hand pointing down the blade | 14 km | Axe (+10% damage, 10% slower) |

- All are Legendary, drop only from bosses and use the normal Legendary stat budget. Damage and attack interval come from the existing class. No save change.
- Reach is measured from the art like every weapon, so it is long: about 382 px against an ordinary foe, where Tide Axe has 250 and Regent Halberd 312. This covers the 260–280 px where shooters stand. **Decided (owner, 2026-12-21): keep the long reach.**
- `poseMax` in the weapon profile stops the downswing at the ground, so the blade is not hidden behind the buttons. It changes the drawn follow-through only.

Aether Seraph, Ivory Ascendant and Obsidian Revenant armour take off automatically during travel. At full lift it increases travel speed by 30%. The hero stays airborne through the dash, combo and retreat, dipping toward the target on each hit. Flight leaves damage, attack timing and vulnerability unchanged. Studio previews bypass campaign locks. The matching character crest appears automatically with its original helmet, without a separate accessory picker. The mobile preview stays visible while scrolling through controls, hidden slots are disabled and PNG export waits for all visible layers.

### Gear drops (proposed, numbers are placeholders)

Bodies and their own default kits are free. Every other weapon, shield, helmet and armour piece is a separate drop, saved per piece in `S.own` (old saves keep what they wear). A kill drops a random piece the player does not own yet, so no duplicates. Chance 12% per kill, guaranteed after 10 kills without one (pity). A boss always drops, preferring a rare piece; rare pieces drop only from bosses. A piece can drop once best distance reaches its gate: rares have their own distance (250 m to 23 km, at least one per region), the rest open in list order, about six at the start of each 1 km area up to 24 km (REG-21, the agent's choice, not confirmed). A piece's rarity follows its place in its slot's list: the first 2 are Common, the next 6 Rare, the rest Epic. No piece became weaker than before REG-21. When the pool is empty nothing drops until the next area, whose first kill then drops a piece. Locked cards are dark silhouettes labelled with the distance, then BOSS or DROP once reachable. A new piece gets a red NEW tag on its card (saved in `S.fresh`, cleared when tapped) and the GEAR tab shows a red count of unseen pieces until the tab is opened. Not built yet: duplicate rewards, set bonuses.

### Standalone cosmetic gear

Dawn Buckler, Jade Kite and Storm Tower are cosmetic shield drops. They use the existing Shield slot and do not change guard chance.

The Gear tab (once dropped) and studio offer Dawn Guard, Jade Ranger and Ember Oni helmets and armour. Each can pair with Sunblade, Jade Sabre, Oni Club, Tide Axe, Storm Maul or Thorn Lance. Gear shows each supported weapon and armour profile’s combat effects.

Sol (copper curls and gold beads) and Iona (ice-blue hair and a star pin) are selectable in Gear → Body. They share the Samurai sockets. Both start without built-in equipment in the studio, so the armed, unarmed and unequipped exports match until you select gear. In the game, switching bodies keeps the equipped items.

The [Twenty Relics catalogue](../rig/equipment/relics.png) shows the suggested pairings. Choose the same name in Helmet and Armour to complete a set. Armour includes both shoulder guards and both greaves. Every weapon works with every set.

| Set | Weapon |
| --- | --- |
| Frost Hart | Rime Fork |
| Vulcan | Smiths Tongs |
| Lotus Oracle | Bloom Wand |
| Reef Diver | Anchorfall |
| Night Moth | Dream Eater |
| Wax Knight | Hive Splitter |
| Raven Post | Quill Knife |
| Sand Scarab | Sun Disc |
| Wild Boar | Tusk Cleaver |
| Thunder Rook | Arc Saw |
| Rose Duelist | Briar Foil |
| Relic Moon Hare | Moon Pestle |
| Pine Watch | Woodsmans Hook |
| Relic Ghost Lantern | Soul Bell |
| Coral Court | Lobster Claw |
| Copper Owl | Clock Key |
| Glass Viper | Fang Twins |
| Star Pilot | Comet Tail |
| Ash Drake | Dragon Jaw |
| Pearl Swan | Feather Edge |

### Enemy encounters in the prototype

The yellow bar fills during attack preparation. A hit or projectile release occurs at full extension. Projectiles travel before damage. Death cancels pending swings. The hero walks toward a distant shooter even while it fires. Practice uses a temporary allocation and does not write the campaign save.

The first 25 km follow the region pools ([regions 1–2](plans/region-rework.md#who-walks-where-in-regions-12), [region 3](plans/region-rework.md#region-3-thornwood-in-the-game), [region 4](plans/region-rework.md#region-4-crypt-in-the-game), [region 5](plans/region-rework.md#region-5-frozen-north-in-the-game), [region 6](plans/region-rework.md#region-6-sunken-coast-in-the-game), [region 7](plans/region-rework.md#region-7-cinder-wastes-in-the-game), [region 8](plans/region-rework.md#region-8-underworld-in-the-game), [region 9](plans/region-rework.md#region-9-celestial-court-in-the-game)). After them each area draws from its own list.

| First met | Opponent | Readable behaviour |
|---|---|---|
| Start | Burrhog | Short meadow creature with leaf quills and a dash |
| Start | Bandit Raider | Quick single cut |
| Start | Briar Warden | Tall, branching woodland guardian with a heavy stone fist |
| 1,000 m | Bandit Assassin | Two cuts separated by 0.22 seconds |
| 1,000 m | Bandit Marksman | Slow crossbow shot from range |
| 1,500 m | Bandit Bruiser | Blocks behind a cart wheel between club blows |
| 2,000 m | Goblin Scout | Brief backward lean, then dash |
| 2,000 m | Goblin Archer | Stops early and shoots fast arrows |
| 2,500 m | Goblin Sapper | Long fuse, then a bomb that takes him with it |
| 3,000 m | Goblin Shaman | Longer cast followed by a slow orb |
| 3,000 m | Orc Warrior | Deliberate overhead chop |
| 3,000 m | Goblin Outrider | Badger rears, then lunges with the lance level |
| 4,000 m | Dire Wolf | Low four-paw gait and forward leap |
| 4,000 m | Thorn Sentinel | Lunges with a lance |
| 5,000 m | Sporecap Hermit | Raises a lantern, then casts from it |
| 6,000 m | Snapvine | Coils back, then bites. Faster below half health |
| 7,000 m | Ghoul | Shorter wind-up and recovery below half health |
| 7,000 m | Crypt Bat | Hovers, rears, then dives |
| 7,500 m | Skeleton Guard | Blue guard bar while blocking 65% of damage |
| 8,000 m | Gravedigger | Hauls the shovel back, then brings it down |
| 8,000 m | Candle Wight | Draws its censer back, then flings soulfire |
| 9,000 m | Pallbearer | Coffin lid blocks between blows, hammer up opens him |
| 10,000 m | Rime Archer | Shoots from range |
| 10,000 m | Frost Seer | Casts a slow orb from range |
| 10,000 m | Glacier Lynx | Sinks back, then springs |
| 10,500 m | Rime Guard | Holds a shield between blows |
| 11,000 m | Tusk Harpooner | Lifts the point, then charges behind it |
| 12,000 m | Hoar Yeti | Both fists go up, then down |
| 17 km | Ash Reaver | Speeds up club swings below half health |
| 16 km | Fire Wisp | Hovers, pulses and detonates once |
| 22 km | Sun Knight | Guards behind a shield between sword attacks |
| 22 km | Moon Duelist | Fast paired sabre strikes |
| 13 km | Salt Imp | Coral cudgel chop after a measured wind-up |
| 20,500 m | Hollow Strider | Lanky field enemy with a long sweeping claw strike |

Hero-built enemies keep the hero’s joint spacing in every encounter. Hats and weapons can change the outline. For height variety, the [Burrhog](../rig/characters/burrhog/rig.json) stands about 0.68× the bare Samurai’s height and the [Briar Warden](../rig/characters/briar_warden/rig.json) stands 1.74×. Its branching canopy and stone fists move separately. The [Hollow Strider](../rig/characters/hollow_strider/rig.json) reaches 1.95× with a narrow ribcage and long arms. Compare its sweeping reach with the Ogre Brute’s planted fists and the Wraith Knight’s armored sword stance.

### Boss line-up

Each regular boss below switches attacks on its next attack at or below half health. The second phase shortens preparation, recovery and cooldown by 25%.

| Distance | Boss | Opening attack | Second phase |
|---|---|---|---|
| 500 m | Iron Boar | Tusk charge | Rapid tusk strikes |
| 1,000 m | Gale Chimera | Pounce | Paired strikes |
| 2,000 m, gate | Ogre Brute | Raises one fist and plants it to launch a ground wave | Does not switch |
| 2,500 m | Siege Tortoise | Rolling shell charge | Ground wave |
| 3,000 m | Sunbreaker | Guards, then strikes | Overhead chop |
| 4,000 m, gate | Orc Warchief | Axe swing | Quick double cuts |
| 5,000 m | Amber Stag | Armoured beetle charge | Paired mandible strikes |
| 6,000 m | Mire King | Leap | Ground wave |
| 7,000 m, gate | Tempest Hydra | Two bites | Ground wave |
| 8,000 m | Bone Colossus | Gauntlet slam and ground wave | Two quick punches |
| 10,000 m, gate | Wraith Knight, four hero heights | Guillotine double cut | Three-beat Tempest |
| 11,000 m | Storm Roc | Double peck | Diving strike |
| 13,000 m, gate | Dusk Wyrm, five hero heights | Meteor Strike | Cataclysm |
| 14,000 m | Reef Tyrant | Twin pincers | Heavy claw strike |
| 15,000 m | Sky Manta | Wing dive | Paired passes |
| 17,000 m | Dune Serpent | Lunging bite | Two bites |
| 19,000 m, gate | Ember Drake | Pounce | Rapid bites |
| 23,000 m | Prism Scorpion | Armoured pincer and stinger chop | Paired pincer strikes |
| 24,000 m | Hollow Gaze, five hero heights | Phantom Barrage and Black Hole | Third beat |
| 25,000 m, gate | Veiled Seraph, six hero heights | Guillotine and Storm | Fourth beat |

[Earlier boss lineup](../rig/bosses.png) · [Earlier encounter roster](../rig/enemies.png) · `rig/tools/assemble.py` and `boss_poses.py` build the current lineup and boss poses

The Bone Colossus takes its forward lean and prominent ribs from [Kuniyoshi’s giant skeleton print](https://en.wikipedia.org/wiki/Gashadokuro). [Stag beetles](https://en.wikipedia.org/wiki/Stag_beetle) informed the Amber Stag’s opposed jaws and segmented armour. The Siege Tortoise uses the ridged shell profile of an [alligator snapping turtle](https://en.wikipedia.org/wiki/Alligator_snapping_turtle). The Reef Tyrant’s leg bends follow the [Japanese spider crab](https://en.wikipedia.org/wiki/Japanese_spider_crab). The Mire King uses the wide mouth of a [horned frog](https://en.wikipedia.org/wiki/Ceratophrys). The Ember Drake borrows its low stance from the [Komodo dragon](https://en.wikipedia.org/wiki/Komodo_dragon). The Prism Scorpion uses the curled metasoma, four leg pairs and separate pincers of [scorpion anatomy](https://animals.sandiegozoo.org/animals/scorpion); its crystal shell and silhouette are original. The measured 51 px extra front extent preserves reach spacing.

Future art options include a shell mortar for the tortoise, a ground target for the manta and an exposed venom sac for the serpent.

Future work includes elite modifiers, faction wardrobes and biome variants. Measure campaign progression and time to defeat before treating the prototype numbers as balance targets.

### Gear row scrolling (proposed)

Gear rows glide after release: scroll-snap is removed so a flick is not cut short, touch uses the browser's native fling, and a mouse drag gets matching release momentum (a drag never picks a card).

### Quality-of-life pass (proposed, from a simulated playthrough and idle-game research)

- **Unspent points:** a pulsing red badge on the STATS tab shows free points at all times. A death with unspent points says so, and the tab glows.
- **Stuck loop:** a second death in the same 500 m stretch with nothing to spend reads "Stuck? Rebuild your stats (respec is free)" and glows the tab. A boss kill resets the count.
- **Endgame tier (owner, 2026-12-21, decided; numbers Proposed):** a first tester finished the game by maxing every stat, and "+2 damage" stops mattering late. Per-stat caps stay (20 / 10 / 5) until everything is maxed (see [Unlimited endgame](#unlimited-endgame)). Instead 12 endgame stats sit at the end of the `STATS` table, each needing several maxed early stats or moves: Colossus (+4% total damage), Bastion (+5% total HP), Ascendant (+5% XP), Titan Slayer (+5% boss damage), Giant's Bane (+6% elite damage), Plate Breaker (+3% damage through boss plates), Trophy Hunter (+10% boss XP), Dread Ward (-2% boss damage taken, capped at 50%), Arcanum (+6% special move damage), Eternal (leech and regen), Overlord (needs Colossus 10 and Bastion 10) and Apex (needs Overlord, Titan Slayer and Arcanum at 10). All cap at 20 and multiply instead of adding. Enemy adaptive HP/damage scaling (from 1.5 km) is uncapped and now includes trash (target 2 s to kill) so the tier does not trivialise the run (superseded 2026-12-22 by [fixed stats](#regions-and-fixed-enemy-stats), still live past 4 km). **Open:** tune per-level numbers by playtest, and whether to add a prestige/rebirth loop or a new-mechanics tier later.
- **Stat buttons:** an x1 / x5 / MAX toggle sets how many points a tap buys or refunds. Holding +/- repeats after 0.4 s. RESPEC sits in the 3-dot menu (2026-12-21) and leaves an UNDO in its place until the next manual change (undo instead of a confirm dialog, since respec is free by design).
- **Speed and pause:** x1 / x2 / x3 and pause live in the top-right ⋯ menu (see Game view controls in Decided). Speed is stored under `onward_speed`, apart from the save; pause is not stored.
- **Early difficulty pass (2026-12-19, proposed, headless bot runs at 30 fps game time).** Change (1) was replaced by [fixed stats](#regions-and-fixed-enemy-stats) in REG-01. Before, a fresh hero who never spent points died four times by 200 m and stalled; one who spent only the starting 3 points on Strength died repeatedly at the 500 m boss. Changes: (1) enemy HP and damage ease in from 0.6x at 0 m to 1x at 700 m (`EASE_LO`, `EASE_END`; replaces the old 15% opening damage cut; Practice unaffected); (2) pairs start at 120 m (was 45) with 50% chance (was 55%), triples at 400 m (was 250); (3) the first death with unspent points spends them on Strength, Vitality and Agility in turn and says so (respec stays free). Results: no-spend hero reaches about 900 m in 5 game-minutes with 2 deaths (was ~190 m, 4 deaths); starting-3-only hero passes the 500 m boss (2 deaths at it, was a wall); a balanced build is unchanged at 0 deaths, ~3.7 km in 15 game-minutes. A build spent only on Luck or Speed still stalls near 350 m and relies on the "Stuck? Rebuild" toast. Needs a hands-on feel check.
- **Depth scaling and elites (placeholder numbers).** The whole road uses [fixed stats](#regions-and-fixed-enemy-stats) instead, since REG-16b, and Practice shows them. REG-20 deleted the old formula, with its level roll, depth curves, route tiers and adaptive scaling. From 700 m, 12% of normal spawns are elites ([what starts where](plans/region-rework.md#what-is-active-in-each-region)): 2.2x HP, 1.35x damage, purple bar, "ELITE" label and glow (no visible gear change or ability yet). Headless bot runs, 30 game-minutes: a plain Strength/Vitality/Agility build stalls around 2 km (47 deaths at Sky Manta) and needs a rebuild; a build using crit, leech, moves and others reached about 12.5 km with bosses falling in 5 to 16 s and 1 death. Still short of the 15 to 25 s boss target; needs hands-on tuning. A Vampiric elite heals 3% of its max HP per landed hit, up to one full bar per fight, so no fight can go on for ever (BUG-03).

## Open

**Dungeon music** (see the [plan](plans/dungeon-music.md#dungeon-music-plan))

- [ ] **Reference track.** The owner linked https://youtu.be/0iAL29pwpcY. It could not be opened or heard, so nothing about it is known or used. The plan rests only on "dark dungeon synth". What do you like about it: speed, instruments or mood?
- [ ] Still open from step 4d: a music volume slider, hand-tuned World Colossal themes and music in Practice.

**Region rework** (see the [plan](plans/region-rework.md#region-rework-plan))

- [x] **1. Chapters against regions.** Settled 2026-12-22: the chapter moves to after region 9, and ranks replace R10. See [regions](#regions-and-fixed-enemy-stats).
- [x] **4. Art pause.** Settled 2026-12-22: nothing is paused. Art runs at its ticket priority.
- [ ] **8. Gear perks and trials.** Second Breath and Brace were measured against the old curve, as was the equipment audit. Re-measure after REG-04 or keep the results?
- [ ] **14. Name of the second goblin area.** REG-07 calls it Skullpike Camp. Keep it?
- [ ] **15. Should a longer weapon earn more XP?** It did by accident: Gatebreaker met about twice the foes per km that Rift Splitter does ([numbers](plans/region-rework.md#why-some-heroes-arrive-45-levels-behind)). Recommended: no. Foes pay more XP the more road the hero walked to reach them, so every weapon earns about the same per km and Gatebreaker keeps its pace. The other way is to space waves out for long weapons, which slows most heroes and would need every region retuned. **Built meanwhile, the agent's choice (BUG-28, 2026-12-23):** the recommended option, from 1 to 25 km ([numbers and how to turn it off](plans/region-rework.md#foes-pay-for-the-road-walked)). It bends the rule that each enemy type has a fixed XP. Keep it?

**Creature art workflow** (see the [study](plans/enemy-art.md#what-the-pilots-cost-flow-01))

- [ ] **Which bigger savings to make before the next creature ticket?** Ranked options: one pose player, two agents per creature, a shared capture tool, a shared drawing kit, and no longer committing the built Rig Studio page.
- [ ] **May unchanged art be split into more joints?** Motion-only tickets cannot bend a part drawn as one image (Dusk Wyrm's neck and chest, wings and tail, ART-72): the design gate asks for new detail from any changed art. Recommended: let the gate pass an identical split.

**Everything else**

- Endgame tuning after playtests — confirm chapter gates, power budgets, purchase prices, signature guarantee interval and endless difficulty curve against E01 and R11. Scope and controls are decided.
- **Abyssal One and half-dodgers (BUG-37).** It is hard for heroes who dodge only half the blows: a median of 6 tries, and 16 of 72 fights lost 12 times in a row. Heroes who dodge three quarters need a median of 1 and never get stuck (corrected in BUG-45). Recommended: keep it. [Numbers](plans/region-rework.md#world-bosses-again).

- [ ] **Improve visual combat and impact.** Develop clearer visual feedback for hits and attacks, including brief impact frames, hit pauses, strong hit flashes or effects, and readable anticipation and follow-through. Special moves should feel distinct and dynamic, with the hero leaping into the air before a dramatic strike and landing impact. Keep effects readable on a portrait phone screen and consistent with the rigged character art.
- [ ] **Research the opening hook and return loop.** Compare the first minute of three mobile auto-battlers. Note when players make their first choice and see it pay off. Watch new players try Onward and identify the first exciting moment and where attention drops. Propose two experiments, such as an early upgrade with a visible impact on the next fight or a preview of the next boss. Measure how many players continue to the next fight and return the next day.

- Further gear progression
- Enemy progression
- Bosses
- [ ] **Difficulty.** All eight plan steps are built with the plan's proposed answers (owner asked to build them all, 2026-12-19); see the archived [difficulty scaling plan](archive/old-plans.md#difficulty-scaling-plan-2026-12-19-proposed-plan-only-nothing-built). Still to confirm in hands-on play, so they stay Proposed: (a) how far the maxed hero may out-scale content (the plan proposes at most ~3x damage over a good build), (b) whether bosses and elites may scale with hero power (the plan proposes a mild adaptive factor), (c) whether unblockable boss attacks that only DODGE avoids are acceptable, (d) whether biomes carry stat-punishing modifiers, (e) what happens after the 7 km loop. **Settled 2026-12-22** by [fixed stats and regions](#regions-and-fixed-enemy-stats): strong builds may one-hit a region (a), no scaling with hero power (b), and ranks after the last region (e).
- Inventory / UI
- [ ] **TODO — Make gear choices matter.** Decide what trade-offs weapons and armour should offer beyond appearance and flight. Compare unique attack patterns, passive abilities and stat bonuses against the existing stat tree. Prototype two loadouts that favour different encounters before committing to a system. See the archived [combat variety proposal](archive/old-plans.md#earlier-combat-variety-proposal) for the weapon move-set idea.
- [x] **Interactive combat**: resolved 2026-12-19. The owner chose manual combat: an ATTACK button with tap combos, a DODGE button and tap-to-fire special moves in the STATS list (see Decided and Proposed).
- [ ] **Biomes by distance.** Largely settled 2026-12-22: areas follow [regions](#regions-and-fixed-enemy-stats) in order and carry their own enemies. Drops per area are still open. The first 25 km have long areas, then biomes change every 120 m (see World prototype). Still to decide: whether biomes should unlock by distance instead of looping, whether enemies and drops change per biome, and how the world rig's parts support it.
- Engine (staying web-based for now)
- Monetisation

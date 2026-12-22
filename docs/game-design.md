# Game Design (single source of truth)

Name: **Onward**.

> Sections are strictly separated: **Decided** = confirmed by the owner. **Proposed** = ideas/placeholders in the prototype that are not confirmed. **Open** = not yet decided.

## Decided
Bosses grow with distance. The camera pulls back to keep large encounters in view. Later bosses can use attacks on the scale of hero specials.
- Stamina limits repeated attacks. Players can still dodge and use learned specials when exhausted.
- Enemies vary in height from the opening fights. Dragons, eyes and angels reach four to six hero heights. Enemies taller than the hero have more intricate parts and movement. A bright, approachable world gradually gives way to eldritch horror.
- Giant battles reward reading attack timing, dodging successive blows and saving finishers or specials to interrupt casts.

### Endgame expansion — approved direction

Five blocks are playable through 24 km. Three World blocks, the finale and repeat cycles remain. See the [R5 handoff](#agent-handoff-after-r5), [playtest response](#playtest-response) and [enemy art rework](#full-enemy-and-boss-art-rework). See [delivery order and acceptance checks](#endgame-delivery-plan). This governs new endgame content only. How it fits the new [regions](#regions-and-fixed-enemy-stats) is [Open](#open).

- Foreshadow the chapter late in the existing route, then introduce a dedicated chapter, a story finale and endlessly harder cycles. Keep 13 greater enemies, 10 recurring Lesser Colossals, eight named World encounters and one ultimate boss in the completed chapter. Follow the [approved creature budget](#approved-creature-budget). Repeat encounters occur through progression only. Never offer a boss picker, replay link, summon item or targeted rematch in the campaign, Bestiary or player-facing Practice for these encounters.
- Keep ATTACK, DODGE and learned specials exactly as the inputs. Automatic targeting and authored poses bring vulnerable parts into reach. No jump, steering, altitude control, extra targeting, transformation input or meter. Every fight and reward is accessible on foot.
- Keep the ground and stage steady. Flight means hover, thrust, dips, aerial dodge and brief special flourishes. Grounded sets get equally strong effects. No sky travel sequences. Escalate from mountain through continental and planetary to cosmic scale. For Colossals the camera may crop the body during combat and pull back as far as needed for the death reveal. Preserve readable timing cues and fixed UI.
- Add 48 independent armour sets (20 flying, 20 grounded, eight additional boss signatures), 24 weapons and 12 specials. Successors can echo earlier designs with more wings, halos, plates or guardians. Never consume, evolve, require or overwrite a previous set. Rare transformations triggered by a successful special activation carry real temporary combat effects and preserve the chosen move.
- Keep existing rarities, then add Mythical, Ascended, Divine, Primordial and Transcendent with distinctive inventory frames and drop celebrations. Mix random drops, guaranteed milestones and earned purchases in Gear. Signature sets come only from their own World Colossal. No boss-specific purchase or replay shortcut.

### Regions and fixed enemy stats

**Decided (owner, 2026-12-22), not built.** Plan and tickets: [region rework plan](#region-rework-plan) and [REG queue](#region-rework-queue).

- **Fixed stats.** Each enemy type has its own fixed health, damage and XP. No level, depth curve, early ease, route tier or adaptive scaling. This reverses the 2026-12-21 choice of uncapped adaptive scaling.
- **One forward road.** Near-endless, never replayable levels. Areas may be added or changed freely.
- **Regions.** A region is 2–3 areas of about 1 km each, one tier and one clear faction, with about 6 normal enemy types. Stats stay the same across a region. Later areas bring tougher types and new mixes. A few weak older enemies may return as one-hit fodder.
- **Bosses are the walls.** Normal enemies step up gently between regions. Each region has themed mini-bosses and a gate boss that takes a few tries (2–5) through respec, gear or a few levels.
- **Death** keeps the 500 m setback. Replaying it gives XP.
- **Strong builds** may one-hit a region. That is a reward, not a fault.
- **Buffs** are elite spice only, never the difficulty curve.
- **After the last region** the road loops in ranks (for example Veteran, Ancient). Each rank adds a tint and one region-wide buff.
- **Underworld**, a hellish region, sits just before Celestial Court.
- **Build order.** Regions 1–2 come first.

### Dungeon music

**Decided (owner, 2026-12-22), not built.** Plan: [dungeon music plan](#dungeon-music-plan). Tickets: [MUS queue](#dungeon-music-queue).

- Style is dark dungeon synth: slow lo-fi synths and drones, medieval and mysterious.
- It plays everywhere, coloured per region. Bandits are brighter, Underworld is dire.
- It stays generated in code with Web Audio. No audio files. Original music only.

### Unlimited endgame

**Partly superseded (owner, 2026-12-22).** Removing the stat caps stands. "Enemies keep scaling without limit" is replaced by [regions and ranks](#regions-and-fixed-enemy-stats).

**Decided (owner, 2026-12-21), not built.** Once every stat and special move is fully maxed, the player unlocks unlimited stats: all caps are removed. Enemies keep scaling without limit. This replaces the fixed stat caps after that point only.

**Decided (owner, 2026-12-21).** Uncap everything, including percentage effects such as damage taken reduction and cooldown reduction, even where this can break combat.

### Concept
- Endless side-scrolling auto-battler RPG.
- Mobile-first, **portrait only**, single-player.
- 2D side view. One character, **no companions**.
- Effectively infinite horizontal world, **no discrete stages**. A shared world rig assembles scenery and the continuous walking platform from swappable parts across biomes.
- Combat is **manual** (owner, 2026-12-19; was automatic): the hero walks on by itself and stops at enemies; the player taps ATTACK to swing (quick taps chain a 3-hit string with a heavy finisher), DODGE to hop back and forward out of an attack, and a learned special move's row in STATS to fire it.
- Progression is **permanent**. **No offline progression.**

### Art direction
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
- The active roster starts with Samurai and Crescent Samurai. Keep the original 18 in the reference archive. Match both base poses at the cheeks, chin, cuffs and wrists. Tuck the far cuff toward the torso. Align the visible gold cuff centres within one logical pixel in the base pose. At rest it covers 22–26% of the sword fist and 25–29% of the relaxed fist before other layers. Leave a short visible handle below the sword guard.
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
- Enemy attributes and equipment stats are randomly generated where practical.

### UI
- Game view controls (owner, 2026-12-18): the combat view carries no button rows. One icon-only three-dot (⋯) button at the right end of the health-bar row, beside the distance readout, opens a small dropdown holding speed (x1/x2/x3), pause, sound, Sandbox and Get latest (the last two are alpha links). The game view stays clear for fighting and special-move effects. The ground band is thin so the fight gets the height: about 12% of the combat view (was 20%), tunable.
- During alpha, the game links to Rig Studio and offers Get latest from the ⋯ menu. Studio links back to the game and shares its look (see Studio layout below). Exports keep a transparent background.
- Studio layout (owner request, 2026-12-18, reversed the earlier plain look): the sandbox looks and lays out like the game so switching between them is easy: the 520 px column, scenery canvas on top, wood panel with tabs below, the game's gold buttons, Russo One type. SIMULATE, RANDOM and a download/share icon sit at the very top. Over the canvas: GAME and GET LATEST buttons (bottom right). The panel has STATS and GEAR tabs. GEAR starts with Enemy level and a Joints toggle, then the game's scrolling picker rows (Enemy, Environment (biome, scenery thumbnails), Hero, Head + face, Weapon, Shield, Tunic / armour, Helmet, Armour, Loadout, Expression, Motion) with everything unlocked; each card shows only the part it changes. STATS is the game's full stat list with a value box per stat, a Level box, points left, ENFORCE UNLOCKS, MAX ALL, CLEAR and a totals block. Simulate runs the hero-vs-enemy battle once in the studio (hero numbers from STATS, enemy HP and damage from the game's formulas at the chosen level; special moves, regen and boss phases are not simulated; nothing is saved) and the result stays up until pressed again. Any control change resets the fight. The download icon saves the hero as a transparent PNG, or opens the share sheet where supported.
- Studio Player stats panel (owner request, 2026-12-18): set level, every stat and move (optional unlock enforcement) and read the derived numbers. The table and `calc()` are copied from the game by `rig/tools/assemble.py`, so they cannot drift.
- Menu panel is wood-brown with sharp corners (no purple, no rounded corners).
- Top HUD is minimal: health bar (with the number) and current distance side by side, with a thin XP bar and level number under the health bar (owner, 2026-12-18; replaces the earlier "no XP bar" rule). No best distance.
- Manual combat (owner request, 2026-12-19, proposed pending hands-on review; reverses the Decided line "Combat is automatic"): the hero still walks on by itself and stops when an enemy is in reach, but only attacks when the player taps the ATTACK row pinned above the Stats/Gear pages (label is just "ATTACK"; the combo is left to be discovered). Revised same day: every tap swings at once, wherever the enemy is (with nothing in reach it whiffs), with no dash, no queueing and no waiting. A swing can start again after one attack interval (Agility shortens it), shown as a shadow sweeping across the row; taps inside it are ignored, not stored. Taps close together (within the interval plus 0.45 s) chain into a three-swing string whose third swing is the heavy finisher; a longer pause starts a fresh string. Damage per hit is unchanged, so continuous tapping matches the old automatic damage per second. Headless bot taps once ready after a reaction delay: 0.1 s reaction balanced build 0 deaths ~1.3 km in 5 game-minutes; 1.0 s reaction 1 death ~800 m; no-points hero ~550 to 1000 m with 2 to 3 deaths. Fixed along the way: a tap during the respawn walk-in and a tap with no enemy did nothing (a missing-target error), found with touch-emulated taps.
- Dodge (owner request, 2026-12-19, proposed): DODGE sits left of ATTACK. A tap hops the hero 52 units back and forward again over 0.4 s; hits are ignored for the whole 0.4 s hop (owner: if it looks dodged, it is dodged); a success pops "DODGE" and leaves an afterimage (a still outline with reduced effects), once per dodge; it cancels a swing, and it can be used again 0.2 s after landing, so it cannot be chained into permanent safety. No cooldown bar.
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
- Enemy attack bar (owner, 2026-12-19, proposed): under each foe's HP bar a yellow bar fills while it is in reach and getting ready, then goes full red for the windup and flashes only over the last 40% of it (2026-12-21, owner: the flash used to run the whole windup). A white tick marks the end of the bar and a small crossed-swords icon labels it as an attack bar, so the player can time DODGE to the flash.
- Ranged foes (owner, 2026-12-19, proposed): archers and casters always hold back at long range (280 / 260 px, well behind the pile) and shoot; arrows are drawn larger with fletching. Shots are dodged by DODGE and reduced by guard like any hit. When the hero closes in (under 62% of their range) they hop back (0.4 s, 300 px/s) and rest 2.6 s before the next hop, so walking at them still catches them and the hero can hit back. Bot check (no dodging, 300 s, balanced, tap every 0.5 s): 1.2 km, 3 deaths. A shooter queues behind the hindmost melee foe even when it arrived first, so the hero's walk never shoves it into the melee pile (playtest fix, 2026-12-19).
- Ground button row (owner, 2026-12-19, proposed): pause and speed moved out of the ⋯ menu; together with DODGE and ATTACK they form one row on the ground at the bottom of the combat view (pause, speed, DODGE, ATTACK, left to right), above the STATS / GEAR tabs.
- Gear stats (owner, 2026-12-19): weapon, armour, helmet and shield pieces each have a rarity (Common, Rare, Epic, Legendary) and 1 to 3 stats taken from the stat tree's own effects. Deeper pieces have a higher rarity, and boss rares are Legendary. The weapon style still sets the swing. In GEAR each card has a rarity-coloured frame, the worn piece's stats show as chips under the slot name, and each other card shows how many stats go up (▲) or down (▼) against what is worn. The STATS tab does not show gear bonuses.
- Sandbox shares the game's code (owner request, 2026-12-19): the studio's own script is stored as inert text and, on load, the page reads the script order from `../index.html`, loads shared game source from `../src/game/` and splices in the same spans `tools/assemble.py` used to copy at build time (stats table and calc(), attack, specials and effects), then runs it. Every game change shows up in the preview with no rebuild. Offline, or if a span marker is missing, it falls back to the copy embedded at build time (`#studio-fallback`) and logs a warning. The weapon-combo preview now plays the tap combat (three taps a beat apart). `tools/view.html` and `assemble.py` carry the change, so a future rebuild keeps it.
- Auto update (owner request, 2026-12-19): the game and the preview check on opening, and whenever they come back to the foreground, whether GitHub Pages has a newer deploy than the running copy (Last-Modified of the page, revalidated, at most once a minute). If so they run GET LATEST by themselves, with a toast in the game. A two-minute session guard prevents a reload loop.
- Sound on iPhone home-screen app (owner report, 2026-12-19): Web Audio was silent there. Now the game asks for the "playback" audio session (so the silent switch no longer mutes it), keeps a silent looping `<audio>` element playing while sound is on (older iOS uses that to pick the playback session), unlocks with a one-sample buffer, and resumes the audio context on touchend, click and pointerup, which iOS accepts as gestures (pointerdown and touchstart do not), and after it was interrupted by going to the background. Not verifiable here on a real iPhone: needs a check on the device.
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
- Single-page browser game, no build step (see `CLAUDE.md`).

## Proposed (implemented in the prototype as placeholders, not confirmed)

- **Grave edge marker** (GAME-04d, fixture only, off in normal play): a small tag on the right edge under the HUD, "GRAVE 223 m ×2 ▶", giving the distance still to walk to the nearest grave and, with two or more, how many graves wait. It draws only when a fixture sets `G.graveMarker`.
- **Stat tree engine** (built from the stat-tree spec v3; rules confirmed by the owner, table and numbers are placeholders): one ordered `STATS` table in `src/game/stats.js` with 50 rows: 4 base seeds (cap 20), 33 stats (cap 10), 13 special moves (cap 5, three prerequisites each, Storm at the end of the chain). A row may only require earlier rows; a start-up check logs an error otherwise. Only unlocked stats are listed, newest unlock first, with a glow and a toast; base stats close the list. Lowering a stat relocks dependants in cascade and refunds their points (toast names them). At the cap the row shows a gold MAX and counts one bonus level. A RESPEC button refunds everything. Unlock order is saved in `S.order`; old saves keep known stats clamped to caps and anything no longer unlocked is refunded.
- **Stat effects** are per-level numbers in each row's `fx`. A row's description shows what it gives at its current level (MAX counts one bonus level) and, at level 0, what one level gives, so the number grows as the stat is raised (owner, 2026-12-19). Effects: damage, damage %, max HP, max HP %, finisher damage, damage per hit in a string, tap chain window, finisher cooldown skip, crit chance (max 75%), crit damage, damage taken (max 60%), heal from damage, regen, walk speed, XP, special cooldown. Luck gives 1% shorter special cooldown and +0.5% crit per level.
- **Speed base stat** (owner request, 2026-12-18): +3% walk speed per point, cap 20. It raises the world scroll, distance gained and walk animation pace, and stacks with Stride and Windwalker. Base walk speed is 110 world units/s (owner, 2026-12-19: was 70 and felt like a stroll), `WALK` in code.
- **Points:** 3 at start, +1 per level.
- **XP/level:** kills give XP; level-up heals fully.
- **Enemies:** player-skeleton opponents always use player scale. Custom creatures have fixed authored sizes. HP and damage vary per spawn. Level scales with distance.
- **Enemy art** comes from the two enemy pools in the generated manifest. The combat profile controls progression and timing. The player's Gear tab excludes enemy bodies.
- **Boss encounters** occur every 500 m, rotating through 27 bosses in unlock order and restarting with Ogre Brute at 14,000 m. Spacing uses each rig's forward extent so wide bodies leave room for the attack to read.
- **Stamina tuning.** Six segments hold 120 points. Accepted attacks spend 20, including misses and lunges. After 0.4 s without a swing, 44 points return per second. Respawning or starting a practice round refills the bar.
- **Flurry numbers (placeholders).** Flurry opens at Strength 2 and Vitality 2, five points in all, so a new hero can learn it from level 3. Attacks cost no stamina for 3 s, plus 0.5 s per rank up to 5 s. The cooldown is 14 s, plus 2 s per rank up to 22 s, before cooldown stats. It starts when the window ends. Damage, swing speed and dodge are unchanged. Like every special, casting it interrupts a breakable boss cast.
- **Stamina readability (GAME-03b trial).** A white mark on the ATTACK bar shows what the next swing costs, so it moves with weapon and armour discounts and between openers and chained swings. When the hero cannot pay, the button dims and the bar turns amber. During Flurry the bar is solid gold with no mark, even if stamina is empty. DODGE dims while it is hopping or resting. Compared at 390×844: the mark alone does not show Flurry and dimming alone does not show how far the next swing is, so both are kept. Costs and recovery are unchanged.
- **Height and lighting.** New campaigns introduce Burrhog, Bandit Raider and Briar Warden individually, then draw from the unlocked pool. Field enemies use their authored scale. Only custom creatures shrink in swarms. Daylight holds through 180 m. The sky then darkens with absolute distance, even when the biome repeats. Zooming out in a boss fight accelerates the eclipse.
- **Rig detail.** [Secondary layers](../rig/detail.js) attach moving plates, plumes, eyes, horns and pendants to the parent joints of oversized foes. The Wyrm and Knight use their own articulated parts. Motion varies by joint so wings, chains and cloth follow the body through a swing. Rig Studio widens the move preview for long weapons. The camera accounts for overhang and the hero strikes the lower silhouette, so a wing or sword above the player does not set melee distance.
- **Giant encounters.** The Wyrm, Knight, Gaze and Seraph alternate dodge sequences and interruptible casts. Dodge each closing ring separately. Before the first beat of an interruptible cast, land a third-hit finisher or use a ready special to stagger the boss for 1.5 seconds. Below half health expect one more beat. From 3.5 km, every third attack of the other bosses uses a sequence, retaining their signature effects where available. Practice uses the same attacks.
- **Repeatable checks.** Run `node tests/bot.mjs` from the repository root. Scenarios also cover the stat tree, level up, death, gear drops and saves. See [bot instructions](../tests/README.md) for individual scenarios and seeds.

  | Distance | Boss | Signature | Anatomy and action |
  | --- | --- | --- | --- |
  | 9 km | Gale Chimera | Whirlwind | A roc wing sweeps over a tusked boar’s back. |
  | 9.5 km | Cinder Basilisk | Meteor Strike | A hinged shell protects the coiling neck during a slam. |
  | 10 km | Thunder Revenant | Storm | Stone fists conduct three bolts around a skeletal core. |
  | 10.5 km | Rift Manticore | Phantom Barrage | A scorpion tail curls over snapping dragon jaws. |
  | 11 km | Sunbreaker | Last Stand | A cyclops braces behind a shield and swings an axe. |
  | 11.5 km | Abyss Leviathan | Black Hole | A coiled serpent sweeps its claw under a raised fin. |
  | 12 km | Frost Harrow | Guillotine | Beetle legs support a raptor and its shearing pincer. |
  | 12.5 km | Blood Harbinger | Blood Rite | A winged skull dives and heals 5% on a successful cast. |
  | 13 km | Tempest Hydra | Tempest | Two separate necks open their jaws in a double strike. |
  | 13.5 km | Eclipse Devourer | Cataclysm | A crowned amphibian braces on stone feet and slams its claws. |

  Dusk Wyrm has 11 articulated parts including two torn wings, a hinged jaw, a spectral halo and separate talons. Wraith Knight has 14 parts including a trailing cloak, chain, crown and a runeblade about 90% of its height. Hollow Gaze frames a moving iris with opposing scorpion claws and curling tentacles. Veiled Seraph fans four wings around a halo and a hinged glaive. Each uses original, independently animated parts in the shared creature rig.

  Anatomy references are the [active creature rigs](../rig/characters/) and [joint poses](../rig/boss-poses.png). The hybrids retain the donors’ load-bearing pivots and outline masks. The Hydra needs separate jaw hinges and the Basilisk’s face must sit above the moving shell. Encounter scale grows up to six times the bare Samurai height while the camera widens around the baseline. Difficulty tiers remain independent of roster length.
- **Combat feel (spectacle Phase 1, built; superseded in part by manual combat):** each tap is one swing from where the hero stands; the third swing of a quick string is the heavier finisher with a lunge, more knockback and hit-stop. Hits show a white flash on the enemy rig, squash, knockback (a drawn offset only, so spacing and enemy hits are unchanged), a slash crescent and impact flash, screen shake scaled to damage and a popping damage number (gold and larger on crits). Crits and finishers add hit-stop; crits add a short slow-mo and zoom. Enemies die by being knocked back, tipping over, shrinking and fading with a burst. A boss kill adds slow-mo (0.6 s at 0.3x), a zoom punch, a white flash and "Boss defeated!". Synthesised Web Audio sounds (hit, heavy, crit, block, enemy swing, enemy death, hero hurt, boss slam) start on the first tap; a mute button (bottom left of the game view) is stored under `onward_mute`, apart from the save.
- **Death:** the hero goes back 500 m (never below 0 m) and leaves the worn gear in a grave where they fell, or at the crossing if a boss is alive or still due there. Each emptied slot takes the last piece swapped out of it, else the starter gear. The free starter kit is never lost. Graves stack and are never deleted, and reaching one returns its gear (see [Playtest response](#playtest-response)). A pending chapter boss stays pending. Earlier versions cost 100 m, then 50 m. The hero's soul rises as a pale translucent ghost that sways and fades over 2 s (no falling over).
- **Save:** browser `localStorage`.
- **HUD/menu:** canvas world on top, with pause, speed, DODGE and ATTACK in one row on its ground; tabbed panel (Stats / Gear) below that.

- **Visual style:** the rig owns character art (see Decided). The world rig uses layered vector art. Combat effects are next.
- **World prototype:** twelve biomes in route order: Emerald Meadows, Blossom Vale, Ember Woods, Amber Reach, Stormbreak Coast, Frostpeak, Mire Hollow, The Sunken Crown, Twilight Grotto, Starfall Expanse, Cinder Wastes, The Hollow Sun. Bright valleys give way to storm cliffs and glacial peaks, then drowned towers, floating rock, volcanic ash, and a full eclipse. Each biome has its own palette and mixes swappable silhouettes and weather, including light shafts, petals, rain, auroras and embers. Biomes occupy 120 m with 40 m blends, so the route loops every 1,440 m with different scenery placements on each pass. Sky, eclipse and terrain blend at boundaries. Seeded parallax anchors carry the scenery and keep the walking surface level. Preview and export biome rigs from [the studio](../world/).

- **Character art pipeline:** hero and enemies are drawn from rig characters (layered parts from the rig kit in `rig/`, viewable at `/rig/`). The hero comes from the rig (default `samurai`) by a JS port of the studio's bone/layer logic (`rigDraw` in `src/game/rig.js`); the loadout lives in `S.look` and includes the flight armour. Enemies use their own rig profiles. There is no code-drawn fallback: if the rig files have not loaded (or fail to load) no hero or enemies are drawn, while the world, HUD and HP bars keep running. The GEAR tab (code name `look`: `S.look`, `#look`, `renderLook`) lists one scrollable row per rig slot present in `manifest.json` (Weapon, Shield, Helmet, Armour, Body; no accessory row; optional slots have a ✕ none card); picks are saved in `S.look`, thumbnails are drawn lazily and cached, and unknown or failed ids in a saved loadout fall back to the default (or none).

### Rare gear and flight

Best campaign distance opens the drop pool (see Gear drops below) for Rift Splitter at 250 m, Caldera Regent at 550 m, Starfall Glaive at 850 m and Aether Seraph at 1,250 m. Rift Splitter uses the axe profile, and Starfall Glaive uses the lance profile. The mantle, shoulder plates and greaves follow the armour selection.

Five additional matching helmet and armour pieces open for drops at 350 m (Sunfire Archon), 650 m (Tide Empress), 950 m (Astral Oracle), 1,500 m (Ivory Ascendant) and 1,750 m (Obsidian Revenant). Sealed helmets replace the hair, face and accessory layers. Removing one restores the chosen head. Each helmet works independently of the armour.

**Giant swords (proposed choices for the owner's request).** Three original blades, each longer than the hero is tall:

| Sword | Design | Opens at | Move class |
|---|---|---:|---|
| Gatebreaker | A castle door with hinge straps, ring knocker and lit window, edged in steel | 1,100 m | Maul (+20% damage, 25% slower) |
| Glacier Tomb | An iceberg with an ordinary sword and a fish frozen inside | 1,600 m | Blade (baseline) |
| Noonfall | A clock tower with exposed gears, its hand pointing down the blade | 2,100 m | Axe (+10% damage, 10% slower) |

- All are Legendary, drop only from bosses and use the normal Legendary stat budget. Damage and attack interval come from the existing class. No save change.
- Reach is measured from the art like every weapon, so it is long: about 382 px against an ordinary foe, where Tide Axe has 250 and Regent Halberd 312. This covers the 260–280 px where shooters stand. **Decided (owner, 2026-12-21): keep the long reach.**
- `poseMax` in the weapon profile stops the downswing at the ground, so the blade is not hidden behind the buttons. It changes the drawn follow-through only.

Aether Seraph, Ivory Ascendant and Obsidian Revenant armour take off automatically during travel. At full lift it increases travel speed by 30%. The hero stays airborne through the dash, combo and retreat, dipping toward the target on each hit. Flight leaves damage, attack timing and vulnerability unchanged. Studio previews bypass campaign locks. The matching character crest appears automatically with its original helmet, without a separate accessory picker. The mobile preview stays visible while scrolling through controls, hidden slots are disabled and PNG export waits for all visible layers.

### Gear drops (proposed, numbers are placeholders)

Bodies and their own default kits are free. Every other weapon, shield, helmet and armour piece is a separate drop, saved per piece in `S.own` (old saves keep what they wear). A kill drops a random piece the player does not own yet, so no duplicates. Chance 12% per kill, guaranteed after 10 kills without one (pity). A boss always drops, preferring a rare piece; rare pieces drop only from bosses. A piece can drop once best distance reaches its gate: rares keep their distance (250 m to 2,100 m), the rest open in list order 40 m apart. When the pool is empty nothing drops, which paces progress. Locked cards are dark silhouettes labelled with the distance, then BOSS or DROP once reachable. A new piece gets a red NEW tag on its card (saved in `S.fresh`, cleared when tapped) and the GEAR tab shows a red count of unseen pieces until the tab is opened. Not built yet: duplicate rewards, set bonuses.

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

| First eligible distance | Opponent | Readable behaviour |
|---|---|---|
| Start | Burrhog | Short meadow creature with leaf quills and a dash |
| Start | Bandit Raider | Quick single cut |
| Start | Briar Warden | Tall, branching woodland guardian with a heavy stone fist |
| 90 m | Ghoul | Shorter wind-up and recovery below half health |
| 160 m | Goblin Scout | Brief backward lean, then dash |
| 230 m | Orc Warrior | Deliberate overhead chop |
| 310 m | Skeleton Guard | Blue guard bar while blocking 65% of damage |
| 380 m | Bandit Assassin | Two cuts separated by 0.22 seconds |
| 445 m | Thorn Sentinel | Lunges with a lance |
| 500 m | Ogre Brute | Stoneback with two independently moving fists. Raises the striking arm and plants it to launch a ground wave |
| 540 m | Goblin Archer | Stops early and shoots fast arrows |
| 620 m | Dire Wolf | Low four-paw gait and forward leap |
| 675 m | Ash Reaver | Speeds up club swings below half health |
| 720 m | Goblin Shaman | Longer cast followed by a slow orb |
| 830 m | Fire Wisp | Hovers, pulses and detonates once |
| 850 m | Rime Guard | Guards the spectral dragon's approach |
| 900 m | Vanguard | A skeleton guard and archer take the first clear lane before 980 m |
| 910 m | Frost Seer | Casts a slow orb from range |
| 940 m | Rime Archer | Joins the normal pool after the vanguard |
| 1,000 m | Dusk Wyrm | Five hero heights. Meteor Strike then Cataclysm |
| 1,080 m | Sun Knight | Guards behind a shield between sword attacks |
| 1,200 m | Moon Duelist | Fast paired sabre strikes |
| 1,280 m | Salt Imp | Coral cudgel chop after a measured wind-up |
| 1,500 m | Wraith Knight | Four hero heights. Guillotine double cut and a three-beat Tempest |
| 1,750 m | Hollow Strider | Lanky field enemy with a long sweeping claw strike |

Hero-built enemies keep the hero’s joint spacing in every encounter. Hats and weapons can change the outline. For height variety, the [Burrhog](../rig/characters/burrhog/rig.json) stands about 0.68× the bare Samurai’s height and the [Briar Warden](../rig/characters/briar_warden/rig.json) stands 1.74×. Its branching canopy and stone fists move separately. The [Hollow Strider](../rig/characters/hollow_strider/rig.json) reaches 1.95× with a narrow ribcage and long arms. Compare its sweeping reach with the Ogre Brute’s planted fists and the Wraith Knight’s armored sword stance.

### Large enemy rotation after the Wraith Knight

Each regular boss below switches attacks on its next attack at or below half health. The second phase shortens preparation, recovery and cooldown by 25%.

| Distance | Boss | Opening attack | Second phase |
|---|---|---|---|
| 2,000 m | Hollow Gaze | Phantom Barrage and Black Hole | Third beat |
| 2,500 m | Siege Tortoise | Rolling shell charge | Ground wave |
| 3,000 m | Veiled Seraph | Guillotine and Storm | Fourth beat |
| 3,500 m | Orc Warchief | Axe swing | Quick double cuts |
| 4,000 m | Sky Manta | Wing dive | Paired passes |
| 4,500 m | Dune Serpent | Lunging bite | Two bites |
| 5,000 m | Reef Tyrant | Twin pincers | Heavy claw strike |
| 5,500 m | Bone Colossus | Gauntlet slam and ground wave | Two quick punches |
| 6,000 m | Ember Drake | Pounce | Rapid bites |
| 6,500 m | Iron Boar | Tusk charge | Rapid tusk strikes |
| 7,000 m | Amber Stag | Armoured beetle charge | Paired mandible strikes |
| 7,500 m | Mire King | Leap | Ground wave |
| 8,000 m | Storm Roc | Double peck | Diving strike |
| 8,500 m | Prism Scorpion | Armoured pincer and stinger chop | Paired pincer strikes |

[Boss poses](../rig/boss-poses.png) · [Earlier boss lineup](../rig/bosses.png) · [Earlier encounter roster](../rig/enemies.png) · [Current complete lineup](../rig/lineup.png)

The Bone Colossus takes its forward lean and prominent ribs from [Kuniyoshi’s giant skeleton print](https://en.wikipedia.org/wiki/Gashadokuro). [Stag beetles](https://en.wikipedia.org/wiki/Stag_beetle) informed the Amber Stag’s opposed jaws and segmented armour. The Siege Tortoise uses the ridged shell profile of an [alligator snapping turtle](https://en.wikipedia.org/wiki/Alligator_snapping_turtle). The Reef Tyrant’s leg bends follow the [Japanese spider crab](https://en.wikipedia.org/wiki/Japanese_spider_crab). The Mire King uses the wide mouth of a [horned frog](https://en.wikipedia.org/wiki/Ceratophrys). The Ember Drake borrows its low stance from the [Komodo dragon](https://en.wikipedia.org/wiki/Komodo_dragon). The Prism Scorpion uses the curled metasoma, four leg pairs and separate pincers of [scorpion anatomy](https://animals.sandiegozoo.org/animals/scorpion); its crystal shell and silhouette are original. The measured 51 px extra front extent preserves reach spacing.

Future art options include a shell mortar for the tortoise, a ground target for the manta and an exposed venom sac for the serpent.

Future work includes elite modifiers, faction wardrobes and biome variants. Measure campaign progression and time to defeat before treating the prototype numbers as balance targets.

### Gear row scrolling (proposed)

Gear rows glide after release: scroll-snap is removed so a flick is not cut short, touch uses the browser's native fling, and a mouse drag gets matching release momentum (a drag never picks a card).

### Quality-of-life pass (proposed, from a simulated playthrough and idle-game research)

- **Unspent points:** a pulsing red badge on the STATS tab shows free points at all times. A death with unspent points says so, and the tab glows.
- **Stuck loop:** a second death in the same 500 m stretch with nothing to spend reads "Stuck? Rebuild your stats (respec is free)" and glows the tab. A boss kill resets the count.
- **Endgame tier (owner, 2026-12-21, decided; numbers Proposed):** a first tester finished the game by maxing every stat, and "+2 damage" stops mattering late. Per-stat caps stay (20 / 10 / 5) until everything is maxed (see [Unlimited endgame](#unlimited-endgame)). Instead 12 endgame stats sit at the end of the `STATS` table, each needing several maxed early stats or moves: Colossus (+4% total damage), Bastion (+5% total HP), Ascendant (+5% XP), Titan Slayer (+5% boss damage), Giant's Bane (+6% elite damage), Plate Breaker (+3% damage through boss plates), Trophy Hunter (+10% boss XP), Dread Ward (-2% boss damage taken, capped at 50%), Arcanum (+6% special move damage), Eternal (leech and regen), Overlord (needs Colossus 10 and Bastion 10) and Apex (needs Overlord, Titan Slayer and Arcanum at 10). All cap at 20 and multiply instead of adding. Enemy adaptive HP/damage scaling (from 1.5 km) is uncapped and now includes trash (target 2 s to kill) so the tier does not trivialise the run (superseded 2026-12-22 by [fixed stats](#regions-and-fixed-enemy-stats), still live). **Open:** tune per-level numbers by playtest, and whether to add a prestige/rebirth loop or a new-mechanics tier later.
- **Stat buttons:** an x1 / x5 / MAX toggle sets how many points a tap buys or refunds. Holding +/- repeats after 0.4 s. RESPEC sits in the 3-dot menu (2026-12-21) and leaves an UNDO in its place until the next manual change (undo instead of a confirm dialog, since respec is free by design).
- **Speed and pause:** x1 / x2 / x3 and pause live in the top-right ⋯ menu (see Game view controls in Decided). Speed is stored under `onward_speed`, apart from the save; pause is not stored.
- **Early difficulty pass (2026-12-19, proposed, headless bot runs at 30 fps game time):** before, a fresh hero who never spent points died four times by 200 m and stalled; one who spent only the starting 3 points on Strength died repeatedly at the 500 m boss. Changes: (1) enemy HP and damage ease in from 0.6x at 0 m to 1x at 700 m (`EASE_LO`, `EASE_END`; replaces the old 15% opening damage cut; Practice unaffected); (2) pairs start at 120 m (was 45) with 50% chance (was 55%), triples at 400 m (was 250); (3) the first death with unspent points spends them on Strength, Vitality and Agility in turn and says so (respec stays free). Results: no-spend hero reaches about 900 m in 5 game-minutes with 2 deaths (was ~190 m, 4 deaths); starting-3-only hero passes the 500 m boss (2 deaths at it, was a wall); a balanced build is unchanged at 0 deaths, ~3.7 km in 15 game-minutes. A build spent only on Luck or Speed still stalls near 350 m and relies on the "Stuck? Rebuild" toast. Needs a hands-on feel check.
- **Depth scaling and elites (placeholder numbers):** enemy HP gets `1 + ((dist-500)/1100)^1.5` and damage `1 + ((dist-500)/3000)^1.3` on top of the level roll, so late bosses no longer fall in 3 s; kill XP follows only the square root of the HP factor so levels do not run away. From 700 m, 12% of normal spawns are elites: 2.2x HP, 1.35x damage, purple bar, "ELITE" label and glow (no visible gear change or ability yet). Practice ignores all of this. Headless bot runs, 30 game-minutes: a plain Strength/Vitality/Agility build stalls around 2 km (47 deaths at Sky Manta) and needs a rebuild; a build using crit, leech, moves and others reached about 12.5 km with bosses falling in 5 to 16 s and 1 death. Still short of the 15 to 25 s boss target; needs hands-on tuning.

### Difficulty scaling plan (2026-12-19, proposed, plan only, nothing built)

**Superseded in part (owner, 2026-12-22).** [Fixed stats per region](#regions-and-fixed-enemy-stats) replace the depth curve, step 6 (adaptive scaling) and step 8 (route tiers). They stay live in the game until the [REG tickets](#region-rework-queue) convert each region. Archetypes, heavies, affixes and biome modifiers continue, moved from distance to region (REG-08).

**Goal (owner).** A hero with stacked stats still feels strong (trash falls fast, packs get mown down), yet certain enemies or enemy types still threaten them, so there is always a reason to respec, dodge or change gear. Today stacked stats make every fight trivial.

**Playthrough findings** (headless bot at 390x844, drives `update()` at 30 fps, taps `attackTap()` every N s, no dodging, no specials; spends points by a priority list; Practice off):

| Run | Result |
|---|---|
| Balanced build, tap 0.9 s, 20 min | 4.0 km, 12 deaths (clustered at 0.6 to 1.0 km, then one per ~2 min from 3.5 km). Level 55: 2.1k HP, 476 dmg. |
| Glass build (Str / crit / Fury), tap 0.5 s, 20 min | walled at ~1.0 km: 27 deaths. 86 HP at level 30, so archers and shamans do ~800 damage in total and kill it. |
| Tank build (Vit / guard), tap 0.5 s, 20 min | 1.5 km, 9 deaths. 7 dmg per hit: trash takes 9 to 23 s, Skeleton Guard 23 s, Ash Reaver 43 s. A pure tank cannot kill. |
| Fully stacked hero (every stat at cap, level ~60: ~7k HP, ~4k dmg, 75% crit, 44% guard) started at 1, 2, 3.5, 5 and 7 km | 0 deaths in every run. Trash dies in ~3 s (the swing and tap floor, not enemy HP), melee foes deal almost nothing. Bosses (Siege Tortoise, Reef Tyrant, Amber Stag) fall in 1.4 to 2.2 s with 0 damage taken. |
| Same stacked hero vs ranged foes | The only things that cost anything: Goblin Archer chip damage (up to ~8k over 4 min at 7 km) and the 11 to 23 s it takes to catch Goblin Shaman and Frost Seer because they hop away. Neither is a stat check. |

**Diagnosis.**
1. The hero curve is multiplicative and enemies are polynomial. `calc()` stacks `1.06^Str` x `1.05^Vit` x `+4%/level` x `% damage` stats, with crit 75% and guard 44 to 60%. Enemy HP (`16+9*lvl`, x`depthHp`) and damage (`3+0.9*lvl`, x`depthDmg`) grow roughly linearly in distance. At the same depth a maxed hero has ~8x the damage of a reasonable 20-minute build (4.0k vs 0.48k), so no single enemy curve fits both.
2. Everything is a stat check. Every enemy is "HP sponge that hits for X", so more stats beat all of them equally. Nothing needs a different build or a skill input.
3. Percentage-free damage dies to Vitality and Guard: a 7k-HP hero shrugs off flat 20 to 200 damage hits.
4. Both ends fail the owner's goal: an under-built hero walls hard at 0.6 to 1.0 km (glass, tank), a fully stacked hero is never threatened.

**Proposed design (in build order; each step is tuned with the bot before the next).**

1. **Target numbers first (no code).** Fix a time-to-kill (TTK) and pressure table per enemy class, "on-curve" meaning a sensible build for the distance. Trash 3 to 5 s on-curve, 1 to 2 s when over-built (strong feeling). Elite 8 to 12 s on-curve, never under 5 s. Boss 15 to 25 s on-curve, never under 8 s. A maxed hero still loses roughly 20 to 40% of HP to a boss and an elite pack unless it dodges. Deaths: 0 to 1 per 500 m on-curve.
2. **Soften the hero's compounding (built 2026-12-19).** The per-level bonus stays +4% per level up to level 51, then +1.5% per level; stacked `dmgP` and `hpP` pass through `p/(1+p/4)` (+100% becomes +80%, +220% becomes +142%). `1.06^Str` and `1.05^Vit` are unchanged (capped at 20 points already). Why: realistic bot runs (balanced build, 25 game-minutes) showed the real over-stacked hero comes from fast tapping, not from maxing stats. A 0.35 s tapper snowballed XP to level 181 with 4.8k damage and killed every boss in 0.8 to 5 s, while a 0.7 s tapper reached level 85 with 650 damage (7x apart). After: the fast tapper ends at level 143 with 1.3k damage, against 540 for the slow tapper (about 2x apart, inside the 3x goal). The slow tapper is unchanged (bosses 4 to 26 s, deaths in the same range). Fast tappers still kill bosses in 2 to 5 s: steps 4 and 6 address that.
3. **Counter-archetypes that stats cannot trivially beat.** Enemies get a type tag; each type is strong against one way of stacking and weak against another, which is what makes respec worth doing.
   - **Built 2026-12-19 (armour and bruiser):** a table `ARCH` in `src/game/enemies.js` tags foes. Armoured (Skeleton Guard, Sun Knight, Siege Tortoise, Bone Colossus, Amber Stag, Prism Scorpion) subtract a flat amount from every hero hit, equal to max HP / 40 (boss and elite HP multipliers taken out first, so about a quarter of an on-curve hit), never more than 80% of a hit; specials ignore armour. The HP bar gets a steel rim and heavily armoured hits show a grey number. Bruisers (Orc Warrior, Ash Reaver, Ogre Brute, Orc Warchief, Reef Tyrant, Iron Boar, Mire King) hit for at least 3% of the hero's max HP (bosses 7%) before guard. Bot (25 game-minutes): slow tapper Skeleton Guard 6.1 s → 7.3 s, Bone Colossus 16.5 s → 21.5 s, deaths unchanged (27); fast tapper barely changes, as expected, since armour follows foe HP and an over-built hero's hits dwarf it. At a third of a hit (first try) the slow tapper's Skeleton Guard took 10 s, so it was eased.
   - Armoured (Skeleton Guard, Sun Knight, Tortoise, Colossus): a flat per-hit reduction that grows with depth. Many small hits (Rhythm, fast tapping) are weak, big hits (Finisher, crit, Guillotine) are strong.
   - Evasive and ranged (Archer, Shaman, Frost Seer, Wisp, Manta): cost time and chip damage, answered by walk speed (Speed, Stride), a gap-closer move or burst, not by damage. Fix the "21 s to catch a shaman" feel at the same time (shorter hop rest at depth, never hop twice in a row).
   - **Built 2026-12-19 (ranged chase):** each shooter hops back at most twice (`HOP_MAX`), then stands and fights. Bot, slow tapper: Goblin Shaman 13.7 s → 8.7 s, Goblin Archer 10.5 s → 8.3 s (counted from spawn, so time spent behind a melee pile is included), deaths 27 → 23. Walk speed still shortens the chase.
   - Swarm (new weak small foes, many at once): answered by area moves (Whirlwind, Shockwave, Chain Lightning), punishes single-target builds.
   - **Built 2026-12-19 (swarm):** from 1.5 km, 15% of waves are a SWARM (toast): eight copies of one quick foe (Goblin Scout, Ghoul, Dire Wolf or Fire Wisp, whichever distance allows) at 30% HP, 45% damage and 30% XP, with only wolves and wisps drawn at 85% size, up to eight alive at once. No new rig art. Bot: slow tapper deaths unchanged (26), more kills (399 vs 336); fast tapper unchanged.
   - Bruiser (Ogre, Warchief, Tyrant): hits for a percentage of max HP, so Vitality stops being a free answer. Answered by guard and dodging.
4. **Skill checks that ignore stats.** Add one telegraphed, unblockable attack to each boss and elite: a distinct red flash and long windup, damage as a percentage of max HP (about 25 to 40%) that Guard and the invulnerability window do not reduce, avoided only by DODGE (already built). The stacked hero still wins, but must play. Starts at 1.5 km so the opening stays forgiving.
   - **Built 2026-12-19:** every third attack of a boss or elite past 1.5 km is a heavy (`HEAVY_*` in `src/game/enemies.js`): a magenta "!" pops, the windup lasts 1.6x and the attack bar flashes magenta and white with a "!" over it. A heavy is a single blow (no flurry follow-up) that deals 30% of max HP from a boss, 20% from an elite, ignoring guard, armour pieces and other invulnerability; only DODGE avoids it. Arrows, spells and ground waves fired as a heavy carry it too. Practice is unaffected. Bot check, level 60 balanced hero at 3 km, 3 minutes: without dodging all 6 heavies landed, 3 deaths and Reef Tyrant survived; dodging the last 0.22 s of each heavy windup avoided 9 of 13, 1 death, Reef Tyrant down in 10.9 s. In 25-minute runs deaths stay in the earlier range (22 without dodging, 19 with). Fast tappers still kill most bosses before the third attack: step 6 handles that.
5. **Elite affixes (finishes the Decided "elites get a visible change and an ability").** One affix per elite, each with a visible tell: Shielded (armour), Hasted, Vampiric (heals on hit), Warded (takes extra damage only from crit or specials), Summoner (calls swarm), Unyielding (ignores knockback). Affix count rises with depth (two from 3 km, three from 6 km). Affixes are the long-term source of "certain enemies are still hard".
   - **Built 2026-12-19:** `addAffixes` gives each campaign elite one affix (two from 3 km, three from 6 km), named over its HP bar (e.g. WARDED · HASTED · VAMPIRIC) and in the arrival toast. Shielded: extra armour (as much again as an armoured foe). Hasted: 1.4x walk, windups and recovery 0.7x. Vampiric: heals 3% of its max HP on each hit that lands. Warded: takes half damage except from crits and finishers. Summoner: at half HP calls three swarm-strength quick foes, once. Unyielding: 1.25x HP and no knockback. Bot (25 game-minutes, no dodging): slow tapper deaths rose from 22 to 27 to 32 to 35; fast tapper unchanged (0). Watch this in hands-on play: if weaker players stall, gate the second affix later or soften Warded and Summoner first.
6. **Soft adaptive scaling, bosses and elites only.** Compute a hero power index (`dmg x maxHp` against the expected value at this distance) and add up to +50% HP and +25% damage to bosses and elites when the hero is far above curve (never below 1x, never applied to trash and not in Practice). Trash is never scaled, so stomping packs stays the reward for stacking. Stacking raises the floor but not the fear of bosses. Decided: respec is how players beat bosses, so adaptive scaling must stay mild and the curve in step 2 does most of the work.
   - **Built 2026-12-19:** the game tracks the hero's damage per second while fighting (decaying sums, about a one-minute window; overkill does not count). From 1.5 km, a boss or elite whose HP the hero would burn in under 20 s (elites 10 s) gets `min(cap, (target/predicted)^0.7)` times the HP (cap 3x, elites 2x) and one sixth of that extra as damage. The targets sit above the 15 s / 8 s goals because damage per second measured on trash undershoots a continuous boss fight. Trash never scales; Practice is unaffected; nothing is shown. Bot (25 game-minutes): fast tapper bosses past 1.5 km 6 to 12 s (were 2 to 5 s), elites 4 to 11 s, trash still about 2 s, 2 deaths; slow tapper bosses 10 to 20 s, deaths in the same range (28). Found and fixed on the way: an ATTACK tap during the respawn walk-in started a swing at x = -50, stranding the hero off-screen while every later tap lunged the world forward (a fast tapper got stuck for minutes after any death); taps are now ignored until the walk-in ends.
7. **Biome modifiers (open question, see below).** A per-biome condition (Frostpeak: chill slows tap and walk; Cinder Wastes: burn damage over time; Mire Hollow: regen and leech halved; Hollow Sun: crit damage reduced) so some places punish one stacking style and reward another. Changes where a build is weak, not how hard the game is overall.
   - **Built 2026-12-19:** from 1,440 m (the route's second pass, so the first loop is unchanged), four biomes carry a modifier, read from the world rig's route by distance (`BIOME_MOD`). Frostpeak, CHILL: walk 0.8x, swings 1.2x slower. Mire Hollow, MIRE: regen and leech halved. Cinder Wastes, BURN: lose 1% of max HP per second while fighting (guard does not help, invulnerability does). The Hollow Sun, ECLIPSE: crit bonus damage 0.6x. Entering shows a toast naming the biome and effect, and a small tag (CHILL, MIRE, BURN, ECLIPSE) stays under the distance readout while it lasts, since a 100 m milestone toast often replaces the first. Practice is unaffected. Bot (25 game-minutes): fast tapper 1 death; slow tapper 39 deaths (28 to 35 before).
8. **Beyond 7 km.** The route loops every 1,440 m and bosses restart at 14,000 m. Open whether the loop adds a tier (all enemy HP and damage x1.5, new affix slot) so a stacked hero still meets new pressure.

   - **Built 2026-12-19:** from 7,000 m every 6,500 m is a route tier (`TIER_*`): enemy HP x1.5, damage x1.25 and XP x1.2 per tier, on top of the depth curves. Crossing into a tier shows "ROUTE TIER 2: foes grow stronger" and the distance tag shows T2 (with any biome modifier, e.g. T2 · BURN). A fourth elite affix per tier was tried and dropped: elites took 60 to 106 s. Bot, level 110 balanced hero, tap 0.35 s, 6 game-minutes from 6.6 km: 0 deaths, tier bosses 13 to 14 s, elites 10 to 24 s, trash 2 to 18 s (a natural run reaches 7 km at a higher level, so this hero is under-built).

**Measurement (needed before and after each step).** Use the headless bot against five fixed profiles (balanced, glass, tank, luck, maxed), tap rates 0.35 / 0.5 / 0.9 s, and report per enemy class: TTK, damage taken per fight, deaths per 500 m, distance in 20 min. Add a dodging bot once step 4 exists. Pass criteria are the TTK table in step 1. The bot script lives outside the repo for now (new files need owner approval, see root `CLAUDE.md`).

**Known caveats of these findings.** The bot never dodges or fires specials, so the stacked hero's real boss fights are probably a little harder than shown, and a real player is better at both. Damage taken is credited to the nearest living foe, which over-credits archers behind a pile. An early 0.35 s tap run stuck at 47 m; it no longer reproduces after the out-of-reach dash fix (PR 108).

### Region rework plan

**Proposed (2026-12-22), plan only, nothing built.** The rules are in [Decided](#regions-and-fixed-enemy-stats), conflicts in [Open](#open), tickets in the [REG queue](#region-rework-queue). Every name, number and roster here is a working target.

**Road** · Nine regions, 25 areas, 25 km, then ranks. "New" means art that does not exist yet.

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

#### Enemies per region

| # | Existing | New art needed |
|---|---|---:|
| 1 | Burrhog, Bandit Raider, Bandit Assassin, Briar Warden | 2 |
| 2 | Goblin Scout, Goblin Archer, Goblin Shaman, Orc Warrior | 2 |
| 3 | Thorn Sentinel, Dire Wolf, *Thorn Elder*, *Root Ox* | 2 |
| 4 | Ghoul, Skeleton Guard | 4 |
| 5 | Rime Guard, Rime Archer, Frost Seer | 3 |
| 6 | Salt Imp, *Coil Archer*, *Reed Hydra*, *Reef Widow*, *Lantern Eel* | 1 |
| 7 | Ash Reaver, Fire Wisp, *Cinder Drake* | 3 |
| 8 | Hollow Strider | 5 |
| 9 | Sun Knight, Moon Duelist, *Bell Knight*, *Quarry Guard*, *Bronze Herald*, *Crown Sentinel*, *Astral Ram* | 0 |

Total 22 new enemies. *Italics* are today's greater enemies.

- **Greater enemies stay special.** They are about five hero heights and their hits need the lane. They keep spawning alone, once per 100 m, never in packs or swarms. Their higher multipliers (health 1.5, power 1.35) stay. They stop depending on chapter progress.
- **Signature slot.** Each area still needs a frequent large foe. Use the region's greater enemies there. Regions with none keep a boss rig at field size, as today.
- **Pack shortage.** Region 6 has only Salt Imp for packs and region 9 only two types. Region 6 needs a second new pack enemy, or fodder from older regions.
- **Art fit, checked by eye.** Hollow Strider is a horned demon, so it moved from Celestial Court to Underworld. Weak fits: Briar Warden and Burrhog are forest creatures, not bandits. Reed Hydra and Coil Archer look like swamp creatures. Quarry Guard is plain stone.
- **Fodder.** At most two types from older regions, with their original stats, only in packs or swarms.

#### Starting stats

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
- **The numbers leave out** adaptive scaling, route tiers (×1.5 health at 7 km, ×2.25 at 13.5 km, ×3.4 at 20 km) and the random ±10%.
- **Region 1 is too wide for one row.** Today health runs from 11 at the start to 103 at 1 km and 368 at 2 km. A fresh hero has 5 damage and 40 HP, so 100 health and 9 damage would break the [forgiving opening](#combat-and-the-opening). The three opening types need their own low fixed stats, near 10–40 health, 2–4 damage and 4–15 XP. Later types in the region rise towards the row.

**Gentle, as a test** · Entering a new region, its first common enemies take at most 1.5 times as long to kill as the last common enemies of the previous region, for a hero who fought all the way there.

**Hero XP (not decided)** · Each region gives more XP per kill than the last. No farming rule is needed because the road only goes forward. Past the first few levels, aim for steady levels at a similar number of kills each. REG-00 measures kills per km first.

#### Bosses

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

#### Ranks

- After 25 km region 1 returns as Veteran, then Ancient, and so on. Rank comes from distance, so it needs no save field.
- Each rank tints enemies, adds one region-wide buff and multiplies the whole table so the first region of a rank is one gentle step above the last one passed. With the smoothed table that is about ×3,400 health per rank.
- Beyond the named ranks, repeat the last name with a number.

#### While only regions 1–2 are converted

- The first 4 km use regions. Beyond that the old enemies, biomes, bosses, chapters and scaling run as today. No flag or build step: the region table simply ends at 4 km.
- Without help the hero would hit a cliff at 4 km, where today's common foe has about 1,700 health. The old stat formulas therefore read a shorter distance, using one constant set in REG-01 so the first old enemy is about one gentle step above region 2. Bosses, chapters and gear keep real distance.
- Each later region extends the table and re-sets that constant. REG-20 deletes it.

### Dungeon music plan

**Proposed (2026-12-22), plan only, nothing built.** Follows the [decisions](#dungeon-music) and keeps the engine from step 4d in `src/game/music.js`: bar scheduler, fight states, separate mutes. Every value is a placeholder to tune by the owner's ear.

**Sound**

- **Drone.** One low held note under everything. Phone speakers barely play deep bass, so add quiet notes one and two octaves up.
- **Choir-like pads and organ.** Two slightly detuned voices through a low-pass filter, with slow attacks and long releases.
- **Bell and lute.** A few plucks per four bars, with silence between them.
- **War drums.** Low, slow hits. No hi-hat or snappy snare.
- **Reverb.** One shared effect from about 2 s of generated, fading noise. It sits before the music volume, so muting also cuts the tail.
- **Lo-fi.** A gentle overall low-pass and slight pitch drift.

**Fight states**

| State | Today | Dungeon version |
|---|---|---|
| Explore | Pad, soft bass | Drone, pad, rare plucks |
| Fight | Adds full drum beat | Adds sparse war drums, slightly faster |
| Boss | Adds hi-hat and arpeggio | Organ and boss motif over heavier drums |
| Phase 2 | Faster, adds lead | Faster, adds choir lead |
| Final stand | Bass only | Drone only, under the existing heartbeat |
| Kill | Silence, rising three notes | Same, on a bell with reverb |

Boss themes still come from the boss id, played in the region's key.

**Palettes** · Nine region palettes replace the 12 area palettes. Each of today's areas maps to one, so music does not wait for the regions. New areas use their region's palette.

| Region | Today's areas | Mode | Explore tempo | Colour |
|---|---|---|---:|---|
| Bandits | Emerald Meadows, Blossom Vale | Dorian | 76 | Lute, light drone |
| Goblin Warcamp | Ember Woods | Phrygian | 74 | War drums, rough low synth |
| Thornwood | Mire Hollow | Natural minor | 64 | Wooden plucks, hollow pad |
| Crypt | Twilight Grotto | Phrygian | 56 | Organ, single bell |
| Frozen North | Frostpeak | Natural minor | 58 | Glassy bell, thin choir |
| Sunken Coast | Stormbreak Coast, The Sunken Crown | Dorian | 60 | Muffled pad, slow swell |
| Cinder Wastes | Amber Reach, Cinder Wastes | Phrygian dominant | 68 | Low brass-like synth, drums |
| Underworld | The Hollow Sun | Locrian | 50 | Growling drone, low choir |
| Celestial Court | Starfall Expanse | Harmonic minor | 62 | High choir, organ, bell |

**Fast area changes** · Areas still change every 120 m, about 6.5 s of walking, until REG-02. At 60 beats per minute a bar lasts 4 s. Change palette only every fourth bar and keep the drone notes closely related, so it does not lurch.

### Combat, encounter pacing and progression plan

**Target experience.** A fast, continuous auto-battle. The hero varies normal attacks, reacts to enemy wind-ups and flows into the next fight. Crowds build from the right. The opening gives the player a spectacle moment and a meaningful gear choice before testing them with more pressure.

**Direction for impact frames.** Use One Piece as a reference for long enough anticipation, a sharp cut to high contrast and strong directional staging. Red Roc suggests the hold and release. Zoro versus King suggests how a single direction can dominate the composition. Draw original shapes around Onward's own rigs and scenery. At contact, briefly replace the full combat canvas with a dark field or ink shapes, bright fighter silhouettes and a directional burst. Keep the HUD and damage text legible. Start with roughly 35 ms of real time, using the existing hit pause to hold the pose after the frame clears. Let colour, recoil and debris carry the blow back into the fight. Combine simultaneous impacts by showing the strongest pending accent. Offer reduced flash and shake. Check repeated hits at all game speeds.

**Normal exchanges and gear.** Use weapon-tip trails, directional contact sparks, readable wind-up and follow-through and distinct hit, block and miss cues. Give the blade a quick string, a thrust when it needs reach and a rising follow-through. Vary the choice with range and the preceding exchange. Let the hero hold their ground or pivot to the next enemy between strings. Use a shared reaction to a readable enemy wind-up as the first counter prototype. Then give the lance a committed thrust and the maul a sweep and overhead slam. Prototype a lance that threatens a second enemy in line and a maul that pressures a tight group. Compare damage per cycle, earlier kills, crit frequency and special opportunities when changing hit counts. Add equipment trade-offs only after the attacks read clearly. Compare reach and recovery against guard pressure and stagger, and compare lighter armour with quicker repositioning against heavier armour with better mitigation and stagger resistance. Describe the changes in Gear and retain existing owned pieces, loadouts and flight behaviour.

**Encounter flow.** Bring the next enemy onto the right edge during combat or the prior enemy's defeat. Keep live enemies to the right of the hero throughout dashes, attacks, recoil and transitions. Use front-line spacing and stagger attack windows so the first overlapping encounters are readable. Introduce singles, pairs, then occasional crowds with a ranged enemy behind melee. Three live enemies and roughly a one-third reduction in ordinary travel gaps are starting points to tune in play. Keep bosses solitary in the first pass. Gradually tighten attack windows and vary the mix as distance increases.

**Opening and rewards.** Aim for an early stat point and a guaranteed early weapon drop in the first minute, with a readable encounter right after equipping it. Give the opening one or two memorable impact frames. An authored early finisher can show the first frame without relying on a crit roll. A first pair or the new weapon's signature hit can show the second. Start by trying about 10% lower early ordinary-enemy damage, and increase pressure gradually. Increased encounter frequency also raises XP and drop opportunities. Measure those together before changing the ordinary per-kill reward curve. Continue to introduce distinct weapon and armour drops as the player advances. Use newly unlocked specials, weapon hits and elite defeats to make impact frames more common later while keeping crowded moments readable.

**Implementation checkpoints.** Push each verified increment on a branch, merge its pull request into main and start the next from the merged main. Update this document with shipped behaviour as each increment lands.

1. Impact prototype. Capture a baseline in Sandbox. Implement the canvas treatment and real-time lifetime on Meteor Strike, then apply it to an opening finisher, Storm and boss defeats as the style is approved. Compare in portrait at 390 × 844 and at ×1, ×2 and ×3. Check the console, take and inspect screenshots, confirm the HUD stays legible and verify damage timing and flash settings.
2. Varied opening exchanges. Give the starter blade a small repertoire and one shared enemy reaction. Compare against the same enemy at normal speed and confirm no increase in repeated damage or special triggers.
3. Right-side overlap. Introduce earlier arrivals, singles, pairs and occasional crowds. Verify actor ordering, no crossing or surrounding, staggered wind-ups, safe boss transitions and fewer quiet stretches.
4. Early progression. Tune the opening, schedule the early impact moments and add the first stat and weapon rewards. Time the first two minutes, check the difficulty ramp and verify ordinary drops, old saves and Practice isolation.
5. Equipment variety. Expand the approved weapon patterns, armour trade-offs and reward cadence. Compare two loadouts in the same mixed encounter, then verify the longer run offers a clear difficulty ramp and more impact opportunities.

The older spectacle and combat-variety notes below and in the linked spec record earlier proposals. Use this plan for the opening, encounter direction and progression where they differ.

### Earlier combat variety proposal

Why: playtesting (2026-12-18) found fights too samey. The hero runs one dash, 3-hit combo and retreat against everything, and fights are always 1v1. Fix by varying what is seen, not by adding player input. Combat stays automatic. Rule for all three parts: damage per second and damage taken stay as the stats give them; only choreography, hit pattern and targeting change.

**1. Weapon move sets.** Each weapon belongs to a class that sets the hero's attack choreography. Placeholder classes and patterns:
- Blade (sabre, sunblade): today's quick 3-hit combo.
- Spear and glaive: lunge and thrust, 2 hits plus a long piercing finisher.
- Axe: slower chops, 2 hits, the last an overhead.
- Club and maul: one or two slow slams with a ground shock and the biggest hit-stop.

Total damage per cycle matches the Blade combo, so a slow class hits harder per swing. Which weapon is in which class is not decided. This conflicts with the current rule that weapon appearance never changes timing or reach, so that rule would be revised for the classes (cycle length and total damage stay equal). Also meant to answer the Open TODO "make gear choices matter".

**2. Reactive hero.** The hero answers the enemy's telegraph automatically:
- Heavy wind-up (Orc Warrior chop, Ogre slam): sidestep or block, then counter.
- Fast double cuts (Assassin, Moon Duelist): block both, then punish.
- Ranged (Archer, Shaman, Frost Seer): close the gap (already walks toward a shooter), deflect a projectile when the class allows.
- Guarding enemies (Skeleton Guard, Sun Knight): open with a heavy hit that breaks the guard.
- Boss phase change: a short stagger beat and a different opening.

Reactions are animation and timing only; they do not change damage taken. Cost is per-enemy animation, so build a few shared reactions (sidestep, block, guard break) before any per-enemy ones.

**3. Packs.** From a placeholder 300 m, some encounters spawn 2 or 3 enemies together, such as two melee in front and an archer or caster behind. Rules to settle: target order (nearest, or ranged first), whether the hero dashes past the front line, and how HP bars read with several enemies. Bosses stay single. Elites can lead a pack.

**4. Condition-based special moves.** The owner chose conditions over random chance (see Decided). Placeholder conditions, not built:
- Heal: HP below a threshold. Area hit: 2 or more enemies near. Barrage: a ranged enemy present. Invulnerability: a heavy wind-up about to land. Buff: start of a fight.
- Luck scales how reliably a move fires once its condition is met. The shared 3 s cooldown stays. The player never aims. An optional single "fire now" tap is not planned.
- How a cast shows, all on the canvas: a short icon and move-name pop above the hero tinted by move type so the player sees why it fired; a distinct effect per type (shockwave ring, projectile volley, green motes, shield shimmer, lingering buff aura, brief desaturate for slow-mo); small moves are a quick flourish with no pause, big ones (Tempest, Storm) get a 0.3 s pose, hit-stop, zoom and flash. The Stats tab lists each move's trigger in plain words. No persistent HUD for moves; a thin glow on the hero while a move is armed is under discussion.

Build order if confirmed: weapon classes, then packs, then reactions.

### Combat effects plan (proposed)
- Defeats release one to four staggered rings of shards. Bosses add two larger waves to the sequence. At most three sequences play simultaneously. Reduced effects skips them.
- Distance or hero level, whichever is ahead, grows the spark fan and adds up to five colored lightning forks and orbiting crescents. The fifth arrives at 4.17 km or level 51. These effects deal no damage.
- Full effects fan gold and ember sparks along the strike angle. Reduced effects keeps the original contact ring.

1. **Capture a baseline reel.** Use the Moves tab in Sandbox to record each move before changing its effects.
2. **Give hits different weights.** Trace the weapon tip during the swing and taper the trail after contact. Use small directional sparks for ordinary hits. On combo finishers and crits, use the existing hit-stop for a bold ink burst behind the target, a bright silhouette for 35 ms of real time, then a widening dust ring. Keep damage text above the effects.
3. **Prototype three distinct specials.** Whirlwind wraps a ribbon behind and then in front of the hero. Phantom Barrage alternates diagonal afterimages on each actual hit, saving the burst for the last. Meteor Strike drops a burning streak into a cracked ground ring at contact. Sync cues to existing damage events without delaying hits.
4. **Reserve the biggest frame for Storm.** Darken the sky, cut the fighters into silhouettes against a branching bolt, then let color return through drifting embers. Replace the existing full-screen flash for this move. Merge simultaneous impacts into one accent and provide reduced flash and shake.
5. **Review before expanding.** Compare the same Practice clips at normal speed and frame by frame at 390×844. Check that each move reads without its label, boss bars stay visible, repeated hits never strobe, and damage and timing match baseline. Then extend the approved style to remaining specials.

- Gear stat numbers (placeholder): rarity by unlock distance (up to 200 m Common, 1 stat; up to 600 m Rare, 2 stats; beyond that Epic, 2 stats; boss rares Legendary, 3 stats), multipliers 1 / 1.6 / 2.3 / 3.2. Base values per slot: weapon dmg% 6, crit 3, crit dmg 15, finisher 8, leech 2; armour HP% 8, guard 4, regen 0.2; helmet crit 2, guard 3, XP 6, special cooldown 4; shield guard 5, HP% 6, regen 0.2. Which stats a piece has is fixed per piece (a hash of its id). Default kits count too, as Common. Bot check: balanced, tap every 0.5 s, 200 s gave 995 m and 0 deaths, close to before.

### Boss spectacle and drops plan (2026-12-20, proposed, plan only, nothing built)

Why: owner asked for Terraria-style boss battles and a cooler, more immersive look. Picked through a yes/no Q&A on a longer list of ideas. Build one system at a time, checked at 390x844, in this order (order not confirmed).

**Wanted**
1. **Boss presentation:** intro name card ("Boss has awoken!") with camera pull-back, letterbox and roar; large named HP bar with a phase notch and a trailing damage ghost; arena dressing (boss-coloured sky tint, drifting embers, dust or fog, reusing the eclipse); boss text pops (PHASE 2!, ENRAGED!, STAGGERED!, PERFECT DODGE!, combo counter) that stack up the screen like the existing floating text.
2. **Fight changes:** visible phase-2 look (tint, glow, aura, possibly part swaps through `rig/detail.js`); low-HP enrage with a heartbeat vignette; minions summoned by bosses; breakable parts and exposed weak points.
3. **Ground drops:** items visibly fall to the ground when enemies die and the hero picks them up automatically by walking through them (Borderlands style). Replaces the loot bag idea. Boss drops could burst out with a rarity-coloured beam.
4. **Spectacle and audio:** finisher kill-cam (longer slow-mo, shatter, loot burst), weapon trails and ambient particles, audio upgrade (boss music swap, roars, telegraph stingers, low-HP heartbeat).
5. **Progression:** boss bestiary; Blood Moon style events.

**Not wanted:** arena hazards, loot bag reveal, summon items.

**Follow-up answers (2026-12-20, proposed):** ground drops pop up, land, then magnet to the hero when near, so none are missed; each shows the real gear art with a rarity glow and light column; the boss intro runs about 1.5 s every time; the phase-2 look is a generic tint, glow and ember aura on all 27 bosses (part swaps and per-boss transformations deferred).

**Build progress** (updated as each slice merges):
- [x] 1a. Boss intro card (2026-12-20): letterbox bars, "A BOSS HAS AWOKEN" name card that slams in, slam sound and shake for 1.5 s. Overlay only, fight timing unchanged; reduced effects drops the shake. `bossIntro`, `drawBossIntro` in `effects.js`.
- [x] 1b. Big boss HP bar (2026-12-20): wide named bar under the HUD, ten segments, a notch at 50% (turns orange with a PHASE 2 tag below it), pale ghost trailing real damage. The small bar over the boss stays for the attack wind-up. `drawBossBar` in `effects.js`.
- [x] 1c. Boss text pops (2026-12-20): STAGGER and ENRAGED already existed; added PHASE 2! over any boss at 50% (shake and slam), PERFECT DODGE (gold, with a chime) when a dodge avoids a heavy, and a combo counter ("x3 HIT" from the third landed hit, blue, gold from x6, orange from x10; resets after 2.5 s or when the hero is hurt). All stack up the screen like damage numbers.
- [x] 1d. Arena dressing (2026-12-20): while a boss lives the screen takes an edge vignette in the boss's own hue and embers drift up (eases in and out; reduced effects keeps the tint only). `drawArena` in `effects.js`. Step 1 is complete.
- [x] 2. Phase-2 look and low-HP enrage (2026-12-20): every boss at 50% gets a red tint, a pulsing ember-orange glow and rising embers (reduced effects drops the embers). At 20% HP a boss makes a "FINAL STAND!" pop, attacks 15% faster (not in Practice) and the arena vignette turns red and pulses like a heartbeat.
- [x] 3. Ground drops (2026-12-20): a dropped piece pops out of the foe with an arc, lands with a rarity-coloured glow and light column (the item art is drawn on its own, no circle or frame; owner request 2026-12-20) (rarer = taller), then magnets to the hero after about 0.9 s and is awarded on pickup with a floating name pop. Drop rules, pity and saves are unchanged; the award is delayed about a second. A piece on the ground is excluded from the pool (no duplicates). Pending pieces are awarded at once on death or page close, so nothing is lost. `lootSpawn`, `lootUpdate`, `drawLoot` in `gear.js`; `tests/bot.mjs` gear scenario calls `lootFlush()` after `dropGear`.
- [x] 4a. Boss kill-cam (2026-12-20): slow-mo now 1.2 s at 0.22x (was 0.6 s at 0.3x), deeper zoom, a white flash that fades into the scene, 100 shards in the boss's hue and gold, and a VICTORY! pop. Reduced effects keeps a short slow-mo and the text only. `killCam`, `drawKillFlash` in `effects.js`.
- [x] 4b. Ambient particles (2026-12-20): each of the 12 biomes drifts its own motes (fireflies, petals, embers, dust, sea spray, snow, wisps, bubbles, grotto motes, falling stars, ash, sun motes); stateless, drawn behind the fight, off in reduced effects. `AMBIENT`, `drawAmbient` in `effects.js`. The weapon trail already existed (`drawWeaponTrail`); dodge afterimages are not built.
- [x] 4c. Audio upgrade (2026-12-20, synthesised, not heard by the builder, so tune by ear): boss roar on the intro (replaces the slam and the "BOSS!" pop), a rising warning stinger when a heavy attack winds up, a low boss pulse with a slow bass walk while a boss lives (faster with a hiss in phase 2), and a lub-dub heartbeat when the hero is below 25% HP or a boss is in its final stand. All respect the mute button. `musicTick`, new `sfx` cases in `audio.js`. Step 4 is complete.
- [x] 4d. Dynamic music (its 12 palettes and sound are to be replaced by the [dungeon music plan](#dungeon-music-plan), 2026-12-22; still live) (2026-12-21, owner request, synthesised in `src/game/music.js`, not heard by the builder, so tune by ear). Spec: `docs/superpowers/specs/2026-12-21-dynamic-music-design.md`.
  - **Decided:** audio only; synthesised with Web Audio, no files; layered music that follows the fight (explore, fight, boss, phase 2, final stand, kill); a palette (key, mode, tempo, timbre) for each of the 12 biomes; a theme for each boss derived from its id; separate MUSIC and SFX mutes in the ⋯ menu (own keys `onward_mute_music` and `onward_mute_sfx`; the old `onward_mute` counts for both until set).
  - **Proposed (placeholder, tune by ear):** every tempo, mode and root note; layer levels (`MUSIC_VOL` 1.6, boss peak about 0.35 in an offline render); state changes wait for the next bar line; a rising three-note stinger after a boss falls. The old boss bass pulse is replaced by the boss layers; the low-HP heartbeat stays a sound effect.
  - **Open:** a music volume slider; hand-tuned themes for the eight World Colossals; whether Practice should have music.
- [x] 5a. Boss minions (2026-12-20): from 1,500 m a boss calls three swarm foes once, as it enters phase 2 (reuses the elite Summoner's `summon`; not in Practice). Bot boss scenarios unchanged.
- [x] 6a. Bestiary (2026-12-20): a BESTIARY entry in the three-dot menu (owner, 2026-12-20: not a main-screen tab; the tab row stays Stats and Gear and a tab click returns from it) that opens a page with one card per boss in unlock order. Defeating a boss in the campaign saves a kill count in `S.beast` (old saves get an empty one; Practice never writes it) and shows a "BESTIARY: name" toast on the first kill. Unseen bosses are black silhouettes labelled with the distance they appear at; header shows "BOSSES DEFEATED n / 27". `renderBeast`, `beastLog` in `gear.js`.
- [x] Dodge refund (owner, 2026-12-20): a successful dodge returns 20 stamina (one swing), never past full; `dodgeRefund` in `enemy-combat.js`.
- [x] 6b. Blood Moon (2026-12-20, owner: trigger on a combo of distance and a timer; numbers are placeholders): from 1,000 m a game-seconds timer runs (first moon 90 s after crossing, then 150 to 210 s after each one sets); it waits while a boss is alive. A moon lasts 60 s: red wash and crimson moon, foes +30% HP, +20% damage, +50% XP, gear drop chance doubled. Not in Practice, not saved. `moonUpdate` in `campaign.js`, `drawMoon` in `effects.js`, `MOON_*` in `enemies.js`.
- [x] Counter strike (owner, 2026-12-20): after a successful dodge the next landed basic hit deals x1.5 damage (COUNTER! pop; "COUNTER READY" shows on the dodge; unused it fades after 6 s). Specials are not boosted. `COUNTER_*` in `combat.js`.
- [x] 5b. Boss armour plate (2026-12-20, owner delegated the design; numbers are placeholders): from 1,000 m (and in Practice) every boss wears a plate worth 25% of its max HP. While it holds, hits do half damage to the boss but wear the plate down in full; breaking it shows PLATE BROKEN!, a steel shard burst, hit-stop and shake, and interrupts a cast or delays the next attack. A steel strip along the lower edge of the big boss bar shows it. One generic rule for all 27 bosses, so no per-boss art; per-boss parts (a shell, a hand) stay a possible later pass. `plateHit` in `combat.js`, `PLATE_*` in `enemies.js`. This completes the boss spectacle plan.

**Proposed build order:** (1) presentation, (2) phase-2 look and enrage, (3) ground drops, (4) kill-cam, trails, particles, audio, (5) minions, parts and weak points, (6) bestiary and Blood Moon. Keep a reduced-effects path for every effect.

### Endgame delivery plan

#### Current handoff (start here)

**New direction (owner, 2026-12-22): fixed enemy stats and regions.** Read the [decisions](#regions-and-fixed-enemy-stats), [plan](#region-rework-plan) and [REG queue](#region-rework-queue). Nothing is built. Do not start REG-00 or continue GAME-07a until the owner answers the [first two region questions](#open), because GAME-07a, 07b, 08 and 09 tune the scaling being removed.

**Art is paused (owner, 2026-12-22).** Work gameplay (GAME and REG) and music (MUS) tickets only. The [MUS queue](#dungeon-music-queue) waits on nothing, so it can start now. ART-12 then ART-15 are next when art resumes; read the [pilot comparison](../rig/AGENTS.md#pilot-comparison-art-06) and use `rig/tools/vec.py`.

**Updated 2026-12-22.** A fresh agent needs only this repo. Check `git log origin/main` and the ticket rows before starting. A ticket is done only when its row says Complete on main.

**Progress · 23 of 114 active tickets (20%).** The drop from 23 of 79 (29%) is only the 35 new tickets (30 REG, 5 MUS), 0 done. If the owner retires GAME-07a, 07b, 08 and 09, it becomes 23 of 110 (21%). Region rework 0 of 30. Music 0 of 5. Art 9 of 61 (ART-00, 00b, 00c, 01, 02, 03, 04, 05, 06). The [legacy art queue](#legacy-art-queue) holds 27 tickets for older bosses. Gameplay 14 of 18 (GAME-00, 01a, 01b, 02, 03a, 03b, 04a, 04b, 04c, 04d, 05a, 05b, 06a, 06b). Deferred new-creature tickets (G5, W6–W9, R6–R11 and their releases) are not counted.

**In progress, not merged.** Workflow: [handoff and backups](../CLAUDE.md#8-handoff-and-backups-owner-2026-12-21).

| Work | Backup branch | State at last update |
|---|---|---|
| GAME-07a | None on GitHub (checked 2026-12-22) | On hold, proposed superseded by REG |

**Known issues.** From GAME-06a: attack-interval bonuses do nothing (0.28 s swing floor) and defence does nothing against the four horror bosses. The 500 m setback equals the boss spacing, so below 14.5 km most deaths should replay a boss (read in code, not played). Merged `backup/game-*` branches remain because the proxy refuses branch deletes. Attack-only runs die sooner on some seeds since GAME-01b, and some limb rigs fall short of the hero (Thunder Revenant about 36 px; art rebuilds should close the gap). For GAME-07a. The design gate reads close-up layers and phase swaps, so chapter redraws can now pass the enlargement check. It cannot tell a redrawn close layer from an upscaled copy of the ordinary part (an upscaled test fixture passes). The agent inspecting the crop must reject copies. `backup/art-00c` is stale. Backups use normal pushes (auto mode blocks force pushes); check `backup/<ticket>-2` for newer work. `backup/art-02` is stale (ART-02 is merged). The staged Colossus uses the live rig for strikes. Unmigrated effect strikes still draw ordinary images. `rig/boss-poses.png` does not match what its tool generates (found in ART-01, not fixed). Profile Frost Wyrm phase 1 and Colossus phase 4 on a phone. They took 7.5 and 9.9 ms more CPU time per frame respectively than R5 in cloud Chromium.

**Owner art wishes.** Much more enemy art detail, and proper combat animations for the large creatures. The close-up creatures are currently frozen poses with moving cut-outs.

**Priority order (proposed).** Art detail is the owner's stated priority.

0. Dungeon music, MUS-01 to 05, at any time alongside the rest. Region rework, first playable step: REG-00, 01, 02, 03, 04, 08, 09. Then REG-19, 21 and 17, then regions 3–9 once art resumes.
1. Done: GAME-01b and the close-layer design gate.
2. Done: three art pilots and ART-06 comparison.
3. The 24 creature rebuilds, starting with Thorn Elder (ART-12) and Reef Widow (ART-15), then the large creatures.
4. Giant swords: done (not counted as a ticket). Owner decided to keep their long reach.
5. Gameplay: GAME-04a–04c (graves), 03a (Flurry), 02, 05a–05b, 06a–06b, 03b, 04d. Remaining: 07a–07b, 08 (on hold, see above).
6. ART-31, then GAME-09 (on hold with GAME-07a).
7. Unlimited endgame (decided, no ticket yet).
8. [Legacy art queue](#legacy-art-queue), ART-40, ART-49 to 71 and ART-72 to 74. Last of the active work, above all deferred items.

**Working rules (owner).**

- One ticket per PR. Merge as you go, after its checks pass.
- After each merge, update this section and give the owner the percentage.
- Use Opus for timing, saves, balance and art. Use Sonnet for small, well-specified changes.
- GAME-07a must account for GAME-01a: a perfect dodger now gets much further.

**Proposed execution details.** Completion is recorded per ticket. Content names, ordering, values and engineering choices are working targets. The [approved direction](#endgame-expansion--approved-direction) takes precedence. Keep this backlog in this document.

#### Agent handoff after R5

**Baseline** · Main at `2e3ff20`, PR #200. Five of eight World blocks are live. The twentieth victory is the Abyssal One at 24 km on an uninterrupted run. The game falls back to legacy bosses at 24.5 km. Keep the next chapter slot unearned until R6. The original rollout shipped E01–E11, R0–R5, A1–A5, K1–K5, G1–G4, L1–L10, W1–W5, S1–S8 and S10. That includes 30 armour sets, 15 weapons, nine specials and 27 new opponents. Preserve all 27 opponents. Only the selected 13 receive redesigns.

**Remaining original scope** · 20 tickets. These are separate from the playtest and art work. Preserve their IDs and dependencies.

| Release | Prerequisites still to build | First uninterrupted finish |
|---|---|---|
| R6 | A6, K6, W6 Celestial Watcher (reuse Hollow Gaze), S9 | 26 km |
| R7 | A7, K7, G5 Ash Wyvern only, W7 First Dragon, S11 | 28 km |
| R8 | A8, K8, W8 Devourer of Worlds, S12 | 30 km |
| R9 | W9 First Being and story resolution | 30.5 km |
| R10, R11 | Automatic endless cycles, then release audit | After finale |

**Decided** · Preserve manual Attack, Dodge and tapped specials. No jump, aiming, flight input or boss selector. Flight remains optional. Armour sets stay independent. Keep the stage steady and withhold the full World silhouette until defeat. Rework only the [selected opponents](#approved-creature-budget). Apply the same standard to future encounters on first delivery. Keep the [original playtest notes](playtest-notes-2026-12-21.md) intact. Their Decided section supersedes conflicting older design targets. Older descriptions of the current implementation remain useful baselines.

#### Approved creature budget

**Decided · more art detail (owner, 2026-12-21, important).** Existing enemies need visibly more detail in their art. Every creature art ticket must show that gain at phone size against its current art.

**Decided · art standard (owner, 2026-12-21).** The owner approved the look of the ART-03, 04 and 05 pilots. All enemy art from now on keeps that standard. The rule is in [rig/AGENTS.md](../rig/AGENTS.md#art-detail-standard-owner-mandatory).

**Decided · new enemies paused (owner, 2026-12-21).** Work on fixing existing creatures first. G5, W6, W7, W8, W9 and the releases that need them (R6–R11) are deferred, not cancelled. The ART queue continues.

**Decided · all redraws are back (owner, 2026-12-21).** All 14 deferred redraws are active again, so all 27 shipped expansion creatures get rebuilt: 34 ART tickets in total. This replaces the 17-build budget below for existing creatures. New creatures stay paused.

**Decided · giant swords (owner, 2026-12-21).** Add a few ridiculously large swords for the hero.

**Decided · 17 character builds instead of 34.** Prioritise distinctive, intricate designs. This selection supersedes the earlier full-roster redraw. Keep all shipped creatures playable. Preserve every gameplay ticket, all eight World encounters, the finale, the equipment and move schedules, and the [large enemy design standard](../rig/OUTLINE.md#large-enemy-design-standard).

| Category | Existing designs to rebuild | New designs | Builds |
|---|---|---|---:|
| Greater enemies | Cinder Drake, Reed Hydra, Root Ox, Thorn Elder, Reef Widow | Ash Wyvern | 6 |
| Lesser Colossals | Iron Behemoth, Frost Wyrm, Abyssal Spider, Solar Sphinx | None | 4 |
| World Colossals | The Colossus, World Serpent, Eternal King, Abyssal One | The First Dragon, The Devourer of Worlds | 6 |
| Finale | None | The First Being | 1 |

The Celestial Watcher remains a distinct encounter using Hollow Gaze's existing artwork. Count it once for progression and zero times for new character art. Defer the Eclipse Monk and Star Hound entirely. Do not replace deferred designs with recolours or silently add them back through biome work.

**Ticket accounting** · 20 active-scope ART tickets, 18 GAME tickets and 20 original expansion tickets. Three were merged at this revision (ART-00, ART-00b, GAME-00), leaving 55. The 14 deferred redraws each remove a PR. G5 still delivers Ash Wyvern and W6 still delivers an encounter, so those two tickets shrink in scope. The 50% reduction applies to character builds only.

#### Two-agent ticket board

**Planning status** · Track completion in each ticket row. Each row with a ticket ID is one independently mergeable PR after its listed dependencies. The P and V headings below are design briefs, not extra PRs. Use the board IDs in branch names, test reports and the change log. The 20 remaining original expansion tickets above stay separate. No new chapter content is required to complete either workstream.

**Agent A · Creature design** resumes at ART-00c. Own the appearance and animation of all 27 shipped expansion creatures, rig source, Studio, visual effects and presentation. Read [the mandatory large enemy standard](../rig/OUTLINE.md#large-enemy-design-standard). The authoring agent checks generated stills without effects, repairs failures and repeats the checks independently. No owner review or approval step. Do the concept, final rig and verification in that creature's PR. Do not alter hit timing, difficulty, rewards, controls, save fields or unlocks.

**Agent B · Gameplay** resumes at GAME-01a. Own combat simulation, progression, inventory, saves, stats UI, encounters and balance. Read [the playtest response](#playtest-response) and [the owner's notes](playtest-notes-2026-12-21.md). Use existing enemies and rigs, including for area experiments. Record any missing art as follow-up work for A. Gameplay must work with the original R5 assets throughout.

**Shared boundary** · Work in separate branches or worktrees based on merged main. B owns attack timing and collision logic in `enemy-combat.js`. A owns its drawing functions and the visual layers in `effects.js`. B publishes the game-time beat, windup, contact interval and damage result. A consumes those values and supplies deterministic rig geometry in the same coordinate system as the existing sockets. Until both changes land, retain the existing timing interface and contact fallback for unmigrated rigs. Keep a single authoritative damage event per beat. No renderer-side hit decisions or new gameplay dependency on Studio. GAME-01b owns the integration test for that contract and can use an existing fixture. ART-03 is its first consumer on a rebuilt boss.

**Timing contract (GAME-01b)** · All times are game-time seconds. Drawing reads these and decides nothing.

- `attackBeat(e)` gives the beat in progress or null: `beat` index, `start`, `at` (blow due), `from` and `until` (contact interval) and `windup` from 0 to 1. `start`, `at`, `from` and `until` are on `e.atk`, the time since the windup began.
- `strikePoint(e,atk)` gives the lane position of the weapon tip or leading limb at that moment. `actorShift` holds the drawn body movement and is shared with `drawEnemy`, so change it there, never in one place only. `heroTip(a)` and `heroSwing(a)` do the same for the hero.
- `e.result` is the single outcome of the latest beat: `beat`, `time` on `G.t`, `outcome` and the contact point `x`, `y` when sampled. Outcomes are `hit`, `dodge`, `blocked` (no HP lost), `miss`, or `launched` until that beat's projectile lands. It clears when the next attack begins.
- Ordinary melee waits up to 0.2 s for contact, then misses. Casts, including every chapter phase, signature moves, shots, ground slams, explosions and greater foes still resolve exactly on the beat with their existing reach. ART-03 can draw from `attackBeat` without changing that.
- Limb rigs whose contact pose falls short of their own stance get the shortfall credited (`limbCredit`). Thunder Revenant is the largest at about 36 px. A rebuild that reaches its stance needs no credit.

**Merge discipline** · Each PR must run without the other agent's unmerged branch. Scope edits to owned functions, one board row and one change-log entry. For a shared file, merge the first ready PR, rebase the other and rerun the affected checks. The author whose change requires assembly regenerates outputs last from rebased sources, including Studio if extracted combat code changed. Never resolve generated files by choosing one side. If a prerequisite is missing, pick another ready row. Keep each save change backward readable and each visual migration independently reversible. Apply the [common PR checks](#how-to-take-one-piece) to every ticket.

##### Agent A queue

| ID | Requires | Mergeable outcome and proof |
|---|---|---|
| ART-00 | R5 | **Complete.** See [measurements and 27 observations](#art-00-baseline-at-r5). Establish the 27-creature baseline and reference comparisons in the existing design notes. Capture current phone crops, poses and reveals in the PR. Identify each creature's strongest shape, weak detail and proposed reconstruction. No runtime change. |
| ART-00b | ART-00 | **Complete.** See [draft inspection](../rig/README.md#inspect-large-creature-drafts). Add deterministic still generation and structural preflight to the existing rig tools. Render actual phase crops, silhouette, greyscale, donor comparison and reveal from source. Check empty crops, missing landmarks, upscaling, duplicate silhouettes and absent evidence. Emit region-specific diagnostics. Test a recolour, extra inert bones, magnified flat art and a valid detailed fixture. Run in report mode on unchanged legacy assets. |
| ART-00c | ART-00b | **Complete.** See [the gate](../rig/README.md#pass-the-design-gate) and [calibration](#art-00c-gate-calibration). Enforce the [six visual tests](../rig/OUTLINE.md#required-pass-conditions) for new and changed large rigs during generation. The generating agent inspects actual images and redraws failures without user input. Bind per-view results to source and render hashes. Block release validation on missing, stale or failed checks. Allow draft rendering for retries. Prove a changed crop invalidates an earlier pass and that adding noise or splitting layers cannot rescue a rejected design. Deterministic checks catch mechanical defects. Semantic design judgments require agent image inspection. |
| ART-01 | ART-00 | **Complete.** See [parented joints](../rig/AGENTS.md#parented-creature-joints). Add optional parented creature joints and deterministic pose sampling in the shared rig and Studio. Reject cycles and disconnected pivots. Compare unchanged legacy poses and measured strike points with a nested-joint fixture. |
| ART-02 | ART-01 | **Complete.** See [close-up layers](../rig/AGENTS.md#close-up-layers-and-phase-swaps). Support authored close-up layers, phase swaps and bounded loading. Show one fixture at reveal and maximum crop, including missing-layer fallback, unloading and stable memory across retries. No live replacement yet. |
| ART-03 | ART-00c, ART-02, GAME-01b | **Complete.** Rebuild The Colossus per V1. Show a monumental ruined guardian with a load-bearing bronze frame, carved processional reliefs, broken stairs on the greaves and ribs built around a suspended reliquary. Follow one recurring seal from ankle to exposed heart. Verify all four phases and reveal. |
| ART-04 | ART-00c, ART-02 | **Complete.** See [keyed poses](../rig/AGENTS.md#keyed-poses). Rebuild Reed Hydra per V2a. Differentiate the heads through a split reed crown and a low, shovel-like jaw. Show how woven root fibres meet throat membranes and a hollow reed bed. Verify alternating contacts. |
| ART-05 | ART-00c, ART-02, GAME-01b | **Complete.** Rebuild Frost Wyrm per V2b. Give it a glacial shelf brow, translucent ice wedges over dark whale-like ribs, and trapped air pockets around a split ivory jaw. Preserve both targets and prove stagger clears frost. |
| ART-06 | ART-03, ART-04, ART-05 | **Complete.** See [pilot comparison](../rig/AGENTS.md#pilot-comparison-art-06). Compare three stills, clips and performance deltas against ART-00. Document the accepted examples in the rig guide. Correct any failing pilot in its own follow-up before propagating the pattern. |

After ART-06 each of the 24 rows in the [creature table](#full-enemy-and-boss-art-rework) is a separate PR with ART-06 as its only prerequisite. Start with Thorn Elder and Reef Widow. Keep the other ticket numbers stable.

| ID | Requires | Mergeable outcome and proof |
|---|---|---|
| ART-31 | ART-06, ART-09, ART-11, ART-12, ART-15, ART-18, ART-21, ART-25, ART-27, ART-29, ART-30, ART-07, ART-08, ART-10, ART-13, ART-14, ART-16, ART-17, ART-19, ART-20, ART-22, ART-23, ART-24, ART-26, ART-28 | Audit the 27 redesigned rigs, run the visual and contact matrix and log performance risks. Smoke-test the legacy opponents for regressions. Retain shared render paths they use. Future expansion content never blocks ART-31 or GAME-09. |

###### Intricacy checks in the generation pipeline

**Enforced for new and changed large rigs.** Use [Dusk Wyrm](../rig/characters/dusk_wyrm/assembled.png) and [Wraith Knight](../rig/characters/wraith_knight/assembled.png) as the quality floor for organic and armoured designs respectively. In the dragon, examine the cranial plates, recessed eye, teeth, wing struts, rib gaps and articulated claws. In the knight, examine the visor vents, fitted overlapping plates, linked chains, blade inlays and segmented boots. Their richness is distributed across the body. Match that degree of purposeful construction in an original design. Never require the same anatomy, colours or ornament.

- **ART-00** freezes reference stills and measured ranges. Compare [R5 Frost Wyrm](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/frost_wyrm/assembled.png) and [R5 Eternal King](../rig/characters/eternal_king/assembled.png) as known under-detailed controls. Pin all four to baseline commit `2e3ff20` so redesigning them cannot silently move the benchmark. Include organic, armoured and unusual silhouettes in calibration. Keep reference versions explicit and reproducible offline.
- **ART-00b** adds a shared preflight to the existing creature rig pipeline. `rig/tools/author.py` only maps humanoid donors. Creature source cutouts enter through `render()` and `build()` in `rig/tools/assemble.py`. Expose draft diagnostics there and reuse the same checks from `rig/tools/validate.py`. Score neutral composites at equal occupied height, at phone scale and in each actual phase crop. Mask background and outer outline. Measure internal boundaries that survive downsampling, distinct nested shapes and how widely detail is distributed across occupied regions. Compare greyscale and silhouette similarity against earlier rigs to catch recolours. Test noisy textures, outline inflation, tiny decorations and identical art divided into more parts. Never award points for bone count, animation, particles or file size.
- **ART-00c** calibrates per-measure limits from the reference renders and records measured values, thresholds and false positives. No arbitrary minimum part count or single density score. Both references must pass. Both sparse controls must fail for insufficient interior construction even when animated or subdivided. A recolour must fail originality. Require the weakest gameplay crop to pass independently. A dense patch on a crown cannot compensate for a blank torso. Keep warnings for unchanged legacy sources until each migrates. New or changed large art cannot bypass the gate by changing pool labels.
- **Failure path** · Stage outputs before writing the manifest, assembled images or Studio. Exit nonzero on failed checks, identify the region and comparison image, preserve the last passing build and let the generating agent redraw the source and rerun. The present assembler combines supplied artwork and cannot invent a better illustration. The agent also assesses the six semantic criteria against the images because pixel statistics alone cannot certify intentional design. No owner approval, automatic threshold relaxation or manual pass flag. Test stale evidence, partial failures, a corrected redraw and identical results on rerun.


###### ART-00 baseline at R5

Measured from the [R5 source tree](https://github.com/orebenson/onward/tree/2e3ff20/rig/characters). Freeze the four assembled images below by commit and SHA-256 prefix. Use the same files from that checkout offline. The two sparse controls must stay pinned as their live replacements change.

| R5 still | SHA-256 prefix | Interior contrast at 192 px / 96 px | Observation |
|---|---|---|---|
| [Dusk Wyrm](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/dusk_wyrm/assembled.png) | 494cc8467971 | 66.8% / 89.6% | Readable struts, individually fitted teeth and gaps between ribs even at small scale. |
| [Wraith Knight](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/wraith_knight/assembled.png) | 6f67c499e416 | 57.2% / 79.7% | Bevels, chain crossings and segmented greaves distribute detail beyond the visor. |
| [Frost Wyrm](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/frost_wyrm/assembled.png) | b40500aa82c3 | 26.4% / 43.7% | Long flat stretches of neck between the head and coil. |
| [Eternal King](https://github.com/orebenson/onward/blob/2e3ff20/rig/characters/eternal_king/assembled.png) | 48aba5ffb6dc | 17.9% / 29.5% | Unbroken panels occupy most of the throne and robe. |

For the contrast probe, crop the RGBA composite to its alpha bounds. Resize to the given height with Lanczos, rounding proportional width. Keep pixels with alpha above 246 throughout a centred 7×7 window. Report the percentage whose 3×3 greyscale range is at least 56 on a 0–255 scale. This measures surviving boundaries. Noise or a thick internal outline can also score highly, so never accept a rig on contrast alone.

[**Portrait baseline**](../rig/reviews/art-00.jpg) · Rows run left to right in alphabetical rig ID order, with each reveal after its phase crops. Chromium at 390×844, 12 greater preparations, 36 chapter phase preparations and 15 full reveals. Use a stationary starter at 15 km with an empty lane in an isolated fixture, force one actor, use hero reach minus two for greater spacing, and start each chapter phase at its declared HP threshold. Capture 62% of the first windup and 36 updates of 1/30 s after defeat. Keep combat zoom and HUD. This checks framing only. Use these observations with the matching [reconstruction briefs](#full-enemy-and-boss-art-rework).

| Rig | Preserve | Rebuild first |
|---|---|---|
| Quarry Guard | Bent pick profile | Grip merges into pick. Separate collar, strap and hand. |
| Bell Knight | Flared helm | Blank bell wall. Hollow the skirt and expose clapper. |
| Cinder Drake | Serrated wing | Solid sail. Separate membrane panels and ribs. |
| Reed Hydra | Paired jaws | Neck overlap hides the far throat. Separate both roots. |
| Coil Archer | Wide bow arc | String bypasses hand. Connect nock and fingers. |
| Root Ox | Horn sweep | Plain brow. Interlock root bands through the horn base. |
| Thorn Elder | Raised bud | Guard chassis dominates. Replace boots with spreading buttress roots. |
| Crown Sentinel | Visor slit | Bell outline dominates. Build an asymmetric layered crest. |
| Bronze Herald | Round shield | Bell armour repeats. Expose the bracing arm behind a curved shield. |
| Reef Widow | Hook tip | Archer torso dominates. Replace coils with a jointed reef carapace. |
| Lantern Eel | Blue spines | Hydra-like paired heads. Build one flowing spine and suspended lure. |
| Astral Ram | Yellow horn arc | Ox chest repeats. Separate fleece from the curling horn base. |
| Iron Behemoth | Burning joint hub | Knee fills with rings. Expose piston and hoses behind the hub. |
| Stone Giant | Boulder grip | Wrist crop reads as a gem. Carve knuckle recesses around it. |
| Frost Wyrm | Curved ice spine | Tail crop becomes a stripe and jaw a dot. Give both interlocking scutes. |
| Infernal Titan | Crown flame | Fist crop is a hot seam. Wrap it over articulated knuckles. |
| Abyssal Spider | Tall leg arch | Needle and fang share white wedges. Distinguish sockets and barbs. |
| Mountain Troll | Long reach | Elbow and club are rectangles. Add tendons and separate lashings. |
| Thunder Golem | Coil crown | Chest becomes concentric circles. Build insulating rings around a recessed capacitor. |
| Drowned Idol | Seated statue | Anchor and chain are thick curves. Expose link joins and rusted flukes. |
| Solar Sphinx | Gold fan | Paw and chin become bands. Add recessed claws and split jaw plates. |
| Hollow Moon | Broken crescent | Lens loses its position in a plain field. Nest shutters around the exposed pupil. |
| The Colossus | Crowned lean | Ankles and knuckles lose anatomy. Carry the heart seal through articulated armour. |
| World Serpent | Wide loops | Fang crop is flat gold. Build enamel ribs around a venom channel. |
| Living Mountain | Ridge silhouette | Fault crop becomes a stripe. Expose tilted strata and buried roots. |
| Eternal King | Seat and crown | Signet consumes the hand. Show fingers bearing the ring and an inset stone. |
| Abyssal One | Central eye | Disc suckers and pupil lose scale. Add pleated lids and recessed rims. |

###### ART-00c gate calibration

The line, coverage, weakest and contrast limits sit near the midpoint between the weaker reference and the stronger sparse control. Coherence and gradient reject noise, so they sit just outside the reference range. All must pass. There is no combined score. `Line` is the share of interior showing directional boundaries, `coverage` the share within three pixels of one, `weakest` the lowest coverage in a 3×3 cell, `coherence` the share of edges that keep a direction and `gradient` the share of fill that is not flat.

| View | Measure | Dusk Wyrm | Wraith Knight | Frost Wyrm | Eternal King | Limit |
|---|---|---:|---:|---:|---:|---:|
| Full, 192 px | Line | 52.1 | 41.3 | 24.6 | 16.7 | 33 |
| | Coverage | 96.6 | 93.7 | 71.8 | 51.7 | 83 |
| | Weakest | 89.8 | 84.8 | 52.3 | 29.1 | 68 |
| | Coherence | 78.3 | 75.4 | 88.0 | 81.8 | 65 |
| | Gradient | 63.3 | 59.5 | 15.1 | 17.4 | 65 at most |
| Phone, 96 px | [Contrast](#art-00-baseline-at-r5) | 89.6 | 79.7 | 43.7 | 29.5 | 62 |
| | Weakest | 81.7 | 88.0 | 64.1 | 30.5 | 73 |
| | Coherence | 57.9 | 53.6 | 77.0 | 68.6 | 46 |
| Phase crop | Line | 28.7 | 25.5 | 19.2 | 11.7 | 22 |
| | Coverage | 78.8 | 74.5 | 62.0 | 35.4 | 68 |
| | Coherence | 82.8 | 79.0 | 96.7 | 91.0 | 70 |

Crop figures for the references are the weakest 390×371 window at source resolution. For the controls, line and coverage are the strongest actual phase crop. Any enlargement above source resolution also fails.

**Detail gain** · A redraw must raise phone contrast by 5 points and put new boundaries, where the old art had no tonal change, across 3% of the interior. Hue shifts, channel swaps and stronger contrast on 54 rigs added at most 1.6%. Other finished designs measured against seven rigs due a redraw added at least 4.6%.

**False positives and limits of the measures** · Mire King, Sunbreaker and Veiled Seraph meet the full and phone limits as they stand, and so does The Colossus, though all 36 legacy phase crops fail. Weakest cell is not used on crops because one good Dusk Wyrm window scores 18.7. Nested shape counts were dropped because they did not separate references from controls at 96 px. In 840 noise trials on three sparse rigs, nothing up to 70% opacity passed. One of 210 at 85% opacity did. Neat repeated hatching and an old drawing that is both stretched and recoloured can fool the numbers. The agent must reject those by eye.

##### Agent B queue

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
| GAME-07a | GAME-01b, GAME-03b, GAME-04c, GAME-05b, GAME-06a | **Proposed superseded** by the [REG queue](#region-rework-queue), awaiting owner confirmation. P7 opening balance. Compare fresh, unequipped and upgraded runs against P0. Tune only the approach to 1 km and verify no forced loss. |
| GAME-07b | GAME-07a | **Proposed superseded** by the [REG queue](#region-rework-queue), awaiting owner confirmation. P7 boss trial. Measure the Dragon and Wraith Knight with deliberate dodges versus mashing. Isolate telegraph and damage changes, retain fair grounded clears and record any proposed values separately. |
| GAME-08 | GAME-02, GAME-04d, GAME-06b, GAME-07b | **Proposed superseded** by the [REG queue](#region-rework-queue), awaiting owner confirmation. Replay the full P0 matrix, old saves and R1–R5 progression. Document results, remaining open decisions and regressions. No dependency on the art queue finishing. |

**Final joint check** · **Proposed superseded** with GAME-07a, 07b and 08, awaiting owner confirmation. REG-22 would cover its balance part and the art check would need a new home. GAME-09 belongs to B after ART-31 and GAME-08. Repeat matched grounded and flying runs on merged main, compare hit frames and equipment outcomes against GAME-08, and check that decorative layers never affect damage. Record any regressions as separate fixes. Resume the original R6 sequence independently of the later R11 release audit.

##### Region rework queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** 30 tickets, one PR each, for the [region rework plan](#region-rework-plan). Every PR also passes the [common PR checks](#how-to-take-one-piece), updates any bot scenario it changes and loads an old save. Art tickets are blocked while art and new creatures are paused.

| ID | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|
| REG-00 | Owner answers on GAME-07a–09 and rolls | Opus | Balance table and harness. Add a `regions` scenario that logs hero level, damage, HP, kills per km, XP and time to kill every 500 m on today's game. Settle all nine rows, the opening types and XP. No tuning in play. Proof: report from 12 seeds, plus a table that passes the gentle test on paper. |
| REG-01 | REG-00 | Opus | Fixed stats and XP for the first 4 km. `makeEnemy` reads the region row times the type's multipliers. No level, ease, depth, tier or adaptive factor there. Add the shift for old content. Match Practice and the Rig Studio preview, which copies the old formula. Proof: the same type has equal stats at both ends of a region and with a weak or maxed hero. No cliff at 4 km. |
| REG-02 | REG-00 | Opus | Areas with their own length, at 1 km for regions 1–2. Replace the four copies of the area formula (enemies, music, effects, world) with one lookup. Stretch the darkness curve, now 63% dark by 2 km. Ember Woods fills 2–4 km until REG-07. Proof: `areas` and `darkness` pass, with screenshots every 250 m through one area and a note on repetition. |
| REG-03 | REG-01, REG-02 | Opus | Enemy pools, mixes and fodder for regions 1–2, with tougher types in later areas. Keep the opening trio and a large signature foe. Remove the 900 m vanguard, which returns with region 5 (REG-12b). Proof: a spawn log per area shows only the region's types and fodder. |
| REG-04 | REG-03 | Opus | Boss schedule and gates for regions 1–2, including boss size and the Bestiary distances. Proof: the gate test passes for both gates. Deaths, graves and reloads at each boss work. |
| REG-05 | Art resumed | Opus | Two new Bandit enemies to the [art standard](../rig/AGENTS.md#art-detail-standard-owner-mandatory). Proof: rig validation, phone screenshots and contact checks. |
| REG-06 | Art resumed | Opus | Two new Goblin Warcamp enemies. Same proof. |
| REG-07 | REG-02, art resumed | Opus | New Goblin Warcamp area with scenery and ambient particles, using its region's music. Proof: both boundaries checked in World Studio and the game. |
| REG-08 | REG-04 | Opus | Move everything keyed on distance or area name to regions: elites and affix count, heavies, boss plate, boss adds, swarms, area modifiers and Blood Moon. Update Bestiary and tooltips. Proof: a table of what is active per region, and each effect tested on both sides of its start. |
| REG-09 | REG-04, REG-08 | Opus | Playtest checkpoint. Bot matrix plus the owner's hands-on run through 4 km. Works without REG-05 to 07. Proof: results recorded here and the owner's go-ahead before region 3. |
| REG-10a to 16a | REG-09, art resumed | Opus | Seven tickets, one each for the art of regions 3–9: new enemies and areas from the plan tables. Same proof as REG-05 and REG-07. Split a row if it is too big for one PR and recount. |
| REG-10b to 16b | Matching a, previous b (REG-09 for 10b) | Opus | Seven tickets, one each to convert regions 3–9: stats, areas, pools, bosses, gate and effects. REG-10b also needs REG-19. REG-12b (10–13 km) onwards also needs REG-17. Proof: the gentle and gate tests, and no cliff into old content. |
| REG-17 | REG-09, owner answer on chapters | Opus | Apply the chosen chapter and region arrangement, covering 15 chapter bosses, greater enemies, foreshadowing, marks, chapter gear and the eight specials unlocked by chapter wins. Proof: `firstBlock` to `fifthBlock` updated and passing with a mid-chapter save. |
| REG-18 | REG-16b, REG-20 | Opus | Ranks: name, tint, one region-wide buff and stat step. Proof: walk 25–50 km and the start of a third rank. The tint reads at phone size. |
| REG-19 | REG-09 | Opus | Save compatibility. Old saves keep distance, level, gear, graves and pending bosses. Proof: fixtures at 0.4, 3, 6, 12, 16 (pending boss) and 24 km load, fight, die and reload. |
| REG-20 | REG-16b, REG-17 | Sonnet | Delete the old scaling: level roll, ease, depth curves, route tiers, adaptive scaling, the shift and the T2 tag. Proof: none of the names remain and all scenarios pass. |
| REG-21 | REG-09 | Opus | Gear pacing. All ordinary gear can drop by about 2.1 km and there are 27 bosses per 25 km instead of 50. Spread gates and drops over the regions. Proof: every region offers new gear before its gate on most seeds. |
| REG-22 | REG-18, REG-19, REG-20, REG-21 | Opus | Full audit from a fresh save through 25 km and into the first rank, with no injected XP or kills. Proof: deaths, tries per gate, level and time per region recorded here. |

**First playable step** · REG-00, 01, 02, 03, 04, 08, 09. No new art needed.

##### Dungeon music queue

**Proposed plan, tickets added at the owner's request (2026-12-22).** Five tickets, one PR each, for the [dungeon music plan](#dungeon-music-plan). They need no art or REG ticket and can start any time. The builder cannot hear audio, so every PR must pass these checks:

- `musicLogic`, `musicBars`, `musicPlay`, `musicFixes`, `musicRender` and `mute` pass, updated where the design changes.
- Offline renders have no silence (except the kill bar), no invalid samples and no clipping (peak under 0.8).
- Music mute silences everything at once, reverb included, and leaves sound effects alone. Unmuting plays no backlog.

| ID | Requires | Model | Mergeable outcome and proof |
|---|---|---|---|
| MUS-01 | None | Sonnet | Baseline. Extend `musicRender` to cover every palette and state, report peak and average loudness, and save audio clips outside the repo on request. Record today's CPU cost and voice count. No sound change. Proof: a results table here. |
| MUS-02 | MUS-01 | Opus | Instruments: drone, pad, organ, bell, lute, war drum and the shared reverb. Not used in play yet. Proof: each renders cleanly alone. One reverb per audio context, and voices are released. |
| MUS-03 | MUS-02 | Opus | Nine palettes, the area map and four-bar palette changes. Explore and fight states use the new sound. Proof: all 12 areas resolve to a palette, unknown names fall back safely, and a fast walk through all 12 never lurches mid-phrase. |
| MUS-04 | MUS-03 | Opus | Boss, phase 2, final stand and kill states. Proof: each boss keeps a stable, distinct theme, the heartbeat stays audible and boss peaks do not clip with sound effects on. |
| MUS-05 | MUS-04 | Opus | Owner listening and tuning. Send clips of each region and state, then check on the owner's phone, including iPhone home-screen sound and frame rate in a boss fight at x3 speed. Proof: owner approval and CPU against MUS-01 recorded here. |

##### Legacy art queue

**Requested by the owner, 2026-12-21.** Check every existing enemy against the [art detail standard](../rig/AGENTS.md#art-detail-standard-owner-mandatory) and add a ticket for each one that misses it. This queue comes after all other active tickets and above every deferred item.

**Decided · bosses and mini bosses only (owner, 2026-12-21).** Human-sized enemies are fine as they are. ART-32 to 39 and ART-41 to 48 are dropped and their ids are not reused. ART-40 and ART-49 to 71 remain (24 tickets).

**Audit result** · The game has 75 enemies and bosses. 27 already have a rebuild ticket (ART-03 to 05 and ART-07 to 30). Of the other 48, 5 fit and 43 do not. The 43 are covered by 40 tickets, ART-32 to ART-71.

**Method** · Every assembled still was inspected by eye, large and at phone size, beside the rebuilt Frost Wyrm and Reed Hydra, Dusk Wyrm and Wraith Knight. The ART-00 contrast probe agreed. At 96 px the four references score 80–90%, the other three that fit 72–77%, and everything that fails 66% or less. Outlines of the part files were compared to find reused art.

**Decided · motion passes (owner, 2026-12-22).** Dusk Wyrm, Wraith Knight and Veiled Seraph get animation-only tickets. Briar Warden and Hollow Strider stay as they are.

| ID | Creature | First seen | Work |
|---|---|---|---|
| ART-72 | Dusk Wyrm | Legacy boss | Motion only: chain neck, jaw, wings and tail into joints. Keep the art. |
| ART-73 | Wraith Knight | Legacy boss | Motion only: chain shoulder, elbow and weapon hand. Keep the art. |
| ART-74 | Veiled Seraph | Legacy boss | Motion only: chain wing segments and arms. Keep the art. |

Each requires ART-06.

| Creature | Verdict | Reason | Ticket |
|---|---|---|---|
| Briar Warden | Fits | Layered canopy, bark mask, stone fists and blossoms. Bark, leaf and stone read apart. | None |
| Hollow Strider | Fits | Jagged outline, open ribcage, jointed-looking limbs and separate claws. | None |
| Dusk Wyrm | Fits | Quality reference. | None |
| Wraith Knight | Fits | Quality reference. | None |
| Veiled Seraph | Fits | Feather rows, recessed veil, halo and glaive overlap clearly. The plainest of the five. | None |
| Bandit Raider | Does not fit | Hero body in leather with a plain knife. Face, hair and blade are flat fills. | ART-32 |
| Burrhog | Does not fit | Leaf quills are layered and charming. The face, belly and four stub legs are smooth fills with no joins. | ART-33 |
| Ghoul | Does not fit | Large flat head with a few scar lines on the shared tunic. | ART-34 |
| Goblin Scout, Goblin Archer, Goblin Shaman | Does not fit | One goblin head and body in three palettes. Hat and weapon are the only differences. | ART-35 |
| Orc Warrior | Does not fit | Shares the Bandit Raider's armour outline. Flat head and a plain mace. | ART-36 |
| Skeleton Guard | Does not fit | Smooth head with lines for a skull, human eyes, a tunic and a flat shield. No bones visible. | ART-37 |
| Bandit Assassin | Does not fit | Shared tunic recoloured. Flat hood, mask and blade. | ART-38 |
| Thorn Sentinel | Does not fit | Shared tunic in green with a leaf crown and a plain spear. | ART-39 |
| Ogre Brute | Does not fit | Good stone silhouette. Fists and body are plain boulders with a few bolt marks, and the feet are blocks. | ART-40 |
| Dire Wolf | Does not fit | Flat blue shapes with straight peg legs. No fur structure. | ART-41 |
| Ash Reaver | Does not fit | Shared tunic with horns and a studded club. Skin and hair are single fills. | ART-42 |
| Fire Wisp | Does not fit | Three shapes. The sparsest art in the field pool. | ART-43 |
| Rime Guard, Rime Archer | Does not fit | Best of the hero-built foes, with layered helmets. Both reuse one skull, tunic, sleeves and boots. | ART-44 |
| Frost Seer | Does not fit | Shared tunic in blue with a flat hat and hammer. | ART-45 |
| Sun Knight | Does not fit | Shared tunic, with the Skeleton Guard's shield. Flat helmet band and wing. | ART-46 |
| Moon Duelist | Does not fit | Shared tunic in purple. Hair, mask and sabre are flat. | ART-47 |
| Salt Imp | Does not fit | Hero body with painted colour patches and a simple cudgel. | ART-48 |
| Hollow Gaze | Does not fit | Strong eye. The shell is one dark mass, and the spikes and tendrils are flat with single accents. | ART-49 |
| Siege Tortoise | Does not fit | Six flat shell plates with one gem. Stub legs. | ART-50 |
| Orc Warchief | Does not fit | Readable gear, but a broad flat face, plain mitten hands and an unworked axe. | ART-51 |
| Sky Manta | Does not fit | Four parts. Smooth body and wings with accent lines. | ART-52 |
| Dune Serpent | Does not fit | Coil is a flat oval and the hood a plain fan. No scales. | ART-53 |
| Reef Tyrant | Does not fit | Broad flat claws and shell. Legs are thin spikes. | ART-54 |
| Bone Colossus | Does not fit | Smooth skull and mitten hands. Plain bands stand in for ribs. | ART-55 |
| Ember Drake | Does not fit | Clear head. The body is a smooth ball, with no scales and a flat sail. | ART-56 |
| Iron Boar | Does not fit | Five parts. Large empty mane and helmet, and stub feet. | ART-57 |
| Amber Stag | Does not fit | Good beetle idea. The wing case and plates are flat and the three legs are identical spikes. | ART-58 |
| Mire King | Does not fit | Strong face and teeth. The body and foreleg are smooth and unworked. | ART-59 |
| Storm Roc | Does not fit | Wing is one jagged shape with a few lines. Round body, spiky feet. | ART-60 |
| Prism Scorpion | Does not fit | Segmented tail reads well. The body is smooth, the legs merge and crystal appears only at the tips. | ART-61 |
| Gale Chimera | Does not fit | Reuses the Iron Boar head and Storm Roc wing in teal. | ART-62 |
| Cinder Basilisk | Does not fit | Reuses the Siege Tortoise shell and Dune Serpent head in orange. | ART-63 |
| Thunder Revenant | Does not fit | Reuses the Bone Colossus skull on the Ogre Brute body and fists. Its reach also falls about 36 px short. | ART-64 |
| Rift Manticore | Does not fit | Ember Drake head on the Prism Scorpion body, recoloured. | ART-65 |
| Sunbreaker | Does not fit | Ogre Brute head on the Orc Warchief body and gear, recoloured. | ART-66 |
| Abyss Leviathan | Does not fit | Dune Serpent with a Reef Tyrant claw and Ember Drake sail. | ART-67 |
| Frost Harrow | Does not fit | Amber Stag body, Reef Tyrant claw and Storm Roc crest. | ART-68 |
| Blood Harbinger | Does not fit | Storm Roc recoloured under the Bone Colossus skull. | ART-69 |
| Tempest Hydra | Does not fit | Dune Serpent and Ember Drake heads on the Ember Drake body. | ART-70 |
| Eclipse Devourer | Does not fit | Mire King head, Ogre Brute body and Reef Tyrant claws. | ART-71 |

**Tickets** · Each row is one PR and requires ART-06. Order follows the distance where the creature first appears. Briefs are proposals. Keep rig IDs, unlocks, rewards, timing and save keys. The [acceptance list](#full-enemy-and-boss-art-rework) for art tickets applies. Large rigs must also pass the design gate once changed.

- The ten bosses from Gale Chimera onward are mostly recoloured parts of earlier bosses. Draw each one new, without borrowing from the rebuilt donors.

| ID | Creature | First seen | Rebuild | Jointed animation needed |
|---|---|---|---|---|
| ART-40 | Ogre Brute | 500 m | Stacked strata with deep seams, knuckle joints, embedded roots and lit cracks that lead into the fists. | Yes. Shoulder, elbow and fingers for the ground wave. |
| ART-49 | Hollow Gaze | 2,000 m | Layered eyelids over a wet socket, plated shell with veins and tendrils with suckers. W6 reuses this art. | Yes. Eyelids and chained tendrils. |
| ART-50 | Siege Tortoise | 2,500 m | Raised, chipped scutes with growth rings, siege timbers and iron straps on the rim, folded neck skin. | Yes. Neck, knees and a shell that tucks before the roll. |
| ART-51 | Orc Warchief | 3,500 m | Fingers around a bound axe haft, scarred tusks, layered trophy armour and a torn standard. | Yes. Elbows, wrists and banner. |
| ART-52 | Sky Manta | 4,000 m | Ribbed translucent wings, gill slits, a layered mouth and a glowing lure on a jointed stalk. | Yes. Chained wing ribs, tail and lure. |
| ART-53 | Dune Serpent | 4,500 m | Overlapping belly and back scales, a ribbed hood, a hinged jaw with venom glands and a coil with real depth. | Yes. Neck chain, hood ribs and jaw. |
| ART-54 | Reef Tyrant | 5,000 m | Spined shell with coral and barnacles, serrated claws with visible hinges, segmented legs, mouthparts. | Yes. Claw hinges and leg segments. |
| ART-55 | Bone Colossus | 5,500 m | Sutured skull with deep sockets, separate ribs and vertebrae, finger bones in a riveted gauntlet. | Yes. Fingers, elbow, jaw and spine. |
| ART-56 | Ember Drake | 6,000 m | Scale rows, a heated throat, folded wing ribs, haunches and clawed toes. Keep it distinct from Cinder Drake (ART-09). | Yes. Haunches, jaw, wing and tail. |
| ART-57 | Iron Boar | 6,500 m | Bristle rows, riveted overlapping face plates, ridged tusks, muscled shoulders and split hooves. | Yes. Shoulders, legs and jaw. |
| ART-58 | Amber Stag | 7,000 m | Trapped inclusions in translucent amber, layered plates with hinges, toothed jaws and segmented legs. | Yes. Leg segments, opposed jaws, wing cases. |
| ART-59 | Mire King | 7,500 m | Warty wet hide, throat sac, webbed toes with bones and a corroded crown grown into the skin. | Yes. Folding hind legs and throat sac. |
| ART-60 | Storm Roc | 8,000 m | Rows of separate feathers, a hooked beak with a tongue, scaled legs and gripping talons. | Yes. Wing joints, neck and talons. |
| ART-61 | Prism Scorpion | 8,500 m | Crystal plates breaking through the shell, separate leg pairs, toothed pincers and a faceted stinger. | Yes. Tail chain, pincers and legs. |
| ART-62 | Gale Chimera | 9,000 m | Own anatomy joining tusked skull to feathered shoulders, with wind-torn plumage. | Yes. Wing, neck and legs. |
| ART-63 | Cinder Basilisk | 9,500 m | A low crested lizard with cooled lava plates over glowing seams and its own skull. | Yes. Spine, jaw and legs. |
| ART-64 | Thunder Revenant | 10,000 m | Charred bones caged in storm iron, coils on the forearms and separate finger bones. Close the reach gap. | Yes. Shoulder, elbow and fists that meet the hero. |
| ART-65 | Rift Manticore | 10,500 m | A maned beast with muscled forelegs, a rift-split hide and its own barbed tail. | Yes. Tail chain, forelegs and jaw. |
| ART-66 | Sunbreaker | 11,000 m | Sun-forged giant with a furnace chest, slag-crusted plates and its own great weapon. | Yes. Elbows, wrists and chest doors. |
| ART-67 | Abyss Leviathan | 11,500 m | Deep-sea body with gill frills, translucent teeth, light organs and real fins in place of the claw. | Yes. Spine chain, jaw and fins. |
| ART-68 | Frost Harrow | 12,000 m | Ice-furred harvester with raking forelimbs, frosted plates and its own head. | Yes. Raking limbs and leg segments. |
| ART-69 | Blood Harbinger | 12,500 m | Carrion bird with a beaked skull, bare neck vertebrae, matted feathers and hanging sinew. | Yes. Wing joints, neck chain and beak. |
| ART-70 | Tempest Hydra | 13,000 m | Two related but distinct storm heads on scaled necks rising from one body. Keep it unlike Reed Hydra (ART-04). | Yes. Two neck chains and jaws. |
| ART-71 | Eclipse Devourer | 13,500 m | One creature built around a layered maw, with an eclipse ring recessed in its chest and its own grasping limbs. | Yes. Maw, elbows and claws. |

#### Playtest response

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

##### GAME-05b large area foes (proposed trial)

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

##### GAME-00 baseline

Chromium at 390×844, seed 17, 30 Hz on the unchanged R5 game. Run `node tests/bot.mjs runBasic runDodge runStats runGear runBoth` separately from the accelerated route tests. Start fresh and tap five times per second in range. The dodge policy reacts to scheduled attacks within 120 ms. Spend earned points alternating Strength and Vitality, or equip the first available drop per slot and later higher rarities, only in the specified profiles. No special moves or injected kills, HP, XP or travel. Stop at death or 2,200 m. The JSON reports the full area mix and boss timing.

| Profile | First death or limit | Hits | Avoided contacts | Low stamina taps | Points spent | Gear swaps | Cleared bosses in seconds |
|---|---|---|---|---|---|---|---|
| runBasic | 351 m | 38 | 0 | 237 | 0 | 0 | None |
| runDodge | 430 m | 35 | 12 | 342 | 0 | 0 | None |
| runStats | 1897 m | 158 | 59 | 457 | 27 | 0 | ogre brute 9.9, dusk wyrm 11.4, wraith knight 16.27 |
| runGear | 431 m | 52 | 29 | 401 | 0 | 3 | None |
| runBoth | 1633 m | 102 | 34 | 653 | 29 | 10 | ogre brute 6.98, dusk wyrm 20.57, wraith knight 16.32 |

The fully painted runBasic result matched the paint-skipping run exactly. Keep every frame's pose sampling and visual random draws, as sampling travel at 5 Hz changed the seed stream. These are observations for one input policy and seed. Different play styles or equipment choices can diverge. Re-run multiple seeds after correcting dodge and contact before changing early difficulty.

##### GAME-06a equipment audit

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
- Check lance and axe openers against the Dusk Wyrm and Wraith Knight before tuning weapon damage in GAME-07a.
- Label regen as "while walking", and tell the player that heavies ignore guard.
- Consider a lower adaptive exponent, or leaving gear damage out of the remembered value, so a new weapon is felt past 1,500 m.

##### GAME-06b trial perks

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

#### Full enemy and boss art rework

**Direction** · Use Terraria as a reference for intricate silhouettes, moving anatomy, material detail, phase transformations and memorable attack rhythms. Keep Onward's own designs and readable outlines. Each crop should show what is alive, where the weight rests and what is about to strike. A player should be able to recognise a boss from a close-up of the attacking limb. Keep the ground fixed and the hero, target and warning clear.

**Diagnosis at R5** · The 27 assembled rigs have 4–10 parts each. Several limbs and entire heads are single cutouts. In `enemy-combat.js` the focused pose is forced to zero. `drawChapterTell` and `drawWorldStrike` in `effects.js` independently enlarge and translate images of parts. The G3 and G4 change logs also record that six opponents were recoloured from G1 and G2. Of those six, prioritise Thorn Elder and Reef Widow after the pilots. Compare both against their donors as black silhouettes at gameplay size. Extra texture alone would leave the underlying problems visible. Solve motion, contact, framing and surface detail together.

1. **V0 · Shared rig and generation checks.** Capture the current 27 at phone size and mark the planted joint, active socket, damaging frame and reveal. Extend the creature rig, assembler, validator and Studio to support parented pivots, chained segments, bounded idle motion, per-phase layer swaps and separate close-detail layers anchored to the same bones. Choose detail resolution from actual pixels occupied by the crop. Load high-detail parts for the current encounter on demand and release them after exit. Preserve old rigs until migrated. Measure startup bytes, peak memory and frame times on the same phone before and after. Include a missing-detail fallback to the ordinary rig and a deterministic pose scrubber in Studio.
2. **V1 · Colossus pilot, counts as W1 art.** Replace the frozen pose with a sequence driven by GAME-01b's shared combat clock. An ankle flexes under weight, overlapping greaves shear apart, tendons draw articulated fingers into a fist, the planted wrist buckles, the jaw drops and the chest opens around a suspended beating heart. Build oversized rivets, chipped bevels and moving dust seams that stay sharp in the crop. Keep damage visible through later phases and the collapsing full-body reveal. The wrist must remain connected as the fist travels. Use the same transforms for the rendered fist, contact, warning and hit spark. Keep one HP pool through all four phases.
3. **V2a · Reed Hydra pilot, counts as G2a art.** Give each neck a different chain of vertebrae, jaw hinge and throat sac. The inactive head tracks the hero and the striking neck compresses, extends and recoils. Change overlap order as the necks cross. A clipped fang or a decorative rear head cannot deal a second hit.
4. **V2b · Frost Wyrm pilot, counts as L3 art.** Connect the planted coil to overlapping ice scutes, a flexing tail fan, hinged jaw and illuminated throat. Show frost climbing the throat before the breath, a contracting chest at release and ice shedding on stagger. Keep the tail-to-jaw handoff at grounded reach. Verify cancellation midway through the charge.

**Per-creature delivery** · Each named entry below is one further art ticket. The original IDs in parentheses identify shipped encounters. Each design must pass all six static tests in the rig guide before motion work. These 24 tickets plus the three pilots cover all 27 existing expansion opponents. Keep the existing rig ID, save keys, unlocks, rewards, attack counts and timing unless a separate balance ticket changes them. For staged art, use internal fixtures only. Check fifthBlock and the preceding route before moving the legacy fallback assertion to sixthBlock at R6. Retain the G4 pool through R6. Start from anatomy and a silhouette sketch in the shared rig. Redraw the major masses and joints, add occluded anatomy behind moving parts, close-up material detail, eye or breathing motion, anticipation, contact, recovery and a distinctive stagger or defeat. Preserve local damage in later phases. Use shared world motifs for scenery and shared effects for dust, water, sparks and projectiles. Retire the old detached attack path as each rig migrates.

| Art ID | Creature | Defining reconstruction and movement |
|---|---|---|
| ART-07 (G1a) | Quarry Guard | Layered quarried plates, leather suspension and a chipped pick. Shoulders lift before the pick arcs through both grips. |
| ART-08 (G1b) | Bell Knight | Openwork bronze bell, swinging clapper and chain mail. Show two separate clapper contacts before the lance thrust. |
| ART-09 (G1c) | Cinder Drake | Folding sail ribs, expanding chest and split jaw. Ember light runs from the ribs to the muzzle before the cone. |
| ART-10 (G2b) | Coil Archer | Stacked coils carry an armoured torso. Bend bow limbs under a taut string, then release the nocked arrow from the drawn tip. |
| ART-11 (G2c) | Root Ox | Braided root horns and independently loaded shoulders. Two planted hoof scrapes lead into a low, heavy charge. |
| ART-12 (G3a) | Thorn Elder | Twisting bark fingers part around a pulsing bud. Petals fold shut on interruption. |
| ART-13 (G3b) | Crown Sentinel | Offset layered pauldrons, articulated visor and two-handed grip. Separate the shoulder feint from the committed chop. |
| ART-14 (G3c) | Bronze Herald | Engraved shield bosses and hinged forearm straps. Brace behind the shield and drive the bash through the planted foot. |
| ART-15 (G4a) | Reef Widow | Coral sockets, alternating jointed legs and serrated hook. Show tension passing along the hook limb before release. |
| ART-16 (G4b) | Lantern Eel | Curved spine, transparent fin rays and luminous organs. Light travels from lure to gills before the pulse. |
| ART-17 (G4c) | Astral Ram | Segmented spiral horns, star inlays and a fleece mantle. Horns dip as hind legs compress and push off. |
| ART-18 (L1) | Iron Behemoth | Sliding piston sleeves, hoses and pressure valves. A seized knee vents before paired hammers recoil independently. |
| ART-19 (L2) | Stone Giant | Separate stone phalanges grip the boulder. Pebbles escape before release and fingers drag through the return sweep. |
| ART-20 (L4) | Infernal Titan | Basalt heel plates separate over lava seams. Pressure rises through the arm, the fist embeds, then a fissure erupts. |
| ART-21 (L5) | Abyssal Spider | Eight alternating leg chains, layered abdomen and folding fangs. Web tension and two distinct jaw closures cue bites. |
| ART-22 (L6) | Mountain Troll | Scarred knuckles, rope-bound club and rolling shoulders. The elbow absorbs the slam and drives a weighted backswing. |
| ART-23 (L7) | Thunder Golem | Sliding conductive rings and an exposed capacitor. Visible arcs step between rods before crossing the chest. |
| ART-24 (L8) | Drowned Idol | Barnacle-covered masonry and individually tensioned links. The anchor pulls the shoulder down and water drains through its mask. |
| ART-25 (L9) | Solar Sphinx | Flexing paw pads, retracting claws and articulated sun discs. A harmless feint precedes the real lens alignment and beam. |
| ART-26 (L10) | Hollow Moon | Fractured crust around a nested iris. Orbiting fragments cast shadows as the lens closes, keeping HUD contrast intact. |
| ART-27 (W2) | World Serpent | A continuous spine drives overlapping scales behind the foreground coil. The return ripple reverses, fang embeds and venom sac empties. Unwind across distant valleys. |
| ART-28 (W3) | Living Mountain | Integrate forests and strata into moving fingers, chin and spine. Roots stretch over the widening fault. Reveal the mountain range settling. |
| ART-29 (W4) | Eternal King | Articulate the sword grip, signet hand and crown segments. Cloth and chain lag behind the leaning throne. The decree draws breath and the crown fractures on defeat. |
| ART-30 (W5) | Abyssal One | Tapered tentacle chains compress individual suckers. Transfer weight between anchored limbs. Open layered eyelids and drain water to reveal the complete seabed creature. |

**Future designs** · Four new creatures ship under G5, W7, W8 and W9. Build Ash Wyvern with folding wing spars, The First Dragon with a chest-to-throat ignition chain, The Devourer of Worlds with a layered consuming maw and The First Being with eight individually moving seals. Apply the complete generation checks to all four. W6 uses the shared Hollow Gaze rig.

**Acceptance for every art ticket** · Review side-by-side gameplay clips at 390×844 of idle, anticipation, impact, recovery, interrupted attack, transition and defeat where applicable. Include one comparison with the camera locked and particles hidden. Movement must remain legible in silhouette. Reject visible gaps, detached limbs, stretched or blurry edges, static crops behind moving overlays, sliding feet, warning occlusion and decorative hits. Verify a short grounded weapon and long flying weapon, normal and reduced effects, muted cues, pause, stagger, defeat mid-cast and reload. Record contact frame versus damage frame, peak memory and frame-time change. Rebuild and validate from `rig/`, inspect boss poses and Studio Moves, and run relevant bot scenarios before merging. Check for extra hitboxes from detail layers at ART-31 and again as each new creature ships.

#### How to take one piece

1. Pick one ready ID on direction. Each numbered entry or ID row is a separate one-agent PR. Where an entry defines a series, take one explicitly numbered instance. Start from latest main, list prerequisites and the single observable outcome. No implementing downstream tickets to make the demo work.
2. Keep incomplete content unreachable in ordinary play. Use a deterministic local fixture or existing Studio preview to demonstrate a single change. Never ship test selection UI. Share fixtures and exact setup in the PR. No new build step. Follow root AGENTS.md, CLAUDE.md and docs/CLAUDE.md.
3. Own only the named behaviour, assets, generated outputs and corresponding status here. Record evidence against that ID and update the change log when it lands. Preserve Decided vs Proposed. Coordinate shared registries, assemble tools and generated manifests serially. Rebase and regenerate after any intervening rig merge. Other agents can review or prepare independent content against merged contracts.
4. For each implementation PR serve the root via HTTP, check console and inspect 390×844 captures. Verify normal and reduced effects, old and fresh campaign, pause/resume and unchanged Practice saves. For combat include input timing, damage and before/after captures on foot and airborne. For data include deterministic positive, negative and reload cases. Show rollback by withholding the registration without erasing ownership. Do not mark done on a mock alone.
5. Character work requires active donors or creature rigs, source parts, pivots, layers, motions, assembly and validation from rig/, Studio and game review. Use world/ sources, assembly and World Studio for scenery. Extend shared combat/effects and weapon moves, rebuild Moves preview when extracted code changes. No flattened actors, hand-edited manifests or separate preview renderer.

#### Live route through R5

| First uninterrupted crossing | Encounter | Progress after the win |
|---|---|---|
| 12 km | Frost Harrow retains priority. The next eligible ordinary wave introduces the Quarry foes. | Titan, Ancient Titan, Runic Ascendant and Quarry Blade enter eligible drops and mark offers. |
| 14 km | Ogre Brute | Legacy rotation preserved. |
| 14.5 km | Iron Behemoth | 1 mark. Quarry Blow can be learned with Sunder 3. |
| 15 km | Dusk Wyrm | 1 mark total. The legacy cursor advances once. |
| 15.5 km | Stone Giant | 2 marks total. |
| 16 km | The Colossus | 5 marks total before spending. Guaranteed unowned regular armour if available, separate Primordial Giant roll. Giant’s Palm can be learned with Shockwave 3. |

The firstBlock fixture advances to each crossing and checks an actual rendered basic strike on each new rig. It reduces remaining HP for the killing blow. It forces a regular Worldbreaker reward, purchases Titan for four marks, then equips Worldbreaker and checks the saved look. This measures progression and contact, not natural clear times. Veteran saves start at the next eligible crossing. After the fourth win, Reed Hydra, Coil Archer and Root Ox enter the field. Feathercoil, Scaleguard, Gale Viper and Scale Knife enter eligible drops and mark offers. Distance alone cannot open the second family.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 16.5 km | Frost Wyrm | 6 marks total before spending. Ice Mantle opens with Bulwark 4. |
| 17 km | Wraith Knight | 6 marks. One legacy encounter consumed. |
| 17.5 km | Infernal Titan | 7 marks. Its delayed lava strike ends on defeat. |
| 18 km | World Serpent | 10 marks. Guaranteed unowned regular armour if available, separate Ouroboros roll. Serpent Wake opens with Shockwave 4. |

The secondBlock fixture begins at four clears with an empty purse, dies and retries at Frost Wyrm, then follows the same accelerated method. It receives Sky Leviathan, buys Feathercoil, equips Sky Leviathan and verifies the saved look. After the eighth win, Thorn Elder, Crown Sentinel and Bronze Herald enter the field. Rootbound, Mosswing, Fault Knight and Bark Maul enter eligible drops and mark offers.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 18.5 km | Abyssal Spider | 1 mark from an empty purse. A landed needle webs stamina recovery for 1.6 s. Root Choir opens with Recovery 4 and Thread Cutter with Whirlwind 3 from nine clears. |
| 19 km | Legacy boss | 1 mark. One legacy encounter consumed. |
| 19.5 km | Mountain Troll | 2 marks. |
| 20 km | Living Mountain | 5 marks. Guaranteed unowned regular armour if available, separate Living Fortress roll. |

The thirdBlock fixture begins at eight clears with an empty purse, dies and retries at the Abyssal Spider, then follows the same accelerated method. It equips the guaranteed armour, buys a second mountain piece and verifies the saved look, then checks the 20.5 km handoff. After the twelfth win, Crown Guard, Bannerlord, Thousand Blades and Guard Sword enter eligible drops and mark offers. The mountain foes stay in the field until G4 ships with R5.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 20.5 km | Thunder Golem | 1 mark from an empty purse. |
| 21 km | Legacy boss | 1 mark. One legacy encounter consumed. |
| 21.5 km | Drowned Idol | 2 marks. |
| 22 km | Eternal King | 5 marks. Guaranteed unowned regular armour if available, separate Last Dynasty roll. Royal Guard opens with Shield Charge 3. |

The fourthBlock fixture repeats the method from twelve clears. After the sixteenth win, Reef Widow, Lantern Eel and Astral Ram enter the field. Deepwatch, Voidwalker, Leviathan and Reef Hook open for offers and eligible drops.

| Next crossing | Encounter | Progress after the win |
|---|---|---|
| 22.5 km | Solar Sphinx | 17 clears. Dawn Shield opens with Guard 8. |
| 23 km | Legacy rotation | 18 clears. |
| 23.5 km | Hollow Moon | 19 clears. |
| 24 km | Abyssal One | 20 clears. Deep Current opens with Serpent Wake 3. |

The fifthBlock fixture covers the retry, item guarantee, purchase and saved successor. Legacy encounters continue at 24.5 km until R6. The signature guarantee across repeat cycles requires R10.

#### Foundation and first playable encounter

**E01 — Baseline and boundaries** · Verified on ec57574 with Chromium at 390×844, seed 17. Reproduce with `node tests/bot.mjs boundaries death saves stamina gear smoke`.

| Probe | Before chapter activation | Required after |
|---|---|---|
| 13,499 / 13,500 / 14,000 m | No early spawn / Eclipse Devourer / Ogre Brute | Same. Next crossing 14,500 m |
| Samurai vs Burrhog at fixed stats | Ground 110 world units/s, each of the three flyers 143 at full lift. Reach 149.38, vulnerable throughout travel | Same for existing kits |
| Attack / Shockwave / Dodge | Cost 20 of 120, chain 0.7 s, cooldown 6.6 s, dodge 0.4 s, safe for all of it | Same inputs and timings |

`campaign.js` advances G.dist by speed × dt / 6 or a lunge and copies it to S.dist. `state.js` resumes at the next strictly higher multiple of 500. A save during a boss can therefore skip that crossing. Persist a pending chapter slot before its intro. Death flushes loot, buries worn gear and backs up 500 m (50 m before GAME-04c), then recomputes the crossing. Gear drops reserve unowned pieces until pickup. Reset clears onward_v1 and blocks late writes. Practice starts fresh and cannot save.

Original scope. Trace campaign distance, next boss, death/reset, save, drop and Practice paths in current main. Record a reproducible before/after table here for 13,499 / 13,500 / 14,000 m, the 27th boss and Ogre Brute rollover. Capture one grounded run and Aether Seraph, Ivory Ascendant and Obsidian Revenant at equal stats. Record travel, reach, stamina, vulnerability, combo, special and dodge timings. Verify the actual route against this draft before locking gates. Documentation and test evidence only.

**E02 — Chapter state** · Complete. Campaign saves now track completed slots and the pending crossing. Milestones and cycle derive from victories. No new spawns. Chromium passed chapterSave, boundaries, saves, death and smoke including Practice isolation. Original scope.  After E01. Extend the existing campaign save minimally with chapter progress, pending encounter, completed milestones and cycle. Derive unlocks from legitimate campaign progress. A returning veteran beyond the threshold starts at the first unearned slot on the next eligible crossing, never a backlog of spawns or retroactive loot. Test omitted fields, repeated load, reset, defeat, respawn, same-frame crossing and Practice isolation. No chapter spawns yet.

**E03 — Schedule** · Complete. Added gated slots with retry, legacy rotation, Blood Moon deferral and victory tracking. R1 subsequently registered the first block. All 18 Chromium scenarios passed across runs including a corrected fixture rerun of schedule. Original scope.  After E02. In the existing enemy rotation reserve slots only for released content. Trial route follows the first 27 bosses and preserves Ogre Brute at 14 km. Start foreshadowing at 12 km. Begin chapter at 14.5 km. Each of eight 2 km blocks uses four consecutive 500 m slots for a Lesser, legacy rotation, Lesser, then the next World. Carry a ten-entry Lesser cursor across blocks. After W8 use the next boss slot for W9. Continue ordinary travel between encounters. Preserve the legacy cursor when substituting, defer Blood Moon overlap and prevent a simultaneous boss or pack. Verify a printed two-cycle sequence, large distance step, reload and death. A failed required encounter stays pending for the next valid progression slot. Players never choose the occupant.

**E04 — Reachable body parts** · Complete. Added one active rig point with stable weapon reach and shared boss health. Chromium contacts and smoke passed, including the five-hit handoff. Reassembled and validated rigs and checked the Moves preview at 390×844. Original scope.  After E01. Extend enemy rig contact with one active authored socket per phase. Resolve it through rig extents, weapon tips and existing reach math. Keep hero left, retreat space clear, boss HP singular and plate damage counted once. Use the existing break/stagger model. A hand replacing an ankle inherits remaining HP. Check short blade, lance, ranged effect, area effect and multi-hit across a threshold. No doubled hit or unreachable frame during live combat.

**E05 — Colossal phase director** · Complete. Chapter rigs can provide a colossal array of descending HP fractions (at), exposed rig point (point) and ritual family (pattern). Tested with a 7x Ogre Brute fixture only. Colossal, contacts, smoke and dragon passed at 390×844, including pause, fast play, interrupts and reduced effects. Rig build and validation passed. Original scope.  After E04. Build one stationary test fight using an active rig. Sequence intro → live exchange → safe pose change → next exchange → death → loot → restore. Apply crossed thresholds once in order, skip obsolete attacks on burst kills, cancel queued strikes, hazards and summons on death. Replace overlapping generic enrage, minions and kill zoom for authored encounters. Keep interrupt rings, finisher and special counters. Hold ground line and HUD steady, frame only hero and target in play. Telegraph offscreen attacks with shape, audio and closing ring before impact. Pull out for the full silhouette only after danger ends. Reduced effects uses a stable wide cut, no shake or flash. Test lethal overkill, death mid-cast, pause, speed settings and return to ordinary camera.

**E06 — Armour presentation** · Complete. Wing motion follows strikes, dodges and specials. Grounded armour finishers fracture the lane. Verified at 390×844 with armourMotion, boundaries, stamina, gear, contacts and smoke. Rebuilt and validated rigs and reviewed the Aether Seraph combo in Moves. Original scope.  After E01. Extend existing armour selection and rig motion. Flight follows armour alone, including mixed helmets, shields and bodies. Hover with shadow, thrust on accepted swings, dip at contact, fan wings on dodge, settle on recovery. Grounded equivalents brace, dash and crack the ground. Keep current flight travel bonus and combat vulnerability. No free immunity or speedup of combat. Test swapping mid-hover, sealed helmet removal, unowned preview, stamina miss and clipping of tall wings against bars. Restore all old sets unchanged.

**E07 — Rarity and item identity** · Complete. Added tier labels, distinct frames, drop rays and bounded slot stats. Chapter pieces use independent ownership and never enter distance rolls. Verified rarities, gear, saves, smoke and portrait cards with temporary registrations. Original scope.  After E01. Define stable per-piece ownership and sources through existing gear data and S.own. Count one armour selection per set. Matching cosmetics never gate the effect. Extend gearStats and calc with bounded budgets, preserving legacy values and the 12 endgame stats. Give each new tier a readable label, distinct border geometry and drop beam, with static reduced variants. Test all nine tiers, duplicate suppression, old equipped items, narrow rows and stat comparisons. No generic distance roll may grant an exclusive.

**E08 — Special-triggered transformations** · Complete. Added a four-second encounter-local rig projection and single-use finisher echo for signature testing. Verified forms, contacts, armourMotion and colossal, rig build and validation, and a portrait fixture. Individual signature art and perks belong to A1–A8. Original scope.  After E06 and E07. Hook once after a learned move is accepted. Preserve cost, cooldown, target and base effect. Layer one rig manifestation and a bounded bonus for a trial four game seconds. Refresh without stacking, exclude triggered hits from retriggering, clear on swap, death, reset or encounter end. Pause freezes time. Test heal, barrage, rejected tap, repeated tap, simultaneous lethal hit and save/reload. Confirm bonus expires numerically and effects never cover the next warning.

**E09 — Rewards** · Complete. Added guaranteed family rewards, independent fifth-win signature protection, marks and visual-only pickup replay. Tested chapterRewards, schedule, rarities, chapterSave and smoke. No live sources enabled yet. Original scope.  After E02 and E07. Reuse automatic ground pickup, ownership checks, drop pity and Bestiary kills. Each first World kill guarantees one unowned regular item from its family, favouring armour. Every World kill also rolls its own signature independently (trial 10%, guaranteed on fifth eligible win). Later variants improve the roll by five percentage points per cycle up to 30%. No reset of misses on death. Store award and kill together before presenting the reveal, retry only the animation on reload. On exhausted pools grant earned credit. Test forced misses, fifth kill, ownership before kill, simultaneous drops, reset and Practice. Verify Blood Moon, generic pity and legacy legendary pools cannot grant signatures.

**E10 — Gear purchases** · Complete. Added mark prices, source and balance, deliberate purchase review and duplicate checks. First affordable four-mark choice follows two Lessers and W1 at 16 km on the trial route. Verified purchases, chapterRewards, gear, smoke and portrait offers. Original scope.  After E09. Trial one earned mark per Lesser and three per World plus one for exhausted pools. In the existing Gear row show source, cost and balance on released regular pieces 1–3 and first weapon after their chapter block opens. Trial prices 4/6/8 marks and 6 for the weapon. Spend once on deliberate purchase, never on preview. No real money, stat-point spending or new combat control. Recheck eligibility and balance on commit. Test insufficient funds, double tap, simultaneous drop, save and full collection. Remaining regular items come from family victories. Record time to affordable choice.

**E11 — Bestiary and discovery** · Complete. Added hidden unrevealed chapter cards, a rig portrait on victory, collection status and automatic return guidance. Checked discovery, chapterRewards, schedule, smoke and 390×844 layout. No boss picker. Original scope.  After E09. Reuse silhouettes, unlock distance, kill counts and first-kill toast. Hide full art until victory. Afterwards show defeated pose, family drops, owned status, guarantee progress and automatic return rule. No interactive boss destinations. Check spoiler prevention in player-facing previews, zero-kill migration, exhausted family and scrolling back to Stats/Gear.

#### Field encounters

Each G row is one group ticket after E01. G1–G4 each contain three greater foes. G5 adds only Ash Wyvern. Keep the 5–15 hero-height range. Give each a readable tell, one counter and a recovery, no chapter spawn until integration. Test each alone and in normal rotation with a second attacker. Keep any large silhouette out of cramped swarms. Demonstrate a distinct hit and miss at actual contact.

| ID | First foe | Second foe | Third foe |
|---|---|---|---|
| G1 | Quarry Guard lifts pick before slam | Bell Knight rings twice before thrust | Cinder Drake inhales before cone |
| G2 | Reed Hydra alternates neck bites | Coil Archer draws a delayed arrow | Root Ox paws before charge |
| G3 | Thorn Elder exposes interruptible bud | Crown Sentinel feints then chops | Bronze Herald raises shield then bashes |
| G4 | Reef Widow coils before hook | Lantern Eel flashes before pulse | Astral Ram lowers horns before rush |
| G5 | Ash Wyvern lifts wing before sweep | — | — |

Each L row is one Lesser ticket after E05. Use a partial 20–50× silhouette, plate, one target handoff at half health, then a brief reveal. Test both phases, interrupted and uninterrupted sequences, offscreen cues, reduced effects and a repeat appearance with increased reward. Bring every target down to the same reach plane.

| ID | Encounter | Opening → second phase | Proof |
|---|---|---|---|
| L1 | Iron Behemoth | Piston stomp → jammed knee, twin hammer | Two distinct rings |
| L2 | Stone Giant | Boulder toss → lowered wrist, finger sweep | Shadow predicts landing |
| L3 | Frost Wyrm | Tail rake → jaw, interruptible frost breath | Frost clears on stagger |
| L4 | Infernal Titan | Heel sparks → fist, delayed lava burst | No lingering hit after death |
| L5 | Abyssal Spider | Needle leg → fang, double bite | Web never locks dodge |
| L6 | Mountain Troll | Club slam → elbow, backswing | Recovery fits next dodge |
| L7 | Thunder Golem | Rod discharge → chest, chained arcs | Visible muted timing |
| L8 | Drowned Idol | Anchor drop → chain, tide pulse | Ground line remains fixed |
| L9 | Solar Sphinx | Paw feint → chin, charged beam | Feint has no damage ring |
| L10 | Hollow Moon | Falling shard → lens, eclipse cast | No whiteout over HUD |

#### World encounters and finale

Each unchecked W story depends on E05. Use the shared Hollow Gaze rig for W6. Apply the new design standard to W7–W9. One agent owns one encounter's rig, poses, exposed contact points, attack sequence, sound motif, local scenery cues and defeat framing. Keep it out of live rotation, Practice selection and reward tables until integration. Use internal test fixtures. Rebuild shared outputs against the latest merged sources. W9 uses its own rig with echoes of earlier cues, so it can land independently.

For each story, test a grounded short weapon and a flying long weapon at 390×844. Capture the opening crop, each target handoff and the reveal. The nearest exposed part always comes into ordinary reach. Show one closing ring per damaging beat with enough recovery to dodge again. Interruptible casts accept the existing third hit or a ready special and remain dodgeable if neither is available. Verify a no-special clear, a missed interrupt, muted reduced effects, a lethal hit across a phase boundary and a clean return to the same ground line. Keep the full silhouette hidden until lethal damage. All thresholds below use remaining HP and are tuning proposals.

##### W1 · The Colossus

- [x] **Build the mountain-sized warrior.** Start with dust shedding from two greaves and a bass drum like a distant quarry. Above 75%, target the ankle plates. A lifting heel casts a widening shadow. Dodge the stomp, then the separately marked shockwave. Rain of grit warns of a fist from above.
- At 75%, the broken leg folds. Widen once around the knee and bring the knuckles down. Fingers uncurl before a sweep, then brace for a combo. At 50%, the arms buckle and the face fills the backdrop. Target the lowered jaw. Eyes narrow to a line before a beam, then palms frame an interruptible crush.
- At 20%, the breastplate splits. Transfer contact to its low hanging heart. Alternate a pulsing core blast and a delayed fist. On death, cut the drums, let the warrior tip backwards and pull wide until the hero is a speck beside the entire body. Let dust settle before restoring framing.
- **Proof.** Break each target during a combo. No lost follow-up, duplicate HP pool, extra generic phase attack or lingering beam after death. Keep the boss ID separate from the Colossus stat.

##### W2 · The World Serpent

- [x] **Teach delayed beats.** Scales slide past a fixed foreground rock to a rattling rhythm. Attack a planted coil. A raised ridge warns of a tail slap, then a second ridge travels back before the return strike. Below 60%, a fang pins the coil and becomes the contact point. Interrupt the swelling venom sac or dodge at droplet impact. Below 25%, alternate a single slow slap and a paired snap.
- **Reveal and proof.** Unwind the creature across several valleys as the rattle slows. Confirm that moving background coils cannot take extra area damage and no venom survives the fang's withdrawal.

##### W3 · The Living Mountain

- [x] **Turn scenery into an enemy.** Wind stops, birds scatter and the ridge opens its eyes. Target a root-covered stone thumb. Loose pebbles mark a falling slab. Below 65%, the cliff tilts down, exposing a fault line. Interrupt its widening fissure or dodge the eruption. Below 30%, a cracked chin rests on the road. Follow two separate rock shadows through a staggered collapse.
- **Reveal and proof.** Pull out to show the whole range was its spine. Silence the low stone choir as the ridge settles. Restore the original biome after victory, death or interruption. Verify decorative falling rocks never register as attacks.

##### W4 · The Eternal King

- [x] **Alternate offence and restraint.** Open on a boot, throne steps and a sword point. A bell and rising crossguard predict a downward cut. Strike the planted blade between cuts. At 70%, the king leans forward. His signet glows before an interruptible decree. At 35%, the crown drops to road level as the king bows. Dodge a gauntlet slam, wait through a false lift without a ring, then dodge the marked backswing.
- **Reveal and proof.** Show the entire throne towering over a continent as the crown splits. Check that the feint spends no dodge automatically, causes no damage and never plays the real warning cue.

##### W5 · The Abyssal One

- [x] **Alternate exposed limbs.** A deep sonar note accompanies ripples beneath the unchanged stage. A tentacle anchors at the front. Suckers closing in sequence predict a lash. At 60%, the second limb plants before the first retracts. Dodge their offset impacts. At 25%, strike the surfaced eye and interrupt the contracting whirlpool or evade its final pulse.
- **Reveal and proof.** Water drains away to expose a body spanning the ocean floor. Verify a projectile in transit resolves once through a limb swap and the whirlpool never requires lateral movement.

##### W6 · The Celestial Watcher

**Encounter only** · Reference the existing `hollow_gaze` parts and bones. Use encounter-specific phase data, poses, reflected beams, rings and sound. No duplicate creature asset, recolour or replacement rig. Treat W6 as a separate encounter key for saves, Bestiary, rewards, retry and slot selection. Separate chapter identity from the visual rig in scheduling and discovery filters. Registering the shared rig as a reserved boss ID would remove the original from rotation. Test both in one save. Legacy kills cannot unlock W6, advance its guarantee or spoil its reveal. W6 cannot change the legacy boss or become selectable through Practice.

- [ ] **Read a sky-sized eye.** A thin choral note rises as the pupil focuses. Strike the grounded lens that reflects the eye. Dodge when the narrowing beam meets its ring. At 55%, two reflected pupils close in order. At 20%, a halo segment lands and replaces the lens. Break its cast or dodge the eclipse pulse.
- **Reveal and proof.** The iris closes and the view widens to a planet cradled by the Watcher. Check the pupil's shape and rings remain legible without glow, sound or colour. The background eye never attracts melee lunges.

##### W7 · The First Dragon

- [ ] **Distinguish breath from claw.** Wingbeats blot out the sun. Pin the near talon in reach. A flexing claw precedes a rake. At 70%, the snout lowers. Interrupt the expanding throat or dodge two distinct fire fronts. At 30%, the broken horn digs into the road. Alternate a delayed jaw snap with one wing shockwave.
- **Reveal and proof.** The wings fold away from the sun to expose the dragon spanning the horizon. Confirm flames become harmless after the marked beats and hovering grants no automatic immunity.

##### W8 · The Devourer of Worlds

- [ ] **Make the sky close in.** A low descending chord follows fragments rising into a jaw above the frame. Strike a tooth embedded in the road. Dodge when its shadow snaps shut. Below 60%, target a fallen fragment of the jaw and evade two orbiting debris impacts. Below 25%, a star core descends. Interrupt its inward spiral or dodge the final collapse.
- **Reveal and proof.** Pull out past a chain of planets to show the entire mouth and body dissolving into stars. Gravity affects scenery alone. Verify constant hero footing and stable UI even at the widest framing.

##### W9 · The First Being

- [ ] **Close the story.** Eight seals in a creator's palm echo the World Colossals. A single chord gains a voice for each lit seal. Strike the grounded fingertips through a familiar stomp rhythm. At 65%, a broken seal presents a lens and repeats the Watcher's focus followed by the Serpent's delayed return. At 30%, the palm unfolds around a seed. Alternate interruptible creation pulses with the King's delayed backswing. Never overlap independent dodge windows.
- **Reveal and proof.** The eight seals go dark, the full figure releases the world and dawn returns to the same road. Emit one finale victory outcome for progression to consume. Verify the cinematic cannot deal damage or grant a second victory on resume. A later encounter must work without the first-clear story beat.

#### Armour delivery — A1 to A8

Each row is one independently mergeable collection. Each depends on **E06 + E08**. Use the W number as the reward family key, so the collection can be verified in Studio and a local test encounter before its boss ships. Keep unreleased entries out of live rolls. Each row supplies five regular sets in the listed order (Mythical, Ascended, Divine, Divine, Primordial) plus one Transcendent signature exclusive to that World Colossal. **F** means automatic flight, **G** means grounded. The regular pool splits 20 F / 20 G, the signatures 4 F / 4 G. Total 48. Each entry names a silhouette and a proposed combat benefit. Tune magnitudes against same-tier alternatives.

| Ticket / source | Regular sets 1–3 | Regular sets 4–5 | Signature and temporary transformation on a successful special | Collection acceptance check |
|---|---|---|---|---|
| A1 / W1 Colossus | **G Titan** riveted shoulders, more HP · **G Ancient Titan** gold pillars, stronger blocks · **F Runic Ascendant** floating slabs, quicker stamina recovery | **F Stonewing** basalt fans, stronger first strike after dodge · **G Worldbreaker** cracked earth, more plate damage | **G Primordial Giant** orbiting stones become a spectral giant. Its fist echoes the next finisher against the same target. | Break a plate with the initial finisher. The echo resolves once against the surviving target and never spills into the next encounter. |
| A2 / W2 World Serpent | **F Feathercoil** green pinions, reduced opening attack cost · **G Scaleguard** overlapping scales, less projectile damage · **F Gale Viper** ribbon wings, cheaper lunges | **G Coil Knight** spiral shield mantle, counter after a block · **F Sky Leviathan** twin fin sails, stronger opening hit | **F Ouroboros** a tail ring closes around the hero. The next successful dodge restores stamina and primes a venom strike. | Evade one beat of a sequence. Grant one charge, leave the later beats dangerous and consume the charge on contact only. |
| A3 / W3 Living Mountain | **G Rootbound** bark cuirass, stronger regeneration · **F Mosswing** leaf canopy, bonus healing received · **G Fault Knight** split granite gauntlets, heavier finishers | **F Cloudpeak** drifting snow crest, stronger hits against elites · **G Earthshaker** seismic boots, splash on finishers | **G Living Fortress** shield fragments lock into a stone bastion. Absorb part of the next heavy hit and send one shockwave back. | A dodge leaves the ward intact. An actual heavy hit spends it once, even in a pack. |
| A4 / W4 Eternal King | **G Crown Guard** fluted gorget, better defence · **F Bannerlord** pennant wings, stronger combos · **G Thousand Blades** sword halo, extra finisher strike | **G Undying King** ghost crown, more healing at low HP · **F Royal Ascendant** gilded cape wings, stronger critical hits | **G Last Dynasty** a spectral court rises. The next three connected basic attacks each call one soldier to strike. | Misses spend no soldiers. A three-hit combo spends exactly three, with no recursive strikes. |
| A5 / W5 Abyssal One | **G Deepwatch** diving helm motif, reduced heavy damage · **F Voidwalker** trailing shadows, stamina on dodge · **G Leviathan** sea-serpent pauldrons, stronger boss hits | **F Abyssal** tendril wings, capped life steal · **G Trench Warden** anchor chains, shield after a finisher | **F Void Sovereign** a dark disc swallows the mantle. Basic hits store a capped share of damage, released in a single pulse on expiry. | Hit several enemies, then test an empty battlefield. Cap the combined pulse and discard it if the encounter ended. |
| A6 / W6 Celestial Watcher | **F Archangel** gold wings, stronger healing · **G Sun Guard** radiant crest, damage reduction at full HP · **F Seraphim** four wings, bonus special damage | **G Solar Knight** sunburst plate, area burst after a block · **F Divine Seraphim** six wings, ward on encounter entry | **F Heaven’s Sovereign** six luminous wings unfold behind rotating halos. The next finisher calls pillars of light across the active enemies. | One pillar per living foe. Count a multipart boss once. Verify the outer wings never hide a warning. |
| A7 / W7 First Dragon | **G Dragonscale** horned scales, less damage from repeated hits · **F Dragonlord** leather wings, burn on finisher · **G Ember Guard** glowing ribs, counter on heavy hit | **F Ancient Dragon** plated wings, stronger boss finishers · **F First Flame** living fire wings, bonus damage at low HP | **F Dragon God** spectral wings frame a dragon head. Its breath adds a short burn to enemies hit by basic attacks during the form. | Repeated hits refresh a single burn per foe. Ticks cannot trigger more burns or award a second kill. |
| A8 / W8 Devourer of Worlds | **F Nebula** galaxy veil, bonus critical chance · **G Starforged** meteor shoulders, stronger plate breaks · **F Eternity** clockwork rings, faster stamina refill | **F Fallen God** six broken wings, counter after dodge · **G Event Horizon** orbiting stars, stronger last combo hit | **G Armour of Oblivion** the silhouette fills with stars. A spectral eclipse marks the current foe and amplifies the next direct strike against it. | A phase change retains the mark on the same foe. A kill clears it without transferring it to adds. |

**Handoff for every A ticket.** Use the existing armour slot as the source of flight, silhouette, passive and form. Matching helmets remain independently earned and interchangeable. Show the full look with the matching helmet and with a mixed kit. Keep defining features on the armour itself. Follow Caldera Regent and Sunfire Archon into the stone and solar families, Tide Empress into the serpent family, Obsidian Revenant into the void family, Aether Seraph and Ivory Ascendant into the angelic family, and Astral Oracle into the cosmic family. Preserve earlier IDs, stats and ownership. A successor can be the first item owned in its family.

For each collection, prove all six armour IDs can be granted separately, equipped, saved, restored and removed. Compare idle, attack, dodge and special at phone size and with reduced effects. Show a grounded and airborne clear with the same weapon. Measure damage, survival and clear time against a same-tier reference. Record the row-specific check above. Preserve the equipped special's original resolution even for healing or multi-hit moves. A rejected tap never starts a form. Trigger at most once per cast, refresh without stacking, and clear temporary state on death, gear change, encounter exit or reload. Do not let a secondary effect dispatch another special.

#### Weapons and learned moves

Each K row after E07 delivers three separately owned weapons for the corresponding W family. First is purchasable or dropped, second and third are boss drops. Trial Mythical, Divine and Primordial budgets respectively. Use existing weapon profiles where possible. Author tips, three-hit string, reach response, trails, stats and a trade-off. For every weapon test miss, stamina cost, finisher, interrupt, shield overlap, Studio preview and a short target next to a Colossal. Keep triggered effects out of combo counting.

| ID | First | Second | Third |
|---|---|---|---|
| K1 | Quarry Blade, quick cut | Pillar Lance, long thrust | Fault Axe, plate cleave |
| K2 | Scale Knife, cheap opener | Fang Pike, delayed sting | Coil Saber, return cut |
| K3 | Bark Maul, stagger | Thorn Spear, piercing line | Summit Edge, heavy finisher |
| K4 | Guard Sword, block counter | Regent Halberd, wide sweep | Crown Splitter, single-target burst |
| K5 | Reef Hook, close slash | Trench Fork, three prongs | Undertow Axe, retreat arc |
| K6 | Prism Sword, bright thrust | Lens Lance, focused tip | Orbit Blade, circling echo |
| K7 | Ember Fang, fast flurry | Wing Cleaver, broad chop | Sunspike, burning thrust |
| K8 | Night Shard, low cost | Horizon Pike, distant strike | Starfall Reaper, slow sweep |

Each S row is one move ticket after E08. Add a learned special in STATS after the listed first clear and an existing class-appropriate prerequisite. Use existing points, caps, manual activation and cooldown feedback. Never reserve a new input. Test locked and learned rows, respec, rejected tap, cooldown, no target, one signature proc per accepted cast and the specific invariant. Audit the prerequisite graph for cycles. Leave existing unlocks untouched.

| ID | Gate | Special and action | Invariant |
|---|---|---|---|
| S1 | L1 | Quarry Blow fractures plate | No extra HP hit on break |
| S2 | W1 | Giant's Palm slams a line | One contact per enemy |
| S3 | W2 | Serpent Wake returns along the lane | No hit on next wave |
| S4 | L3 | Ice Mantle absorbs one impact | Expires without stacking |
| S5 | W3 | Root Choir heals in pulses | Clamp to max HP |
| S6 | W4 | Royal Guard counters the next strike | No recursion on echo |
| S7 | L5 | Thread Cutter sends crossing arcs | Single interrupt credit |
| S8 | W5 | Deep Current bursts under the front foe | Works on airborne foe |
| S9 | W6 | Prism Rain marks then fires three rays | Stops on encounter exit |
| S10 | L9 | Dawn Shield converts damage to guard | No healing loop |
| S11 | W7 | Dragon Choir breathes through a pack | No obscured rings |
| S12 | W8 | Last Star detonates a delayed nova | Cancel on death |

#### Integration and completion

- **R0 — Foreshadowing.** Complete in #156. Original scope. After E03, E09, E10, G1, A1 and K1. Introduce G1 in late ordinary slots, distant footprints and the first Mythical family drops. At 12 km open only A1 regular 1–3 and K1 first for eligible drops and purchases. Verify no earlier change, no spoiler silhouette and a reachable grounded option.
- **R1 — First complete block.** Complete with G1, A1, K1, L1–2, W1 and S1–2. Reproduce with `node tests/bot.mjs foreshadow firstBlock behemoth worldOne quarryBlow giantPalm`. Original scope. After R0, E11, L1–2, W1 and S1–2. Enable four slots and gate rewards on campaign kills. Capture 14.5 / 15 / 15.5 / 16 km, the first reveal, the guaranteed item, a mark purchase and equipped successor. Until the next block ships, fall back to legacy encounters beyond released slots and retain the next unearned block.
- **R2 — Second complete block.** Integrated K2, A2, G2, S3, S4, L3, L4 and W2. Reproduce with `node tests/bot.mjs secondBlock worldTwo reedFoes iceMantle serpentWake serpentSets serpentWeapons firstBlock behemoth`.
- **R5 — Fifth complete block.** Integrated K5, A5, G4, S8, S10, L9, L10 and W5. Reproduce with `node tests/bot.mjs fifthBlock fourthBlock worldFive sphinxFeint moonEclipse abyssFoes abyssSets abyssWeapons deepCurrent dawnShield`.
- **R4 — Fourth complete block.** Integrated K4, A4, S6, L7, L8 and W4. Reproduce with `node tests/bot.mjs fourthBlock thirdBlock worldFour golemArcs idolTide kingSets kingWeapons royalGuard`.
- **R3 — Third complete block.** Integrated K3, A3, G3, S5, S7, L5, L6 and W3. Reproduce with `node tests/bot.mjs thirdBlock secondBlock worldThree spiderWeb trollRecovery mountainFoes mountainSets summitWeapons rootChoir threadCutter`.
- **R2–R8 — One PR per block in order.** Require previous R, matching W/A/K and these additions. R2 adds G2, L3–4, S3–4. R3 adds G3, L5–6, S5 and S7. R4 adds L7–8 and S6. R5 adds G4, L9–10, S8 and S10. R6 adds S9 and verifies both Hollow Gaze and W6 remain reachable independently. R7 adds G5 (Ash Wyvern only) and S11. Rotate the Wyvern alongside existing eligible foes and test that no deferred ID can spawn. R8 adds S12. Open regular 1–3 and first weapon at block entry. Verify all four slots, correct Lesser wrap, one new family, its exclusive, moves, death retry and no access to future releases. Check each new enemy has a reachable spawn.
- **R9 — Story ending.** After R8 and W9. At the following slot (30.5 km in an uninterrupted run) resolve the creator's eight seals, grant a guaranteed unowned regular reward or marks, record completion once and restore travel. Test interrupted reveal and returning veteran. No credits loop or save reset.
- **R10 — Endless cycles.** After R9. Repeat the 33-slot schedule automatically, advancing the cycle only on finale victory. Retain unlocks, rotate familiar enemies and add one readable variation per World, such as reversed beat order or a delayed return. Trial +8% HP and +4% damage per cycle against the chapter baseline, avoiding compounding with distance, elite and adaptive multipliers. Bound values for long saves and preserve minimum dodge recovery. Increase marks on harder Lessers and Worlds. Verify two full loops, a late-cycle stress case and eventual signature guarantee. No chosen reruns.
- **R11 — Release audit.** After R10. Verify 13 greater foes, 10 Lesser Colossals, eight World encounters and one finale. Count encounter keys separately from artwork. Confirm the [17-build budget](#approved-creature-budget), shared W6 rig and unchanged access to every shipped opponent. Simulate fresh, max-stat, returning and exhausted-pool saves. Compare matched grounded and flying runs at first, middle and final Worlds. Investigate clear-time gaps over 15%, unavoidable damage or permanently suppressed warnings. Capture the smallest viewport, 390×844, fast speed and reduced effects. Profile peak particles and repeated reveal cleanup against E01. Verify no Practice rewards or targeted rematch paths. Record results, remaining tuning and any regressions here before closing.

## Proposed next steps (one system at a time, not confirmed)

1. Combat feel: weapon trail, enemy telegraphs, packs and the rest of spectacle Phases 2 and 3 (Phase 1 impact and sound is built; see Proposed).
2. Mini-boss and respec loop: verify a boss is only beatable after a stat rebuild.
3. Confirm the Proposed items above so they can move to Decided.

4. Combat spectacle (draft plan, updated after owner interview; not yet confirmed as a whole): see `superpowers/specs/2026-12-18-combat-spectacle-design.md`. Auto-combat must be visually striking (impact, choreography, camera).
5. Stat tree: unlock engine built (see Proposed). Crit damage, regen, walk speed, XP and special-move firing are wired (tested 2026-12-18); next: tune the table. See `superpowers/specs/2026-12-18-stat-tree-design.md`.

6. Engagement scope (owner picks, 2026-12-18, proposed): the combat-spectacle build order now covers impact effects, death and crit pops, sound, dash-and-combo, squash and stretch, camera punch and slow-mo, dust and speed lines, XP pop (no coins) and a thin XP bar under the health bar, new-record flash and 100 m milestone toasts. Packs, special moves, bestiary, quests, gold, gear drops, rebirth and daily or offline rewards are not in scope yet. Research notes (idle-game retention, game feel) informed the list; see the spec.

Features are being discussed in a separate planning chat; nothing here is added to Decided until confirmed.

## Open

**Dungeon music** (see the [plan](#dungeon-music-plan))

- [ ] **Reference track.** The owner linked https://youtu.be/0iAL29pwpcY. It could not be opened or heard, so nothing about it is known or used. The plan rests only on "dark dungeon synth". What do you like about it: speed, instruments or mood?
- [ ] **Opening mood.** How dark may the first region sound, given the bright, approachable start?
- [ ] Still open from step 4d: a music volume slider, hand-tuned World Colossal themes and music in Practice.

**Region rework** (see the [plan](#region-rework-plan))

- [ ] **1. Retire GAME-07a, 07b, 08 and 09?** They tune and check the old scaling. Needed before REG-00. They stay on the board until the owner confirms.
- [ ] **2. Random ±10% health and damage.** "Fixed stats" suggests dropping it, but [Randomisation](#randomisation) says enemy attributes vary where practical. Needed before REG-00.
- [ ] **3. Chapters against regions.** Fifteen chapter bosses are live every 500 m from 14.5 km, with foreshadowing from 12 km. That now falls inside regions 5–9. Greater enemies, marks, chapter gear and eight specials also depend on chapter wins. Options: (a) move the chapter to after region 9, (b) make chapter bosses the gates or mini-bosses of regions 6–9, (c) keep both on the same road. Also decide whether the planned R10 endless cycles give way to ranks.
- [ ] **4. Which step between regions?** The smoothed table (×2.5 health) or something gentler. It makes regions 2–8 softer than today.
- [ ] **5. Hero XP pace.** Owner not sure. Is the proposed rising XP per region right, and how many levels should a region give?
- [ ] **6. Art pause.** The full plan needs 22 new enemies and 13 new areas, but art and new creatures are paused. Should REG-05 to 07 wait, or be an exception? Regions 1–2 can be tested with existing art. The large creature redraws also compete for the same time.
- [ ] **7. Early wall.** Decided on 2026-12-21: a hero with nothing equipped hits a wall near 1 km. The first gate is at 2 km. Should the mini-boss at 1 km be that wall?
- [ ] **8. Early giant.** Is it fine that Dusk Wyrm moves from 1 km to 13 km, or should region 1 keep a towering boss? "Bosses grow with distance" also means resizing the moved bosses.
- [ ] **9. Large area foes.** They are boss rigs at field size and show a boss before its fight. Keep them only where a region has no greater enemy?
- [ ] **10. Gear perks and trials.** Second Breath and Brace were measured against the old curve, as was the equipment audit. Re-measure after REG-04 or keep the results?
- [ ] **11. Area modifiers and Blood Moon.** Do Chill, Mire, Burn and Eclipse cover a whole region, one area or nothing? Blood Moon also raises health (×1.3) and damage (×1.2). Is that allowed with fixed stats? The same goes for swarm copies at 30% health.
- [ ] **12. Percentage hits.** Heavies and bruisers hit for a share of the hero's max HP, so they scale with the hero. Keep them as skill checks?

**Everything else**

- Endgame tuning after playtests — confirm chapter gates, power budgets, purchase prices, signature guarantee interval and endless difficulty curve against E01 and R11. Scope and controls are decided.

- [ ] **Improve visual combat and impact.** Develop clearer visual feedback for hits and attacks, including brief impact frames, hit pauses, strong hit flashes or effects, and readable anticipation and follow-through. Special moves should feel distinct and dynamic, with the hero leaping into the air before a dramatic strike and landing impact. Keep effects readable on a portrait phone screen and consistent with the rigged character art.
- [ ] **Research the opening hook and return loop.** Compare the first minute of three mobile auto-battlers. Note when players make their first choice and see it pay off. Watch new players try Onward and identify the first exciting moment and where attention drops. Propose two experiments, such as an early upgrade with a visible impact on the next fight or a preview of the next boss. Measure how many players continue to the next fight and return the next day.

- Further gear progression
- Enemy progression
- Bosses
- [ ] **Difficulty.** All eight plan steps are built with the plan's proposed answers (owner asked to build them all, 2026-12-19); see Proposed, "Difficulty scaling plan". Still to confirm in hands-on play, so they stay Proposed: (a) how far the maxed hero may out-scale content (the plan proposes at most ~3x damage over a good build), (b) whether bosses and elites may scale with hero power (the plan proposes a mild adaptive factor), (c) whether unblockable boss attacks that only DODGE avoids are acceptable, (d) whether biomes carry stat-punishing modifiers, (e) what happens after the 7 km loop. **Settled 2026-12-22** by [fixed stats and regions](#regions-and-fixed-enemy-stats): strong builds may one-hit a region (a), no scaling with hero power (b), and ranks after the last region (e).
- Inventory / UI
- [ ] **TODO — Make gear choices matter.** Decide what trade-offs weapons and armour should offer beyond appearance and flight. Compare unique attack patterns, passive abilities and stat bonuses against the existing stat tree. Prototype two loadouts that favour different encounters before committing to a system. See Combat variety (Proposed) for the weapon move-set idea.
- [x] **Interactive combat**: resolved 2026-12-19. The owner chose manual combat: an ATTACK button with tap combos, a DODGE button and tap-to-fire special moves in the STATS list (see Decided and Proposed).
- [ ] **Biomes by distance.** Largely settled 2026-12-22: areas follow [regions](#regions-and-fixed-enemy-stats) in order and carry their own enemies. Drops per area are still open. Twelve biomes change every 120 m (see World prototype). Still to decide: whether biomes should unlock by distance instead of looping, whether enemies and drops change per biome, and how the world rig's parts support it.
- Engine (staying web-based for now)
- Monetisation

## Change log
- 2026-12-22 Planned dark dungeon synth music, documentation only. Added the owner's [decisions](#dungeon-music), a proposed [plan](#dungeon-music-plan) with nine region palettes and five [MUS tickets](#dungeon-music-queue).
- 2026-12-22 Planned the difficulty rework, documentation only. Recorded the owner's decisions on [fixed enemy stats and regions](#regions-and-fixed-enemy-stats), added the proposed [region plan](#region-rework-plan), 30 [REG tickets](#region-rework-queue) and 12 open questions. Marked adaptive scaling and route tiers as superseded, and GAME-07a, 07b, 08 and 09 as proposed superseded.
- GAME-06b Compared two trial armour perks, Second Breath and Brace, with the new `perkTrial` scenario. Added two armour hooks (`finStamina`, `heavyTaken`) that no shipped piece uses, so normal play is unchanged. See [GAME-06b trial perks](#game-06b-trial-perks).
- GAME-04d Added the fixture-only grave edge marker (Proposed) and shortened the auto-spend death message, which was clipped on a 390 px phone, to "You fell! Points spent: see STATS". Passed graveMarker, graveRecovery, death and smoke.
- GAME-03b The ATTACK bar now marks the next swing's cost and reads ready, exhausted or free, and DODGE dims while it cannot be used. No cost changes. Added the `staminaHud` scenario. The look is under Proposed.
- GAME-06a Audited gear and stats with the new `gearAudit` scenario. Found that attack intervals have no effect, defence cannot reduce horror boss damage, adaptive scaling returns most offence gains and many pieces are exact twins. See the [equipment audit](#game-06a-equipment-audit). No balance changes.
- GAME-04c Death now buries the worn gear and sends the hero back 500 m instead of 50 m. The death message names the grave's distance. Passed graveRecovery with real boss and field deaths, stacked graves, a pending chapter boss and a reload after each. A build from before GAME-04a opened the same save and could wear the buried gear.
- GAME-05b Each area now sends its own large foe, alone, once per 100 m from 100 m to 12 km (`AREA_SIGNATURE`, `spawnSignature`). It uses existing legacy boss rigs at field size. Compared with 150 m, which skipped 20 of 100 area visits. Mapping, size and cadence are a [Proposed trial](#game-05b-large-area-foes-proposed-trial). Bosses, Blood Moon, the opening and chapters keep priority. Added the `signatures` scenario.
- GAME-05a Ordinary enemies now come from the current biome's own set of existing rigs (`AREA_FOES` in [enemies.js](../src/game/enemies.js); lineups are a Proposed trial). Unlock distances, wave sizes, spawn gaps, the opening, bosses, field foes and swarms (still one shared list) are unchanged. An area with nothing unlocked uses the whole pool. Added the `areas` scenario.
- GAME-02 sorts locked moves and stats by the points still needed, shows that cost, and keeps the scroll and the pressed button in place when a list change adds or removes rows (a new unlock no longer jumps to the top).
- GAME-04b Added grave recovery. Reaching or passing a marker opens every grave there in one save, before a boss at the same crossing locks the lane. The backup stays on and recovered pieces are marked NEW in GEAR. A death past a crossing whose boss is still due is also marked at the crossing. Nothing creates graves in live play until GAME-04c. Passed graveRecovery, including real reloads.
- GAME-04a Added the inactive grave save. `S.graves` holds `{id, dist, gear:["slot|piece"]}`, `S.graveId` the last id issued and `S.backup` the last piece swapped out per slot. Graves only reserve gear and ownership never changes, so older builds still see every piece. Reserved gear cannot be worn, bought or dropped. Free kit pieces stay on, so a starter-only death leaves no grave. A boss death is marked at its crossing. Live death still costs 50 m. Passed graveSave.
- GAME-03a added the learned Flurry special. `attackCost()` returns zero during its window, so the bar, disabled state, combo and spend agree and weapon discounts cannot go below zero. Wind streaks and a draining ring at the feet show the time left. Death or unlearning ends it. Added the `flurry` bot scenario. Values are under Proposed.
- ART-06 compared the three pilots against R5 at 390×844 and recorded pose, contrast, memory and renderer CPU measurements in the rig guide. Shared shape helpers now live in [vec.py](../rig/tools/vec.py). A disposable Hydra rebuild reproduced the same SVG hash, parsed rig and pixels for all 21 parts. No shipped art or combat changes.
- ART-03 rebuilt [The Colossus](../rig/characters/the_colossus/rig.json). The foot, knuckles, jaw and hanging heart move on the combat clock. The same joint transforms place the warning, strike and spark. Damaged parts persist into the collapse. The four close views held 36.2, 47.5, 45.2 and 34.1 MiB in closeLayers. At 390×844, worldOne checked joint continuity and contact. Samurai, Thorn Lance, Gatebreaker, Glacier Tomb and Noonfall dealt damage in every phase on foot and in flight with both effects settings. At maximum reach a giant blade can still miss one of its alternating openers.
- Planning only. Added motion-only tickets ART-72 to 74 and wrapped up the session.
- Planning only. Owner limited art rebuilds to bosses and mini bosses; 16 human-sized tickets dropped.
- ART-05 rebuilt Frost Wyrm as 22 jointed parts with authored close-up art. Tail rake, frost breath, stagger, flinch and defeat now move the joints during focused fights (`wyrmPose` in `effects.js`), replacing the frozen pose and the detached tail cutout. Frost climbs the throat with the charge and falls off on a stagger. Timing, damage, contact points, rewards and saves are unchanged. The `behemoth` scenario checks that a stagger clears frost. Fixed a validator crash on real close layers.
- Kept the Reed Hydra drawing script and shape helpers for reuse (owner). ART-06 should move the shared helpers into `rig/tools/`.
- Planning only. Audited all 75 enemies against the art detail standard. 27 already had tickets, 5 fit and 43 do not. Added ART-32 to ART-71 at the back of the active queue.
- ART-04 rebuilt the [Reed Hydra](../rig/characters/reed_hydra/rig.json) from 21 jointed parts and passed the design gate. A tall reed-crowned neck and a stout shovel-jawed neck now take turns to coil, whip, bite and recoil, and the far neck crosses in front as it strikes. The resting head tracks the hero. It flinches when hit, relaxes from an interrupted bite and collapses when defeated. Each bite lands once, on the same beat as before. Attack timing, damage, spacing and saves are unchanged. Other rigs can use the same optional keyed poses.
- Planning only. Owner approved the pilot creature art and made it the standard for all enemy art.
- The design gate now measures close-up layers and phase swaps as the game draws them. Changed close art or swaps make an inspection stale, and the crop reports the coarsest layer from its real pixels, overlays included. Limits, legacy exemptions and runtime are unchanged.
- ART-00c blocks assembly and validation of new or changed large rigs until measured limits, detail gain over the R5 art at phone size and a hash-bound image inspection all pass. 54 unchanged legacy rigs are exempt with a warning. No runtime or art change.
- Planning only. Added the unlimited endgame: caps lift once all stats and moves are maxed, and enemies scale without limit.
- GAME-01b Contact is sampled on the game clock for enemy weapons, limbs and projectiles and for the hero's swings, never from the last drawn frame. A limb that visibly misses now deals no damage. Published the [timing contract](#two-agent-ticket-board) and the `contactClock` scenario. Over seeds 17, 23 and 41 dodging runs end at about the same distance (runDodge 546–552 m before, 561–569 m now). Attack-only runs fall a little sooner (303–351 m before, 235–305 m now). Short-reach foes at the back of a pile sometimes whiff, limbs included. Retune under GAME-07a.
- GAME-01a Dodge protection now lasts the whole visible 0.4 s hop. A blow due mid-dodge resolves at once, so it cannot land after the hop back, and a meteor cast no longer freezes the dodge. Success gives one label, refund and afterimage (outline with reduced effects). Added the `dodgeWindow` scenario. A frame-perfect dodge bot now goes further (seed 17 runDodge 430 to 546 m, runBoth died at 1,633 m, now survives 2,200 m); retune under GAME-07a.
- Added three giant swords, Gatebreaker, Glacier Tomb and Noonfall, as Legendary boss drops (Proposed, see [Rare gear and flight](#rare-gear-and-flight)). Existing move classes and stat budget. Giant blades stop at the ground on a downswing. Passed giantSwords and a frame-by-frame look at 390×844.
- Planning only. Owner restored all 14 deferred redraws and asked for a few giant swords. New creatures stay paused.
- ART-02 added optional close-up art, per-phase part swaps and capped loading for colossal creatures. A temporary Colossus [fixture](../rig/reviews/art-02.jpg) shows crisp phase 1 and 2 crops and damage kept in the reveal. It held 22.5 MB of a 48 MB cap and returned to zero after each of 12 retries. No shipped rig uses it yet.
- ART-01 added optional parented creature joints, repeatable pose and strike-point sampling, and a Studio pose hold with joint markers on both fighters. The validator rejects cycles and disconnected pivots. All 75 shipped enemies keep identical pose matrices, strike reach and measured points. No shipped rig uses parents yet.
- Planning only. Owner made more enemy art detail a priority.
- Planning only. Owner paused new enemies: G5, W6–W9 and R6–R11 deferred. Existing creature art continues.
- Approved the [17-build creature budget](#approved-creature-budget). Deferred 14 redraws and two future field foes. W6 reuses Hollow Gaze. Kept the generation checks, gameplay queue, progression and existing roster intact.
- GAME-00 Measured five independent seed-17 campaign runs at 30 Hz through first death. Fully painted runBasic matched the paint-skipping replay exactly. Recorded hits, avoided beats, low stamina taps, equipment changes, area composition and boss timing. No gameplay changes.
- ART-00b added deterministic neutral stills, silhouette overlap, surviving contrast by region and staged camera crops. Inspected 54 large rigs and 36 chapter views. Three near-identical pairs were flagged at 94% overlap. These are diagnostic warnings.
- ART-00 captured 63 portrait states across 27 opponents and measured four pinned comparison rigs. No runtime change.
- Planning only. Split the R5 follow-up into two [independently mergeable queues](#two-agent-ticket-board). Added the [large enemy generation standard](../rig/OUTLINE.md#large-enemy-design-standard). Automated validation remains planned.
- Planning after PR #200. Reconciled R5 progress, linked the [playtest response](#playtest-response) and scoped the [full enemy and boss art rework](#full-enemy-and-boss-art-rework). No game changes.
- R5 After the sixteenth win, open Deepwatch, Voidwalker, Leviathan and Reef Hook, the abyss foes (Reef Widow, Lantern Eel, Astral Ram) as the field pool, and the crossings at 22.5–24 km: Solar Sphinx, one legacy boss, Hollow Moon and the Abyssal One. Dawn Shield becomes learnable after the seventeenth win and Deep Current after the twentieth. Added fifthBlock (entry gates, every field foe reachable, no spoilers, death retry at the sphinx, four victories, guaranteed regular, mark purchase, saved successor, move gates, fallback at 24.5 km), moved the fallback check out of fourthBlock and verified the 22.5 km handoff there and in a 390×844 capture. Staged checks in the block-5 tests now assert registration and locked gates.
- S10 Dawn Shield (after 17 clears, Guard 8) lasts 4 s (+0.5 s per rank). A quarter of the damage the hero deals becomes guard, capped at 15% of max HP (+3% per rank). Guard soaks incoming hits before HP, after dodge, Ice Mantle, Royal Guard and parry checks. Guard never becomes HP, soaked damage builds nothing back, and unspent guard fades on expiry or death. A recast refreshes the time and keeps the guard already built. Passed dawnShield (gate, prerequisite, build to cap with HP unchanged, soak, overflow, no heal while idle, refresh, expiry, death, respec), plus deepCurrent, royalGuard, iceMantle, rootChoir, statTree, death, stamina, kingWeapons, abyssSets, smoke and 390×844 captures.
- S8 Deep Current (after 20 clears, Serpent Wake 3) bursts a water column under the front foe: the nearest foe on the lane, whatever its list order, grounded or flying. One hit at 2.6× damage, +30% per rank. The column rises from the road past a flying foe's body. Passed deepCurrent (gate, prerequisite, a flyer in front of a grounded foe listed first, empty lane, respec), plus royalGuard, iceMantle, rootChoir, threadCutter, serpentWake, giantPalm, quarryBlow, statTree, death, smoke and a 390×844 capture.
- W5 Staged the Abyssal One (100 hero heights, 24 km) for R5. A low sonar ping opens every cast and ripples run under the unchanged stage. Above 60% the anchored tentacle is the target: four suckers close in order before a lash, alternating with an interruptible ink jet whose ink leaves early and reaches the hero on the beat. At 60% the second limb is the target: two offset plants a second apart. At 25% the surfaced eye is the target: a surge rolls in, alternating with an interruptible whirlpool that contracts on the hero's own spot and only its final pulse deals damage. Ink in flight survives the limb swap and resolves once; it resolves where a dodge began so a timed dodge clears it. On defeat the sea drains in screen space to show the body on the ocean floor. Passed worldFive (all three phases with and without reduced effects, interrupts, contact plane, safe reveal with drain, ink through a limb swap hit once and dodged once, whirlpool with no hero movement hit idle and dodged standing), plus worldOne–worldFour, behemoth, colossal, musicLogic, contacts, schedule, fourthBlock, smoke, rig validation and 390×844 captures.
- L10 Staged the Hollow Moon (44 hero heights, 23.5 km) for R5. Phase one exposes the planted shard: a shard falls on the hero's shadow. Phase two exposes the lens: an eclipse darkens the lane, then a lens flare beam crosses it, as two beats under the Lesser rule. The dark and the flare are clipped below the HUD rows (screen y 96) and fade in under them, so the bars and the attack cue never wash out. Passed moonEclipse with muted labels and strikes, dodges on every beat, an undodged hit and an unchanged HUD pixel check (shown to fail without the clip), plus sphinxFeint, behemoth, worldFour, golemArcs, idolTide, colossal, contacts, schedule, fourthBlock, smoke, rig validation and 390×844 captures.
- L9 Staged the Solar Sphinx (44 hero heights, 22.5 km) for R5. Phase one exposes the front paw: the paw lifts as a feint with no ring, sound or damage, then the real swipe sweeps in with a closing ring. Phase two exposes the braided chin: a sun charge gathers, then a horizontal beam, as two beats under the Lesser rule. The closing ground ring is now hidden during any feint, so the Eternal King's false lift also shows none. Passed sphinxFeint with muted labels and strikes, ring and damage checks mid feint, dodges on every beat and an undodged beam, plus behemoth, worldFour, golemArcs, idolTide, colossal, contacts, schedule, fourthBlock, smoke, rig validation and 390×844 captures.
- G4 Staged Reef Widow, Lantern Eel and Astral Ram for R5 at 6.1–6.7 hero heights, recoloured from the G2 donors. The widow tightens two coils during the windup and a finisher or special staggers it before the hook; the eel's lure flashes once before a damage pulse; the ram lowers its horns, then rushes 70 px past its stance, so stepping back alone does not clear it. Passed abyssFoes with hit, dodge, miss, step-back and recovery beside a second attacker, plus mountainFoes, reedFoes, greater, contacts, colossal, schedule, fourthBlock, smoke, rig validation and portrait checks.
- K5 Reef Hook is a close slash with a 12% shorter interval and 5% less damage. Trench Fork's finisher adds two prong strikes of 30% on the same foe (−10% damage). Undertow Axe's finisher draws the hero out of ordinary hits for 0.35 s, while heavies still need a dodge (12% slower). Held for R5. Verified abyssWeapons with miss cost, no spill, prong ratio, undertow against normal and heavy hits, interrupt and reach, plus kingWeapons, summitWeapons, serpentWeapons, quarryWeapons, stamina, gear, contacts, rarities, purchases, fourthBlock, smoke, rig assembly, validation and 390×844 idle and strike captures with a shield.
- A5 Six independent Abyssal One sets staged for R5: Deepwatch takes 15% less from heavies, Voidwalker restores 10 more stamina on a dodge, Leviathan adds 15% against bosses, Abyssal heals 5% of hit damage capped at 2% max HP per hit and Trench Warden halves the next normal hit within 3 s of a finisher. Void Sovereign opens a dark disc: basic hits store 25% of their damage up to twice base damage, released once as a pulse shared across the living foes on natural expiry. Death, gear change or an empty battlefield discards the store. Verified abyssSets, kingSets, mountainSets, serpentSets, titanSets, forms, gear, rarities, purchases, chapterRewards, armourMotion, fourthBlock, royalGuard, stamina, smoke, rig assembly, validation and 390×844 portraits with a mixed helmet and the disc form.
- R4 After the twelfth win, open Crown Guard, Bannerlord, Thousand Blades and Guard Sword, and the crossings at 20.5–22 km: Thunder Golem, one legacy boss, Drowned Idol and Eternal King. Royal Guard becomes learnable after the sixteenth. The mountain foes remain the field pool until G4. Moved the fallback check to fourthBlock (now at 22.5 km) and verified the 20.5 km handoff in thirdBlock and in a 390×844 capture.
- Design only, no code: playtest notes from the 2026-12-21 playthrough (gravestone death, dodge bug, early-game wall at ~1,000 m, flurry move, move list order, area enemy sets) recorded in [playtest-notes-2026-12-21.md](playtest-notes-2026-12-21.md).
- S6 Royal Guard (after 16 clears, Shield Charge 3) raises a gold crest for 3–5 s. The next normal hit deals nothing and one counter of 2–3.6× damage lands on its source. Dodges and heavies leave it standing, a recast refreshes without stacking, and death or expiry clears it. The counter is direct damage, so it never re-enters a strike, spends a form charge, opens a counter window or triggers a second guard. Passed royalGuard with locked, learned, respec, rejected recast, dodge, heavy, lethal counter, sourceless hit and expiry, plus iceMantle, rootChoir, threadCutter, statTree, forms, kingWeapons, kingSets, death, stamina, smoke and 390×844 captures of the crest and counter.
- W4 Staged the 100× Eternal King for R4. A bell rings as the crossguard rises and the blade falls on the marked shadow; strike the planted blade between cuts. At 70% the signet glows before a decree that alternates dodge and interrupt. At 35% the crown reaches road level: dodge the gauntlet, wait through a false lift with no ring, sound or damage, then dodge the marked backswing. The crown splits with a bell as the throne comes into view. Passed worldFour in normal and reduced effects with ground and flight, including a muted-cue and no-dodge check through the false lift, plus worldThree, worldTwo, worldOne, behemoth, colossal, musicLogic, contacts, schedule, thirdBlock, smoke, rig validation and portrait phases and reveal.
- L8 Staged the 44× Drowned Idol for R4. A rusted anchor falls on the hero's shadow, then the chain ring on the road takes over at half health with a chain lash and a tide pulse, both rolling in from the right along the road. The ground line, hero footing and stage focus never move. Passed idolTide with frame-stepped dodges through both phases and a fixed-ground check every frame, an undodged tide, golemArcs, behemoth with repeat XP and reduced effects, colossal, contacts, schedule, trollRecovery, thirdBlock, smoke, rig validation and portrait phases and reveal.
- L7 Staged the 40× Thunder Golem for R4. A rod planted in the road calls a sky bolt, then the storm core in its chest takes over at half health with two chained arcs from offset points in the sky. Each bolt thickens toward its beat and a ring tightens on the hero, so the timing reads with sound off. Passed golemArcs with frame-stepped dodges through both phases while muted, an undodged arc, behemoth with repeat XP and reduced effects, colossal, contacts, schedule, trollRecovery, spiderWeb, worldThree, thirdBlock, smoke, rig validation and portrait phases and reveal.
- K4 Guard Sword parries ordinary hits for 25% and primes a counter (−8% damage; heavies ignore it), Regent Halberd's finisher sweeps every other foe within reach for 30% (15% slower) and Crown Splitter adds 40% against a lone foe (10% slower). Held for R4. Verified kingWeapons with miss cost, sweep limit, interrupt, shield overlap and reach, plus summitWeapons, serpentWeapons, quarryWeapons, kingSets, stamina, gear, contacts, rarities, purchases, thirdBlock, smoke, rig assembly, validation and 390×844 idle and strike captures with a shield.
- A4 Six independent Eternal King sets staged for R4: Crown Guard takes 10% less from ordinary hits, Bannerlord adds 15% from the third connected hit, Thousand Blades calls one 30% blade on each finisher, Undying King heals 50% more below 35% HP and Royal Ascendant adds 20% to crits. Last Dynasty raises a spectral court: the next three connected basic attacks each call one soldier for 50%, misses and kills spend none, a recast refreshes without stacking and death clears it. Verified kingSets, mountainSets, serpentSets, titanSets, forms, gear, rarities, purchases, chapterRewards, armourMotion, thirdBlock, iceMantle, stamina, smoke, rig assembly, validation and 390×844 portraits with a mixed helmet and the court form.
- R3 After the eighth win, open the mountain foes, Rootbound, Mosswing, Fault Knight and Bark Maul, and the crossings at 18.5–20 km: Abyssal Spider, one legacy boss, Mountain Troll and Living Mountain. Moved the fallback check to thirdBlock (now at 20.5 km) and verified the 18.5 km handoff in secondBlock.
- S7 Thread Cutter opens after the L5 clear (9 slots) with Whirlwind 3. Two crossing arcs hit every living foe exactly twice at any rank; an interruptible cast is staggered once by the cast itself, never by the arcs. Passed threadCutter, rootChoir, statTree, serpentWake, giantPalm, Studio rebuild and a portrait cast. Also recorded the S5 status that missed its own merge.
- S5 Root Choir opens after the W3 clear (12 slots) with Recovery 4. It heals three pulses of 6% max HP (+1.5% per rank) 0.6 s apart on the game clock, clamps to max HP, restarts on recast and clears on death. Passed rootChoir, statTree, iceMantle, forms, smoke, Studio rebuild and a portrait cast.
- W3 Staged the 90× Living Mountain for R3. A root-covered thumb takes the falling slab under decorative pebbles, the fault line at 65% alternates a dodged eruption with an interruptible fissure, and the cracked chin at 30% drops two rocks with separate shadows. Birds scatter on the first cast and a low stone choir sounds on each cast, silent in the reveal. The biome is never changed, so nothing needs restoring. Passed worldThree in normal and reduced effects with ground and flight, worldTwo, behemoth, colossal, musicLogic, smoke, rig validation and portrait phases and reveal.
- L6 Staged the 36× Mountain Troll for R3. The club slam falls from above, then the elbow takes over at half health with an elbow drive from the right and a backswing from the left. Every beat leaves 1.08 s or more before the next and 0.78 s recovery, so a dodge is ready again for each. Passed trollRecovery with frame-stepped dodges through both phases, behemoth with repeat XP and reduced effects, spiderWeb, colossal, contacts, schedule, smoke, rig validation and portrait phases and reveal.
- L5 Staged the 30× Abyssal Spider for R3. The needle leg opens, then the fang takes over at half health with a double bite whose second beat stays dangerous after the first is dodged. A landed needle webs the lane for 1.6 s and pauses stamina recovery; dodge always answers and the web clears on defeat and death. Passed spiderWeb, behemoth with repeat XP and reduced effects, colossal, contacts, schedule, stamina, death, smoke, rig validation and portrait phases and reveal.
- G3 Staged Thorn Elder, Crown Sentinel and Bronze Herald for R3 at 5.8–6.4 hero heights, recoloured from the G1 donors. The bud opens for the windup and a finisher or special staggers it; the sentinel swings a damage-free feint before the real chop; the herald blocks with a raised shield until it drops for the bash. Passed mountainFoes with hit, dodge, miss and recovery beside a second attacker, plus reedFoes, greater, contacts, colossal, schedule, smoke, rig validation and portrait checks.
- A3 Six independent Living Mountain sets staged for R3: Rootbound regeneration, Mosswing healing, Fault Knight finishers, Cloudpeak elite damage, Earthshaker finisher splash and the Living Fortress ward. A dodge keeps the ward, the first landed heavy spends it at 40% damage and sends one shockwave back, and a second heavy in the same pack lands in full. Verified mountainSets, serpentSets, titanSets, forms, gear, rarities, purchases, chapterRewards, armourMotion, iceMantle, stamina, smoke, secondBlock, rig assembly, validation and 390×844 portraits with a mixed helmet.
- K3 Bark Maul staggers ordinary attacks, Thorn Spear pierces two followers and Summit Edge boosts finishers. Held for R3. Verified rig assembly, validation, gameplay, Studio, summitWeapons, serpentWeapons and secondBlock. See Agent handoff after K3 for remaining scope.
- R2 After W1, open the Reed foes, first four offers and four new crossings. All 48 Chromium cases passed at seed 17. Inspected portrait encounters, reveal and equipped Sky Leviathan. Moved pickup messages below the boss cue and verified both on screen. The accelerated test covers progression and contact, with natural pacing still to measure.
- W2 The planted coil of [Frost Wyrm](../rig/characters/frost_wyrm/rig.json) supports a long neck while the tail unwinds separately. The 82× Serpent uses three stationary targets in sequence. Passed poses, validation, Studio, portrait reveals, worldTwo, worldOne, behemoth and firstBlock.
- L4 The broad stance of [Stone Giant](../rig/characters/stone_giant/rig.json) keeps both heels planted beneath separate fist pivots. Tested both 39× phases, stagger, delayed hit cancellation, repeat XP, reduced effects, rig validation, pose sheet, Studio and portrait play.
- L3 The [Reed Hydra](../rig/characters/reed_hydra/rig.json) shows how a coiled base can support a raised neck. Frost Wyrm uses that stance at 32× scale with a tail to jaw handoff. Passed assembly, validation, poses, Studio, portrait phases, behemoth and worldOne including stagger and repeat XP.
- G2 Staged three greater encounters for R2. Alternating necks, a long bow draw and two hoof beats give separate dodge cues. Passed reedFoes and greater with close, dodge, miss and recovery cases, rig validation and portrait checks.
- S4 Bulwark 4 and L3 open a two to four second shield. Dodges preserve it, heavy attacks bypass it and recasts refresh a single charge. Passed iceMantle, serpentWake, forms, validation and both phone previews.
- S3 W2 plus Shockwave 4 opens a two-pass special. Return damage follows the original targets on their combat clocks. Passed serpentWake, giantPalm, rig validation and game and Studio phone previews.
- A2 Six independent sets staged for R2. Verified costs, protection, counters, one venom strike after a dodge, rig validation, phone portraits, Studio, Titan sets and the first live block.
- K2 Scale Knife opens for 12 stamina, Fang Pike stings the original target and Coil Saber returns on a finisher. Held for R2. Verified assembly, validation, portrait shield and weapon renders, Studio Moves, serpentWeapons, quarryWeapons, stamina, firstBlock and smoke.
- S1fix A plated second target behind a smaller foe exposed a missing special move variable in lance follow-through. Reproduced the exception in quarryWeapons, restored normal piercing wear and verified quarryWeapons, quarryBlow and firstBlock at 390×844.
- R1 Registered Iron Behemoth, Dusk Wyrm, Stone Giant and The Colossus from 14.5 to 16 km. Verified 41 Chromium scenarios across runs, including reruns of two corrected gear fixtures. Reviewed all four portrait encounters, defeat reveal, Worldbreaker drop, Titan purchase and equipped successor. See firstBlock for simulated crossings with real attack contact and accelerated victories. Later slots remain pending.
- W1 The 64× warrior uses an ankle, knuckles, jaw and heart with distinct warnings and a rear-heel fall. Long forearms and heavy knuckles draw on [gorilla anatomy](https://nationalzoo.si.edu/animals/western-lowland-gorilla). Verified rig assembly, validation, poses, Studio, all portrait phases and fall, worldOne with ground and flight, behemoth, colossal, contacts, musicLogic and smoke. Held for R1.
- S2 Learn the five-rank lane slam with Shockwave 3 after W1. Verified one hit per living foe, no later arrivals, one form, cooldown, empty cast and respec. Assembly, validation, portrait gameplay, Studio Moves, giantPalm, quarryBlow, forms and smoke passed.
- S1 Added a five-rank move after L1 with Sunder 3, triple plate wear and a single health hit. Verified assembly, validation, Studio Moves, portrait UI, quarryBlow, statTree, chapterSave, forms and smoke. Waiting on R1 for the campaign clear.
- L2 Stone Giant uses a 28× silhouette, a growing landing shadow and a wrist handoff. The long arms and curled grasp follow [orangutan anatomy](https://nationalzoo.si.edu/animals/orangutan). Held for R1. Verified assembly, validation, pose sheet, Studio, portrait phases, behemoth with repeat XP, schedule and smoke.
- L1 Iron Behemoth uses a 24× cropped rig, plated ankle, jammed knee, twin hammer rings and a full defeat reveal. Inspired by the broad shoulders and long forelimbs of [gorillas](https://nationalzoo.si.edu/animals/western-lowland-gorilla). Held for R1. Verified assembly, validation, pose sheet, Studio, portrait phases, repeat XP, behemoth, greater, colossal, schedule, boundaries and smoke.
- R0 After Frost Harrow, the first eligible ordinary wave in each 100 m band becomes a solitary greater foe. Footprints, Titan, Ancient Titan, Runic Ascendant and Quarry Blade open at 12 km. Verified 11999/12000 m, legacy priority, four unique drops, grounded ownership, gear and rewards, schedule, smoke, portrait gameplay and World Studio, all 12 biome joins and world assembly.
- G1 Added three field rigs at 5.36–5.74 hero heights with a raised pick, twin chimes and a breath cone. Excluded from ordinary rolls pending R0. Verified rig assembly and validation, portrait tells and contacts, Studio Moves, greater, smoke, contacts, colossal and schedule.
- A1 Added Titan through Primordial Giant as separate sets, including two automatic flight options. Campaign availability waits for R0 and R1. Verified rig assembly, validation, Studio Moves, portrait renders, titanSets, forms, purchases, chapterRewards, rarities, gear and smoke.
- K1 Complete behind release gates. Quarry Blade, Pillar Lance and Fault Axe use modular grip assets. Verified longer lance reach, misses, plate-only axe cleave, three-hit profiles, shield clearance, Studio and phone previews. Assembly and validation passed.
- E11 Added hidden unrevealed chapter cards, a rig portrait on victory, collection status and automatic return guidance. Checked discovery, chapterRewards, schedule, smoke and 390×844 layout. No boss picker.
- E10 Added mark prices, source and balance, deliberate purchase review and duplicate checks. First affordable four-mark choice follows two Lessers and W1 at 16 km on the trial route. Verified purchases, chapterRewards, gear, smoke and portrait offers.
- E09 Added guaranteed family rewards, independent fifth-win signature protection, marks and visual-only pickup replay. Tested chapterRewards, schedule, rarities, chapterSave and smoke. No live sources enabled yet.
- E08 Added a four-second encounter-local rig projection and single-use finisher echo for signature testing. Verified forms, contacts, armourMotion and colossal, rig build and validation, and a portrait fixture. Individual signature art and perks belong to A1–A8.
- E07 Added tier labels, distinct frames, drop rays and bounded slot stats. Chapter pieces use independent ownership and never enter distance rolls. Verified rarities, gear, saves, smoke and portrait cards with temporary registrations.
- E06 Wing motion follows strikes, dodges and specials. Grounded armour finishers fracture the lane. Verified at 390×844 with armourMotion, boundaries, stamina, gear, contacts and smoke. Rebuilt and validated rigs and reviewed the Aether Seraph combo in Moves.
- E05 Chapter rigs can provide a colossal array of descending HP fractions (at), exposed rig point (point) and ritual family (pattern). Tested with a 7x Ogre Brute fixture only. Colossal, contacts, smoke and dragon passed at 390×844, including pause, fast play, interrupts and reduced effects. Rig build and validation passed.
- E04 Added one active rig point with stable weapon reach and shared boss health. Chromium contacts and smoke passed, including the five-hit handoff. Reassembled and validated rigs and checked the Moves preview at 390×844.
- E03 Added gated slots with retry, legacy rotation, Blood Moon deferral and victory tracking. R1 subsequently registered the first block. All 18 Chromium scenarios passed across runs including a corrected fixture rerun of schedule.
- E02 Campaign saves now track completed slots and the pending crossing. Milestones and cycle derive from victories. No new spawns. Chromium passed chapterSave, boundaries, saves, death and smoke including Practice isolation.
- E01 verified campaign boundaries and flight. Corrected stale 100 m death test to the shipped 50 m penalty.
- Endgame expansion approved and split into agent-sized delivery tickets. Planning only. No implementation started.
- Boss armour plate (2026-12-20, step 5b): half damage until a plate worth 25% of max HP breaks, then a stagger. Boss spectacle plan complete.
- Bestiary moved from the tab row into the three-dot menu (owner request, 2026-12-20).
- Blood Moon (2026-12-20, step 6b) and the counter strike after a dodge. The weak-point window is removed from the boss plan; breakable parts stay.
- Dodge stamina refund (2026-12-20, owner request): a dodge that avoids a hit returns one swing of stamina (20 of 120, capped at the bar), with a "+STAMINA" pop. Applies to normal and heavy dodges.
- Bestiary tab (2026-12-20, step 6a): boss cards with silhouettes, kill counts and a first-kill toast; `beast` added to the save.
- Ground drops (2026-12-20): item art drawn frameless, larger, with a rarity glow (owner: no little circles).
- Boss minions (2026-12-20, step 5a): bosses past 1,500 m summon three swarm foes at phase 2.
- Audio upgrade (2026-12-20, step 4c): boss roar, heavy warning stinger, boss music pulse, low-HP heartbeat. Step 4 of the boss spectacle plan is done.
- Locked specials always listed (2026-12-20): every special move not yet unlocked shows in the STATS list greyed with a SPECIAL MOVE tag and its requirement progress (name still ???), so players can target them. Other locked rows keep the frontier-only rule. (Decided, owner request.)
- Balance pass 2 (2026-12-20, proposed, from 3 bot playtests: all died around 400-500 m, skilled play only reached 1.35 km vs 1.2 km for mashing): death costs 50 m (was 100), early enemy damage `3+0.7·lvl` (was 0.9), Whirlwind needs Crit 4 / Rhythm 3 / Fury 3 (was 6/4/4). Open: dodges still add little over mashing; retest with a bot that buys a special.
- Ambient particles per biome (2026-12-20, step 4b).
- Boss kill-cam (2026-12-20, step 4a): longer slow-mo, flash, shard shower and VICTORY! pop.
- Ground drops (2026-12-20, step 3 of the boss spectacle plan): gear pops out of foes, glows by rarity and magnets to the hero.
- Phase-2 look and low-HP enrage (2026-12-20, step 2 of the boss spectacle plan).
- Arena dressing (2026-12-20, step 1d): boss-hue vignette and drifting embers during boss fights. Step 1 of the boss spectacle plan is done.
- Boss text pops (2026-12-20, step 1c): PHASE 2!, PERFECT DODGE and a hit combo counter.
- Boss HP bar (2026-12-20, step 1b of the boss spectacle plan): wide named bar with ten segments, a phase notch and a trailing damage ghost.
- Boss intro card (2026-12-20, step 1a of the boss spectacle plan): letterbox, name card, slam and shake for 1.5 s on every boss spawn; replaces the boss warning toast.
- Design only, no code (2026-12-20): Boss spectacle and drops plan added under Proposed from an owner Q&A (intro card, boss HP bar, phase looks, enrage, minions, ground drops with auto-pickup, kill-cam, audio, bestiary, Blood Moon).
- Moved the browser entry point and both studios to the repository root. The game loads CSS from `styles/game.css` and ordered classic scripts from `src/game/` without a build step. Earlier log entries retain their original paths.
- Difficulty step 8 (2026-12-19): route tiers from 7,000 m (HP x1.5, damage x1.25, XP x1.2 per tier), toast and T2 tag.
- Difficulty step 7 (2026-12-19): biome modifiers from the second route pass (Chill, Mire, Burn, Eclipse) with a toast and a tag under the distance.
- Difficulty step 6 (2026-12-19): bosses and elites past 1.5 km gain HP (and a little damage) when the hero's measured damage per second would drop them too fast. Fix: ATTACK taps during the respawn walk-in no longer strand the hero off-screen.
- Difficulty step 5 (2026-12-19): elite affixes (Shielded, Hasted, Vampiric, Warded, Summoner, Unyielding), named over the bar.
- Difficulty step 4 (2026-12-19): heavies, telegraphed unblockable boss and elite attacks from 1.5 km that only DODGE avoids.
- Difficulty step 3c (2026-12-19): swarm waves of eight weak quick foes from 1.5 km.
- Difficulty step 3b (2026-12-19): shooters hop back at most twice, so a chase ends.
- Difficulty step 3a (2026-12-19): armoured foes take a flat bite out of every hit (steel-rimmed bar), bruisers hit for a share of max HP.
- Difficulty step 2 (2026-12-19): hero per-level bonus tapers past level 51 and stacked % damage and % HP have diminishing returns, so fast tapping no longer snowballs into 2 s boss kills at 6 km (see Difficulty scaling plan).
- Difficulty scaling plan (2026-12-19, design only, no code): headless playthroughs (balanced, glass, tank and fully stacked heroes) show under-built heroes wall at 0.6 to 1.5 km while a stacked hero takes no damage from melee foes and kills bosses in under 2.5 s. Plan and open questions added under Proposed and Open.
- Asset batch candidate (2026-12-19): Vesper Cartographer (body/head), Salt Imp (small encounter), Prism Scorpion (big encounter), Porcelain Vanguard (modular armour), Glassmariner (helmet), Waypoint Pin (accessory), Seam Ripper (weapon), and Tessera Guard (shield). The studio exposes the independent Accessory slot; campaign Gear still has no accessory row. New pieces use baseline combat stats. [Authoring, rendered review and verification status](../rig/reviews/2026-12-19-porcelain/README.md). Geometry and offline timing checks pass; browser and Practice acceptance remain blocked, so this batch is not approved for merge.
- Every special opens with a 190 ms silhouette accent or, for Black Hole, ends with the collapse accent. Reduced effects retain colour. Enemy health bars hide during the vortex pull.
- Lances, mauls and axes alternate attack sequences. Unprofiled weapons rotate blade exchanges. The goblin bow is reserved for enemies and excluded from the hero picker and random outfits.
- Black Hole unlocks at Strength 4 and Luck 4. Against two nearby enemies it pulls the encounter into a vortex, consumes ordinary foes and deals scaled damage to elites. Bosses are left out entirely (2026-12-21): the void cannot kill them, so it does not pull or hit them. Preview uses a reusable target.
- All 13 original specials have full-scene animations in combat and Preview. The real-time animation lasts 840 ms and fades behind the fighters and HUD.
- Impact silhouettes hold for 125 ms on weapon accents and 190 ms on signature hits. Radial ink wedges and an expanding shock ring use real time.
- Sandbox opens with Equipped weapon combo in Moves. It runs the campaign exchange and hit routines with the selected gear, and reads the same weapon definitions as the hosted game. The standalone build embeds those definitions for offline use.
- Thirty weapons share blade, quick blade, lance, heavy or axe combat profiles. Twelve armour pieces offer light, heavy or aggressive trade-offs. Gear exposes the selected profile.
- Sandbox reuses campaign impact frames and Meteor Strike’s airborne wind-up, with the same reduced-effects preference.
- The hero visibly braces toward nearby heavy wind-ups between attacks. Blocks show a distinct blue guard arc, restrained recoil and a short pause.
- Learned specials check their listed battlefield conditions on a combo finisher and rotate among eligible moves. Luck and its related stats shorten the shared three-second cooldown by up to half. Tempest still selects moves when it casts.
- Meteor Strike lifts the hero before the strike and resolves damage, hit-stop and its full-canvas impact at landing. A defeat cancels the wind-up.
- Thorn Lance's finisher can pierce one nearby enemy in line. Storm Maul's ground finisher damages up to two nearby followers, and its critical finisher has a distinct impact frame.
- The hero holds ground between in-range exchanges and returns to the travel position when the lane opens. A short fading trail follows the rendered weapon tip.
- Thorn Lance trades strike damage for reach. Storm Maul has slower, harder strikes and deals more damage through guards. Jade Ranger trades mitigation for attack cadence, while Dawn Guard trades attack cadence for mitigation. Gear shows these effects.
- The first stat point needs 9 XP. The second eligible ordinary victory before 250 m guarantees Thorn Lance, and ordinary enemy damage eases in through the first 500 m. The two opening reward defeats and unblocked critical finishers can show full-canvas impact frames.
- Campaign enemies arrive sooner, with timed pairs and occasional triples. Enemies queue to the hero's right, stagger their attacks and yield the lane to solitary bosses.
- The starter blade alternates cuts, thrust-led openings and rising finishers. Thorn Lance has its own three-beat thrust exchange and pointed contact effects.
- Meteor Strike, Storm and boss defeats use 35 ms full-canvas impact frames. Overlapping cues keep the strongest frame, and Effects Reduced softens the flash and shake.
- Sandbox (`rig/#moves`) runs the game’s move and impact code against an invincible target with the selected hero, gear and scenery. Choose a level, opponent and speed, then play once, loop or cycle the roster. Tempest draws from all eligible moves. The offline player has no campaign saves, rewards or sound. The top-right menu groups hero export, randomisation, navigation, fullscreen and hidden controls. Tap the scene or press Escape to restore controls.
- Fighters stop farther apart. Melee foes stop 12 units earlier and the hero plants their feet on entering the combo instead of following knockback. Shorter lunges reduce overlap. The studio simulator also stops advancing at attack range.
- With the wider view, speed lines enter from offscreen and enemy health bars retain their clearance below the HUD in campaign and Practice.
- Boss arrivals and defeats use the actual enemy name. Elite arrivals show their name when the toast is free. Practice uses the same formatting.

- Biomes: four new (Blossom Vale, Ember Woods, Cinder Wastes, Mire Hollow), eight in the route; each lasts 120 m with a 40 m blend (was 220 / 80). Third tab added: Combat, a placeholder reading UNDECIDED; tab lettering tightened so the dots clear it.
- Studio: SIMULATE and RANDOM buttons now share the width equally so the corner dots no longer overlap the RANDOM lettering.
- Open: added interactive combat (Combat tab or swipe) and biomes by distance as points to look into. No code change.
- Fixed respawn so arrows, spells and ground waves keep dealing damage and all enemies continue moving and attacking.
- Initial setup: rules, design doc, playable prototype (movement, auto-combat, stats, gear layers).
- Game named **Onward**.
- Added proposed next steps; repo is `orebenson/onward`, Pages serves `/docs` from `main`.
- Visual upgrade step 1: chibi cel-shaded hero and enemies (hero, goblin, skull, slime); reference images added.
- Added character sheet: open `index.html#sheet` to see hero (idle/walk/swing), all gear styles (common and epic) and enemies on one screen. Hero face now sits under a larger hair/helmet mass.
- Sprite generator: shared `STYLE` kit, `CHARS` registry, goblin redraw, `#generator` view with PNG export.
- Hero base redrawn in the tiny-warriors style (spiky hair, brows, flatter shading, thicker outline).
- Repo reorganised: character rig kit moved to `docs/rig/` (web-viewable at `/rig/`), old hero-part tools removed, root CLAUDE.md now has a repo map.
- Rig wiring: hero and enemies drawn from rig characters (`rigDraw`), LOOK tab with a row per manifest slot, generated `rig/manifest.json`, goblin enemies; owner decided rig characters only (code-drawn art removed); `docs/reference/` removed.
- Removed all code-drawn character art (`drawHero`, `CHARS`/`renderChar`, `STYLE` kit) and the `#sheet` / `#generator` dev pages; gear card icons are now per-slot glyphs.
- UI pass: wood menu with sharp corners, minimal top HUD (health + distance), Look cards show just the part.
- UI: Look rows reordered (weapon, shield, armour parts, head, body); drop shadows added to tabs, rows and cards.
- UI: removed the Look tab accessory row and the ground shadow under characters (hero and enemies).
- Removed the old stat-gear tab, item drops and rarity/inventory code; the Look tab is now the Gear tab (two tabs: Stats, Gear).
- Added rig character `roman_legionnaire` (fair-skinned woman Roman soldier, authored from `crescent_samurai`: crested helmet, steel lorica, red tunic, gladius, scutum; no accessory). Replaces the earlier `jade_ronin` concept.
- Added a draft combat-spectacle plan (`superpowers/specs/2026-12-18-combat-spectacle-design.md`); nothing decided yet.
- Combat-spectacle plan updated with the owner's interview answers (new enemies first, dash-and-combo hero, packs plus big singles, sound in Phase 1, stat-combo special moves later).
- Added a draft stat-tree plan (`superpowers/specs/2026-12-18-stat-tree-design.md`, rewritten after owner feedback: plain unlocks, no loops, moves as stats); nothing decided yet.
- New enemy roster in the rig (ghoul, bandit_raider, orc_warrior, ogre_brute) replaces the goblins; manifest gains `enemies` and the game reads it. Heads, weapons and clothing details are newly painted; bodies keep the locked rig geometry.
- Gear tab: head and body merged into one Body pick (no head row); saved mixed looks are normalised to the body's head. Enemy heads made slightly smaller.
- Combat spacing and enemy attacks: enemies stop at a weapon-reach distance, the hero swings before they arrive, and enemies swing their weapon with a visible wind-up. Added a temporary GET LATEST button (cache-busting reload, formerly labelled UPDATE); impact effects stay parked in the combat plan.
- Game start and respawn: the hero walks in from off-screen left to the home spot instead of appearing there.
- Mobile: `touch-action: manipulation` and a `gesturestart` block stop iPhone double-tap and pinch zoom (not testable here on a real iPhone).
- Bug fixes: enemies could stand at attack range forever without swinging (a floating-point gap of ~0 counted as still approaching); enemies with no usable art (stale cached manifest or failed load) no longer spawn, so only-the-HP-bar enemies cannot appear.

- HUD: owner asked for an XP bar on screen; the "no XP bar" rule is replaced by a thin XP bar and level number under the health bar (not built yet).
- Engagement research and checklist: the owner picked 11 items; combat-spectacle spec gained a selected scope and build order (nothing built yet).
- Added the world rig, continuous terrain, biome transitions and a separate studio for previewing and exporting biome configurations.
- Stats and Gear now sit on wooden planks with visible grain, brass tab details and gold selection highlights.
- Balance pass 1 (proposed): enemy level now `1 + dist/150` (was /45), enemy HP linear `16+9·lvl` (was quadratic), enemy damage `3+0.9·lvl`, bosses 3.5x HP / 1.3x damage (was 9x / 1.8x), boss level +1, XP curve `12·lvl^1.25` and richer kill XP. Reason: simulated enemies out-scaled the hero within minutes. Hero-side growth (compounding stat points, per-level bonus) lands after the stat tree merge. Targets: normal enemy 3-5 s, boss 15-25 s, upgrades must feel powerful.
- Stats tab shows greyed locked rows with requirements for the next unlocks, plus a hidden-count line.
- Stat unlock engine: one ordered `STATS` table (50 rows: 4 base, 33 stats, 13 moves) with a loop check, hidden locked stats, newest-first list with glow and toast, caps with gold MAX, cascading relock on respec, RESPEC button, `S.order` save field and old-save migration. Luck now raises special-move chance. Move combat effects and some stat effects still need combat hooks.
- Combat spectacle Phase 1 plus the hero's dash, 3-hit combo and retreat: hit-stop, knockback, white hit flash, slash and impact flashes, damage-scaled shake, popping damage numbers, death animation, boss-kill slow-mo, zoom and flash, synthesised sound with a mute toggle. Balance numbers unchanged.
- Balance pass 2 + special moves (proposed): damage and max HP now compound (x1.06 per Strength point, x1.05 per Vitality point, +4% per hero level); combat reads critX, regen, walk speed and XP multipliers from the stat tree. The 13 special moves fire on a combo finisher (chance = Luck + 5% + 3% per move level, 3 s shared cooldown, Last Stand likelier at low HP) with a table-driven effect each (area hit, barrage, heal, invulnerability, slow-mo, buff). Tempest fires two other moves, Storm is the full-screen finisher. Headless bot run (spends points on Str/Vit/Agi/Crit): 970 m in 2 min, boss at 500 m beaten, 0 deaths, no console errors. Feel still needs a hands-on tuning pass.
- Engagement pass: thin XP bar and level number under the health bar (gold flash on level-up), floating +XP number on kill, boss HP bars clamp below the XP bar, footstep dust and faint speed lines while walking, hero squash and lean on each combo swing, NEW RECORD flash and a toast every 100 m (skipping boss distances, none in practice). Impact, sound, dash combo and camera effects came from the combat spectacle PR; the owner's engagement picks are now all built, awaiting review.
- Combat spacing: the hero's dash now stops just outside the enemy's weapon range (was 16 px inside), so the two heads no longer overlap. Hits still land on every enemy and boss.
- Added the base stat Speed (cap 20, +3% walk speed per point); dust and speed lines scale with it.
- Quality-of-life pass (proposed): STATS tab badge for unspent points, stuck-loop death hint, x1/x5/MAX and hold-to-repeat stat buttons, RESPEC with undo, x1/x2/x3 speed and pause, depth scaling of enemy HP and damage, and elite enemies from 700 m.
- Gear drops: all non-default gear is earned from kills (12% per kill, pity at 10, bosses always drop, rares boss-only); locked gear shows as a silhouette with distance, BOSS or DROP; the old fixed-distance rare unlocks became drop-pool gates. Rig Studio still shows everything.
- Rig Studio: added Battle view, Armour Grid view, Random button and a Heroes/Enemies split (source `rig/tools/view.html`, regenerated `rig/index.html`).
- Rig Studio: Player stats panel feeding Battle; game practice mode accepts `lvl` and `stats` URL parameters.
- Gear tab: red NEW tag on freshly dropped cards (cleared on tap) and a count badge on the GEAR tab while unseen pieces exist.
- Gear rows keep gliding after release (scroll-snap removed, mouse-drag momentum added).
- Test pass (2026-12-18, headless 390x844, all 50 stats maxed): all 13 special moves fire without console errors and each deals damage (single-target, area, barrage, heal, invulnerability, buff variants); `tryMove` triggers from the combo finisher. Flying: wearing `aether_seraph` (flight armour) lifts the hero to full altitude (`G.lift` = 1) with wings drawn and a faster walk. Not yet hand-tested: feel and balance of each move.
- Rig Studio Simulate now applies flight armour like the game: the hero lifts with a shadow, travels 30% faster, dips on each swing and keeps the wing flap (headless sweep of every hero and enemy at levels 1, 30 and 99: no console errors, no stuck or off-screen fights; at the default stats the hero loses every level-99 fight, numbers are illustrative).
- Rig Studio: Practice link replaced by a Simulate button that runs the battle in the studio; game practice mode no longer takes `lvl`/`stats` parameters (that change was reverted).
- Rig Studio redesign: single battle screen (hero + enemy dropdown), Gear and Stats tabs, Simulate in the footer, icon export; arrows, Reset and the View menu removed.
- Rig Studio restyled: flat dark minimal UI (no wood panels), two-column Gear controls, underline tabs.
- Rig Studio: Biome dropdown chooses the backdrop (scenery only, no gameplay effect).
- Rig Studio: square corners everywhere; the Stats tab is the game's full stat list (name, icon, value box, cap) with Totals underneath, and rows only dim when unlock enforcement is on.
- Rig Studio: light Claude-style theme (serif title, warm neutrals, clay accent) and a Get latest header button.
- Rig Studio redesigned to match the game (wood panel, gold buttons, Russo One, scrolling gear picker with everything unlocked); fixed the Enemy dropdown not changing the fight.
- Game view zoomed out about 10% (logical width 360 to 400; distances, spawn and combat unchanged, rigs draw smaller). Studio arena widened to match. Studio: Enemy and Hero are scrolling picker rows, and the action bar moved to the top.
- Studio: every visual choice is a scrolling picker (Environment with scenery thumbnails, Loadout, Expression, Motion as chips); enemy level moved into the bottom panel; the dropdowns over the scene are gone.
- Game view declutter (owner request): speed, pause, sound, Sandbox and Get latest move into one icon-only ⋯ menu beside the distance readout in the health-bar row; the bottom button row goes; the ground band gets thinner (about 12% of the view, was 20%). Special moves are condition-based (Decided); condition and cast-display ideas added to Combat variety (Proposed).
- Removed the placeholder Combat tab (owner request); the menu has Stats and Gear. Special moves confirmed condition-based.
- Design only, no code: Combat variety plan (weapon move sets, reactive hero, packs) added under Proposed, from the "fights look samey" playtest note.
- Mobs spawn far more often: gap between spawns 10-25 m (was 25-60 m), max 4 enemies alive at once (was 3).

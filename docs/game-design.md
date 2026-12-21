# Game Design (single source of truth)

Name: **Onward**.

> Sections are strictly separated: **Decided** = confirmed by the owner. **Proposed** = ideas/placeholders in the prototype that are not confirmed. **Open** = not yet decided.

## Decided
Bosses grow with distance. The camera pulls back to keep large encounters in view. Later bosses can use attacks on the scale of hero specials.
- Stamina limits repeated attacks. Players can still dodge and use learned specials when exhausted.
- Enemies vary in height from the opening fights. Dragons, eyes and angels reach four to six hero heights. Enemies taller than the hero have more intricate parts and movement. A bright, approachable world gradually gives way to eldritch horror.
- Giant battles reward reading attack timing, dodging successive blows and saving finishers or specials to interrupt casts.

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
- Gear is earned, not given (owner, 2026-12-18): weapons, shields, helmets and armour drop from kills, with distance deciding what can drop. Locked gear shows as a silhouette with a hint. The character preview (Rig Studio) still shows everything, for development.

### Randomisation
- Enemy attributes and equipment stats are randomly generated where practical.

### UI
- Game view controls (owner, 2026-12-18): the combat view carries no button rows. One icon-only three-dot (⋯) button at the right end of the health-bar row, beside the distance readout, opens a small dropdown holding speed (x1/x2/x3), pause, sound, Character Preview and Get latest (the last two are alpha links). The game view stays clear for fighting and special-move effects. The ground band is thin so the fight gets the height: about 12% of the combat view (was 20%), tunable.
- During alpha, the game links to Rig Studio and offers Get latest from the ⋯ menu. Studio links back to the game and shares its look (see Studio layout below). Exports keep a transparent background.
- Studio layout (owner request, 2026-12-18, reversed the earlier plain look): the character preview looks and lays out like the game so switching between them is easy: the 520 px column, scenery canvas on top, wood panel with tabs below, the game's gold buttons, Russo One type. SIMULATE, RANDOM and a download/share icon sit at the very top. Over the canvas: GAME and GET LATEST buttons (bottom right). The panel has STATS and GEAR tabs. GEAR starts with Enemy level and a Joints toggle, then the game's scrolling picker rows (Enemy, Environment (biome, scenery thumbnails), Hero, Head + face, Weapon, Shield, Tunic / armour, Helmet, Armour, Loadout, Expression, Motion) with everything unlocked; each card shows only the part it changes. STATS is the game's full stat list with a value box per stat, a Level box, points left, ENFORCE UNLOCKS, MAX ALL, CLEAR and a totals block. Simulate runs the hero-vs-enemy battle once in the studio (hero numbers from STATS, enemy HP and damage from the game's formulas at the chosen level; special moves, regen and boss phases are not simulated; nothing is saved) and the result stays up until pressed again. Any control change resets the fight. The download icon saves the hero as a transparent PNG, or opens the share sheet where supported.
- Studio Player stats panel (owner request, 2026-12-18): set level, every stat and move (optional unlock enforcement) and read the derived numbers. The table and `calc()` are copied from the game by `rig/tools/assemble.py`, so they cannot drift.
- Menu panel is wood-brown with sharp corners (no purple, no rounded corners).
- Top HUD is minimal: health bar (with the number) and current distance side by side, with a thin XP bar and level number under the health bar (owner, 2026-12-18; replaces the earlier "no XP bar" rule). No best distance.
- Manual combat (owner request, 2026-12-19, proposed pending hands-on review; reverses the Decided line "Combat is automatic"): the hero still walks on by itself and stops when an enemy is in reach, but only attacks when the player taps the ATTACK row pinned above the Stats/Gear pages (label is just "ATTACK"; the combo is left to be discovered). Revised same day: every tap swings at once, wherever the enemy is (with nothing in reach it whiffs), with no dash, no queueing and no waiting. A swing can start again after one attack interval (Agility shortens it), shown as a shadow sweeping across the row; taps inside it are ignored, not stored. Taps close together (within the interval plus 0.45 s) chain into a three-swing string whose third swing is the heavy finisher; a longer pause starts a fresh string. Damage per hit is unchanged, so continuous tapping matches the old automatic damage per second. Headless bot taps once ready after a reaction delay: 0.1 s reaction balanced build 0 deaths ~1.3 km in 5 game-minutes; 1.0 s reaction 1 death ~800 m; no-points hero ~550 to 1000 m with 2 to 3 deaths. Fixed along the way: a tap during the respawn walk-in and a tap with no enemy did nothing (a missing-target error), found with touch-emulated taps.
- Dodge (owner request, 2026-12-19, proposed): DODGE sits left of ATTACK. A tap hops the hero 52 units back and forward again over 0.4 s; hits are ignored for the first 0.3 s (a "DODGE" label pops when one is avoided), it cancels a swing, and it can be used again 0.2 s after landing, so it cannot be chained into permanent safety. No cooldown bar.
- Denser encounters (owner request, 2026-12-19, proposed): enemies no longer take turns to attack; any number can swing at once. A melee foe in the second rank can strike past the front one (48 units extra reach, `RANK`). Waves: pairs from 40 m (35%), threes from 150 m (25%), fours from 300 m (15%); up to four live at once; gaps between waves 4 to 9 m (was 7 to 15). Bot (no dodging, tapping every N s, balanced / no-points, 300 game-seconds): 0.17 s 2.0 km, 0 deaths / 1.45 km, 3; 0.5 s 1.2 km, 2 / 1.0 km, 3; 1.0 s 0.7 to 0.8 km, 2 to 3 / 0.6 km, 3 to 4. Harder than before by design; dodging should make up the difference for a real player. Needs a hands-on check of the first 300 m.
- Contact hits (owner, 2026-12-19, proposed): reach comes from the rig art. A fighter's strike reach is the farthest its weapon tip gets over the strike clip (the tip point is measured from the weapon PNG by the rig assembler into `manifest.tips`); unarmed creatures use their farthest part; the target's hurtbox is its body's leading edge. The hero's blow lands the frame the drawn tip touches the target's body, and a swing that passes without touching whiffs. Enemies keep their windup timing (so the attack bar stays honest for dodging) but stand at their own art-derived reach, never beyond the hero's. Bigger weapons now reach further (hero weapons 126–185 px against a normal foe). Bot check (no dodging, 300 s, balanced, tap every 0.5 s): 1.0–1.3 km, 2–4 deaths.
- Rig-measured combat data (owner, 2026-12-19, proposed): beyond weapon tips, the rig assembler now publishes swing trail colours per weapon, per-character points (hurtbox, health bar, hit spark, core, feet), optional authored gear stats and an optional ranged stand-off. The game uses them for hurtboxes, bar height, spark placement, trail tint, walk dust, arrow and spell origins (the drawn bow or staff tip) and ranged spacing. See `rig/AGENTS.md` "Measured combat data".
- Melee pile (owner, 2026-12-19, proposed): melee foes behind a melee front take almost the same spot (2–6 px apart), all overlapping on the hero; seeing every body does not matter. The front foe holds its spot; each one behind it waits a full step (45 px, drawn only) back and steps in for its swing. Draw order puts attackers over waiters and the newest windup on top; the hero's blows go to that top foe (else the nearest). Several can swing at once. Each foe keeps its own HP and attack bar over it, overlapping. Melee only queues behind melee, so a shooter never blocks the pile. Bot check (no dodging, 300 s, balanced, tap every 0.5 s): 1.15–1.2 km, 4 deaths.
- Playtest fixes (owner, 2026-12-19, proposed):
  - An ATTACK tap with nothing in reach also dashes the hero 57 px forward (the world scrolls), so tapping closes on a foe and a kiting archer cannot stall the run.
  - Waves arrive together as one group (sizes up to 5 from 450 m and 6 from 800 m), and up to 6 foes can be alive at once (was 4).
  - Combat text stacks: each pop near still-fresh ones starts a row higher, zigzagging, so a busy fight builds a tower of numbers up the screen. The owner likes the floating text (damage, CRIT, DODGE, MISS) and wants more of it.
  - A swing that passes without touching plays a soft whoosh, leaves a pale streak and pops a grey MISS.
  - Enemy melee damage lands when the drawn weapon tip touches the hero (up to 0.2 s after the windup ends, else it whiffs, so a dodge pulls you out of it). The red attack-bar flash still warns first. Unarmed creatures keep the windup timing.
  - Health bars of foes waiting at the back of the pile fade to 40%; the front and attacking foes stay solid.
  - Chained taps ease from the blade's current pose over 0.09 s instead of snapping back to the wind-up, so double and triple taps read as one flowing string.
  - Special moves stay pinned at the top of STATS (usable ones first), so new unlocks never push them down. Order (owner, 2026-12-21): unlocked moves, then unlocked stats (newest first, base stats last), then every locked row (locked moves, then the next-up locked stats, then "more to discover"); a locked row never sits above an unlocked one.
  - A shooter only queues behind melee foes already ahead of it, so a late arrival walks past instead of teleporting it back.
  - Bot check (headless, so enemy hits use the old timing; no dodging, 300 s, balanced, tap every 0.5 s): 1.06–1.13 km, 4–7 deaths. Harder than before because waves now arrive whole.
- Zoomed-out view (owner, 2026-12-19, proposed): the combat view shows 520 world px across (was 440), about 15% further out, so a full pile, its step-ins and the shooters behind it fit on a portrait phone with room to read them.
- Enemy attack bar (owner, 2026-12-19, proposed): under each foe's HP bar a yellow bar fills while it is in reach and getting ready, then keeps filling in red through the windup, with no flashing (reworked 2026-12-21, owner): the blow lands exactly when the bar reaches the end, marked by a white tick, and a small crossed-swords icon labels it as an attack bar. The first half is getting ready, the second half is the windup, so the player can time DODGE to the end.
- Ranged foes (owner, 2026-12-19, proposed): archers and casters always hold back at long range (280 / 260 px, well behind the pile) and shoot; arrows are drawn larger with fletching. Shots are dodged by DODGE and reduced by guard like any hit. When the hero closes in (under 62% of their range) they hop back (0.4 s, 300 px/s) and rest 2.6 s before the next hop, so walking at them still catches them and the hero can hit back. Bot check (no dodging, 300 s, balanced, tap every 0.5 s): 1.2 km, 3 deaths. A shooter queues behind the hindmost melee foe even when it arrived first, so the hero's walk never shoves it into the melee pile (playtest fix, 2026-12-19).
- Ground button row (owner, 2026-12-19, proposed): pause and speed moved out of the ⋯ menu; together with DODGE and ATTACK they form one row on the ground at the bottom of the combat view (pause, speed, DODGE, ATTACK, left to right), above the STATS / GEAR tabs.
- Gear stats (owner, 2026-12-19): weapon, armour, helmet and shield pieces each have a rarity (Common, Rare, Epic, Legendary) and 1 to 3 stats taken from the stat tree's own effects. Deeper pieces have a higher rarity, and boss rares are Legendary. The weapon style still sets the swing. In GEAR each card has a rarity-coloured frame, the worn piece's stats show as chips under the slot name, and each other card shows how many stats go up (▲) or down (▼) against what is worn. The STATS tab does not show gear bonuses.
- Character Preview shares the game's code (owner request, 2026-12-19): the studio's own script is stored as inert text and, on load, the page reads the script order from `../index.html`, loads shared game source from `../src/game/` and splices in the same spans `tools/assemble.py` used to copy at build time (stats table and calc(), attack, specials and effects), then runs it. Every game change shows up in the preview with no rebuild. Offline, or if a span marker is missing, it falls back to the copy embedded at build time (`#studio-fallback`) and logs a warning. The weapon-combo preview now plays the tap combat (three taps a beat apart). `tools/view.html` and `assemble.py` carry the change, so a future rebuild keeps it.
- Auto update (owner request, 2026-12-19): the game and the preview check on opening, and whenever they come back to the foreground, whether GitHub Pages has a newer deploy than the running copy (Last-Modified of the page, revalidated, at most once a minute). If so they run GET LATEST by themselves, with a toast in the game. A two-minute session guard prevents a reload loop.
- Sound on iPhone home-screen app (owner report, 2026-12-19): Web Audio was silent there. Now the game asks for the "playback" audio session (so the silent switch no longer mutes it), keeps a silent looping `<audio>` element playing while sound is on (older iOS uses that to pick the playback session), unlocks with a one-sample buffer, and resumes the audio context on touchend, click and pointerup, which iOS accepts as gestures (pointerdown and touchstart do not), and after it was interrupted by going to the background. Not verifiable here on a real iPhone: needs a check on the device.
- Stat tree rewrite for tap combat (owner request, 2026-12-19, proposed): Agility and all attack-speed stats are removed (swing speed is fixed; taps set the pace). Removed with them: Flurry, Dodge, Bleed, Thorns, Phantom Step, Momentum, Frenzy, Aegis. Base stats are now Strength, Vitality, Luck and Speed (walk). New combo stats after Fury: Finisher (+8% damage on the 3rd hit per level; needs Strength 6, Crit 4), Rhythm (+3% damage per hit already in the string per level; Finisher 4, Luck 4), Tempo (+0.06 s tap chain window per level; Finisher 4, Vitality 4) and Overdrive (a finisher also skips 4% of each move's cooldown per level; Rhythm 4, Tempo 4). Every landed hit takes 0.15 s off all special-move cooldowns and a finisher takes 0.5 s, so active fighting readies moves sooner. Requirements of Crit, Precision, Stride, Recovery, Fury, Executioner, Iron Will, Windwalker (now +2% damage instead of attack speed), Whirlwind, Phantom Barrage, Shield Charge, Chain Lightning and Time Slip were re-pointed at surviving stats. Old saves keep known stats only: points on removed stats or on rows whose requirements now fail are refunded. Death auto-spend now goes to Strength, Vitality and Luck. Bot (tapping every N s, balanced / no-points): 0.17 s 1.7 km, 0 deaths / 1.3 km, 2; 0.5 s 1.1 km, 1 / 0.9 km, 2; 1.0 s 0.8 km, 1 to 2 / 0.5 to 0.65 km, 2 to 3. The Character Preview studio still carries its own copy of the old stat list and needs a matching update (kept out of this change to avoid clashing with the rig work).
- Historical tap balance before stamina (owner request, 2026-12-19, proposed): the ATTACK row has no cooldown or shadow. A tap swings at once once the previous swing's blow has landed and 0.12 s have passed since the last tap; taps within 0.7 s chain 1-2-3 with the heavy finisher on the third. Per-hit damage is scaled by `TAP_DMG` 0.5 so unpaced tapping does not run away. Agility (and every `spd` stat) now sets how fast each swing plays, so it also sets how fast taps are accepted. Bot, tapping every N s (balanced / no-points build, 300 game-seconds): 0.17 s 1.7 km, 0 deaths / 1.3 km, 1 to 2; 0.35 s 1.4 km, 0 to 1 / 1.0 km, 2; 0.7 s 0.9 to 1.0 km, 1 to 2 / 0.8 km, 2; 1.2 s 0.7 km, 2 / 0.5 km, 3. Slow tappers hit the 500 m boss hard; fast tappers outrun the curve, so tune `TAP_DMG` after hands-on play. The other stats still assume the old automatic model: see the open stat rewrite discussion.
- Punchier attacks (owner request, 2026-12-19, proposed): the swing lands at 36% of the animation (was 45%) so a tap is felt sooner; every swing steps into the target (finisher further); stronger squash and stretch; hit-stop on every landed hit (0.045 s, finisher 0.09 s with a small zoom punch); more knockback, screen shake and impact sound; the ATTACK button brightens and presses in. Damage numbers and attack intervals are unchanged (bot runs match the previous balance).
- Get Latest (owner request, 2026-12-19): a Safari home-screen app keeps serving cached pages, so the button in the game and in the Character Preview now force-refetches the page under every URL a bookmark may use (directory and index.html, game and preview) plus the scripts, clears any Cache Storage, then reopens with a fresh `?r=`. In that mode the rig data and part images are also force-refetched under their normal URLs, so the next plain launch of the bookmark finds fresh copies. GitHub Pages takes about a minute to deploy a merge, so tap it after that.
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

- **Stat tree engine** (built from the stat-tree spec v3; rules confirmed by the owner, table and numbers are placeholders): one ordered `STATS` table in `src/game/stats.js` with 50 rows: 4 base seeds (cap 20), 33 stats (cap 10), 13 special moves (cap 5, three prerequisites each, Storm at the end of the chain). A row may only require earlier rows; a start-up check logs an error otherwise. Only unlocked stats are listed, newest unlock first, with a glow and a toast; base stats close the list. Lowering a stat relocks dependants in cascade and refunds their points (toast names them). At the cap the row shows a gold MAX and counts one bonus level. A RESPEC button refunds everything. Unlock order is saved in `S.order`; old saves keep known stats clamped to caps and anything no longer unlocked is refunded.
- **Stat effects** are per-level numbers in each row's `fx`. A row's description shows what it gives at its current level (MAX counts one bonus level) and, at level 0, what one level gives, so the number grows as the stat is raised (owner, 2026-12-19). Effects: damage, damage %, max HP, max HP %, finisher damage, damage per hit in a string, tap chain window, finisher cooldown skip, crit chance (max 75%), crit damage, damage taken (max 60%), heal from damage, regen, walk speed, XP, special cooldown. Luck gives 1% shorter special cooldown and +0.5% crit per level.
- **Speed base stat** (owner request, 2026-12-18): +3% walk speed per point, cap 20. It raises the world scroll, distance gained and walk animation pace, and stacks with Stride and Windwalker. Base walk speed is 110 world units/s (owner, 2026-12-19: was 70 and felt like a stroll), `WALK` in code.
- **Points:** 3 at start, +1 per level.
- **XP/level:** kills give XP; level-up heals fully.
- **Enemies:** player-skeleton opponents always use player scale. Custom creatures have fixed authored sizes. HP and damage vary per spawn. Level scales with distance.
- **Enemy art** comes from the two enemy pools in the generated manifest. The combat profile controls progression and timing. The player's Gear tab excludes enemy bodies.
- **Boss encounters** occur every 500 m, rotating through 27 bosses in unlock order and restarting with Ogre Brute at 14,000 m. Spacing uses each rig's forward extent so wide bodies leave room for the attack to read.
- **Stamina tuning.** Six segments hold 120 points. Accepted attacks spend 20, including misses and lunges. After 0.4 s without a swing, 44 points return per second. Respawning or starting a practice round refills the bar.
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
- **Death:** respawn at full HP, lose 100 m of progress. The hero's soul rises as a pale translucent ghost that sways and fades over 2 s (no falling over).
- **Save:** browser `localStorage`.
- **HUD/menu:** canvas world on top, with pause, speed, DODGE and ATTACK in one row on its ground; tabbed panel (Stats / Gear) below that.

- **Visual style:** the rig owns character art (see Decided). The world rig uses layered vector art. Combat effects are next.
- **World prototype:** twelve biomes in route order: Emerald Meadows, Blossom Vale, Ember Woods, Amber Reach, Stormbreak Coast, Frostpeak, Mire Hollow, The Sunken Crown, Twilight Grotto, Starfall Expanse, Cinder Wastes, The Hollow Sun. Bright valleys give way to storm cliffs and glacial peaks, then drowned towers, floating rock, volcanic ash, and a full eclipse. Each biome has its own palette and mixes swappable silhouettes and weather, including light shafts, petals, rain, auroras and embers. Biomes occupy 120 m with 40 m blends, so the route loops every 1,440 m with different scenery placements on each pass. Sky, eclipse and terrain blend at boundaries. Seeded parallax anchors carry the scenery and keep the walking surface level. Preview and export biome rigs from [the studio](../world/).

- **Character art pipeline:** hero and enemies are drawn from rig characters (layered parts from the rig kit in `rig/`, viewable at `/rig/`). The hero comes from the rig (default `samurai`) by a JS port of the studio's bone/layer logic (`rigDraw` in `src/game/rig.js`); the loadout lives in `S.look` and includes the flight armour. Enemies use their own rig profiles. There is no code-drawn fallback: if the rig files have not loaded (or fail to load) no hero or enemies are drawn, while the world, HUD and HP bars keep running. The GEAR tab (code name `look`: `S.look`, `#look`, `renderLook`) lists one scrollable row per rig slot present in `manifest.json` (Weapon, Shield, Helmet, Armour, Body; no accessory row; optional slots have a ✕ none card); picks are saved in `S.look`, thumbnails are drawn lazily and cached, and unknown or failed ids in a saved loadout fall back to the default (or none).

### Rare gear and flight

Best campaign distance opens the drop pool (see Gear drops below) for Rift Splitter at 250 m, Caldera Regent at 550 m, Starfall Glaive at 850 m and Aether Seraph at 1,250 m. Rift Splitter uses the axe profile, and Starfall Glaive uses the lance profile. The mantle, shoulder plates and greaves follow the armour selection.

Five additional matching helmet and armour pieces open for drops at 350 m (Sunfire Archon), 650 m (Tide Empress), 950 m (Astral Oracle), 1,500 m (Ivory Ascendant) and 1,750 m (Obsidian Revenant). Sealed helmets replace the hair, face and accessory layers. Removing one restores the chosen head. Each helmet works independently of the armour.

Aether Seraph, Ivory Ascendant and Obsidian Revenant armour take off automatically during travel. At full lift it increases travel speed by 30%. The hero stays airborne through the dash, combo and retreat, dipping toward the target on each hit. Flight leaves damage, attack timing and vulnerability unchanged. Studio previews bypass campaign locks. The matching character crest appears automatically with its original helmet, without a separate accessory picker. The mobile preview stays visible while scrolling through controls, hidden slots are disabled and PNG export waits for all visible layers.

### Gear drops (proposed, numbers are placeholders)

Bodies and their own default kits are free. Every other weapon, shield, helmet and armour piece is a separate drop, saved per piece in `S.own` (old saves keep what they wear). A kill drops a random piece the player does not own yet, so no duplicates. Chance 12% per kill, guaranteed after 10 kills without one (pity). A boss always drops, preferring a rare piece; rare pieces drop only from bosses. A piece can drop once best distance reaches its gate: rares keep their distance (250 m to 1,750 m), the rest open in list order 40 m apart. When the pool is empty nothing drops, which paces progress. Locked cards are dark silhouettes labelled with the distance, then BOSS or DROP once reachable. A new piece gets a red NEW tag on its card (saved in `S.fresh`, cleared when tapped) and the GEAR tab shows a red count of unseen pieces until the tab is opened. Not built yet: duplicate rewards, set bonuses.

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
- **Endgame tier (owner, 2026-12-21, decided; numbers Proposed):** a first tester finished the game by maxing every stat, and "+2 damage" stops mattering late. Per-stat caps stay (20 / 10 / 5). Instead 12 endgame stats sit at the end of the `STATS` table, each needing several maxed early stats or moves: Colossus (+4% total damage), Bastion (+5% total HP), Ascendant (+5% XP), Titan Slayer (+5% boss damage), Giant's Bane (+6% elite damage), Plate Breaker (+3% damage through boss plates), Trophy Hunter (+10% boss XP), Dread Ward (-2% boss damage taken, capped at 50%), Arcanum (+6% special move damage), Eternal (leech and regen), Overlord (needs Colossus 10 and Bastion 10) and Apex (needs Overlord, Titan Slayer and Arcanum at 10). All cap at 20 and multiply instead of adding. Enemy adaptive HP/damage scaling (from 1.5 km) is uncapped and now includes trash (target 2 s to kill) so the tier does not trivialise the run. **Open:** tune per-level numbers by playtest, and whether to add a prestige/rebirth loop or a new-mechanics tier later.
- **Stat buttons:** an x1 / x5 / MAX toggle sets how many points a tap buys or refunds. Holding +/- repeats after 0.4 s. RESPEC sits in the 3-dot menu (2026-12-21) and leaves an UNDO in its place until the next manual change (undo instead of a confirm dialog, since respec is free by design).
- **Speed and pause:** x1 / x2 / x3 and pause live in the top-right ⋯ menu (see Game view controls in Decided). Speed is stored under `onward_speed`, apart from the save; pause is not stored.
- **Early difficulty pass (2026-12-19, proposed, headless bot runs at 30 fps game time):** before, a fresh hero who never spent points died four times by 200 m and stalled; one who spent only the starting 3 points on Strength died repeatedly at the 500 m boss. Changes: (1) enemy HP and damage ease in from 0.6x at 0 m to 1x at 700 m (`EASE_LO`, `EASE_END`; replaces the old 15% opening damage cut; Practice unaffected); (2) pairs start at 120 m (was 45) with 50% chance (was 55%), triples at 400 m (was 250); (3) the first death with unspent points spends them on Strength, Vitality and Agility in turn and says so (respec stays free). Results: no-spend hero reaches about 900 m in 5 game-minutes with 2 deaths (was ~190 m, 4 deaths); starting-3-only hero passes the 500 m boss (2 deaths at it, was a wall); a balanced build is unchanged at 0 deaths, ~3.7 km in 15 game-minutes. A build spent only on Luck or Speed still stalls near 350 m and relies on the "Stuck? Rebuild" toast. Needs a hands-on feel check.
- **Depth scaling and elites (placeholder numbers):** enemy HP gets `1 + ((dist-500)/1100)^1.5` and damage `1 + ((dist-500)/3000)^1.3` on top of the level roll, so late bosses no longer fall in 3 s; kill XP follows only the square root of the HP factor so levels do not run away. From 700 m, 12% of normal spawns are elites: 2.2x HP, 1.35x damage, purple bar, "ELITE" label and glow (no visible gear change or ability yet). Practice ignores all of this. Headless bot runs, 30 game-minutes: a plain Strength/Vitality/Agility build stalls around 2 km (47 deaths at Sky Manta) and needs a rebuild; a build using crit, leech, moves and others reached about 12.5 km with bosses falling in 5 to 16 s and 1 death. Still short of the 15 to 25 s boss target; needs hands-on tuning.

### Difficulty scaling plan (2026-12-19, proposed, plan only, nothing built)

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

### Combat, encounter pacing and progression plan

**Target experience.** A fast, continuous auto-battle. The hero varies normal attacks, reacts to enemy wind-ups and flows into the next fight. Crowds build from the right. The opening gives the player a spectacle moment and a meaningful gear choice before testing them with more pressure.

**Direction for impact frames.** Use One Piece as a reference for long enough anticipation, a sharp cut to high contrast and strong directional staging. Red Roc suggests the hold and release. Zoro versus King suggests how a single direction can dominate the composition. Draw original shapes around Onward's own rigs and scenery. At contact, briefly replace the full combat canvas with a dark field or ink shapes, bright fighter silhouettes and a directional burst. Keep the HUD and damage text legible. Start with roughly 35 ms of real time, using the existing hit pause to hold the pose after the frame clears. Let colour, recoil and debris carry the blow back into the fight. Combine simultaneous impacts by showing the strongest pending accent. Offer reduced flash and shake. Check repeated hits at all game speeds.

**Normal exchanges and gear.** Use weapon-tip trails, directional contact sparks, readable wind-up and follow-through and distinct hit, block and miss cues. Give the blade a quick string, a thrust when it needs reach and a rising follow-through. Vary the choice with range and the preceding exchange. Let the hero hold their ground or pivot to the next enemy between strings. Use a shared reaction to a readable enemy wind-up as the first counter prototype. Then give the lance a committed thrust and the maul a sweep and overhead slam. Prototype a lance that threatens a second enemy in line and a maul that pressures a tight group. Compare damage per cycle, earlier kills, crit frequency and special opportunities when changing hit counts. Add equipment trade-offs only after the attacks read clearly. Compare reach and recovery against guard pressure and stagger, and compare lighter armour with quicker repositioning against heavier armour with better mitigation and stagger resistance. Describe the changes in Gear and retain existing owned pieces, loadouts and flight behaviour.

**Encounter flow.** Bring the next enemy onto the right edge during combat or the prior enemy's defeat. Keep live enemies to the right of the hero throughout dashes, attacks, recoil and transitions. Use front-line spacing and stagger attack windows so the first overlapping encounters are readable. Introduce singles, pairs, then occasional crowds with a ranged enemy behind melee. Three live enemies and roughly a one-third reduction in ordinary travel gaps are starting points to tune in play. Keep bosses solitary in the first pass. Gradually tighten attack windows and vary the mix as distance increases.

**Opening and rewards.** Aim for an early stat point and a guaranteed early weapon drop in the first minute, with a readable encounter right after equipping it. Give the opening one or two memorable impact frames. An authored early finisher can show the first frame without relying on a crit roll. A first pair or the new weapon's signature hit can show the second. Start by trying about 10% lower early ordinary-enemy damage, and increase pressure gradually. Increased encounter frequency also raises XP and drop opportunities. Measure those together before changing the ordinary per-kill reward curve. Continue to introduce distinct weapon and armour drops as the player advances. Use newly unlocked specials, weapon hits and elite defeats to make impact frames more common later while keeping crowded moments readable.

**Implementation checkpoints.** Push each verified increment on a branch, merge its pull request into main and start the next from the merged main. Update this document with shipped behaviour as each increment lands.

1. Impact prototype. Capture a baseline in Character Preview. Implement the canvas treatment and real-time lifetime on Meteor Strike, then apply it to an opening finisher, Storm and boss defeats as the style is approved. Compare in portrait at 390 × 844 and at ×1, ×2 and ×3. Check the console, take and inspect screenshots, confirm the HUD stays legible and verify damage timing and flash settings.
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

1. **Capture a baseline reel.** Use the Moves tab in Character Preview to record each move before changing its effects.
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
- [x] 5a. Boss minions (2026-12-20): from 1,500 m a boss calls three swarm foes once, as it enters phase 2 (reuses the elite Summoner's `summon`; not in Practice). Bot boss scenarios unchanged.
- [x] 6a. Bestiary (2026-12-20): a BESTIARY entry in the three-dot menu (owner, 2026-12-20: not a main-screen tab; the tab row stays Stats and Gear and a tab click returns from it) that opens a page with one card per boss in unlock order. Defeating a boss in the campaign saves a kill count in `S.beast` (old saves get an empty one; Practice never writes it) and shows a "BESTIARY: name" toast on the first kill. Unseen bosses are black silhouettes labelled with the distance they appear at; header shows "BOSSES DEFEATED n / 27". `renderBeast`, `beastLog` in `gear.js`.
- [x] Dodge refund (owner, 2026-12-20): a successful dodge returns 20 stamina (one swing), never past full; `dodgeRefund` in `enemy-combat.js`.
- [x] 6b. Blood Moon (2026-12-20, owner: trigger on a combo of distance and a timer; numbers are placeholders): from 1,000 m a game-seconds timer runs (first moon 90 s after crossing, then 150 to 210 s after each one sets); it waits while a boss is alive. A moon lasts 60 s: red wash and crimson moon, foes +30% HP, +20% damage, +50% XP, gear drop chance doubled. Not in Practice, not saved. `moonUpdate` in `campaign.js`, `drawMoon` in `effects.js`, `MOON_*` in `enemies.js`.
- [x] Counter strike (owner, 2026-12-20): after a successful dodge the next landed basic hit deals x1.5 damage (COUNTER! pop; "COUNTER READY" shows on the dodge; unused it fades after 6 s). Specials are not boosted. `COUNTER_*` in `combat.js`.
- [x] 5b. Boss armour plate (2026-12-20, owner delegated the design; numbers are placeholders): from 1,000 m (and in Practice) every boss wears a plate worth 25% of its max HP. While it holds, hits do half damage to the boss but wear the plate down in full; breaking it shows PLATE BROKEN!, a steel shard burst, hit-stop and shake, and interrupts a cast or delays the next attack. A steel strip along the lower edge of the big boss bar shows it. One generic rule for all 27 bosses, so no per-boss art; per-boss parts (a shell, a hand) stay a possible later pass. `plateHit` in `combat.js`, `PLATE_*` in `enemies.js`. This completes the boss spectacle plan.

**Proposed build order:** (1) presentation, (2) phase-2 look and enrage, (3) ground drops, (4) kill-cam, trails, particles, audio, (5) minions, parts and weak points, (6) bestiary and Blood Moon. Keep a reduced-effects path for every effect.

## Proposed next steps (one system at a time, not confirmed)

1. Combat feel: weapon trail, enemy telegraphs, packs and the rest of spectacle Phases 2 and 3 (Phase 1 impact and sound is built; see Proposed).
2. Mini-boss and respec loop: verify a boss is only beatable after a stat rebuild.
3. Confirm the Proposed items above so they can move to Decided.

4. Combat spectacle (draft plan, updated after owner interview; not yet confirmed as a whole): see `superpowers/specs/2026-12-18-combat-spectacle-design.md`. Auto-combat must be visually striking (impact, choreography, camera).
5. Stat tree: unlock engine built (see Proposed). Crit damage, regen, walk speed, XP and special-move firing are wired (tested 2026-12-18); next: tune the table. See `superpowers/specs/2026-12-18-stat-tree-design.md`.

6. Engagement scope (owner picks, 2026-12-18, proposed): the combat-spectacle build order now covers impact effects, death and crit pops, sound, dash-and-combo, squash and stretch, camera punch and slow-mo, dust and speed lines, XP pop (no coins) and a thin XP bar under the health bar, new-record flash and 100 m milestone toasts. Packs, special moves, bestiary, quests, gold, gear drops, rebirth and daily or offline rewards are not in scope yet. Research notes (idle-game retention, game feel) informed the list; see the spec.

Features are being discussed in a separate planning chat; nothing here is added to Decided until confirmed.

## Open

- [ ] **Improve visual combat and impact.** Develop clearer visual feedback for hits and attacks, including brief impact frames, hit pauses, strong hit flashes or effects, and readable anticipation and follow-through. Special moves should feel distinct and dynamic, with the hero leaping into the air before a dramatic strike and landing impact. Keep effects readable on a portrait phone screen and consistent with the rigged character art.
- [ ] **Research the opening hook and return loop.** Compare the first minute of three mobile auto-battlers. Note when players make their first choice and see it pay off. Watch new players try Onward and identify the first exciting moment and where attention drops. Propose two experiments, such as an early upgrade with a visible impact on the next fight or a preview of the next boss. Measure how many players continue to the next fight and return the next day.

- Further gear progression
- Enemy progression
- Bosses
- [ ] **Difficulty.** All eight plan steps are built with the plan's proposed answers (owner asked to build them all, 2026-12-19); see Proposed, "Difficulty scaling plan". Still to confirm in hands-on play, so they stay Proposed: (a) how far the maxed hero may out-scale content (the plan proposes at most ~3x damage over a good build), (b) whether bosses and elites may scale with hero power (the plan proposes a mild adaptive factor), (c) whether unblockable boss attacks that only DODGE avoids are acceptable, (d) whether biomes carry stat-punishing modifiers, (e) what happens after the 7 km loop.
- Inventory / UI
- [ ] **TODO — Make gear choices matter.** Decide what trade-offs weapons and armour should offer beyond appearance and flight. Compare unique attack patterns, passive abilities and stat bonuses against the existing stat tree. Prototype two loadouts that favour different encounters before committing to a system. See Combat variety (Proposed) for the weapon move-set idea.
- [x] **Interactive combat**: resolved 2026-12-19. The owner chose manual combat: an ATTACK button with tap combos, a DODGE button and tap-to-fire special moves in the STATS list (see Decided and Proposed).
- [ ] **Biomes by distance.** Twelve biomes change every 120 m (see World prototype). Still to decide: whether biomes should unlock by distance instead of looping, whether enemies and drops change per biome, and how the world rig's parts support it.
- Engine (staying web-based for now)
- Monetisation

## Change log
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
- Character Preview opens with Equipped weapon combo in Moves. It runs the campaign exchange and hit routines with the selected gear, and reads the same weapon definitions as the hosted game. The standalone build embeds those definitions for offline use.
- Thirty weapons share blade, quick blade, lance, heavy or axe combat profiles. Twelve armour pieces offer light, heavy or aggressive trade-offs. Gear exposes the selected profile.
- Character Preview reuses campaign impact frames and Meteor Strike’s airborne wind-up, with the same reduced-effects preference.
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
- Character Preview (`rig/#moves`) runs the game’s move and impact code against an invincible target with the selected hero, gear and scenery. Choose a level, opponent and speed, then play once, loop or cycle the roster. Tempest draws from all eligible moves. The offline player has no campaign saves, rewards or sound. The top-right menu groups hero export, randomisation, navigation, fullscreen and hidden controls. Tap the scene or press Escape to restore controls.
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
- Game view declutter (owner request): speed, pause, sound, Character Preview and Get latest move into one icon-only ⋯ menu beside the distance readout in the health-bar row; the bottom button row goes; the ground band gets thinner (about 12% of the view, was 20%). Special moves are condition-based (Decided); condition and cast-display ideas added to Combat variety (Proposed).
- Removed the placeholder Combat tab (owner request); the menu has Stats and Gear. Special moves confirmed condition-based.
- Design only, no code: Combat variety plan (weapon move sets, reactive hero, packs) added under Proposed, from the "fights look samey" playtest note.
- Mobs spawn far more often: gap between spawns 10-25 m (was 25-60 m), max 4 enemies alive at once (was 3).

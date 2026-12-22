# Playtest notes, 2026-12-21

Owner's spoken notes from one playthrough (reached about 2,200 m), plus the design discussion that followed. Nothing here is built. Decided, Proposed and Open are kept separate, as in [game-design.md](../game-design.md).

## Observations (raw)

- Reached about 1,500 m with no gear or upgrades equipped. Early game is too forgiving.
- Cleared the Wraith Knight and the Dragon easily. Boss battles are too easy overall.
- One gear set carried the run to 2,200 m. No reason to try other gear, and no gear feels powerful.
- Gear and stats need to matter more. Dodging needs to matter more, but first it has to be fixed.
- Most fights are against small enemies. Larger boss-type enemies should appear far more often.
- Areas do not have distinct enemy types, so the change between areas is hard to notice.
- Death has no stakes: going back a few metres means nothing, because the player cares about gear and stats, not metres.
- Visuals and art are mostly done. The actual gameplay still feels off.
- Locked moves in the move list show the special moves on top, so the ones the player could unlock next are hidden.
- The stamina bar on attacks needs a rethink, especially around dodging.

## Decided (owner confirmed in discussion)

- **Dodge is a bug, not a balance topic.** If it looks dodged, it is dodged. Today the dodge animation shows the hero slipping away but the hit still registers. Line up the dodge's invulnerable frames with the visible dodge, and make the enemy hit check at the exact swing frame. Give the dodge a clear tell (flash or afterimage) so a success is readable.
- **Death: gravestone.** On death the hero drops a gravestone at that distance marker holding all equipped gear. The hero is sent back about 500 m wearing backup gear. Reaching the grave lets the player pick the gear up. Graves stack: dying again before recovery leaves the old grave in place, and graves are never deleted. The walk back is risk enough for now, with no extra enemy pressure. Testers will say if it is too soft.
- **No gold-based death cost for now.** No repair costs, no durability, no currency tied to death.
- **Early-game wall at about 1,000 m** for a fresh character with nothing equipped. Currently it is past 1,500 m.
- **Flurry special move.** Unlocked early. For a few seconds it removes the stamina cost only (no damage boost). Each level lengthens the duration, with a longer cooldown so it stays a burst.
- **Move list order.** Unlocked special moves, then unlocked stat moves, then locked moves sorted by how close the player is to unlocking each.
- **Enemies by area.** Each area gets its own enemy set and a signature large enemy that appears often. The area boss is a clear step up.

## Proposed (owner asked for these in the notes, not yet confirmed)

- **Distinct gear perks.** Each set has its own perk, not just bigger numbers (for example one set widens the dodge window, another cuts stamina cost), so swapping feels different.
- **Gravestone marker.** Show the grave on the screen edge so the player always knows how far back their gear is.
- **Boss dodge checks.** Give bosses a telegraphed attack or a phase change that punishes bad dodging, once the dodge fix lands.
- **Tuning the wall.** Scale enemy health and damage so a naked character starts struggling around 800 to 1,000 m, then test by playing fresh with nothing equipped.

## Open

- How to rework the stamina bar for attacks and dodging.
- How many large enemies per area, and how often they appear.
- What makes each area's enemies visibly different, so the change is noticeable.
- How much stronger bosses should be, and how to make gear and stats matter more without a currency.
- Whether the gravestone needs extra pressure on the walk back, depending on tester feedback.

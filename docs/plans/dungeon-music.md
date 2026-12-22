# Dungeon music plan

**Proposed (2026-12-22), plan only, nothing built.** Follows the [decisions](../game-design.md#dungeon-music) and keeps the engine from step 4d in `src/game/music.js`: bar scheduler, fight states, separate mutes. Every value is a placeholder to tune by the owner's ear.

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

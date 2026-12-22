# Dungeon music plan

**Proposed (2026-12-22).** The [instruments](#instruments-mus-02) are built but not in play. The rest is a plan. Follows the [decisions](../game-design.md#dungeon-music) and keeps the engine from step 4d in `src/game/music.js`: bar scheduler, fight states, separate mutes. Every value is a placeholder to tune by the owner's ear.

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

**Fast area changes** · Beyond 4 km areas still change every 120 m, about 6.5 s of walking, until their region is converted. At 60 beats per minute a bar lasts 4 s. Change palette only every fourth bar and keep the drone notes closely related, so it does not lurch.

## Baseline (MUS-01)

**Measured (2026-12-22)** on the sound as it ships today, before any MUS change. Numbers only, nobody listened.

**Method** · Repeat with `node tests/bot.mjs musicRender` (see [tests/README.md](../../tests/README.md)).

- Each area palette and state is driven through the real `musicUpdate` at 30 Hz into a mono 44.1 kHz `OfflineAudioContext`: four bars (one chord progression), or one bar for the kill. Boss states use `RIG.manifest.enemies.big[2]`. Sound effects and the heartbeat are not in the mix.
- Levels are at today's `MUSIC_VOL`. Peak and RMS are of the raw samples, full scale 1. A gap is the longest run under 0.001.
- **Voices** are started oscillators and noise sources: the total in the clip, and the most alive at once from their start and stop times. Filters, gains and a future reverb node are not voices.
- **Render cost** is the time `startRendering()` takes. **Scheduling cost** is the main-thread time in `musicUpdate`. Both are the median of 5 runs, in ms per second of audio (10 ms is 1% of one core).
- Drum noise has its own fixed generator, so levels and voice counts repeat exactly whatever `SEED` is. CPU times do not. To compare, run the baseline commit and the new one back to back on the same idle machine.

**Levels** · peak / RMS

| Area | Explore | Fight | Boss | Phase 2 | Final | Kill |
|---|---|---|---|---|---|---|
| Emerald Meadows | 0.14 / .030 | 0.36 / .039 | 0.67 / .040 | 0.66 / .044 | 0.16 / .021 | 0.17 / .031 |
| Blossom Vale | 0.15 / .033 | 0.35 / .040 | 0.36 / .042 | **0.86** / .047 | 0.16 / .021 | 0.19 / .038 |
| Ember Woods | 0.13 / .030 | 0.35 / .040 | **0.87** / .042 | **0.85** / .046 | 0.16 / .021 | 0.17 / .030 |
| Amber Reach | 0.14 / .030 | 0.35 / .038 | 0.40 / .040 | 0.37 / .044 | 0.16 / .021 | 0.17 / .031 |
| Stormbreak Coast | 0.15 / .026 | 0.36 / .037 | 0.37 / .040 | 0.39 / .044 | 0.18 / .018 | 0.21 / .043 |
| Frostpeak | 0.15 / .033 | 0.36 / .040 | 0.38 / .042 | 0.39 / .047 | 0.16 / .021 | 0.18 / .037 |
| Mire Hollow | 0.15 / .033 | 0.30 / .038 | 0.59 / .040 | 0.34 / .045 | 0.16 / .021 | 0.18 / .036 |
| The Sunken Crown | 0.15 / .033 | 0.35 / .040 | 0.39 / .042 | 0.41 / .047 | 0.16 / .021 | 0.18 / .037 |
| Twilight Grotto | 0.15 / .033 | 0.35 / .041 | 0.51 / .042 | 0.40 / .048 | 0.16 / .021 | 0.18 / .036 |
| Starfall Expanse | 0.15 / .033 | 0.36 / .039 | 0.39 / .041 | **0.90** / .046 | 0.16 / .021 | 0.18 / .037 |
| Cinder Wastes | 0.14 / .026 | 0.36 / .036 | 0.40 / .038 | 0.33 / .041 | 0.17 / .018 | 0.19 / .043 |
| The Hollow Sun | 0.13 / .024 | 0.32 / .030 | **0.84** / .033 | 0.38 / .035 | 0.17 / .018 | 0.20 / .043 |

All 72 combinations: no invalid samples, no clipped samples, none silent.

**Cost** · same voice counts in all 12 areas. CPU is the mean over areas, measured in cloud Chromium (4-core Xeon 2.10 GHz), two runs.

| State | Voices in clip | Most at once | Render ms/s | Scheduling ms/s | Longest gap |
|---|---:|---:|---:|---:|---:|
| Explore | 20 | 7 | 6.3 | 0.23 | 0.01 s |
| Fight | 44 | 8 | 9.5 | 0.29-0.33 | none |
| Boss | 92 | 9 | 18-19 | 0.61-0.67 | 0.01 s |
| Phase 2 | 100 | 10 | 20-22 | 0.72-0.75 | 0.01 s |
| Final | 16 | 1 | 3.8 | 0.20-0.22 | 0.6-1.3 s |
| Kill (one bar) | 3 | 3 | 3.5-3.7 | 0.39-0.42 | 0.2 s |

**What today's sound misses**

- **Peaks reach the 0.8 limit.** The five bold values are over it. `musicRender` lists them as known and fails on any new one.
- **It is wider than the table.** A one-off sweep of all 42 boss themes in every area (boss and phase 2) found 120 of 1008 renders at 0.8 or more, in all 24 combinations, highest 0.913. MUS-04 should check every boss theme.
- **Final stand has gaps.** Bass alone leaves up to 1.3 s of quiet between notes. The heartbeat, a sound effect, is meant to fill it.
- **Not measured:** a phone, live playback, frame rate or how it sounds.

## Instruments (MUS-02)

**Built (2026-12-22), not used in play.** In `src/game/music.js`: call `INSTRUMENTS[name](hz, t, dur, vol)` with the start on the audio clock and the length in seconds. `vol` is roughly the peak before the reverb and `MUSIC_VOL`. Nobody has listened, so every value is still to tune by ear.

| Instrument | Sound | Rings after `dur` | Voices | Peak, raw |
|---|---|---:|---:|---|
| `drone` | Two detuned voices, quiet octaves built in | 2 s | 2 | 0.26-0.43 |
| `pad` | Two detuned choir-like voices, 0.9 s rise | 1.8 s | 2 | 0.39-0.57 |
| `organ` | Two voices with stacked pipes, quick start | 0.4 s | 2 | 0.38-0.58 |
| `bell` | Five partials that fade at different rates | 2.6 s in all | 5 | 0.33-0.37 |
| `lute` | One bright pluck that darkens | 1.3 s in all | 1 | 0.43-0.52 |
| `drum` | Low skin, overtone and a thud | 0.9 s in all | 3 | 0.29 |

Peaks are at `vol` 0.25, over three pitches each, with `node tests/bot.mjs musicInstruments`. That is far louder than play needs: today's pad notes use 0.03. In the mix the reverb adds up to about 45% to a held note.

- **Shared set.** One filter for the overall tone and one 2 s reverb per audio context, made on first use, before the music volume. Low notes are kept out of the reverb.
- **Clean-up.** Each note takes its nodes out of the graph when it ends.
- **Mute** now cuts the sound inside the button press. Before, a pause delayed it until play resumed.
- **Cost** in cloud Chromium, two runs: the idle reverb 3.7-3.8 ms/s (0.4 with nothing), all six playing 60 voices in 9 s about 26 ms/s.

**For MUS-03**

- Making the shared set takes about 25 ms once in cloud Chromium. Do it on the first tap, not in the middle of a fight.
- The fake audio contexts in `musicPlay` and `musicFixes` lack `createConvolver`, `createPeriodicWave`, `sampleRate`, `detune` and `Q`. Add them when play uses the instruments, because `musicTick` hides exceptions.

# Dungeon music plan

**All states are built (2026-12-22):** explore and fight in [MUS-03](#palettes-and-explore-and-fight-mus-03), boss to kill in [MUS-04](#boss-to-kill-mus-04). Follows the [decisions](../game-design.md#dungeon-music) and keeps the engine from step 4d in `src/game/music.js`: bar scheduler, fight states, separate mutes. Every value is a placeholder to tune by the owner's ear.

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
| Kill | Silence, rising three notes | Same, on a bell with reverb, at once |

Boss themes still come from the boss id, played in the region's key.

**Palettes** · Nine region palettes replace the 12 area palettes. Each of today's areas maps to one, so music does not wait for the regions. New areas use their region's palette and need a line in `AREA_REGION`.

| Region | Today's areas | Mode | Explore tempo | Colour |
|---|---|---|---:|---|
| Bandits | Emerald Meadows, Blossom Vale | Dorian | 76 | Lute, light drone |
| Goblin Warcamp | Ember Woods, Skullpike Camp | Phrygian | 74 | War drums, rough low synth |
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

**Built (2026-12-22).** In `src/game/music.js`: call `INSTRUMENTS[name](hz, t, dur, vol)` with the start on the audio clock and the length in seconds. `vol` is roughly the peak before the reverb and `MUSIC_VOL`. Nobody has listened, so every value is still to tune by ear.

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

## Palettes, and explore and fight (MUS-03)

**Built (2026-12-22).** Checked by numbers only, so levels and tunes are still to tune by ear in MUS-05.

- **Explore** is a held drone, slow chords and up to six plucks per four bars. Two short tunes play, then one phrase rests, so the music repeats every 12 bars (35-58 s).
- **Fight** is the same music with slow war drums, 6 beats per minute faster. Goblin Warcamp and Cinder Wastes also have one soft drum a bar while exploring.
- **Mood.** Bandits has the lightest drone, the fastest tempo and a lute tune. Later regions use a heavier drone, darker scales, organ, bells or a rough low synth.
- **Changing region** waits for the next four-bar phrase, up to 19 s. On the loop past 4 km, a fast walk can pass a whole 120 m area without hearing it. Every drone is on D or A, so any two regions share a note or a fifth, whatever order the route takes.
- **Tempo** now changes on the bar line for every state, not in the middle of a bar.
- **Drum click fixed.** The 0.8-0.9 peaks in the baseline were one loud sample at the start of some drum hits. The fix covers the boss states too, so no exception to the 0.8 limit is left.

**Measured** with `node tests/bot.mjs musicRender` on a busy cloud machine, both versions back to back. Compare the columns, not the baseline table. Means over all palettes.

| State | Peak, highest | RMS | Voices, most at once | Render ms/s | Scheduling ms/s |
|---|---|---|---|---|---|
| Explore, before | 0.15 | .030 | 7 | 7.8 | 0.27 |
| Explore, now | 0.24 | .037 | 19 | 28.6 | 1.41 |
| Fight, before | 0.36 | .038 | 8 | 10.5 | 0.36 |
| Fight, now | 0.30 | .041 | 21 | 34.5 | 1.52 |

Scheduling includes making the reverb once per clip, about 20 ms. In play that happens on the first frame with sound.

## Boss to kill (MUS-04)

**Built (2026-12-22).** Checked by numbers only, so levels and tunes are still to tune by ear in MUS-05.

- **Boss** is the region's drone, a low organ chord without a third, heavier drums and the boss's own organ tune: eight notes over two bars, played at home and then moved with the chord. It runs 4-16 beats per minute above the region's tempo.
- **Tune.** Notes, rhythm and tempo come from the boss id, always in the region's scale. All 42 bosses differ, the closest two in 3 of 8 notes. A boss sets the region as it arrives, and the key then stays until it falls.
- **Phase 2** keeps the tune, adds a choir lead an octave up and more drums, and is 10 beats per minute faster.
- **Final stand** is the drone alone, a fifth quieter than usual. The heartbeat is 2.6-5.7 times as loud as the drone while it beats.
- **Kill** no longer waits for the bar line, which could take 5 s. Everything playing fades in 0.25 s and three bells ring from the next frame, over an otherwise silent bar.
- **Dip under effects.** A slam, a roar or a critical hit lowers the music for about 0.4 s. This also applies to explore and fight. Sound effects are unchanged.

**Measured** with `node tests/bot.mjs musicRender` on a busy cloud machine. Means over all palettes. The old boss sound is in the [baseline](#baseline-mus-01), taken on a quieter machine, so compare its cost only roughly.

| State | Peak, highest | RMS | Voices, most at once | Render ms/s | Scheduling ms/s |
|---|---|---|---|---|---|
| Boss | 0.33 | .051 | 22 | 33.3 | 1.51 |
| Phase 2 | 0.35 | .058 | 29 | 46.5 | 1.98 |
| Final stand | 0.07 | .019 | 4 | 15.8 | 1.25 |
| Kill (one bar) | 0.23 | .026 | 14 | 16.0 | 4.34 |

**With sound effects** · every boss in both states, against a dense fight at 84 timings (hits, critical hits, slams, hurt and heartbeat).

- Music alone peaks at 0.38 at most.
- The effects alone already pass full scale in 22 of the 84, up to 1.09, when a slam, a hurt and a heartbeat meet.
- Music adds at most 0.05 to the peak. It tips 4 more timings over, up to 1.02, all from effects at 0.97 or more. Without the dip it was 13, up to 1.10. `musicRender` fails if music adds 0.06 or more to a clipping mix.
- BUG-43: with 43 bosses the timings shifted and music added up to 0.10, because the dip (4 ms) was slower than the peak of a slam or critical hit (about 2 ms). At 1 ms it adds at most 0.04 over the 86 timings. The effects alone still pass full scale in 23 of them, up to 1.09.

**For MUS-05** · Is the boss tune clear enough on a phone, and is the dip noticeable? If effects clip audibly, lowering the slam or the heartbeat is a sound effect change and needs its own ticket. `MUSIC_CLIPS` also saves one `<region>-whole-fight.wav` per region: boss 9 s, phase 2 8 s, final stand 8 s with its heartbeat, then the kill.

**MUS-05** · The owner approved the music on 2026-12-22 ("the music is perfect"), so nothing was tuned. CPU costs are in the sections above. iPhone home-screen sound and frame rate in a boss fight at x3 speed were not reported separately.

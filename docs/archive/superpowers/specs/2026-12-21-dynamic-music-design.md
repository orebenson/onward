# Dynamic music: design (short)

Status: approved by owner 2026-12-21 (approach and design). Audio only: no visual or gameplay changes.

## Intent and why
The game needs to feel more dramatic. Today the only music is a boss bass pulse (`musicTick`, `audio.js`); exploring is silent and all 27 bosses sound alike. Add a generated backing track that follows the biome, the boss and the state of the fight.

## Goals
- Music while exploring, fighting and in boss fights, changing with biome and boss.
- Intensity follows the fight: explore, fight, boss, phase 2, final stand, kill.
- Separate mute for music and for sound effects.
- Synthesised with Web Audio: no audio files, matches the existing code.

## Non-goals / anti-goals
- No audio files, no new dependencies, no build step.
- No change to visuals, timing or balance. Music must never affect gameplay.
- No per-boss hand-composition in this pass (named bosses can be tuned later).
- Must not break the iPhone audio-session workarounds in `audio.js`.

## Constraints
- Classic scripts, no build: `music.js` loads after `audio.js` in `index.html`, order preserved. (New file: owner asked for it.)
- The builder cannot hear audio: tuning is by ear on the owner's phone. Verify headlessly (no console errors, scheduler runs, offline-rendered output is not silent or clipping).
- Hit-stop and slow-mo already affect `musicTick` via the game clock; keep that feel.

## Approaches
1. **Procedural layered synth on a look-ahead scheduler (chosen).** Parts (pad, bass, drums, arpeggio, lead) scheduled slightly ahead on the audio clock; an intensity value gates layers. Unique, no assets, fits the repo. Trade-off: quality depends on tuning by ear.
2. Pre-made loops mixed by the game: better sound, but needs files and a way to make them; against the no-files rule.
3. Extend `musicTick` only: smallest change, but cannot do biome or boss variety.

## Design
- **Engine (`src/game/music.js`):** look-ahead scheduler on `AC.currentTime`, bar and beat aware. Replaces the music part of `musicTick`; the heartbeat and sound effects stay in `audio.js`.
- **Intensity states:** explore (pad and soft bass), fight (+drums), boss (full band), phase 2 (faster, +lead), final stand (bass and heartbeat only), kill (one beat of silence, short resolve).
- **Biome palettes:** one per biome (12): key or mode, tempo, timbre. Biome comes from the world rig route, as `biomeMod()` does. Changes land on the next bar across the 40 m blend. Starting points (proposed): Emerald Meadows major pentatonic, plucked; Frostpeak lydian, bells; Cinder Wastes phrygian, heavy; The Hollow Sun tritone drone. The rest to be chosen in the plan.
- **Boss themes:** motif, tempo offset and mode derived from the boss id (all 27, plus chapter bosses), played in the biome's key. The boss intro roar cuts in on the beat.
- **Mute:** the ⋯ dropdown gets MUSIC ON/OFF and SFX ON/OFF in place of the single SOUND button. Saved under separate keys apart from the campaign save. The existing `onward_mute` value migrates to both (muted stays muted). Music has its own gain node so SFX stay unaffected. The silent-audio iOS keep-alive stays on while either is on.
- **Reduced effects:** no change to music.

## Left to the builder
Exact scales, tempos, motif generation, mix levels, and the stinger sounds, marked as tunable constants at the top of `music.js`.

## Open (not decided)
- Music volume default and whether a volume slider is wanted later.
- Hand-tuned themes for the eight World Colossals.

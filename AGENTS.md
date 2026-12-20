# Onward agent instructions

Read [CLAUDE.md](CLAUDE.md) for engineering rules, [docs/CLAUDE.md](docs/CLAUDE.md) for game integration, and [docs/game-design.md](docs/game-design.md) for approved design decisions.

## Rig use is mandatory for content generation

Use the repository's shared rigs and authoring workflows for every new or changed game visual, including drafts, prototypes and generated assets. Apply the relevant workflows together when a change spans characters, environments and effects.

- **Characters, enemies, bosses, gear and animation.** Follow [the character rig guide](rig/AGENTS.md). Start from an approved active donor for compatible rigs and follow the creature rig rules for different anatomy. Put new art into rig parts, with the required pivots, layers and motion data. From `rig/`, run `python tools/assemble.py` and `python tools/validate.py`. Include the regenerated outputs with the source changes. Preview the result in Rig Studio and in game as applicable.
- **Biomes, scenery, terrain and weather.** Follow [the world rig guide](world/README.md). Author biome data in `world/biomes/<id>/rig.json`. Add reusable motifs to the shared world renderer and its parts lists. Register new route entries in `world/rig/master.json`. From `world/`, run `python3 tools/assemble.py` and include the regenerated manifest. Verify the result in World Studio and the game, including biome transitions.
- **Combat visuals, moves, projectiles and impact effects.** Use [weapon moves](src/game/weapon-moves.js), [combat logic](src/game/combat.js) and [shared effects](src/game/effects.js). Stage actor silhouettes, poses and attached effects from the active character rigs. Extend the shared effect definitions and renderer for new effects, and keep the Moves preview on the same code via `rig/tools/assemble.py`. Rebuild the studio if its extracted code changes. Review the result in [Rig Studio's Moves tab](rig/index.html#moves) where applicable and in the game at portrait phone size.

Reuse existing rigs, parts and effects first. When the current set cannot express a design, extend the matching shared workflow within the task's scope or flag the missing support before generation. Do not bypass the rigs with flattened final art, standalone actor or biome renderers, fallback drawings, or a separate effect implementation for a preview. Edit source files and regenerate derived output through the repository tools.

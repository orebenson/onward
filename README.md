# Onward

Endless side-scrolling auto-battler RPG. Mobile-first, portrait, single-page browser game with no build step.

- **Play the game:** https://orebenson.github.io/onward/
- **Character rig studio:** https://orebenson.github.io/onward/rig/
- **World Studio** https://orebenson.github.io/onward/world/

## Run locally

Run `python3 -m http.server 8000` from the repository root. Open [the game](http://localhost:8000/), [Rig Studio](http://localhost:8000/rig/) or [World Studio](http://localhost:8000/world/). HTTP lets the game load rig data and the studio fetch shared source files.

## Layout

- [index.html](index.html) defines the game page and the load order of its classic scripts. Keep dependencies ahead of their callers.
- [styles/game.css](styles/game.css) contains the layout and embedded font.
- [src/game/](src/game/) contains gameplay, rendering, audio, saves and UI. [main.js](src/game/main.js) loads last.
- [rig/](rig/) and [world/](world/) contain the studios, source data, tools and generated assets.
- [docs/game-design.md](docs/game-design.md) records design decisions.

## Migration

For branch-based GitHub Pages, select `main` and `/ (root)` in Settings → Pages. The public game and studio URLs stay the same.

Older plans in `docs/superpowers/` refer to the previous layout. The markup from `docs/index.html` moved to the root, its styles to `styles/game.css` and its scripts to `src/game/`. The former `docs/weapon-moves.js` is now `src/game/weapon-moves.js`. Drop the `docs/` prefix from character and world asset paths.

## Browser tests

Run `node tests/bot.mjs` for all 15 scenarios, `node tests/bot.mjs opening sizing smoke` for the opening lineup and preview scales, or `node tests/bot.mjs knight dragon` to target two bosses. See the [bot guide](tests/README.md) for setup, seeds, screenshots and new scenarios.

Rules and a fuller repo map for agents: [`CLAUDE.md`](CLAUDE.md).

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
- [docs/](docs/) holds the current [status](docs/STATUS.md), [tickets](docs/tickets.md), [design](docs/game-design.md), plans and archive.

## Browser tests

Run `node tests/bot.mjs` for the full suite, `node tests/bot.mjs opening sizing smoke` for the opening lineup and preview scales, or `node tests/bot.mjs knight dragon` to target two bosses. See the [bot guide](tests/README.md) for setup, seeds, screenshots and new scenarios.

## Agents

Say "resume work on onward". Every agent starts at [AGENTS.md](AGENTS.md).

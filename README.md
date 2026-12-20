# Onward

Endless side-scrolling auto-battler RPG. Mobile-first, portrait, single-page browser game with no build step.

- **Play the game:** https://orebenson.github.io/onward/
- **Character rig studio:** https://orebenson.github.io/onward/rig/

## Layout

- `docs/index.html`: the game (served by GitHub Pages from `/docs` on `main`)
- `docs/rig/`: character rig kit and viewer (served at `/rig/`)
- `docs/game-design.md`: design source of truth

## Browser tests

Run `node tests/bot.mjs` for all encounters or `node tests/bot.mjs knight dragon` to target two bosses. See the [bot guide](tests/README.md) for setup, seeds, screenshots and new scenarios.

Rules and a fuller repo map for agents: [`CLAUDE.md`](CLAUDE.md).

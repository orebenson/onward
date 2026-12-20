# Onward browser bots

From the repository root, use Node 22+ and Playwright with Chromium. A machine that already has both can skip the first two commands. These are developer tools only.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/bot.mjs
SEED=17 SHOTS=/tmp/onward node tests/bot.mjs stamina eye
```

The runner uses `CHROMIUM`, then `/usr/bin/chromium` if installed, then Playwright's Chromium. It serves only browser assets under `/onward/` on a temporary loopback port. Each scenario opens a fresh page in a private test context with empty storage and a 390 × 844 viewport. Nothing touches a player's save.

Read one JSON line per scenario on stdout. Each includes the name, seed, pass flag, metrics and errors. Any assertion, console error or page exception fails the command. Replay with the same name, seed (default 17), browser and checkout. Set `SHOTS` to save a final phone screenshot per case including failures. The runner controls game frames at 30 Hz and seeds Math.random. Weapon contact frames and the sky check render at full rate. Travel and timed boss rituals sample at 5 Hz to save CPU. Use `FULL_RENDER=1` to draw every frame. Browser layout, timers, image loading and CSS transitions still run in real time.

- `smoke` equips Sol, Iona and two relic pieces, reloads the campaign, checks Practice save isolation, then opens Rig Studio and World Studio.
- `opening` attacks in range from a new campaign and measures the first three spawns.
- `stamina` postpones spawns, drains stamina through lunges, checks double taps, the bar, exhaustion, dodge, recovery and a new attack.
- `darkness` checks the world darkness curve and samples rendered sky brightness on four passes through the same meadow.
- `escort` crosses 900 m and checks the Rime Guard and Rime Archer spawn together in melee and ranged formation.
- `statTree` spends points, checks the point cap, unlock and relock refunds, the MAX multiplier, respec and undo.
- `levelup` checks XP thresholds, the stat point and heal on level up, and chained levels.
- `death` checks the 100 m penalty, boss reset, auto-spend of unspent points and the floor at 0 m.
- `gear` checks that locked pieces are not wearable, awards, `lookSanitize` fallbacks, boss drops preferring rares and gear stats.
- `saves` checks save round trip, old save migration and corrupt save fallback.
- `dragon` (1,000 m, 5×), `knight` (1,500 m, 4×), `eye` (2,000 m, 5×), `angel` (3,000 m, 6×) start a level 31 fixture one metre before each milestone. The game spawns the boss. The bot times dodges from the cast state, breaks the next cast with Shockwave, sets boss HP to half, dodges the longer second phase and interrupts a cast with a three-hit combo. Height ratios use the rig bar-to-ground measurement relative to Samurai.

These are targeted feature checks. They read internal state and dispatch synthetic input through DOM handlers. They do not measure human reaction time, progression balance, touch target placement or visual quality.

## Add a scenario

Write a function in bot.mjs and register it by name in `cases`. Playwright runs the function inside the page, so use browser globals and the supplied argument only. Set up a fixture, drive inputs, make assertions, then return serializable metrics. Bound loops so broken gameplay fails promptly.

```js
function evade() {
  const {until, tap, check, step} = bot;
  until(() => G.hs === "home"); // 10 simulated seconds by default
  tap("#dodge");
  check(G.inv > 0, "Missing invulnerability");
  step(30);
  check(G.hs !== "dodge", "Dodge did not end");
  return {hp:G.hp};
}
```

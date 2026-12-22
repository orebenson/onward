# Visual upgrade: toward the Mini Warriors look

## Intent
Visuals are the top priority (docs/CLAUDE.md rule 5). The prototype looks flat and placeholder-like; make it read as polished stylised 2D cartoon fantasy, close to Mini Warriors. Not pixel art.

## Goals
- Hero and enemies look rounded and weighty: gradient shading, highlights, rim light, bigger heads, chunkier bodies, confident outlines.
- Richer parallax background: sky gradient, sun glow, depth fog, layered hills and foliage.
- Basic combat polish in the look (soft shadows, glow, hit sparks, weapon trail).

## Non-goals
- No paid or external image generation (SpriteCook was tried as a style target only), no build step, no new gameplay systems. Sprites come from the in-game style-locked generator (`#generator`).
- No change to stats, gear rules or balance.

## Anti-goals
- Gear must stay swappable code-drawn layers; random enemy hue/size must still work.
- No performance drop at portrait phone size (390x844).

## Constraints
Single `docs/index.html`, canvas drawing only. Test at 390x844. Update `game-design.md` with each change.

## Approaches considered
1. **Upgrade code-drawn art (chosen).** Keeps no-build setup and procedural gear/enemies; ceiling below hand-painted art.
2. Image sprites: best look, but needs assets and breaks layered gear and random hues.
3. Hybrid (painted backgrounds, code characters): needs background assets.

## Order (one system at a time)
1. Shaded, bigger-headed hero and enemies.
2. Reworked parallax background.
3. Combat effects.

## Left to the builder / pending
Exact palette, outline weight and proportions are to be tuned against the owner's reference screenshots when supplied.

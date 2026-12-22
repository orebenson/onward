# Outline measurements

History. The standard is in [OUTLINE.md](../OUTLINE.md).

## Samurai comparison

Both samurai use the same locked fist silhouettes. Centre scans at 4× from the four cardinal directions gave minimum / median / maximum widths of 14 / 14.5 / 16 on the left and 14 / 14 / 14 on the right. The held fist uses the right texture. These are axis-aligned checks, so curved edges can measure slightly wider. The new armour uses 14 px exterior strokes and 6–7 px seams. Exclude the tapered crescent tips, guard corners and overlapping edges from straight-line readings. The original hair, eyes and boots remain reference artwork.

## Wayfarers review

See [the collection](../equipment/wayfarers.png) and the four-way comparisons for [Solara](../characters/solara/comparison.png) and [Neris](../characters/neris/comparison.png). Both use Crescent Samurai as donor. Their clothing, eyes and hands retain the locked geometry. The gear uses the 14 texel inward stroke from tools/outline.py.

These are screening measurements across both heroes and the collection in texture pixels. Scans start at 50% alpha on nearly horizontal or vertical edges and stop at the first opaque colour with a channel above 42. Dark fills, seams touching the border, tight corners, pointed tips and overlapping crests can merge with ink. The extremes below include those ambiguous readings and are **not** a certification of every edge.

| Part | Min | Median | Max |
| --- | ---: | ---: | ---: |
| Helmet | 14 | 14 | 160 |
| Armour | 14 | 14 | 30 |
| Each shoulder guard | 14 | 14 | 18 |
| Each greave | 14 | 14 | 18 |
| Weapon | 14 | 14 | 71 |
| Head | 8 | 14 | 66 |
| Each hand | 12 | 13 | 14 |

## Caldera and Aether gear

The two sets and weapons use tools/outline.py with a 14 texel inset. Directional median widths from near-axis scans of the 4× textures are shown below. These are screening values. Scans into pointed ends or across interior seams overstate the exterior stroke, particularly on the right shoulder and cleaver. Checked both assembled kits on Samurai at 390 × 844. Hands and sleeves retain the donor geometry.

| Part | Min | Median | Max |
| --- | ---: | ---: | ---: |
| Chest and greaves | 14 | 14 | 15 |
| Left shoulder | 14 | 14 | 15 |
| Right shoulder | 14 | 14.5 | 27.5 |
| Caldera mantle | 14 | 14 | 18 |
| Seraph mantle | 14 | 14.5 | 15 |
| Rift Splitter | 14 | 15 | 32.5 |
| Starfall Glaive | 14 | 14 | 14 |

## Sealed regalia

All five full-face kits and the new Seraph feathers use the 14 texel inward outline. Inspect the layered feathers, crest tips and black-on-black edges visually, as seams and dark fills merge into the outer line. The visor replaces the entire head. The validator checks opaque eye coverage on every hero and expression while retaining the eye clearance check for open helmets.

## Porcelain / prism batch candidate

See [the per-part native outline screening and equal-scale review](2026-12-19-porcelain/README.md). Clean axis samples are within 12–16 texels, with merged and dark-on-dark readings recorded separately. Live 390×844 acceptance remains required.

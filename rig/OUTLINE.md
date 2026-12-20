# Outline and visual consistency

Applies to newly authored characters. Preserve the original 18 and their source files. Use the chosen donor for geometry and the shared line specification for rendering. The legacy samurai is a fit reference, not an approved line-weight sample.

## Line weights

| Feature | Native logical pixels | 4× texture pixels |
| --- | --- | --- |
| Outer outline target | 3.5 | 14 |
| Inclusive acceptance band | 3–4 | 12–16 |
| Interior marks | Thinner than the silhouette | 5–7 |

Use a common near-black ink with rounded joins. Work at final texture size. Apply the stroke inside the locked silhouette and preserve the original alpha and pivot. Keep body, limbs, eyes and hand geometry fixed. Redraw only the interior fill and its boundary. Do not use transparent padding, global scaling, extra outlines or heavier hands to compensate for a thin sleeve.

Apply this to the outer edges of the head, hair, eyes, clothing, hands, boots, gear and blade. Use thinner lines for the blade bevel, cord crossings, seams, straps and other interior details. Simplify small interior details before they crowd the outline. Give narrow weapon bodies enough width to carry two outer strokes plus a visible core. No maximum weapon length. Keep natural pointed tips and small-radius joins out of straight-edge measurements.

## Acceptance procedure

1. Measure each isolated, unrotated source part at 4× before compositing. Use the 50% alpha boundary and the midpoint of the transition from outline ink to fill. Measure perpendicular to the local contour. A dark fill is not part of the outline.
2. Inspect at least four evenly distributed clean cross-sections where the geometry permits. Every eligible sample must be 12–16 pixels inclusive. Record the part name, minimum, median, maximum and any unmeasurable areas. An obscured or low-contrast boundary requires a manual check. Never pass a part solely from the average across the character.
3. Compare both hands, each hand against its sleeve, sleeves against torso, boots against hem, and blade against guard. Aim for 14 throughout. Correct visible jumps even when individual samples lie at opposite ends of the band. Use the same visual weight for armed, unarmed and unequipped poses.
4. Place the template and new character side by side on the same baseline at identical logical scale, then inspect at 4×. Keep extra room for long weapons. Review the exact hand silhouette, right-facing eye perspective, and weapon behind the body. No fingers, thumbs or knuckle marks. Check all expression states.
5. Include side-by-side comparisons with each new character. Report any deviations explicitly. Geometry validation alone does not certify outline thickness.

## Materials and comparison layout

Use one flat shadow and one small highlight per material. Keep lighting direction consistent with the donor. No gradients, texture, separate rim lighting or extra glints. Preserve the locked facial shapes and use original fingerless hand silhouettes.

For all gear, including default kits, light the upper left and group the lower and right planes into a broad cel shadow. Follow the shape of each plate, blade, fold or inset. Keep highlights inside the fill and leave ink and alpha untouched. Check helmets, armour, paired guards and greaves, mantles, accessories, weapons and shields separately and equipped. At phone size the shadow must still describe the form in both the unlocked Gear card and the assembled pose. A different trim colour alone does not count as shading.

Deliver one separate review image with four equal-scale columns, in this order:

1. Original template in its default pose.
2. New character armed, with their normal equipment.
3. New character unarmed, with weapons removed and hands back at their relaxed wrist anchors.
4. New character unequipped, with weapons, shields, armour, helmets and removable accessories hidden. Keep base clothing and hair. Supply the underlying art for covered regions.

Use the same pose, open eyes, camera and ground line. Keep feet aligned, right-facing orientation and identical logical pixels per unit. Never shrink a figure to fit a weapon. Expand the review cells equally to accommodate the widest or tallest state. Use no labels on runtime sprites. If two states look identical, include both and explain why. Source templates with baked armour remain historical references. New designs require complete base layers.

## Samurai comparison

Both samurai use the same locked fist silhouettes. Centre scans at 4× from the four cardinal directions gave minimum / median / maximum widths of 14 / 14.5 / 16 on the left and 14 / 14 / 14 on the right. The held fist uses the right texture. These are axis-aligned checks, so curved edges can measure slightly wider. The new armour uses 14 px exterior strokes and 6–7 px seams. Exclude the tapered crescent tips, guard corners and overlapping edges from straight-line readings. The original hair, eyes and boots remain reference artwork.

## Wayfarers review

See [the collection](equipment/wayfarers.png) and the four-way comparisons for [Solara](characters/solara/comparison.png) and [Neris](characters/neris/comparison.png). Both use Crescent Samurai as donor. Their clothing, eyes and hands retain the locked geometry. The gear uses the 14 texel inward stroke from tools/outline.py.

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

See [the per-part native outline screening and equal-scale review](reviews/2026-12-19-porcelain/README.md). Clean axis samples are within 12–16 texels, with merged and dark-on-dark readings recorded separately. Live 390×844 acceptance remains required.

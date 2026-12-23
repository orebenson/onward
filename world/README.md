# Onward world rig

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1`.
Open [World Studio](http://127.0.0.1:8000/world/) or [the game](http://127.0.0.1:8000/).
Both use the same canvas renderer and packed manifest.

## Author a biome

1. Choose a biome in the studio. The selector controls which rig you edit. The distance control moves the camera independently, so you can edit either side of a transition.
2. Pick a layer. Click parts to include or remove them. A repeated ID gives that part more weight. At least one part must remain. Gates are restricted to every fourth cell to keep landmarks apart.
3. Check the route at different seeds and pause at transitions. The samurai is a static scale reference. The studio saves edited rigs locally. The seed, layer visibility and guides are preview controls.
4. Export the selected rig. Replace its file in biomes/<id>/rig.json or create another directory and add its ID to the route in rig/master.json. To give it a stretch of its own near the start, add it to `opening` there with a length in metres.
5. From this directory run `python3 tools/assemble.py`. It validates the configurations and updates rig/manifest.js. Include the manifest with the source edits. The game itself needs no build or external libraries.
6. Reload both views and compare at the same distance with the default seed. Reset a local draft to see the newly packed version.

## The road

`opening` in rig/master.json lists the first areas in order, each with its own length: Emerald Meadows 0–1 km, Blossom Vale 1–2 km, Ember Woods 2–3 km, Skullpike Camp 3–4 km, Mire Hollow 4–5 km, Toadstool Deep 5–6 km, Briarheart 6–7 km, Twilight Grotto 7–8 km, Gravemoor 8–9 km, Ossuary Deep 9–10 km, Frostpeak 10–11 km, Whalebone Bay 11–12 km, Jotun Hold 12–13 km, Stormbreak Coast 13–14 km, The Sunken Crown 14–15 km, Siren Shallows 15–16 km, Amber Reach 16–17 km, Cinder Wastes 17–18 km, Slagworks 18–19 km, The Hollow Sun 19–20 km, Asphodel Fields 20–21 km, Pandemonium 21–22 km, Starfall Expanse 22–23 km, Sunspire Terraces 23–24 km, Orrery Heights 24–25 km. After them the route starts again from the first biome and loops, `length` metres each. Neighbouring areas blend over `blend` metres.

Only `World.area(m)` turns metres into an area, for enemies, music, effects and scenery alike. `World.biome(m)` is the biome the hero is in, which changes once the blend has finished. `World.middle(index)` is the middle of a biome's first area. Never work out an area from `length` anywhere else.

**Waiting areas.** `held` in rig/master.json lists finished areas, in road order, whose region is not converted yet. They are packed but no one meets them. Open the studio or the game with `?held` to put them after the opening. None wait today. To release one, move its line to `opening` and its ID to `route`.

**Long areas.** Two optional rig fields apply only to areas of 500 m or more. `later` holds a `palette` and `slots` that take over halfway, blended like a boundary. `landmark` names one grove part that stands alone in the middle.

A hero's grave is a tombstone drawn by the same renderer, not a layer part. The game passes the screen x of each one in `graves` to `World.draw`. Tick Grave in the studio to preview it in any biome.

## Shared conventions

The camera travels six logical pixels per metre. Layer speed is a fraction of camera speed. Step is spacing in logical pixels. Lift is a fraction of ground height above the walking line. Each motif draws around a local base at (0, 0). Keep new shapes inside their layer's overscan in world.js. Add a new motif to that layer's parts list and drawing function together.

The surface and body always use camera speed, full density and unit scale. The top of the surface is the character ground anchor. Body rows start ten pixels below it. Neighbouring slabs derive their joints from the same cell index over a continuous backing. Keep these constraints when adding materials.

Palette order is sky, horizon, peaks, ridge, bank, scenery shade, midtone, highlight, surface, lip, rock and depth. Use six hex digits per colour. Eclipse is optional and ranges from 0 (sun) to 1 (full eclipse). The studio edits it per biome and the renderer blends it at route boundaries. Scenery uses its local biome's colours while the sky, hills and platform interpolate across the boundary. Only weather and cloud drift use animation time.

Before shipping, inspect both sides of every boundary, including the last to first. Compare repeated visits with the same seed and time. Check the game at 390 × 844 during walking and combat.

Atmosphere follows absolute distance. Compare the meadow at 500, 8260, 14500 and 25420 m using the studio's metre input. The first 1,000 m retain daylight. The sky is half dark near 8 km and nine tenths dark at 25 km. As night sets in, the route's eclipse setting becomes a minimum and an eye appears inside the corona. The game passes camera pullback to `World.draw` for additional dimming during large encounters. The studio shows the resting sky. Use `World.dread(metres, pullback)` to inspect the lighting strength from 0 to 1.

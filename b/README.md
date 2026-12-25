# 4Lunches website, version B

The same lunchbox and red tiles as version A, drawn live in the browser instead of played back as a film. The box now stands on planks in a wet courtyard at night, with a pool, paper lanterns, a neon "why?" and foggy rooftops. Made for an A/B test. Version A is the folder above.

| File | What it does |
| --- | --- |
| `index.html` | All the words |
| `style.css` | The look, every screen size |
| `site.js` | Scroll scenes, loader, sample call, sample answer, question cards, WhatsApp link |
| `box3d.js` | The live renderer: materials, light, courtyard, water, reflections, camera |
| `box.json` | The Blender box, packed small (1.1 MB over the wire). Made by `tools/export.py` from `../render/scene_final.py`, then `tools/shrink.py` |
| `vendor/` | three.js r188, only the parts used, MIT licence. Rebuild from `tools/three-entry.js` with `esbuild --bundle --minify --format=esm` |
| `fonts/lunch-cut.woff2` | The heading font: our own narrower, heavier cut of Shojumaru, SIL Open Font License (`lunch-cut-OFL.txt`) |
| `pic/` | Stills from the same renderer |

Open it with any static server, for example `python3 -m http.server` from this folder.

What you can touch: drag or tap the box, tap the food, stir the water, push the lanterns, flick the neon, turn the answer cards, scatter the grains.

While you scroll or touch, it draws one picture a frame. When you stop it drops to about 30 a second, and it stops when the 3D is off screen. Slow devices get fewer pixels. Without WebGL 2, or with reduced motion, the page still works.

The calls, quotes and counts in the sample sections are made up, and the page says so. 29.3% and 0.6% are 4Lunches' own numbers. Everything else with a number links to its source.

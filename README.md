# 4Lunches website, version B

The same lunchbox and red tiles as version A, drawn live in the browser instead of played back as a film. Made for an A/B test. Version A is the folder above.

| File | What it does |
| --- | --- |
| `index.html` | All the words |
| `style.css` | The look, every screen size |
| `site.js` | Scroll scenes, loader, sample call, sample answer, question cards, WhatsApp link |
| `box3d.js` | The live renderer: materials, light, reflections, camera |
| `box.json` | The Blender box, packed small (1.3 MB over the wire). Made by `tools/export.py` from `../render/scene_final.py` |
| `vendor/` | three.js r188, MIT licence |
| `pic/` | Stills from the same renderer |

Open it with any static server, for example `python3 -m http.server` from this folder.

While you scroll it draws one picture a frame. When you stop, it keeps averaging new ones, so shadows and blur settle. Slow devices get fewer pixels. Without WebGL 2, or with reduced motion, the page still works.

The calls, quotes and counts in the sample sections are made up, and the page says so. 29.3% and 0.6% are 4Lunches' own numbers. Everything else with a number links to its source.

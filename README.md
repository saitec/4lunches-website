# 4Lunches website, version B

The site. One Japanese lunchbox on red glazed tiles, drawn live in the browser. It opens into four ways of listening, then the page goes on over the same red tiles.

| File | What it does |
| --- | --- |
| `index.html` | All the words |
| `style.css` | The look, every screen size |
| `site.js` | Scroll scenes, loader, sample call, sample answer, WhatsApp link |
| `box3d.js` | The live renderer: box, food, tiles, light, reflections, camera |
| `box.json` | The Blender box, packed small. Made by `tools/export.py` from `../render/scene_final.py`, then `tools/shrink.py` |
| `kit/` | The card surfaces (lacquer, gold leaf, paper, tray, tiles), the food and objects on the cards, and the ShopOS pin. Made in Blender by `../render/kit.py` and `../render/things.py`, then packed by `../render/pack_kit.py` |
| `vendor/` | three.js r188, only the parts used, MIT licence. Rebuild from `tools/three-entry.js` with `esbuild --bundle --minify --format=esm` |
| `fonts/lunch-cut.woff2` | The heading font: our own narrower, heavier cut of Shojumaru, SIL Open Font License (`lunch-cut-OFL.txt`) |
| `pic/hero.webp` | Shown when a browser can't draw 3D |

Open it with any static server, for example `python3 -m http.server` from this folder.

Every card surface is rendered twice, lit from the left and lit from the right. Moving the mouse (or scrolling, on a phone) fades between the two, so the light really moves across the material and it costs almost nothing.

Any link with `data-q` puts that question in the box at the end of the page.

The 3D stops drawing when nothing moves and when it is off screen. Slow devices get fewer pixels. Without WebGL 2, or with reduced motion, the page still works.

The calls, quotes and counts in the sample sections are made up, and the page says so. 29.3% and 0.6% are 4Lunches' own numbers.

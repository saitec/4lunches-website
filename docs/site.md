# How the site is built

Everything here is about the `site/` folder. One Japanese lunchbox on red glazed tiles, drawn live in the browser. It opens into four ways of listening, and a lamp picks out one tray at a time as you scroll. Then the tiles melt into one calm red for reading. 59 inner pages sit behind it, in six groups: how we work, the technical part, company size, uses, jobs and sectors.

| File | What it does |
| --- | --- |
| `index.html` | The words on the home page |
| `pages.js` | The words on the 59 inner pages, one entry each. Add an entry and it shows up in the index at the bottom |
| `style.css` | The look, every screen size |
| `site.js` | Scroll scenes, loader, inner pages, slides, sample answer, the lid at the bottom, WhatsApp link |
| `ink.js`, `ink/` | The brush strokes, drops and ink paintings behind and before every object, made by `../render/ink.py` |
| `how.js` | The seven hands-on steps under "So how does it work?", with the sample call |
| `box3d.js` | The live renderer: box, food, tiles, light, reflections, camera |
| `box.json` | The Blender box, packed small. Made by `../render/web/export.py` from `../render/scene_final.py`, then `shrink.py` |
| `kit/` | The card surfaces (`kit.py`), the six carved turning cards (`carve.py`), one object per page (`things.py`, `more.py`, `most.py`, with the worn surfaces in `skins.py`) and the ShopOS pin. Made in Blender with the scripts in `../render/`, then packed by `../render/pack_kit.py` |
| `vendor/` | three.js r188, only the parts used, MIT licence. Rebuild from `../render/web/three-entry.js` with `esbuild --bundle --minify --format=esm` |
| `../docs/coverage.md` | What Listen Labs, Nielsen, NIQ and Kantar have on their sites, and which page of ours covers it, or why we skipped it |
| `fonts/lunch-cut.woff2` | The heading font: our own narrower, heavier cut of Shojumaru, SIL Open Font License (`lunch-cut-OFL.txt`) |
| `pic/hero.webp` | Shown when a browser can't draw 3D |

Open it with any static server, or run `npm start` from the top of the repo.

Every card surface is rendered twice, lit from the left and lit from the right. Moving the mouse (or scrolling, on a phone) fades between the two, so the light really moves across the material and it costs almost nothing.

Inner pages have plain addresses such as `#method` or `#use-price`. Back returns you to where you were. One opened directly shows its words first and loads the 3D box afterwards.

Any link with `data-q` puts that question in the box at the end of the page.

The 3D stops drawing when nothing moves and when it is off screen. Slow devices get fewer pixels. Without WebGL 2, or with reduced motion, the page still works.

The calls, quotes and counts in the samples, here and on the inner pages, are made up, and the page says so. 29.3% and 0.6% are 4Lunches' own numbers.

# 4Lunches website

One page. Scrolling plays a film of a four-tier Japanese lunchbox on red glazed tiles. Each lunch is one step of a customer study.

- `index.html`: all the words
- `style.css`: the look
- `site.js`: runs the loader, turns scroll into film time, moves the words, and runs the form
- `lens.js`: the live finish over the film (WebGL2): depth, sunbeams, dust, focus, glint, sharpening, grain. Steps down on slower machines
- `film/`: the film as pictures, `wide` for landscape and `tall` for phones, 150 each. `line-*.json` holds the loader's gold drawing, traced from the same 3D box, and the outlines used in "What to ask"
- `fonts/`: JUST Serif and Fabric Grotesk. befonts.com lists both as free for commercial use. Confirm with the makers before launch.

The brand tray (`film/tray-*.webp`) uses the 20 logos from the Clientele section of 4lunches.com, turned into one-colour gold.

The closing plate (`film/plate-*.webp`) carries the official ShopOS wordmark in white, inlaid as mother-of-pearl.

`render/` holds the Blender (bpy) scripts that made the film, tray and plate. They are kept for reference: the page doesn't need them.

The film was modelled and path traced in Blender Cycles. The room light is "Interior" by Greg Zaal, Poly Haven, CC0.

To run it, serve this folder with any static server and open it.

The 29.3% and 0.6% figures are 4Lunches' own, approved for use on 25 Dec 2026.
The call and the answer shown are samples, and are labelled as samples.

## Version B

The folder `b/` holds a second version for an A/B test: the same box and tiles drawn live in the browser, with a longer, more technical page. See `b/README.md`.
